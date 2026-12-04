import { screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { json, mockApi, renderAt } from '../../test/render';
import { RiderLoginActivity } from './RiderLoginActivity';

it('shows outcomes, browser details as text and Nepal time across midnight', async () => {
  const occurredAt = '2026-12-02T19:00:00Z';
  mockApi({
    'GET /auth/session': () => json(200, { data: { rider: { id: 'rider' }, csrfToken: 'csrf' } }),
    'GET /me/login-activity': () =>
      json(200, {
        data: [
          { occurredAt, outcome: 'bad_credentials', userAgent: '<b>Browser</b>' },
          { occurredAt, outcome: 'future_value', userAgent: null },
        ],
      }),
  });
  renderAt('/account', <RiderLoginActivity />);
  expect(await screen.findByText('Incorrect password')).toBeInTheDocument();
  expect(screen.getByText('<b>Browser</b>').querySelector('b')).toBeNull();
  expect(screen.getByText('Unknown result')).toBeInTheDocument();
  const time = screen.getAllByText(/3 Dec 2026/)[0];
  expect(time).toHaveAttribute('datetime', occurredAt);
  expect(time).toHaveTextContent(/00:45/);
});
