import { useSearchParams } from 'react-router';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { roads as r } from '../../i18n/roads';
import { travel as s } from '../../i18n/travel';

type Schema = components['schemas'];
type Trip = Schema['Trip'];
type Stop = Trip['plan']['stops'][number];
const field = 'block w-full min-h-11 rounded-sm border border-ink p-2';

export function RoutePicker({
  date,
  stops,
  add,
}: {
  date: string;
  stops: Stop[];
  add: (stop: Stop) => void;
}) {
  const [offset, page] = useState(0);
  const [params] = useSearchParams();
  const initial = params.get('route') ?? '';
  const [slug, select] = useState(/^[a-z0-9-]{1,100}$/.test(initial) ? initial : '');
  const [part, choose] = useState('');
  const list = useQuery({
    queryKey: ['trip-routes', offset],
    queryFn: ({ signal }) =>
      apiGet<{ data: Schema['RoadSummary'][] }>('/routes?offset=' + offset, signal).then((x) => x.data),
  });
  const q = useQuery({
    queryKey: ['route', slug],
    enabled: !!slug,
    queryFn: ({ signal }) =>
      apiGet<{ data: Schema['RoadDetail'] }>('/routes/' + encodeURIComponent(slug), signal).then(
        (x) => x.data,
      ),
  });
  const road = q.data;
  const leg = road?.segments.find((x) => x.id === part);
  const points = Array.from(
    new Map(road?.segments.flatMap((x) => [x.from, x.to]).map((x) => [x.id, x])).values(),
  );
  const point = points.find((x) => x.id === part);
  const reference = point?.id ?? leg?.id ?? road?.id;
  const used = stops.some((x) => x.reference === reference);
  function reset(value: string) {
    select(value);
    choose('');
  }
  return (
    <div className="grid min-w-0 gap-3 rounded-md border border-line p-3">
      {list.isPending && <p>{r.loading}</p>}
      {list.isError && <StatusPanel kind="error" error={list.error} onRetry={() => void list.refetch()} />}
      {list.data?.length === 0 && <p>{r.empty}</p>}
      <label>
        {s.chooseRoute}
        <select className={field} value={slug} onChange={(e) => reset(e.target.value)}>
          <option value="">{s.chooseRoute}</option>
          {road && !list.data?.some((x) => x.slug === slug) && <option value={slug}>{road.name}</option>}
          {list.data?.map((x) => (
            <option key={x.id} value={x.slug}>
              {x.name} · {x.km} km
            </option>
          ))}
        </select>
      </label>
      <div>
        {offset > 0 && (
          <Button
            variant="quiet"
            onClick={() => {
              page(offset - 20);
              reset('');
            }}
          >
            {r.previous}
          </Button>
        )}
        {list.data?.length === 20 && (
          <Button
            variant="quiet"
            onClick={() => {
              page(offset + 20);
              reset('');
            }}
          >
            {r.next}
          </Button>
        )}
      </div>
      {q.isLoading && <p>{r.loading}</p>}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {road && reference && (
        <>
          <label>
            {r.segment}
            <select className={field} value={part} onChange={(e) => choose(e.target.value)}>
              <option value="">
                {s.whole} · {road.km} km
              </option>
              {road.segments.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.from.name} → {l.to.name} · {l.km} km
                </option>
              ))}
              <optgroup label={r.checkpoints}>
                {points.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
          <Button
            variant="secondary"
            disabled={used || (!!part && !leg && !point) || q.isFetching || q.isError || stops.length >= 120}
            onClick={() => {
              add({
                date,
                overnight: false,
                name: point?.name ?? (leg ? leg.from.name + ' → ' + leg.to.name : road.name).slice(0, 120),
                kind: point ? 'destination' : leg ? 'segment' : 'route',
                reference,
                route: { id: road.id, version: road.version },
              });
            }}
          >
            {used ? s.already : s.attach}
          </Button>
        </>
      )}
    </div>
  );
}

export function RouteStop({ stop, trip }: { stop: Stop; trip: Trip }) {
  const saved = trip.plan.stops.some(
    (x) => x.reference === stop.reference && x.route?.version === stop.route?.version,
  );
  const info = trip.routes.find((x) => x.reference === stop.reference);
  if (!saved) return <p>{s.pendingRoute}</p>;
  if (!info)
    return (
      <p role="alert" className="text-crimson-deep">
        {s.changedRoute}
      </p>
    );
  return (
    <div className="w-full wrap-anywhere">
      <Link className="underline" to={'/routes/' + info.slug}>
        {info.name}
      </Link>
      {info.legs.length > 0 && stop.route && (
        <Link
          className="block py-2 font-semibold underline"
          to={'/routes/' + info.slug}
          state={{ ride: { version: stop.route.version, segments: info.legs.map((l) => l.segment) } }}
        >
          {r.writeRide}
        </Link>
      )}
      {info.checkpoint && (
        <p>
          {r.checkpoints} · {info.checkpoint}
        </p>
      )}
      {info.legs.map((l, i) => (
        <p key={i}>
          {l.from} → {l.to} · {l.km} km · {r.estimate} · {l.minutes === null ? r.unknown : l.minutes + ' min'}{' '}
          · {l.surface ?? r.unknown}
        </p>
      ))}
    </div>
  );
}
