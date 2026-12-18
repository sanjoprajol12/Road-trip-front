import { useState } from 'react';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { roads as s } from '../../i18n/roads';
import { useTravelActions } from '../travel/actions';
export function Flag({ id, service = false }: { id: string; service?: boolean }) {
  const { send, busy, error } = useTravelActions();
  const [done, set] = useState(false);
  if (done) return <p role="status">{s.sent}</p>;
  return (
    <details className="mt-3">
      <summary className="cursor-pointer py-2">{s.flag}</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(
            'POST',
            (service ? '/me/service-observations/' : '/me/road-reports/') + id + '/flag',
            { kind: new FormData(e.currentTarget).get('kind') },
            () => set(true),
          );
        }}
      >
        <label>
          {s.flagReason}
          <select required name="kind" className="mx-2 min-h-11 rounded-sm border p-2">
            <option value="">—</option>
            <option value="misleading">{s.misleading}</option>
            <option value="dangerous">{s.conditions.dangerous}</option>
          </select>
        </label>
        <Button type="submit" variant="secondary" disabled={busy}>
          {s.submit}
        </Button>
        {error !== undefined && <StatusPanel kind="error" error={error} />}
      </form>
    </details>
  );
}
