import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { captureLinkToken, takeLinkToken } from '../../features/account/link-token';
import { err, json, mockApi, renderAt } from '../../test/render';
import { Component as ForgotPasswordPage } from '../forgot-password/ForgotPasswordPage';
import { Component as ResetPasswordPage } from './ResetPasswordPage';

// S1.4-P5: forgot and reset password.
const TOKEN = 'abcdefghijklmnopqrstuvwxyz012345';
const guest = () => json(200, { data: { rider: null, csrfToken: null } });
const FORGOT = 'POST /auth/password/forgot';
const RESET = 'POST /auth/password/reset';
const ok = () => json(200, { data: { status: 'ok' } });

function arriveWithLink() {
  window.history.replaceState(null, '', `/reset-password#token=${TOKEN}`);
  captureLinkToken();
}
afterEach(() => {
  takeLinkToken('/reset-password');
  window.history.replaceState(null, '', '/');
});

describe('ForgotPasswordPage (S1.4-P5)', () => {
  it('checks the address, then gives the same answer for every address (J4)', async () => {
    const texts: string[] = [];
    for (const email of ['known@example.test', 'nobody@example.test']) {
      const calls = mockApi({
        'GET /auth/session': guest,
        [FORGOT]: () => json(202, { data: { status: 'check_email' } }),
      });
      renderAt('/forgot-password', <ForgotPasswordPage />);
      await userEvent.click(screen.getByRole('button', { name: 'Send the link' }));
      expect(screen.getByRole('link', { name: 'Enter your email address.' })).toBeInTheDocument();
      expect(calls.some((c) => c.key === FORGOT)).toBe(false);
      await userEvent.type(screen.getByLabelText('Email address'), ` ${email} `);
      await userEvent.click(screen.getByRole('button', { name: 'Send the link' }));
      expect(await screen.findByRole('heading', { name: 'Check your email' })).toHaveFocus();
      expect(calls.find((c) => c.key === FORGOT)!.body).toEqual({ email });
      texts.push(document.querySelector('main')!.textContent!);
      document.body.replaceChildren();
    }
    expect(texts[0]).toBe(texts[1]);
    expect(texts[0]).not.toContain('example.test');
  });

  it('explains too many attempts', async () => {
    mockApi({ 'GET /auth/session': guest, [FORGOT]: () => err(429, 'rate_limited') });
    renderAt('/forgot-password', <ForgotPasswordPage />);
    await userEvent.type(screen.getByLabelText('Email address'), 'pema@example.test');
    await userEvent.click(screen.getByRole('button', { name: 'Send the link' }));
    expect(
      await screen.findByText('Too many attempts. Please wait a few minutes and try again.'),
    ).toBeInTheDocument();
  });
});

describe('ResetPasswordPage (S1.4-P5)', () => {
  it('takes the token from the link, checks the password, resets and shows the signed-out state', async () => {
    arriveWithLink();
    expect(window.location.hash).toBe('');
    const calls = mockApi({ 'GET /auth/session': guest, [RESET]: ok });
    const { client } = renderAt('/reset-password', <ResetPasswordPage />);
    await userEvent.click(screen.getByRole('button', { name: 'Save the new password' }));
    expect(screen.getByRole('link', { name: 'Choose a password.' })).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('New password'), 'too short');
    await userEvent.click(screen.getByRole('button', { name: 'Save the new password' }));
    expect(screen.getByRole('link', { name: 'Use 12 to 128 characters.' })).toBeInTheDocument();
    expect(calls.some((c) => c.key === RESET)).toBe(false);
    await userEvent.clear(screen.getByLabelText('New password'));
    await userEvent.type(screen.getByLabelText('New password'), 'a long enough new passphrase');
    await userEvent.click(screen.getByRole('button', { name: 'Save the new password' }));
    expect(await screen.findByText('Password changed')).toBeInTheDocument();
    expect(calls.find((c) => c.key === RESET)!.body).toEqual({
      token: TOKEN,
      password: 'a long enough new passphrase',
    });
    expect(client.getQueryData(['rider', 'session'])).toEqual({ rider: null, csrfToken: null });
    expect(screen.getByRole('link', { name: 'Go to sign-in' })).toHaveAttribute('href', '/sign-in');
    expect(document.body.innerHTML).not.toContain(TOKEN);
  });

  it('keeps the token after a refused password, so a corrected one can be sent', async () => {
    arriveWithLink();
    const calls = mockApi({
      'GET /auth/session': guest,
      [RESET]: [
        () =>
          err(400, 'validation_failed', {
            fields: { password: ['This password has appeared in a data breach.'] },
          }),
        ok,
      ],
    });
    renderAt('/reset-password', <ResetPasswordPage />);
    await userEvent.type(screen.getByLabelText('New password'), 'password password');
    await userEvent.click(screen.getByRole('button', { name: 'Save the new password' }));
    expect(
      await screen.findByRole('link', { name: 'This password has appeared in a data breach.' }),
    ).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText('New password'));
    await userEvent.type(screen.getByLabelText('New password'), 'a long enough new passphrase');
    await userEvent.click(screen.getByRole('button', { name: 'Save the new password' }));
    expect(await screen.findByText('Password changed')).toBeInTheDocument();
    expect(calls.filter((c) => c.key === RESET).map((c) => (c.body as { token: string }).token)).toEqual([
      TOKEN,
      TOKEN,
    ]);
  });

  it('explains a used or expired link, with a way to ask for a new one', async () => {
    arriveWithLink();
    mockApi({ 'GET /auth/session': guest, [RESET]: () => err(400, 'invalid_token') });
    renderAt('/reset-password', <ResetPasswordPage />);
    await userEvent.type(screen.getByLabelText('New password'), 'a long enough new passphrase');
    await userEvent.click(screen.getByRole('button', { name: 'Save the new password' }));
    expect(await screen.findByText('This reset link cannot be used')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ask for a new link' })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
  });

  it('says to open the reset link when the page has none', async () => {
    mockApi({ 'GET /auth/session': guest });
    renderAt('/reset-password', <ResetPasswordPage />);
    expect(screen.getByText('Open your reset link')).toBeInTheDocument();
    expect(screen.queryByLabelText('New password')).toBeNull();
  });
});
