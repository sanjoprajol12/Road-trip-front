import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { err, json, mockApi, renderAt } from '../../test/render';
import { SESSION_KEY } from '../../features/account/session';
import { Component } from './AccountPage';

const rider = {
  id: 'one',
  email: 'rider@example.test',
  displayName: 'Pema Sherpa',
  username: null,
  emailVerified: true,
  status: 'active',
  locale: 'ne',
};
const profile = { displayName: rider.displayName, username: null, homeCity: null, bio: null, locale: 'ne' };
const session = (account: object | null) => () => json(200, { data: { rider: account, csrfToken: 'csrf' } });

it('redirects guests to sign in without requesting a profile', async () => {
  const calls = mockApi({ 'GET /auth/session': session(null) });
  const { router } = renderAt('/account', <Component />);
  await screen.findByText('at:sign-in');
  expect(router.state.location.search).toBe('?next=%2Faccount');
  expect(calls.every((call) => call.key === 'GET /auth/session')).toBe(true);
});

it('shows a duplicate username on the field and saves a corrected profile without posting email or locale', async () => {
  let displayName = rider.displayName;
  const calls = mockApi({
    'GET /auth/session': () => session({ ...rider, displayName })(),
    'GET /me/sessions': () => json(200, { data: [] }),
    'GET /me/login-activity': () => json(200, { data: [] }),
    'GET /me/profile': () => json(200, { data: profile }),
    'PATCH /me/profile': [
      () => err(409, 'conflict', { fields: { username: ['This username is taken.'] } }),
      () => {
        displayName = 'Pema Rai';
        return json(200, { data: { ...profile, displayName, username: 'pema_rai' } });
      },
    ],
  });
  const user = userEvent.setup();
  const { client } = renderAt('/account', <Component />);
  const email = await screen.findByLabelText('Email address');
  expect(email).toHaveValue(rider.email);
  expect(email).toHaveAttribute('readonly');
  const username = screen.getByLabelText('Username');
  await user.type(username, 'taken');
  await user.click(screen.getByRole('button', { name: 'Save profile' }));
  await user.click(await screen.findByRole('link', { name: 'This username is taken.' }));
  expect(username).toHaveFocus();
  expect(username).toHaveAccessibleDescription(/This username is taken/);
  await user.clear(username);
  await user.type(username, 'pema_rai');
  const name = screen.getByLabelText('Display name');
  await user.clear(name);
  await user.type(name, 'Pema Rai');
  await user.click(screen.getByRole('button', { name: 'Save profile' }));
  await screen.findByText('Profile saved.');
  const write = calls.filter((call) => call.key === 'PATCH /me/profile').at(-1);
  expect(write?.body).toEqual({ displayName: 'Pema Rai', username: 'pema_rai', homeCity: null, bio: null });
  expect(write?.init.headers).toMatchObject({ 'X-CSRF-Token': 'csrf' });
  expect(client.getQueryData(SESSION_KEY)).toMatchObject({
    rider: { displayName: 'Pema Rai', locale: 'ne' },
  });
});

it('shows the profile as read-only until email is confirmed', async () => {
  mockApi({
    'GET /auth/session': session({ ...rider, emailVerified: false }),
    'GET /me/sessions': () => json(200, { data: [] }),
    'GET /me/login-activity': () => json(200, { data: [] }),
    'GET /me/profile': () => json(200, { data: profile }),
  });
  renderAt('/account', <Component />);
  expect(await screen.findByLabelText('Display name')).toHaveAttribute('readonly');
  expect(screen.queryByRole('button', { name: 'Save profile' })).toBeNull();
});
