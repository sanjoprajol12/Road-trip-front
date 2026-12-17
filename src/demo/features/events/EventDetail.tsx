import { useState } from 'react';
import { Button } from '../../../components/Button';
import { d } from '../../../i18n/demo.en';
import { getDestination } from '../../adapters/catalogue';
import { PageIntro } from '../../components/PageIntro';
import { TextLink } from '../../components/TextLink';
import type { RideEvent } from '../../fixtures/types';
import { formatDate } from '../../utils/format';
import { EventCapacity } from './EventCapacity';
import { OrganizerLabel } from './OrganizerLabel';

export function EventDetail({ event }: { event: RideEvent }) {
  const [joined, setJoined] = useState(false);
  const dest = event.destinationSlug ? getDestination(event.destinationSlug) : undefined;
  const full = event.joined >= event.capacity;
  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={event.title} intro={event.summary} />
      <dl className="grid max-w-2xl grid-cols-[10rem_1fr] gap-y-3">
        <dt className="text-muted">{d.events.details}</dt>
        <dd>{d.events.kinds[event.kind]}</dd>
        <dt className="text-muted">{d.events.when}</dt>
        <dd>
          <time dateTime={event.date}>{formatDate(event.date)}</time>
        </dd>
        <dt className="text-muted">{d.events.start}</dt>
        <dd>{event.start}</dd>
        {dest && (
          <>
            <dt className="text-muted">{d.nav.explore}</dt>
            <dd>
              <TextLink to={`/demo/destinations/${dest.slug}`}>{dest.name}</TextLink>
            </dd>
          </>
        )}
        <dt className="text-muted">{d.events.organizer}</dt>
        <dd>
          <OrganizerLabel organizer={event.organizer} />
        </dd>
      </dl>
      <EventCapacity event={event} />
      <div className="flex flex-col gap-2">
        <Button className="self-start" onClick={() => setJoined(true)} disabled={joined}>
          {full ? d.events.joinFull : d.events.join[event.joinMode]}
        </Button>
        <p role="status" className="text-sm font-semibold">
          {joined ? d.events.joined : ''}
        </p>
      </div>
    </div>
  );
}
