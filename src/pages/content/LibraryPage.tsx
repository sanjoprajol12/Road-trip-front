import { PageMetadata } from '../../features/site/PageMetadata';
import { DirectoryIntro } from '../../features/site/FrontImage';
import { useSite } from '../../features/site/hooks/useSite';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { StatusPanel } from '../../components/StatusPanel';
import { Button } from '../../components/Button';
import { apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { content as s } from '../../i18n/content';
import { roads as r } from '../../i18n/roads';
type Article = components['schemas']['Article'];
export function Component() {
  const front = useSite().data?.front;
  const [params, set] = useSearchParams();
  const kind = params.get('kind') ?? 'guide';
  const offset = Number(params.get('offset') ?? 0);
  const q = useQuery({
    queryKey: ['content', kind, offset],
    queryFn: ({ signal }) =>
      apiGet<{ data: Article[] }>(
        '/content?kind=' + encodeURIComponent(kind) + '&offset=' + offset,
        signal,
      ).then((r) => r.data),
  });
  return (
    <main id="main" className="mx-auto w-full max-w-4xl px-4 py-10 wrap-anywhere sm:px-8">
      <PageMetadata
        path="/library"
        title={front?.labels?.library ?? s.library}
        description={front?.copy?.libraryIntro}
      />
      <h1 className="font-display text-4xl font-bold uppercase">{front?.labels?.library ?? s.library}</h1>
      <DirectoryIntro page="library" />
      <p className="my-5 border-l-4 border-crimson pl-3 font-semibold">{s.warning}</p>
      <label>
        {s.kind}
        <select
          className="mt-1 block min-h-11 max-w-full rounded-sm border border-ink p-2"
          value={kind}
          onChange={(e) => set({ kind: e.target.value })}
        >
          {Object.entries(s.kinds).map(([k, v]) => (
            <option value={k} key={k}>
              {v}
            </option>
          ))}
        </select>
      </label>
      {q.isPending && <StatusPanel kind="loading" message={r.loading} />}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data?.length === 0 && <p className="mt-5">{r.empty}</p>}
      {q.data?.map((a) => (
        <article key={a.id} className="my-8 space-y-4 border-t border-line pt-5">
          <h2 className="font-display text-3xl font-semibold">{a.title}</h2>
          {a.kind === 'checklist' ? (
            <ul>
              {a.body
                .split('\n')
                .filter(Boolean)
                .map((line, i) => (
                  <li key={i}>
                    <label className="flex min-h-11 items-center gap-2">
                      <input type="checkbox" className="size-5" />
                      {line}
                    </label>
                  </li>
                ))}
            </ul>
          ) : (
            <p className="max-w-prose font-serif text-lg whitespace-pre-line">{a.body}</p>
          )}
          {a.source && (
            <p className="text-muted">
              {s.source} · {a.source}
            </p>
          )}
          {a.reviewed && (
            <p>
              {s.reviewed} · {a.reviewed.slice(0, 10)}
            </p>
          )}
        </article>
      ))}
      {offset > 0 && (
        <Button variant="secondary" onClick={() => set({ kind, offset: String(offset - 20) })}>
          {r.previous}
        </Button>
      )}
      {q.data?.length === 20 && (
        <Button variant="secondary" onClick={() => set({ kind, offset: String(offset + 20) })}>
          {r.next}
        </Button>
      )}
      <Contact />
    </main>
  );
}
export function Contact() {
  const [error, fail] = useState<unknown>(),
    [busy, pending] = useState(false),
    [sent, done] = useState(false);
  return (
    <section className="mt-12 max-w-xl border-t border-line pt-6">
      <h2 className="font-display text-3xl font-semibold">{s.contact}</h2>
      <form
        className="mt-4 grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          pending(true);
          fail(undefined);
          done(false);
          void apiSend('POST', '/contact', Object.fromEntries(new FormData(form)))
            .then(() => {
              form.reset();
              done(true);
            })
            .catch(fail)
            .finally(() => pending(false));
        }}
      >
        <label>
          {s.email}
          <input
            type="email"
            name="email"
            maxLength={254}
            required
            className="mt-1 block min-h-11 w-full rounded-sm border border-ink p-2"
          />
        </label>
        <label>
          {s.message}
          <textarea
            name="message"
            rows={5}
            minLength={10}
            maxLength={3000}
            required
            className="mt-1 block w-full rounded-sm border border-ink p-2"
          />
        </label>
        {error !== undefined && <StatusPanel kind="error" error={error} />}
        <p role="status">{sent ? s.sent : ''}</p>
        <Button type="submit" busy={busy}>
          {s.send}
        </Button>
      </form>
    </section>
  );
}
