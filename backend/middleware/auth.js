const jwt = require('jsonwebtoken');
const { getRawSupabase } = require('../config/supabase');
const { runWithContext } = require('../config/tenant');

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please provide a valid token.'
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Verify user exists in database
    const supabase = getRawSupabase();
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', decoded.id)
      .single();

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid token. User not found.'
      });
    }

    // ---- Resolve school (tenant) for this request ----
    let schoolId = null;
    if (user.role === 'super_admin') {
      // Single platform super admin: may act inside any school via X-School-Id (optional).
      const wanted = req.header('x-school-id');
      if (wanted) {
        const { data: school } = await supabase.from('schools').select('id, status').eq('id', wanted).maybeSingle();
        if (!school) return res.status(404).json({ success: false, message: 'School not found.' });
        schoolId = school.id;
      }
    } else {
      if (!user.school_id) {
        return res.status(403).json({ success: false, message: 'Your account is not linked to a school.' });
      }
      const { data: school } = await supabase.from('schools').select('id, status').eq('id', user.school_id).maybeSingle();
      if (!school || school.status !== 'active') {
        return res.status(403).json({ success: false, message: 'Your school is inactive. Contact the platform administrator.' });
      }
      schoolId = school.id;
    }

    req.user = user;
    req.token = token;
    req.schoolId = schoolId;
    return runWithContext({ schoolId, userId: user.id, role: user.role }, () => next());
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token format.'
      });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Token expired. Please login again.'
      });
    }
    return res.status(401).json({
      success: false,
      message: 'Authentication failed.',
      error: error.message
    });
  }
};

const adminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }
  
  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Admin privileges required.'
    });
  }
  next();
};

const superAdminMiddleware = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.'
    });
  }
  
  if (req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super Admin privileges required.'
    });
  }
  next();
};

module.exports = {
  authMiddleware,
  adminMiddleware,
  superAdminMiddleware
};