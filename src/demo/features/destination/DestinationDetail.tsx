import { useState } from 'react';
import { d } from '../../../i18n/demo.en';
import { Tabs } from '../../components/Tabs';
import type { Destination } from '../../fixtures/types';
import { DestinationHeader } from './DestinationHeader';
import { OverviewTab } from './tabs/OverviewTab';
import { PreparationTab } from './tabs/PreparationTab';
import { ReportsTab } from './tabs/ReportsTab';
import { RoutesTab } from './tabs/RoutesTab';

type Tab = keyof typeof d.destination.tabs;

export function DestinationDetail({ destination }: { destination: Destination }) {
  const [tab, setTab] = useState<Tab>('overview');
  const tabs = (Object.keys(d.destination.tabs) as Tab[]).map((key) => ({
    key,
    label: d.destination.tabs[key],
  }));
  return (
    <div className="flex flex-col gap-8">
      <DestinationHeader destination={destination} />
      <Tabs label={destination.name} tabs={tabs} selected={tab} onSelect={setTab}>
        {tab === 'overview' && <OverviewTab destination={destination} />}
        {tab === 'routes' && <RoutesTab slug={destination.slug} />}
        {tab === 'reports' && <ReportsTab slug={destination.slug} />}
        {tab === 'prepare' && <PreparationTab destination={destination} />}
      </Tabs>
    </div>
  );
}
