import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { err, json, mockApi, renderAt } from '../../test/render';
import { Component as SignUpPage } from './SignUpPage';

// S1.4-P2: sign up.
const guest = () => json(200, { data: { rider: null, csrfToken: null } });
const accepted = () => json(202, { data: { status: 'check_email' } });
const REGISTER = 'POST /auth/register';

async function fill(name: string, email: string, password: string) {
  await userEvent.type(screen.getByLabelText('Your name'), name);
  await userEvent.type(screen.getByLabelText('Email address'), email);
  await userEvent.type(screen.getByLabelText('Choose a password'), password);
}

describe('SignUpPage (S1.4-P2)', () => {
  it('checks the fields before sending, with a summary that links to each field', async () => {
    const calls = mockApi({ 'GET /auth/session': guest });
    renderAt('/sign-up', <SignUpPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Create an account' })).toBeInTheDocument();
    await userEvent.click(await screen.findByRole('button', { name: 'Create account' }));
    for (const m of ['Enter your name.', 'Enter your email address.', 'Choose a password.'])
      expect(screen.getByRole('link', { name: m })).toBeInTheDocument();
    await fill('A', 'not-an-email', 'too short');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    for (const m of ['Use 2 to 60 characters.', 'Enter a valid email address.', 'Use 12 to 128 characters.'])
      expect(screen.getByRole('link', { name: m })).toBeInTheDocument();
    expect(screen.getByLabelText('Email address')).toHaveAttribute('aria-invalid', 'true');
    expect(calls.some((c) => c.key === REGISTER)).toBe(false);
  });

  it('sends the trimmed details and shows "check your email", clearing the password', async () => {
    const calls = mockApi({ 'GET /auth/session': guest, [REGISTER]: accepted });
    renderAt('/sign-up', <SignUpPage />);
    await screen.findByRole('button', { name: 'Create account' });
    await fill('  Pema Sherpa ', ' pema@example.test ', 'a long enough passphrase');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    const heading = await screen.findByRole('heading', { name: 'Check your email' });
    expect(heading).toHaveFocus();
    expect(
      screen.getByText('We sent a message to pema@example.test. Open the link in it to continue.'),
    ).toBeInTheDocument();
    expect(calls.find((c) => c.key === REGISTER)!.body).toEqual({
      displayName: 'Pema Sherpa',
      email: 'pema@example.test',
      password: 'a long enough passphrase',
    });
    expect(screen.queryByLabelText('Choose a password')).toBeNull();
  });

  it('local demo mode: says no email was sent and offers sign-in (RIDER_EMAIL_VERIFICATION_MODE)', async () => {
    mockApi({
      'GET /auth/session': guest,
      [REGISTER]: () => json(202, { data: { status: 'sign_in_now' } }),
    });
    renderAt('/sign-up', <SignUpPage />);
    await screen.findByRole('button', { name: 'Create account' });
    await fill('Pema Sherpa', 'pema@example.test', 'a long enough passphrase');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(await screen.findByRole('heading', { name: 'Account ready: sign in' })).toHaveFocus();
    expect(screen.getByText(/no confirmation email was sent to pema@example.test/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in');
    expect(screen.queryByText('Check your email')).toBeNull();
  });

  it('gives exactly the same answer for an address that already has an account (D2)', async () => {
    // The API answers 202 in both cases; the page cannot and does not tell them apart.
    const texts: string[] = [];
    for (const email of ['new@example.test', 'existing@example.test']) {
      mockApi({ 'GET /auth/session': guest, [REGISTER]: accepted });
      const { unmount } = renderAtWithUnmount();
      await screen.findByRole('button', { name: 'Create account' });
      await fill('Pema Sherpa', email, 'a long enough passphrase');
      await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
      await screen.findByRole('heading', { name: 'Check your email' });
      texts.push(document.querySelector('main')!.textContent!.replace(email, '<email>'));
      unmount();
    }
    expect(texts[0]).toBe(texts[1]);
  });

  it('shows the API’s password refusal (for example a breached password) on its field', async () => {
    mockApi({
      'GET /auth/session': guest,
      [REGISTER]: () =>
        err(400, 'validation_failed', {
          fields: { password: ['This password has appeared in a data breach. Choose another one.'] },
        }),
    });
    renderAt('/sign-up', <SignUpPage />);
    await screen.findByRole('button', { name: 'Create account' });
    await fill('Pema Sherpa', 'pema@example.test', 'password password');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(
      await screen.findByRole('link', {
        name: 'This password has appeared in a data breach. Choose another one.',
      }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Choose a password')).toHaveAttribute('aria-invalid', 'true');
  });

  it('explains too many attempts and an unreachable server without losing what was typed', async () => {
    mockApi({
      'GET /auth/session': guest,
      [REGISTER]: [() => err(429, 'rate_limited'), () => Promise.reject(new TypeError('offline')) as never],
    });
    renderAt('/sign-up', <SignUpPage />);
    await screen.findByRole('button', { name: 'Create account' });
    await fill('Pema Sherpa', 'pema@example.test', 'a long enough passphrase');
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(
      await screen.findByText('Too many attempts. Please wait a few minutes and try again.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Email address')).toHaveValue('pema@example.test');
    // Second try: the server cannot be reached.
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
    expect(
      await screen.findByText('Could not reach the server. Check your connection and try again.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('Choose a password')).toHaveValue('a long enough passphrase');
  });

  it('tells a signed-in rider they are already signed in', async () => {
    const calls = mockApi({
      'GET /auth/session': () =>
        json(200, {
          data: {
            rider: {
              id: '0192f0c8-3333-7000-8000-00000000000c',
              email: 'pema@example.test',
              displayName: 'Pema Sherpa',
              username: null,
              emailVerified: true,
              status: 'active',
              locale: 'en',
            },
            csrfToken: 'c1',
          },
        }),
    });
    renderAt('/sign-up', <SignUpPage />);
    expect(await screen.findByText('You are already signed in')).toBeInTheDocument();
    expect(screen.queryByLabelText('Choose a password')).toBeNull();
    expect(calls.some((c) => c.key === REGISTER)).toBe(false);
  });
});

function renderAtWithUnmount() {
  renderAt('/sign-up', <SignUpPage />);
  return { unmount: () => document.body.replaceChildren() };
}

it('explains closed registration on direct visits', async () => {
  mockApi({
    'GET /auth/session': guest,
    'GET /site': () => json(200, { data: { registrationOpen: false } }),
  });
  renderAt('/sign-up', <SignUpPage />);
  await screen.findByText('Registration is currently closed.');
  expect(screen.queryByLabelText('Your name')).toBeNull();
});

it('refreshes stale settings when registration closes during sign-up', async () => {
  mockApi({
    'GET /auth/session': guest,
    'GET /site': [true, false].map((registrationOpen) => () => json(200, { data: { registrationOpen } })),
    [REGISTER]: () => err(403, 'registration_closed'),
  });
  renderAt('/sign-up', <SignUpPage />);
  await screen.findByRole('button', { name: 'Create account' });
  await fill('Pema Sherpa', 'pema@example.test', 'a long enough passphrase');
  await userEvent.click(screen.getByRole('button', { name: 'Create account' }));
  expect(await screen.findByRole('status')).toHaveTextContent('Registration is currently closed.');
  expect(screen.queryByLabelText('Your name')).toBeNull();
});
