import { useState } from 'react';
import type { components } from '../../lib/api/schema';
import { apiSend } from '../../lib/api/client';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { roads as s } from '../../i18n/roads';

export function DraftPhotos({
  report,
  csrf,
  refresh,
}: {
  report: components['schemas']['RoadReport'];
  csrf: string | undefined | null;
  refresh: () => Promise<unknown>;
}) {
  const [busy, pending] = useState(false);
  const [error, fail] = useState<unknown>();
  const path = '/me/road-reports/' + report.id;
  async function change(url: string, form?: HTMLFormElement) {
    pending(true);
    fail(undefined);
    try {
      await apiSend(form ? 'POST' : 'DELETE', url, form ? new FormData(form) : undefined, csrf);
      form?.reset();
      await refresh();
    } catch (e) {
      fail(e);
    } finally {
      pending(false);
    }
  }
  const field = 'block w-full min-h-11 rounded-sm border p-2';
  return (
    <details className="my-3 max-w-lg">
      <summary className="cursor-pointer py-2 font-semibold">{s.photoTools}</summary>
      <fieldset className="grid min-w-0 gap-2" disabled={busy}>
        {report.photos.map((p) => (
          <Button
            key={p.id}
            variant="quiet"
            onClick={() => {
              if (window.confirm(s.confirmPhoto)) void change(path + '/photos/' + p.id);
            }}
          >
            {s.removePhoto} · {p.alt}
          </Button>
        ))}
        {report.photos.length < 3 && (
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              void change(path + '/photos', e.currentTarget);
            }}
          >
            <p>{s.photoPolicy}</p>
            <label>
              {s.image}
              <input
                type="file"
                name="image"
                accept="image/jpeg,image/png,image/webp"
                required
                className={field}
              />
            </label>
            <label>
              {s.alt}
              <input name="alt" maxLength={240} required className={field} />
            </label>
            <label>
              {s.credit}
              <input name="credit" maxLength={150} required className={field} />
            </label>
            <label>
              <input type="checkbox" required /> {s.consent}
            </label>
            <Button type="submit" variant="secondary">
              {s.upload}
            </Button>
          </form>
        )}
        {report.status === 'draft' && (
          <Button
            variant="quiet"
            onClick={() => {
              if (window.confirm(s.confirmDiscard)) void change(path);
            }}
          >
            {s.discard}
          </Button>
        )}
      </fieldset>
      {error !== undefined && <StatusPanel kind="error" error={error} />}
    </details>
  );
}
