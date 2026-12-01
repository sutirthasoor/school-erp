import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../common/LoadingSpinner';
import { ROLE_HOME } from '../../utils/roles';

export default function ProtectedRoute({ children, requiredRole = [] }) {
  const { isAuthenticated, userRole, loading } = useAuth();
  const location = useLocation();

  if (loading) return <LoadingSpinner />;
  if (!isAuthenticated) return <Navigate to="/" replace state={{ from: location.pathname }} />;

  if (requiredRole.length > 0 && !requiredRole.includes(userRole)) {
    // Bounce them to their own home, not someone else's
    return <Navigate to={ROLE_HOME[userRole] || '/'} replace />;
  }

  return children;
}
