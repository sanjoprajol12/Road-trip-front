import { ArrowDown, ArrowUp, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../../../components/Button';
import { d } from '../../../../i18n/demo.en';
import { Tabs } from '../../../components/Tabs';
import { WaypointForm } from '../forms/WaypointForm';
import { useTrip } from '../useTrip';

const iconButton =
  'inline-flex h-11 w-11 items-center justify-center rounded-sm border border-line-strong hover:bg-surface-subtle disabled:opacity-40';

export function ItineraryTab() {
  const { trip, dispatch } = useTrip();
  const [dayId, setDayId] = useState(trip.days[0]?.id ?? '');
  const index = Math.max(
    0,
    trip.days.findIndex((x) => x.id === dayId),
  );
  const day = trip.days[index]!;
  const label = d.rides.day(index + 1);
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => dispatch({ type: 'addDay' })}>
          {d.rides.addDay}
        </Button>
      </div>
      <Tabs
        label={d.rides.tabs.itinerary}
        tabs={trip.days.map((x, i) => ({ key: x.id, label: d.rides.day(i + 1) }))}
        selected={day.id}
        onSelect={setDayId}
      >
        <h3 className="text-lg font-semibold">
          {label}: {d.rides.stops}
        </h3>
        {day.stops.length === 0 ? (
          <p className="mt-2 text-muted">{d.rides.noStops}</p>
        ) : (
          <ol className="mt-3 flex flex-col divide-y divide-line border-y border-line">
            {day.stops.map((s, i) => (
              <li key={s.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
                <span>
                  <span className="font-semibold">{s.name}</span>{' '}
                  <span className="text-sm text-muted">· {d.rides.stopKinds[s.kind]}</span>
                </span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={d.rides.moveUp(s.name)}
                    disabled={i === 0}
                    onClick={() => dispatch({ type: 'moveStop', dayId: day.id, stopId: s.id, by: -1 })}
                  >
                    <ArrowUp aria-hidden="true" size={20} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={d.rides.moveDown(s.name)}
                    disabled={i === day.stops.length - 1}
                    onClick={() => dispatch({ type: 'moveStop', dayId: day.id, stopId: s.id, by: 1 })}
                  >
                    <ArrowDown aria-hidden="true" size={20} strokeWidth={1.75} />
                  </button>
                  <button
                    type="button"
                    className={iconButton}
                    aria-label={d.rides.remove(s.name)}
                    onClick={() => dispatch({ type: 'removeStop', dayId: day.id, stopId: s.id })}
                  >
                    <Trash2 aria-hidden="true" size={20} strokeWidth={1.75} />
                  </button>
                </span>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-6">
          <WaypointForm
            dayLabel={label}
            onAdd={(name, kind) => dispatch({ type: 'addStop', dayId: day.id, name, kind })}
          />
        </div>
      </Tabs>
    </div>
  );
}
