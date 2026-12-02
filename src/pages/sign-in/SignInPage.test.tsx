import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { RequireRider } from '../../features/account/RequireRider';
import { safeNext } from '../../features/account/next-path';
import { err, json, mockApi, renderAt } from '../../test/render';
import { Component as SignInPage } from './SignInPage';

// S1.4-P4: sign in, the safe "next" path, and the account-page guard.
const rider = {
  id: '0192f0c8-3333-7000-8000-00000000000c',
  email: 'pema@example.test',
  displayName: 'Pema Sherpa',
  username: null,
  emailVerified: true,
  status: 'active',
  locale: 'en',
};
const guest = () => json(200, { data: { rider: null, csrfToken: null } });
const signedIn = () => json(200, { data: { rider, csrfToken: 'c2' } });
const LOGIN = 'POST /auth/login';

async function signIn(email: string, password: string) {
  await userEvent.type(screen.getByLabelText('Email address'), email);
  await userEvent.type(screen.getByLabelText('Password'), password);
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('safe next path (S1.4-P4)', () => {
  it('keeps only paths on this site', () => {
    expect(safeNext('/account')).toBe('/account');
    expect(safeNext('/account?tab=devices')).toBe('/account?tab=devices');
    for (const bad of [
      null,
      '',
      'account',
      '//evil.example',
      '/\\evil.example',
      'https://evil.example',
      '/a\\b',
      '/a\nb',
    ])
      expect(safeNext(bad)).toBe('/');
  });
});

describe('SignInPage (S1.4-P4)', () => {
  it('checks the fields, signs in, uses the new session at once and goes home', async () => {
    const calls = mockApi({ 'GET /auth/session': guest, [LOGIN]: signedIn });
    const { client, router } = renderAt('/sign-in', <SignInPage />);
    await userEvent.click(await screen.findByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('link', { name: 'Enter your email address.' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Enter your password.' })).toBeInTheDocument();
    expect(calls.some((c) => c.key === LOGIN)).toBe(false);
    await signIn(' pema@example.test ', 'my passphrase here');
    await screen.findByText('at:home');
    expect(router.state.location.pathname).toBe('/');
    expect(calls.find((c) => c.key === LOGIN)!.body).toEqual({
      email: 'pema@example.test',
      password: 'my passphrase here',
    });
    // The session state comes from the sign-in answer itself (new CSRF token), without another request.
    expect(client.getQueryData(['rider', 'session'])).toEqual({ rider, csrfToken: 'c2' });
    expect(calls.filter((c) => c.key === 'GET /auth/session')).toHaveLength(1);
  });

  it('returns to the page asked for, and never to another site', async () => {
    mockApi({ 'GET /auth/session': guest, [LOGIN]: signedIn });
    const first = renderAt('/sign-in', <SignInPage />, ['/sign-in?next=%2Faccount%3Ftab%3Ddevices']);
    expect(await screen.findByText('Sign in to continue')).toBeInTheDocument();
    await signIn('pema@example.test', 'my passphrase here');
    await screen.findByText('at:other');
    expect(first.router.state.location.pathname + first.router.state.location.search).toBe(
      '/account?tab=devices',
    );
  });

  it('ignores a next path to another site', async () => {
    mockApi({ 'GET /auth/session': guest, [LOGIN]: signedIn });
    const { router } = renderAt('/sign-in', <SignInPage />, ['/sign-in?next=%2F%2Fevil.example']);
    await screen.findByRole('button', { name: 'Sign in' });
    expect(screen.queryByText('Sign in to continue')).toBeNull();
    await signIn('pema@example.test', 'my passphrase here');
    await screen.findByText('at:home');
    expect(router.state.location.pathname).toBe('/');
  });

  it('gives one message for an unknown email and a wrong password, and clears the password', async () => {
    mockApi({ 'GET /auth/session': guest, [LOGIN]: () => err(401, 'invalid_credentials') });
    renderAt('/sign-in', <SignInPage />);
    await screen.findByRole('button', { name: 'Sign in' });
    await signIn('pema@example.test', 'wrong passphrase');
    expect(await screen.findByText('The email or password is not correct.')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toHaveValue('');
    expect(screen.getByLabelText('Email address')).toHaveValue('pema@example.test');
  });

  it('explains a deactivated account and too many attempts', async () => {
    mockApi({
      'GET /auth/session': guest,
      [LOGIN]: [() => err(403, 'account_deactivated'), () => err(429, 'rate_limited')],
    });
    renderAt('/sign-in', <SignInPage />);
    await screen.findByRole('button', { name: 'Sign in' });
    await signIn('pema@example.test', 'right passphrase');
    expect(
      await screen.findByText('This account has been deactivated and cannot be used.'),
    ).toBeInTheDocument();
    // The email stays filled in; the password was cleared after the refusal.
    await userEvent.type(screen.getByLabelText('Password'), 'again passphrase');
    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
    expect(
      await screen.findByText('Too many attempts. Please wait a few minutes and try again.'),
    ).toBeInTheDocument();
  });

  it('links to the password reset and to sign-up, and tells a signed-in rider so', async () => {
    mockApi({ 'GET /auth/session': guest });
    renderAt('/sign-in', <SignInPage />);
    expect(await screen.findByRole('link', { name: 'Forgot your password?' })).toHaveAttribute(
      'href',
      '/forgot-password',
    );
    expect(screen.getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/sign-up');
  });

  it('shows the signed-in notice instead of the form', async () => {
    mockApi({ 'GET /auth/session': signedIn });
    renderAt('/sign-in', <SignInPage />);
    expect(await screen.findByText('You are signed in as Pema Sherpa.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Password')).toBeNull();
  });
});

describe('RequireRider (S1.4-P4)', () => {
  it('sends a guest to sign in with the page to return to', async () => {
    mockApi({ 'GET /auth/session': guest });
    const { router } = renderAt(
      '/account',
      <RequireRider>
        <p>account page</p>
      </RequireRider>,
      ['/account?tab=devices'],
    );
    await screen.findByText('at:sign-in');
    expect(router.state.location.search).toBe(`?next=${encodeURIComponent('/account?tab=devices')}`);
    expect(screen.queryByText('account page')).toBeNull();
  });

  it('shows the page to a signed-in rider', async () => {
    mockApi({ 'GET /auth/session': signedIn });
    renderAt(
      '/account',
      <RequireRider>
        <p>account page</p>
      </RequireRider>,
    );
    expect(await screen.findByText('account page')).toBeInTheDocument();
  });
});
