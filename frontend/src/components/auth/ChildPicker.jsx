import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AppLayout from '../layout/AppLayout';
import api from '../../services/api';

// Parent pages need a :childId. When the sidebar/dashboard links without one, let the parent choose.
export default function ChildPicker({ base, title = 'Select a child' }) {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/parents/dashboard')
      .then((r) => setChildren(r.data?.data?.children || []))
      .catch(() => setChildren([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout title={title}>
      <div className="p-6 max-w-2xl">
        {loading ? <p className="text-gray-500">Loading…</p> : children.length === 0 ? (
          <p className="text-gray-500">No children linked to your account yet.</p>
        ) : (
          <div className="space-y-3">
            {children.map((c) => (
              <Link key={c.id} to={`${base}/${c.id}`}
                className="flex items-center gap-3 p-4 bg-white rounded-xl border border-gray-200 hover:border-primary transition-colors">
                <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold">
                  {c.name?.charAt(0) || 'S'}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{c.name}</p>
                  {c.class && <p className="text-xs text-gray-500">Class {c.class}</p>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
