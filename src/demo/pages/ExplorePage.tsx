import { d } from '../../i18n/demo.en';
import { listDestinations } from '../adapters/catalogue';
import { PageIntro } from '../components/PageIntro';
import { TextLink } from '../components/TextLink';
import { ExploreFilters } from '../features/explore/ExploreFilters';
import { ExploreResults } from '../features/explore/ExploreResults';
import { applyFilters } from '../features/explore/filters';
import { useExploreFilters } from '../features/explore/useExploreFilters';
import { useTrip } from '../features/trips/useTrip';

export function Component() {
  const { filters, view, update, setView, clear, active } = useExploreFilters();
  const { trip } = useTrip();
  const items = applyFilters(listDestinations(), filters);
  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={d.explore.title} intro={d.explore.intro}>
        {trip.compare.length >= 2 && (
          <p>
            <TextLink to="/demo/compare">
              {d.nav.compare} ({trip.compare.length})
            </TextLink>
          </p>
        )}
      </PageIntro>
      <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
        <ExploreFilters filters={filters} update={update} clear={clear} active={active} />
        <ExploreResults items={items} start={filters.start} view={view} setView={setView} />
      </div>
    </div>
  );
}
