// This file serves as a reference for the parent data structure
const ParentSchema = {
  id: 'uuid',
  parent_id: 'string', // PAR001
  name: 'string',
  address: 'text',
  child_name: 'string',
  child_id: 'uuid', // References students table
  dob: 'date',
  working_status: 'string', // working, non-working
  annual_income: 'decimal',
  ptm_attendance: 'integer',
  qualification: 'string',
  created_at: 'timestamp',
  updated_at: 'timestamp'
};

module.exports = ParentSchema;