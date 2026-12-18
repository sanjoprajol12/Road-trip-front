import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { err, json, mockApi, renderAt } from '../../test/render';
import { Component as AccountPage } from './AccountPage';

// S1.4-P6: the profile (J3, D1).
const rider = {
  id: '0192f0c8-3333-7000-8000-00000000000c',
  email: 'pema@example.test',
  displayName: 'Pema Sherpa',
  username: null,
  emailVerified: true,
  status: 'active',
  locale: 'en',
};
const signedIn = () => json(200, { data: { rider, csrfToken: 'c1' } });
const guest = () => json(200, { data: { rider: null, csrfToken: null } });
const profile =
  (over: object = {}) =>
  () =>
    json(200, {
      data: {
        displayName: 'Pema Sherpa',
        username: null,
        homeCity: 'Pokhara',
        bio: null,
        locale: 'en',
        ...over,
      },
    });
const PATCH = 'PATCH /me/profile';
// S1.4-P9: the Sign-in activity section reads the attempts.
const activity = () =>
  json(200, { data: [{ occurredAt: '2026-12-06T04:00:00.000Z', outcome: 'success', userAgent: null }] });
// S1.4-P8: the Devices section on the same page reads the sessions list.
const devices = () =>
  json(200, {
    data: [
      {
        id: 'a'.repeat(64),
        current: true,
        createdAt: '2026-12-06T04:00:00.000Z',
        lastSeenAt: '2026-12-06T04:00:00.000Z',
        userAgent: null,
      },
    ],
  });

describe('AccountPage profile (S1.4-P6)', () => {
  it('sends a guest to sign-in and back here afterwards, without asking for the profile', async () => {
    const calls = mockApi({ 'GET /auth/session': guest });
    const { router } = renderAt('/account', <AccountPage />);
    expect(await screen.findByText('at:sign-in')).toBeInTheDocument();
    expect(router.state.location.search).toBe(`?next=${encodeURIComponent('/account')}`);
    expect(calls.some((c) => c.key === 'GET /me/profile')).toBe(false);
    expect(calls.some((c) => c.key.startsWith('GET /me/'))).toBe(false); // nor devices or activity
  });

  it('shows the profile, with the email only to the rider and no language setting', async () => {
    mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': profile(),
    });
    renderAt('/account', <AccountPage />);
    expect(await screen.findByLabelText('Display name')).toHaveValue('Pema Sherpa');
    expect(screen.getByLabelText('Username (optional)')).toHaveValue('');
    expect(screen.getByLabelText('Home city (optional)')).toHaveValue('Pokhara');
    expect(screen.getByLabelText('About you (optional)')).toHaveValue('');
    expect(screen.getByText('pema@example.test')).toBeInTheDocument();
    expect(screen.getByText('Only you can see this.')).toBeInTheDocument();
    expect(screen.queryByLabelText(/language/i)).toBeNull();
  });

  it('checks the fields before sending, with a summary that links to each field', async () => {
    const calls = mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': profile(),
    });
    renderAt('/account', <AccountPage />);
    await userEvent.clear(await screen.findByLabelText('Display name'));
    await userEvent.type(screen.getByLabelText('Username (optional)'), 'Pema Rides');
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    for (const m of ['Enter your name.', 'Use 3 to 30 lower-case letters, numbers or _.'])
      expect(screen.getByRole('link', { name: m })).toBeInTheDocument();
    expect(screen.getByLabelText('Username (optional)')).toHaveAttribute('aria-invalid', 'true');
    expect(calls.some((c) => c.key === PATCH)).toBe(false);
  });

  it('adds no error line when Save is pressed straight after typing, but does on Tab (F-1)', async () => {
    mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': profile(),
    });
    renderAt('/account', <AccountPage />);
    const username = await screen.findByLabelText('Username (optional)');
    await userEvent.type(username, 'Not Valid');
    // The press that moves focus away: no error line yet, so the button does not move under the pointer.
    fireEvent.pointerDown(screen.getByRole('button', { name: 'Save profile' }));
    fireEvent.blur(username);
    expect(username).not.toHaveAttribute('aria-invalid');
    // Leaving the field by keyboard shows the error at once.
    await userEvent.click(username);
    await userEvent.tab();
    expect(username).toHaveAttribute('aria-invalid', 'true');
    expect(screen.queryByRole('link', { name: 'Use 3 to 30 lower-case letters, numbers or _.' })).toBeNull();
  });

  it('saves the trimmed values, empty ones as none, and shows the new name in the session', async () => {
    const calls = mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': profile(),
      [PATCH]: () =>
        json(200, {
          data: {
            displayName: 'Pema S',
            username: 'pema_rides',
            homeCity: null,
            bio: 'Rides a 390.',
            locale: 'en',
          },
        }),
    });
    renderAt('/account', <AccountPage />);
    const name = await screen.findByLabelText('Display name');
    await userEvent.clear(name);
    await userEvent.type(name, '  Pema S ');
    await userEvent.type(screen.getByLabelText('Username (optional)'), ' pema_rides ');
    await userEvent.clear(screen.getByLabelText('Home city (optional)'));
    await userEvent.type(screen.getByLabelText('About you (optional)'), 'Rides a 390.');
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByText('Profile saved.')).toBeInTheDocument();
    const patch = calls.find((c) => c.key === PATCH)!;
    expect(patch.body).toEqual({
      displayName: 'Pema S',
      username: 'pema_rides',
      homeCity: null,
      bio: 'Rides a 390.',
    });
    expect((patch.init.headers as Record<string, string>)['X-CSRF-Token']).toBe('c1');
    expect(screen.getByLabelText('Display name')).toHaveValue('Pema S');
    // The session (and so the header's name) is read again after the save.
    const keys = calls.map((c) => c.key);
    expect(keys.lastIndexOf('GET /auth/session')).toBeGreaterThan(keys.indexOf(PATCH));
  });

  it('puts a taken username on its field and keeps what was typed (D1)', async () => {
    mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': profile(),
      [PATCH]: () => err(409, 'conflict', { fields: { username: ['This username is taken.'] } }),
    });
    renderAt('/account', <AccountPage />);
    await userEvent.type(await screen.findByLabelText('Username (optional)'), 'taken_name');
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    await userEvent.click(await screen.findByRole('link', { name: 'This username is taken.' }));
    const username = screen.getByLabelText('Username (optional)');
    expect(username).toHaveFocus();
    expect(username).toHaveAttribute('aria-invalid', 'true');
    expect(username).toHaveValue('taken_name');
    expect(screen.queryByText('Profile saved.')).toBeNull();
  });

  it('explains a failed save without losing what was typed', async () => {
    mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': profile(),
      [PATCH]: () => err(403, 'email_unconfirmed'),
    });
    renderAt('/account', <AccountPage />);
    await userEvent.type(await screen.findByLabelText('About you (optional)'), 'Hello');
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(
      await screen.findByText(
        'Confirm your email address first. Use the link we sent, or ask for a new one.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('About you (optional)')).toHaveValue('Hello');
  });

  it('explains a refused save for a suspended account (G2, S1.4-P10)', async () => {
    mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': profile(),
      [PATCH]: () => err(403, 'account_suspended'),
    });
    renderAt('/account', <AccountPage />);
    await userEvent.type(await screen.findByLabelText('About you (optional)'), 'Hello');
    await userEvent.click(screen.getByRole('button', { name: 'Save profile' }));
    expect(await screen.findByText('This account is suspended and cannot make changes.')).toBeInTheDocument();
    expect(screen.getByLabelText('About you (optional)')).toHaveValue('Hello');
  });

  it('shows the Devices section with this device', async () => {
    mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': profile(),
    });
    renderAt('/account/:section?', <AccountPage />, ['/account/devices']);
    const region = await screen.findByRole('region', { name: 'Devices' });
    expect(await within(region).findByText('This device')).toBeInTheDocument();
    expect(within(region).getByText('You are not signed in anywhere else.')).toBeInTheDocument();
  });

  it('shows the Sign-in activity section', async () => {
    mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': profile(),
    });
    renderAt('/account/:section?', <AccountPage />, ['/account/activity']);
    const region = await screen.findByRole('region', { name: 'Sign-in activity' });
    expect(await within(region).findByText('Signed in')).toBeInTheDocument();
  });

  it('shows a profile that cannot be loaded, with Try again', async () => {
    mockApi({
      'GET /auth/session': signedIn,
      'GET /me/sessions': devices,
      'GET /me/login-activity': activity,
      'GET /me/profile': [() => err(500, 'internal_error'), profile()],
    });
    renderAt('/account', <AccountPage />);
    expect(await screen.findByText('Something went wrong. Please try again.')).toBeInTheDocument();
    expect(screen.getByText('Reference: req-1')).toBeInTheDocument();
    await userEvent.click(
      within(screen.getByRole('region', { name: 'Profile' })).getByRole('button', { name: 'Try again' }),
    );
    expect(await screen.findByLabelText('Display name')).toHaveValue('Pema Sherpa');
  });
});

it('shows the profile as read-only until email is confirmed', async () => {
  mockApi({
    'GET /auth/session': () =>
      json(200, { data: { rider: { ...rider, emailVerified: false }, csrfToken: 'c1' } }),
    'GET /me/profile': profile(),
  });
  renderAt('/account', <AccountPage />);
  expect(await screen.findByLabelText('Display name')).toHaveAttribute('readonly');
  expect(screen.queryByRole('button', { name: 'Save profile' })).toBeNull();
});
