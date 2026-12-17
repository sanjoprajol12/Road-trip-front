import { useParams } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { d } from '../../i18n/demo.en';
import { getExperience } from '../adapters/catalogue';
import { TextLink } from '../components/TextLink';
import { ExperienceArticle } from '../features/community/ExperienceArticle';

export function Component() {
  const item = getExperience(useParams().id ?? '');
  if (!item)
    return (
      <StatusPanel kind="notice" title={d.community.notFound}>
        <TextLink to="/demo/experiences">{d.community.title}</TextLink>
      </StatusPanel>
    );
  return <ExperienceArticle item={item} />;
}
