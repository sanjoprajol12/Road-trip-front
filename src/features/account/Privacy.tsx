import { roads } from '../../i18n/roads';
import { useQuery } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { content as s } from '../../i18n/content';
import { travel as t } from '../../i18n/travel';
import { useRiderSession } from './session';
const field = 'mt-1 block min-h-11 w-full rounded-sm border border-ink p-2';
const frame = 'mt-10 max-w-2xl space-y-4 border-t border-line pt-6 wrap-anywhere';
const deletion = '/me/deletion-request';
const contacts = '/me/emergency-contacts';
type List = components['schemas']['EmergencyContacts']['data'];
export function Privacy() {
  const session = useRiderSession().data;
  const id = session?.rider?.id;
  const request = useQuery({
    queryKey: ['deletion', id],
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['DeletionStatus']>(deletion, signal).then((r) => r.data),
    gcTime: 0,
    enabled: !!id,
  });
  const people = useQuery({
    queryKey: ['emergency', id],
    queryFn: ({ signal }) => apiGet<{ data: List }>(contacts, signal).then((r) => r.data),
    gcTime: 0,
    enabled: !!id,
  });
  const [busy, pending] = useState(false),
    [error, fail] = useState<unknown>();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const download = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') !== 'request';
    pending(true);
    fail(undefined);
    try {
      await apiSend(
        'POST',
        '/auth/confirm-password',
        Object.fromEntries(new FormData(form)),
        session?.csrfToken,
      );
      if (download) {
        const result = await apiSend('POST', '/me/export', undefined, session?.csrfToken);
        const link = document.createElement('a');
        link.download = 'rider-export.json';
        link.href = URL.createObjectURL(
          new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }),
        );
        link.click();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
      } else {
        await apiSend(request.data?.earliest ? 'DELETE' : 'POST', deletion, undefined, session?.csrfToken);
        await request.refetch();
      }
    } catch (e) {
      fail(e);
    } finally {
      pending(false);
      form.reset();
    }
  }
  return (
    <>
      {people.data && <Contacts key={id} initial={people.data} />}
      {people.isError && (
        <StatusPanel kind="error" error={people.error} onRetry={() => void people.refetch()} />
      )}
      <section className={frame}>
        <h2 className="font-display text-2xl font-bold uppercase">{s.privacy}</h2>
        <p>{s.access}</p>
        <p>{s.cooling}</p>
        {request.data?.earliest && (
          <p role="status">
            {s.earliest} · {request.data.earliest.slice(0, 10)}
          </p>
        )}
        <form onSubmit={submit} className="grid gap-4">
          <label>
            {s.password}
            <input
              className={field}
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={128}
            />
          </label>
          {error !== undefined || request.isError ? (
            <StatusPanel kind="error" error={error ?? request.error} />
          ) : null}
          <div className="flex flex-wrap gap-3">
            <Button type="submit" value="export" variant="secondary" disabled={busy}>
              {s.export}
            </Button>
            <Button type="submit" value="request" variant="danger" disabled={busy || !request.data}>
              {request.data?.earliest ? s.withdraw : s.request}
            </Button>
          </div>
        </form>
      </section>
    </>
  );
}
export function Contacts({ initial }: { initial: List }) {
  const [values, set] = useState(initial);
  const session = useRiderSession().data;
  const [busy, pending] = useState(false),
    [error, fail] = useState<unknown>(),
    [saved, done] = useState(false);
  return (
    <section className={frame}>
      <h2 className="font-display text-2xl font-bold uppercase">{s.contacts}</h2>
      <p>{s.contactsHint}</p>
      <form
        className="grid gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          pending(true);
          fail(undefined);
          void apiSend('PUT', contacts, { contacts: values }, session?.csrfToken)
            .then(() => done(true))
            .catch(fail)
            .finally(() => pending(false));
        }}
      >
        {values.map((v, i) => (
          <fieldset className="flex flex-wrap items-end gap-3" key={i}>
            {(['name', 'phone'] as const).map((k) => (
              <label key={k}>
                {k === 'name' ? roads.name : s.phone}
                <input
                  type={k === 'phone' ? 'tel' : 'text'}
                  required
                  maxLength={k === 'phone' ? 32 : 100}
                  className={field}
                  value={v[k]}
                  onChange={(e) => {
                    done(false);
                    set(values.map((x, j) => (i === j ? { ...x, [k]: e.target.value } : x)));
                  }}
                />
              </label>
            ))}
            <Button
              variant="quiet"
              onClick={() => {
                set(values.filter((_, j) => j !== i));
                done(false);
              }}
            >
              {t.remove}
            </Button>
          </fieldset>
        ))}
        {error !== undefined && <StatusPanel kind="error" error={error} />}
        <p role="status">{saved ? s.saved : ''}</p>
        <div className="flex gap-3">
          <Button
            disabled={values.length >= 5 || busy}
            variant="secondary"
            onClick={() => {
              set([...values, { name: '', phone: '' }]);
              done(false);
            }}
          >
            {t.add}
          </Button>
          <Button type="submit" busy={busy}>
            {t.save}
          </Button>
        </div>
      </form>
    </section>
  );
}
export function ExpertReviews() {
  const session = useRiderSession().data;
  const url = '/me/guide-reviews';
  const q = useQuery({
    queryKey: ['guide-reviews', session?.rider?.id],
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['Article'][] }>(url, signal).then((r) => r.data),
    gcTime: 0,
    enabled: !!session?.rider,
  });
  const [error, fail] = useState<unknown>();
  if (!q.data?.length) return null;
  return (
    <section className={frame}>
      <h2 className="font-display text-2xl font-bold">{s.review}</h2>
      <p>{s.warning}</p>
      {error !== undefined && <StatusPanel kind="error" error={error} />}
      {q.data.map((v) => (
        <article className="space-y-3 border-t border-line pt-4" key={v.id}>
          <h3 className="font-semibold">{v.title}</h3>
          <p className="whitespace-pre-line">{v.body}</p>
          <p>
            {s.source} · {v.source}
          </p>
          <Button
            onClick={() => {
              fail(undefined);
              void apiSend('POST', url + '/' + v.id, { version: v.version }, session?.csrfToken)
                .then(() => q.refetch())
                .catch(fail);
            }}
          >
            {s.approve}
          </Button>
        </article>
      ))}
    </section>
  );
}
