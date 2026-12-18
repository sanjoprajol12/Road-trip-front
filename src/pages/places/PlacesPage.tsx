import { PageMetadata } from '../../features/site/PageMetadata';
import { DirectoryIntro } from '../../features/site/FrontImage';
import { useSite } from '../../features/site/hooks/useSite';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { Button } from '../../components/Button';
import { Save } from '../../features/travel/Saved';
import { useTravelActions } from '../../features/travel/actions';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { travel as s } from '../../i18n/travel';
import { destinations as d } from '../../i18n/destinations';
import { roads as r } from '../../i18n/roads';
const field = 'mt-1 block min-h-11 w-full rounded-sm border border-ink p-2';
export function Component() {
  const front = useSite().data?.front;
  const [params, set] = useSearchParams();
  const route = params.get('route');
  const offset = Number(params.get('offset') ?? 0);
  const { send, error, busy, rider } = useTravelActions();
  const [sent, done] = useState(false);
  const q = useQuery({
    queryKey: ['places', params.toString()],
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['Place'][]; recorded: boolean }>('/places?' + params, signal),
  });
  const categories = Object.entries(s.categories).map(([k, v]) => (
    <option key={k} value={k}>
      {v}
    </option>
  ));
  function move(start: number) {
    const p = new URLSearchParams(params);
    p.set('offset', String(start));
    set(p);
  }
  return (
    <main id="main" className="mx-auto w-full max-w-5xl px-4 py-12 wrap-anywhere sm:px-8">
      <PageMetadata
        path="/places"
        title={front?.labels?.places ?? s.places}
        description={front?.copy?.placesIntro}
      />
      <h1 className="font-display text-5xl font-bold">
        {route ? s.along : (front?.labels?.places ?? s.places)}
      </h1>
      <DirectoryIntro page="places" />
      <form
        key={params.toString()}
        className="my-6 flex flex-wrap items-end gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          const next = new URLSearchParams();
          if (route) next.set('route', route);
          for (const [k, v] of new FormData(e.currentTarget)) if (v) next.set(k, String(v));
          set(next);
        }}
      >
        <label>
          {d.search}
          <input
            type="search"
            className={field}
            maxLength={100}
            defaultValue={params.get('q') ?? ''}
            name="q"
          />
        </label>
        <label>
          {d.category}
          <select className={field} name="category" defaultValue={params.get('category') ?? ''}>
            <option value="">{r.any}</option>
            {categories}
          </select>
        </label>
        {route && (
          <label>
            {s.radius}
            <input
              className={field}
              type="number"
              min="0.1"
              step="0.1"
              max="30"
              name="radius"
              defaultValue={params.get('radius') ?? '5'}
            />
          </label>
        )}
        <Button type="submit">{d.search}</Button>
      </form>
      {q.isPending && <StatusPanel kind="loading" message={r.loading} />}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data?.data.length === 0 && <p>{route && !q.data.recorded ? s.noTrack : r.empty}</p>}
      {q.data?.data.map((p) => (
        <article key={p.id} className="my-4 space-y-2 border-t border-line pt-4">
          <h2 className="font-display text-3xl font-semibold">{p.name}</h2>
          <p>
            {s.categories[p.category]} · {p.latitude}° N · {p.longitude}° E
          </p>
          <p>{p.description}</p>
          {p.km !== null && (
            <p>
              {s.distance} · {p.km} km
            </p>
          )}
          <p className="text-muted">
            {r.source} · {p.source} · {p.confirmed}
          </p>
          <Save kind="place" id={p.id} />
        </article>
      ))}
      {offset > 0 && (
        <Button variant="secondary" onClick={() => move(offset - 25)}>
          {r.previous}
        </Button>
      )}
      {q.data?.data.length === 25 && (
        <Button variant="secondary" onClick={() => move(offset + 25)}>
          {r.next}
        </Button>
      )}
      {rider && (
        <details className="mt-8 max-w-xl">
          <summary className="cursor-pointer font-semibold text-crimson-deep">{s.suggest}</summary>
          <form
            className="mt-4 grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              done(false);
              const form = e.currentTarget;
              const data = Object.fromEntries(new FormData(form));
              void send(
                'POST',
                '/me/place-suggestions',
                { ...data, latitude: Number(data.latitude), longitude: Number(data.longitude) },
                () => {
                  form.reset();
                  done(true);
                },
              );
            }}
          >
            <label>
              {r.name}
              <input className={field} name="name" minLength={2} maxLength={120} required />
            </label>
            <label>
              {d.category}
              <select className={field} name="category">
                {categories}
              </select>
            </label>
            <label>
              {d.description}
              <textarea className={field} name="description" required minLength={10} maxLength={1200} />
            </label>
            <label>
              {d.latitude}
              <input
                className={field}
                name="latitude"
                type="number"
                step="any"
                min="26.3"
                max="30.5"
                required
              />
            </label>
            <label>
              {d.longitude}
              <input
                className={field}
                name="longitude"
                type="number"
                step="any"
                min="80"
                max="88.3"
                required
              />
            </label>
            <label>
              {d.source}
              <input className={field} name="source" minLength={3} maxLength={300} required />
            </label>
            <label>
              {d.confirmed}
              <input
                className={field}
                name="confirmed"
                type="date"
                max={new Date().toISOString().slice(0, 10)}
                required
              />
            </label>
            {error !== undefined && <StatusPanel kind="error" error={error} />}
            <p role="status">{sent ? s.submitted : ''}</p>
            <Button type="submit" busy={busy}>
              {r.submit}
            </Button>
          </form>
        </details>
      )}
    </main>
  );
}
