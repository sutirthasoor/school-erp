const { getSupabase } = require('../config/supabase');

class StudentService {
  constructor() {
    this.supabase = getSupabase();
  }

  async getAllStudents(filters = {}) {
    let query = this.supabase
      .from('students')
      .select('*, parents(name as parent_name)');

    if (filters.class) {
      query = query.eq('class', filters.class);
    }
    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,student_id.ilike.%${filters.search}%,roll_no.ilike.%${filters.search}%`);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async getStudentById(id) {
    const { data, error } = await this.supabase
      .from('students')
      .select('*, parents(*)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async generateRollNumber(className) {
    const { data: existingStudents } = await this.supabase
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

    return `${className}-${String(rollNumber).padStart(3, '0')}`;
  }

  async createStudent(studentData) {
    const rollNo = await this.generateRollNumber(studentData.class);
    
    // Generate student ID
    const { data: lastStudent } = await this.supabase
      .from('students')
      .select('student_id')
      .order('created_at', { ascending: false })
      .limit(1);

    let studentId = 'STU001';
    if (lastStudent && lastStudent.length > 0) {
      const lastId = parseInt(lastStudent[0].student_id.replace('STU', ''));
      studentId = `STU${String(lastId + 1).padStart(3, '0')}`;
    }

    const newStudent = {
      ...studentData,
      student_id: studentId,
      roll_no: rollNo,
      years_of_admission: new Date().getFullYear() - new Date(studentData.dob).getFullYear(),
      created_at: new Date().toISOString()
    };

    const { data, error } = await this.supabase
      .from('students')
      .insert([newStudent])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateStudent(id, updates) {
    const { data, error } = await this.supabase
      .from('students')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async deleteStudent(id) {
    const { data, error } = await this.supabase
      .from('students')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getStudentStats() {
    const { data: total } = await this.supabase
      .from('students')
      .select('*', { count: 'exact', head: true });

    const { data: byClass } = await this.supabase
      .from('students')
      .select('class, count')
      .group('class');

    return {
      total: total.length,
      byClass
    };
  }
}

module.exports = new StudentService();