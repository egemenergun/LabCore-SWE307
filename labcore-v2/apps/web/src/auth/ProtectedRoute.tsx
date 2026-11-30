/** Owner: Emin İbrahimoğlu (Frontend) */
import { useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import type { Role } from '@labcore/shared';
import { ErrorState } from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/Spinner';
import { errorMessage } from '../api/client';
import { useAuth } from './AuthProvider';

/** Requires a session (else /login). With `roles`, other roles are sent back to the dashboard. */
export function ProtectedRoute({ roles }: { roles?: Role[] }) {
  const { user, isLoading, error } = useAuth();
  const location = useLocation();
  const wasSignedIn = useRef(false);
  if (user) wasSignedIn.current = true;

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center text-brand-600">
        <Spinner className="size-6" />
      </div>
    );
  }
  if (error) return <ErrorState message={errorMessage(error)} onRetry={() => window.location.reload()} />;
  // Remember the requested page only for visitors who never signed in; after a sign-out the next user starts at the dashboard.
  if (!user) return <Navigate to="/login" replace state={wasSignedIn.current ? undefined : { from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" replace />;
  return <Outlet />;
}
