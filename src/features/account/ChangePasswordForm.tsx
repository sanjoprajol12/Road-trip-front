import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { ErrorSummary } from '../../components/ErrorSummary';
import { Field } from '../../components/Field';
import { pressingButton } from '../../components/press';
import { errorText, t } from '../../i18n/en';
import { ApiError } from '../../lib/api/client';
import {
  accountApi,
  refreshSession,
  SESSION_KEY,
  setSession,
  useRiderSession,
  type RiderSession,
} from './session';

// Change password (S1.4-P7, inventory "Change password"): the current password and a new one (12–128, checked
// again by the API, including the breached-password check). PUT /me/password ends every other session and gives
// this one a new id and CSRF token, which the page takes at once so the next request is accepted. Both passwords
// live only in this form's state and are cleared after a change; a refused current password is cleared too.
// The API decides; its field errors land on the fields.

type FieldName = 'current' | 'next';
type Errors = Partial<Record<FieldName | 'form', string>>;
const IDS: Record<FieldName, string> = { current: 'password-current', next: 'password-new' };
const API_FIELD: Record<string, FieldName> = { currentPassword: 'current', newPassword: 'next' };

const check = {
  current: (v: string) => (!v ? t.password.currentRequired : undefined),
  next: (v: string, current: string) =>
    !v
      ? t.password.nextRequired
      : v.length < 12 || v.length > 128
        ? t.form.passwordLength
        : v === current
          ? t.password.same
          : undefined,
};

export function ChangePasswordForm() {
  const session = useRiderSession();
  const client = useQueryClient();
  const [values, setValues] = useState<Record<FieldName, string>>({ current: '', next: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const errorFor = (f: FieldName, v: Record<FieldName, string>) =>
    f === 'current' ? check.current(v.current) : check.next(v.next, v.current);

  const show = (found: Errors) => {
    setErrors(found);
    setSummary(found);
    setAttempt((n) => n + 1);
  };

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const signedIn = session.data;
    if (busy || !signedIn?.rider) return;
    setDone(false);
    const found: Errors = {};
    for (const f of ['current', 'next'] as const) {
      const e = errorFor(f, values);
      if (e) found[f] = e;
    }
    if (Object.keys(found).length) return show(found);
    setErrors({});
    setSummary({});
    setBusy(true);
    try {
      const { csrfToken } = await accountApi.changePassword(values.current, values.next, signedIn.csrfToken);
      setValues({ current: '', next: '' });
      // This device's session was replaced: use its new CSRF token straight away, then read the session again.
      await client.cancelQueries({ queryKey: SESSION_KEY });
      const current = client.getQueryData<RiderSession>(SESSION_KEY);
      if (current?.rider?.id === signedIn.rider.id && current.csrfToken === signedIn.csrfToken) {
        setSession(client, { ...current, csrfToken });
        await refreshSession(client).catch(() => undefined);
      }
      void client.invalidateQueries({ queryKey: ['rider', 'devices', signedIn.rider.id] });
      setDone(true);
    } catch (e) {
      const fields = e instanceof ApiError ? e.fields : undefined;
      const found: Errors = {};
      for (const [k, f] of Object.entries(API_FIELD)) if (fields?.[k]) found[f] = fields[k][0];
      if (found.current) setValues((v) => ({ ...v, current: '' }));
      show(Object.keys(found).length ? found : { form: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  const list = [
    summary.form && { message: summary.form },
    ...(['current', 'next'] as const)
      .filter((f) => summary[f])
      .map((f) => ({ field: IDS[f], message: summary[f]! })),
  ].filter(Boolean) as { field?: string; message: string }[];

  const field = (f: FieldName) => ({
    id: IDS[f],
    type: 'password',
    error: errors[f],
    value: values[f],
    maxLength: 128,
    onChange: (e: { target: { value: string } }) => {
      setDone(false);
      const next = { ...values, [f]: e.target.value };
      setValues(next);
      if (!errorFor(f, next)) setErrors((x) => ({ ...x, [f]: undefined }));
    },
    onBlur: (e: { target: { value: string } }) => {
      if (pressingButton()) return; // F-1: the submit checks it instead
      const err = errorFor(f, { ...values, [f]: e.target.value });
      if (err && e.target.value) setErrors((x) => ({ ...x, [f]: err }));
    },
  });

  return (
    <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
      <ErrorSummary attempt={attempt} errors={list} />
      <Field {...field('current')} label={t.password.current} autoComplete="current-password" />
      <Field
        {...field('next')}
        label={t.password.next}
        hint={t.password.nextHint}
        autoComplete="new-password"
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button type="submit" busy={busy} busyLabel={t.password.submitting}>
          {t.password.submit}
        </Button>
      </div>
      <p role="status" className="font-semibold text-success">
        {done ? t.password.done : ''}
      </p>
    </form>
  );
}
