import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/Button';
import { ErrorSummary } from '../../components/ErrorSummary';
import { Field } from '../../components/Field';
import { StatusPanel } from '../../components/StatusPanel';
import { errorText, t } from '../../i18n/en';
import { ApiError } from '../../lib/api/client';
import { hasLinkToken, takeLinkToken } from './link-token';
import { accountApi, setSession, signedOut, useRiderSession } from './session';

// Reset password (S1.4-P5, J4, B9): /reset-password#token=… (30 minutes, single use). The fragment was removed
// before the router started (link-token.ts); the token waits in a ref (never state, storage or a URL) until
// the reset is accepted or refused as invalid, so a corrected password can be sent again (the API checks the
// password before using the token). A reset ends every session and clears this device's cookie, so the page
// shows the signed-out state afterwards.

const passwordError = (p: string) =>
  !p ? t.form.passwordRequired : p.length < 12 || p.length > 128 ? t.form.passwordLength : undefined;
const linkClass = 'self-start font-semibold text-crimson-deep underline underline-offset-4';

export function ResetPassword() {
  const session = useRiderSession();
  const client = useQueryClient();
  const token = useRef<string | null>(null);
  const [view, setView] = useState<'form' | 'no-link' | 'invalid' | 'done'>(() =>
    hasLinkToken('/reset-password') ? 'form' : 'no-link',
  );
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string>();
  const [form, setForm] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    token.current ??= takeLinkToken('/reset-password');
  }, []);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const problem = passwordError(password);
    setError(problem);
    setForm(undefined);
    if (problem) return setAttempt((n) => n + 1);
    if (!token.current) return setView('invalid');
    setBusy(true);
    try {
      await accountApi.resetPassword(token.current, password, session.data?.csrfToken ?? null);
      token.current = null;
      setPassword('');
      setSession(client, signedOut);
      setView('done');
    } catch (e) {
      if (e instanceof ApiError && e.code === 'invalid_token') {
        token.current = null;
        setView('invalid');
      } else {
        const field = e instanceof ApiError ? e.fields?.password?.[0] : undefined;
        if (field) setError(field);
        else setForm(errorText(e));
        setAttempt((n) => n + 1);
      }
    } finally {
      setBusy(false);
    }
  }

  if (view === 'done')
    return (
      <div className="flex max-w-[68ch] flex-col gap-3">
        <StatusPanel kind="notice" title={t.reset.doneTitle}>
          {t.reset.done}
        </StatusPanel>
        <Link to="/sign-in" className={linkClass}>
          {t.reset.signIn}
        </Link>
      </div>
    );
  if (view !== 'form')
    return (
      <div className="flex max-w-[68ch] flex-col gap-3">
        <StatusPanel
          kind="notice"
          tone={view === 'invalid' ? 'danger' : 'neutral'}
          title={view === 'invalid' ? t.reset.invalidTitle : t.reset.noLinkTitle}
        >
          {view === 'invalid' ? t.reset.invalid : t.reset.noLink}
        </StatusPanel>
        <Link to="/forgot-password" className={linkClass}>
          {t.reset.again}
        </Link>
      </div>
    );

  const list = [form && { message: form }, error && { field: 'reset-password', message: error }].filter(
    Boolean,
  ) as { field?: string; message: string }[];
  return (
    <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
      <p className="text-muted">{t.reset.intro}</p>
      <ErrorSummary attempt={attempt} errors={list} />
      <Field
        id="reset-password"
        type="password"
        label={t.reset.password}
        hint={t.reset.passwordHint}
        error={error}
        value={password}
        autoComplete="new-password"
        maxLength={128}
        onChange={(e) => {
          setPassword(e.target.value);
          if (!passwordError(e.target.value)) setError(undefined);
        }}
      />
      <Button type="submit" busy={busy} busyLabel={t.reset.submitting} className="self-start">
        {t.reset.submit}
      </Button>
    </form>
  );
}
