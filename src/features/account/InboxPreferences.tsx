import { BellRing } from 'lucide-react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { roads as s } from '../../i18n/roads';
import { apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { useRiderSession } from './session';

type Preferences = components['schemas']['InboxPreferences'];
const path = '/me/inbox-preferences';
export function InboxPreferences() {
  const session = useRiderSession().data;
  const [open, show] = useState(false);
  const [busy, pending] = useState(false);
  const [saved, done] = useState(false);
  const [error, fail] = useState<unknown>();
  const client = useQueryClient();
  const key = ['inbox-preferences', session?.rider?.id];
  const q = useQuery({
    queryKey: key,
    enabled: open && !!session?.rider,
    gcTime: 0,
    staleTime: Infinity,
    queryFn: ({ signal }) => apiGet<{ data: Preferences }>(path, signal).then((r) => r.data),
  });
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    pending(true);
    done(false);
    fail(undefined);
    try {
      const result = await apiSend<{ data: Preferences }>(
        'PUT',
        path,
        { roadFlags: data.has('roadFlags'), serviceFlags: data.has('serviceFlags') },
        session?.csrfToken,
      );
      client.setQueryData(key, result.data);
      done(true);
    } catch (err) {
      fail(err);
    } finally {
      pending(false);
    }
  }
  return (
    <details
      className="my-4 rounded-md border border-line bg-surface-subtle px-4"
      onToggle={(e) => show(e.currentTarget.open)}
    >
      <summary className="cursor-pointer py-3 font-semibold">
        <BellRing aria-hidden="true" size={18} className="mr-2 inline text-crimson" />
        {s.preferencesTitle}
      </summary>
      {q.isLoading && <p role="status">{s.loading}</p>}
      {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
      {q.data && (
        <form onSubmit={save} onChange={() => done(false)} className="pb-4">
          <fieldset disabled={busy}>
            <legend className="mb-2 text-sm text-muted">{s.preferencesHelp}</legend>
            {(['roadFlags', 'serviceFlags'] as const).map((k) => (
              <label key={k} className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                  className="size-5 accent-crimson"
                  type="checkbox"
                  name={k}
                  defaultChecked={q.data[k]}
                />
                {s[k]}
              </label>
            ))}
          </fieldset>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button type="submit" busy={busy}>
              {s.saveInbox}
            </Button>
            <p role="status" className="font-semibold text-success">
              {saved ? s.inboxSaved : ''}
            </p>
          </div>
          {error !== undefined && <StatusPanel kind="error" error={error} />}
        </form>
      )}
    </details>
  );
}
