import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { t } from '../../i18n/en';
import { useRiderSession } from './session';

// Guard for account pages (S1.4-P4; used from S1.4-P6). Navigation only: every API route checks the session
// itself (SA-6), so this protects nothing on its own. Without a session it sends the person to sign in and
// back here afterwards; while the session is unknown it shows the loading state, never the page.
export function RequireRider({ children }: { children: ReactNode }) {
  const session = useRiderSession();
  const location = useLocation();
  if (session.isPending) return <StatusPanel kind="loading" message={t.loading} />;
  if (!session.data?.rider) {
    const next = `${location.pathname}${location.search}`;
    return <Navigate to={`/sign-in?next=${encodeURIComponent(next)}`} replace />;
  }
  return children;
}
