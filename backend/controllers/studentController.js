const { getSupabase } = require('../config/supabase');

const studentController = {
  // Get all students with filters
  getAllStudents: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { page = 1, limit = 10, class: className, search } = req.query;
      
      let query = supabase
        .from('students')
        .select('*, parents(name as parent_name)', { count: 'exact' });

      if (className) query = query.eq('class', className);
      if (search) {
        query = query.or(`name.ilike.%${search}%,student_id.ilike.%${search}%,roll_no.ilike.%${search}%`);
      }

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

  // Get student by ID with complete details
  getStudentById: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      
      const { data, error } = await supabase
        .from('students')
        .select('*, parents(*)')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      // Get student's exam results
      const { data: results } = await supabase
        .from('exam_results')
        .select('*, exam_management(*)')
        .eq('student_id', id);

      // Get fee details
      const { data: fees } = await supabase
        .from('fee_collections')
        .select('*')
        .eq('student_id', id);

      res.status(200).json({
        success: true,
        data: {
          ...data,
          exam_results: results || [],
          fee_details: fees || []
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Create new student
  createStudent: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      // Generate roll number
      const { class: className } = req.body;
      const { data: existingStudents } = await supabase
        .from('students')
        .select('roll_no')
        .eq('class', className)
        .order('roll_no', { ascending: false })
        .limit(1);

      let rollNumber = 1;
      if (existingStudents && existingStudents.length > 0) {
        const lastRoll = parseInt(existingStudents[0].roll_no.split('-')[1]);
        rollNumber = lastRoll + 1;
      }
      const rollNo = `${className}-${String(rollNumber).padStart(3, '0')}`;

      // Generate student ID
      const { data: lastStudent } = await supabase
        .from('students')
        .select('student_id')
        .order('created_at', { ascending: false })
        .limit(1);

      let studentId = 'STU001';
      if (lastStudent && lastStudent.length > 0) {
        const lastId = parseInt(lastStudent[0].student_id.replace('STU', ''));
        studentId = `STU${String(lastId + 1).padStart(3, '0')}`;
      }

      const studentData = {
        ...req.body,
        student_id: studentId,
        roll_no: rollNo,
        years_of_admission: new Date().getFullYear() - new Date(req.body.dob).getFullYear(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('students')
        .insert([studentData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Student created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update student
  updateStudent: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data: existing, error: checkError } = await supabase
        .from('students')
        .select('id')
        .eq('id', id)
        .single();

      if (checkError || !existing) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      const updates = {
        ...req.body,
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('students')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.status(200).json({
        success: true,
        message: 'Student updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Delete student
  deleteStudent: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('students')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Student deleted successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Generate roll number
  generateRollNumber: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { class: className } = req.params;
      
      const { data: existingStudents } = await supabase
        .from('students')
        .select('roll_no')
        .eq('class', className)
        .order('roll_no', { ascending: false })
        .limit(1);

      let rollNumber = 1;
      if (existingStudents && existingStudents.length > 0) {
        const lastRoll = parseInt(existingStudents[0].roll_no.split('-')[1]);
        rollNumber = lastRoll + 1;
      }

      const rollNo = `${className}-${String(rollNumber).padStart(3, '0')}`;

      res.status(200).json({
        success: true,
        roll_no: rollNo
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get student statistics
  getStudentStats: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      const { data: total } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true });

      const { data: byClass } = await supabase
        .from('students')
        .select('class, count')
        .group('class');

      // Get gender distribution if gender field exists
      const { data: byGender } = await supabase
        .from('students')
        .select('gender, count')
        .group('gender');

      res.status(200).json({
        success: true,
        data: {
          total: total.length,
          byClass,
          byGender: byGender || []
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

module.exports = studentController;