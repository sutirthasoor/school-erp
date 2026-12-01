const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validateRequest, validateId } = require('../middleware/validation');

// ============ DASHBOARD ============
router.get('/dashboard', authMiddleware, adminMiddleware, adminController.getDashboard);

// ============ STUDENTS ============
router.post('/students', authMiddleware, adminMiddleware, adminController.createStudent);
router.get('/students', authMiddleware, adminMiddleware, adminController.getAllStudents);
router.put('/students/:id', authMiddleware, adminMiddleware, validateId, adminController.updateStudent);
router.delete('/students/:id', authMiddleware, adminMiddleware, validateId, adminController.deleteStudent);

// ============ TEACHERS ============
router.post('/teachers', authMiddleware, adminMiddleware, adminController.createTeacher);
router.get('/teachers', authMiddleware, adminMiddleware, adminController.getAllTeachers);

// ============ PARENTS ============
router.post('/parents', authMiddleware, adminMiddleware, adminController.createParent);
router.get('/parents', authMiddleware, adminMiddleware, adminController.getAllParents);

// ============ EXAM MANAGEMENT ============
router.post('/exams', authMiddleware, adminMiddleware, adminController.createExam);
router.get('/exams', authMiddleware, adminMiddleware, adminController.getAllExams);
router.put('/exams/:id', authMiddleware, adminMiddleware, validateId, adminController.updateExam);
router.delete('/exams/:id', authMiddleware, adminMiddleware, validateId, adminController.deleteExam);

// ============ EXAM RESULTS ============
router.post('/exam-results', authMiddleware, adminMiddleware, adminController.addExamResult);
router.get('/exam-results', authMiddleware, adminMiddleware, adminController.getExamResults);
router.delete('/exam-results/:id', authMiddleware, adminMiddleware, validateId, adminController.deleteExamResult);

// ============ REPORTS ============
router.get('/reports/student/:student_id', authMiddleware, adminMiddleware, adminController.generateStudentReport);
router.get('/reports/class/:class', authMiddleware, adminMiddleware, adminController.generateClassReport);

// ============ TEACHER ALLOCATION ============
router.post('/allocate-teacher', authMiddleware, adminMiddleware, adminController.allocateTeacher);
router.get('/teacher-allocations', authMiddleware, adminMiddleware, adminController.getTeacherAllocations);

module.exports = router;