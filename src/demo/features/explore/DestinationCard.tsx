import { Link } from 'react-router';
import { d } from '../../../i18n/demo.en';
import type { Destination, StartPoint } from '../../fixtures/types';
import { formatNpr } from '../../utils/format';
import { Estimate } from '../../components/Value';
import { PhotoPlate } from '../../components/PhotoPlate';

export function DestinationCard({
  destination: dest,
  start,
}: {
  destination: Destination;
  start: StartPoint;
}) {
  const days = dest.access[start].days;
  return (
    <article className="flex h-full flex-col gap-3">
      <PhotoPlate name={dest.name} compact />
      <h3 className="text-lg font-semibold">
        <Link to={`/demo/destinations/${dest.slug}`} className="hover:underline hover:underline-offset-4">
          {dest.name}
        </Link>
      </h3>
      <p className="text-sm text-muted">
        {dest.district}, {dest.province}
      </p>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted">{d.explore.difficulty}</dt>
        <dd>
          {dest.difficulty ? (
            d.difficulty[dest.difficulty]
          ) : (
            <span className="text-muted">{d.difficultyUnknown}</span>
          )}
        </dd>
        <dt className="text-muted">{d.destination.travel(d.starts[start])}</dt>
        <dd>{days === null ? <span className="text-muted">{d.unknown}</span> : d.explore.days(days)}</dd>
        <dt className="text-muted">{d.destination.cost}</dt>
        <dd>
          <Estimate value={dest.costEstimateNpr} format={formatNpr} />
        </dd>
      </dl>
    </article>
  );
}
