import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { ErrorSummary } from '../../components/ErrorSummary';
import { Field } from '../../components/Field';
import { apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { SESSION_KEY, setSession, useRiderSession, type RiderSession } from './session';
import { errorText, t } from '../../i18n/en';
import { ApiError } from '../../lib/api/client';

type Errors = { current?: string; next?: string; form?: string };

// Your account (S1.2b): change your own password. The API ends every other session and gives this one a new
// id and CSRF token; publish the returned token before any further account action.
export function ChangePassword() {
  const session = useRiderSession();
  const client = useQueryClient();
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const signedIn = session.data;
    if (busy || !signedIn?.rider) return;
    setDone(false);
    const found: Errors = {};
    if (!current) found.current = t.changePassword.currentRequired;
    if (!next) found.next = t.changePassword.newRequired;
    else if (next.length < 12 || next.length > 128) found.next = t.form.passwordLength;
    setErrors(found);
    setSummary(found);
    if (Object.keys(found).length) return setAttempt((n) => n + 1);
    setBusy(true);
    try {
      const changed = await apiSend<components['schemas']['CsrfToken']>(
        'PUT',
        '/me/password',
        { currentPassword: current, newPassword: next },
        signedIn.csrfToken,
      );
      await client.cancelQueries({ queryKey: SESSION_KEY });
      const currentSession = client.getQueryData<RiderSession>(SESSION_KEY);
      if (
        currentSession?.rider?.id === signedIn.rider.id &&
        currentSession.csrfToken === signedIn.csrfToken
      ) {
        setSession(client, { ...currentSession, csrfToken: changed.data.csrfToken });
      }
      void client.invalidateQueries({ queryKey: ['rider', 'devices', signedIn.rider.id] });
      setCurrent('');
      setNext('');
      setDone(true);
    } catch (e) {
      const f = e instanceof ApiError ? e.fields : undefined;
      const found2: Errors = f
        ? { current: f.currentPassword?.[0], next: f.newPassword?.[0] }
        : { form: errorText(e) };
      if (!found2.current && !found2.next) found2.form = errorText(e);
      setErrors(found2);
      setSummary(found2);
      setAttempt((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  const list = [
    summary.form && { message: summary.form },
    summary.current && { field: 'account-current', message: summary.current },
    summary.next && { field: 'account-next', message: summary.next },
  ].filter(Boolean) as { field?: string; message: string }[];

  return (
    <section aria-labelledby="password-title" className="max-w-xl border-t border-line pt-8">
      <h2 id="password-title" className="text-lg font-semibold">
        {t.changePassword.passwordTitle}
      </h2>
      <p className="mt-1 text-muted">{t.changePassword.passwordIntro}</p>
      <form onSubmit={submit} noValidate className="mt-5 flex flex-col gap-5">
        <ErrorSummary attempt={attempt} errors={list} />
        <Field
          id="account-current"
          type="password"
          readOnly={busy}
          label={t.changePassword.current}
          error={errors.current}
          value={current}
          onChange={(e) => {
            setCurrent(e.target.value);
            if (e.target.value) setErrors((x) => ({ ...x, current: undefined }));
          }}
          autoComplete="current-password"
          maxLength={1024}
        />
        <Field
          id="account-next"
          type="password"
          readOnly={busy}
          label={t.changePassword.next}
          hint={t.changePassword.nextHint}
          error={errors.next}
          value={next}
          onChange={(e) => {
            setNext(e.target.value);
            const v = e.target.value;
            if (v.length >= 12 && v.length <= 128) setErrors((x) => ({ ...x, next: undefined }));
          }}
          autoComplete="new-password"
          maxLength={128}
        />
        <Button type="submit" busy={busy} busyLabel={t.changePassword.submitting} className="self-start">
          {t.changePassword.submit}
        </Button>
        <p role="status" className="font-semibold text-success">
          {done ? t.changePassword.done : ''}
        </p>
      </form>
    </section>
  );
}
