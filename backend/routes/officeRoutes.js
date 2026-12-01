const express = require('express');
const router = express.Router();
const officeController = require('../controllers/officeController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validateRequest, validateId } = require('../middleware/validation');

// ============ FACILITIES MANAGEMENT ============
router.post('/facilities', authMiddleware, adminMiddleware, officeController.createFacility);
router.get('/facilities', authMiddleware, officeController.getAllFacilities);
router.put('/facilities/:id', authMiddleware, adminMiddleware, validateId, officeController.updateFacility);
router.delete('/facilities/:id', authMiddleware, adminMiddleware, validateId, officeController.deleteFacility);

// ============ HOSTEL MANAGEMENT ============
router.post('/hostels', authMiddleware, adminMiddleware, officeController.createHostel);
router.get('/hostels', authMiddleware, officeController.getAllHostels);
router.put('/hostels/:id', authMiddleware, adminMiddleware, validateId, officeController.updateHostel);
router.delete('/hostels/:id', authMiddleware, adminMiddleware, validateId, officeController.deleteHostel);
router.patch('/hostels/:id/rooms', authMiddleware, adminMiddleware, validateId, officeController.updateRoomAvailability);

module.exports = router;