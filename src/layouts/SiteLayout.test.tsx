import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { json, mockApi, renderAt } from '../test/render';
import { SiteLayout } from './SiteLayout';

// S1.4-P1: the header shows the account state from GET /auth/session.
const rider = {
  id: '0192f0c8-3333-7000-8000-00000000000c',
  email: 'pema@example.test',
  displayName: 'Pema Sherpa',
  username: 'pema_rides',
  emailVerified: true,
  status: 'active',
  locale: 'en',
};
const session =
  (r: object | null, csrf: string | null = r ? 'c1' : null) =>
  () =>
    json(200, { data: { rider: r, csrfToken: csrf } });

describe('SiteLayout header (S1.4-P1)', () => {
  it('offers a guest Sign in and Create an account, and a skip link', async () => {
    mockApi({ 'GET /auth/session': session(null) });
    renderAt('/', <SiteLayout />);
    const nav = await screen.findByRole('navigation', { name: 'Site' });
    expect(within(nav).getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in');
    expect(within(nav).getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/sign-up');
    expect(screen.getByRole('link', { name: 'Skip to content' })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('link', { name: 'My Ride Nepal' })).toHaveAttribute('href', '/');
    expect(within(nav).queryByRole('button', { name: 'Sign out' })).toBeNull();
    expect(within(nav).queryByRole('link', { name: 'Your account' })).toBeNull();
  });

  it('shows a signed-in rider by name, with Sign out instead of the guest links', async () => {
    mockApi({ 'GET /auth/session': session(rider) });
    renderAt('/', <SiteLayout />);
    const nav = await screen.findByRole('navigation', { name: 'Site' });
    const trigger = within(nav).getByRole('button', { name: 'Signed in as Pema Sherpa' });
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(trigger);
    expect(within(nav).getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Your account' })).toHaveAttribute('href', '/account');
    expect(within(nav).queryByRole('link', { name: 'Sign in' })).toBeNull();
    await userEvent.keyboard('{Escape}');
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    // The email stays private: the header shows only the display name.
    expect(nav).not.toHaveTextContent('pema@example.test');
  });

  it('signs out on the server with the CSRF token, then shows the guest state', async () => {
    const calls = mockApi({
      'GET /auth/session': [session(rider), session(null)],
      'POST /auth/logout': () => json(204, null),
    });
    renderAt('/', <SiteLayout />);
    await userEvent.click(await screen.findByRole('button', { name: /^Signed in as/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    const logout = calls.find((c) => c.key === 'POST /auth/logout')!;
    expect((logout.init.headers as Record<string, string>)['X-CSRF-Token']).toBe('c1');
    expect(calls.filter((c) => c.key === 'GET /auth/session')).toHaveLength(2);
  });

  it('shows the guest state even if the server session had already ended', async () => {
    mockApi({
      'GET /auth/session': [session(rider), session(null)],
      'POST /auth/logout': () => json(401, { error: { code: 'unauthenticated', message: 'x' } }),
    });
    renderAt('/', <SiteLayout />);
    await userEvent.click(await screen.findByRole('button', { name: /^Signed in as/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
    expect(await screen.findByRole('link', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('shows no account links until the session is known', async () => {
    // A session request that has not answered yet.
    let release: () => void = () => undefined;
    vi.spyOn(globalThis, 'fetch').mockImplementation((input) =>
      String(input).endsWith('/site')
        ? Promise.resolve(json(200, { data: { registrationOpen: true } }))
        : new Promise((resolve) => {
            release = () => resolve(session(null)());
          }),
    );
    renderAt('/', <SiteLayout />);
    expect(screen.queryByRole('navigation', { name: 'Site' })).toBeNull();
    release();
    expect(await screen.findByRole('navigation', { name: 'Site' })).toBeInTheDocument();
  });

  it('uses the configured name and hides registration when closed', async () => {
    mockApi({
      'GET /auth/session': session(null),
      'GET /site': () => json(200, { data: { name: 'Ride East', registrationOpen: false } }),
    });
    renderAt('/', <SiteLayout />);
    expect(await screen.findByRole('link', { name: 'Ride East' })).toHaveAttribute('href', '/');
    await screen.findByRole('link', { name: 'Sign in' });
    expect(screen.queryByRole('link', { name: 'Create an account' })).toBeNull();
  });

  it('shows a name as text', async () => {
    mockApi({ 'GET /auth/session': session({ ...rider, displayName: '<b>Bold</b>' }) });
    renderAt('/', <SiteLayout />);
    expect(await screen.findByRole('button', { name: 'Signed in as <b>Bold</b>' })).toBeInTheDocument();
    expect(document.querySelector('b')).toBeNull();
  });
});

it('publishes the chosen navigation order and footer text', async () => {
  mockApi({
    'GET /auth/session': session(null),
    'GET /site': () =>
      json(200, {
        data: {
          name: 'Road book',
          front: {
            labels: { events: 'Rallies', places: 'Stops' },
            navigation: ['events', 'places'],
            copy: { footer: 'Made in Nepal' },
          },
        },
      }),
  });
  renderAt('/', <SiteLayout />);
  expect(await screen.findByText('Made in Nepal')).toBeVisible();
  const links = within(screen.getByRole('navigation', { name: 'Explore Nepal' })).getAllByRole('link');
  expect(links.map((link) => link.textContent)).toEqual(['Rallies', 'Stops']);
});
