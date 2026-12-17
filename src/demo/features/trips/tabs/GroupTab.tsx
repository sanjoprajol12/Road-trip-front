import { d } from '../../../../i18n/demo.en';
import { DemoBadge } from '../../../components/DemoBadge';

const MEMBERS = [
  { name: 'You', role: 'organizer' as const, task: 'Route and fuel plan' },
  { name: 'Sample rider B', role: 'member' as const, task: 'Puncture kit' },
  { name: 'Sample rider C', role: 'member' as const, task: 'First-aid kit' },
];

export function GroupTab() {
  return (
    <div className="flex flex-col gap-4">
      <DemoBadge label={d.preview.planned} />
      <p className="max-w-[68ch] text-muted">{d.rides.groupIntro}</p>
      <ul className="flex flex-col divide-y divide-line border-y border-line">
        {MEMBERS.map((m) => (
          <li key={m.name} className="flex flex-wrap justify-between gap-2 py-3">
            <span className="font-semibold">{m.name}</span>
            <span className="text-muted">
              {d.rides.roles[m.role]} · {m.task}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
