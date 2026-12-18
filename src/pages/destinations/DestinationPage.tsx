import { PageMetadata } from '../../features/site/PageMetadata';
import { Related } from '../../features/roads/Related';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router';
import { lazy, Suspense } from 'react';
import { StatusPanel } from '../../components/StatusPanel';
import { destinations as s } from '../../i18n/destinations';
import { apiGet, ApiError } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { Component as NotFound } from '../not-found/NotFoundPage';
export const MapView = lazy(() => import('../../features/destinations/LocationMap'));
export function Component() {
  const { slug } = useParams();
  const q = useQuery({
    queryKey: ['destination', slug],
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['Destination'] }>(
        '/destinations/' + encodeURIComponent(slug ?? ''),
        signal,
      ).then((r) => r.data),
    retry: false,
  });
  const d = q.data;
  const today = new Date().toISOString().slice(0, 10);
  if (q.error instanceof ApiError && q.error.status === 404)
    return (
      <>
        <PageMetadata />
        <NotFound />
      </>
    );
  return (
    <main id="main" className="mx-auto w-full max-w-5xl px-4 py-10 wrap-anywhere sm:px-8">
      <PageMetadata
        title={d?.name}
        path={d && '/destinations/' + encodeURIComponent(d.slug)}
        description={d?.description}
        imageId={d?.imageId}
        imageAlt={d?.alt}
      />
      <Link to="/destinations" className="font-semibold text-crimson-deep underline">
        {s.title}
      </Link>
      {q.isPending && <StatusPanel kind="loading" message={s.loading} />}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {d && (
        <article>
          <h1 className="mt-6 font-display text-5xl font-bold uppercase">{d.name}</h1>
          <p className="my-4 text-muted">
            {d.locality} · {d.district} · {d.province}
          </p>
          {d.imageId && (
            <figure>
              <img
                className="max-h-[32rem] w-full rounded-md object-cover"
                src={'/api/v1/media/' + d.imageId + '/image'}
                alt={d.alt ?? ''}
              />
              <figcaption className="text-sm text-muted">{d.credit}</figcaption>
            </figure>
          )}
          <p className="my-8 max-w-prose font-serif text-lg whitespace-pre-line">{d.description}</p>
          {d.facts.length > 0 && <h2 className="mb-4 font-display text-3xl font-bold">{s.facts}</h2>}
          {d.facts.map((f, i) => (
            <section key={i} className="border-t border-line py-4">
              <h3 className="font-semibold">{s.kind[f.kind]}</h3>
              <p>{f.detail}</p>
              <p className="mt-2 text-sm text-muted">
                {s.source} · {f.source} · {f.confirmed ? s.confirmed + ' ' + f.confirmed : s.undated}
              </p>
              {f.confirmed && Date.parse(today) - Date.parse(f.confirmed) > 365 * 86400000 && (
                <p className="font-semibold text-crimson-deep">{s.stale}</p>
              )}
            </section>
          ))}
          <h2 className="mt-8 font-display text-3xl font-bold">{s.map}</h2>
          <p>
            {d.latitude}° N · {d.longitude}° E
          </p>
          <Suspense fallback={<p>{s.loading}</p>}>
            <MapView latitude={d.latitude} longitude={d.longitude} />
          </Suspense>
          <Related id={d.id} />
        </article>
      )}
    </main>
  );
}
