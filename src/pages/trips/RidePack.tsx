import { expenses } from './expenses';
import { estimate } from './fuelEstimate';
import { offlineMaps, RouteChanged } from './offlineMaps';
import { useState, type FormEvent } from 'react';
import { Button } from '../../components/Button';
import type { components } from '../../lib/api/schema';
import { travel as s } from '../../i18n/travel';
import { apiGet } from '../../lib/api/client';
type Trip = components['schemas']['Trip'];

async function prepare() {
  const reg = await navigator.serviceWorker.register('/ride-pack/sw.js', { scope: '/ride-pack/' });
  if (reg.active && !reg.installing && !reg.waiting) return;
  const worker = reg.installing ?? reg.waiting;
  if (!worker) throw new Error();
  await new Promise<void>((resolve, reject) => {
    const check = () => {
      if (worker.state === 'activated') resolve();
      if (worker.state === 'redundant') reject(new Error());
    };
    worker.addEventListener('statechange', check);
    check();
  });
}
async function store(id: string, password: string) {
  await prepare();
  const { data: t } = await apiGet<{ data: Trip }>('/me/trips/' + id);
  const maps = await offlineMaps(t);
  if (maps.length) {
    const { data: latest } = await apiGet<{ data: Trip }>('/me/trips/' + id);
    if (latest.version !== t.version || latest.routes.length !== t.routes.length) throw new RouteChanged();
  }
  const synced = Date.now();
  const bytes = new TextEncoder().encode(
    JSON.stringify({
      format: 1,
      synced,
      name: t.name,
      start: t.start,
      end: t.end,
      plan: t.plan,
      routes: t.routes,
      maps,
      costs: expenses(t.plan),
      estimate: estimate(t.plan.fuel),
      version: t.version,
    }),
  );
  const salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, [
    'deriveKey',
  ]);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: 600000, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt'],
  );
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, bytes);
  await new Promise<void>((resolve, reject) => {
    const open = indexedDB.open('mrn-private-packs', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('packs', { keyPath: 'id' });
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction('packs', 'readwrite');
      tx.objectStore('packs').put({ id, synced, salt, iv, sealed });
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export function RidePack({ id }: { id: string }) {
  const [busy, pending] = useState(false),
    [message, notify] = useState('');
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    pending(true);
    notify('');
    const form = e.currentTarget;
    const pass = String(new FormData(form).get('pass'));
    form.reset();
    try {
      await store(id, pass);
      notify(s.ready);
    } catch (e) {
      notify(e instanceof RouteChanged ? s.changedPack : e instanceof RangeError ? s.tooLarge : s.failed);
    } finally {
      pending(false);
    }
  }
  return (
    <section className="mt-6 max-w-xl border-t border-line pt-5">
      <h2 className="font-display text-2xl font-semibold">{s.offlineTitle}</h2>
      <p className="my-3">{s.packHint}</p>
      <form className="grid gap-3" onSubmit={save}>
        <label>
          {s.pass}
          <input
            className="mt-1 block w-full rounded-sm border p-2"
            type="password"
            name="pass"
            required
            minLength={12}
            maxLength={128}
            autoComplete="new-password"
          />
        </label>
        <Button type="submit" variant="secondary" busy={busy}>
          {s.store}
        </Button>
      </form>
      <p role="status">{message}</p>
      <a
        className="inline-flex min-h-11 items-center text-crimson-deep underline"
        href="/ride-pack/index.html"
      >
        {s.open}
      </a>
    </section>
  );
}
