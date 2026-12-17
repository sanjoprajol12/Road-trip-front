import { d } from '../../../i18n/demo.en';
import { TextLink } from '../../components/TextLink';
import type { Experience } from '../../fixtures/types';
import { formatDate, formatNpr } from '../../utils/format';
import { totalNpr } from './expenses';

export function ExperienceSummary({ item }: { item: Experience }) {
  return (
    <article className="flex flex-col gap-1 border-t border-line pt-4">
      <h2 className="text-xl font-semibold">
        <TextLink to={`/demo/experiences/${item.id}`}>{item.title}</TextLink>
      </h2>
      <p className="text-sm text-muted">
        {item.author} · {d.community.travelled}{' '}
        <time dateTime={item.travelledOn}>{formatDate(item.travelledOn)}</time> ·{' '}
        {d.community.days(item.days)} · {d.community.total} {formatNpr(totalNpr(item))}
      </p>
      <p className="text-muted">{item.motorcycle}</p>
    </article>
  );
}
