import type { ReactNode } from 'react';
import { d } from '../../../../i18n/demo.en';
import { Estimate, Value } from '../../../components/Value';
import type { Destination } from '../../../fixtures/types';
import { formatKm, formatMetres, formatNpr } from '../../../utils/format';

export function OverviewTab({ destination: dest }: { destination: Destination }) {
  const rows: [string, ReactNode][] = [
    [d.destination.province, `${dest.province} (${dest.district})`],
    [d.destination.altitude, <Value key="a" value={dest.altitudeM} format={formatMetres} />],
    [
      d.explore.difficulty,
      dest.difficulty ? (
        d.difficulty[dest.difficulty]
      ) : (
        <span className="text-muted">{d.difficultyUnknown}</span>
      ),
    ],
    [d.destination.seasons, dest.seasons.map((s) => d.seasons[s]).join(', ')],
    [d.destination.cost, <Estimate key="c" value={dest.costEstimateNpr} format={formatNpr} />],
    ...(['kathmandu', 'pokhara'] as const).map((s): [string, ReactNode] => {
      const a = dest.access[s];
      return [
        d.destination.travel(d.starts[s]),
        <span key={s}>
          {a.days === null ? <span className="text-muted">{d.unknown}</span> : d.explore.days(a.days)}
          {' · '}
          <Estimate value={a.distanceKm} format={formatKm} />
        </span>,
      ];
    }),
    [d.destination.permit, d.permits[dest.permit]],
    [
      d.destination.nearby,
      dest.nearby.length ? dest.nearby.join(', ') : <span className="text-muted">{d.notRecorded}</span>,
    ],
  ];
  return (
    <section aria-labelledby="facts-title">
      <h2 id="facts-title" className="text-xl font-semibold">
        {d.destination.facts}
      </h2>
      <dl className="mt-4 grid max-w-3xl gap-x-8 sm:grid-cols-[14rem_1fr]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="border-t border-line pt-3 pb-1 text-sm font-semibold text-muted sm:pb-3">
              {label}
            </dt>
            <dd className="pb-3 sm:border-t sm:border-line sm:pt-3">{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
