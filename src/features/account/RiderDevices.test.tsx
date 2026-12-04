import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { json, mockApi, renderAt } from '../../test/render';
import { RiderDevices } from './RiderDevices';

it('keeps the current device and confirms individual and bulk revocations', async () => {
  const session = { createdAt: '2026-12-02T19:00:00Z', lastSeenAt: '2026-12-02T19:00:00Z' };
  let devices = [
    { ...session, id: 'current', current: true, userAgent: 'Current browser' },
    { ...session, id: 'one', current: false, userAgent: 'First browser' },
    { ...session, id: 'two', current: false, userAgent: 'Second browser' },
  ];
  const calls = mockApi({
    'GET /auth/session': () => json(200, { data: { rider: { id: 'rider' }, csrfToken: 'csrf' } }),
    'GET /me/sessions': () => json(200, { data: devices }),
    'DELETE /me/sessions/one': () => {
      devices = devices.filter(({ id }) => id !== 'one');
      return json(204, null);
    },
    'DELETE /me/sessions/others': () => {
      devices = devices.filter(({ current }) => current);
      return json(204, null);
    },
  });
  const user = userEvent.setup();
  renderAt('/account', <RiderDevices />);
  await screen.findByText('This device');
  await user.click(screen.getAllByRole('button', { name: 'Sign out this device' })[0]!);
  const dialog = screen.getByRole('dialog');
  expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
  await user.click(within(dialog).getByRole('button', { name: 'Sign out' }));
  await screen.findByText('Device signed out.');
  expect(screen.queryByText('First browser')).not.toBeInTheDocument();
  await user.click(screen.getByRole('button', { name: 'Sign out other devices' }));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Sign out' }));
  await screen.findByText('Other devices signed out.');
  expect(screen.queryByText('Second browser')).not.toBeInTheDocument();
  expect(screen.getByText('This device')).toBeInTheDocument();
  expect(calls.filter(({ key }) => key.startsWith('DELETE')).map(({ init }) => init.headers)).toEqual([
    expect.objectContaining({ 'X-CSRF-Token': 'csrf' }),
    expect.objectContaining({ 'X-CSRF-Token': 'csrf' }),
  ]);
});
