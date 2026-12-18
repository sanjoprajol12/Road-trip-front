import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { StatusPanel } from '../../components/StatusPanel';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { useTravelActions } from '../../features/travel/actions';
import { useSiteTime } from '../../features/site/hooks/useSiteTime';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { travel as s } from '../../i18n/travel';
import { roads as r } from '../../i18n/roads';
import { destinations as d } from '../../i18n/destinations';
type EventData = components['schemas']['RideEvent'];
const path = '/me/events';
const field = 'mt-1 block min-h-11 w-full rounded-sm border border-ink p-2';
export function Component() {
  const { rider, send, busy, error } = useTravelActions();
  const [mine, show] = useState(false),
    [offset, page] = useState(0);
  const own = !!rider && mine;
  const q = useQuery({
    queryKey: ['travel', 'events', rider?.id, own, offset],
    queryFn: ({ signal }) =>
      apiGet<{ data: EventData[] }>((own ? path : '/events') + '?offset=' + offset, signal).then(
        (r) => r.data,
      ),
    gcTime: 0,
  });
  const claims = useQuery({
    queryKey: ['travel', 'host', rider?.id],
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['MyClaims']>('/me/verification-claims?status=approved', signal).then((r) =>
        r.data.some((c) => c.kind === 'organizer'),
      ),
    enabled: !!rider,
    gcTime: 0,
  });
  return (
    <main id="main" className="mx-auto w-full max-w-5xl px-4 py-10 wrap-anywhere sm:px-8">
      <h1 className="mb-6 font-display text-5xl font-bold uppercase">{own ? s.myEvents : s.events}</h1>
      {rider && (
        <Button
          variant="secondary"
          onClick={() => {
            show(!mine);
            page(0);
          }}
        >
          {own ? s.events : s.myEvents}
        </Button>
      )}
      {rider && claims.data && (
        <details className="my-6 max-w-xl">
          <summary className="cursor-pointer font-semibold text-crimson-deep">{s.create}</summary>
          <form
            className="mt-4 grid gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const data = Object.fromEntries(new FormData(form));
              void send(
                'POST',
                path,
                {
                  ...data,
                  capacity: Number(data.capacity),
                  starts: new Date(String(data.starts)).toISOString(),
                  private: !!data.private,
                  approval: !!data.approval,
                },
                () => {
                  form.reset();
                  show(true);
                  page(0);
                },
              );
            }}
          >
            <label>
              {r.name}
              <input className={field} name="name" minLength={3} maxLength={120} required />
            </label>
            <label>
              {d.description}
              <textarea className={field} name="description" minLength={10} maxLength={2000} required />
            </label>
            <label>
              {s.meeting}
              <input className={field} name="meeting" minLength={3} maxLength={200} required />
            </label>
            <label>
              {s.starts}
              <input className={field} type="datetime-local" name="starts" required />
            </label>
            <label>
              {s.capacity}
              <input className={field} type="number" name="capacity" min="1" max="500" required />
            </label>
            <label>
              <input type="checkbox" name="private" /> {s.private}
            </label>
            <label>
              <input type="checkbox" name="approval" /> {s.approval}
            </label>
            {error !== undefined && <StatusPanel kind="error" error={error} />}
            <Button type="submit" busy={busy}>
              {s.create}
            </Button>
          </form>
        </details>
      )}
      {q.isPending && <StatusPanel kind="loading" message={r.loading} />}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data?.length === 0 && <p className="my-4">{r.empty}</p>}
      {q.data?.map((v) => (
        <EventCard key={v.id} event={v} eligible={!!claims.data} />
      ))}
      {offset > 0 && (
        <Button variant="secondary" onClick={() => page(offset - 25)}>
          {r.previous}
        </Button>
      )}
      {q.data?.length === 25 && (
        <Button variant="secondary" onClick={() => page(offset + 25)}>
          {r.next}
        </Button>
      )}
    </main>
  );
}
export function EventCard({ event: v, eligible }: { event: EventData; eligible: boolean }) {
  const { rider, send, busy, error } = useTravelActions();
  const format = useSiteTime();
  const [confirm, ask] = useState(false);
  const url = path + '/' + v.id;
  const active = v.status === 'published';
  const [now, tick] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 30000);
    return () => clearInterval(timer);
  }, []);
  const future = Date.parse(v.starts) > now;
  const host = v.host && eligible;
  const canJoin = !v.joined || ['invited', 'declined', 'cancelled'].includes(v.joined);
  function participate(action: string) {
    void send('POST', url + '/participation', { action });
  }
  function status(action: string, extra: object = {}) {
    void send('POST', url + '/status', { action, ...extra });
  }
  return (
    <article className="my-6 space-y-3 rounded-md border border-line p-5">
      <p className="font-semibold text-muted">
        {format(v.starts)} · {s.states[v.status]} {v.private && ' · ' + s.private}
      </p>
      <h2 className="font-display text-3xl font-bold">{v.name}</h2>
      <p className="whitespace-pre-line">{v.description}</p>
      <p>
        {s.meeting} · {v.meeting}
      </p>
      <p>
        {s.capacity} · {v.approved} / {v.capacity} {v.approval && ' · ' + s.approval}
      </p>
      {v.announcement && (
        <p className="border-l-4 border-crimson pl-3">
          {s.announce} · {v.announcement}
        </p>
      )}
      {v.joined && <p className="font-semibold">{s.states[v.joined]}</p>}
      {error !== undefined && <StatusPanel kind="error" error={error} />}
      {rider && !v.host && future && (
        <div className="flex flex-wrap gap-3">
          {active && canJoin && (
            <Button disabled={busy} onClick={() => participate('join')}>
              {v.joined === 'invited'
                ? s.accept
                : v.approval
                  ? s.request
                  : v.approved >= v.capacity
                    ? s.wait
                    : s.join}
            </Button>
          )}
          {active && v.joined === 'invited' && (
            <Button variant="secondary" disabled={busy} onClick={() => participate('decline')}>
              {s.decline}
            </Button>
          )}
          {!canJoin && (active || v.status === 'postponed') && (
            <Button variant="danger" disabled={busy} onClick={() => participate('leave')}>
              {s.leave}
            </Button>
          )}
        </div>
      )}
      {host && !['cancelled', 'completed'].includes(v.status) && (
        <details>
          <summary className="cursor-pointer font-semibold text-crimson-deep">{s.host}</summary>
          <div className="mt-4 grid max-w-xl gap-4">
            {!active && (
              <Button disabled={busy} onClick={() => status('publish')}>
                {r.approve}
              </Button>
            )}
            {active && (
              <>
                <form
                  className="grid gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    status('announce', Object.fromEntries(new FormData(e.currentTarget)));
                  }}
                >
                  <label>
                    {s.announce}
                    <textarea name="message" className={field} required maxLength={1000} />
                  </label>
                  <Button type="submit" disabled={busy}>
                    {s.send}
                  </Button>
                </form>
                {future && (
                  <form
                    className="grid gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      status('postpone', {
                        starts: new Date(String(new FormData(e.currentTarget).get('starts'))).toISOString(),
                      });
                    }}
                  >
                    <label>
                      {s.starts}
                      <input className={field} type="datetime-local" required name="starts" />
                    </label>
                    <Button variant="secondary" type="submit" disabled={busy}>
                      {s.postpone}
                    </Button>
                  </form>
                )}
                <Roster id={v.id} future={future} />
                {!future && (
                  <Button disabled={busy} onClick={() => status('complete')}>
                    {s.complete}
                  </Button>
                )}
              </>
            )}
            <Button variant="danger" disabled={busy} onClick={() => ask(true)}>
              {s.cancelEvent}
            </Button>
          </div>
        </details>
      )}
      <Dialog
        open={confirm}
        title={s.confirm}
        onCancel={() => ask(false)}
        actions={
          <>
            <Button variant="secondary" onClick={() => ask(false)}>
              {s.cancel}
            </Button>
            <Button
              variant="dangerFilled"
              onClick={() => {
                ask(false);
                status('cancel');
              }}
            >
              {s.cancelEvent}
            </Button>
          </>
        }
      >
        {v.name}
      </Dialog>
    </article>
  );
}
export function Roster({ id, future }: { id: string; future: boolean }) {
  const { send, busy, error } = useTravelActions();
  const url = path + '/' + id + '/participants';
  const q = useQuery({
    queryKey: ['travel', 'roster', id],
    queryFn: ({ signal }) => apiGet<components['schemas']['EventRoster']>(url, signal).then((r) => r.data),
    gcTime: 0,
  });
  return (
    <section className="grid gap-3">
      <h3 className="font-semibold">{s.roster}</h3>
      {future && (
        <form
          className="grid gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const form = e.currentTarget;
            void send('POST', url, { action: 'invite', ...Object.fromEntries(new FormData(form)) }, () =>
              form.reset(),
            );
          }}
        >
          <label>
            {s.username}
            <input className={field} name="username" minLength={3} maxLength={30} required />
          </label>
          <Button type="submit" disabled={busy}>
            {s.invite}
          </Button>
        </form>
      )}
      {error !== undefined || q.isError ? <StatusPanel kind="error" error={error ?? q.error} /> : null}
      {q.data?.map((p) => (
        <div className="flex flex-wrap items-center gap-2" key={p.id}>
          <p>
            {p.name} · {s.states[p.status]}
          </p>
          {(p.status === 'pending' && future
            ? ['approve', 'decline']
            : p.status === 'approved' && !future
              ? ['attended', 'absent']
              : []
          ).map((action) => (
            <Button
              key={action}
              variant="secondary"
              disabled={busy}
              onClick={() => void send('POST', url, { action, id: p.id })}
            >
              {action === 'approve'
                ? s.accept
                : action === 'decline'
                  ? s.decline
                  : action === 'attended'
                    ? s.states.attended
                    : s.states.absent}
            </Button>
          ))}
        </div>
      ))}
    </section>
  );
}
