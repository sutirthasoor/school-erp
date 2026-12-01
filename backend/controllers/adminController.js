const { getSupabase } = require('../config/supabase');

const adminController = {
  // ============ DASHBOARD ============

  getDashboard: async (req, res) => {
    try {
      const supabase = getSupabase();

      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

      const [
        studentsRes,
        teachersRes,
        parentsRes,
        examsThisMonthRes,
        paidFeesRes,
        pendingFeesRes,
      ] = await Promise.all([
        supabase.from('students').select('id', { count: 'exact', head: true }),
        supabase.from('teachers').select('id', { count: 'exact', head: true }),
        supabase.from('parents').select('id', { count: 'exact', head: true }),
        supabase.from('exam_management')
          .select('id', { count: 'exact', head: true })
          .gte('created_at', startOfMonth),
        supabase.from('fee_collections').select('amount').eq('status', 'paid'),
        supabase.from('fee_collections').select('amount').eq('status', 'pending'),
      ]);

      const totalRevenue = (paidFeesRes.data || [])
        .reduce((sum, r) => sum + Number(r.amount || 0), 0);

      const pendingFees = (pendingFeesRes.data || [])
        .reduce((sum, r) => sum + Number(r.amount || 0), 0);

      res.status(200).json({
        success: true,
        data: {
          totalStudents: studentsRes.count || 0,
          totalTeachers: teachersRes.count || 0,
          totalParents: parentsRes.count || 0,
          totalRevenue,
          totalExpenses: 0,
          pendingFees,
          examsThisMonth: examsThisMonthRes.count || 0,
          pendingLeaveRequests: 0,
          lowStockItems: 0,
          recentActivities: [],
          totalClasses: 0,
          totalSubjects: 0,
          totalDepartments: 0,
          academicYear: '2024-25',
          schoolSection: 'K-12',
          storageUsage: '45%',
          lastBackup: '2 hours ago',
        },
      });
    } catch (error) {
      console.error('admin dashboard error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // ============ STUDENT MANAGEMENT ============

  createStudent: async (req, res) => {
  try {
    const supabase = getSupabase();

    // Whitelist columns
    const allowed = [
      'student_id', 'roll_no', 'name', 'class', 'section',
      'address', 'parent_name', 'parent_id', 'parent_email', 'parent_phone',
      'father_name', 'mother_name', 'guardian_name',
      'dob', 'gender', 'email', 'phone', 'blood_group',
      'medical_conditions', 'academic_performance', 'extracurricular_performance',
      'conduct_report', 'physical_report',
      'years_of_admission', 'admission_no', 'previous_school',
      'nationality', 'religion', 'category', 'emergency_contact',
      'photo_url', 'status',
    ];

    const studentData = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) studentData[key] = req.body[key];
    }

    // Auto-generate student_id if not provided
    if (!studentData.student_id) {
      const year = new Date().getFullYear();
      // Find the highest existing student_id for this year
      const { data: existing } = await supabase
        .from('students')
        .select('student_id')
        .ilike('student_id', `STU-${year}-%`)
        .order('student_id', { ascending: false })
        .limit(1);

      let nextNumber = 1;
      if (existing && existing.length > 0 && existing[0].student_id) {
        const parts = existing[0].student_id.split('-');
        const lastNumber = parseInt(parts[parts.length - 1], 10);
        if (!isNaN(lastNumber)) nextNumber = lastNumber + 1;
      }

      studentData.student_id = `STU-${year}-${String(nextNumber).padStart(4, '0')}`;
    }

    // Auto-generate roll_no if not provided (fallback)
    if (!studentData.roll_no) {
      studentData.roll_no = `TEMP-${Date.now().toString().slice(-6)}`;
    }

    studentData.created_at = new Date().toISOString();

    const { data, error } = await supabase
      .from('students')
      .insert([studentData])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json({
      success: true,
      message: 'Student created successfully',
      data,
    });
  } catch (error) {
    console.error('createStudent error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
},

  getAllStudents: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { page = 1, limit = 50 } = req.query;

      const from = (page - 1) * limit;
      const to = from + Number(limit) - 1;

      const { data, error, count } = await supabase
        .from('students')
        .select('*', { count: 'exact' })
        .range(from, to)
        .order('created_at', { ascending: false });

      if (error) throw error;

      res.status(200).json({
        success: true,
        data,
        pagination: { page: Number(page), limit: Number(limit), total: count },
      });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateStudent: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('students')
        .update(req.body)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      if (!data) return res.status(404).json({ success: false, message: 'Student not found' });

      res.status(200).json({ success: true, message: 'Student updated', data });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteStudent: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { error } = await supabase.from('students').delete().eq('id', id);
      if (error) throw error;

      res.status(200).json({ success: true, message: 'Student deleted' });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // ============ TEACHER MANAGEMENT ============

  createTeacher: async (req, res) => {
    try {
      const supabase = getSupabase();

      const allowed = [
        'teacher_id', 'name', 'designation', 'class_alloted', 'address',
        'subject', 'qualification', 'school_section',
        'dob', 'doj', 'years_in_school',
        'email', 'phone', 'gender', 'status',
      ];

      const teacherData = {};
      for (const key of allowed) {
        const value = req.body[key];
        // Skip undefined, null, or empty strings — Postgres rejects "" for date/numeric
        if (value === undefined || value === null || value === '') continue;
        teacherData[key] = value;
      }

      // Auto-generate teacher_id if not provided
      if (!teacherData.teacher_id) {
        const year = new Date().getFullYear();
        const { data: existing } = await supabase
          .from('teachers')
          .select('teacher_id')
          .ilike('teacher_id', `TCH-${year}-%`)
          .order('teacher_id', { ascending: false })
          .limit(1);

        let nextNumber = 1;
        if (existing && existing.length > 0 && existing[0].teacher_id) {
          const parts = existing[0].teacher_id.split('-');
          const lastNumber = parseInt(parts[parts.length - 1], 10);
          if (!isNaN(lastNumber)) nextNumber = lastNumber + 1;
        }

        teacherData.teacher_id = `TCH-${year}-${String(nextNumber).padStart(4, '0')}`;
      }

      // Provide fallbacks for NOT NULL columns the form may not send
      if (!teacherData.name) {
        return res.status(400).json({ success: false, message: 'Teacher name is required' });
      }

      teacherData.created_at = new Date().toISOString();

      const { data, error } = await supabase
        .from('teachers')
        .insert([teacherData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({ success: true, message: 'Teacher created', data });
    } catch (error) {
      console.error('createTeacher error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllTeachers: async (req, res) => {
    try {
      const supabase = getSupabase();

      const { data, error, count } = await supabase
        .from('teachers')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

      if (error) throw error;

      res.status(200).json({ success: true, data, total: count });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // ============ PARENT MANAGEMENT ============

  createParent: async (req, res) => {
    try {
      const supabase = getSupabase();
      const parentData = {
        ...req.body,
        created_at: new Date().toISOString(),
      };

      const { data, error } = await supabase
        .from('parents')
        .insert([parentData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({ success: true, message: 'Parent created', data });
    } catch (error) {
      console.error('createParent error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getAllParents: async (req, res) => {
    try {
      const supabase = getSupabase();

      const { data, error, count } = await supabase
        .from('parents')
        .select('*', { count: 'exact' })
        .order('created_at', { ascending: false });

      if (error) throw error;

      res.status(200).json({ success: true, data, total: count });
    } catch (error) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // ============ EXAM MANAGEMENT ============

  createExam: async (req, res) => {
    try {
      const supabase = getSupabase();
      const examData = {
        ...req.body,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('exam_management')
        .insert([examData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Exam created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  getAllExams: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { page = 1, limit = 10, class: className } = req.query;

      let query = supabase
        .from('exam_management')
        .select('*', { count: 'exact' });

      if (className) query = query.eq('class', className);

      const from = (page - 1) * limit;
      const to = from + limit - 1;
      query = query.range(from, to).order('date', { ascending: false });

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

  updateExam: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('exam_management')
        .update(req.body)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Exam updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  deleteExam: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      await supabase
        .from('exam_results')
        .delete()
        .eq('exam_id', id);

      const { data, error } = await supabase
        .from('exam_management')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Exam not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Exam deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // ============ EXAM RESULTS ============

  addExamResult: async (req, res) => {
    try {
      const supabase = getSupabase();
      const resultData = {
        ...req.body,
        created_at: new Date().toISOString()
      };

      const { data: existing } = await supabase
        .from('exam_results')
        .select('id')
        .eq('exam_id', resultData.exam_id)
        .eq('student_id', resultData.student_id)
        .single();

      if (existing) {
        const { data, error } = await supabase
          .from('exam_results')
          .update(resultData)
          .eq('id', existing.id)
          .select()
          .single();

        if (error) throw error;

        return res.status(200).json({
          success: true,
          message: 'Exam result updated successfully',
          data
        });
      }

      const { data, error } = await supabase
        .from('exam_results')
        .insert([resultData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Exam result added successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  getExamResults: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { exam_id, student_id } = req.query;

      let query = supabase
        .from('exam_results')
        .select('*, students(name, roll_no, class), exam_management(*)');

      if (exam_id) query = query.eq('exam_id', exam_id);
      if (student_id) query = query.eq('student_id', student_id);

      const { data, error } = await query;

      if (error) throw error;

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

  deleteExamResult: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('exam_results')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Exam result not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Exam result deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // ============ REPORTS ============

  generateStudentReport: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { student_id } = req.params;

      const { data: student, error: studentError } = await supabase
        .from('students')
        .select('*, parents(*)')
        .eq('id', student_id)
        .single();

      if (studentError) throw studentError;

      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student not found'
        });
      }

      const { data: results, error: resultsError } = await supabase
        .from('exam_results')
        .select('*, exam_management(*)')
        .eq('student_id', student_id)
        .order('created_at', { ascending: false });

      if (resultsError) throw resultsError;

      const { data: fees, error: feesError } = await supabase
        .from('fee_collections')
        .select('*')
        .eq('student_id', student_id)
        .order('due_date', { ascending: false });

      if (feesError) throw feesError;

      let academicPerformance = 'Average';
      if (results && results.length > 0) {
        const totalMarks = results.reduce((sum, r) => sum + r.marks_obtained, 0);
        const maxMarks = results.reduce((sum, r) => sum + r.exam_management.max_marks, 0);
        const percentage = (totalMarks / maxMarks) * 100;

        if (percentage >= 85) academicPerformance = 'Excellent';
        else if (percentage >= 70) academicPerformance = 'Good';
        else if (percentage >= 50) academicPerformance = 'Average';
        else academicPerformance = 'Below Average';
      }

      res.status(200).json({
        success: true,
        data: {
          student,
          academic_performance: academicPerformance,
          exam_results: results || [],
          fee_details: fees || [],
          summary: {
            total_exams: results?.length || 0,
            average_marks: results?.length > 0 ?
              (results.reduce((sum, r) => sum + r.marks_obtained, 0) / results.length).toFixed(2) : 0,
            total_fee_due: fees?.filter(f => f.status === 'pending').reduce((sum, f) => sum + f.amount, 0) || 0
          }
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  generateClassReport: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { class: className } = req.params;

      const { data: students, error: studentsError } = await supabase
        .from('students')
        .select('id, name, roll_no')
        .eq('class', className);

      if (studentsError) throw studentsError;

      if (!students || students.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'No students found in this class'
        });
      }

      const studentIds = students.map(s => s.id);
      const { data: results, error: resultsError } = await supabase
        .from('exam_results')
        .select('*, exam_management(*)')
        .in('student_id', studentIds);

      if (resultsError) throw resultsError;

      const studentReports = students.map(student => {
        const studentResults = results?.filter(r => r.student_id === student.id) || [];
        const totalMarks = studentResults.reduce((sum, r) => sum + r.marks_obtained, 0);
        const maxMarks = studentResults.reduce((sum, r) => sum + r.exam_management.max_marks, 0);
        const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;

        return {
          ...student,
          total_marks: totalMarks,
          max_marks: maxMarks,
          percentage: percentage.toFixed(2),
          grade: percentage >= 85 ? 'A' : percentage >= 70 ? 'B' : percentage >= 50 ? 'C' : 'D'
        };
      });

      studentReports.sort((a, b) => b.percentage - a.percentage);

      res.status(200).json({
        success: true,
        data: {
          class: className,
          total_students: students.length,
          students: studentReports,
          class_average: (studentReports.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / students.length).toFixed(2)
        }
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // ============ TEACHER ALLOCATION ============

  allocateTeacher: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { teacher_id, class: className, subject } = req.body;

      const { data: teacher, error: teacherError } = await supabase
        .from('teachers')
        .select('id, name')
        .eq('id', teacher_id)
        .single();

      if (teacherError || !teacher) {
        return res.status(404).json({
          success: false,
          message: 'Teacher not found'
        });
      }

      const { data, error } = await supabase
        .from('teachers')
        .update({
          class_alloted: className,
          subject: subject
        })
        .eq('id', teacher_id)
        .select()
        .single();

      if (error) throw error;

      res.status(200).json({
        success: true,
        message: 'Teacher allocated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  getTeacherAllocations: async (req, res) => {
    try {
      const supabase = getSupabase();

      const { data, error } = await supabase
        .from('teachers')
        .select('id, name, class_alloted, subject, designation')
        .not('class_alloted', 'is', null)
        .order('class_alloted');

      if (error) throw error;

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
  }
};

module.exports = adminController;