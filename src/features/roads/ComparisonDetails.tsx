import { useQuery } from '@tanstack/react-query';
import { roads as s } from '../../i18n/roads';
import { destinations as d } from '../../i18n/destinations';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { StatusPanel } from '../../components/StatusPanel';

type Schemas = components['schemas'];
export type Choice = { slug: string; name: string };
export type Directory = 'routes' | 'destinations';

export function Details({ directory, item }: { directory: Directory; item: Choice }) {
  const path = '/' + directory + '/' + encodeURIComponent(item.slug);
  const q = useQuery({
    queryKey: ['comparison', path],
    retry: false,
    queryFn: async ({ signal }) => {
      if (directory === 'routes') {
        const { data: r } = await apiGet<{ data: Schemas['RoadDetail'] }>(path, signal);
        return {
          rows: [
            [s.length, r.km],
            [s.minutes, r.minutes],
            [s.difficulty, s.levels[r.difficulty]],
            [s.surface, [...new Set(r.segments.map((a) => a.surface || s.unknown))].join(', ')],
            [s.season, r.season],
            [s.coverage, r.segments.filter((a) => a.track.length > 1).length + ' / ' + r.segments.length],
          ],
          services: r.services,
        };
      }
      const { data: place } = await apiGet<{ data: Schemas['Destination'] }>(path, signal);
      const { data: services } = await apiGet<{ data: Schemas['ServicePoint'][] }>(
        '/destinations/' + place.id + '/services',
        signal,
      );
      return {
        rows: [
          [d.province, place.province],
          ...(['access', 'season', 'expense', 'permit'] as const).map((kind) => [
            d.kind[kind],
            place.facts
              .filter((f) => f.kind === kind)
              .map(
                (f) =>
                  f.detail +
                  ' · ' +
                  f.source +
                  ' · ' +
                  (f.confirmed ?? d.undated) +
                  (f.confirmed &&
                  Date.parse(new Date().toISOString().slice(0, 10)) - Date.parse(f.confirmed) > 365 * 86400000
                    ? ' · ' + d.stale
                    : ''),
              )
              .join('\n'),
          ]),
        ],
        services,
      };
    },
  });
  if (q.isPending) return <p>{s.loading}</p>;
  if (q.isError) return <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />;
  return (
    <dl>
      {[
        ...q.data.rows,
        [s.services, [...new Set(q.data.services.map((a) => s.serviceKinds[a.kind]))].join(', ')],
      ].map(([label, value]) => (
        <div key={label} className="mt-3 border-t border-line pt-2">
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="whitespace-pre-line">{value === 0 ? 0 : value || s.unknown}</dd>
        </div>
      ))}
    </dl>
  );
}
