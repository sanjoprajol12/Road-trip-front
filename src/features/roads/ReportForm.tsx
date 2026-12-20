import { ExtraRoutes } from './ExtraRoutes';
import { Link } from 'react-router';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../components/Button';
import { StatusPanel } from '../../components/StatusPanel';
import { roads as s } from '../../i18n/roads';
import { ApiError, apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { useRiderSession } from '../account/session';
export function ReportForm({
  segmentId,
  selected,
  legs,
  report,
}: {
  segmentId: string;
  selected?: string[];
  legs?: components['schemas']['RoadDetail']['segments'];
  report?: components['schemas']['RoadReport'];
}) {
  const session = useRiderSession().data;
  const client = useQueryClient();
  const [busy, pending] = useState(false),
    [sent, done] = useState(false);
  const [error, fail] = useState<unknown>();
  const [full, expand] = useState(!!report?.experience || !!selected);
  const disclosure = useRef<HTMLDetailsElement>(null);
  const fromTrip = !!selected;
  useEffect(() => {
    const el = disclosure.current;
    if (fromTrip && el) {
      el.open = true;
      el.querySelector('summary')?.focus();
      el.scrollIntoView({ block: 'center' });
    }
  }, [fromTrip]);
  const [revision, resetRoutes] = useState(0);
  const [draftSaved, mark] = useState(false);
  const [open, show] = useState(false);
  const q = useQuery({
    queryKey: ['route', report?.slug],
    enabled: !!report && open,
    retry: false,
    queryFn: ({ signal }) =>
      apiGet<{ data: components['schemas']['RoadDetail'] }>(
        '/routes/' + encodeURIComponent(report!.slug),
        signal,
      ).then((r) => r.data),
  });
  const available = legs ?? q.data?.segments;
  const x = report?.experience;
  const field = 'mt-1 block min-h-11 w-full rounded-sm border border-ink p-2';
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pending(true);
    fail(undefined);
    done(false);
    const form = e.currentTarget;
    const raw = new FormData(form);
    const draft = (e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'draft';
    if (raw.getAll('journey').length >= 40) {
      pending(false);
      fail(new ApiError(400, 'invalid_journey', s.limitSegments));
      return;
    }
    const data = {
      draft,
      updatedAt: report?.updatedAt,
      journey: available ? [segmentId, ...raw.getAll('journey')] : undefined,
      observed: raw.get('observed'),
      condition: raw.get('condition'),
      note: raw.get('note'),
      experience: full
        ? {
            bike: raw.get('bike'),
            cc: raw.get('cc') ? Number(raw.get('cc')) : null,
            days: Number(raw.get('days')),
            expenses: Number(raw.get('expenses')),
            story: raw.get('story'),
            problems: raw.get('problems'),
            lessons: raw.get('lessons'),
            observations: Object.fromEntries(
              Object.keys(s.noteLabels)
                .map((key) => [key, String(raw.get('observation-' + key) ?? '').trim()])
                .filter(([, value]) => !!value),
            ),
          }
        : null,
    };
    try {
      await apiSend(
        report ? 'PUT' : 'POST',
        '/me/road-reports' + (report ? '/' + report.id : ''),
        report ? data : { ...data, segmentId },
        session?.csrfToken,
      );
      mark(draft);
      done(true);
      if (!report) {
        form.reset();
        resetRoutes((n) => n + 1);
        expand(false);
      }
      await client.invalidateQueries({ queryKey: ['my-reports'] });
    } catch (e) {
      fail(e);
    } finally {
      pending(false);
    }
  }
  return (
    <details ref={disclosure} className="mt-4 max-w-xl" onToggle={(e) => show(e.currentTarget.open)}>
      <summary className="cursor-pointer font-semibold text-crimson-deep">
        {report ? s.revise : s.report}
      </summary>
      {fromTrip && <p className="mt-3">{s.fromTrip}</p>}
      <form className="mt-3 grid gap-3" onSubmit={submit}>
        <label>
          {s.observed}
          <input
            type="date"
            className={field}
            name="observed"
            required
            max={new Date().toISOString().slice(0, 10)}
            defaultValue={report?.observed}
          />
        </label>
        <label>
          {s.condition}
          <select name="condition" className={field} required defaultValue={report?.condition ?? ''}>
            <option value="">—</option>
            {Object.entries(s.conditions).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {s.note}
          <textarea
            name="note"
            required
            minLength={5}
            maxLength={1500}
            className={field}
            defaultValue={report?.note}
          />
        </label>
        <label>
          <input type="checkbox" checked={full} onChange={(e) => expand(e.target.checked)} /> {s.story}
        </label>
        {full && (
          <fieldset className="grid min-w-0 gap-3">
            <legend>{s.story}</legend>
            <label>
              {s.bike}
              <input className={field} name="bike" maxLength={100} required defaultValue={x?.bike} />
            </label>
            <label>
              {s.capacity}
              <input
                className={field}
                name="cc"
                type="number"
                min="1"
                max="10000"
                defaultValue={x?.cc ?? ''}
              />
            </label>
            <label>
              {s.duration}
              <input
                className={field}
                name="days"
                type="number"
                required
                min="1"
                max="365"
                defaultValue={x?.days}
              />
            </label>
            <label>
              {s.expenses}
              <input
                className={field}
                name="expenses"
                type="number"
                required
                min="0"
                max="100000000"
                step=".01"
                defaultValue={x?.expenses}
              />
            </label>
            <label>
              {s.storyText}
              <textarea
                className={field}
                name="story"
                required
                minLength={30}
                maxLength={4000}
                defaultValue={x?.story}
              />
            </label>
            <label>
              {s.problems}
              <textarea className={field} name="problems" maxLength={1000} defaultValue={x?.problems} />
            </label>
            <label>
              {s.lessons}
              <textarea
                className={field}
                name="lessons"
                required
                minLength={5}
                maxLength={1000}
                defaultValue={x?.lessons}
              />
            </label>
            <fieldset className="grid gap-3">
              <legend className="font-semibold">{s.riderNotes}</legend>
              <p className="text-sm">{s.noteHelp}</p>
              {(Object.keys(s.noteLabels) as (keyof typeof s.noteLabels)[]).map((key) => (
                <label key={key}>
                  {s.noteLabels[key]}
                  <textarea
                    className={field}
                    name={'observation-' + key}
                    minLength={5}
                    maxLength={500}
                    defaultValue={x?.observations?.[key]}
                  />
                </label>
              ))}
            </fieldset>
          </fieldset>
        )}
        {available && available.length > 1 && (
          <fieldset className="grid gap-2">
            <legend>{s.moreLegs}</legend>
            <p className="text-sm">{s.single}</p>
            {available
              .filter((l) => l.id !== segmentId)
              .map((l) => (
                <label key={l.id}>
                  <input
                    name="journey"
                    type="checkbox"
                    value={l.id}
                    defaultChecked={report?.journey.some((x) => x.id === l.id) ?? selected?.includes(l.id)}
                  />{' '}
                  {l.from.name} → {l.to.name}
                </label>
              ))}
          </fieldset>
        )}
        {available && (
          <ExtraRoutes key={revision} primary={available} initial={report?.journey} disabled={busy} />
        )}
        {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
        <p>{s.shareHint}</p>
        {error !== undefined && <StatusPanel kind="error" error={error} />}
        <p role="status">{sent ? (draftSaved ? s.draftSaved : s.sent) : ''}</p>
        {sent && draftSaved && (
          <Link className="underline" to="/account/notifications">
            {s.manage}
          </Link>
        )}
        {(!report || report.status === 'draft') && (
          <Button type="submit" variant="secondary" value="draft" disabled={busy || q.isLoading}>
            {s.draftSave}
          </Button>
        )}
        <Button type="submit" busy={busy} disabled={q.isLoading}>
          {s.submit}
        </Button>
      </form>
    </details>
  );
}
