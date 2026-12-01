// Per-request tenant (school) context. Set by authMiddleware, read by the scoped Supabase client.
const { AsyncLocalStorage } = require('async_hooks');
const als = new AsyncLocalStorage();

// Every table that holds school-owned data. Each must have a school_id column (see sql/001_multi_school.sql).
const TENANT_TABLES = new Set([
  'users', 'students', 'teachers', 'parents',
  'exam_management', 'exam_results',
  'hostel_management', 'hostel_room_allocations', 'facilities',
  'fee_collections', 'bills', 'vouchers', 'ledgers', 'ledger_transactions', 'accounts',
  'inventory',
  'teacher_leaves', 'teacher_schedules', 'parent_communications',
]);

module.exports = {
  als,
  TENANT_TABLES,
  getContext: () => als.getStore(),
  runWithContext: (ctx, fn) => als.run(ctx, fn),
};
