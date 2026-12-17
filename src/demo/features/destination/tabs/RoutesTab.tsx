import { StatusPanel } from '../../../../components/StatusPanel';
import { d } from '../../../../i18n/demo.en';
import { routeDistanceKm, routesTo } from '../../../adapters/catalogue';
import { TextLink } from '../../../components/TextLink';
import { Estimate } from '../../../components/Value';
import { formatHours, formatKm } from '../../../utils/format';

export function RoutesTab({ slug }: { slug: string }) {
  const routes = routesTo(slug);
  if (!routes.length)
    return (
      <StatusPanel kind="notice" title={d.destination.noRoutes}>
        {d.destination.noRoutesBody}
      </StatusPanel>
    );
  return (
    <ul className="flex flex-col divide-y divide-line border-y border-line">
      {routes.map((r) => (
        <li key={r.slug} className="flex flex-col gap-1 py-4">
          <TextLink to={`/demo/routes/${r.slug}`}>{r.name}</TextLink>
          <p className="text-muted">{r.summary}</p>
          <p className="text-sm">
            <Estimate value={routeDistanceKm(r.slug)} format={formatKm} /> ·{' '}
            <Estimate value={r.ridingHours} format={formatHours} /> ·{' '}
            {r.difficulty ? d.difficulty[r.difficulty] : d.difficultyUnknown}
          </p>
        </li>
      ))}
    </ul>
  );
}
