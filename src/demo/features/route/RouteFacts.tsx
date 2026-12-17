import { d } from '../../../i18n/demo.en';
import { routeDistanceKm } from '../../adapters/catalogue';
import { RouteLine } from '../../components/RouteLine';
import { Estimate } from '../../components/Value';
import type { RideRoute } from '../../fixtures/types';
import { formatHours, formatKm } from '../../utils/format';

/** Static attributes of the road, separate from dated observations (MRN-07). */
export function RouteFacts({ route }: { route: RideRoute }) {
  const checkpoints = [route.segments[0]?.from ?? '', ...route.segments.map((s) => s.to)];
  return (
    <section aria-labelledby="facts-title" className="grid gap-8 md:grid-cols-[1fr_16rem]">
      <div>
        <h2 id="facts-title" className="text-xl font-semibold">
          {d.route.static}
        </h2>
        <p className="text-sm text-muted">{d.route.staticNote}</p>
        <dl className="mt-4 grid grid-cols-[10rem_1fr] gap-y-2">
          <dt className="text-muted">{d.route.distance}</dt>
          <dd>
            <Estimate value={routeDistanceKm(route.slug)} format={formatKm} />
          </dd>
          <dt className="text-muted">{d.route.riding}</dt>
          <dd>
            <Estimate value={route.ridingHours} format={formatHours} />
          </dd>
          <dt className="text-muted">{d.route.difficulty}</dt>
          <dd>{route.difficulty ? d.difficulty[route.difficulty] : d.difficultyUnknown}</dd>
          <dt className="text-muted">{d.route.seasons}</dt>
          <dd>{route.seasons.map((s) => d.seasons[s]).join(', ')}</dd>
        </dl>
      </div>
      <RouteLine
        label={d.route.diagram}
        items={checkpoints.map((c, i) => ({ key: `${c}-${i}`, title: c }))}
      />
    </section>
  );
}
