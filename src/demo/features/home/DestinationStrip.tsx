import { d } from '../../../i18n/demo.en';
import { listDestinations } from '../../adapters/catalogue';
import { TextLink } from '../../components/TextLink';
import { DestinationCard } from '../explore/DestinationCard';

export function DestinationStrip() {
  const items = listDestinations().slice(0, 3);
  return (
    <section aria-labelledby="strip-title">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="strip-title" className="text-2xl font-semibold">
          {d.home.destinationsTitle}
        </h2>
        <TextLink to="/demo/explore">{d.home.destinationsAll}</TextLink>
      </div>
      <ul className="mt-6 grid gap-6 md:grid-cols-3">
        {items.map((dest) => (
          <li key={dest.slug}>
            <DestinationCard destination={dest} start="kathmandu" />
          </li>
        ))}
      </ul>
    </section>
  );
}
