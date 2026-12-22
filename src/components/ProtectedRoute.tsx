import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useWatchlistStore } from '../store/useWatchlistStore';

export function ProtectedRoute() {
  const authSession = useWatchlistStore((state) => state.authSession);
  const location = useLocation();

  if (!authSession) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}