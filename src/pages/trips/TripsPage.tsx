import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { useState } from 'react';
import { StatusPanel } from '../../components/StatusPanel';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { RequireRider } from '../../features/account/RequireRider';
import { useTravelActions } from '../../features/travel/actions';
import { Save } from '../../features/travel/Saved';
import { useSaved } from '../../features/travel/useSaved';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { travel as s } from '../../i18n/travel';
import { roads as r } from '../../i18n/roads';
import { Plan } from './Plan';

const path = '/me/trips';
const field = 'mt-1 block min-h-11 w-full rounded-sm border border-ink p-2';
type Trip = components['schemas']['Trip'];
export function Component() {
  return (
    <main id="main" className="mx-auto w-full max-w-5xl px-4 py-10 wrap-anywhere sm:px-8">
      <h1 className="font-display text-5xl font-bold uppercase">{s.trips}</h1>
      <RequireRider>
        <Trips />
      </RequireRider>
    </main>
  );
}
export function Trips() {
  const [params, set] = useSearchParams();
  const id = params.get('trip');
  const { rider, send, busy, error } = useTravelActions();
  const saved = useSaved();
  const q = useQuery({
    queryKey: ['travel', 'trips', rider?.id],
    queryFn: ({ signal }) => apiGet<components['schemas']['TripList']>(path, signal).then((r) => r.data),
    gcTime: 0,
    enabled: !id,
  });
  const detail = useQuery({
    queryKey: ['travel', 'trip', id, rider?.id],
    queryFn: ({ signal }) =>
      apiGet<{ data: Trip }>(path + '/' + encodeURIComponent(id ?? ''), signal).then((r) => r.data),
    enabled: !!id,
    gcTime: 0,
    retry: false,
    refetchInterval: 60000,
  });
  if (id)
    return (
      <>
        <Button className="my-4" variant="secondary" onClick={() => set({})}>
          {s.trips}
        </Button>
        {detail.isPending ? (
          <StatusPanel kind="loading" message={r.loading} />
        ) : detail.isError ? (
          <StatusPanel kind="error" error={detail.error} onRetry={() => void detail.refetch()} />
        ) : (
          <>
            <Plan key={id} trip={detail.data} />
            <Members key={'members' + id} trip={detail.data} back={() => set({})} />
          </>
        )}
      </>
    );
  return (
    <>
      <div className="my-6">
        <Plan
          key="new"
          created={(trip) => set({ trip, ...(params.get('route') ? { route: params.get('route')! } : {}) })}
        />
      </div>
      {error !== undefined && <StatusPanel kind="error" error={error} />}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data?.map((t) => (
        <article
          className="flex flex-wrap items-center justify-between gap-4 border-t border-line py-4"
          key={t.id}
        >
          <div>
            <h2 className="font-display text-2xl font-semibold">{t.name}</h2>
            <p>
              {t.start} – {t.end} · {s[t.role]}
            </p>
          </div>
          {t.invited ? (
            <div className="flex gap-2">
              <Button disabled={busy} onClick={() => void send('POST', path + '/' + t.id + '/accept')}>
                {s.accept}
              </Button>
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => void send('POST', path + '/' + t.id + '/leave')}
              >
                {s.decline}
              </Button>
            </div>
          ) : (
            <Button
              variant="secondary"
              onClick={() =>
                set({ trip: t.id, ...(params.get('route') ? { route: params.get('route')! } : {}) })
              }
            >
              {s.itinerary}
            </Button>
          )}
        </article>
      ))}
      <h2 className="mt-8 font-display text-3xl font-semibold">{s.savedItems}</h2>
      {saved.isError && <StatusPanel kind="error" error={saved.error} />}
      {saved.data?.length === 0 && <p>{r.empty}</p>}
      {saved.data?.map((v) => (
        <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
          {v.name}
          <Save kind={v.kind} id={v.id} />
        </div>
      ))}
    </>
  );
}
export function Members({ trip: t, back }: { trip: Trip; back: () => void }) {
  const { send, busy, error } = useTravelActions();
  const [confirm, ask] = useState(false);
  const [message, notify] = useState('');
  const url = path + '/' + t.id;
  const owner = t.role === 'owner';
  return (
    <section className="mt-8 grid max-w-xl gap-4">
      <form
        className="grid gap-3 border-t border-line pt-5"
        onSubmit={(e) => {
          e.preventDefault();
          notify('');
          void send('PUT', url + '/my-notes', Object.fromEntries(new FormData(e.currentTarget)), () =>
            notify(r.updated),
          );
        }}
      >
        <label>
          {s.privateNote} · {s.onlyYou}
          <textarea className={field} name="note" maxLength={3000} defaultValue={t.privateNote} />
        </label>
        <Button type="submit" variant="secondary" busy={busy}>
          {s.save}
        </Button>
      </form>
      <p role="status">{message}</p>
      {owner && (
        <>
          <h2 className="font-display text-2xl font-semibold">{s.members}</h2>
          {t.members.map((m) => (
            <div key={m.id} className="flex flex-wrap items-center justify-between gap-3">
              <p>
                {m.name} · {s[m.role]} {m.invited && s.states.invited}
              </p>
              {m.role !== 'owner' && (
                <Button
                  variant="danger"
                  disabled={busy}
                  onClick={() => void send('DELETE', url + '/members/' + m.id)}
                >
                  {s.remove}
                </Button>
              )}
            </div>
          ))}
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              void send('POST', url + '/invitations', Object.fromEntries(new FormData(form)), () =>
                form.reset(),
              );
            }}
          >
            <label>
              {s.username}
              <input required minLength={3} maxLength={30} name="username" className={field} />
            </label>
            <label>
              {s.invite}
              <select name="role" className={field}>
                <option value="viewer">{s.viewer}</option>
                <option value="editor">{s.editor}</option>
              </select>
            </label>
            <Button type="submit" busy={busy}>
              {s.invite}
            </Button>
          </form>
        </>
      )}
      {error !== undefined && <StatusPanel kind="error" error={error} />}
      <Button variant="danger" disabled={busy} onClick={() => ask(true)}>
        {owner ? s.delete : s.leave}
      </Button>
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
                void send(owner ? 'DELETE' : 'POST', url + (owner ? '' : '/leave'), undefined, back);
              }}
            >
              {owner ? s.delete : s.leave}
            </Button>
          </>
        }
      >
        {t.name}
      </Dialog>
    </section>
  );
}
