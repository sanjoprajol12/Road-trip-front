import { PageMetadata } from '../../features/site/PageMetadata';
import { DirectoryIntro } from '../../features/site/FrontImage';
import { useSite } from '../../features/site/hooks/useSite';
import { useComparison } from '../../features/roads/Compare';
import { useQuery } from '@tanstack/react-query';
import { Link, useSearchParams } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { destinations as s } from '../../i18n/destinations';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
export function Component() {
  const front = useSite().data?.front;
  const compare = useComparison('destinations');
  const [params, set] = useSearchParams();
  const offset = Math.max(0, parseInt(params.get('offset') ?? '0') || 0);
  const q = useQuery({
    queryKey: ['destinations', params.toString()],
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['Destination'][] }>('/destinations?' + params, signal).then(
        (r) => r.data,
      ),
  });
  function page(value: number) {
    const p = new URLSearchParams(params);
    p.set('offset', String(value));
    set(p);
  }
  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] px-4 py-12 sm:px-8">
      <PageMetadata
        path="/destinations"
        title={front?.labels?.destinations ?? s.title}
        description={front?.copy?.destinationsIntro}
      />
      <h1 className="font-display text-5xl font-bold uppercase">{front?.labels?.destinations ?? s.title}</h1>
      <DirectoryIntro page="destinations" />
      <form
        key={params.toString()}
        className="my-6 grid gap-4 rounded-md bg-surface-subtle p-5 md:grid-cols-[2fr_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          const p = new URLSearchParams();
          for (const [k, v] of new FormData(e.currentTarget)) if (v) p.set(k, String(v));
          set(p);
        }}
      >
        <label className="min-w-0 flex-auto font-semibold">
          {s.search}
          <input
            type="search"
            className="mt-1 block min-h-11 w-full rounded-md border border-line-strong bg-page px-3"
            maxLength={100}
            name="q"
            defaultValue={params.get('q') ?? ''}
          />
        </label>
        <label className="font-semibold">
          {s.province}
          <select
            name="province"
            defaultValue={params.get('province') ?? ''}
            className="mt-1 block min-h-11 rounded-md border border-line-strong bg-page px-3"
          >
            <option value="">{s.all}</option>
            {s.provinces.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <button
          className="min-h-11 self-end rounded-md bg-crimson hover:bg-crimson-deep px-6 font-semibold text-white"
          type="submit"
        >
          {s.browse}
        </button>
      </form>
      {compare.panel}
      {q.isPending && <StatusPanel kind="loading" message={s.loading} />}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data?.length === 0 && <p role="status">{s.empty}</p>}
      <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {q.data?.map((d) => (
          <li
            key={d.id}
            className="flex min-w-0 flex-col justify-between overflow-hidden rounded-md border border-line wrap-anywhere"
          >
            <Link className="block hover:bg-surface-subtle" to={'/destinations/' + d.slug}>
              {d.imageId && (
                <img
                  className="aspect-video w-full object-cover"
                  alt={d.alt ?? ''}
                  loading="lazy"
                  src={'/api/v1/media/' + d.imageId + '/image'}
                />
              )}
              <div className="p-5">
                <p className="text-sm text-muted">
                  {d.province} · {d.district}
                </p>
                <h2 className="my-2 font-display text-3xl font-bold">{d.name}</h2>
                <p className="line-clamp-3">{d.description}</p>
              </div>
            </Link>
            <div className="border-t border-line bg-surface-subtle">{compare.toggle(d)}</div>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex gap-4">
        {offset > 0 && (
          <button className="min-h-11 underline" onClick={() => page(Math.max(0, offset - 20))}>
            {s.previous}
          </button>
        )}
        {q.data?.length === 20 && (
          <button className="min-h-11 underline" onClick={() => page(offset + 20)}>
            {s.next}
          </button>
        )}
      </div>
    </main>
  );
}
