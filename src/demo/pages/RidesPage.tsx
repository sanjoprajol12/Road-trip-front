import { d } from '../../i18n/demo.en';
import { PageIntro } from '../components/PageIntro';
import { RiderDashboard } from '../features/dashboard/RiderDashboard';

export function Component() {
  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={d.rides.title} intro={d.rides.intro} />
      <RiderDashboard />
    </div>
  );
}
