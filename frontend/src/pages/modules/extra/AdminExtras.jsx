import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../../services/api';
import { formatDate } from '../../../utils/helpers';
import { Page, State, Card, Stat, Table, Badge, FormCard, useLoad, money, rowsOf, errMsg, btnCls, btnGhost } from '../../../components/crud/Crud';

const useTeacher = (id) => useLoad(async () => (await api.get(`/teachers/${id}`)).data.data, [id]);
const useParent = (id) => useLoad(async () => (await api.get(`/parents/${id}`)).data.data, [id]);
const tBack = (id) => `/admin/teachers/${id}`;
const pBack = (id) => `/admin/parents/${id}`;
const CLASSES = ['Nursery', 'LKG', 'UKG', ...Array.from({ length: 12 }, (_, i) => String(i + 1))];

/* ---------------- TEACHER: allocate class/subject ---------------- */
export function TeacherAllocate() {
  const { id } = useParams();
  const { data: t, loading, error, reload } = useTeacher(id);
  const all = useLoad(async () => rowsOf((await api.get('/admin/teacher-allocations-list')).data.data));
  return (
    <Page title="Allocate Teacher" back={tBack(id)}>
      <State loading={loading} error={error}>
        {t && <>
          <Card title={`${t.name} — current allocation`}>
            <p className="text-sm text-gray-600">Class: <b>{t.class_alloted || 'Not allocated'}</b> · Subject: <b>{t.subject || '—'}</b></p>
          </Card>
          <FormCard submitLabel="Save Allocation" initial={{ class: t.class_alloted, subject: t.subject }}
            onSubmit={(v) => api.post('/admin/allocate-teacher', { teacher_id: id, ...v })} onDone={() => { reload(); all.reload(); }}
            fields={[{ name: 'class', label: 'Class', type: 'select', options: CLASSES, required: true }, { name: 'subject', label: 'Subject', required: true }]} />
          <Card title="All teacher allocations">
            <Table rows={all.data} columns={[{ label: 'Teacher', render: (r) => <Link className="text-primary" to={tBack(r.id)}>{r.name}</Link> }, { label: 'Class', key: 'class_alloted' }, { label: 'Subject', key: 'subject' }]} />
          </Card>
        </>}
      </State>
    </Page>
  );
}

/* ---------------- TEACHER: weekly schedule ---------------- */
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export function TeacherSchedule() {
  const { id } = useParams();
  const { data: t } = useTeacher(id);
  const { data, loading, error, reload } = useLoad(async () => rowsOf((await api.get(`/admin/teachers/${id}/schedule`)).data.data), [id]);
  const remove = async (sid) => { try { await api.delete(`/admin/teacher-schedule/${sid}`); reload(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <Page title={`Schedule${t ? ` — ${t.name}` : ''}`} back={tBack(id)}>
      <FormCard submitLabel="Add Period" onDone={reload} initial={{ day: 'Monday' }}
        onSubmit={(v) => api.post(`/admin/teachers/${id}/schedule`, v)}
        fields={[{ name: 'day', label: 'Day', type: 'select', options: DAYS, required: true }, { name: 'period', label: 'Period no.', type: 'number' },
          { name: 'start_time', label: 'Start', type: 'time' }, { name: 'end_time', label: 'End', type: 'time' },
          { name: 'class', label: 'Class', type: 'select', options: CLASSES }, { name: 'subject', label: 'Subject' }, { name: 'room', label: 'Room' }]} />
      <State loading={loading} error={error}>
        {DAYS.map((d) => {
          const rows = (data || []).filter((r) => r.day === d);
          return rows.length ? (
            <Card key={d} title={d}>
              <Table rows={rows} columns={[{ label: 'Period', key: 'period' }, { label: 'Time', render: (r) => `${r.start_time || '—'} – ${r.end_time || '—'}` },
                { label: 'Class', key: 'class' }, { label: 'Subject', key: 'subject' }, { label: 'Room', key: 'room' },
                { label: '', render: (r) => <button onClick={() => remove(r.id)} className="text-red-600 text-xs">Remove</button> }]} />
            </Card>) : null;
        })}
        {!data?.length && <p className="text-sm text-gray-500 text-center">No periods scheduled yet.</p>}
      </State>
    </Page>
  );
}

/* ---------------- TEACHER: leave (per teacher or all) ---------------- */
export function TeacherLeaves() {
  const { id } = useParams();
  const [status, setStatus] = useState('');
  const { data, loading, error, reload } = useLoad(async () => {
    const q = new URLSearchParams(); if (id) q.set('teacher_id', id); if (status) q.set('status', status);
    return rowsOf((await api.get(`/admin/teacher-leaves?${q}`)).data.data);
  }, [id, status]);
  const act = async (lid, s) => { try { await api.patch(`/admin/teacher-leaves/${lid}`, { status: s }); toast.success(`Leave ${s}`); reload(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <Page title={id ? 'Teacher Leave' : 'Leave Requests'} back={id ? tBack(id) : '/admin/teachers'}
      actions={<select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm">
        <option value="">All</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>}>
      {id && <FormCard submitLabel="Record Leave" onDone={reload} initial={{ type: 'casual' }}
        onSubmit={(v) => api.post('/admin/teacher-leaves', { teacher_id: id, ...v })}
        fields={[{ name: 'type', label: 'Type', type: 'select', options: ['sick', 'casual', 'annual', 'other'], required: true },
          { name: 'from_date', label: 'From', type: 'date', required: true }, { name: 'to_date', label: 'To', type: 'date', required: true },
          { name: 'reason', label: 'Reason', type: 'textarea' }]} />}
      <State loading={loading} error={error}>
        <Table rows={data} empty="No leave records." columns={[
          ...(id ? [] : [{ label: 'Teacher', render: (r) => <Link className="text-primary" to={tBack(r.teacher_id)}>{r.teachers?.name || '—'}</Link> }]),
          { label: 'Type', key: 'type' }, { label: 'From', render: (r) => formatDate(r.from_date) }, { label: 'To', render: (r) => formatDate(r.to_date) },
          { label: 'Reason', key: 'reason' }, { label: 'Status', render: (r) => <Badge v={r.status} /> },
          { label: '', render: (r) => r.status === 'pending' && (
            <span className="flex gap-3 text-xs"><button onClick={() => act(r.id, 'approved')} className="text-green-700">Approve</button><button onClick={() => act(r.id, 'rejected')} className="text-red-600">Reject</button></span>) }]} />
      </State>
    </Page>
  );
}

/* ---------------- TEACHER: performance ---------------- */
export function TeacherPerformance() {
  const { id } = useParams();
  const { data: p, loading, error } = useLoad(async () => (await api.get(`/admin/teachers/${id}/performance`)).data.data, [id]);
  const v = (x, suf = '') => (x === null || x === undefined ? 'No data' : `${x}${suf}`);
  return (
    <Page title={`Performance${p ? ` — ${p.teacher.name}` : ''}`} back={tBack(id)}>
      <State loading={loading} error={error}>
        {p && <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Stat label="Class / Subject" value={`${p.class_alloted || '—'} · ${p.subject || '—'}`} />
            <Stat label="Avg. student score" value={v(p.average_percentage, '%')} />
            <Stat label="Pass rate (≥40%)" value={v(p.pass_rate, '%')} />
            <Stat label="Students assessed" value={p.students_assessed} />
          </div>
          <Card title="Attendance / leave">
            <p className="text-sm text-gray-600">{p.leaves.total} leave request(s), {p.leaves.approved} approved covering <b>{p.leaves.approved_days}</b> day(s).</p>
          </Card>
          <p className="text-xs text-gray-500">Scores come from exam results of students in the teacher's allocated class{p.subject ? ' and subject' : ''} ({p.results_count} result rows).</p>
        </>}
      </State>
    </Page>
  );
}

/* ---------------- PARENT: communication log ---------------- */
export function ParentCommunicationLog() {
  const { id } = useParams();
  const { data: par } = useParent(id);
  const { data, loading, error, reload } = useLoad(async () => rowsOf((await api.get(`/admin/parents/${id}/communications`)).data.data), [id]);
  return (
    <Page title={`Communication${par ? ` — ${par.name}` : ''}`} back={pBack(id)}>
      <FormCard submitLabel="Log Message" onDone={reload} initial={{ channel: 'note' }}
        onSubmit={(v) => api.post(`/admin/parents/${id}/communications`, v)}
        fields={[{ name: 'channel', label: 'Channel', type: 'select', options: ['note', 'call', 'sms', 'email', 'meeting'] }, { name: 'subject', label: 'Subject' },
          { name: 'message', label: 'Message', type: 'textarea', required: true }]} />
      <State loading={loading} error={error}>
        <Table rows={data} empty="No communication logged." columns={[{ label: 'When', render: (r) => formatDate(r.created_at) }, { label: 'Channel', key: 'channel' }, { label: 'Subject', key: 'subject' }, { label: 'Message', key: 'message' }]} />
      </State>
    </Page>
  );
}

/* ---------------- PARENT: PTM attendance ---------------- */
export function ParentPTM() {
  const { id } = useParams();
  const { data: p, loading, error, reload } = useParent(id);
  const mark = async (attended) => { try { await api.patch(`/parents/${id}/ptm-attendance`, { attended }); toast.success('PTM recorded'); reload(); } catch (e) { toast.error(errMsg(e)); } };
  return (
    <Page title={`PTM Attendance${p ? ` — ${p.name}` : ''}`} back={pBack(id)}>
      <State loading={loading} error={error}>
        {p && <Card title="Parent-Teacher Meetings">
          <p className="text-4xl font-bold text-gray-900">{p.ptm_attendance ?? 0}</p>
          <p className="text-sm text-gray-500 mb-4">meetings attended</p>
          <div className="flex gap-3"><button onClick={() => mark(true)} className={btnCls}>Mark attended</button><button onClick={() => mark(false)} className={btnGhost}>Mark absent</button></div>
        </Card>}
      </State>
    </Page>
  );
}

/* ---------------- PARENT: fees of their child ---------------- */
export function ParentFees() {
  const { id } = useParams();
  const { data, loading, error } = useLoad(async () => (await api.get(`/admin/parents/${id}/fees`)).data.data, [id]);
  return (
    <Page title={`Fees${data ? ` — ${data.parent.name}` : ''}`} back={pBack(id)}>
      <State loading={loading} error={error}>
        {data && <>
          <div className="grid grid-cols-2 gap-4 max-w-md"><Stat label="Paid" value={money(data.totals.paid)} /><Stat label="Outstanding" value={money(data.totals.pending)} /></div>
          <Table rows={data.fees} empty={data.parent.child_id ? 'No fee records for this child.' : 'No child linked to this parent.'} columns={[
            { label: 'Type', key: 'fee_type' }, { label: 'Amount', render: (r) => money(r.amount) }, { label: 'Due', render: (r) => formatDate(r.due_date) },
            { label: 'Paid on', render: (r) => formatDate(r.paid_date) }, { label: 'Status', render: (r) => <Badge v={r.status} /> }]} />
        </>}
      </State>
    </Page>
  );
}

/* ---------------- PARENT: children ---------------- */
export function ParentChildren() {
  const { id } = useParams();
  const { data, loading, error } = useLoad(async () => (await api.get(`/admin/parents/${id}/children`)).data.data, [id]);
  return (
    <Page title={`Children${data ? ` — ${data.parent.name}` : ''}`} back={pBack(id)} actions={<Link to="/admin/students/add" className={btnCls}>+ Add Student</Link>}>
      <State loading={loading} error={error}>
        <Table rows={data?.children} empty="No children linked to this parent." columns={[
          { label: 'Name', render: (r) => <Link className="text-primary" to={`/admin/students/${r.id}`}>{r.name}</Link> },
          { label: 'Student ID', key: 'student_id' }, { label: 'Class', key: 'class' }, { label: 'Roll no.', key: 'roll_no' }]} />
      </State>
    </Page>
  );
}
