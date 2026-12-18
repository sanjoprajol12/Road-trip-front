import { Flag } from './Flag';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { roads as s } from '../../i18n/roads';
import { apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { useRiderSession } from '../account/session';

type Note = components['schemas']['ServiceObservation'];
type PublicNote = components['schemas']['PublicServiceObservation'];
const mine = '/me/service-observations';
const field = 'mt-1 block min-h-11 w-full rounded-sm border border-ink p-2';

function Write({ id, note }: { id: string; note?: Note }) {
  const session = useRiderSession().data;
  const client = useQueryClient();
  const [busy, pending] = useState(false),
    [sent, done] = useState(false);
  const [error, fail] = useState<unknown>();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    pending(true);
    done(false);
    fail(undefined);
    try {
      await apiSend(
        note ? 'PUT' : 'POST',
        note ? mine + '/' + note.id : mine,
        { ...values, ...(note ? { updatedAt: note.updatedAt } : { serviceId: id }) },
        session?.csrfToken,
      );
      if (!note) form.reset();
      done(true);
      await client.invalidateQueries({ queryKey: ['my-service-notes'] });
    } catch (err) {
      fail(err);
    } finally {
      pending(false);
    }
  }
  if (!session?.rider) return null;
  return (
    <form onSubmit={submit} className="my-4 grid max-w-lg gap-3">
      <label>
        {s.observed}
        <input
          className={field}
          required
          name="observed"
          type="date"
          max={new Date().toISOString().slice(0, 10)}
          defaultValue={note?.observed}
        />
      </label>
      <label>
        {s.serviceNote}
        <textarea
          className={field}
          name="note"
          minLength={5}
          maxLength={1000}
          required
          defaultValue={note?.note}
        />
      </label>
      <p className="text-sm">{s.serviceHelp}</p>
      {error !== undefined && <StatusPanel kind="error" error={error} />}
      <p role="status">{sent ? s.sent : ''}</p>
      <Button type="submit" busy={busy}>
        {s.submit}
      </Button>
    </form>
  );
}
function Pages({ offset, page, count }: { offset: number; page: (n: number) => void; count: number }) {
  return (
    <div className="flex gap-2">
      {offset > 0 && (
        <Button variant="secondary" onClick={() => page(offset - 10)}>
          {s.previous}
        </Button>
      )}
      {count === 10 && (
        <Button variant="secondary" onClick={() => page(offset + 10)}>
          {s.next}
        </Button>
      )}
    </div>
  );
}
export function ServiceNotes({ id }: { id: string }) {
  const rider = useRiderSession().data?.rider;
  const [open, show] = useState(false),
    [offset, page] = useState(0);
  const q = useQuery({
    queryKey: ['service-notes', id, offset],
    enabled: open,
    queryFn: ({ signal }) =>
      apiGet<{ data: PublicNote[] }>('/services/' + id + '/observations?offset=' + offset, signal).then(
        (r) => r.data,
      ),
  });
  return (
    <details className="my-2 max-w-xl wrap-anywhere" onToggle={(e) => show(e.currentTarget.open)}>
      <summary className="cursor-pointer py-2 font-semibold text-crimson-deep">{s.serviceNotes}</summary>
      {q.isLoading && <p role="status">{s.loading}</p>}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data?.length === 0 && <p>{s.noServiceNotes}</p>}
      {q.data?.map((n) => (
        <div key={n.id}>
          <p className="my-2 whitespace-pre-line">
            <strong>{n.observed}</strong> · {n.note}
          </p>
          {rider && <Flag key={rider.id} id={n.id} service />}
        </div>
      ))}
      <Pages offset={offset} page={page} count={q.data?.length ?? 0} />
      {open && <Write id={id} />}
    </details>
  );
}
export function MyServiceNotes() {
  const rider = useRiderSession().data?.rider;
  const [offset, page] = useState(0);
  const q = useQuery({
    queryKey: ['my-service-notes', rider?.id, offset],
    enabled: !!rider,
    gcTime: 0,
    queryFn: ({ signal }) => apiGet<{ data: Note[] }>(mine + '?offset=' + offset, signal).then((r) => r.data),
  });
  return (
    <section className="mt-6">
      <h2 className="font-display text-2xl font-bold uppercase">{s.myServiceNotes}</h2>
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data?.length === 0 && <p>{s.empty}</p>}
      {q.data?.map((n) => (
        <article key={n.id + n.updatedAt} className="my-3 border-t border-line pt-3">
          <h3 className="font-semibold">
            {n.serviceName} · {n.observed} · {s.states[n.status]}
          </h3>
          <p>{n.note}</p>
          {n.reason && <p className="text-crimson-deep">{n.reason}</p>}
          {!n.serviceId ? (
            <p>{s.removedService}</p>
          ) : (
            ['pending', 'correction'].includes(n.status) && (
              <details>
                <summary className="cursor-pointer">{s.revise}</summary>
                <Write id={n.serviceId} note={n} />
              </details>
            )
          )}
        </article>
      ))}
      <Pages offset={offset} page={page} count={q.data?.length ?? 0} />
    </section>
  );
}
