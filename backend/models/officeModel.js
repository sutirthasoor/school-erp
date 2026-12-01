// This file serves as a reference for the office management data structures

// Facilities Schema
const FacilitiesSchema = {
  id: 'uuid',
  facility_name: 'string',
  type: 'string', // Sports, Library, Laboratory, etc.
  capacity: 'integer',
  status: 'string', // Available, Under Maintenance, Unavailable
  maintenance_schedule: 'date',
  created_at: 'timestamp',
  updated_at: 'timestamp'
};

// Hostel Management Schema
const HostelManagementSchema = {
  id: 'uuid',
  hostel_name: 'string',
  total_rooms: 'integer',
  available_rooms: 'integer',
  warden_name: 'string',
  contact_number: 'string',
  address: 'text',
  created_at: 'timestamp',
  updated_at: 'timestamp'
};

// Hostel Room Allocation Schema
const HostelRoomAllocationSchema = {
  id: 'uuid',
  hostel_id: 'uuid', // References hostel_management table
  student_id: 'uuid', // References students table
  room_number: 'string',
  allocated_date: 'date',
  status: 'string', // Active, Vacated
  created_at: 'timestamp'
};

// Facility Booking Schema
const FacilityBookingSchema = {
  id: 'uuid',
  facility_id: 'uuid', // References facilities table
  booked_by: 'string',
  booking_date: 'date',
  start_time: 'time',
  end_time: 'time',
  purpose: 'text',
  status: 'string', // Pending, Approved, Rejected, Completed
  created_at: 'timestamp'
};

module.exports = {
  FacilitiesSchema,
  HostelManagementSchema,
  HostelRoomAllocationSchema,
  FacilityBookingSchema
};