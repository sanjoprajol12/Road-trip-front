import { useSiteTime } from '../site/hooks/useSiteTime';
import { useQueryClient } from '@tanstack/react-query';
import { Monitor, Smartphone } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { StatusPanel } from '../../components/StatusPanel';
import { errorText, t } from '../../i18n/en';
import { ApiError } from '../../lib/api/client';
import { deviceName, isPhone } from './devices';
import { accountApi, refreshSession, useDevices, useRiderSession, type Device } from './session';

// Devices (S1.4-P8, D1): where this rider is signed in, from GET /me/sessions, read fresh when the page opens.
// This device is marked and signs out with the header's Sign out; any other device signs out with
// DELETE /me/sessions/:id, and all of them at once with DELETE /me/sessions/others. Each asks first. A device
// that is already gone (404) is reported as such and the list is read again. The API decides; the page shows.

type Ask = { kind: 'one'; device: Device } | { kind: 'others'; count: number };

export function DevicesList() {
  const devices = useDevices();
  if (devices.isPending) return <StatusPanel kind="loading" message={t.devices.loading} />;
  if (devices.isError)
    return <StatusPanel kind="error" error={devices.error} onRetry={() => void devices.refetch()} />;
  return <Devices list={devices.data} reload={() => devices.refetch()} />;
}

function Devices({ list, reload }: { list: Device[]; reload: () => Promise<unknown> }) {
  const formatTime = useSiteTime();
  const session = useRiderSession();
  const client = useQueryClient();
  const [ask, setAsk] = useState<Ask | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState('');
  // This device first, then the most recently active.
  const sorted = [...list].sort(
    (a, b) => Number(b.current) - Number(a.current) || b.lastSeenAt.localeCompare(a.lastSeenAt),
  );
  const others = list.filter((d) => !d.current).length;

  async function confirm() {
    if (!ask) return;
    setBusy(true);
    setError(null);
    const csrf = session.data?.csrfToken ?? null;
    try {
      if (ask.kind === 'one') await accountApi.signOutDevice(ask.device.id, csrf);
      else await accountApi.signOutOtherDevices(csrf);
      setDone(ask.kind === 'one' ? t.devices.doneOne : t.devices.doneOthers);
      setAsk(null);
    } catch (e) {
      if (ask.kind === 'one' && e instanceof ApiError && e.status === 404) {
        setDone(t.devices.goneOne);
        setAsk(null);
      } else {
        // Signed out meanwhile: the header and the page follow the session.
        if (e instanceof ApiError && e.status === 401) void refreshSession(client).catch(() => undefined);
        setError(errorText(e));
      }
    } finally {
      setBusy(false);
    }
    await reload();
  }

  const name = ask?.kind === 'one' ? deviceName(ask.device.userAgent) : '';
  return (
    <div className="flex flex-col gap-5">
      <ul
        aria-label={t.devices.listLabel}
        className="flex flex-col divide-y divide-line border-y border-line"
      >
        {sorted.map((d) => {
          const label = deviceName(d.userAgent);
          const Icon = isPhone(d.userAgent) ? Smartphone : Monitor;
          return (
            <li key={d.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
              <div className="flex min-w-0 items-start gap-3">
                <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-muted" />
                <div className="min-w-0">
                  <p className="font-semibold break-words">
                    {label}
                    {d.current && (
                      <span className="ml-2 rounded-sm bg-surface-subtle px-2 py-0.5 text-sm font-semibold">
                        {t.devices.thisDevice}
                      </span>
                    )}
                  </p>
                  <p className="text-sm text-muted">{t.devices.signedIn(formatTime(d.createdAt))}</p>
                  <p className="text-sm text-muted">{t.devices.lastActive(formatTime(d.lastSeenAt))}</p>
                  {d.current && <p className="mt-1 text-sm text-muted">{t.devices.thisDeviceNote}</p>}
                </div>
              </div>
              {!d.current && (
                <Button
                  variant="danger"
                  aria-label={t.devices.signOutNamed(label)}
                  onClick={() => {
                    setDone('');
                    setError(null);
                    setAsk({ kind: 'one', device: d });
                  }}
                >
                  {t.devices.signOut}
                </Button>
              )}
            </li>
          );
        })}
      </ul>
      {others > 0 ? (
        <div>
          <Button
            variant="danger"
            onClick={() => {
              setDone('');
              setError(null);
              setAsk({ kind: 'others', count: others });
            }}
          >
            {t.devices.signOutOthers}
          </Button>
        </div>
      ) : (
        <p className="text-muted">{t.devices.onlyThis}</p>
      )}
      <p role="status" className="font-semibold text-success">
        {done}
      </p>
      <Dialog
        open={ask !== null}
        title={ask?.kind === 'others' ? t.devices.confirmOthersTitle : t.devices.confirmOneTitle}
        onCancel={busy ? undefined : () => setAsk(null)}
        actions={
          <>
            <Button variant="secondary" disabled={busy} onClick={() => setAsk(null)}>
              {t.devices.cancel}
            </Button>
            <Button
              variant="dangerFilled"
              busy={busy}
              busyLabel={t.devices.signingOut}
              onClick={() => void confirm()}
            >
              {t.devices.confirm}
            </Button>
          </>
        }
      >
        <p>
          {ask?.kind === 'others'
            ? t.devices.confirmOthers(ask.count)
            : ask
              ? t.devices.confirmOne(name)
              : ''}
        </p>
        {error && (
          <p role="alert" className="mt-3 font-semibold text-danger">
            {error}
          </p>
        )}
      </Dialog>
    </div>
  );
}
