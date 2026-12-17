import { d } from '../../../i18n/demo.en';
import { daysAgo } from '../../fixtures/dates';
import { FreshnessTag } from '../../components/FreshnessTag';
import { TrustTag } from '../../components/TrustTag';

// Explains dated reports with the real tags the product uses (MRN-10).
export function ReportLabels() {
  return (
    <section
      aria-labelledby="dated-title"
      className="grid gap-8 rounded-md bg-surface-subtle p-6 md:grid-cols-2 md:p-8"
    >
      <div>
        <h2 id="dated-title" className="text-2xl font-semibold">
          {d.home.datedTitle}
        </h2>
        <p className="mt-3 max-w-[60ch]">{d.home.datedBody}</p>
      </div>
      <div>
        <h3 className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
          {d.home.datedExamples}
        </h3>
        <ul className="mt-3 flex flex-col gap-3">
          <li className="flex flex-col gap-1">
            <TrustTag trust="corroborated" />
            <FreshnessTag date={daysAgo(4)} />
          </li>
          <li className="flex flex-col gap-1">
            <TrustTag trust="unverified" />
            <FreshnessTag date={daysAgo(50)} />
          </li>
          <li className="flex flex-col gap-1">
            <TrustTag trust="flagged" />
            <FreshnessTag date={daysAgo(160)} />
          </li>
        </ul>
      </div>
    </section>
  );
}
