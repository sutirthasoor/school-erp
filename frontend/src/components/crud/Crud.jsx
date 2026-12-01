import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import AppLayout from '../layout/AppLayout';

export const inputCls = 'w-full px-3.5 py-2.5 rounded-lg border border-gray-200 bg-gray-50 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none';
export const btnCls = 'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark disabled:opacity-50';
export const btnGhost = 'inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50';
export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
export const errMsg = (e) => e?.response?.data?.message || e?.message || 'Something went wrong';
export const rowsOf = (d) => (Array.isArray(d) ? d : d?.items || d?.data || []);

export function Page({ title, back, actions, children }) {
  return (
    <AppLayout title={title}>
      <div className="p-6 space-y-5 max-w-6xl">
        {(back || actions) && (
          <div className="flex items-center justify-between gap-3">
            {back ? <Link to={back} className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800"><ArrowLeft size={16} /> Back</Link> : <span />}
            <div className="flex gap-2">{actions}</div>
          </div>
        )}
        {children}
      </div>
    </AppLayout>
  );
}

// Loads data once (and on demand). fn must return a promise of the value.
export function useLoad(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const reload = useCallback(async () => {
    setLoading(true); setError('');
    try { setData(await fn()); } catch (e) { setError(errMsg(e)); } finally { setLoading(false); }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload, setData };
}

export function State({ loading, error, children }) {
  if (loading) return <div className="p-8 text-center text-gray-500 flex items-center justify-center gap-2"><Loader2 className="animate-spin" size={18} /> Loading…</div>;
  if (error) return <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>;
  return children;
}

export function Card({ title, children, className = '' }) {
  return (
    <div className={`bg-white rounded-xl border border-gray-200 ${className}`}>
      {title && <div className="px-5 py-3 border-b border-gray-100 font-semibold text-gray-900 text-sm">{title}</div>}
      <div className="p-5">{children}</div>
    </div>
  );
}

export function Stat({ label, value }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-xl font-bold text-gray-900 mt-1">{value}</p>
    </div>
  );
}

export function Table({ columns, rows, empty = 'Nothing here yet.' }) {
  if (!rows?.length) return <p className="text-sm text-gray-500 py-6 text-center">{empty}</p>;
  return (
    <div className="overflow-x-auto bg-white rounded-xl border border-gray-200">
      <table className="w-full text-sm">
        <thead><tr className="bg-gray-50 text-left text-gray-500">
          {columns.map((c) => <th key={c.label} className="px-4 py-2.5 font-medium">{c.label}</th>)}
        </tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id || i} className="border-t border-gray-100">
              {columns.map((c) => <td key={c.label} className="px-4 py-2.5">{c.render ? c.render(r) : (r[c.key] ?? '—')}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Badge = ({ v }) => {
  const good = ['paid', 'approved', 'active', 'available'].includes(String(v).toLowerCase());
  const bad = ['rejected', 'overdue', 'cancelled', 'unavailable'].includes(String(v).toLowerCase());
  return <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${good ? 'bg-green-100 text-green-700' : bad ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{v || '—'}</span>;
};

/** fields: [{name,label,type?,options?,required?,full?}]  options: ['a','b'] | [{value,label}] */
export function FormCard({ fields, initial = {}, onSubmit, submitLabel = 'Save', cancelTo, onDone }) {
  const [values, setValues] = useState(initial);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  useEffect(() => { setValues((v) => ({ ...initial, ...v })); /* eslint-disable-next-line */ }, [JSON.stringify(initial)]);

  const set = (n) => (e) => setValues((v) => ({ ...v, [n]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const clean = Object.fromEntries(Object.entries(values).filter(([, v]) => v !== ''));
      await onSubmit(clean);
      toast.success('Saved');
      if (onDone) onDone(); else if (cancelTo) navigate(cancelTo);
    } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
  };

  return (
    <form onSubmit={submit} className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((f) => {
          const opts = (f.options || []).map((o) => (typeof o === 'string' ? { value: o, label: o } : o));
          return (
            <div key={f.name} className={f.full || f.type === 'textarea' ? 'md:col-span-2' : ''}>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">{f.label}{f.required && ' *'}</label>
              {f.type === 'select' ? (
                <select className={inputCls} value={values[f.name] ?? ''} onChange={set(f.name)} required={f.required}>
                  <option value="">Select…</option>
                  {opts.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : f.type === 'textarea' ? (
                <textarea rows={3} className={inputCls} value={values[f.name] ?? ''} onChange={set(f.name)} required={f.required} />
              ) : (
                <input type={f.type || 'text'} step={f.type === 'number' ? 'any' : undefined} className={inputCls}
                  value={values[f.name] ?? ''} onChange={set(f.name)} required={f.required} />
              )}
            </div>
          );
        })}
      </div>
      <div className="flex gap-3 mt-6">
        <button disabled={saving} className={btnCls}>{saving && <Loader2 size={16} className="animate-spin" />}{submitLabel}</button>
        {cancelTo && <Link to={cancelTo} className={btnGhost}>Cancel</Link>}
      </div>
    </form>
  );
}
