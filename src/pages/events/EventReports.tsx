import { useQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { useTravelActions } from '../../features/travel/actions';
import { useSiteTime } from '../../features/site/hooks/useSiteTime';
import { travel as s } from '../../i18n/travel';
import { roads as r } from '../../i18n/roads';
import { apiGet } from '../../lib/api/client';
import type { components, paths } from '../../lib/api/schema';

type Published = paths['/api/v1/events/{id}/reports']['get']['responses'][200]['content']['application/json'];

export function EventReports({ id, canReport }: { id: string; canReport: boolean }) {
  const [open, setOpen] = useState(false);
  return (
    <details onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer font-semibold text-crimson-deep">{s.reportTitle}</summary>
      {open && <Reports id={id} canReport={canReport} />}
    </details>
  );
}

function Reports({ id, canReport }: { id: string; canReport: boolean }) {
  const { rider, send, busy, error } = useTravelActions();
  const time = useSiteTime();
  const [offset, setOffset] = useState(0);
  const status = useRef<HTMLParagraphElement>(null);
  const path = '/me/events/' + id + '/reports';
  const mine = useQuery({
    queryKey: ['travel', 'event-own-report', id, rider?.id],
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['MyEventReport']>(path, signal).then((result) => result.data),
    enabled: canReport && !!rider,
    gcTime: 0,
  });
  const published = useQuery({
    queryKey: ['travel', 'event-reports', id, rider?.id, offset],
    queryFn: ({ signal }) =>
      apiGet<Published>('/events/' + id + '/reports?offset=' + offset, signal).then((result) => result.data),
    gcTime: 0,
  });
  const report = mine.data;
  return (
    <div className="mt-3 space-y-3">
      {canReport && mine.isPending && <StatusPanel kind="loading" message={s.reportLoading} />}
      {(error !== undefined || mine.isError || published.isError) && (
        <StatusPanel kind="error" error={error ?? mine.error ?? published.error} />
      )}
      <p role="status" tabIndex={-1} ref={status}>
        {report ? s.reportStatus[report.status] : ''}
      </p>
      {report && (report.status !== 'published' || report.reason) && (
        <div className="rounded-sm border border-line p-3">
          {report.status !== 'published' && <p className="whitespace-pre-line">{report.note}</p>}
          {report.reason && <p className="whitespace-pre-line">{report.reason}</p>}
        </div>
      )}
      {canReport && mine.isSuccess && (!report || report.status === 'rejected') && (
        <form
          key={report?.updatedAt ?? 'new'}
          className="grid max-w-xl gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            void send('POST', path, { note: String(new FormData(event.currentTarget).get('note')) }, () =>
              status.current?.focus(),
            );
          }}
        >
          <label>
            {s.reportNote}
            <textarea
              name="note"
              className="mt-1 block w-full rounded-sm border border-line p-2"
              minLength={20}
              maxLength={3000}
              required
              defaultValue={report?.note}
            />
          </label>
          <Button type="submit" busy={busy}>
            {s.reportSubmit}
          </Button>
        </form>
      )}
      {published.isPending && <StatusPanel kind="loading" message={s.reportLoading} />}
      {published.data?.length === 0 && <p>{s.reportEmpty}</p>}
      {published.data?.map((entry) => (
        <div className="rounded-sm border border-line p-3" key={entry.id}>
          <p className="font-semibold">
            {entry.author} · {time(entry.updatedAt)}
          </p>
          <p className="whitespace-pre-line">{entry.note}</p>
        </div>
      ))}
      {offset > 0 && (
        <Button variant="secondary" onClick={() => setOffset(offset - 25)}>
          {r.previous}
        </Button>
      )}
      {published.data?.length === 25 && (
        <Button variant="secondary" onClick={() => setOffset(offset + 25)}>
          {r.next}
        </Button>
      )}
    </div>
  );
}
