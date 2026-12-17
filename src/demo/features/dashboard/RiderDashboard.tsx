import { CalendarDays } from 'lucide-react';
import { d } from '../../../i18n/demo.en';
import { getDestination, listDestinations, listRoutes } from '../../adapters/catalogue';
import { PrimaryLink, TextLink } from '../../components/TextLink';
import { REPORTS } from '../../fixtures/reports';
import { recommend } from '../../recommendations/engine';
import { DEFAULT_PREFERENCES } from '../recommend/preferences-schema';
import { useTrip } from '../trips/useTrip';

// Rider workspace (MRN-23): next trip, recommendations, saved places, history. Private by default.
export function RiderDashboard() {
  const { trip } = useTrip();
  const top = recommend(DEFAULT_PREFERENCES, {
    destinations: listDestinations(),
    routes: listRoutes(),
    reports: REPORTS,
  }).recommendations.slice(0, 2);
  const saved = trip.destinations.map(getDestination).filter((x) => x !== undefined);
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <section aria-labelledby="next-title" className="flex flex-col gap-3 rounded-md bg-surface-subtle p-6">
        <h2 id="next-title" className="flex items-center gap-2 text-xl font-semibold">
          <CalendarDays aria-hidden="true" size={20} strokeWidth={1.75} />
          {d.rides.next}
        </h2>
        <p className="font-semibold">{trip.title}</p>
        <p className="text-muted">{d.rides.dayCount(trip.days.length)}</p>
        <div>
          <PrimaryLink to="/demo/rides/sample">{d.rides.open}</PrimaryLink>
        </div>
      </section>
      <section aria-labelledby="rec-title">
        <h2 id="rec-title" className="text-xl font-semibold">
          {d.rides.recommended}
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {top.map((r) => (
            <li key={r.destination.slug}>
              <TextLink to={`/demo/destinations/${r.destination.slug}`}>{r.destination.name}</TextLink>
              <span className="text-muted"> · {d.recommend.confidence[r.confidence]}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3">
          <TextLink to="/demo/find-a-ride">{d.nav.recommend}</TextLink>
        </p>
      </section>
      <section aria-labelledby="saved-title">
        <h2 id="saved-title" className="text-xl font-semibold">
          {d.rides.saved}
        </h2>
        <ul className="mt-3 flex flex-col gap-2">
          {saved.map((x) => (
            <li key={x.slug}>
              <TextLink to={`/demo/destinations/${x.slug}`}>{x.name}</TextLink>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="history-title">
        <h2 id="history-title" className="text-xl font-semibold">
          {d.rides.history}
        </h2>
        <p className="mt-3 text-muted">{d.rides.historyEmpty}</p>
      </section>
    </div>
  );
}
