import { d } from '../../i18n/demo.en';
import { listEvents } from '../adapters/catalogue';
import { PageIntro } from '../components/PageIntro';
import { TextLink } from '../components/TextLink';
import { EventCapacity } from '../features/events/EventCapacity';
import { OrganizerLabel } from '../features/events/OrganizerLabel';
import { formatDate } from '../utils/format';

export function Component() {
  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={d.events.title} intro={d.events.intro} />
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {listEvents().map((e) => (
          <li key={e.id} className="grid gap-4 py-5 md:grid-cols-[9rem_1fr_16rem]">
            <p className="font-display text-xl font-bold uppercase">
              <time dateTime={e.date}>{formatDate(e.date)}</time>
            </p>
            <div className="flex flex-col gap-1">
              <p className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
                {d.events.kinds[e.kind]}
              </p>
              <h2 className="text-lg font-semibold">
                <TextLink to={`/demo/events/${e.id}`}>{e.title}</TextLink>
              </h2>
              <OrganizerLabel organizer={e.organizer} />
            </div>
            <EventCapacity event={e} />
          </li>
        ))}
      </ul>
    </div>
  );
}
