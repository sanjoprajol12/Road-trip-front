import { d } from '../../../i18n/demo.en';
import type { RideEvent } from '../../fixtures/types';

export function EventCapacity({ event }: { event: RideEvent }) {
  const full = event.joined >= event.capacity;
  const pct = Math.min(100, Math.round((event.joined / event.capacity) * 100));
  return (
    <div className="flex flex-col gap-1">
      <p className="tabular-nums">{d.events.capacity(event.joined, event.capacity)}</p>
      <span aria-hidden="true" className="block h-2 w-full max-w-sm rounded-sm bg-surface-sunken">
        <span className="block h-2 rounded-sm bg-crimson" style={{ width: `${pct}%` }} />
      </span>
      {full && <p className="text-sm font-semibold text-warning">{d.events.full}</p>}
      {event.waitlist > 0 && <p className="text-sm text-muted">{d.events.waitlist(event.waitlist)}</p>}
    </div>
  );
}
