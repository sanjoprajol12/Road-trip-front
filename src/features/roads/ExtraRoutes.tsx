import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { roads as s } from '../../i18n/roads';
import { StatusPanel } from '../../components/StatusPanel';
type Schema = components['schemas'];
type Legs = Schema['RoadDetail']['segments'];
type Journey = Schema['RoadReport']['journey'];

export function ExtraRoutes({
  primary,
  initial,
  disabled,
}: {
  primary: Legs;
  initial?: Journey;
  disabled: boolean;
}) {
  const [chosen, choose] = useState<Journey>(
    () => initial?.filter((x) => !primary.some((y) => x.id === y.id)) ?? [],
  );
  const [open, show] = useState(false);
  const [offset, page] = useState(0);
  const [slug, select] = useState('');
  const list = useQuery({
    queryKey: ['trip-routes', offset],
    enabled: open,
    queryFn: ({ signal }) =>
      apiGet<{ data: Schema['RoadSummary'][] }>('/routes?offset=' + offset, signal).then((r) => r.data),
  });
  const road = useQuery({
    queryKey: ['route', slug],
    enabled: open && !!slug,
    queryFn: ({ signal }) =>
      apiGet<{ data: Schema['RoadDetail'] }>('/routes/' + encodeURIComponent(slug), signal).then(
        (r) => r.data,
      ),
  });
  function move(n: number) {
    select('');
    page(n);
  }
  const btn = 'min-h-11 px-2 font-semibold text-crimson-deep underline';
  return (
    <fieldset disabled={disabled} className="min-w-0">
      {chosen.map((l) => (
        <div key={l.id} className="flex flex-wrap items-center justify-between gap-2">
          <input type="hidden" name="journey" value={l.id} />
          <span>
            {l.route} · {l.from} → {l.to}
          </span>
          <button type="button" className={btn} onClick={() => choose(chosen.filter((x) => x.id !== l.id))}>
            {s.remove}
          </button>
        </div>
      ))}
      <details onToggle={(e) => show(e.currentTarget.open)}>
        <summary className="cursor-pointer py-2 font-semibold">{s.extraRoute}</summary>
        <p className="text-sm">{s.extraHelp}</p>
        <label>
          {s.routeChoice}
          <select
            className="block min-h-11 w-full border p-2"
            value={slug}
            onChange={(e) => select(e.target.value)}
          >
            <option value="">—</option>
            {list.data?.map((x) => (
              <option key={x.slug} value={x.slug}>
                {x.name}
              </option>
            ))}
          </select>
        </label>
        {offset > 0 && (
          <button type="button" className={btn} onClick={() => move(offset - 20)}>
            {s.previous}
          </button>
        )}
        {list.data?.length === 20 && (
          <button type="button" className={btn} onClick={() => move(offset + 20)}>
            {s.next}
          </button>
        )}
        {list.isError && <StatusPanel kind="error" error={list.error} onRetry={() => void list.refetch()} />}
        {road.isError && <StatusPanel kind="error" error={road.error} onRetry={() => void road.refetch()} />}
        {(list.isLoading || road.isLoading) && <p role="status">{s.loading}</p>}
        {road.data?.segments.map((l) => {
          const already = primary.some((x) => x.id === l.id) || chosen.some((x) => x.id === l.id);
          return (
            <button
              key={l.id}
              type="button"
              className={btn + ' block text-left disabled:opacity-50'}
              disabled={already}
              onClick={() =>
                choose([...chosen, { id: l.id, from: l.from.name, to: l.to.name, route: road.data!.name }])
              }
            >
              {already ? s.included : s.include} · {l.from.name} → {l.to.name}
            </button>
          );
        })}
      </details>
    </fieldset>
  );
}
