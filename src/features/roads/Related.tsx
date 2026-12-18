import { ServiceNotes } from './ServiceNotes';
import { Save } from '../travel/Saved';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { roads as s } from '../../i18n/roads';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
type Road = components['schemas']['RoadSummary'];
type Point = components['schemas']['ServicePoint'];
export function Summary({ road }: { road: Road }) {
  return (
    <article className="space-y-2 py-5 wrap-anywhere">
      <h3 className="font-display text-2xl font-semibold">
        <Link className="text-crimson-deep hover:underline" to={'/routes/' + road.slug}>
          {road.name}
        </Link>
      </h3>
      <p>
        {road.km} km · {s.levels[road.difficulty]} · {s.estimate} ·{' '}
        {road.minutes === null ? s.unknown : road.minutes + ' min'}
      </p>
      {road.season && (
        <p>
          {s.season} · {road.season}
        </p>
      )}
    </article>
  );
}
export function Services({ points }: { points: Point[] }) {
  return (
    <section className="my-8">
      <h2 className="font-display text-3xl font-bold">{s.services}</h2>
      {points.length === 0 && <p>{s.empty}</p>}
      {points.map((p) => (
        <article key={p.id} className="my-3 border-t border-line pt-3">
          <h3 className="font-semibold">
            {s.serviceKinds[p.kind]} · {p.name}
          </h3>
          <p>
            {p.latitude}° N · {p.longitude}° E
          </p>
          <p className="text-sm text-muted">
            {s.source} · {p.source} · {p.confirmed}
          </p>
          <Save kind="service" id={p.id} />
          <ServiceNotes id={p.id} />
        </article>
      ))}
    </section>
  );
}
export function Related({ id }: { id: string }) {
  const q = useQuery({
    queryKey: ['related', id],
    queryFn: async ({ signal }) =>
      Promise.all([
        apiGet<{ data: Road[] }>('/routes?destination=' + id, signal),
        apiGet<{ data: Point[] }>('/destinations/' + id + '/services', signal),
      ]),
  });
  if (q.isError) return <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />;
  if (!q.data) return <StatusPanel kind="loading" message={s.loading} />;
  return (
    <>
      <Services points={q.data[1].data} />
      <h2 className="font-display text-3xl font-bold">{s.title}</h2>
      {q.data[0].data.map((road) => (
        <Summary road={road} key={road.id} />
      ))}
      {!q.data[0].data.length && <p>{s.empty}</p>}
    </>
  );
}
