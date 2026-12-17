import { d } from '../../../i18n/demo.en';
import { TextLink } from '../../components/TextLink';
import type { Destination } from '../../fixtures/types';
import { compareRows } from './compare-rows';

export function CompareTable({ items }: { items: Destination[] }) {
  const rows = compareRows();
  return (
    <>
      <table className="hidden w-full border-collapse text-left md:table">
        <caption className="sr-only">{d.compare.title}</caption>
        <thead className="bg-surface-sunken">
          <tr>
            <th scope="col" className="px-3 py-2 text-sm">
              {d.compare.attribute}
            </th>
            {items.map((x) => (
              <th key={x.slug} scope="col" className="px-3 py-2">
                <TextLink to={`/demo/destinations/${x.slug}`}>{x.name}</TextLink>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label} className="border-b border-line">
              <th scope="row" className="px-3 py-3 text-sm font-semibold text-muted">
                {row.label}
              </th>
              {items.map((x) => (
                <td key={x.slug} className="px-3 py-3">
                  {row.cell(x)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-col gap-8 md:hidden">
        {items.map((x) => (
          <section key={x.slug} aria-label={x.name}>
            <h2 className="text-lg font-semibold">
              <TextLink to={`/demo/destinations/${x.slug}`}>{x.name}</TextLink>
            </h2>
            <dl className="mt-2 grid grid-cols-[10rem_1fr] gap-y-2 border-t border-line pt-2">
              {rows.map((row) => (
                <div key={row.label} className="contents">
                  <dt className="text-sm text-muted">{row.label}</dt>
                  <dd>{row.cell(x)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </>
  );
}
