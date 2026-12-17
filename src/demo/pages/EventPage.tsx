import { useParams } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { d } from '../../i18n/demo.en';
import { getEvent } from '../adapters/catalogue';
import { TextLink } from '../components/TextLink';
import { EventDetail } from '../features/events/EventDetail';

export function Component() {
  const event = getEvent(useParams().id ?? '');
  if (!event)
    return (
      <StatusPanel kind="notice" title={d.events.notFound}>
        <TextLink to="/demo/events">{d.events.title}</TextLink>
      </StatusPanel>
    );
  return <EventDetail key={event.id} event={event} />;
}
