// This file serves as a reference for the student data structure
const StudentSchema = {
  id: 'uuid',
  student_id: 'string', // STU001
  roll_no: 'string', // 5-001
  name: 'string',
  class: 'string',
  address: 'text',
  parent_name: 'string',
  parent_id: 'uuid', // References parents table
  academic_performance: 'jsonb',
  years_of_admission: 'integer',
  extracurricular_performance: 'text',
  conduct_report: 'text',
  physical_report: 'text',
  dob: 'date',
  created_at: 'timestamp',
  updated_at: 'timestamp'
};

module.exports = StudentSchema;