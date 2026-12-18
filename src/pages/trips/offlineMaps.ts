import { fuelGaps } from '../../features/roads/fuelGaps';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
type Schema = components['schemas'];
type Road = Schema['RoadDetail'];
type Point = Road['segments'][number]['from'];

export class RouteChanged extends Error {}

export async function offlineMaps(trip: Schema['Trip']) {
  const maps = [];
  const stops = trip.plan.stops.filter((s) => s.route);
  let count = 0;
  for (const id of new Set(stops.map((s) => s.route!.id))) {
    const selected = stops.filter((s) => s.route!.id === id);
    const info = trip.routes.find((r) => selected.some((s) => s.reference === r.reference));
    if (!info || selected.some((s) => !trip.routes.some((r) => r.reference === s.reference)))
      throw new RouteChanged();
    const { data: road } = await apiGet<{ data: Road }>('/routes/' + encodeURIComponent(info.slug));
    if (road.id !== id || selected.some((s) => s.route?.version !== road.version)) throw new RouteChanged();
    const refs = new Set(selected.map((s) => s.reference));
    const points = new Map<string, Point>();
    const tracks = [];
    for (const leg of road.segments) {
      const include = refs.has(road.id) || refs.has(leg.id);
      for (const p of [leg.from, leg.to]) if (include || refs.has(p.id)) points.set(p.id, p);
      if (!include) continue;
      count += leg.track.length;
      if (count > 250000) throw new RangeError('Track limit');
      tracks.push({ from: leg.from.name, to: leg.to.name, track: leg.track });
    }
    maps.push({
      name: road.name,
      version: road.version,
      tracks,
      gaps: fuelGaps(
        road.segments,
        road.services,
        refs.has(road.id) ? undefined : new Set([...refs].filter((v): v is string => v !== null)),
      ),
      points: [...points.values()],
      services: road.services.filter((s) => points.has(s.destinationId)),
    });
  }
  return maps;
}
