const { getSupabase } = require('../config/supabase');

const parentController = {
  // Get all parents
  getAllParents: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { page = 1, limit = 10, search } = req.query;
      
      let query = supabase
        .from('parents')
        .select('*, students(name as child_name)', { count: 'exact' });

      if (search) {
        query = query.or(`name.ilike.%${search}%,parent_id.ilike.%${search}%,child_name.ilike.%${search}%`);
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

  // Get parent by ID
  getParentById: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      
      const { data, error } = await supabase
        .from('parents')
        .select('*, students(*)')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Parent not found'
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

  // Create new parent
  createParent: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      // Generate parent ID
      const { data: lastParent } = await supabase
        .from('parents')
        .select('parent_id')
        .order('created_at', { ascending: false })
        .limit(1);

      let parentId = 'PAR001';
      if (lastParent && lastParent.length > 0) {
        const lastId = parseInt(lastParent[0].parent_id.replace('PAR', ''));
        parentId = `PAR${String(lastId + 1).padStart(3, '0')}`;
      }

      const parentData = {
        ...req.body,
        parent_id: parentId,
        ptm_attendance: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('parents')
        .insert([parentData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Parent created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update parent
  updateParent: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data: existing, error: checkError } = await supabase
        .from('parents')
        .select('id')
        .eq('id', id)
        .single();

      if (checkError || !existing) {
        return res.status(404).json({
          success: false,
          message: 'Parent not found'
        });
      }

      const updates = {
        ...req.body,
        updated_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('parents')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.status(200).json({
        success: true,
        message: 'Parent updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Delete parent
  deleteParent: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      // Check if parent has children
      const { data: children } = await supabase
        .from('students')
        .select('id')
        .eq('parent_id', id);

      if (children && children.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Cannot delete parent with associated students. Please reassign students first.'
        });
      }

      const { data, error } = await supabase
        .from('parents')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Parent not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Parent deleted successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update PTM attendance
  updatePTMAttendance: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      const { attended } = req.body;

      const { data: parent, error: getError } = await supabase
        .from('parents')
        .select('ptm_attendance')
        .eq('id', id)
        .single();

      if (getError || !parent) {
        return res.status(404).json({
          success: false,
          message: 'Parent not found'
        });
      }

      const newAttendance = attended ? parent.ptm_attendance + 1 : parent.ptm_attendance;

      const { data, error } = await supabase
        .from('parents')
        .update({ ptm_attendance: newAttendance })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      res.status(200).json({
        success: true,
        message: 'PTM attendance updated successfully',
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

module.exports = parentController;