const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validateRequest, validateStudent, validateId, validatePagination } = require('../middleware/validation');

// Get all students
router.get('/', authMiddleware, validatePagination, studentController.getAllStudents);

// Get student statistics
router.get('/stats', authMiddleware, studentController.getStudentStats);

// Generate roll number
router.get('/generate-roll/:class', authMiddleware, adminMiddleware, studentController.generateRollNumber);

// Get student by ID
router.get('/:id', authMiddleware, validateId, studentController.getStudentById);

// Create new student
router.post('/', authMiddleware, adminMiddleware, validateStudent, validateRequest, studentController.createStudent);

// Update student
router.put('/:id', authMiddleware, adminMiddleware, validateId, validateStudent, validateRequest, studentController.updateStudent);

// Delete student
router.delete('/:id', authMiddleware, adminMiddleware, validateId, studentController.deleteStudent);

module.exports = router;