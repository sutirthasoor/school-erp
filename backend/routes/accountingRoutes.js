const express = require('express');
const router = express.Router();
const accountingController = require('../controllers/accountingController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { validateRequest, validateId } = require('../middleware/validation');

// ============ ACCOUNTS ============
router.post('/accounts', authMiddleware, adminMiddleware, accountingController.createAccount);
router.get('/accounts', authMiddleware, accountingController.getAccounts);
router.get('/financial-report', authMiddleware, adminMiddleware, accountingController.getFinancialReport);

// ============ FEE COLLECTIONS ============
router.post('/fee-collections', authMiddleware, adminMiddleware, accountingController.createFeeCollection);
router.get('/fee-collections', authMiddleware, accountingController.getFeeCollections);
router.patch('/fee-collections/:id/status', authMiddleware, adminMiddleware, validateId, accountingController.updateFeeStatus);

// ============ BILLS ============
router.post('/bills', authMiddleware, adminMiddleware, accountingController.createBill);
router.get('/bills', authMiddleware, accountingController.getBills);
router.patch('/bills/:id/status', authMiddleware, adminMiddleware, validateId, accountingController.updateBillStatus);

// ============ VOUCHERS ============
router.post('/vouchers', authMiddleware, adminMiddleware, accountingController.createVoucher);
router.get('/vouchers', authMiddleware, accountingController.getVouchers);

// ============ LEDGERS ============
router.post('/ledgers', authMiddleware, adminMiddleware, accountingController.createLedger);
router.get('/ledgers', authMiddleware, accountingController.getLedgers);
router.patch('/ledgers/:id/balance', authMiddleware, adminMiddleware, validateId, accountingController.updateLedgerBalance);

module.exports = router;