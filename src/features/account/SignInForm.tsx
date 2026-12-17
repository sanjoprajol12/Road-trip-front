import { useSite } from '../site/hooks/useSite';
import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Button } from '../../components/Button';
import { ErrorSummary } from '../../components/ErrorSummary';
import { Field } from '../../components/Field';
import { StatusPanel } from '../../components/StatusPanel';
import { errorText, t } from '../../i18n/en';
import { apiSend } from '../../lib/api/client';
import { safeNext } from './next-path';
import { setSession, useRiderSession, type RiderSession } from './session';

// Sign in (S1.4-P4): email and password. An unknown email and a wrong password get the same message (the API
// gives one answer for both). The sign-in response carries the new session and CSRF token, which become the
// session state at once; then the rider goes to the page they asked for (`?next=`, this site only) or home.
// Suspended riders may sign in to read (G18); unconfirmed riders too (G2, the banner comes with S1.4-P3).

type Errors = { email?: string; password?: string; form?: string };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailError = (v: string) =>
  !v.trim() ? t.form.emailRequired : EMAIL.test(v.trim()) ? undefined : t.form.email;
const passwordError = (v: string) => (v ? undefined : t.signIn.passwordRequired);

export function SignInForm() {
  const site = useSite();
  const session = useRiderSession();
  const client = useQueryClient();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);

  const show = (found: Errors) => {
    setErrors(found);
    setSummary(found);
    setAttempt((n) => n + 1);
  };

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const found: Errors = {};
    const e1 = emailError(email);
    const e2 = passwordError(password);
    if (e1) found.email = e1;
    if (e2) found.password = e2;
    if (Object.keys(found).length) return show(found);
    setErrors({});
    setSummary({});
    setBusy(true);
    try {
      const res = await apiSend<{ data: RiderSession }>('POST', '/auth/login', {
        email: email.trim(),
        password,
      });
      setPassword('');
      setSession(client, res.data);
      navigate(next, { replace: true });
    } catch (e) {
      setPassword('');
      show({ form: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  // Until the session is known, neither the form nor the signed-in notice (no flash of the wrong one).
  if (session.isPending) return <StatusPanel kind="loading" message={t.loading} />;
  const rider = session.data?.rider;
  if (rider)
    return (
      <StatusPanel kind="notice" title={t.signIn.signedInTitle}>
        <p>{t.signIn.signedIn(rider.displayName)}</p>
        <Link
          to="/"
          className="mt-2 inline-block font-semibold text-crimson-deep underline underline-offset-4"
        >
          {t.signIn.home}
        </Link>
      </StatusPanel>
    );

  const list = [
    summary.form && { message: summary.form },
    summary.email && { field: 'sign-in-email', message: summary.email },
    summary.password && { field: 'sign-in-password', message: summary.password },
  ].filter(Boolean) as { field?: string; message: string }[];

  return (
    <div className="flex max-w-xl flex-col gap-6">
      {params.get('next') && next !== '/' && (
        <StatusPanel kind="notice" title={t.signIn.neededTitle}>
          {t.signIn.needed}
        </StatusPanel>
      )}
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <ErrorSummary attempt={attempt} errors={list} />
        <Field
          id="sign-in-email"
          type="email"
          label={t.signIn.email}
          error={errors.email}
          value={email}
          autoComplete="username"
          maxLength={254}
          spellCheck={false}
          onChange={(e) => {
            setEmail(e.target.value);
            if (!emailError(e.target.value)) setErrors((x) => ({ ...x, email: undefined }));
          }}
        />
        <Field
          id="sign-in-password"
          type="password"
          label={t.signIn.password}
          error={errors.password}
          value={password}
          autoComplete="current-password"
          maxLength={1024}
          onChange={(e) => {
            setPassword(e.target.value);
            if (e.target.value) setErrors((x) => ({ ...x, password: undefined }));
          }}
        />
        <Button type="submit" busy={busy} busyLabel={t.signIn.submitting} className="self-start">
          {t.signIn.submit}
        </Button>
      </form>
      <p>
        <Link to="/forgot-password" className="font-semibold text-crimson-deep underline underline-offset-4">
          {t.signIn.forgot}
        </Link>
      </p>
      {site.data?.registrationOpen !== false && (
        <p className="text-muted">
          {t.signIn.noAccount}{' '}
          <Link to="/sign-up" className="font-semibold text-crimson-deep underline underline-offset-4">
            {t.signIn.signUp}
          </Link>
        </p>
      )}
    </div>
  );
}
