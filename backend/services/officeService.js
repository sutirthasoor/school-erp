const { getSupabase } = require('../config/supabase');

class OfficeService {
  constructor() {
    this.supabase = getSupabase();
  }

  // ============ FACILITIES MANAGEMENT ============
  
  async createFacility(facilityData) {
    const { data, error } = await this.supabase
      .from('facilities')
      .insert([{
        ...facilityData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getAllFacilities(filters = {}) {
    let query = this.supabase.from('facilities').select('*');

    if (filters.type) query = query.eq('type', filters.type);
    if (filters.status) query = query.eq('status', filters.status);

    const { data, error } = await query.order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }

  async updateFacility(id, updates) {
    const { data, error } = await this.supabase
      .from('facilities')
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

  async deleteFacility(id) {
    const { data, error } = await this.supabase
      .from('facilities')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getFacilityStats() {
    const { data: total } = await this.supabase
      .from('facilities')
      .select('*', { count: 'exact', head: true });

    const { data: byType } = await this.supabase
      .from('facilities')
      .select('type, count')
      .group('type');

    const { data: byStatus } = await this.supabase
      .from('facilities')
      .select('status, count')
      .group('status');

    return {
      total: total.length,
      byType: byType || [],
      byStatus: byStatus || []
    };
  }

  // ============ HOSTEL MANAGEMENT ============
  
  async createHostel(hostelData) {
    const { data, error } = await this.supabase
      .from('hostel_management')
      .insert([{
        ...hostelData,
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async getAllHostels() {
    const { data, error } = await this.supabase
      .from('hostel_management')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  }

  async updateHostel(id, updates) {
    const { data, error } = await this.supabase
      .from('hostel_management')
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

  async deleteHostel(id) {
    // Check if hostel has room allocations
    const { data: allocations } = await this.supabase
      .from('hostel_room_allocations')
      .select('id')
      .eq('hostel_id', id)
      .eq('status', 'Active');

    if (allocations && allocations.length > 0) {
      throw new Error('Cannot delete hostel with active room allocations');
    }

    const { data, error } = await this.supabase
      .from('hostel_management')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async updateRoomAvailability(id, availableRooms) {
    const { data, error } = await this.supabase
      .from('hostel_management')
      .update({ 
        available_rooms: availableRooms,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  async allocateRoom(allocationData) {
    const { hostel_id, student_id, room_number } = allocationData;

    // Check if hostel exists and has available rooms
    const { data: hostel, error: hostelError } = await this.supabase
      .from('hostel_management')
      .select('available_rooms')
      .eq('id', hostel_id)
      .single();

    if (hostelError || !hostel) {
      throw new Error('Hostel not found');
    }

    if (hostel.available_rooms <= 0) {
      throw new Error('No rooms available in this hostel');
    }

    // Check if student already has a room
    const { data: existing } = await this.supabase
      .from('hostel_room_allocations')
      .select('id')
      .eq('student_id', student_id)
      .eq('status', 'Active')
      .single();

    if (existing) {
      throw new Error('Student already has a room allocated');
    }

    // Create allocation
    const { data, error } = await this.supabase
      .from('hostel_room_allocations')
      .insert([{
        hostel_id,
        student_id,
        room_number,
        allocated_date: new Date().toISOString().split('T')[0],
        status: 'Active',
        created_at: new Date().toISOString()
      }])
      .select()
      .single();

    if (error) throw error;

    // Update available rooms
    await this.updateRoomAvailability(hostel_id, hostel.available_rooms - 1);

    return data;
  }

  async vacateRoom(allocationId) {
    const { data: allocation, error: getError } = await this.supabase
      .from('hostel_room_allocations')
      .select('hostel_id')
      .eq('id', allocationId)
      .single();

    if (getError || !allocation) {
      throw new Error('Room allocation not found');
    }

    // Update allocation status
    const { data, error } = await this.supabase
      .from('hostel_room_allocations')
      .update({ 
        status: 'Vacated',
        vacated_date: new Date().toISOString().split('T')[0]
      })
      .eq('id', allocationId)
      .select()
      .single();

    if (error) throw error;

    // Update available rooms
    const { data: hostel } = await this.supabase
      .from('hostel_management')
      .select('available_rooms')
      .eq('id', allocation.hostel_id)
      .single();

    if (hostel) {
      await this.updateRoomAvailability(allocation.hostel_id, hostel.available_rooms + 1);
    }

    return data;
  }

  async getHostelOccupancy() {
    const { data: hostels } = await this.supabase
      .from('hostel_management')
      .select('*');

    const occupancy = [];
    for (const hostel of hostels) {
      const { data: allocations } = await this.supabase
        .from('hostel_room_allocations')
        .select('id')
        .eq('hostel_id', hostel.id)
        .eq('status', 'Active');

      occupancy.push({
        ...hostel,
        occupied_rooms: allocations?.length || 0,
        occupancy_rate: hostel.total_rooms > 0 ? 
          ((allocations?.length || 0) / hostel.total_rooms * 100).toFixed(2) : 0
      });
    }

    return occupancy;
  }
}

module.exports = new OfficeService();