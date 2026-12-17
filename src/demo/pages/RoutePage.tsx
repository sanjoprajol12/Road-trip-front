import { useParams } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { d } from '../../i18n/demo.en';
import { getRoute, reportsFor } from '../adapters/catalogue';
import { PageIntro } from '../components/PageIntro';
import { TextLink } from '../components/TextLink';
import { ReportList } from '../features/route/ReportList';
import { RouteAlternatives } from '../features/route/RouteAlternatives';
import { RouteFacts } from '../features/route/RouteFacts';
import { SegmentTable } from '../features/route/SegmentTable';

export function Component() {
  const route = getRoute(useParams().slug ?? '');
  if (!route)
    return (
      <StatusPanel kind="notice" title={d.route.notFound}>
        <TextLink to="/demo/explore">{d.destination.back}</TextLink>
      </StatusPanel>
    );
  const reports = reportsFor(route.slug);
  const segmentName = (id: string) => {
    const s = route.segments.find((x) => x.id === id);
    return s ? `${s.from} → ${s.to}` : '';
  };
  return (
    <div className="flex flex-col gap-10">
      <PageIntro title={route.name} intro={route.summary}>
        <p className="flex flex-wrap gap-x-6 gap-y-2">
          <TextLink to={`/demo/along-my-route?route=${route.slug}`}>{d.route.servicesLink}</TextLink>
          <TextLink to={`/demo/report?route=${route.slug}`}>{d.route.reportLink}</TextLink>
        </p>
      </PageIntro>
      <RouteFacts route={route} />
      <section aria-labelledby="segments-title">
        <h2 id="segments-title" className="mb-4 text-xl font-semibold">
          {d.route.segments}
        </h2>
        <SegmentTable route={route} reports={reports} />
      </section>
      <section aria-labelledby="reports-title">
        <h2 id="reports-title" className="text-xl font-semibold">
          {d.route.dated}
        </h2>
        <p className="mb-4 text-sm text-muted">{d.route.datedNote}</p>
        <ReportList reports={reports} segmentName={segmentName} />
      </section>
      <RouteAlternatives slugs={route.alternatives} />
    </div>
  );
}
