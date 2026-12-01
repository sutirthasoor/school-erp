const { getSupabase } = require('../config/supabase');

const teacherController = {
  // Get all teachers with pagination and filters
  getAllTeachers: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { page = 1, limit = 10, subject, designation, school_section } = req.query;
      
      let query = supabase
        .from('teachers')
        .select('*', { count: 'exact' });

      // Apply filters
      if (subject) query = query.eq('subject', subject);
      if (designation) query = query.eq('designation', designation);
      if (school_section) query = query.eq('school_section', school_section);

      // Apply pagination
      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query.range(from, to).order('created_at', { ascending: false });

      const { data, error, count } = await query;

      if (error) throw error;

      res.status(200).json({
        success: true,
        data,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get teacher by ID
  getTeacherById: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      
      const { data, error } = await supabase
        .from('teachers')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }

      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Create new teacher
  createTeacher: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      // Generate teacher ID
      const { data: lastTeacher } = await supabase
        .from('teachers')
        .select('teacher_id')
        .order('created_at', { ascending: false })
        .limit(1);

      let teacherId = 'TCH001';
      if (lastTeacher && lastTeacher.length > 0) {
        const lastId = parseInt(lastTeacher[0].teacher_id.replace('TCH', ''));
        teacherId = `TCH${String(lastId + 1).padStart(3, '0')}`;
      }

      const teacherData = {
        ...req.body,
        teacher_id: teacherId,
        years_in_school: req.body.doj ? 
          new Date().getFullYear() - new Date(req.body.doj).getFullYear() : 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('teachers')
        .insert([teacherData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Teacher created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update teacher
  updateTeacher: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      
      // Check if teacher exists
      const { data: existing, error: checkError } = await supabase
        .from('teachers')
        .select('id')
        .eq('id', id)
        .single();

      if (checkError || !existing) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }

      const updates = {
        ...req.body,
        updated_at: new Date().toISOString()
      };

      if (updates.doj) {
        updates.years_in_school = new Date().getFullYear() - new Date(updates.doj).getFullYear();
      }

      const { data, error } = await supabase
        .from('teachers')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.status(200).json({
        success: true,
        message: 'Teacher updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Delete teacher
  deleteTeacher: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('teachers')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Teacher deleted successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get teacher statistics
  getTeacherStats: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      const { data: total } = await supabase
        .from('teachers')
        .select('*', { count: 'exact', head: true });

      const { data: bySubject } = await supabase
        .from('teachers')
        .select('subject, count')
        .group('subject');

      const { data: byDesignation } = await supabase
        .from('teachers')
        .select('designation, count')
        .group('designation');

      res.status(200).json({
        success: true,
        data: {
          total: total.length,
          bySubject,
          byDesignation
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = teacherController;