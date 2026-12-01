const { getSupabase } = require('../config/supabase');

const officeController = {
  // ============ FACILITIES MANAGEMENT ============
  
  // Create facility
  createFacility: async (req, res) => {
    try {
      const supabase = getSupabase();
      const facilityData = {
        ...req.body,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('facilities')
        .insert([facilityData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Facility created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get all facilities
  getAllFacilities: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { type, status } = req.query;
      
      let query = supabase.from('facilities').select('*');

      if (type) query = query.eq('type', type);
      if (status) query = query.eq('status', status);

      const { data, error } = await query.order('created_at', { ascending: false });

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

  // Update facility
  updateFacility: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('facilities')
        .update(req.body)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Facility not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Facility updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Delete facility
  deleteFacility: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('facilities')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Facility not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Facility deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // ============ HOSTEL MANAGEMENT ============
  
  // Create hostel
  createHostel: async (req, res) => {
    try {
      const supabase = getSupabase();
      const hostelData = {
        ...req.body,
        created_at: new Date().toISOString()
      };

      const { data, error } = await supabase
        .from('hostel_management')
        .insert([hostelData])
        .select()
        .single();

      if (error) throw error;

      res.status(201).json({
        success: true,
        message: 'Hostel created successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Get all hostels
  getAllHostels: async (req, res) => {
    try {
      const supabase = getSupabase();
      
      const { data, error } = await supabase
        .from('hostel_management')
        .select('*')
        .order('created_at', { ascending: false });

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

  // Update hostel
  updateHostel: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('hostel_management')
        .update(req.body)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Hostel not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Hostel updated successfully',
        data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Delete hostel
  deleteHostel: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;

      const { data, error } = await supabase
        .from('hostel_management')
        .delete()
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Hostel not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Hostel deleted successfully'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // Update hostel room availability
  updateRoomAvailability: async (req, res) => {
    try {
      const supabase = getSupabase();
      const { id } = req.params;
      const { available_rooms } = req.body;

      const { data, error } = await supabase
        .from('hostel_management')
        .update({ available_rooms })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (!data) {
        return res.status(404).json({
          success: false,
          message: 'Hostel not found'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Room availability updated successfully',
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

module.exports = officeController;