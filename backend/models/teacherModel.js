// This file serves as a reference for the teacher data structure
const TeacherSchema = {
  id: 'uuid',
  teacher_id: 'string', // TCH001
  name: 'string',
  designation: 'string',
  class_alloted: 'string',
  address: 'text',
  subject: 'string',
  qualification: 'text',
  school_section: 'string', // Primary, Middle, High, Senior Secondary
  dob: 'date',
  doj: 'date',
  years_in_school: 'integer',
  created_at: 'timestamp',
  updated_at: 'timestamp'
};

module.exports = TeacherSchema;