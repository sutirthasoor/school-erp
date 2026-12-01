const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validateRequest, validateId, validatePagination } = require('../middleware/validation');

// Get all items
router.get('/', authMiddleware, validatePagination, inventoryController.getAllItems);

// Get inventory statistics
router.get('/stats', authMiddleware, inventoryController.getInventoryStats);

// Get low stock items
router.get('/low-stock', authMiddleware, inventoryController.getLowStockItems);

// Get item by ID
router.get('/:id', authMiddleware, validateId, inventoryController.getItemById);

// Create new item
router.post('/', authMiddleware, adminMiddleware, inventoryController.createItem);

// Update item
router.put('/:id', authMiddleware, adminMiddleware, validateId, inventoryController.updateItem);

// Delete item
router.delete('/:id', authMiddleware, adminMiddleware, validateId, inventoryController.deleteItem);

// Update stock
router.patch('/:id/stock', authMiddleware, adminMiddleware, validateId, inventoryController.updateStock);

module.exports = router;