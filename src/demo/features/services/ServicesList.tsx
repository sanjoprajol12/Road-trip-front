import { StatusPanel } from '../../../components/StatusPanel';
import { d } from '../../../i18n/demo.en';
import { FreshnessTag } from '../../components/FreshnessTag';
import type { Place } from '../../fixtures/types';
import { formatKm } from '../../utils/format';

export function ServicesList({ places }: { places: Place[] }) {
  if (!places.length)
    return (
      <StatusPanel kind="notice" title={d.services.none}>
        {d.services.noneBody}
      </StatusPanel>
    );
  return (
    <ol className="flex flex-col divide-y divide-line border-y border-line">
      {places.map((p) => (
        <li key={p.id} className="grid gap-1 py-4 sm:grid-cols-[8rem_1fr]">
          <p className="font-display text-2xl font-bold text-crimson tabular-nums">{formatKm(p.atKm)}</p>
          <div className="flex flex-col gap-1">
            <p className="font-semibold">
              {p.name} <span className="font-normal text-muted">· {d.services.category[p.category]}</span>
            </p>
            <p className="text-sm text-muted">
              {d.services.at(formatKm(p.atKm))} · {d.services.off(formatKm(p.offRouteKm))} ·{' '}
              {p.hours ?? d.services.hoursUnknown}
            </p>
            <FreshnessTag date={p.observedOn} />
          </div>
        </li>
      ))}
    </ol>
  );
}
