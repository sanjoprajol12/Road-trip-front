import { d } from '../../../../i18n/demo.en';
import { getDestination } from '../../../adapters/catalogue';
import { TextLink } from '../../../components/TextLink';
import { useTrip } from '../useTrip';

export function AlternativesTab() {
  const { trip } = useTrip();
  return (
    <div className="flex flex-col gap-4">
      <p className="text-muted">{d.rides.alternativesIntro}</p>
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {trip.alternatives.map((a) => {
          const dest = getDestination(a.slug);
          return (
            <li key={a.slug} className="flex flex-col gap-1 py-3">
              {dest && <TextLink to={`/demo/destinations/${dest.slug}`}>{dest.name}</TextLink>}
              <p>
                <span className="text-muted">{d.rides.alternativeReason}:</span> {a.reason}
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
