import { TriangleAlert } from 'lucide-react';
import { d } from '../../../i18n/demo.en';
import { FreshnessTag } from '../../components/FreshnessTag';
import { Value } from '../../components/Value';
import type { RideRoute, RoadReport } from '../../fixtures/types';
import { formatKm, formatMetres } from '../../utils/format';
import { freshnessOf } from '../../utils/freshness';

// Ordered segments (MRN-07): the static facts of each stretch beside its latest dated report. When recent
// reports disagree, the table says so instead of picking one.
export function SegmentTable({ route, reports }: { route: RideRoute; reports: RoadReport[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[40rem] border-collapse text-left">
        <caption className="sr-only">{d.route.segments}</caption>
        <thead className="bg-surface-sunken text-sm">
          <tr>
            <th scope="col" className="px-3 py-2">
              {d.route.segment}
            </th>
            <th scope="col" className="px-3 py-2">
              {d.route.distance}
            </th>
            <th scope="col" className="px-3 py-2">
              {d.route.surface}
            </th>
            <th scope="col" className="px-3 py-2">
              {d.route.climb}
            </th>
            <th scope="col" className="px-3 py-2">
              {d.route.latest}
            </th>
          </tr>
        </thead>
        <tbody>
          {route.segments.map((s) => {
            const mine = reports.filter((r) => r.segmentId === s.id);
            const latest = mine[0];
            const recent = mine.filter((r) => freshnessOf(r.observedOn) === 'fresh');
            const conflict = new Set(recent.map((r) => r.condition === 'good')).size > 1;
            return (
              <tr key={s.id} className="border-b border-line align-top">
                <th scope="row" className="px-3 py-3 font-semibold">
                  {s.from} → {s.to}
                </th>
                <td className="px-3 py-3">
                  <Value value={s.distanceKm} format={formatKm} />
                </td>
                <td className="px-3 py-3">
                  {s.surface ? d.surfaces[s.surface] : <span className="text-muted">{d.unknown}</span>}
                </td>
                <td className="px-3 py-3">
                  <Value value={s.climbM} format={formatMetres} />
                </td>
                <td className="px-3 py-3">
                  {latest ? (
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold">{d.conditions[latest.condition]}</span>
                      <FreshnessTag date={latest.observedOn} />
                      {conflict && (
                        <span className="flex items-start gap-1 text-sm text-warning">
                          <TriangleAlert
                            aria-hidden="true"
                            size={16}
                            strokeWidth={1.75}
                            className="mt-0.5 shrink-0"
                          />
                          {d.route.conflict}
                        </span>
                      )}
                    </div>
                  ) : (
                    <span className="text-muted">{d.route.noReport}</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
