// This file serves as a reference for the admin data structures

// Exam Management Schema
const ExamManagementSchema = {
  id: 'uuid',
  exam_name: 'string',
  class: 'string',
  subject: 'string',
  date: 'date',
  max_marks: 'integer',
  passing_marks: 'integer',
  created_at: 'timestamp'
};

// Exam Results Schema
const ExamResultsSchema = {
  id: 'uuid',
  exam_id: 'uuid', // References exam_management table
  student_id: 'uuid', // References students table
  marks_obtained: 'integer',
  grade: 'string', // A, B, C, D, F
  remarks: 'text',
  created_at: 'timestamp'
};

// Teacher Allocation Schema
const TeacherAllocationSchema = {
  id: 'uuid',
  teacher_id: 'uuid', // References teachers table
  class: 'string',
  subject: 'string',
  academic_year: 'string',
  created_at: 'timestamp'
};

module.exports = {
  ExamManagementSchema,
  ExamResultsSchema,
  TeacherAllocationSchema
};