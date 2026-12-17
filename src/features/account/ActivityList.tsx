import { useSiteTime } from '../site/hooks/useSiteTime';
import { CircleCheck, CircleX } from 'lucide-react';
import { StatusPanel } from '../../components/StatusPanel';
import { t } from '../../i18n/en';
import { deviceName } from './devices';
import { useLoginActivity, type SignInAttempt } from './session';

// Sign-in activity (S1.4-P9, MB §6): the last 20 attempts to sign in to this account, newest first, from
// GET /me/login-activity, read fresh when the page opens. Each shows what happened (in words, with an icon
// that is decoration only), the browser it came from (a short name, never the raw user agent) and when, in
// the configured time zone. The API keeps no address or place for riders to see, so none is shown. Read only.

const outcomeText = (outcome: string) => t.activity.outcomes[outcome] ?? t.activity.other;

export function ActivityList() {
  const formatTime = useSiteTime();
  const activity = useLoginActivity();
  if (activity.isPending) return <StatusPanel kind="loading" message={t.activity.loading} />;
  if (activity.isError)
    return <StatusPanel kind="error" error={activity.error} onRetry={() => void activity.refetch()} />;
  if (!activity.data.length) return <p className="text-muted">{t.activity.empty}</p>;
  return (
    <ol aria-label={t.activity.listLabel} className="flex flex-col divide-y divide-line border-y border-line">
      {activity.data.map((a, i) => (
        <Attempt key={`${a.occurredAt}-${i}`} formatTime={formatTime} attempt={a} />
      ))}
    </ol>
  );
}

function Attempt({ attempt, formatTime }: { attempt: SignInAttempt; formatTime: (value: string) => string }) {
  const ok = attempt.outcome === 'success';
  const Icon = ok ? CircleCheck : CircleX;
  return (
    <li className="flex items-start gap-3 py-3">
      <Icon aria-hidden="true" className={`mt-0.5 size-5 shrink-0 ${ok ? 'text-success' : 'text-danger'}`} />
      <div className="min-w-0">
        <p className="font-semibold">{outcomeText(attempt.outcome)}</p>
        <p className="text-sm text-muted">
          <time dateTime={attempt.occurredAt}>{formatTime(attempt.occurredAt)}</time>
          {' · '}
          {t.activity.from(deviceName(attempt.userAgent))}
        </p>
      </div>
    </li>
  );
}
