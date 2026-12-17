import { d } from '../../i18n/demo.en';
import { listExperiences } from '../adapters/catalogue';
import { PageIntro } from '../components/PageIntro';
import { PrimaryLink } from '../components/TextLink';
import { ExperienceSummary } from '../features/community/ExperienceSummary';

export function Component() {
  return (
    <div className="flex flex-col gap-8">
      <PageIntro title={d.community.title} intro={d.community.intro}>
        <div>
          <PrimaryLink to="/demo/report">{d.community.shareTitle}</PrimaryLink>
        </div>
      </PageIntro>
      <ul className="flex flex-col gap-6">
        {listExperiences().map((x) => (
          <li key={x.id}>
            <ExperienceSummary item={x} />
          </li>
        ))}
      </ul>
    </div>
  );
}
