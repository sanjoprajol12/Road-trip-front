import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { err, json, mockApi, renderAt } from '../../test/render';
import { ChangePassword } from './ChangePassword';
import { SESSION_KEY } from './session';

it('shows a current password error and applies the rotated CSRF token after a successful retry', async () => {
  const calls = mockApi({
    'GET /auth/session': () => json(200, { data: { rider: { id: 'one' }, csrfToken: 'before' } }),
    'PUT /me/password': [
      () =>
        err(400, 'validation_failed', {
          fields: { currentPassword: ['The current password is not correct.'] },
        }),
      () => json(200, { data: { csrfToken: 'after' } }),
    ],
  });
  const { client } = renderAt('/account', <ChangePassword />);
  const user = userEvent.setup();
  const current = screen.getByLabelText('Current password');
  const next = screen.getByLabelText('New password');
  await user.type(current, 'test current password');
  await user.type(next, 'test replacement password');
  const save = screen.getByRole('button', { name: 'Change password' });
  await user.click(save);
  await screen.findByRole('link', { name: 'The current password is not correct.' });
  expect(current).toHaveAttribute('aria-invalid', 'true');
  await user.clear(current);
  await user.type(current, 'test corrected password');
  await user.click(save);
  await screen.findByText('Password changed. Other devices have been signed out.');
  expect(client.getQueryData(SESSION_KEY)).toMatchObject({ csrfToken: 'after' });
  expect(current).toHaveValue('');
  expect(next).toHaveValue('');
  expect(calls.find((request) => request.key === 'PUT /me/password')?.init.headers).toMatchObject({
    'X-CSRF-Token': 'before',
  });
});
