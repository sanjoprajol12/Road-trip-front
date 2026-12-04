import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { err, json, mockApi, renderAt } from '../../test/render';
import { ChangePasswordForm } from './ChangePasswordForm';

// S1.4-P7: change the password while signed in.
const rider = {
  id: '0192f0c8-3333-7000-8000-00000000000c',
  email: 'pema@example.test',
  displayName: 'Pema Sherpa',
  username: null,
  emailVerified: true,
  status: 'active',
  locale: 'en',
};
const session = (csrf: string) => () => json(200, { data: { rider, csrfToken: csrf } });
const PUT = 'PUT /me/password';
const OLD = 'the old passphrase';
const NEW = 'a brand new passphrase';

async function fill(current: string, next: string) {
  if (current) await userEvent.type(screen.getByLabelText('Current password'), current);
  if (next) await userEvent.type(screen.getByLabelText('New password'), next);
  await userEvent.click(screen.getByRole('button', { name: 'Change password' }));
}

describe('ChangePasswordForm (S1.4-P7)', () => {
  it('checks the fields before sending', async () => {
    const calls = mockApi({ 'GET /auth/session': session('c1') });
    renderAt('/account', <ChangePasswordForm />);
    await screen.findByLabelText('Current password');
    await fill('', '');
    for (const m of ['Enter your current password.', 'Choose a new password.'])
      expect(screen.getByRole('link', { name: m })).toBeInTheDocument();
    await fill(OLD, 'short');
    expect(screen.getByRole('link', { name: 'Use 12 to 128 characters.' })).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText('New password'));
    await fill('', OLD);
    expect(
      screen.getByRole('link', { name: 'Choose a password different from the current one.' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('New password')).toHaveAttribute('aria-invalid', 'true');
    expect(calls.some((c) => c.key === PUT)).toBe(false);
  });

  it('changes the password, clears both fields and uses the new CSRF token at once', async () => {
    const calls = mockApi({
      // The second read of the session fails: the page must already hold the token the change returned.
      'GET /auth/session': [
        session('c1'),
        () => err(500, 'internal_error'),
        () => err(500, 'internal_error'),
      ],
      [PUT]: [() => json(200, { data: { csrfToken: 'c2' } }), () => json(200, { data: { csrfToken: 'c3' } })],
    });
    renderAt('/account', <ChangePasswordForm />);
    await screen.findByLabelText('Current password');
    await fill(OLD, NEW);
    expect(
      await screen.findByText(
        'Password changed. Every other device has been signed out; you are still signed in here.',
      ),
    ).toBeInTheDocument();
    const first = calls.find((c) => c.key === PUT)!;
    expect(first.body).toEqual({ currentPassword: OLD, newPassword: NEW });
    expect((first.init.headers as Record<string, string>)['X-CSRF-Token']).toBe('c1');
    expect(screen.getByLabelText('Current password')).toHaveValue('');
    expect(screen.getByLabelText('New password')).toHaveValue('');
    expect(document.body.textContent).not.toContain(NEW);

    await fill(NEW, `${NEW} again`);
    await screen.findByText(/Password changed/);
    const second = calls.filter((c) => c.key === PUT)[1]!;
    expect((second.init.headers as Record<string, string>)['X-CSRF-Token']).toBe('c2');
  });

  it('puts a wrong current password on its field and empties it, keeping the new one', async () => {
    mockApi({
      'GET /auth/session': session('c1'),
      [PUT]: () =>
        err(400, 'validation_failed', {
          fields: { currentPassword: ['The current password is not correct.'] },
        }),
    });
    renderAt('/account', <ChangePasswordForm />);
    await screen.findByLabelText('Current password');
    await fill('not my password', NEW);
    expect(
      await screen.findByRole('link', { name: 'The current password is not correct.' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Current password')).toHaveValue('');
    expect(screen.getByLabelText('Current password')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('New password')).toHaveValue(NEW);
    expect(screen.queryByText(/Password changed/)).toBeNull();
  });

  it('puts a refused new password (for example a breached one) on its field', async () => {
    mockApi({
      'GET /auth/session': session('c1'),
      [PUT]: () =>
        err(400, 'validation_failed', {
          fields: {
            newPassword: ['This password has appeared in a known data breach. Please choose another.'],
          },
        }),
    });
    renderAt('/account', <ChangePasswordForm />);
    await screen.findByLabelText('Current password');
    await fill(OLD, 'password password');
    expect(
      await screen.findByRole('link', {
        name: 'This password has appeared in a known data breach. Please choose another.',
      }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('New password')).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText('Current password')).toHaveValue(OLD);
  });

  it('explains too many attempts', async () => {
    mockApi({ 'GET /auth/session': session('c1'), [PUT]: () => err(429, 'rate_limited') });
    renderAt('/account', <ChangePasswordForm />);
    await screen.findByLabelText('Current password');
    await fill(OLD, NEW);
    expect(
      await screen.findByText('Too many attempts. Please wait a few minutes and try again.'),
    ).toBeInTheDocument();
  });
});
