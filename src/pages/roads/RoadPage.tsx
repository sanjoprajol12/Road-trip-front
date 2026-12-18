import { PageMetadata } from '../../features/site/PageMetadata';
import { Experience } from '../../features/roads/Experience';
import { Flag } from '../../features/roads/Flag';
import { fuelGaps } from '../../features/roads/fuelGaps';
import { travel } from '../../i18n/travel';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams, useLocation } from 'react-router';
import { lazy, Suspense, useState } from 'react';
import { StatusPanel } from '../../components/StatusPanel';
import { Services } from '../../features/roads/Related';
import { ReportForm } from '../../features/roads/ReportForm';
import { useRiderSession } from '../../features/account/session';
import { roads as s } from '../../i18n/roads';
import { apiGet, ApiError } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { Component as NotFound } from '../not-found/NotFoundPage';
export const RouteMap = lazy(() => import('../../features/roads/RouteMap'));
export function Component() {
  const { slug } = useParams();
  const ride = useLocation().state?.ride;
  const [offset, page] = useState(0);
  const rider = useRiderSession().data?.rider;
  const path = '/routes/' + encodeURIComponent(slug ?? '');
  const q = useQuery({
    queryKey: ['route', slug],
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['RoadDetail'] }>(path, signal).then((r) => r.data),
    retry: false,
  });
  const reports = useQuery({
    queryKey: ['reports', slug, offset],
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['RoadReport'][] }>(
        path + '/reports?offset=' + offset,
        signal,
      ).then((r) => r.data),
    enabled: !!q.data,
  });
  if (q.error instanceof ApiError && q.error.status === 404)
    return (
      <>
        <PageMetadata />
        <NotFound />
      </>
    );
  const d = q.data;
  const selected: string[] =
    d && ride?.version === d.version && Array.isArray(ride.segments)
      ? d.segments.filter((g) => ride.segments.includes(g.id)).map((g) => g.id)
      : [];
  return (
    <main id="main" className="mx-auto w-full max-w-5xl px-4 py-10 wrap-anywhere sm:px-8">
      <PageMetadata title={d?.name} path={d && '/routes/' + encodeURIComponent(d.slug)} />
      <Link className="font-semibold text-crimson-deep underline" to="/routes">
        {s.title}
      </Link>
      {q.isPending && <StatusPanel kind="loading" message={s.loading} />}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {d && (
        <>
          <h1 className="my-5 font-display text-5xl font-bold uppercase">{d.name}</h1>
          <p className="text-lg">
            {d.km} km · {s.levels[d.difficulty]} · {s.estimate} ·{' '}
            {d.minutes === null ? s.unknown : d.minutes + ' min'}
          </p>
          <p>
            {s.season} · {d.season || s.unknown}
          </p>
          <Suspense fallback={<p>{s.loading}</p>}>
            <RouteMap road={d} />
          </Suspense>
          {d.restricted && <p className="my-3 font-bold text-crimson-deep">{s.restriction}</p>}
          <p>
            {s.seasonal} · {d.seasons.map((i) => s.seasons[i]).join(', ') || s.unlisted}
          </p>
          <h2 className="font-display text-3xl font-bold">{s.checkpoints}</h2>
          {!rider && (
            <Link className="text-crimson-deep underline" to="/sign-in">
              {s.signIn}
            </Link>
          )}
          {d.segments.map((g, i) => (
            <article key={g.id} className="my-4 border-t border-line pt-4">
              <h3 className="text-xl font-semibold">
                {i + 1}.{' '}
                <Link className="underline" to={'/destinations/' + g.from.slug}>
                  {g.from.name}
                </Link>{' '}
                →{' '}
                <Link className="underline" to={'/destinations/' + g.to.slug}>
                  {g.to.name}
                </Link>
              </h3>
              <p>
                {g.km} km · {s.total} {g.cumulative} km · {s.estimate} ·{' '}
                {g.minutes === null ? s.unknown : g.minutes + ' min'}
              </p>
              <p>
                {s.surface} · {g.surface || s.unknown}
              </p>
              {rider && (
                <ReportForm
                  legs={d.segments}
                  segmentId={g.id}
                  selected={selected[0] === g.id ? selected : undefined}
                />
              )}
            </article>
          ))}
          <Link
            className="inline-flex min-h-11 items-center font-semibold text-crimson-deep underline"
            to={'/places?route=' + d.slug}
          >
            {travel.along}
          </Link>
          <section className="my-6">
            <h2 className="font-display text-3xl font-bold">{travel.gaps}</h2>
            <p className="my-2 text-muted">{travel.gapHint}</p>
            {fuelGaps(d.segments, d.services).map((g, i) => (
              <p key={i}>
                {g.from} → {g.to} · {g.km} km · {g.listed ? travel.listed : travel.noListing}
              </p>
            ))}
          </section>
          <Services points={d.services} />
          <h2 className="font-display text-3xl font-bold">{s.reports}</h2>
          {reports.isError && (
            <StatusPanel kind="error" error={reports.error} onRetry={() => void reports.refetch()} />
          )}
          {reports.data?.length === 0 && <p>{s.empty}</p>}
          {reports.data?.map((r) => (
            <article className="mt-4 rounded-md border border-line p-4" key={r.id}>
              <h3 className="font-semibold">
                {s.segment} {1 + d.segments.findIndex((g) => g.id === r.segmentId)} ·{' '}
                {s.conditions[r.condition]} · {r.observed}
              </h3>
              <p>
                {s.age} ·{' '}
                {Math.floor(
                  (Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(r.observed)) / 86400000,
                )}
              </p>
              {r.outdated && <p className="font-semibold text-crimson-deep">{s.outdated}</p>}
              <p className="my-2 whitespace-pre-line">{r.note}</p>
              <Experience report={r} />
              <p className="text-sm text-muted">
                {r.author} · {r.verified && s.verified + ' · '}
                {s.submitted} {r.createdAt.slice(0, 10)}
              </p>
              {rider && <Flag id={r.id} />}
            </article>
          ))}
          {offset > 0 && (
            <button className="min-h-11 px-3 underline" onClick={() => page(offset - 25)}>
              {s.previous}
            </button>
          )}
          {reports.data?.length === 25 && (
            <button className="min-h-11 px-3 underline" onClick={() => page(offset + 25)}>
              {s.next}
            </button>
          )}
        </>
      )}
    </main>
  );
}
