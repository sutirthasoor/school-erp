const express = require('express');
const c = require('../controllers/extraController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const A = [authMiddleware, adminMiddleware];

const admin = express.Router();
admin.get('/teacher-leaves', ...A, c.listLeaves);
admin.post('/teacher-leaves', ...A, c.createLeave);
admin.patch('/teacher-leaves/:id', ...A, c.setLeaveStatus);
admin.get('/teacher-allocations-list', ...A, c.listAllocations);
admin.get('/teachers/:teacherId/schedule', ...A, c.listSchedule);
admin.post('/teachers/:teacherId/schedule', ...A, c.addSchedule);
admin.delete('/teacher-schedule/:id', ...A, c.deleteSchedule);
admin.get('/teachers/:id/performance', ...A, c.teacherPerformance);
admin.get('/parents/:id/fees', ...A, c.parentFees);
admin.get('/parents/:id/children', ...A, c.parentChildren);
admin.get('/parents/:id/communications', ...A, c.listComms);
admin.post('/parents/:id/communications', ...A, c.createComm);

const accounting = express.Router();
accounting.get('/students', authMiddleware, c.listStudents);
accounting.post('/vouchers/bulk-delete', ...A, c.bulkDeleteVouchers);
accounting.get('/vouchers/:id', authMiddleware, c.getVoucher);
accounting.put('/vouchers/:id', ...A, c.updateVoucher);
accounting.delete('/vouchers/:id', ...A, c.deleteVoucher);

const office = express.Router();
office.post('/accounts/revenue', ...A, c.createRevenue);
office.post('/accounts/expenditure', ...A, c.createExpenditure);

module.exports = { admin, accounting, office };
