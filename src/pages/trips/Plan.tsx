import { Fuel } from './Fuel';
import { expenses, type Category } from './expenses';
import { RoutePicker, RouteStop } from './RouteStop';
import { RidePack } from './RidePack';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { useTravelActions } from '../../features/travel/actions';
import { useSaved } from '../../features/travel/useSaved';
import type { components } from '../../lib/api/schema';
import { travel as s } from '../../i18n/travel';
import { roads as r } from '../../i18n/roads';
type Trip = components['schemas']['Trip'];
type PlanData = Trip['plan'];
const field = 'mt-1 block min-h-11 min-w-0 w-full rounded-sm border border-ink p-2';
const row = 'flex flex-wrap items-end gap-3 rounded-sm border border-line p-3';
function snapshot(t: Trip) {
  const data = {
    format: 1,
    downloaded: new Date().toISOString(),
    name: t.name,
    start: t.start,
    end: t.end,
    plan: t.plan,
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ride-' + t.start + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export function Plan({ trip, created }: { trip?: Trip; created?: (id: string) => void }) {
  const { send, busy, error } = useTravelActions();
  const saved = useSaved();
  const [version, revision] = useState(trip?.version);
  const [done, notify] = useState(false);
  const [start, begin] = useState(trip?.start ?? ''),
    [end, finish] = useState(trip?.end ?? '');
  const [plan, set] = useState<PlanData>(
    trip?.plan ?? { motorcycle: '', budget: 0, stops: [], costs: [], checklist: [], notes: '' },
  );
  const view = trip?.role === 'viewer';
  const totals = expenses(plan);
  function change<K extends keyof PlanData>(key: K, value: PlanData[K]) {
    set({ ...plan, [key]: value });
    notify(false);
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const name = new FormData(e.currentTarget).get('name');
    const data = {
      name,
      start,
      end,
      plan: { ...plan, stops: [...plan.stops].sort((a, b) => a.date.localeCompare(b.date)) },
      version,
    };
    void send(trip ? 'PATCH' : 'POST', '/me/trips' + (trip ? '/' + trip.id : ''), data, (id) => {
      if (created) created(id);
      else {
        set(data.plan);
        revision((version ?? 0) + 1);
        notify(true);
      }
    });
  }
  return (
    <section className="max-w-3xl">
      <h2 className="font-display text-3xl font-semibold">{trip?.name ?? s.newTrip}</h2>
      <p className="mt-1 text-muted">{trip ? s.shared : s.private}</p>
      <form onSubmit={submit} onChange={() => notify(false)}>
        <fieldset disabled={view || busy} className="mt-4 grid min-w-0 gap-4">
          <label>
            {r.name}
            <input name="name" required className={field} defaultValue={trip?.name} maxLength={120} />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label>
              {s.start}
              <input
                type="date"
                value={start}
                className={field}
                required
                onChange={(e) => begin(e.target.value)}
              />
            </label>
            <label>
              {s.end}
              <input
                type="date"
                value={end}
                min={start}
                className={field}
                required
                onChange={(e) => finish(e.target.value)}
              />
            </label>
          </div>
          {trip && (
            <>
              <label>
                {s.bike}
                <input
                  className={field}
                  maxLength={120}
                  value={plan.motorcycle}
                  onChange={(e) => change('motorcycle', e.target.value)}
                />
              </label>
              <h3 className="text-xl font-semibold">{s.itinerary}</h3>
              <p>{s.dates}</p>
              {!view && (
                <RoutePicker
                  date={start}
                  stops={plan.stops}
                  add={(stop) => change('stops', [...plan.stops, stop])}
                />
              )}
              {plan.stops.map((stop, i) => {
                const edit = (v: Partial<typeof stop>) =>
                  change(
                    'stops',
                    plan.stops.map((x, j) => (j === i ? { ...x, ...v } : x)),
                  );
                return (
                  <div className={row} key={i}>
                    {(stop.kind === 'route' || stop.kind === 'segment' || stop.kind === 'destination') && (
                      <RouteStop trip={trip} stop={stop} />
                    )}
                    <label className="min-w-0 grow">
                      {s.stop} {i + 1}
                      <input
                        className={field}
                        required
                        maxLength={120}
                        value={stop.name}
                        onChange={(e) => edit({ name: e.target.value })}
                      />
                    </label>
                    <label>
                      {s.start}
                      <input
                        className={field}
                        type="date"
                        required
                        min={start}
                        max={end}
                        value={stop.date}
                        onChange={(e) => edit({ date: e.target.value })}
                      />
                    </label>
                    <label className="flex min-h-11 items-center gap-2">
                      <input
                        type="checkbox"
                        checked={stop.overnight}
                        onChange={(e) => edit({ overnight: e.target.checked })}
                      />
                      {s.overnight}
                    </label>
                    {!view && (
                      <Button
                        variant="quiet"
                        onClick={() =>
                          change(
                            'stops',
                            plan.stops.filter((_, j) => i !== j),
                          )
                        }
                      >
                        {s.remove}
                      </Button>
                    )}
                  </div>
                );
              })}
              {!view && (
                <>
                  <Button
                    variant="secondary"
                    disabled={plan.stops.length >= 120}
                    onClick={() =>
                      change('stops', [
                        ...plan.stops,
                        { name: '', date: start, kind: 'free', reference: null, overnight: false },
                      ])
                    }
                  >
                    {s.add} · {s.stop}
                  </Button>
                  {!!saved.data?.length && (
                    <label>
                      {s.savedItems}
                      <select
                        className={field}
                        value=""
                        onChange={(e) => {
                          const v = saved.data.find((i) => i.id === e.target.value);
                          if (v)
                            change('stops', [
                              ...plan.stops,
                              { name: v.name, date: start, kind: v.kind, reference: v.id, overnight: false },
                            ]);
                        }}
                      >
                        <option value="">—</option>
                        {saved.data.map((v) => (
                          <option
                            key={v.id}
                            disabled={plan.stops.some((p) => p.reference === v.id)}
                            value={v.id}
                          >
                            {v.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </>
              )}
              <h3 className="text-xl font-semibold">{s.costs}</h3>
              <Fuel trip={trip} plan={plan} set={(v) => change('fuel', v)} />
              <label>
                {s.budget}
                <input
                  type="number"
                  min="0"
                  step=".01"
                  max="100000000"
                  className={field}
                  value={plan.budget}
                  onChange={(e) => change('budget', Number(e.target.value))}
                />
              </label>
              {plan.costs.map((c, i) => (
                <div className={row} key={i}>
                  <label>
                    {s.category} {i + 1}
                    <select
                      className={field}
                      value={c.category ?? 'other'}
                      onChange={(e) =>
                        change(
                          'costs',
                          plan.costs.map((x, j) =>
                            i === j ? { ...x, category: e.target.value as Category } : x,
                          ),
                        )
                      }
                    >
                      {Object.entries(s.expenseCategories).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>
                  {(['name', 'planned', 'spent'] as const).map((k) => (
                    <label className="min-w-0 flex-1 basis-32" key={k}>
                      {k === 'name' ? r.name : s[k]}
                      <input
                        required
                        className={field}
                        type={k === 'name' ? 'text' : 'number'}
                        maxLength={120}
                        min="0"
                        max="100000000"
                        step=".01"
                        value={c[k]}
                        onChange={(e) =>
                          change(
                            'costs',
                            plan.costs.map((x, j) =>
                              i === j
                                ? { ...x, [k]: k === 'name' ? e.target.value : Number(e.target.value) }
                                : x,
                            ),
                          )
                        }
                      />
                    </label>
                  ))}
                  {!view && (
                    <Button
                      variant="quiet"
                      onClick={() =>
                        change(
                          'costs',
                          plan.costs.filter((_, j) => j !== i),
                        )
                      }
                    >
                      {s.remove}
                    </Button>
                  )}
                </div>
              ))}
              {totals.groups.map((g) => (
                <p key={g.label}>
                  {g.label} · {s.planned} {g.planned} · {s.spent} {g.spent}
                </p>
              ))}
              <p className="font-semibold">
                {s.planned} {totals.planned} · {s.spent} {totals.spent}
                <br />
                {s.balance} {totals.balance}
                <br />
                {s.actualBalance} {totals.remaining}
              </p>
              {!view && (
                <Button
                  variant="secondary"
                  disabled={plan.costs.length >= 100}
                  onClick={() => change('costs', [...plan.costs, { name: '', planned: 0, spent: 0 }])}
                >
                  {s.add} · {s.costs}
                </Button>
              )}
              <h3 className="text-xl font-semibold">{s.checklist}</h3>
              {plan.checklist.map((c, i) => (
                <div className={row} key={i}>
                  <label className="min-w-0 grow">
                    {s.checklist} {i + 1}
                    <input
                      className={field}
                      maxLength={120}
                      required
                      value={c.name}
                      onChange={(e) =>
                        change(
                          'checklist',
                          plan.checklist.map((v, j) => (i === j ? { ...v, name: e.target.value } : v)),
                        )
                      }
                    />
                  </label>
                  <label className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={c.done}
                      onChange={(e) =>
                        change(
                          'checklist',
                          plan.checklist.map((v, j) => (i === j ? { ...v, done: e.target.checked } : v)),
                        )
                      }
                    />
                    {s.checked}
                  </label>
                  {!view && (
                    <Button
                      variant="quiet"
                      onClick={() =>
                        change(
                          'checklist',
                          plan.checklist.filter((_, j) => j !== i),
                        )
                      }
                    >
                      {s.remove}
                    </Button>
                  )}
                </div>
              ))}
              {!view && (
                <Button
                  variant="secondary"
                  disabled={plan.checklist.length >= 120}
                  onClick={() => change('checklist', [...plan.checklist, { name: '', done: false }])}
                >
                  {s.add} · {s.checklist}
                </Button>
              )}
              <label>
                {s.notes}
                <textarea
                  maxLength={3000}
                  className={field}
                  value={plan.notes}
                  onChange={(e) => change('notes', e.target.value)}
                />
              </label>
            </>
          )}
          {error !== undefined && <StatusPanel kind="error" error={error} />}
          <p role="status">{done ? s.saved : ''}</p>
          {!view && (
            <Button type="submit" busy={busy}>
              {trip ? s.save : s.newTrip}
            </Button>
          )}
        </fieldset>
      </form>
      {trip && (
        <div className="mt-6">
          <Button variant="secondary" onClick={() => snapshot(trip)}>
            {s.pack}
          </Button>
          <p className="mt-2 text-sm text-muted">{s.offline}</p>
          <RidePack id={trip.id} />
        </div>
      )}
    </section>
  );
}
