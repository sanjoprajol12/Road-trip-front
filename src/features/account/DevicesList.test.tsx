import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { err, json, mockApi, renderAt } from '../../test/render';
import { deviceName, nepalTime } from './devices';
import { DevicesList } from './DevicesList';

// S1.4-P8: the devices where the rider is signed in; sign out one, or every other one.
const rider = {
  id: '0192f0c8-3333-7000-8000-00000000000d',
  email: 'pema@example.test',
  displayName: 'Pema Sherpa',
  username: null,
  emailVerified: true,
  status: 'active',
  locale: 'en',
};
const session = () => json(200, { data: { rider, csrfToken: 'c1' } });
const FIREFOX_WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0';
const CHROME_ANDROID =
  'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0 Mobile Safari/537.36';
const SAFARI_IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1';
const id = (c: string) => c.repeat(64);
const here = {
  id: id('a'),
  current: true,
  createdAt: '2026-12-06T04:00:00.000Z',
  lastSeenAt: '2026-12-06T08:20:00.000Z',
  userAgent: FIREFOX_WIN,
};
const phone = {
  id: id('b'),
  current: false,
  createdAt: '2026-12-01T02:00:00.000Z',
  lastSeenAt: '2026-12-05T12:00:00.000Z',
  userAgent: CHROME_ANDROID,
};
const old = { ...phone, id: id('c'), lastSeenAt: '2026-12-02T12:00:00.000Z', userAgent: null };
const list =
  (...rows: object[]) =>
  () =>
    json(200, { data: rows });
const LIST = 'GET /me/sessions';

describe('deviceName and nepalTime', () => {
  it('names the browser and system, never the raw string', () => {
    expect(deviceName(FIREFOX_WIN)).toBe('Firefox on Windows');
    expect(deviceName(CHROME_ANDROID)).toBe('Chrome on Android');
    expect(deviceName(SAFARI_IPHONE)).toBe('Safari on iOS');
    expect(
      deviceName('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/141.0 Safari/537.36 Edg/141.0'),
    ).toBe('Edge on Windows');
    expect(deviceName('curl/8.0')).toBe('Unknown browser');
    expect(deviceName(null)).toBe('Unknown browser');
  });
  it('shows times in Nepal time (UTC+5:45)', () => {
    expect(nepalTime('2026-12-06T08:20:00.000Z')).toBe('6 Dec 2026, 14:05');
  });
});

describe('DevicesList (S1.4-P8)', () => {
  it('lists this device first and marked, then the others by last activity', async () => {
    mockApi({ 'GET /auth/session': session, [LIST]: list(old, phone, here) });
    renderAt('/account', <DevicesList />);
    const items = within(await screen.findByRole('list', { name: 'Signed-in devices' })).getAllByRole(
      'listitem',
    );
    expect(items.map((i) => i.textContent)).toEqual([
      expect.stringContaining('Firefox on WindowsThis device'),
      expect.stringContaining('Chrome on Android'),
      expect.stringContaining('Unknown browser'),
    ]);
    expect(items[0]).toHaveTextContent('Signed in 6 Dec 2026, 09:45');
    expect(items[0]).toHaveTextContent('Last active 6 Dec 2026, 14:05');
    expect(within(items[0]!).queryByRole('button')).toBeNull();
    expect(items[0]).toHaveTextContent('To sign out here, use Sign out at the top of the page.');
    expect(within(items[1]!).getByRole('button', { name: 'Sign out Chrome on Android' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out every other device' })).toBeInTheDocument();
  });

  it('says when no other device is signed in', async () => {
    mockApi({ 'GET /auth/session': session, [LIST]: list(here) });
    renderAt('/account', <DevicesList />);
    expect(await screen.findByText('You are not signed in anywhere else.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Sign out every other device' })).toBeNull();
  });

  it('signs out one device after asking, sends the CSRF token, and reads the list again', async () => {
    const calls = mockApi({
      'GET /auth/session': session,
      [LIST]: [list(here, phone), list(here)],
      [`DELETE /me/sessions/${phone.id}`]: () => json(204, null),
    });
    renderAt('/account', <DevicesList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign out Chrome on Android' }));
    const dialog = screen.getByRole('dialog', { name: 'Sign out this device?' });
    expect(dialog).toHaveTextContent('Chrome on Android will be signed out.');
    // The safest action has focus first.
    expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
    expect(calls.some((c) => c.key.startsWith('DELETE'))).toBe(false);
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByText('That device has been signed out.')).toBeInTheDocument();
    const del = calls.find((c) => c.key.startsWith('DELETE'))!;
    expect((del.init.headers as Record<string, string>)['X-CSRF-Token']).toBe('c1');
    expect(await screen.findByText('You are not signed in anywhere else.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('cancelling sends nothing', async () => {
    const calls = mockApi({ 'GET /auth/session': session, [LIST]: list(here, phone) });
    renderAt('/account', <DevicesList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign out Chrome on Android' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(calls.some((c) => c.key.startsWith('DELETE'))).toBe(false);
  });

  it('reports a device that was already signed out (404) and reads the list again', async () => {
    mockApi({
      'GET /auth/session': session,
      [LIST]: [list(here, phone), list(here)],
      [`DELETE /me/sessions/${phone.id}`]: () => err(404, 'not_found'),
    });
    renderAt('/account', <DevicesList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign out Chrome on Android' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByText('That device was already signed out.')).toBeInTheDocument();
    expect(await screen.findByText('You are not signed in anywhere else.')).toBeInTheDocument();
  });

  it('signs out every other device after asking how many', async () => {
    const calls = mockApi({
      'GET /auth/session': session,
      [LIST]: [list(here, phone, old), list(here)],
      'DELETE /me/sessions/others': () => json(204, null),
    });
    renderAt('/account', <DevicesList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign out every other device' }));
    const dialog = screen.getByRole('dialog', { name: 'Sign out every other device?' });
    expect(dialog).toHaveTextContent('2 other devices will be signed out. You stay signed in here.');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByText('Every other device has been signed out.')).toBeInTheDocument();
    expect(calls.filter((c) => c.key === 'DELETE /me/sessions/others')).toHaveLength(1);
    expect(await screen.findByText('You are not signed in anywhere else.')).toBeInTheDocument();
  });

  it('keeps the dialog open with the error when the sign-out fails', async () => {
    mockApi({
      'GET /auth/session': session,
      [LIST]: [list(here, phone), list(here, phone)],
      'DELETE /me/sessions/others': () => err(500, 'internal_error'),
    });
    renderAt('/account', <DevicesList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign out every other device' }));
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Something went wrong. Please try again.');
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('shows a failed list with Retry', async () => {
    mockApi({
      'GET /auth/session': session,
      [LIST]: [() => err(500, 'internal_error'), list(here)],
    });
    renderAt('/account', <DevicesList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('You are not signed in anywhere else.')).toBeInTheDocument();
  });
});
