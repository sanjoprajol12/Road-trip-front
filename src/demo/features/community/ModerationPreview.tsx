import { Button } from '../../../components/Button';
import { d } from '../../../i18n/demo.en';
import { RouteLine } from '../../components/RouteLine';

// What happens after a report is submitted (MRN-11): shown, not performed.
export function ModerationPreview({ onAgain }: { onAgain: () => void }) {
  const steps = d.community.timeline;
  return (
    <section aria-labelledby="mod-title" className="flex max-w-xl flex-col gap-4">
      <h2 id="mod-title" tabIndex={-1} className="text-2xl font-semibold">
        {d.community.submittedTitle}
      </h2>
      <p>{d.community.submittedBody}</p>
      <RouteLine
        label={d.community.submittedTitle}
        items={Object.entries(steps).map(([key, title]) => ({ key, title }))}
      />
      <Button variant="secondary" className="self-start" onClick={onAgain}>
        {d.community.another}
      </Button>
    </section>
  );
}
