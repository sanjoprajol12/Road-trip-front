import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { StrictMode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import { captureLinkToken, takeLinkToken } from '../../features/account/link-token';
import { UnconfirmedBanner } from '../../features/account/UnconfirmedBanner';
import { err, json, mockApi, renderAt } from '../../test/render';
import { Component as VerifyEmailPage } from './VerifyEmailPage';

// S1.4-P3: the email confirmation page and the unconfirmed-rider banner.
const TOKEN = 'abcdefghijklmnopqrstuvwxyz012345';
const rider = (emailVerified: boolean) => ({
  id: '0192f0c8-3333-7000-8000-00000000000c',
  email: 'pema@example.test',
  displayName: 'Pema Sherpa',
  username: null,
  emailVerified,
  status: 'active',
  locale: 'en',
});
const session =
  (r: object | null, csrf: string | null = r ? 'c1' : null) =>
  () =>
    json(200, { data: { rider: r, csrfToken: csrf } });
const VERIFY = 'POST /auth/email/verify';
const RESEND = 'POST /auth/email/resend';
const ok = () => json(200, { data: { status: 'ok' } });

/** Arrives on the page from the email link: the token is captured before rendering, as in main.tsx. */
function arriveWithLink() {
  window.history.replaceState(null, '', `/verify-email#token=${TOKEN}`);
  captureLinkToken();
}

afterEach(() => {
  takeLinkToken('/verify-email'); // nothing left over for the next test
  window.history.replaceState(null, '', '/');
});

describe('VerifyEmailPage (S1.4-P3)', () => {
  it('sends the token once (even under StrictMode), with the CSRF token, and confirms', async () => {
    arriveWithLink();
    expect(window.location.hash).toBe('');
    const calls = mockApi({
      'GET /auth/session': [session(rider(false)), session(rider(true), 'c2')],
      [VERIFY]: ok,
    });
    renderAt(
      '/verify-email',
      <StrictMode>
        <VerifyEmailPage />
      </StrictMode>,
    );
    expect(await screen.findByText('Email address confirmed')).toBeInTheDocument();
    const posts = calls.filter((c) => c.key === VERIFY);
    expect(posts).toHaveLength(1);
    expect(posts[0]!.body).toEqual({ token: TOKEN });
    expect((posts[0]!.init.headers as Record<string, string>)['X-CSRF-Token']).toBe('c1');
    // The session is read again (the API rotated it for this rider).
    expect(calls.filter((c) => c.key === 'GET /auth/session').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByRole('link', { name: 'Go to the home page' })).toBeInTheDocument();
    expect(document.body.innerHTML).not.toContain(TOKEN);
  });

  it('confirms for a guest too, and offers sign-in', async () => {
    arriveWithLink();
    const calls = mockApi({ 'GET /auth/session': session(null), [VERIFY]: ok });
    renderAt('/verify-email', <VerifyEmailPage />);
    expect(await screen.findByText('Email address confirmed')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in');
    expect(
      (calls.find((c) => c.key === VERIFY)!.init.headers as Record<string, string>)['X-CSRF-Token'],
    ).toBeUndefined();
  });

  it('explains a used or expired link; a guest is sent to sign in to ask for a new one', async () => {
    arriveWithLink();
    mockApi({ 'GET /auth/session': session(null), [VERIFY]: () => err(400, 'invalid_token') });
    renderAt('/verify-email', <VerifyEmailPage />);
    expect(await screen.findByText('This link cannot be used')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in to ask for a new link.' })).toHaveAttribute(
      'href',
      '/sign-in?next=%2Fverify-email',
    );
  });

  it('lets a signed-in, unconfirmed rider ask for a new link after a refused one', async () => {
    arriveWithLink();
    const calls = mockApi({
      'GET /auth/session': session(rider(false)),
      [VERIFY]: () => err(400, 'invalid_token'),
      [RESEND]: () => json(202, { data: { status: 'check_email' } }),
    });
    renderAt('/verify-email', <VerifyEmailPage />);
    await screen.findByText('This link cannot be used');
    await userEvent.click(screen.getByRole('button', { name: 'Send a new link' }));
    expect(
      await screen.findByText('A new link is on its way to pema@example.test. Earlier links no longer work.'),
    ).toBeInTheDocument();
    expect(
      (calls.find((c) => c.key === RESEND)!.init.headers as Record<string, string>)['X-CSRF-Token'],
    ).toBe('c1');
  });

  it('says to open the email link when the page is opened without one, and sends nothing', async () => {
    const calls = mockApi({ 'GET /auth/session': session(null) });
    renderAt('/verify-email', <VerifyEmailPage />);
    expect(await screen.findByText('Open the link from your email')).toBeInTheDocument();
    expect(calls.some((c) => c.key === VERIFY)).toBe(false);
  });

  it('explains an unreachable server', async () => {
    arriveWithLink();
    mockApi({
      'GET /auth/session': session(null),
      [VERIFY]: () => Promise.reject(new TypeError('offline')) as never,
    });
    renderAt('/verify-email', <VerifyEmailPage />);
    expect(await screen.findByText('The server could not be reached')).toBeInTheDocument();
  });
});

describe('UnconfirmedBanner (S1.4-P3)', () => {
  it('shows a signed-in, unconfirmed rider what they cannot do, with a new-link button', async () => {
    mockApi({
      'GET /auth/session': session(rider(false)),
      [RESEND]: [() => err(429, 'rate_limited'), () => json(202, { data: { status: 'check_email' } })],
    });
    renderAt('/', <UnconfirmedBanner />);
    const banner = await screen.findByRole('region', { name: 'Email confirmation' });
    expect(banner).toHaveTextContent('Until you do, you can read but not post or change anything.');
    expect(banner).toHaveTextContent('pema@example.test');
    await userEvent.click(within(banner).getByRole('button', { name: 'Send a new link' }));
    expect(await within(banner).findByRole('status')).toHaveTextContent('Too many attempts');
    await userEvent.click(within(banner).getByRole('button', { name: 'Send a new link' }));
    expect(await within(banner).findByText(/A new link is on its way/)).toBeInTheDocument();
  });

  it('is not shown to a confirmed rider or a guest', async () => {
    mockApi({ 'GET /auth/session': [session(rider(true)), session(null)] });
    renderAt('/', <UnconfirmedBanner />);
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByRole('region', { name: 'Email confirmation' })).toBeNull();
  });
});
