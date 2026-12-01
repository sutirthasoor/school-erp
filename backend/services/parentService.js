const { getSupabase } = require('../config/supabase');

class ParentService {
  constructor() {
    this.supabase = getSupabase();
  }

  async getAllParents(filters = {}) {
    let query = this.supabase
      .from('parents')
      .select('*, students(name as child_name)');

    if (filters.search) {
      query = query.or(`name.ilike.%${filters.search}%,parent_id.ilike.%${filters.search}%,child_name.ilike.%${filters.search}%`);
    }
    if (filters.working_status) {
      query = query.eq('working_status', filters.working_status);
    }

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async getParentById(id) {
    const { data, error } = await this.supabase
      .from('parents')
      .select('*, students(*)')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  }

  async getParentByChildId(childId) {
    const { data, error } = await this.supabase
      .from('parents')
      .select('*, students(*)')
      .eq('child_id', childId)
      .single();

    if (error) throw error;
    return data;
  }

  async createParent(parentData) {
    // Generate parent ID
    const { data: lastParent } = await this.supabase
      .from('parents')
      .select('parent_id')
      .order('created_at', { ascending: false })
      .limit(1);

    let parentId = 'PAR001';
    if (lastParent && lastParent.length > 0) {
      const lastId = parseInt(lastParent[0].parent_id.replace('PAR', ''));
      parentId = `PAR${String(lastId + 1).padStart(3, '0')}`;
    }

    const newParent = {
      ...parentData,
      parent_id: parentId,
      ptm_attendance: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    const { data, error } = await this.supabase
      .from('parents')
      .insert([newParent])
      .select()
      .single();

    if (error) throw error;

    // If child_id is provided, update student's parent_id
    if (parentData.child_id) {
      await this.supabase
        .from('students')
        .update({ parent_id: data.id })
        .eq('id', parentData.child_id);
    }

    return data;
  }

  async updateParent(id, updates) {
    const { data, error } = await this.supabase
      .from('parents')
      .update({
        ...updates,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;

    // If child_id is updated, update student's parent_id
    if (updates.child_id) {
      await this.supabase
        .from('students')
        .update({ parent_id: id })
        .eq('id', updates.child_id);
    }

    return data;
  }

  async deleteParent(id) {
    // Check if parent has children
    const { data: children } = await this.supabase
      .from('students')
      .select('id')
      .eq('parent_id', id);

    if (children && children.length > 0) {
      throw new Error('Cannot delete parent with associated students. Please reassign students first.');
    }

    const { data, error } = await this.supabase
      .from('parents')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updatePTMAttendance(id, attended) {
    const { data: parent, error: getError } = await this.supabase
      .from('parents')
      .select('ptm_attendance')
      .eq('id', id)
      .single();

    if (getError) throw getError;

    const newAttendance = attended ? parent.ptm_attendance + 1 : parent.ptm_attendance;

    const { data, error } = await this.supabase
      .from('parents')
      .update({ 
        ptm_attendance: newAttendance,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getParentStats() {
    const { data: total } = await this.supabase
      .from('parents')
      .select('*', { count: 'exact', head: true });

    const { data: byStatus } = await this.supabase
      .from('parents')
      .select('working_status, count')
      .group('working_status');

    const { data: avgAttendance } = await this.supabase
      .from('parents')
      .select('avg(ptm_attendance)');

    return {
      total: total.length,
      byStatus: byStatus || [],
      avgPTMAttendance: avgAttendance?.[0]?.avg || 0
    };
  }
}

module.exports = new ParentService();