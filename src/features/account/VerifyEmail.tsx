import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { t } from '../../i18n/en';
import { ApiError } from '../../lib/api/client';
import { hasLinkToken, takeLinkToken } from './link-token';
import { accountApi, refreshSession, useRiderSession } from './session';
import { ResendConfirmation } from './UnconfirmedBanner';

// Email confirmation page (S1.4-P3, J2, B9). The link's token was removed from the address bar before the
// router started (link-token.ts); it waits in a ref (never state, storage or a URL) and is sent once, in the
// body of POST /auth/email/verify, as soon as the session is known (a signed-in rider's request needs its CSRF
// token). React StrictMode runs effects twice in development: the `sent` ref keeps it to one request. When the
// confirming rider is signed in here, the API rotates the session, so the session is read again.

type View = 'working' | 'done' | 'no-link' | 'invalid' | 'unsent';
const linkClass = 'font-semibold text-crimson-deep underline underline-offset-4';

export function VerifyEmail() {
  const session = useRiderSession();
  const client = useQueryClient();
  const token = useRef<string | null>(null);
  const sent = useRef(false);
  const [view, setView] = useState<View>(() => (hasLinkToken('/verify-email') ? 'working' : 'no-link'));

  useEffect(() => {
    token.current ??= takeLinkToken('/verify-email');
    if (!token.current || sent.current || session.isPending) return;
    sent.current = true;
    const value = token.current;
    token.current = null;
    accountApi.verifyEmail(value, session.data?.csrfToken ?? null).then(
      async () => {
        await refreshSession(client).catch(() => undefined);
        setView('done');
      },
      (e) => setView(e instanceof ApiError && e.code === 'invalid_token' ? 'invalid' : 'unsent'),
    );
  }, [session.isPending, session.data?.csrfToken, client]);

  const rider = session.data?.rider;
  if (view === 'working') return <StatusPanel kind="loading" message={t.verify.working} />;
  if (view === 'done')
    return (
      <StatusPanel kind="notice" title={t.verify.doneTitle}>
        <p>{t.verify.done}</p>
        {rider ? (
          <Link to="/" className={`mt-2 inline-block ${linkClass}`}>
            {t.verify.home}
          </Link>
        ) : (
          <p className="mt-2">
            {t.verify.doneSignIn}{' '}
            <Link to="/sign-in" className={linkClass}>
              {t.verify.signIn}
            </Link>
          </p>
        )}
      </StatusPanel>
    );

  const title =
    view === 'invalid'
      ? t.verify.invalidTitle
      : view === 'unsent'
        ? t.verify.unsentTitle
        : t.verify.noLinkTitle;
  const body = view === 'invalid' ? t.verify.invalid : view === 'unsent' ? t.verify.unsent : t.verify.noLink;
  return (
    <div className="flex max-w-[68ch] flex-col gap-4">
      <StatusPanel kind="notice" tone={view === 'no-link' ? 'neutral' : 'danger'} title={title}>
        {body}
      </StatusPanel>
      {/* A new link: signed-in, unconfirmed riders can ask here; others sign in first. */}
      {rider && !rider.emailVerified ? (
        <ResendConfirmation email={rider.email} />
      ) : !rider && !session.isPending ? (
        <p>
          <Link to="/sign-in?next=%2Fverify-email" className={linkClass}>
            {t.verify.askSignedOut}
          </Link>
        </p>
      ) : null}
    </div>
  );
}
