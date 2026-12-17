import { StatusPanel } from '../../components/StatusPanel';
import { d } from '../../i18n/demo.en';
import { getDestination, listDestinations } from '../adapters/catalogue';
import { CheckboxGroup } from '../components/CheckboxGroup';
import { PageIntro } from '../components/PageIntro';
import { CompareTable } from '../features/compare/CompareTable';
import { COMPARE_LIMIT } from '../features/trips/trip-state';
import { useTrip } from '../features/trips/useTrip';

export function Component() {
  const { trip, dispatch } = useTrip();
  const items = trip.compare.map(getDestination).filter((x) => x !== undefined);
  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={d.compare.title} intro={d.compare.intro} />
      <CheckboxGroup
        legend={d.compare.pick}
        options={listDestinations().map((x) => ({ value: x.slug, label: x.name }))}
        selected={trip.compare}
        onToggle={(slug) => dispatch({ type: 'toggleCompare', slug })}
      />
      <p aria-live="polite" className="text-sm text-muted">
        {trip.compare.length >= COMPARE_LIMIT ? d.compare.limit : ''}
      </p>
      {items.length < 2 ? (
        <StatusPanel kind="notice" title={d.compare.empty}>
          {d.compare.intro}
        </StatusPanel>
      ) : (
        <CompareTable items={items} />
      )}
    </div>
  );
}
