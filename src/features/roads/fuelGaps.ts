import type { components } from '../../lib/api/schema';
type Road = components['schemas']['RoadDetail'];
type Leg = { id: string; km: number; from: { id: string; name: string }; to: { id: string; name: string } };
type Point = Pick<Road['services'][number], 'kind' | 'destinationId' | 'confirmed'>;

// Checkpoint distances only. Never bridge an omitted segment or assume a pump is on the road.
export function fuelGaps(legs: Leg[], services: Point[], selected?: Set<string>, now = Date.now()) {
  const fresh = new Set(
    services
      .filter((p) => {
        const age = now - Date.parse(p.confirmed);
        return p.kind === 'fuel' && age >= 0 && age <= 365 * 86400000;
      })
      .map((p) => p.destinationId),
  );
  const gaps: { from: string; to: string; km: number; listed: boolean }[] = [];
  let first: Leg | undefined;
  let distance = 0;
  legs.forEach((leg, i) => {
    if (selected && !selected.has(leg.id)) return;
    first ??= leg;
    distance += leg.km;
    const next = legs[i + 1];
    const listed = fresh.has(leg.to.id);
    if (listed || !next || next.from.id !== leg.to.id || (selected && !selected.has(next.id))) {
      gaps.push({ from: first.from.name, to: leg.to.name, km: Number(distance.toFixed(2)), listed });
      first = undefined;
      distance = 0;
    }
  });
  return gaps;
}
