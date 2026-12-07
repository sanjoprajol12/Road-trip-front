import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { err, json, mockApi, renderAt } from '../../test/render';
import { ActivityList } from './ActivityList';

// S1.4-P9: the last sign-in attempts on this account.
const rider = {
  id: '0192f0c8-3333-7000-8000-00000000000e',
  email: 'pema@example.test',
  displayName: 'Pema Sherpa',
  username: null,
  emailVerified: true,
  status: 'active',
  locale: 'en',
};
const session = () => json(200, { data: { rider, csrfToken: 'c1' } });
const FIREFOX_WIN = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:140.0) Gecko/20100101 Firefox/140.0';
const LIST = 'GET /me/login-activity';
const rows =
  (...data: object[]) =>
  () =>
    json(200, { data });

describe('ActivityList (S1.4-P9)', () => {
  it('lists each attempt in words, with the browser and the time in Nepal time, in the order given', async () => {
    mockApi({
      'GET /auth/session': session,
      [LIST]: rows(
        { occurredAt: '2026-12-06T08:20:00.000Z', outcome: 'success', userAgent: FIREFOX_WIN },
        { occurredAt: '2026-12-06T08:19:00.000Z', outcome: 'bad_credentials', userAgent: FIREFOX_WIN },
        { occurredAt: '2026-12-01T02:00:00.000Z', outcome: 'account_inactive', userAgent: null },
        { occurredAt: '2026-11-30T02:00:00.000Z', outcome: 'something_new', userAgent: 'curl/8.0' },
      ),
    });
    renderAt('/account', <ActivityList />);
    const list = await screen.findByRole('list', { name: 'Recent sign-in attempts' });
    const items = within(list).getAllByRole('listitem');
    expect(items.map((i) => i.textContent)).toEqual([
      'Signed in6 Dec 2026, 14:05 · From Firefox on Windows',
      'Wrong password6 Dec 2026, 14:04 · From Firefox on Windows',
      'Refused: the account was not active1 Dec 2026, 07:45 · From Unknown browser',
      'Sign-in attempt30 Nov 2026, 07:45 · From Unknown browser',
    ]);
    expect(within(items[0]!).getByText('6 Dec 2026, 14:05')).toHaveAttribute(
      'datetime',
      '2026-12-06T08:20:00.000Z',
    );
    // Never the raw user agent.
    expect(document.body.textContent).not.toContain('Gecko');
  });

  it('says when nothing is recorded', async () => {
    mockApi({ 'GET /auth/session': session, [LIST]: rows() });
    renderAt('/account', <ActivityList />);
    expect(await screen.findByText('No sign-in attempts recorded yet.')).toBeInTheDocument();
  });

  it('shows a failed read with Try again', async () => {
    mockApi({
      'GET /auth/session': session,
      [LIST]: [
        () => err(500, 'internal_error'),
        rows({ occurredAt: '2026-12-06T08:20:00.000Z', outcome: 'success', userAgent: null }),
      ],
    });
    renderAt('/account', <ActivityList />);
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Signed in')).toBeInTheDocument();
  });
});
