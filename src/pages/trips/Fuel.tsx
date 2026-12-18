import { estimate, ranges } from './fuelEstimate';
import { Button } from '../../components/Button';
import type { components } from '../../lib/api/schema';
import { travel as s } from '../../i18n/travel';
type Trip = components['schemas']['Trip'];
type Settings = Trip['plan']['fuel'];
export function Fuel({ trip, plan, set }: { trip: Trip; plan: Trip['plan']; set: (v: Settings) => void }) {
  const fuel = plan.fuel;
  const result = estimate(fuel);
  const links = plan.stops.filter((x) => x.kind === 'route' || x.kind === 'segment');
  const saved = links.map((stop) =>
    trip.routes.find(
      (r) =>
        r.reference === stop.reference &&
        trip.plan.stops.some(
          (x) => x.reference === stop.reference && x.route?.version === stop.route?.version,
        ),
    ),
  );
  const lengths = new Map(saved.flatMap((r) => r?.legs.map((l) => [l.segment, l.km] as const) ?? []));
  const km = Number([...lengths.values()].reduce((a, b) => a + b, 0).toFixed(2));
  const complete = links.length > 0 && saved.every(Boolean) && km > 0 && km <= 100000;
  return (
    <section className="grid gap-3 rounded-md border border-line p-4">
      <label className="flex min-h-11 items-center gap-2">
        <input
          type="checkbox"
          checked={!!fuel}
          onChange={(e) =>
            set(
              e.target.checked
                ? { km: complete ? km : NaN, efficiency: NaN, price: NaN, litres: NaN }
                : undefined,
            )
          }
        />
        {s.fuelTitle}
      </label>
      {fuel && (
        <>
          <p>{s.fuelHint}</p>
          {complete ? (
            <Button variant="secondary" onClick={() => set({ ...fuel, km })}>
              {s.copyKm} · {km} km
            </Button>
          ) : (
            links.length > 0 && <p>{s.pendingRoute}</p>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            {Object.keys(ranges).map((k) => {
              const key = k as keyof typeof ranges;
              const [min, max] = ranges[key];
              return (
                <label key={key}>
                  {s.fuelFields[key]}
                  <input
                    className="mt-1 block min-h-11 w-full rounded-sm border border-ink p-2"
                    required
                    type="number"
                    min={min}
                    max={max}
                    step="0.01"
                    value={Number.isFinite(fuel[key]) ? fuel[key] : ''}
                    onChange={(e) => set({ ...fuel, [key]: e.target.valueAsNumber })}
                  />
                </label>
              );
            })}
          </div>
          {result && (
            <div aria-live="polite">
              <p>
                {s.fuelResult} · {result.needed} L · NPR {result.cost}
              </p>
              <p>
                {s.range} · {result.range} km
              </p>
              {result.refuel && <strong>{s.refuel}</strong>}
            </div>
          )}
        </>
      )}
    </section>
  );
}
