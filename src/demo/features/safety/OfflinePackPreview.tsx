import { HardDriveDownload } from 'lucide-react';
import { d } from '../../../i18n/demo.en';
import { daysAgo } from '../../fixtures/dates';
import { formatDate } from '../../utils/format';

// S15 Offline Ride Pack (planned, Q-28): a dated snapshot, never live.
export function OfflinePackPreview() {
  const taken = daysAgo(1);
  return (
    <section aria-labelledby="offline-title" className="flex flex-col gap-3 rounded-md bg-surface-subtle p-6">
      <h2 id="offline-title" className="flex items-center gap-2 text-xl font-semibold">
        <HardDriveDownload aria-hidden="true" size={20} strokeWidth={1.75} />
        {d.safety.offlineTitle}
      </h2>
      <p className="max-w-[60ch]">{d.safety.offlineBody}</p>
      <h3 className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
        {d.safety.offlineContents}
      </h3>
      <ul className="list-disc pl-5">
        {d.safety.offlineItems.map((i) => (
          <li key={i}>{i}</li>
        ))}
      </ul>
      <p className="text-sm text-muted">
        {d.safety.snapshot}
        <time dateTime={taken}>{formatDate(taken)}</time>
      </p>
    </section>
  );
}
