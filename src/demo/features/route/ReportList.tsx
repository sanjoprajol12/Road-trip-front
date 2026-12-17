import { d } from '../../../i18n/demo.en';
import { FreshnessTag } from '../../components/FreshnessTag';
import { TrustTag } from '../../components/TrustTag';
import type { RoadReport } from '../../fixtures/types';

// Dated rider observations, newest first (MRN-09/10). Each shows its trust state, age, author and motorcycle.
export function ReportList({
  reports,
  segmentName,
}: {
  reports: RoadReport[];
  segmentName?: (id: string) => string;
}) {
  return (
    <ul className="flex flex-col divide-y divide-line border-y border-line">
      {reports.map((r) => (
        <li key={r.id} className="flex flex-col gap-1 py-4">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-semibold">{d.conditions[r.condition]}</span>
            <TrustTag trust={r.trust} />
            <FreshnessTag date={r.observedOn} />
          </div>
          {segmentName && <p className="text-sm text-muted">{segmentName(r.segmentId)}</p>}
          <p className="max-w-[68ch]">{r.summary}</p>
          <p className="text-sm text-muted">{d.route.by(r.author, r.motorcycle)}</p>
        </li>
      ))}
    </ul>
  );
}
