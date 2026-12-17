import { useSite } from '../site/hooks/useSite';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/Button';
import { ErrorSummary } from '../../components/ErrorSummary';
import { Field } from '../../components/Field';
import { pressingButton } from '../../components/press';
import { StatusPanel } from '../../components/StatusPanel';
import { errorText, t } from '../../i18n/en';
import { ApiError, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { useRiderSession } from './session';

// Sign up (S1.4-P2, J2, D2): name, email, password. The API answers 202 "check your email" whether or not the
// address already has an account (the existing account gets an email saying so), and the page shows the same
// answer in both cases, so it never reveals who has an account. Rules mirror the API's (name 2–60, password
// 12–128); the API decides, including the breached-password check, and its field errors land on the fields.
// The password lives only in this form's state and is cleared once sent.

type FieldName = 'name' | 'email' | 'password';
type Errors = Partial<Record<FieldName | 'form', string>>;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const IDS: Record<FieldName, string> = {
  name: 'sign-up-name',
  email: 'sign-up-email',
  password: 'sign-up-password',
};

const check = {
  name: (v: string) =>
    !v.trim()
      ? t.form.nameRequired
      : v.trim().length < 2 || v.trim().length > 60
        ? t.form.nameLength
        : undefined,
  email: (v: string) => (!v.trim() ? t.form.emailRequired : EMAIL.test(v.trim()) ? undefined : t.form.email),
  password: (v: string) =>
    !v ? t.form.passwordRequired : v.length < 12 || v.length > 128 ? t.form.passwordLength : undefined,
};

export function SignUpForm() {
  const site = useSite();
  const session = useRiderSession();
  const [values, setValues] = useState<Record<FieldName, string>>({ name: '', email: '', password: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [signInNow, setSignInNow] = useState(false);
  const sentHeading = useRef<HTMLHeadingElement>(null);

  // Screen readers hear the answer: focus moves to its heading when it appears.
  useEffect(() => {
    if (sentTo) sentHeading.current?.focus();
  }, [sentTo]);

  const show = (found: Errors) => {
    setErrors(found);
    setSummary(found);
    setAttempt((n) => n + 1);
  };

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const found: Errors = {};
    for (const f of ['name', 'email', 'password'] as const) {
      const e = check[f](values[f]);
      if (e) found[f] = e;
    }
    if (Object.keys(found).length) return show(found);
    setErrors({});
    setSummary({});
    setBusy(true);
    const email = values.email.trim();
    try {
      const res = await apiSend<components['schemas']['RegisterAccepted']>('POST', '/auth/register', {
        displayName: values.name.trim(),
        email,
        password: values.password,
      });
      setValues({ name: '', email: '', password: '' });
      // Local demo mode only: the API sent no email, so the next step is signing in.
      setSignInNow(res?.data.status === 'sign_in_now');
      setSentTo(email);
    } catch (e) {
      const f = e instanceof ApiError ? e.fields : undefined;
      if (f && (f.displayName || f.email || f.password))
        show({ name: f.displayName?.[0], email: f.email?.[0], password: f.password?.[0] });
      else if (e instanceof ApiError && e.code === 'registration_closed') {
        show({ form: t.signUp.closed });
        void site.refetch();
      } else show({ form: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  // Until the session is known, neither the form nor the signed-in notice (no flash of the wrong one).
  if (session.isPending || site.isPending) return <StatusPanel kind="loading" message={t.loading} />;
  const rider = session.data?.rider;
  if (rider)
    return (
      <StatusPanel kind="notice" title={t.signUp.signedInTitle}>
        <p>{t.signUp.signedIn(rider.displayName)}</p>
        <Link
          to="/"
          className="mt-2 inline-block font-semibold text-crimson-deep underline underline-offset-4"
        >
          {t.signUp.home}
        </Link>
      </StatusPanel>
    );

  if (sentTo && signInNow)
    return (
      <section aria-labelledby="sent-title" className="max-w-[68ch]">
        <h2
          id="sent-title"
          ref={sentHeading}
          tabIndex={-1}
          className="font-display text-3xl font-bold uppercase"
        >
          {t.signUp.demoTitle}
        </h2>
        <p className="mt-3">{t.signUp.demo(sentTo)}</p>
        <p className="mt-2 text-muted">{t.signUp.demoNote}</p>
        <Link
          to="/sign-in"
          className="mt-4 inline-flex min-h-11 items-center rounded-sm bg-crimson px-4 font-semibold text-white hover:bg-crimson-deep"
        >
          {t.signUp.signIn}
        </Link>
      </section>
    );

  if (sentTo)
    return (
      <section aria-labelledby="sent-title" className="max-w-[68ch]">
        <h2
          id="sent-title"
          ref={sentHeading}
          tabIndex={-1}
          className="font-display text-3xl font-bold uppercase"
        >
          {t.signUp.sentTitle}
        </h2>
        <p className="mt-3">{t.signUp.sent(sentTo)}</p>
        <p className="mt-2 text-muted">{t.signUp.sentNote}</p>
      </section>
    );

  const list = [
    summary.form && { message: summary.form },
    ...(['name', 'email', 'password'] as const)
      .filter((f) => summary[f])
      .map((f) => ({ field: IDS[f], message: summary[f]! })),
  ].filter(Boolean) as { field?: string; message: string }[];

  const field = (f: FieldName) => ({
    id: IDS[f],
    error: errors[f],
    value: values[f],
    onChange: (e: { target: { value: string } }) => {
      setValues((v) => ({ ...v, [f]: e.target.value }));
      if (!check[f](e.target.value)) setErrors((x) => ({ ...x, [f]: undefined }));
    },
    onBlur: (e: { target: { value: string } }) => {
      if (pressingButton()) return; // F-1: the submit checks it instead
      const err = check[f](e.target.value);
      if (err) setErrors((x) => ({ ...x, [f]: err }));
    },
  });

  if (site.data?.registrationOpen === false) return <p role="status">{t.signUp.closed}</p>;

  return (
    <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
      <ErrorSummary attempt={attempt} errors={list} />
      <Field
        {...field('name')}
        label={t.signUp.name}
        hint={t.signUp.nameHint}
        autoComplete="name"
        maxLength={60}
      />
      <Field
        {...field('email')}
        type="email"
        label={t.signUp.email}
        hint={t.signUp.emailHint}
        autoComplete="email"
        maxLength={254}
        spellCheck={false}
      />
      <Field
        {...field('password')}
        type="password"
        label={t.signUp.password}
        hint={t.signUp.passwordHint}
        autoComplete="new-password"
        maxLength={128}
      />
      <Button type="submit" busy={busy} busyLabel={t.signUp.submitting} className="self-start">
        {t.signUp.submit}
      </Button>
      <p className="text-muted">
        {t.signUp.haveAccount}{' '}
        <Link to="/sign-in" className="font-semibold text-crimson-deep underline underline-offset-4">
          {t.signUp.signIn}
        </Link>
      </p>
    </form>
  );
}
