import React from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import api from '../../../services/api';
import { formatDate } from '../../../utils/helpers';
import { Page, State, Card, Stat, Table, Badge, FormCard, useLoad, money, rowsOf, btnCls } from '../../../components/crud/Crud';

const VOUCHERS = '/accounting/vouchers';
const VTYPES = [{ value: 'receipt', label: 'Receipt' }, { value: 'payment', label: 'Payment' }, { value: 'contra', label: 'Contra' }];

export function VoucherForm() {
  const { id } = useParams();
  const [sp] = useSearchParams();
  const { data, loading, error } = useLoad(async () => (id ? (await api.get(`/accounting/vouchers/${id}`)).data.data : {}), [id]);
  const fields = [
    { name: 'type', label: 'Voucher type', type: 'select', options: VTYPES, required: true },
    { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
    { name: 'date', label: 'Date', type: 'date' },
    { name: 'description', label: 'Narration / description', type: 'textarea' },
  ];
  return (
    <Page title={id ? 'Edit Voucher' : 'New Voucher'} back={VOUCHERS}>
      <State loading={loading} error={error}>
        <FormCard fields={fields} cancelTo={VOUCHERS}
          initial={id ? { type: data?.type, amount: data?.amount, date: data?.date, description: data?.description } : { type: sp.get('type') || 'receipt' }}
          onSubmit={(v) => (id ? api.put(`/accounting/vouchers/${id}`, v) : api.post('/accounting/vouchers', v))}
          submitLabel={id ? 'Update Voucher' : 'Create Voucher'} />
      </State>
    </Page>
  );
}

export function VoucherDetails() {
  const { id } = useParams();
  const { data: v, loading, error } = useLoad(async () => (await api.get(`/accounting/vouchers/${id}`)).data.data, [id]);
  return (
    <Page title="Voucher" back={VOUCHERS} actions={<Link to={`${VOUCHERS}/edit/${id}`} className={btnCls}>Edit</Link>}>
      <State loading={loading} error={error}>
        {v && (
          <Card title={v.voucher_number}>
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-gray-500">Type</dt><dd className="font-medium capitalize">{v.type}</dd></div>
              <div><dt className="text-gray-500">Amount</dt><dd className="font-medium">{money(v.amount)}</dd></div>
              <div><dt className="text-gray-500">Date</dt><dd className="font-medium">{formatDate(v.date)}</dd></div>
              <div className="col-span-2"><dt className="text-gray-500">Description</dt><dd>{v.description || '—'}</dd></div>
            </dl>
          </Card>
        )}
      </State>
    </Page>
  );
}

const LEDGER_TYPES = ['Asset', 'Liability', 'Income', 'Expense', 'Equity'];

export function LedgerList() {
  const { data, loading, error } = useLoad(async () => rowsOf((await api.get('/accounting/ledgers')).data.data));
  const total = (data || []).reduce((a, l) => a + Number(l.balance || 0), 0);
  return (
    <Page title="Ledgers" actions={<Link to="/accounting/ledgers/add" className={btnCls}>+ New Ledger</Link>}>
      <State loading={loading} error={error}>
        <div className="grid grid-cols-2 gap-4 max-w-md"><Stat label="Ledgers" value={data?.length || 0} /><Stat label="Net balance" value={money(total)} /></div>
        <Table rows={data} empty="No ledgers yet."
          columns={[{ label: 'Ledger', key: 'ledger_name' }, { label: 'Type', key: 'type' }, { label: 'Balance', render: (r) => money(r.balance) }, { label: 'Created', render: (r) => formatDate(r.created_at) }]} />
      </State>
    </Page>
  );
}

export function LedgerForm() {
  return (
    <Page title="New Ledger" back="/accounting/ledgers">
      <FormCard cancelTo="/accounting/ledgers" submitLabel="Create Ledger" onSubmit={(v) => api.post('/accounting/ledgers', { balance: 0, ...v })}
        fields={[{ name: 'ledger_name', label: 'Ledger name', required: true }, { name: 'type', label: 'Type', type: 'select', options: LEDGER_TYPES, required: true }, { name: 'balance', label: 'Opening balance (₹)', type: 'number' }]} />
    </Page>
  );
}

export function BillForm() {
  return (
    <Page title="New Bill" back="/accounting">
      <FormCard cancelTo="/accounting" submitLabel="Create Bill" onSubmit={(v) => api.post('/accounting/bills', v)}
        initial={{ status: 'pending' }}
        fields={[
          { name: 'bill_type', label: 'Bill type', type: 'select', options: ['Purchase', 'Service', 'Utility', 'Other'], required: true },
          { name: 'vendor_name', label: 'Vendor', required: true },
          { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
          { name: 'status', label: 'Status', type: 'select', options: ['pending', 'paid', 'overdue', 'cancelled'] },
          { name: 'bill_date', label: 'Bill date', type: 'date' }, { name: 'due_date', label: 'Due date', type: 'date' },
          { name: 'description', label: 'Description', type: 'textarea' }]} />
    </Page>
  );
}

export function FeeCollectionForm() {
  const { data: students, loading, error } = useLoad(async () => rowsOf((await api.get('/accounting/students')).data.data));
  return (
    <Page title="Collect Fee" back="/accounting/fees">
      <State loading={loading} error={error}>
        <FormCard cancelTo="/accounting/fees" submitLabel="Record Fee" onSubmit={(v) => api.post('/accounting/fee-collections', v)}
          initial={{ status: 'paid', fee_type: 'tuition', payment_method: 'Cash' }}
          fields={[
            { name: 'student_id', label: 'Student', type: 'select', required: true, options: (students || []).map((s) => ({ value: s.id, label: `${s.name} (${s.class || '—'} · ${s.student_id || ''})` })) },
            { name: 'fee_type', label: 'Fee type', type: 'select', options: ['tuition', 'infrastructure', 'exam', 'late', 'fine'], required: true },
            { name: 'amount', label: 'Amount (₹)', type: 'number', required: true },
            { name: 'status', label: 'Status', type: 'select', options: ['pending', 'paid', 'overdue', 'cancelled'] },
            { name: 'due_date', label: 'Due date', type: 'date' }, { name: 'paid_date', label: 'Paid date', type: 'date' },
            { name: 'payment_method', label: 'Payment method', type: 'select', options: ['Cash', 'Bank Transfer', 'Online', 'Cheque'] },
            { name: 'transaction_id', label: 'Transaction / cheque no.' }]} />
      </State>
    </Page>
  );
}

export function FeeCollectionsIndex() {
  const { data, loading, error } = useLoad(async () => (await api.get('/accounting/fee-collections')).data);
  const rows = rowsOf(data?.data);
  const paid = rows.filter((f) => f.status === 'paid').reduce((a, f) => a + Number(f.amount || 0), 0);
  const due = rows.filter((f) => f.status === 'pending').reduce((a, f) => a + Number(f.amount || 0), 0);
  return (
    <Page title="Fee Collections" actions={<Link to="/accounting/fees/collection" className={btnCls}>+ Collect Fee</Link>}>
      <State loading={loading} error={error}>
        <div className="grid grid-cols-3 gap-4 max-w-xl"><Stat label="Records" value={rows.length} /><Stat label="Collected" value={money(paid)} /><Stat label="Pending" value={money(due)} /></div>
        <Table rows={rows} empty="No fee records yet." columns={[
          { label: 'Student', render: (r) => r.students?.name || '—' }, { label: 'Class', render: (r) => r.students?.class || '—' },
          { label: 'Type', key: 'fee_type' }, { label: 'Amount', render: (r) => money(r.amount) },
          { label: 'Due', render: (r) => formatDate(r.due_date) }, { label: 'Status', render: (r) => <Badge v={r.status} /> }]} />
      </State>
    </Page>
  );
}

export function AccountingReports() {
  const year = new Date().getFullYear();
  const [y, setY] = React.useState(year);
  const { data, loading, error } = useLoad(async () => (await api.get(`/accounting/financial-report?year=${y}`)).data.data, [y]);
  const months = Object.entries(data?.monthly || {}).sort();
  return (
    <Page title="Financial Reports" actions={
      <select value={y} onChange={(e) => setY(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 text-sm">
        {[0, 1, 2, 3].map((i) => <option key={i} value={year - i}>{year - i}</option>)}</select>}>
      <State loading={loading} error={error}>
        <div className="grid grid-cols-3 gap-4 max-w-xl">
          <Stat label="Revenue" value={money(data?.total?.revenue)} /><Stat label="Expenditure" value={money(data?.total?.expenditure)} />
          <Stat label="Net" value={money((data?.total?.revenue || 0) - (data?.total?.expenditure || 0))} />
        </div>
        <Card title="Monthly summary">
          <Table rows={months.map(([m, v]) => ({ id: m, m, ...v }))} empty={`No transactions in ${y}.`} columns={[
            { label: 'Month', key: 'm' }, { label: 'Revenue', render: (r) => money(r.revenue) },
            { label: 'Expenditure', render: (r) => money(r.expenditure) }, { label: 'Net', render: (r) => money(r.revenue - r.expenditure) }]} />
        </Card>
      </State>
    </Page>
  );
}
