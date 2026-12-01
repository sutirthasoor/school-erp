const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validateRequest, validateTeacher, validateId, validatePagination } = require('../middleware/validation');

// Get all teachers (with pagination and filters)
router.get('/', authMiddleware, validatePagination, teacherController.getAllTeachers);

// Get teacher statistics
router.get('/stats', authMiddleware, adminMiddleware, teacherController.getTeacherStats);

// Get teacher by ID
router.get('/:id', authMiddleware, validateId, teacherController.getTeacherById);

// Create new teacher
router.post('/', authMiddleware, adminMiddleware, validateTeacher, validateRequest, teacherController.createTeacher);

// Update teacher
router.put('/:id', authMiddleware, adminMiddleware, validateId, validateTeacher, validateRequest, teacherController.updateTeacher);

// Delete teacher
router.delete('/:id', authMiddleware, adminMiddleware, validateId, teacherController.deleteTeacher);

module.exports = router;