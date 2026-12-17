import { StatusPanel } from '../../../../components/StatusPanel';
import { d } from '../../../../i18n/demo.en';
import { reportsFor, routesTo } from '../../../adapters/catalogue';
import { ReportList } from '../../route/ReportList';

export function ReportsTab({ slug }: { slug: string }) {
  const reports = routesTo(slug).flatMap((r) => reportsFor(r.slug));
  if (!reports.length)
    return (
      <StatusPanel kind="notice" title={d.destination.noReports}>
        {d.destination.noReportsBody}
      </StatusPanel>
    );
  return <ReportList reports={reports} />;
}
