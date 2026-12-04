import { useQuery } from '@tanstack/react-query';
import { StatusPanel } from '../../components/StatusPanel';
import { t } from '../../i18n/en';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { AccountDate } from './AccountDate';
import { useRiderSession } from './session';

const outcomes = {
  success: t.loginActivity.success,
  bad_credentials: t.loginActivity.badCredentials,
  account_inactive: t.loginActivity.inactive,
};

export function RiderLoginActivity() {
  const rider = useRiderSession().data?.rider;
  const activity = useQuery({
    queryKey: ['rider', 'login-activity', rider?.id],
    queryFn: ({ signal }) => apiGet<components['schemas']['LoginActivity']>('/me/login-activity', signal),
    enabled: Boolean(rider),
    gcTime: 0,
    retry: false,
  });
  const entries = activity.data?.data ?? [];
  const copy = t.loginActivity;

  return (
    <section aria-labelledby="activity-title" className="max-w-xl border-t border-line pt-8">
      <h2 id="activity-title" className="text-lg font-semibold">
        {copy.title}
      </h2>
      <p className="mt-1 text-muted">{copy.intro}</p>
      <div className="mt-4">
        {activity.isPending && <StatusPanel kind="loading" message={t.loading} />}
        {activity.isError && (
          <StatusPanel kind="error" error={activity.error} onRetry={() => void activity.refetch()} />
        )}
        {activity.isSuccess && !entries.length && <p>{copy.empty}</p>}
        {entries.length > 0 && (
          <ul className="divide-y divide-line">
            {entries.map(({ occurredAt, outcome, userAgent }, index) => (
              <li
                key={`${occurredAt}-${index}`}
                className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3"
              >
                <div className="min-w-0">
                  <p className="font-semibold">
                    {Object.hasOwn(outcomes, outcome)
                      ? outcomes[outcome as keyof typeof outcomes]
                      : copy.unknown}
                  </p>
                  <p className="text-sm break-all text-muted">{userAgent || t.devices.unknown}</p>
                </div>
                <p className="text-sm text-muted">
                  <AccountDate value={occurredAt} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
