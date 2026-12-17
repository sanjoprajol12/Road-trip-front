import { useState } from 'react';
import { Button } from '../../components/Button';
import { errorText, t } from '../../i18n/en';
import { useLocalEmailDemo } from '../site/hooks/useSite';
import { accountApi, useRiderSession } from './session';

// Unconfirmed riders (S1.4-P3, G2, D2): a banner on every page while the signed-in rider's email is not
// confirmed. They can read but not write; the API refuses their writes (email_unconfirmed), the banner says
// so before they try, and offers a new link (POST /auth/email/resend voids the previous one). The address is
// shown only to the rider themself. In the local demo mode (no email delivery) it says so honestly instead.

export function UnconfirmedBanner() {
  const rider = useRiderSession().data?.rider;
  const demo = useLocalEmailDemo(!!rider && !rider.emailVerified);
  if (!rider || rider.emailVerified) return null;
  if (demo)
    return (
      <section aria-label={t.unconfirmed.label} className="border-b border-line bg-surface-subtle">
        <p className="mx-auto max-w-[78rem] px-4 py-3 sm:px-6 lg:px-8">
          <span className="font-semibold">{t.unconfirmed.demoTitle}.</span> {t.unconfirmed.demoBody}
        </p>
      </section>
    );
  return (
    <section aria-label={t.unconfirmed.label} className="border-b border-line bg-surface-subtle">
      <div className="mx-auto flex max-w-[78rem] flex-col gap-2 px-4 py-3 sm:px-6 lg:px-8">
        <p>
          <span className="font-semibold">{t.unconfirmed.title}.</span> {t.unconfirmed.body(rider.email)}
        </p>
        <ResendConfirmation email={rider.email} />
      </div>
    </section>
  );
}

/** "Send a new link", with the result in a live region beside it. */
export function ResendConfirmation({ email }: { email: string }) {
  const session = useRiderSession();
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);

  async function resend() {
    setBusy(true);
    setResult(null);
    try {
      await accountApi.resendConfirmation(session.data?.csrfToken ?? null);
      setResult({ ok: true, text: t.unconfirmed.resent(email) });
    } catch (e) {
      setResult({ ok: false, text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button variant="secondary" busy={busy} busyLabel={t.unconfirmed.resending} onClick={resend}>
        {t.unconfirmed.resend}
      </Button>
      <p role="status" className={`font-semibold ${result?.ok ? 'text-success' : 'text-danger'}`}>
        {result?.text ?? ''}
      </p>
    </div>
  );
}
