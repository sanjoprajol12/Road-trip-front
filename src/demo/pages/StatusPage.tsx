import { d } from '../../i18n/demo.en';
import { PageIntro } from '../components/PageIntro';
import { PresenterNotes } from '../features/status/PresenterNotes';
import { StatusTable } from '../features/status/StatusTable';

export function Component() {
  return (
    <div className="flex flex-col gap-10">
      <PageIntro title={d.status.title} intro={d.status.intro} />
      <StatusTable />
      <div className="grid gap-10 lg:grid-cols-2">
        <PresenterNotes />
        <div className="flex flex-col gap-6">
          <section aria-labelledby="blocked-title">
            <h2 id="blocked-title" className="text-xl font-semibold">
              {d.status.blockedTitle}
            </h2>
            <ul className="mt-3 list-disc pl-5">
              {d.status.blocked.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="policy-title">
            <h2 id="policy-title" className="text-xl font-semibold">
              {d.status.policyTitle}
            </h2>
            <p className="mt-3 text-muted">{d.status.policy}</p>
          </section>
        </div>
      </div>
    </div>
  );
}
