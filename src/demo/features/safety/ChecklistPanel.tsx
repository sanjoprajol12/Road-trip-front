import { d } from '../../../i18n/demo.en';
import { CHECKLIST } from '../../fixtures/community';
import type { ChecklistItem } from '../../fixtures/types';
import { useTrip } from '../trips/useTrip';

const GROUPS: ChecklistItem['group'][] = ['documents', 'motorcycle', 'gear', 'health'];

/** The trip checklist (MRN-25), ticked in the preview trip store. */
export function ChecklistPanel() {
  const { trip, dispatch } = useTrip();
  const done = CHECKLIST.filter((c) => trip.checked.includes(c.id)).length;
  return (
    <section aria-labelledby="checklist-title" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="checklist-title" className="text-xl font-semibold">
          {d.safety.checklist}
        </h2>
        <p aria-live="polite" className="text-sm text-muted tabular-nums">
          {d.safety.checklistProgress(done, CHECKLIST.length)}
        </p>
      </div>
      {GROUPS.map((g) => (
        <fieldset key={g} className="flex flex-col">
          <legend className="text-xs font-semibold tracking-[0.06em] text-muted uppercase">
            {d.safety.groups[g]}
          </legend>
          {CHECKLIST.filter((c) => c.group === g).map((c) => (
            <label key={c.id} className="inline-flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                className="h-5 w-5 shrink-0 accent-crimson"
                checked={trip.checked.includes(c.id)}
                onChange={() => dispatch({ type: 'toggleCheck', id: c.id })}
              />
              {c.label}
            </label>
          ))}
        </fieldset>
      ))}
      <p className="text-sm text-muted">{d.safety.source}</p>
    </section>
  );
}
