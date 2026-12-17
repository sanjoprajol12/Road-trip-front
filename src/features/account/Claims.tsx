import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { claims as s } from '../../i18n/claims';
import { apiGet, apiSend, ApiError } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { useSiteTime } from '../site/hooks/useSiteTime';
import { useRiderSession } from './session';

const path = '/me/verification-claims';
export function Claims() {
  const session = useRiderSession().data;
  const client = useQueryClient();
  const format = useSiteTime();
  const [offset, page] = useState(0);
  const [error, setError] = useState<unknown>();
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const q = useQuery({
    queryKey: ['claims', session?.rider?.id, offset],
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['MyClaims']>(path + '?offset=' + offset, signal).then((r) => r.data),
    enabled: !!session?.rider,
    gcTime: 0,
  });
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true);
    setError(undefined);
    setSent(false);
    try {
      await apiSend('POST', path, Object.fromEntries(new FormData(form)), session?.csrfToken);
      form.reset();
      page(0);
      setSent(true);
      await client.invalidateQueries({ queryKey: ['claims'] });
    } catch (e) {
      setError(e);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section aria-labelledby="claim-title" className="mt-12 max-w-2xl border-t border-line pt-8">
      <h2 id="claim-title" className="font-display text-2xl font-bold uppercase">
        {s.title}
      </h2>
      <form className="mt-4 grid gap-4" onSubmit={submit}>
        <label>
          {s.kind}
          <select className="mt-1 block min-h-11 w-full rounded-sm border border-ink p-2" name="kind">
            {Object.entries(s.kinds).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {s.evidence}
          <span className="block text-sm text-muted">{s.hint}</span>
          <textarea
            className="mt-2 block w-full rounded-sm border border-ink p-3"
            name="evidence"
            rows={4}
            required
            minLength={20}
            maxLength={3000}
          />
        </label>
        <Button type="submit" busy={busy} className="justify-self-start">
          {s.apply}
        </Button>
      </form>
      <p role="status">{sent ? s.sent : ''}</p>
      {error instanceof ApiError && error.status === 409 ? (
        <p role="alert">{s.duplicate}</p>
      ) : (
        error !== undefined && <StatusPanel kind="error" error={error} />
      )}
      {q.isPending && <StatusPanel kind="loading" message={s.loading} />}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data?.length === 0 && <p className="mt-4 text-muted">{s.empty}</p>}
      {q.data?.map((c) => (
        <details key={c.id} className="mt-4 rounded-sm border border-line p-4 wrap-anywhere">
          <summary className="cursor-pointer font-semibold">
            {s.kinds[c.kind]} · {s.states[c.status]} · {format(c.createdAt)}
          </summary>
          <p className="my-3 whitespace-pre-line">{c.evidence}</p>
          <ol>
            {c.history.map((h, i) => (
              <li key={i}>
                {format(h.createdAt)} · {s.states[h.status]} {h.reason}
              </li>
            ))}
          </ol>
        </details>
      ))}
      {offset > 0 && (
        <Button variant="secondary" onClick={() => page(offset - 25)}>
          {s.previous}
        </Button>
      )}
      {q.data?.length === 25 && (
        <Button variant="secondary" onClick={() => page(offset + 25)}>
          {s.next}
        </Button>
      )}
    </section>
  );
}
