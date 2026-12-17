import { useState } from 'react';
import { d } from '../../../i18n/demo.en';
import { PageIntro } from '../../components/PageIntro';
import { Tabs } from '../../components/Tabs';
import { ChecklistPanel } from '../safety/ChecklistPanel';
import { AlternativesTab } from './tabs/AlternativesTab';
import { BudgetTab } from './tabs/BudgetTab';
import { GroupTab } from './tabs/GroupTab';
import { ItineraryTab } from './tabs/ItineraryTab';
import { useTrip } from './useTrip';

type Tab = keyof typeof d.rides.tabs;

export function TripPlanner() {
  const { trip } = useTrip();
  const [tab, setTab] = useState<Tab>('itinerary');
  const tabs = (Object.keys(d.rides.tabs) as Tab[]).map((key) => ({ key, label: d.rides.tabs[key] }));
  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={trip.title} intro={d.rides.preview} />
      <Tabs label={d.rides.planner} tabs={tabs} selected={tab} onSelect={setTab}>
        {tab === 'itinerary' && <ItineraryTab />}
        {tab === 'budget' && <BudgetTab />}
        {tab === 'preparation' && <ChecklistPanel />}
        {tab === 'alternatives' && <AlternativesTab />}
        {tab === 'group' && <GroupTab />}
      </Tabs>
    </div>
  );
}
