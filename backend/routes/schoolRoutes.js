const express = require('express');
const router = express.Router();
const c = require('../controllers/schoolController');
const { authMiddleware, superAdminMiddleware } = require('../middleware/auth');

router.get('/current', authMiddleware, c.current);

// Platform-level (single Super Admin only)
router.get('/', authMiddleware, superAdminMiddleware, c.list);
router.post('/', authMiddleware, superAdminMiddleware, c.create);
router.put('/:id', authMiddleware, superAdminMiddleware, c.update);
router.post('/:id/reset-admin-password', authMiddleware, superAdminMiddleware, c.resetAdminPassword);

module.exports = router;
