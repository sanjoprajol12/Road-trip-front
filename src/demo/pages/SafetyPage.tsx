import { TriangleAlert } from 'lucide-react';
import { d } from '../../i18n/demo.en';
import { PageIntro } from '../components/PageIntro';
import { ChecklistPanel } from '../features/safety/ChecklistPanel';
import { OfflinePackPreview } from '../features/safety/OfflinePackPreview';

export function Component() {
  return (
    <div className="flex flex-col gap-10">
      <PageIntro title={d.safety.title} intro={d.safety.intro} />
      <div role="note" className="flex max-w-[68ch] flex-col gap-2 border-l-2 border-danger py-1 pl-4">
        <p className="flex items-start gap-2 font-semibold">
          <TriangleAlert
            aria-hidden="true"
            size={20}
            strokeWidth={1.75}
            className="mt-0.5 shrink-0 text-danger"
          />
          {d.safety.notEmergency}
        </p>
        <p className="text-muted">{d.safety.numbers}</p>
      </div>
      <div className="grid gap-10 lg:grid-cols-2">
        <ChecklistPanel />
        <div className="flex flex-col gap-6">
          <OfflinePackPreview />
          <section aria-labelledby="contingency-title">
            <h2 id="contingency-title" className="text-xl font-semibold">
              {d.safety.contingency}
            </h2>
            <p className="mt-2 max-w-[60ch] text-muted">{d.safety.contingencyBody}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
