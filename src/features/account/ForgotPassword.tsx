import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/Button';
import { ErrorSummary } from '../../components/ErrorSummary';
import { Field } from '../../components/Field';
import { errorText, t } from '../../i18n/en';
import { accountApi, useRiderSession } from './session';

// Forgot password (S1.4-P5, J4): the API answers 202 whether or not an account uses the address, and the page
// shows the same answer in every case, so it never reveals who has an account.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const emailError = (v: string) =>
  !v.trim() ? t.form.emailRequired : EMAIL.test(v.trim()) ? undefined : t.form.email;
const linkClass = 'self-start font-semibold text-crimson-deep underline underline-offset-4';

export function ForgotPassword() {
  const session = useRiderSession();
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string>();
  const [form, setForm] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const sentHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (sent) sentHeading.current?.focus();
  }, [sent]);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const problem = emailError(email);
    setError(problem);
    setForm(undefined);
    if (problem) return setAttempt((n) => n + 1);
    setBusy(true);
    try {
      await accountApi.forgotPassword(email.trim(), session.data?.csrfToken ?? null);
      setSent(true);
    } catch (e) {
      setForm(errorText(e));
      setAttempt((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  if (sent)
    return (
      <section aria-labelledby="forgot-sent" className="flex max-w-[68ch] flex-col gap-3">
        <h2
          id="forgot-sent"
          ref={sentHeading}
          tabIndex={-1}
          className="font-display text-3xl font-bold uppercase"
        >
          {t.forgot.sentTitle}
        </h2>
        <p>{t.forgot.sent}</p>
        <Link to="/sign-in" className={linkClass}>
          {t.forgot.back}
        </Link>
      </section>
    );

  const list = [form && { message: form }, error && { field: 'forgot-email', message: error }].filter(
    Boolean,
  ) as { field?: string; message: string }[];
  return (
    <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
      <p className="text-muted">{t.forgot.intro}</p>
      <ErrorSummary attempt={attempt} errors={list} />
      <Field
        id="forgot-email"
        type="email"
        label={t.forgot.email}
        error={error}
        value={email}
        autoComplete="email"
        maxLength={254}
        spellCheck={false}
        onChange={(e) => {
          setEmail(e.target.value);
          if (!emailError(e.target.value)) setError(undefined);
        }}
      />
      <Button type="submit" busy={busy} busyLabel={t.forgot.submitting} className="self-start">
        {t.forgot.submit}
      </Button>
      <Link to="/sign-in" className={linkClass}>
        {t.forgot.back}
      </Link>
    </form>
  );
}
