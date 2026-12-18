import { PageMetadata } from '../../features/site/PageMetadata';
import { DirectoryIntro } from '../../features/site/FrontImage';
import { useSite } from '../../features/site/hooks/useSite';
import { Matches } from '../../features/roads/Matches';
import { useComparison } from '../../features/roads/Compare';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { Summary } from '../../features/roads/Related';
import { roads as s } from '../../i18n/roads';
import { destinations as d } from '../../i18n/destinations';
import { apiGet } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';

export function Component() {
  const front = useSite().data?.front;
  const compare = useComparison('routes');
  const [params, set] = useSearchParams();
  const start = Number(params.get('offset') ?? 0);
  const q = useQuery({
    queryKey: ['roads', params.toString()],
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['RoadSummary'][] }>('/routes?' + params, signal).then(
        (r) => r.data,
      ),
  });
  const field = 'mt-1 block min-h-11 w-full rounded-md border border-line-strong bg-page px-3';
  function move(offset: number) {
    const p = new URLSearchParams(params);
    p.set('offset', String(offset));
    set(p);
  }
  return (
    <main id="main" className="mx-auto w-full max-w-[78rem] px-4 py-12 wrap-anywhere sm:px-8">
      <PageMetadata
        path="/routes"
        title={front?.labels?.routes ?? s.title}
        description={front?.copy?.routesIntro}
      />
      <h1 className="font-display text-5xl font-bold uppercase">{front?.labels?.routes ?? s.title}</h1>
      <DirectoryIntro page="routes" />
      <Matches toggle={compare.toggle} />
      <form
        key={params.toString()}
        className="my-6 grid gap-4 rounded-md bg-surface-subtle p-5 sm:grid-cols-2 sm:items-end lg:grid-cols-[1fr_1fr_1fr_auto]"
        onSubmit={(e) => {
          e.preventDefault();
          const p = new URLSearchParams();
          for (const [k, v] of new FormData(e.currentTarget)) if (v) p.set(k, String(v));
          set(p);
        }}
      >
        <label className="min-w-0 font-semibold">
          {d.province}
          <select name="province" className={field} defaultValue={params.get('province') ?? ''}>
            <option value="">{d.all}</option>
            {d.provinces.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="min-w-0 font-semibold">
          {s.difficulty}
          <select name="difficulty" className={field} defaultValue={params.get('difficulty') ?? ''}>
            <option value="">{s.any}</option>
            {Object.entries(s.levels).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0 font-semibold">
          {s.max}
          <input
            name="maxKm"
            className={field}
            type="number"
            min="0.01"
            step="any"
            defaultValue={params.get('maxKm') ?? ''}
          />
        </label>
        <button className="min-h-11 rounded-md bg-crimson px-6 hover:bg-crimson-deep font-semibold text-white">
          {s.filter}
        </button>
      </form>
      {compare.panel}
      <p className="mb-4 text-muted">{s.levelHint}</p>
      {q.isPending && <StatusPanel kind="loading" message={s.loading} />}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data?.length === 0 && <p>{s.empty}</p>}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {q.data?.map((road) => (
          <div
            key={road.id}
            className="flex min-w-0 flex-col justify-between rounded-md border border-line bg-page hover:border-line-strong"
          >
            <div className="px-5">
              <Summary road={road} />
            </div>
            <div className="border-t border-line bg-surface-subtle">{compare.toggle(road)}</div>
          </div>
        ))}
      </div>
      {start > 0 && (
        <button className="min-h-11 px-3 underline" onClick={() => move(Math.max(0, start - 20))}>
          {s.previous}
        </button>
      )}
      {q.data?.length === 20 && (
        <button className="min-h-11 px-3 underline" onClick={() => move(start + 20)}>
          {s.next}
        </button>
      )}
    </main>
  );
}
