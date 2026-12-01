const { getSupabase } = require('../config/supabase');

class AdminService {
  constructor() {
    this.supabase = getSupabase();
  }

  // ============ EXAM MANAGEMENT ============
  
  async createExam(examData) {
    const { data, error } = await this.supabase
      .from('exam_management')
      .insert([{
        ...examData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getAllExams(filters = {}) {
    let query = this.supabase.from('exam_management').select('*');

    if (filters.class) query = query.eq('class', filters.class);
    if (filters.subject) query = query.eq('subject', filters.subject);

    const { data, error } = await query.order('date', { ascending: false });
    if (error) throw error;
    return data;
  }

  async updateExam(id, updates) {
    const { data, error } = await this.supabase
      .from('exam_management')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteExam(id) {
    // Delete related results first
    await this.supabase
      .from('exam_results')
      .delete()
      .eq('exam_id', id);

    const { data, error } = await this.supabase
      .from('exam_management')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ============ EXAM RESULTS ============
  
  async addExamResult(resultData) {
    // Check if result already exists
    const { data: existing } = await this.supabase
      .from('exam_results')
      .select('id')
      .eq('exam_id', resultData.exam_id)
      .eq('student_id', resultData.student_id)
      .single();

    if (existing) {
      // Update existing result
      const { data, error } = await this.supabase
        .from('exam_results')
        .update(resultData)
        .eq('id', existing.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    }

    const { data, error } = await this.supabase
      .from('exam_results')
      .insert([{
        ...resultData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getExamResults(filters = {}) {
    let query = this.supabase
      .from('exam_results')
      .select('*, students(name, roll_no, class), exam_management(*)');

    if (filters.exam_id) query = query.eq('exam_id', filters.exam_id);
    if (filters.student_id) query = query.eq('student_id', filters.student_id);

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async deleteExamResult(id) {
    const { data, error } = await this.supabase
      .from('exam_results')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  // ============ REPORTS ============
  
  async generateStudentReport(studentId) {
    // Get student info
    const { data: student, error: studentError } = await this.supabase
      .from('students')
      .select('*, parents(*)')
      .eq('id', studentId)
      .single();

    if (studentError) throw studentError;
    if (!student) throw new Error('Student not found');

    // Get exam results
    const { data: results } = await this.supabase
      .from('exam_results')
      .select('*, exam_management(*)')
      .eq('student_id', studentId)
      .order('created_at', { ascending: false });

    // Get fee details
    const { data: fees } = await this.supabase
      .from('fee_collections')
      .select('*')
      .eq('student_id', studentId)
      .order('due_date', { ascending: false });

    // Calculate academic performance
    let academicPerformance = 'Average';
    if (results && results.length > 0) {
      const totalMarks = results.reduce((sum, r) => sum + r.marks_obtained, 0);
      const maxMarks = results.reduce((sum, r) => sum + r.exam_management.max_marks, 0);
      const percentage = maxMarks > 0 ? (totalMarks / maxMarks) * 100 : 0;
      
      if (percentage >= 85) academicPerformance = 'Excellent';
      else if (percentage >= 70) academicPerformance = 'Good';
      else if (percentage >= 50) academicPerformance = 'Average';
      else academicPerformance = 'Below Average';
    }

    return {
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
    };
  }

  async generateClassReport(className) {
    // Get all students in class
    const { data: students, error: studentsError } = await this.supabase
      .from('students')
      .select('id, name, roll_no')
      .eq('class', className);

    if (studentsError) throw studentsError;
    if (!students || students.length === 0) {
      throw new Error('No students found in this class');
    }

    // Get results for all students
    const studentIds = students.map(s => s.id);
    const { data: results } = await this.supabase
      .from('exam_results')
      .select('*, exam_management(*)')
      .in('student_id', studentIds);

    // Process results by student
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
        grade: percentage >= 85 ? 'A' : percentage >= 70 ? 'B' : percentage >= 50 ? 'C' : 'D',
        results_count: studentResults.length
      };
    });

    // Sort by percentage
    studentReports.sort((a, b) => b.percentage - a.percentage);

    return {
      class: className,
      total_students: students.length,
      students: studentReports,
      class_average: (studentReports.reduce((sum, s) => sum + parseFloat(s.percentage), 0) / students.length).toFixed(2),
      top_performer: studentReports[0] || null
    };
  }

  // ============ TEACHER ALLOCATION ============
  
  async allocateTeacher(allocationData) {
    const { teacher_id, class: className, subject } = allocationData;

    // Check if teacher exists
    const { data: teacher, error: teacherError } = await this.supabase
      .from('teachers')
      .select('id, name')
      .eq('id', teacher_id)
      .single();

    if (teacherError || !teacher) {
      throw new Error('Teacher not found');
    }

    // Update teacher's class allocation
    const { data, error } = await this.supabase
      .from('teachers')
      .update({
        class_alloted: className,
        subject: subject,
        updated_at: new Date().toISOString()
      })
      .eq('id', teacher_id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getTeacherAllocations() {
    const { data, error } = await this.supabase
      .from('teachers')
      .select('id, name, class_alloted, subject, designation')
      .not('class_alloted', 'is', null)
      .order('class_alloted');

    if (error) throw error;
    return data;
  }

  async getUnallocatedTeachers() {
    const { data, error } = await this.supabase
      .from('teachers')
      .select('id, name, subject, designation')
      .is('class_alloted', null)
      .order('name');

    if (error) throw error;
    return data;
  }
}

module.exports = new AdminService();