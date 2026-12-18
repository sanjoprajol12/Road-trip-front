import { useState } from 'react';
import { Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { useRiderSession } from '../account/session';
import { apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { StatusPanel } from '../../components/StatusPanel';
import { Button } from '../../components/Button';
import { roads as s } from '../../i18n/roads';
import { Summary } from './Related';
import type { useComparison } from './Compare';
export function Matches({ toggle }: Pick<ReturnType<typeof useComparison>, 'toggle'>) {
  const session = useRiderSession().data;
  return (
    <MatchForm
      key={session?.rider?.id ?? 'guest'}
      toggle={toggle}
      signedIn={!!session?.rider}
      csrf={session?.csrfToken}
    />
  );
}
type Saved = components['schemas']['SavedRoutePreferences'];
const path = '/me/route-preferences';
function MatchForm({
  toggle,
  signedIn,
  csrf,
}: Pick<ReturnType<typeof useComparison>, 'toggle'> & {
  signedIn: boolean;
  csrf?: string | null | undefined;
}) {
  const [saved, apply] = useState<Saved['data']>(null);
  const [revision, bump] = useState(0);
  const [busy, pending] = useState(false);
  const [message, tell] = useState('');
  const [error, fail] = useState<unknown>();
  async function manage(action: 'GET' | 'PUT' | 'DELETE', data?: URLSearchParams) {
    pending(true);
    fail(undefined);
    tell('');
    try {
      const result =
        action === 'GET'
          ? await apiGet<Saved>(path)
          : await apiSend<Saved>(action, path, data ? Object.fromEntries(data) : undefined, csrf);
      if (action === 'PUT') {
        tell(s.savedPrefs);
        return;
      }
      if (action === 'GET' && !result.data) {
        tell(s.noPrefs);
        return;
      }
      apply(result.data);
      bump((i) => i + 1);
      enable(!!result.data?.fuelBudget);
      set(
        result.data
          ? new URLSearchParams(
              Object.entries(result.data).map(([key, value]) => [key, String(value)]),
            ).toString()
          : '',
      );
      if (action === 'DELETE') tell(s.deletedPrefs);
    } catch (err) {
      fail(err);
    } finally {
      pending(false);
    }
  }
  const [params, set] = useState('');
  const [fuel, enable] = useState(false);
  const q = useQuery({
    queryKey: ['route-matches', params],
    enabled: !!params,
    gcTime: 0,
    retry: false,
    queryFn: ({ signal }) =>
      apiGet<components['schemas']['RouteMatches']>('/route-matches?' + params, signal),
  });
  const field = 'block w-full min-h-11 rounded-sm border p-2';
  return (
    <details className="mt-6 rounded-md border-l-4 border-crimson bg-crimson-wash px-5 py-2">
      <summary className="cursor-pointer py-2 text-xl font-semibold text-crimson-deep">{s.suggest}</summary>
      <p className="my-3">{s.rules}</p>
      {signedIn && (
        <div className="mb-3">
          <p>{s.personal}</p>
          <Button variant="secondary" disabled={busy} onClick={() => void manage('GET')}>
            {s.loadPrefs}
          </Button>
          <Button
            variant="quiet"
            disabled={busy}
            onClick={() => {
              if (window.confirm(s.deleteConfirm)) void manage('DELETE');
            }}
          >
            {s.forgetPrefs}
          </Button>
          <p role="status">{message}</p>
          {error !== undefined && <StatusPanel kind="error" error={error} />}
        </div>
      )}
      <form
        key={revision}
        className="grid gap-3 sm:grid-cols-2"
        onChange={() => {
          set('');
          tell('');
        }}
        onReset={() => {
          set('');
          enable(false);
          apply(null);
          bump((i) => i + 1);
          tell('');
          fail(undefined);
        }}
        onSubmit={(e) => {
          e.preventDefault();
          const p = new URLSearchParams();
          for (const [k, v] of new FormData(e.currentTarget)) if (v) p.set(k, String(v));
          if ((e.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'save') {
            void manage('PUT', p);
            return;
          }
          if (params === p.toString()) void q.refetch();
          else set(p.toString());
        }}
      >
        <label>
          {s.manual}
          <input className={field} name="start" defaultValue={saved?.start} maxLength={120} />
        </label>
        <label>
          {s.skill}
          <select className={field} name="experience" defaultValue={saved?.experience}>
            {Object.entries(s.levels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {s.seasonal}
          <select name="season" defaultValue={saved?.season} className={field}>
            <option value="">{s.any}</option>
            {Object.entries(s.seasons).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {s.interest}
          <select name="interest" defaultValue={saved?.interest} className={field}>
            <option value="">{s.any}</option>
            {Object.entries(s.interests).map(([k, v]) => (
              <option value={k} key={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
        <label>
          {s.preference}
          <input className={field} name="surface" defaultValue={saved?.surface} maxLength={80} />
        </label>
        {(
          [
            ['days', s.days, 1, 60, 1],
            ['hours', s.hours, 0.5, 12, 0.5],
            ['km', s.max, 0.01, 100000, 0.01],
          ] as const
        ).map(([name, label, min, max, step]) => (
          <label key={name}>
            {label}
            <input
              name={name}
              defaultValue={saved?.[name]}
              className={field}
              required
              type="number"
              min={min}
              max={max}
              step={step}
            />
          </label>
        ))}
        <label className="sm:col-span-2">
          <input type="checkbox" checked={fuel} onChange={(e) => enable(e.target.checked)} /> {s.limitFuel}
        </label>
        {fuel &&
          (
            [
              ['fuelBudget', s.cap, 100000000],
              ['price', s.price, 10000],
              ['efficiency', s.economy, 300],
            ] as const
          ).map(([name, label, max]) => (
            <label key={name}>
              {label}
              <input className={field} name={name} required type="number" min="0.01" max={max} step="0.01" />
            </label>
          ))}
        <div className="sm:col-span-2">
          <Button type="submit">{s.find}</Button>
          {signedIn && (
            <Button variant="secondary" type="submit" value="save" disabled={busy}>
              {s.savePrefs}
            </Button>
          )}
          <Button type="reset" variant="quiet">
            {s.clearPreferences}
          </Button>
        </div>
      </form>
      {params && (
        <>
          {q.isPending && <p role="status">{s.loading}</p>}
          {q.isError && <StatusPanel kind="error" error={q.error} onRetry={() => void q.refetch()} />}
          {q.data && (
            <p role="status" className="my-3">
              {q.data.data.length ? s.rank + ' ' + q.data.version : s.noMatches}
            </p>
          )}
          {q.data?.data.map((m) => (
            <section key={m.id} className="mb-5">
              <Summary road={m} />
              <p>
                {s.interest} · {m.interests.map((i) => s.interests[i]).join(', ') || s.unknown}
              </p>
              <p>
                {s.seasonal} · {m.seasons.map((i) => s.seasons[i]).join(', ') || s.unlisted}
              </p>
              <p>
                {s.origin} · {m.origin} · {s.score} {m.score}/100
              </p>
              <p>
                {s.surface} · {m.surfaces.join(', ') || s.unknown} {m.surfaceMatch === false && s.mismatch}
              </p>
              <p>
                {s.recent} {Math.round(100 * m.covered)}% · {s.latest} {m.reported ?? s.unknown}
              </p>
              {m.fuel !== null && (
                <p>
                  {s.fuelMoney} {m.fuel.toFixed(2)}
                </p>
              )}
              {toggle(m)}
              <Link className="underline" to={'/trips?route=' + m.slug}>
                {s.useRoute}
              </Link>
            </section>
          ))}
        </>
      )}
    </details>
  );
}
