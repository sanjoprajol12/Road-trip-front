import { DestinationStrip } from '../features/home/DestinationStrip';
import { EntryPoints } from '../features/home/EntryPoints';
import { HomeHero } from '../features/home/HomeHero';
import { ReportLabels } from '../features/home/ReportLabels';
import { RideSteps } from '../features/home/RideSteps';

export function Component() {
  return (
    <div className="flex flex-col gap-16">
      <HomeHero />
      <RideSteps />
      <DestinationStrip />
      <ReportLabels />
      <EntryPoints />
    </div>
  );
}
