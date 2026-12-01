const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { getRawSupabase: getSupabase } = require('../config/supabase');

const authController = {
  // Register new user
  register: async (req, res) => {
    try {
      // Authenticated admins create users inside THEIR school. Super admin is unique and never creatable here.
      const { email, password, name, role = 'teacher' } = req.body;
      const supabase = getSupabase();
      if (role === 'super_admin') {
        return res.status(403).json({ success: false, message: 'Super Admin cannot be created.' });
      }
      const targetSchool = req.user.role === 'super_admin' ? req.schoolId : req.user.school_id;
      if (!targetSchool) {
        return res.status(400).json({ success: false, message: 'Select a school first.' });
      }

      const { data: existingUser } = await supabase
        .from('users')
        .select('email')
        .eq('email', email)
        .maybeSingle();

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'User already exists with this email'
        });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const { data: user, error: createError } = await supabase
        .from('users')
        .insert([{
          email,
          password_hash: hashedPassword,
          name,
          role,
          school_id: targetSchool,
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (createError) throw createError;

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, school_id: user.school_id || null },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role
          },
          token
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Login user
  login: async (req, res) => {
    try {
      const { email, password } = req.body;
      console.log('🔥 LOGIN ROUTE HIT');
      console.log('   email received:', JSON.stringify(email));

      const supabase = getSupabase();

      const { data: user, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      console.log('   userError:', userError);
      console.log('   user found:', !!user);
      console.log('   hash length:', user?.password_hash?.length);

      if (userError || !user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      const isMatch = await bcrypt.compare(password, user.password_hash);
      console.log('   bcrypt match:', isMatch);

      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      let school = null;
      if (user.school_id) {
        const { data: sc } = await supabase.from('schools').select('id, name, slug, status').eq('id', user.school_id).maybeSingle();
        if (sc && sc.status !== 'active' && user.role !== 'super_admin') {
          return res.status(403).json({ success: false, message: 'Your school is inactive. Contact the platform administrator.' });
        }
        school = sc;
      }

      await supabase
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', user.id);

      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role, school_id: user.school_id || null },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
      );

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            school_id: user.school_id || null,
            school
          },
          token
        }
      });
    } catch (error) {
      console.error('❌ Login exception:', error);
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get current user
  getMe: async (req, res) => {
    try {
      const supabase = getSupabase();

      const { data: user, error } = await supabase
        .from('users')
        .select('id, email, name, role, school_id, created_at, last_login')
        .eq('id', req.user.id)
        .single();

      if (error) throw error;

      let school = null;
      if (user.school_id) {
        const { data: sc } = await supabase.from('schools').select('id, name, slug, status').eq('id', user.school_id).maybeSingle();
        school = sc;
      }

      res.status(200).json({
        success: true,
        data: { ...user, school }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Logout
  logout: async (req, res) => {
    res.status(200).json({
      success: true,
      message: 'Logged out successfully'
    });
  },

  // Change password
  changePassword: async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body;
      const supabase = getSupabase();

      const { data: user, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', req.user.id)
        .single();

      if (userError) throw userError;

      const isMatch = await bcrypt.compare(currentPassword, user.password_hash);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Current password is incorrect'
        });
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);

      await supabase
        .from('users')
        .update({ password_hash: hashedPassword })
        .eq('id', req.user.id);

      res.status(200).json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = authController;