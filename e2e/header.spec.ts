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
  await expect(nav.getByRole('button', { name: `Signed in as ${rider.displayName}` })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Sign in' })).toHaveCount(0);
  await expect(page.getByText(rider.email)).toHaveCount(0); // the email is never shown in the header
  await fits(page);
  await axe(page);

  await nav.getByRole('button', { name: /^Signed in as/ }).click();
  await nav.getByRole('button', { name: 'Dark', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-color-mode', 'dark');
  await expect(page.getByRole('banner')).toHaveCSS('background-color', 'rgb(22, 39, 51)');
  await fits(page);
  await page.reload();
  await nav.getByRole('button', { name: /^Signed in as/ }).click();
  await expect(nav.getByRole('button', { name: 'Dark', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await nav.getByRole('button', { name: 'Light', exact: true }).click();
  await nav.getByRole('button', { name: 'Sign out' }).click();
  await expect(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();
  // The session ended on the server, not only on screen.
  const state = await (await page.request.get('/api/v1/auth/session')).json();
  expect(state.data.rider).toBeNull();
});

test('a rider can change and restore inbox preferences across reloads', async ({ page }, info) => {
  const f = riderSet(info);
  await signInThroughApi(page, f.riders.inboxprefs.email, f.password);
  await page.goto('/account');
  await page
    .getByRole('navigation', { name: 'Account sections' })
    .getByRole('link', { name: 'Notifications', exact: true })
    .click();
  const title = page.getByText('Notification preferences', { exact: true });
  await title.click();
  const road = page.getByLabel('Road reports I flag');
  const services = page.getByLabel('Service observations I flag');
  await expect(road).toBeChecked();
  await expect(services).toBeChecked();
  await services.uncheck();
  const save = page.getByRole('button', { name: 'Save notification preferences' });
  await save.click();
  await expect(page.getByText('Notification preferences saved.')).toBeVisible();
  await page.reload();
  await title.click();
  await expect(road).toBeChecked();
  await expect(services).not.toBeChecked();
  await fits(page);
  await services.check();
  await save.click();
  await expect(page.getByText('Notification preferences saved.')).toBeVisible();
});

test('mobile menu closes on Escape and on navigation', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Menu', exact: true });
  const menu = page.getByRole('navigation', { name: 'Explore Nepal' });
  await toggle.click();
  await expect(menu).toBeVisible();
  await fits(page);
  await page.keyboard.press('Escape');
  await expect(toggle).toBeFocused();
  await expect(menu).toBeHidden();
  await toggle.click();
  await menu.getByRole('link', { name: 'Routes', exact: true }).click();
  await expect(menu).toBeHidden();
  await expect(page).toHaveURL(/\/routes$/);
});

test('password visibility preserves input and does not submit', async ({ page }) => {
  await page.goto('/sign-in');
  const password = page.getByLabel('Password', { exact: true });
  await password.fill('visibility test');
  await page.getByRole('button', { name: 'Show password' }).click();
  await expect(password).toHaveAttribute('type', 'text');
  await expect(password).toHaveValue('visibility test');
  await page.getByRole('button', { name: 'Hide password' }).click();
  await expect(password).toHaveAttribute('type', 'password');
  await expect(page).toHaveURL(/\/sign-in$/);
});
