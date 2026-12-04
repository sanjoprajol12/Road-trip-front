import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { Button } from '../../components/Button';
import { ErrorSummary } from '../../components/ErrorSummary';
import { Field } from '../../components/Field';
import { pressingButton } from '../../components/press';
import { StatusPanel } from '../../components/StatusPanel';
import { TextAreaField } from '../../components/TextAreaField';
import { errorText, t } from '../../i18n/en';
import { ApiError } from '../../lib/api/client';
import {
  accountApi,
  PROFILE_KEY,
  refreshSession,
  useProfile,
  useRiderSession,
  type Profile,
} from './session';

// Profile (S1.4-P6, J3): display name, username, home city and bio, read fresh from GET /me/profile and saved
// with PATCH /me/profile. The rules mirror the API's (name 2–60, username ^[a-z0-9_]{3,30}$ or empty, city
// ≤ 80, bio ≤ 500); the API decides, and its field errors land on the fields: a taken username answers 409 with
// the error on `username` (D1). The email comes from the session and is shown only to the rider; it cannot be
// changed here. The language setting is not offered until a Nepali catalogue exists (plan decision 3).

type FieldName = 'displayName' | 'username' | 'homeCity' | 'bio';
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName | 'form', string>>;
const FIELDS = ['displayName', 'username', 'homeCity', 'bio'] as const;
const IDS: Record<FieldName, string> = {
  displayName: 'profile-name',
  username: 'profile-username',
  homeCity: 'profile-home-city',
  bio: 'profile-bio',
};
const USERNAME = /^[a-z0-9_]{3,30}$/;

const check: Record<FieldName, (v: string) => string | undefined> = {
  displayName: (v) =>
    !v.trim()
      ? t.form.nameRequired
      : v.trim().length < 2 || v.trim().length > 60
        ? t.form.nameLength
        : undefined,
  username: (v) => (!v.trim() || USERNAME.test(v.trim()) ? undefined : t.profile.usernameFormat),
  homeCity: (v) => (v.trim().length > 80 ? t.profile.homeCityLength : undefined),
  bio: (v) => (v.trim().length > 500 ? t.profile.bioLength : undefined),
};

const toValues = (p: Profile): Values => ({
  displayName: p.displayName,
  username: p.username ?? '',
  homeCity: p.homeCity ?? '',
  bio: p.bio ?? '',
});
const orNull = (v: string) => v.trim() || null;

export function ProfileForm() {
  const profile = useProfile();
  if (profile.isPending) return <StatusPanel kind="loading" message={t.profile.loading} />;
  if (profile.isError)
    return <StatusPanel kind="error" error={profile.error} onRetry={() => void profile.refetch()} />;
  return <ProfileEditor profile={profile.data} />;
}

function ProfileEditor({ profile }: { profile: Profile }) {
  const session = useRiderSession();
  const client = useQueryClient();
  const [values, setValues] = useState<Values>(() => toValues(profile));
  const [errors, setErrors] = useState<Errors>({});
  const [summary, setSummary] = useState<Errors>({});
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const rider = session.data?.rider;
  const email = rider?.email;
  const readOnly = !rider?.emailVerified || rider.status !== 'active';

  const show = (found: Errors) => {
    setErrors(found);
    setSummary(found);
    setAttempt((n) => n + 1);
  };

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    if (readOnly || busy) return;
    setSaved(false);
    const found: Errors = {};
    for (const f of FIELDS) {
      const e = check[f](values[f]);
      if (e) found[f] = e;
    }
    if (Object.keys(found).length) return show(found);
    setErrors({});
    setSummary({});
    setBusy(true);
    try {
      const next = await accountApi.updateProfile(
        {
          displayName: values.displayName.trim(),
          username: orNull(values.username),
          homeCity: orNull(values.homeCity),
          bio: orNull(values.bio),
        },
        session.data?.csrfToken ?? null,
      );
      client.setQueryData(PROFILE_KEY, next);
      setValues(toValues(next));
      setSaved(true);
      // The header shows the display name from the session: read it again.
      await refreshSession(client).catch(() => undefined);
    } catch (e) {
      const f = e instanceof ApiError ? e.fields : undefined;
      if (f && FIELDS.some((k) => f[k]))
        show(Object.fromEntries(FIELDS.filter((k) => f[k]).map((k) => [k, f[k]![0]])) as Errors);
      else show({ form: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  const list = [
    summary.form && { message: summary.form },
    ...FIELDS.filter((f) => summary[f]).map((f) => ({ field: IDS[f], message: summary[f]! })),
  ].filter(Boolean) as { field?: string; message: string }[];

  const field = (f: FieldName) => ({
    id: IDS[f],
    readOnly,
    error: errors[f],
    value: values[f],
    onChange: (e: { target: { value: string } }) => {
      setSaved(false);
      setValues((v) => ({ ...v, [f]: e.target.value }));
      if (!check[f](e.target.value)) setErrors((x) => ({ ...x, [f]: undefined }));
    },
    onBlur: (e: { target: { value: string } }) => {
      if (pressingButton()) return; // F-1: the submit checks it instead
      const err = check[f](e.target.value);
      if (err) setErrors((x) => ({ ...x, [f]: err }));
    },
  });

  return (
    <form onSubmit={submit} noValidate className="flex max-w-xl flex-col gap-5">
      <ErrorSummary attempt={attempt} errors={list} />
      {email && (
        <div className="flex flex-col gap-1">
          <p className="font-semibold">{t.profile.email}</p>
          <p className="break-all">{email}</p>
          <p className="text-sm text-muted">{t.profile.emailNote}</p>
        </div>
      )}
      {profile.username && (
        <Link to={`/riders/${encodeURIComponent(profile.username)}`} className="self-start underline">
          {t.publicRider.view}
        </Link>
      )}
      <Field
        {...field('displayName')}
        label={t.profile.name}
        hint={t.profile.nameHint}
        autoComplete="nickname"
        maxLength={60}
      />
      <Field
        {...field('username')}
        label={t.profile.username}
        hint={t.profile.usernameHint}
        autoComplete="username"
        autoCapitalize="none"
        maxLength={30}
        spellCheck={false}
      />
      <Field
        {...field('homeCity')}
        label={t.profile.homeCity}
        hint={t.profile.homeCityHint}
        autoComplete="address-level2"
        maxLength={80}
      />
      <TextAreaField {...field('bio')} label={t.profile.bio} hint={t.profile.bioHint} maxLength={500} />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {readOnly ? (
          !rider?.emailVerified && <p>{t.profile.confirmFirst}</p>
        ) : (
          <Button type="submit" busy={busy} busyLabel={t.profile.submitting}>
            {t.profile.submit}
          </Button>
        )}
        <p role="status" className="font-semibold text-success">
          {saved ? t.profile.saved : ''}
        </p>
      </div>
    </form>
  );
}
