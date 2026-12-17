import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { mockApi, json, renderAt } from '../test/render';
import { MaintenanceGate } from './MaintenanceGate';
import { capturePreview } from '../app/preview';

it('holds back account requests until maintenance ends', async () => {
  const calls = mockApi({
    'GET /site': [true, false].map((maintenance) => () => json(200, { data: { name: 'Ride', maintenance } })),
    'GET /auth/session': () => json(200, { data: { rider: null } }),
  });
  renderAt('/', <MaintenanceGate />);
  await screen.findByText('We’re updating the site');
  expect(calls.map((c) => c.key)).toEqual(['GET /site']);
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await screen.findByRole('link', { name: 'Sign in' });
});
it('strips the link fragment before sending the preview credential on reads', async () => {
  const token = String(Date.now() + 600000) + '.' + 'a'.repeat(43);
  window.history.replaceState(null, '', '/#preview=' + token);
  capturePreview();
  expect(location.hash).toBe('');
  const calls = mockApi({
    'GET /site': () => json(200, { data: { maintenance: true, preview: true } }),
    'GET /auth/session': () => json(200, { data: { rider: null } }),
  });
  renderAt('/', <MaintenanceGate />);
  await screen.findByText('Maintenance preview. Changes are disabled.');
  expect(new Headers(calls[0]?.init.headers).get('Authorization')).toBe('Bearer ' + token);
});
