const { getSupabase } = require('../config/supabase');

const wrap = (fn) => async (req, res) => {
  try { await fn(req, res, getSupabase()); }
  catch (e) { res.status(e.status || 500).json({ success: false, message: e.message }); }
};
const ok = (res, data, code = 200) => res.status(code).json({ success: true, data });
const num = (v) => Number(v) || 0;

module.exports = {
  // ---------- accounting ----------
  listStudents: wrap(async (req, res, db) => {
    const { data, error } = await db.from('students').select('id, name, student_id, class').order('name');
    if (error) throw error; ok(res, data);
  }),
  getVoucher: wrap(async (req, res, db) => {
    const { data, error } = await db.from('vouchers').select('*').eq('id', req.params.id).single();
    if (error) throw error; ok(res, data);
  }),
  updateVoucher: wrap(async (req, res, db) => {
    const { voucher_number, id, created_at, ...patch } = req.body;
    const { data, error } = await db.from('vouchers').update(patch).eq('id', req.params.id).select().single();
    if (error) throw error; ok(res, data);
  }),
  deleteVoucher: wrap(async (req, res, db) => {
    const { error } = await db.from('vouchers').delete().eq('id', req.params.id);
    if (error) throw error; res.json({ success: true, message: 'Voucher deleted' });
  }),
  bulkDeleteVouchers: wrap(async (req, res, db) => {
    const { error } = await db.from('vouchers').delete().in('id', req.body.ids || []);
    if (error) throw error; res.json({ success: true, message: 'Vouchers deleted' });
  }),
  // ---------- office ----------
  createRevenue: wrap(async (req, res, db) => {
    const { data, error } = await db.from('accounts').insert([{ ...req.body, account_type: 'revenue' }]).select().single();
    if (error) throw error; ok(res, data, 201);
  }),
  createExpenditure: wrap(async (req, res, db) => {
    const { data, error } = await db.from('accounts').insert([{ ...req.body, account_type: 'expenditure' }]).select().single();
    if (error) throw error; ok(res, data, 201);
  }),
  // ---------- teachers ----------
  listLeaves: wrap(async (req, res, db) => {
    let q = db.from('teacher_leaves').select('*, teachers(name, teacher_id)').order('created_at', { ascending: false });
    if (req.query.teacher_id) q = q.eq('teacher_id', req.query.teacher_id);
    if (req.query.status) q = q.eq('status', req.query.status);
    const { data, error } = await q; if (error) throw error; ok(res, data);
  }),
  createLeave: wrap(async (req, res, db) => {
    const { teacher_id, type, from_date, to_date, reason } = req.body;
    if (!teacher_id || !from_date || !to_date) return res.status(400).json({ success: false, message: 'teacher_id, from_date, to_date required' });
    const { data, error } = await db.from('teacher_leaves').insert([{ teacher_id, type, from_date, to_date, reason }]).select().single();
    if (error) throw error; ok(res, data, 201);
  }),
  setLeaveStatus: wrap(async (req, res, db) => {
    if (!['approved', 'rejected', 'pending'].includes(req.body.status)) return res.status(400).json({ success: false, message: 'Invalid status' });
    const { data, error } = await db.from('teacher_leaves').update({ status: req.body.status }).eq('id', req.params.id).select().single();
    if (error) throw error; ok(res, data);
  }),
  listSchedule: wrap(async (req, res, db) => {
    const { data, error } = await db.from('teacher_schedules').select('*').eq('teacher_id', req.params.teacherId).order('period');
    if (error) throw error; ok(res, data);
  }),
  addSchedule: wrap(async (req, res, db) => {
    const { day, period, start_time, end_time, class: cls, subject, room } = req.body;
    if (!day) return res.status(400).json({ success: false, message: 'day required' });
    const { data, error } = await db.from('teacher_schedules').insert([{ teacher_id: req.params.teacherId, day, period: period || null, start_time, end_time, class: cls, subject, room }]).select().single();
    if (error) throw error; ok(res, data, 201);
  }),
  deleteSchedule: wrap(async (req, res, db) => {
    const { error } = await db.from('teacher_schedules').delete().eq('id', req.params.id);
    if (error) throw error; res.json({ success: true });
  }),
  teacherPerformance: wrap(async (req, res, db) => {
    const { data: t, error } = await db.from('teachers').select('*').eq('id', req.params.id).single();
    if (error) throw error;
    const { data: leaves } = await db.from('teacher_leaves').select('status, from_date, to_date').eq('teacher_id', t.id);
    const days = (l) => Math.max(1, Math.round((new Date(l.to_date) - new Date(l.from_date)) / 864e5) + 1);
    const approved = (leaves || []).filter((l) => l.status === 'approved');
    let results = [];
    if (t.class_alloted) {
      const { data: studs } = await db.from('students').select('id').eq('class', t.class_alloted);
      const ids = (studs || []).map((s) => s.id);
      if (ids.length) {
        let q = db.from('exam_results').select('*').in('student_id', ids);
        const { data } = await q; results = data || [];
        if (t.subject) { const f = results.filter((r) => !r.subject || String(r.subject).toLowerCase() === String(t.subject).toLowerCase()); results = f; }
      }
    }
    const pct = results.map((r) => {
      const got = num(r.marks_obtained ?? r.marks ?? r.obtained_marks);
      const tot = num(r.total_marks ?? r.max_marks) || 100;
      return (got / tot) * 100;
    });
    const avg = pct.length ? pct.reduce((a, b) => a + b, 0) / pct.length : null;
    ok(res, {
      teacher: t,
      class_alloted: t.class_alloted || null, subject: t.subject || null,
      students_assessed: new Set(results.map((r) => r.student_id)).size,
      results_count: results.length,
      average_percentage: avg === null ? null : Math.round(avg * 10) / 10,
      pass_rate: pct.length ? Math.round((pct.filter((p) => p >= 40).length / pct.length) * 1000) / 10 : null,
      leaves: { total: (leaves || []).length, approved: approved.length, approved_days: approved.reduce((a, l) => a + days(l), 0) },
    });
  }),
  listAllocations: wrap(async (req, res, db) => {
    const { data, error } = await db.from('teachers').select('id, name, teacher_id, class_alloted, subject').order('name');
    if (error) throw error; ok(res, data);
  }),
  // ---------- parents ----------
  parentFees: wrap(async (req, res, db) => {
    const { data: p, error } = await db.from('parents').select('id, name, child_id, child_name').eq('id', req.params.id).single();
    if (error) throw error;
    let fees = [];
    if (p.child_id) {
      const { data } = await db.from('fee_collections').select('*').eq('student_id', p.child_id).order('due_date', { ascending: false });
      fees = data || [];
    }
    const sum = (f) => fees.filter(f).reduce((a, x) => a + num(x.amount), 0);
    ok(res, { parent: p, fees, totals: { paid: sum((x) => x.status === 'paid'), pending: sum((x) => x.status !== 'paid' && x.status !== 'cancelled') } });
  }),
  parentChildren: wrap(async (req, res, db) => {
    const { data: p, error } = await db.from('parents').select('id, name, child_id, child_name').eq('id', req.params.id).single();
    if (error) throw error;
    let children = [];
    if (p.child_id) { const { data } = await db.from('students').select('*').eq('id', p.child_id); children = data || []; }
    ok(res, { parent: p, children });
  }),
  listComms: wrap(async (req, res, db) => {
    const { data, error } = await db.from('parent_communications').select('*').eq('parent_id', req.params.id).order('created_at', { ascending: false });
    if (error) throw error; ok(res, data);
  }),
  createComm: wrap(async (req, res, db) => {
    const { channel, subject, message } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'message required' });
    const { data, error } = await db.from('parent_communications').insert([{ parent_id: req.params.id, channel, subject, message, sent_by: req.user.id }]).select().single();
    if (error) throw error; ok(res, data, 201);
  }),
};
