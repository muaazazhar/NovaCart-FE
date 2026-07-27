import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/app/store';
import { ROUTES } from '@/shared/constants';
import type { UserRole } from '@/shared/types';

interface ProtectedRouteProps {
  roles?: UserRole[];
  children?: ReactNode;
}

interface AuthRedirectState {
  from?: string;
}

export function ProtectedRoute({ roles, children }: ProtectedRouteProps) {
  const location = useLocation();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);

  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTES.login}
        state={{ from: location.pathname } satisfies AuthRedirectState}
        replace
      />
    );
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Navigate to={ROUTES.home} replace />;
  }

  return children ?? <Outlet />;
}
