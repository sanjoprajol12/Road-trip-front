import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { t } from '../../i18n/en';
import { ApiError, apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { Component as NotFoundPage } from '../not-found/NotFoundPage';

const monthFormat = new Intl.DateTimeFormat('en-GB', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

export function Component() {
  const { username } = useParams();
  const profile = useQuery({
    queryKey: ['public-rider', username],
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['PublicRiderProfile']>(
        `/riders/${encodeURIComponent(username ?? '')}`,
        signal,
      ),
    retry: false,
  });
  if (profile.error instanceof ApiError && profile.error.status === 404) return <NotFoundPage />;

  const rider = profile.data?.data;
  const copy = t.publicRider;

  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] px-4 py-12 sm:px-6 lg:px-8">
      {profile.isPending && <StatusPanel kind="loading" message={t.loading} />}
      {profile.isError && (
        <StatusPanel kind="error" error={profile.error} onRetry={() => void profile.refetch()} />
      )}
      {rider && (
        <article className="max-w-2xl">
          <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.95] font-bold break-words uppercase">
            {rider.displayName}
          </h1>
          <p className="mt-3 break-words text-muted">@{rider.username}</p>
          <dl className="mt-6 space-y-3 border-y border-line py-4">
            {rider.homeCity && (
              <div className="flex flex-wrap gap-x-3">
                <dt className="font-semibold">{copy.homeCity}</dt>
                <dd className="break-words">{rider.homeCity}</dd>
              </div>
            )}
            <div className="flex flex-wrap gap-x-3">
              <dt className="font-semibold">{copy.joined}</dt>
              <dd>
                <time dateTime={rider.joinedMonth}>
                  {monthFormat.format(new Date(`${rider.joinedMonth}-01T00:00:00Z`))}
                </time>
              </dd>
            </div>
          </dl>
          <h2 className="mt-6 text-lg font-semibold">{copy.about}</h2>
          <p className="mt-2 font-prose break-words whitespace-pre-wrap">{rider.bio || copy.emptyBio}</p>
        </article>
      )}
    </main>
  );
}
