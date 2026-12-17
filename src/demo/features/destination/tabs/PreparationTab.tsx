import { d } from '../../../../i18n/demo.en';
import { TextLink } from '../../../components/TextLink';
import { CHECKLIST } from '../../../fixtures/community';
import type { Destination } from '../../../fixtures/types';

export function PreparationTab({ destination: dest }: { destination: Destination }) {
  return (
    <div className="flex max-w-[68ch] flex-col gap-4">
      <p>{d.destination.prepareIntro}</p>
      <p className="font-semibold">{d.permits[dest.permit]}</p>
      <ul className="list-disc pl-6">
        {CHECKLIST.map((c) => (
          <li key={c.id}>{c.label}</li>
        ))}
      </ul>
      <p className="text-sm text-muted">{d.safety.source}</p>
      <p>
        <TextLink to="/demo/safety">{d.nav.safety}</TextLink>
      </p>
    </div>
  );
}
