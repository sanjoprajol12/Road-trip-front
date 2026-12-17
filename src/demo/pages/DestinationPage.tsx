import { useParams } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { d } from '../../i18n/demo.en';
import { getDestination } from '../adapters/catalogue';
import { TextLink } from '../components/TextLink';
import { DestinationDetail } from '../features/destination/DestinationDetail';

export function Component() {
  const destination = getDestination(useParams().slug ?? '');
  if (!destination)
    return (
      <StatusPanel kind="notice" title={d.destination.notFound}>
        <p>{d.destination.notFoundBody}</p>
        <TextLink to="/demo/explore">{d.destination.back}</TextLink>
      </StatusPanel>
    );
  return <DestinationDetail key={destination.slug} destination={destination} />;
}
