import { List, Map as MapIcon } from 'lucide-react';
import { Button } from '../../../components/Button';
import { StatusPanel } from '../../../components/StatusPanel';
import { d } from '../../../i18n/demo.en';
import { SchematicMap } from '../../components/SchematicMap';
import type { Destination, StartPoint } from '../../fixtures/types';
import { useTrip } from '../trips/useTrip';
import { DestinationCard } from './DestinationCard';

export function ExploreResults({
  items,
  start,
  view,
  setView,
}: {
  items: Destination[];
  start: StartPoint;
  view: 'list' | 'map';
  setView: (v: 'list' | 'map') => void;
}) {
  const { trip, dispatch } = useTrip();
  return (
    <section aria-labelledby="results-title" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="results-title" aria-live="polite" className="text-xl font-semibold">
          {d.explore.results(items.length)}
        </h2>
        <div role="group" aria-label={d.explore.view} className="flex gap-2">
          <Button
            variant={view === 'list' ? 'primary' : 'secondary'}
            aria-pressed={view === 'list'}
            onClick={() => setView('list')}
          >
            <List aria-hidden="true" size={20} strokeWidth={1.75} />
            {d.explore.list}
          </Button>
          <Button
            variant={view === 'map' ? 'primary' : 'secondary'}
            aria-pressed={view === 'map'}
            onClick={() => setView('map')}
          >
            <MapIcon aria-hidden="true" size={20} strokeWidth={1.75} />
            {d.explore.map}
          </Button>
        </div>
      </div>
      {items.length === 0 ? (
        <StatusPanel kind="notice" title={d.explore.none}>
          {d.explore.noneBody}
        </StatusPanel>
      ) : view === 'map' ? (
        <SchematicMap destinations={items} />
      ) : (
        <ul className="grid gap-8 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((dest) => {
            const inCompare = trip.compare.includes(dest.slug);
            return (
              <li key={dest.slug} className="flex flex-col gap-3">
                <DestinationCard destination={dest} start={start} />
                <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-crimson"
                    checked={inCompare}
                    disabled={!inCompare && trip.compare.length >= 3}
                    onChange={() => dispatch({ type: 'toggleCompare', slug: dest.slug })}
                  />
                  {d.explore.compare}
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
