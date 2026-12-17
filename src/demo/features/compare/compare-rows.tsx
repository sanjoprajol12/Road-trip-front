import type { ReactNode } from 'react';
import { d } from '../../../i18n/demo.en';
import { reportsFor, routeDistanceKm, routesTo } from '../../adapters/catalogue';
import { Estimate, Value } from '../../components/Value';
import type { Destination } from '../../fixtures/types';
import { formatKm, formatMetres, formatNpr } from '../../utils/format';
import { freshnessOf } from '../../utils/freshness';

// One row per attribute, the same units for every destination (MRN-17). Unknown stays "Unknown".
export function compareRows(): { label: string; cell: (x: Destination) => ReactNode }[] {
  const route = (x: Destination) => routesTo(x.slug)[0];
  const days = (n: number | null) =>
    n === null ? <span className="text-muted">{d.unknown}</span> : d.explore.days(n);
  return [
    { label: d.compare.rows.province, cell: (x) => x.province },
    { label: d.compare.rows.altitude, cell: (x) => <Value value={x.altitudeM} format={formatMetres} /> },
    {
      label: d.compare.rows.difficulty,
      cell: (x) =>
        x.difficulty ? d.difficulty[x.difficulty] : <span className="text-muted">{d.difficultyUnknown}</span>,
    },
    { label: d.compare.rows.seasons, cell: (x) => x.seasons.map((s) => d.seasons[s]).join(', ') },
    { label: d.compare.rows.cost, cell: (x) => <Estimate value={x.costEstimateNpr} format={formatNpr} /> },
    { label: d.compare.rows.fromKathmandu, cell: (x) => days(x.access.kathmandu.days) },
    { label: d.compare.rows.fromPokhara, cell: (x) => days(x.access.pokhara.days) },
    {
      label: d.compare.rows.distance,
      cell: (x) => {
        const r = route(x);
        return <Estimate value={r ? routeDistanceKm(r.slug) : null} format={formatKm} />;
      },
    },
    {
      label: d.compare.rows.surface,
      cell: (x) => {
        const r = route(x);
        if (!r) return <span className="text-muted">{d.unknown}</span>;
        if (r.segments.some((s) => s.surface === null))
          return <span className="text-muted">{d.unknown}</span>;
        return d.compare.unpaved(r.segments.filter((s) => s.surface !== 'paved').length);
      },
    },
    {
      label: d.compare.rows.reports,
      cell: (x) => {
        const r = route(x);
        const recent = r
          ? reportsFor(r.slug).filter((rep) => freshnessOf(rep.observedOn) === 'fresh').length
          : 0;
        return <span className="tabular-nums">{recent}</span>;
      },
    },
  ];
}
