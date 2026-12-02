import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, signInThroughApi } from './helpers';

// S1.4-P1 against the real API over HTTP: the header's account state and sign-out. (The email path through
// Mailpit is proven by the sign-up journey, S1.4-P2.)

// Traces, videos and screenshots could capture the password: off for this file.
test.use({ trace: 'off', video: 'off', screenshot: 'off' });

test('header: a guest sees Sign in and Create an account', async ({ page }, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Site' });
  await expect(nav.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/sign-in');
  await expect(nav.getByRole('link', { name: 'Create an account' })).toHaveAttribute('href', '/sign-up');
  await fits(page);
  await axe(page);
  // Keyboard: the skip link comes first and moves focus to the main content.
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
});

test('header: a signed-in rider sees their name and can sign out', async ({ page }, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  // A fixture rider (S1.4-P2: registrations are kept for the sign-up journey, 5 per hour per IP).
  const f = riderSet(info);
  const rider = f.riders.header;
  await signInThroughApi(page, rider.email, f.password);

  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Site' });
  await expect(nav.getByText(`Signed in as ${rider.displayName}`)).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Sign in' })).toHaveCount(0);
  await expect(page.getByText(rider.email)).toHaveCount(0); // the email is never shown in the header
  await fits(page);
  await axe(page);

  await nav.getByRole('button', { name: 'Sign out' }).click();
  await expect(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();
  // The session ended on the server, not only on screen.
  const state = await (await page.request.get('/api/v1/auth/session')).json();
  expect(state.data.rider).toBeNull();
});
