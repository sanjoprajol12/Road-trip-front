import { d } from '../../../../i18n/demo.en';
import { estimateFuel } from '../../../utils/fuel';
import { formatKm, formatNpr } from '../../../utils/format';
import type { TripBudget } from '../trip-state';
import { useTrip } from '../useTrip';

const INPUTS: { field: keyof TripBudget; label: string }[] = [
  { field: 'distanceKm', label: d.rides.distance },
  { field: 'kmPerLitre', label: d.rides.consumption },
  { field: 'pricePerLitreNpr', label: d.rides.fuelPrice },
  { field: 'tankLitres', label: d.rides.tank },
  { field: 'lodgingNpr', label: `${d.rides.lodging} (NPR)` },
  { field: 'foodNpr', label: `${d.rides.food} (NPR)` },
  { field: 'otherNpr', label: `${d.rides.other} (NPR)` },
];

export function BudgetTab() {
  const { trip, dispatch } = useTrip();
  const b = trip.budget;
  const fuel = estimateFuel(b);
  const others = b.lodgingNpr + b.foodNpr + b.otherNpr;
  return (
    <div className="grid gap-10 lg:grid-cols-2">
      <form
        onSubmit={(e) => e.preventDefault()}
        className="flex flex-col gap-4"
        aria-label={d.rides.tabs.budget}
      >
        <p className="text-muted">{d.rides.budgetIntro}</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {INPUTS.map(({ field, label }) => (
            <div key={field} className="flex flex-col gap-1">
              <label htmlFor={`budget-${field}`} className="font-semibold">
                {label}
              </label>
              <input
                id={`budget-${field}`}
                type="number"
                inputMode="decimal"
                min={0}
                value={Number.isFinite(b[field]) ? b[field] : ''}
                onChange={(e) =>
                  dispatch({
                    type: 'setBudget',
                    field,
                    value: e.target.value === '' ? Number.NaN : Number(e.target.value),
                  })
                }
                className="min-h-11 w-40 rounded-sm border border-line-strong bg-page px-3 text-base tabular-nums"
              />
            </div>
          ))}
        </div>
      </form>
      <section
        aria-labelledby="budget-result"
        aria-live="polite"
        className="flex flex-col gap-3 self-start rounded-md bg-surface-subtle p-6"
      >
        <h3 id="budget-result" className="text-lg font-semibold">
          {d.rides.total}
        </h3>
        {fuel ? (
          <dl className="grid grid-cols-[1fr_auto] gap-y-2 tabular-nums">
            <dt className="text-muted">{d.rides.fuelLitres}</dt>
            <dd>≈ {fuel.litres} L</dd>
            <dt className="text-muted">{d.rides.fuelCost}</dt>
            <dd>≈ {formatNpr(fuel.costNpr)}</dd>
            <dt className="text-muted">{d.rides.range}</dt>
            <dd>≈ {formatKm(fuel.rangeKm)}</dd>
            <dt className="text-muted">{d.rides.stopsNeeded}</dt>
            <dd>{fuel.stops}</dd>
            <dt className="text-muted">{d.rides.otherCosts}</dt>
            <dd>{Number.isFinite(others) ? formatNpr(others) : d.unknown}</dd>
            <dt className="border-t border-line pt-2 font-semibold">{d.rides.total}</dt>
            <dd className="border-t border-line pt-2 font-semibold">
              {Number.isFinite(others) ? `≈ ${formatNpr(fuel.costNpr + others)}` : d.unknown}
            </dd>
          </dl>
        ) : (
          <p className="text-warning">{d.rides.fuelInvalid}</p>
        )}
        <p className="text-sm text-muted">{d.rides.noSplit}</p>
      </section>
    </div>
  );
}
