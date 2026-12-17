import { d } from '../../../i18n/demo.en';
import { getDestination, getRoute } from '../../adapters/catalogue';
import { DemoBadge } from '../../components/DemoBadge';
import { TextLink } from '../../components/TextLink';
import type { Experience } from '../../fixtures/types';
import { formatDate, formatNpr } from '../../utils/format';
import { totalNpr } from './expenses';

export function ExperienceArticle({ item }: { item: Experience }) {
  const route = getRoute(item.routeSlug);
  const dest = getDestination(item.destinationSlug);
  return (
    <article className="grid gap-10 lg:grid-cols-[1fr_18rem]">
      <div className="flex flex-col gap-4">
        <DemoBadge />
        <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.95] font-bold uppercase">
          {item.title}
        </h1>
        <p className="text-muted">
          {item.author} · {d.community.travelled}{' '}
          <time dateTime={item.travelledOn}>{formatDate(item.travelledOn)}</time>
        </p>
        <div className="flex max-w-[68ch] flex-col gap-4 font-serif text-lg leading-relaxed">
          {item.body.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <h2 className="text-xl font-semibold">{d.community.lessons}</h2>
        <ul className="list-disc pl-6">
          {item.lessons.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </div>
      <aside
        className="flex flex-col gap-4 self-start rounded-md bg-surface-subtle p-5"
        aria-label={d.community.expenses}
      >
        {route && <TextLink to={`/demo/routes/${route.slug}`}>{route.name}</TextLink>}
        {dest && <TextLink to={`/demo/destinations/${dest.slug}`}>{dest.name}</TextLink>}
        <p>
          <span className="text-muted">{d.community.motorcycle}:</span> {item.motorcycle}
        </p>
        <table className="w-full text-left">
          <caption className="mb-1 text-left font-semibold">{d.community.expenses}</caption>
          <tbody>
            {(Object.keys(item.expensesNpr) as (keyof typeof item.expensesNpr)[]).map((k) => (
              <tr key={k} className="border-b border-line">
                <th scope="row" className="py-1 font-normal text-muted">
                  {d.community.expenseRows[k]}
                </th>
                <td className="py-1 text-right tabular-nums">{formatNpr(item.expensesNpr[k])}</td>
              </tr>
            ))}
            <tr>
              <th scope="row" className="py-1">
                {d.community.total}
              </th>
              <td className="py-1 text-right font-semibold tabular-nums">{formatNpr(totalNpr(item))}</td>
            </tr>
          </tbody>
        </table>
      </aside>
    </article>
  );
}
