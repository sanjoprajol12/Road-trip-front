import { d } from '../../../i18n/demo.en';
import { getRoute } from '../../adapters/catalogue';
import { TextLink } from '../../components/TextLink';

export function RouteAlternatives({ slugs }: { slugs: string[] }) {
  const routes = slugs.map(getRoute).filter((r) => r !== undefined);
  return (
    <section aria-labelledby="alt-title">
      <h2 id="alt-title" className="text-xl font-semibold">
        {d.route.alternatives}
      </h2>
      {routes.length ? (
        <ul className="mt-3 flex flex-col gap-2">
          {routes.map((r) => (
            <li key={r.slug}>
              <TextLink to={`/demo/routes/${r.slug}`}>{r.name}</TextLink>
              <span className="text-muted"> · {r.summary}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-muted">{d.route.noAlternatives}</p>
      )}
    </section>
  );
}
