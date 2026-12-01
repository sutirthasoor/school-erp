const { getSupabase } = require('../config/supabase');

class TeacherService {
  constructor() {
    this.supabase = getSupabase();
  }

  async getAllTeachers(filters = {}) {
    let query = this.supabase.from('teachers').select('*');
    
    if (filters.subject) {
      query = query.eq('subject', filters.subject);
    }
    if (filters.designation) {
      query = query.eq('designation', filters.designation);
    }
    if (filters.school_section) {
      query = query.eq('school_section', filters.school_section);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async getTeacherById(id) {
    const { data, error } = await this.supabase
      .from('teachers')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error) throw error;
    return data;
  }

  async createTeacher(teacherData) {
    // Generate teacher ID
    const { data: lastTeacher } = await this.supabase
      .from('teachers')
      .select('teacher_id')
      .order('created_at', { ascending: false })
      .limit(1);

    let teacherId = 'TCH001';
    if (lastTeacher && lastTeacher.length > 0) {
      const lastId = parseInt(lastTeacher[0].teacher_id.replace('TCH', ''));
      teacherId = `TCH${String(lastId + 1).padStart(3, '0')}`;
    }

    const newTeacher = {
      ...teacherData,
      teacher_id: teacherId,
      years_in_school: teacherData.doj ? 
        new Date().getFullYear() - new Date(teacherData.doj).getFullYear() : 0,
      created_at: new Date().toISOString()
    };

    const { data, error } = await this.supabase
      .from('teachers')
      .insert([newTeacher])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateTeacher(id, updates) {
    const { data, error } = await this.supabase
      .from('teachers')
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

  async deleteTeacher(id) {
    const { data, error } = await this.supabase
      .from('teachers')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

module.exports = new TeacherService();