import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../stores/authStore.js';

export default function RoleGuard({ allowed }) {
  const user = useAuthStore((state) => state.user);
  if (!user) return null;
  if (!allowed.includes(user.role)) {
    if (user.role === 'superadmin') {
      return <Navigate to="/superadmin" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
