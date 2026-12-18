import { travel } from '../i18n/travel';
import { useSite } from '../features/site/hooks/useSite';
import { useQueryClient } from '@tanstack/react-query';
import { CircleUser, LogIn, LogOut, UserPlus } from 'lucide-react';
import { useState } from 'react';
import { Link, Outlet } from 'react-router';
import {
  accountApi,
  refreshSession,
  setSession,
  signedOut,
  useRiderSession,
} from '../features/account/session';
import { UnconfirmedBanner } from '../features/account/UnconfirmedBanner';
import { t } from '../i18n/en';

// Public site shell (DESIGN_SYSTEM §11, S1.4-P1): skip link, a header with the site name and the account
// state, then the page. A guest sees "Sign in" and "Create an account"; a signed-in rider sees their name and
// "Sign out", which ends the session on the server. While the session is unknown the account area stays empty
// (no flash of the wrong state). The API decides everything (SA-6).

const linkClass =
  'inline-flex min-h-11 items-center gap-2 rounded-sm px-3 font-semibold text-ink hover:bg-surface-subtle';

export function SiteLayout() {
  const site = useSite();
  return (
    <div className="flex min-h-dvh flex-col bg-page">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:bg-page focus:px-3 focus:py-2"
      >
        {t.skipToContent}
      </a>
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-[78rem] flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex min-h-11 min-w-0 items-center wrap-anywhere font-display text-xl font-bold tracking-[0.02em] uppercase"
          >
            {site.data?.name ?? t.brand}
          </Link>
          <AccountArea registrationOpen={site.data?.registrationOpen !== false} />
        </div>
      </header>
      {/* S1.4-P3: for a signed-in rider whose email is not confirmed yet (G2). */}
      <UnconfirmedBanner />
      <Outlet />
    </div>
  );
}

function AccountArea({ registrationOpen }: { registrationOpen: boolean }) {
  const session = useRiderSession();
  const client = useQueryClient();
  const [busy, setBusy] = useState(false);
  const rider = session.data?.rider;

  async function signOut() {
    setBusy(true);
    // Signed out locally even if the session had already ended on the server.
    await accountApi.logout(session.data?.csrfToken ?? null).catch(() => undefined);
    setSession(client, signedOut);
    await refreshSession(client).catch(() => undefined);
    setBusy(false);
  }

  if (!session.data) return null;
  return (
    <nav aria-label={t.header.label}>
      {rider ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <p className="text-sm text-muted">{t.header.signedInAs(rider.displayName)}</p>
          {/* S1.4-P6: the account pages. */}
          <Link to="/trips" className={linkClass}>
            {travel.trips}
          </Link>
          <Link to="/account" className={linkClass}>
            <CircleUser aria-hidden="true" size={20} strokeWidth={1.75} />
            {t.header.account}
          </Link>
          <button
            type="button"
            onClick={signOut}
            disabled={busy}
            className={`${linkClass} disabled:opacity-60`}
          >
            <LogOut aria-hidden="true" size={20} strokeWidth={1.75} />
            {busy ? t.header.signingOut : t.header.signOut}
          </button>
        </div>
      ) : (
        <ul className="flex flex-wrap items-center gap-1">
          <li>
            <Link to="/sign-in" className={linkClass}>
              <LogIn aria-hidden="true" size={20} strokeWidth={1.75} />
              {t.header.signIn}
            </Link>
          </li>
          {registrationOpen && (
            <li>
              <Link
                to="/sign-up"
                className="inline-flex min-h-11 items-center gap-2 rounded-sm border border-crimson bg-crimson px-3 font-semibold text-white hover:bg-crimson-deep"
              >
                <UserPlus aria-hidden="true" size={20} strokeWidth={1.75} />
                {t.header.signUp}
              </Link>
            </li>
          )}
        </ul>
      )}
    </nav>
  );
}
