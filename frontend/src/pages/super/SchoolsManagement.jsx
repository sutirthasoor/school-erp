import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, LogIn, Power, KeyRound, X, Users, GraduationCap } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const EMPTY = { name: '', address: '', phone: '', email: '', admin_name: '', admin_email: '', admin_password: '' };
const input = 'w-full px-3 py-2 rounded-lg border border-gray-200 bg-gray-50 text-sm focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none';

export default function SchoolsManagement() {
  const { selectSchool } = useAuth();
  const navigate = useNavigate();
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const res = await api.get('/schools');
      setSchools(res.data.data || []);
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to load schools');
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/schools', form);
      toast.success('School created');
      setForm(EMPTY); setShowForm(false); load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create school');
    } finally { setSaving(false); }
  };

  const toggle = async (s) => {
    const status = s.status === 'active' ? 'inactive' : 'active';
    if (status === 'inactive' && !window.confirm(`Suspend ${s.name}? Its users will be unable to sign in.`)) return;
    try { await api.put(`/schools/${s.id}`, { status }); load(); }
    catch (err) { toast.error(err.response?.data?.message || 'Update failed'); }
  };

  const resetPw = async (s) => {
    const password = window.prompt(`New password for ${s.name}'s admin (min 8 chars):`);
    if (!password) return;
    try { await api.post(`/schools/${s.id}/reset-admin-password`, { password }); toast.success('Admin password reset'); }
    catch (err) { toast.error(err.response?.data?.message || 'Reset failed'); }
  };

  const enter = (s) => { selectSchool(s); navigate('/admin'); };

  return (
    <AppLayout title="Schools">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">Each school has its own admin, data and users. Only you (Super Admin) can see all schools.</p>
          <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark">
            <Plus size={16} /> Add School
          </button>
        </div>

        {loading ? <p className="text-gray-500">Loading…</p> : schools.length === 0 ? (
          <div className="p-10 text-center text-gray-500 bg-white rounded-xl border border-gray-200">No schools yet. Click “Add School”.</div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
            {schools.map((s) => (
              <div key={s.id} className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold text-gray-900">{s.name}</h3>
                    <p className="text-xs text-gray-500">{s.slug}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{s.status}</span>
                </div>
                <div className="flex gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1.5"><GraduationCap size={15} />{s.student_count} students</span>
                  <span className="flex items-center gap-1.5"><Users size={15} />{s.teacher_count} teachers</span>
                </div>
                <div className="flex gap-2 mt-auto pt-1">
                  <button onClick={() => enter(s)} disabled={s.status !== 'active'} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-white text-sm font-medium disabled:opacity-40">
                    <LogIn size={15} /> Manage
                  </button>
                  <button onClick={() => resetPw(s)} title="Reset admin password" className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"><KeyRound size={16} /></button>
                  <button onClick={() => toggle(s)} title={s.status === 'active' ? 'Suspend' : 'Activate'} className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"><Power size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <form onSubmit={create} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 space-y-3 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-lg font-bold">New School</h2>
              <button type="button" onClick={() => setShowForm(false)}><X size={20} /></button>
            </div>
            <input className={input} placeholder="School name *" value={form.name} onChange={set('name')} required />
            <input className={input} placeholder="Address" value={form.address} onChange={set('address')} />
            <div className="grid grid-cols-2 gap-3">
              <input className={input} placeholder="Phone" value={form.phone} onChange={set('phone')} />
              <input className={input} type="email" placeholder="School email" value={form.email} onChange={set('email')} />
            </div>
            <p className="text-xs font-semibold text-gray-500 pt-2">FIRST SCHOOL ADMIN</p>
            <input className={input} placeholder="Admin name" value={form.admin_name} onChange={set('admin_name')} />
            <input className={input} type="email" placeholder="Admin email *" value={form.admin_email} onChange={set('admin_email')} required />
            <input className={input} type="password" placeholder="Admin password * (min 8)" value={form.admin_password} onChange={set('admin_password')} minLength={8} required />
            <button disabled={saving} className="w-full px-4 py-2.5 rounded-lg bg-primary text-white font-medium disabled:opacity-50">{saving ? 'Creating…' : 'Create School'}</button>
          </form>
        </div>
      )}
    </AppLayout>
  );
}
