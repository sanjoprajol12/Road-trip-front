import { InboxPreferences } from './InboxPreferences';
import { MyServiceNotes } from '../roads/ServiceNotes';
import { DraftPhotos } from '../roads/DraftPhotos';
import { Experience } from '../../features/roads/Experience';
import { travel } from '../../i18n/travel';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { roads as s } from '../../i18n/roads';
import { apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { useSiteTime } from '../site/hooks/useSiteTime';
import { ReportForm } from '../roads/ReportForm';
import { useRiderSession } from './session';
export function Inbox() {
  const session = useRiderSession().data;
  const format = useSiteTime();
  const [offset, page] = useState(0),
    [start, move] = useState(0);
  const [error, fail] = useState<unknown>();
  const q = useQuery({
    queryKey: ['inbox', session?.rider?.id, offset],
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['Inbox']>('/me/notifications?offset=' + offset, signal).then(
        (r) => r.data,
      ),
    gcTime: 0,
    enabled: !!session?.rider,
  });
  const list = useQuery({
    queryKey: ['my-reports', session?.rider?.id, start],
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['RoadReport'][] }>(
        '/me/road-reports?offset=' + start,
        signal,
      ).then((r) => r.data),
    gcTime: 0,
    enabled: !!session?.rider,
  });
  async function read(id: string) {
    fail(undefined);
    try {
      await apiSend('POST', '/me/notifications/' + id + '/read', undefined, session?.csrfToken);
      await q.refetch();
    } catch (e) {
      fail(e);
    }
  }
  return (
    <section className="mt-10 max-w-2xl border-t border-line pt-6 wrap-anywhere">
      <h2 className="font-display text-2xl font-bold uppercase">{s.inbox}</h2>
      <InboxPreferences key={session?.rider?.id} />
      {error !== undefined || q.isError ? <StatusPanel kind="error" error={error ?? q.error} /> : null}
      {q.data?.length === 0 && <p>{s.empty}</p>}
      {q.data?.map((n) => (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3" key={n.id}>
          <p className={n.seen ? 'text-muted' : 'font-semibold'}>
            {n.kind === 'report_flag'
              ? s.roadFlagResult
              : n.kind === 'service_flag'
                ? s.flagResult
                : n.kind === 'service'
                  ? s.serviceNotes
                  : n.kind === 'event'
                    ? travel.events
                    : n.kind === 'claim'
                      ? s.claim
                      : s.reports}{' '}
            ·{' '}
            {n.kind === 'event'
              ? travel.states[n.status as keyof typeof travel.states]
              : s.states[n.status as keyof typeof s.states]}{' '}
            · {format(n.createdAt)}
          </p>
          {!n.seen && (
            <Button variant="secondary" onClick={() => void read(n.id)}>
              {s.read}
            </Button>
          )}
        </div>
      ))}
      {offset > 0 && (
        <Button variant="secondary" onClick={() => page(offset - 25)}>
          {s.previous}
        </Button>
      )}
      {q.data?.length === 25 && (
        <Button variant="secondary" onClick={() => page(offset + 25)}>
          {s.next}
        </Button>
      )}
      <MyServiceNotes />
      <h2 className="mt-6 font-display text-2xl font-bold uppercase">{s.reports}</h2>
      {list.isError && <StatusPanel kind="error" error={list.error} />}
      {list.data?.length === 0 && <p>{s.empty}</p>}
      {list.data?.map((r) => (
        <article className="mt-4 border-t border-line pt-4" key={r.id}>
          <h3 className="font-semibold">
            {r.route} · {r.observed} · {s.states[r.status]}
          </h3>
          <p>{r.note}</p>
          <Experience report={r} owner />
          {['draft', 'correction'].includes(r.status) && (
            <DraftPhotos report={r} csrf={session?.csrfToken} refresh={list.refetch} />
          )}
          {r.reason && <p className="text-crimson-deep">{r.reason}</p>}
          {['draft', 'pending', 'correction'].includes(r.status) && (
            <ReportForm key={r.updatedAt} segmentId={r.segmentId} report={r} />
          )}
        </article>
      ))}
      {start > 0 && (
        <Button variant="secondary" onClick={() => move(start - 25)}>
          {s.previous}
        </Button>
      )}
      {list.data?.length === 25 && (
        <Button variant="secondary" onClick={() => move(start + 25)}>
          {s.next}
        </Button>
      )}
    </section>
  );
}
