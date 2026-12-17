import { d } from '../../../i18n/demo.en';
import { RouteLine } from '../../components/RouteLine';
import { TextLink } from '../../components/TextLink';

export function PresenterNotes() {
  return (
    <section aria-labelledby="notes-title" className="flex flex-col gap-4">
      <h2 id="notes-title" className="text-xl font-semibold">
        {d.status.notesTitle}
      </h2>
      <RouteLine
        label={d.status.notesTitle}
        items={d.status.notes.map((n) => ({
          key: n.to,
          title: n.step,
          detail: (
            <>
              <p>{n.say}</p>
              <TextLink to={n.to}>{n.to}</TextLink>
            </>
          ),
        }))}
      />
    </section>
  );
}
