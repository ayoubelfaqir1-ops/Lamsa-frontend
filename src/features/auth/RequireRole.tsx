import { Navigate, Outlet, useLocation } from 'react-router';
import { LoadError, Loading } from '@/components/ui/Status';
import { useAuth } from './queries';

/** Sends visitors to log in, and brings them back to the page they wanted. */
export function RequireRole({ role }: { role?: 'artisan' }) {
  const { user, isSignedIn, isLoading, error, refetch } = useAuth();
  const { pathname, search } = useLocation();

  if (!isSignedIn) return <Navigate to={`/login?next=${encodeURIComponent(pathname + search)}`} replace />;
  if (isLoading) return <Loading />;
  if (!user) return <LoadError error={error} retry={refetch} />;
  if (role && user.role !== role) return <Navigate to="/account" replace />;
  return <Outlet />;
}
