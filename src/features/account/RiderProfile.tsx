import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { ErrorSummary } from '../../components/ErrorSummary';
import { Field } from '../../components/Field';
import { StatusPanel } from '../../components/StatusPanel';
import { errorText, t } from '../../i18n/en';
import { ApiError, apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { refreshSession, useRiderSession } from './session';

type Profile = components['schemas']['RiderProfile'];
type EditableField = 'displayName' | 'username' | 'homeCity' | 'bio';
const fields: EditableField[] = ['displayName', 'username', 'homeCity', 'bio'];
const profilePath = '/me/profile';

export function RiderProfile() {
  const session = useRiderSession();
  const rider = session.data?.rider;
  const profile = useQuery({
    queryKey: ['rider', 'profile', rider?.id],
    queryFn: ({ signal }) => apiGet<Profile>(profilePath, signal),
    enabled: Boolean(rider),
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: false,
  });

  if (!rider) return null;
  if (profile.isPending) return <StatusPanel kind="loading" message={t.loading} />;
  if (profile.isError && !profile.data)
    return <StatusPanel kind="error" error={profile.error} onRetry={() => void profile.refetch()} />;
  if (!profile.data) return null;

  return <ProfileForm key={rider.id} profile={profile.data.data} />;
}

function ProfileForm({ profile }: { profile: Profile['data'] }) {
  const session = useRiderSession();
  const client = useQueryClient();
  const [errors, setErrors] = useState<Partial<Record<EditableField, string>>>({});
  const [failure, setFailure] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  const rider = session.data?.rider;
  if (!rider) return null;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const current = session.data;
    if (busy || !current?.rider?.emailVerified) return;
    const data = new FormData(event.currentTarget);
    const value = (field: EditableField) => String(data.get(field) ?? '').trim();
    const displayName = value('displayName');
    const username = value('username');
    const problems: typeof errors = {};
    if (displayName.length < 2) problems.displayName = t.profile.nameHint;
    if (username && !/^[a-z0-9_]{3,30}$/.test(username)) problems.username = t.profile.usernameHint;
    setErrors(problems);
    setFailure(undefined);
    setSaved(false);
    if (Object.keys(problems).length) {
      setAttempt((n) => n + 1);
      return;
    }

    setBusy(true);
    try {
      const response = await apiSend<Profile>(
        'PATCH',
        profilePath,
        {
          displayName,
          username: username || null,
          homeCity: value('homeCity') || null,
          bio: value('bio') || null,
        },
        current.csrfToken,
      );
      client.setQueryData(['rider', 'profile', current.rider.id], response);
      await refreshSession(client).catch(() => undefined);
      setSaved(true);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        await refreshSession(client).catch(() => undefined);
      }
      const details: typeof errors = {};
      if (error instanceof ApiError) {
        for (const field of fields) {
          const message = error.fields?.[field]?.[0];
          if (message) details[field] = message;
        }
      }
      setErrors(details);
      if (!Object.keys(details).length) setFailure(errorText(error));
      setAttempt((n) => n + 1);
    } finally {
      setBusy(false);
    }
  }

  const summary = fields.flatMap((field) => {
    const message = errors[field];
    return message ? [{ field: `profile-${field}`, message }] : [];
  });
  const readOnly = !rider.emailVerified;

  return (
    <form
      onSubmit={submit}
      onChange={() => setSaved(false)}
      noValidate
      className="flex max-w-xl flex-col gap-5"
    >
      {profile.username && rider.status === 'active' && (
        <Link
          to={`/riders/${encodeURIComponent(profile.username)}`}
          className="self-start font-semibold text-crimson-deep underline underline-offset-4"
        >
          {t.publicRider.view}
        </Link>
      )}
      <ErrorSummary attempt={attempt} errors={failure ? [{ message: failure }] : summary} />
      <Field
        id="profile-email"
        label={t.profile.email}
        value={rider.email}
        readOnly
        hint={t.profile.emailHint}
      />
      <Field
        id="profile-displayName"
        name="displayName"
        label={t.profile.name}
        autoComplete="name"
        defaultValue={profile.displayName}
        error={errors.displayName}
        hint={t.profile.nameHint}
        maxLength={60}
        readOnly={readOnly || busy}
        required
      />
      <Field
        id="profile-username"
        name="username"
        label={t.profile.username}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        defaultValue={profile.username ?? ''}
        error={errors.username}
        hint={t.profile.usernameHint}
        maxLength={30}
        readOnly={readOnly || busy}
      />
      <Field
        id="profile-homeCity"
        name="homeCity"
        label={t.profile.homeCity}
        defaultValue={profile.homeCity ?? ''}
        error={errors.homeCity}
        maxLength={80}
        readOnly={readOnly || busy}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="profile-bio" className="font-semibold">
          {t.profile.bio}
        </label>
        <textarea
          id="profile-bio"
          name="bio"
          defaultValue={profile.bio ?? ''}
          maxLength={500}
          readOnly={readOnly || busy}
          rows={4}
          aria-invalid={errors.bio ? true : undefined}
          aria-describedby={errors.bio ? 'profile-bio-error' : undefined}
          className={`rounded-sm border bg-page px-3 py-2 text-base ${errors.bio ? 'border-danger' : 'border-line-strong'}`}
        />
        {errors.bio && (
          <p id="profile-bio-error" className="text-sm text-danger">
            {errors.bio}
          </p>
        )}
      </div>
      {readOnly ? (
        <p>{t.profile.confirmFirst}</p>
      ) : (
        <Button type="submit" busy={busy} busyLabel={t.profile.saving} className="self-start">
          {t.profile.save}
        </Button>
      )}
      <div role="status">{saved && t.profile.saved}</div>
    </form>
  );
}
