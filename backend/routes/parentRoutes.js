const express = require('express');
const router = express.Router();
const parentController = require('../controllers/parentController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validateRequest, validateParent, validateId, validatePagination } = require('../middleware/validation');

// Get all parents
router.get('/', authMiddleware, validatePagination, parentController.getAllParents);

// Get parent by ID
router.get('/:id', authMiddleware, validateId, parentController.getParentById);

// Create new parent
router.post('/', authMiddleware, adminMiddleware, validateParent, validateRequest, parentController.createParent);

// Update parent
router.put('/:id', authMiddleware, adminMiddleware, validateId, validateParent, validateRequest, parentController.updateParent);

// Delete parent
router.delete('/:id', authMiddleware, adminMiddleware, validateId, parentController.deleteParent);

// Update PTM attendance
router.patch('/:id/ptm-attendance', authMiddleware, adminMiddleware, validateId, parentController.updatePTMAttendance);

module.exports = router;