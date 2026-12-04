import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { Button } from '../../components/Button';
import { Dialog } from '../../components/Dialog';
import { StatusPanel } from '../../components/StatusPanel';
import { t } from '../../i18n/en';
import { ApiError, apiGet, apiSend } from '../../lib/api/client';
import type { components } from '../../lib/api/schema';
import { AccountDate } from './AccountDate';
import { useRiderSession } from './session';

type SessionList = components['schemas']['SessionList'];

export function RiderDevices() {
  const session = useRiderSession().data;
  const client = useQueryClient();
  const key = ['rider', 'devices', session?.rider?.id] as const;
  const devices = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => apiGet<SessionList>('/me/sessions', signal),
    enabled: Boolean(session?.rider),
    gcTime: 0,
    retry: false,
  });
  const heading = useRef<HTMLHeadingElement>(null);
  const [target, setTarget] = useState<{ id: string } | 'others'>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<unknown>();
  const [notice, setNotice] = useState('');
  const copy = t.devices;
  const list = devices.data?.data ?? [];

  function choose(next: typeof target) {
    setError(undefined);
    setNotice('');
    setTarget(next);
  }

  async function revoke() {
    if (!target || !session?.rider || busy) return;
    setBusy(true);
    setError(undefined);
    const all = target === 'others';
    try {
      await apiSend<void>(
        'DELETE',
        `/me/sessions/${target === 'others' ? 'others' : encodeURIComponent(target.id)}`,
        undefined,
        session.csrfToken,
      );
    } catch (failure) {
      if (all || !(failure instanceof ApiError) || failure.status !== 404) {
        setError(failure);
        setBusy(false);
        return;
      }
    }

    await client.cancelQueries({ queryKey: key });
    client.setQueryData<SessionList>(
      key,
      (old) =>
        old && {
          data: old.data.filter((device) => (target === 'others' ? device.current : device.id !== target.id)),
        },
    );
    void client.invalidateQueries({ queryKey: key });
    setBusy(false);
    setTarget(undefined);
    setNotice(all ? copy.othersDone : copy.oneDone);
    requestAnimationFrame(() => heading.current?.focus());
  }

  return (
    <section aria-labelledby="devices-title" className="max-w-xl border-t border-line pt-8">
      <h2 id="devices-title" ref={heading} tabIndex={-1} className="text-lg font-semibold">
        {copy.title}
      </h2>
      <p className="mt-1 text-muted">{copy.intro}</p>
      <div className="mt-4">
        {devices.isPending && <StatusPanel kind="loading" message={t.loading} />}
        {devices.isError && (
          <StatusPanel kind="error" error={devices.error} onRetry={() => void devices.refetch()} />
        )}
        {devices.isSuccess && !list.length && <p>{copy.empty}</p>}
        {list.length > 0 && (
          <ul className="divide-y divide-line">
            {list.map((device) => (
              <li key={device.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="font-semibold">{device.current ? copy.current : copy.other}</p>
                  <p className="text-sm break-all text-muted">{device.userAgent || copy.unknown}</p>
                  <p className="text-sm text-muted">
                    {copy.lastSeen} <AccountDate value={device.lastSeenAt} />
                  </p>
                </div>
                {!device.current && (
                  <Button variant="secondary" onClick={() => choose({ id: device.id })}>
                    {copy.one}
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
        {list.some((device) => !device.current) && (
          <Button variant="secondary" onClick={() => choose('others')}>
            {copy.others}
          </Button>
        )}
        <p role="status" className="mt-3 font-semibold text-success">
          {notice}
        </p>
      </div>
      <Dialog
        open={Boolean(target)}
        title={target === 'others' ? copy.others : copy.one}
        onCancel={busy ? undefined : () => choose(undefined)}
        actions={
          <>
            <Button variant="secondary" disabled={busy} onClick={() => choose(undefined)}>
              {copy.cancel}
            </Button>
            <Button busy={busy} busyLabel={copy.working} onClick={() => void revoke()}>
              {copy.confirm}
            </Button>
          </>
        }
      >
        <p>{copy.confirmHelp}</p>
        {error != null && <StatusPanel kind="error" error={error} />}
      </Dialog>
    </section>
  );
}
