import { BadgeCheck, CircleHelp } from 'lucide-react';
import { d } from '../../../i18n/demo.en';
import type { RideEvent } from '../../fixtures/types';

/** "Verified organiser" only when the organiser's claim was approved (S3, MRN-24). */
export function OrganizerLabel({ organizer }: { organizer: RideEvent['organizer'] }) {
  return (
    <span className="inline-flex flex-wrap items-center gap-x-2">
      {organizer.name}
      {organizer.verified ? (
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-success">
          <BadgeCheck aria-hidden="true" size={16} strokeWidth={1.75} />
          {d.events.verified}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 text-sm text-muted">
          <CircleHelp aria-hidden="true" size={16} strokeWidth={1.75} />
          {d.events.notVerified}
        </span>
      )}
    </span>
  );
}
