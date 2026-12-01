import { Link, useLocation } from 'react-router-dom';
import { Construction } from 'lucide-react';
import AppLayout from '../../components/layout/AppLayout';
import { useAuth } from '../../contexts/AuthContext';
import { ROLE_HOME } from '../../utils/roles';

// Shown for links that have no page yet. Keeps the user logged in and inside the app (never bounces to landing).
export default function ComingSoon({ title = 'Page not available yet' }) {
  const { userRole } = useAuth();
  const { pathname } = useLocation();
  return (
    <AppLayout title={title}>
      <div className="p-10 flex flex-col items-center text-center text-gray-500">
        <Construction size={40} className="mb-3 text-gray-400" />
        <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
        <p className="text-sm mt-1 mb-5">
          <code className="bg-gray-100 px-1.5 py-0.5 rounded">{pathname}</code> isn't built yet.
        </p>
        <Link to={ROLE_HOME[userRole] || '/'} className="px-4 py-2 rounded-lg bg-primary text-white text-sm font-medium">
          Back to dashboard
        </Link>
      </div>
    </AppLayout>
  );
}
