import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits } from './helpers';

// S1.4-P4 against the real API over HTTP: sign-in and sign-out with fixture riders (no registration).

// Traces, videos and screenshots could capture the password: off for this file.
test.use({ trace: 'off', video: 'off', screenshot: 'off' });

test('sign-in: a wrong password, then the right one; the header shows the rider; sign out', async ({
  page,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const f = riderSet(info);
  const rider = f.riders.signin;
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));

  await page.goto('/');
  await page.getByRole('navigation', { name: 'Site' }).getByRole('link', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Sign in' })).toBeVisible();
  await fits(page);
  await axe(page);

  // Wrong password: one message for every wrong combination; the password field is emptied.
  await page.getByLabel('Email address').fill(rider.email);
  await page.getByLabel('Password').fill(`${f.password} wrong`);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('The email or password is not correct.')).toBeVisible();
  await expect(page.getByLabel('Password')).toHaveValue('');
  await axe(page);

  // The right password, by keyboard.
  await page.getByLabel('Password').fill(f.password);
  await page.getByLabel('Password').press('Enter');
  await expect(page).toHaveURL(/\/$/);
  const nav = page.getByRole('navigation', { name: 'Site' });
  await expect(nav.getByRole('button', { name: `Signed in as ${rider.displayName}` })).toBeVisible();
  for (const url of requests) expect(decodeURIComponent(url)).not.toContain(f.password);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);

  await nav.getByRole('button', { name: /^Signed in as/ }).click();
  await nav.getByRole('button', { name: 'Sign out' }).click();
  await expect(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();
  expect((await (await page.request.get('/api/v1/auth/session')).json()).data.rider).toBeNull();
});

test('sign-in: returns to the page asked for, on this site only', async ({ page }, info) => {
  const f = riderSet(info);
  // /sign-up stands in for any page here (profile.spec.ts covers the guarded /account): signed in, it says so.
  await page.goto(`/sign-in?next=${encodeURIComponent('/sign-up')}`);
  await expect(page.getByText('Sign in to continue')).toBeVisible();
  await page.getByLabel('Email address').fill(f.riders.next.email);
  await page.getByLabel('Password').fill(f.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/sign-up$/);
  await expect(page.getByText('You are already signed in')).toBeVisible();
  await axe(page);

  // Another site in `next` is ignored: the home page instead.
  // Wait for sign-out to finish: leaving the page at once can cut the request off (seen in Firefox).
  const nav = page.getByRole('navigation', { name: 'Site' });
  await nav.getByRole('button', { name: /^Signed in as/ }).click();
  await nav.getByRole('button', { name: 'Sign out' }).click();
  await expect(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await page.goto(`/sign-in?next=${encodeURIComponent('//example.com/x')}`);
  await expect(page.getByText('Sign in to continue')).toHaveCount(0);
  await page.getByLabel('Email address').fill(f.riders.next.email);
  await page.getByLabel('Password').fill(f.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/localhost:4273\/$/);
});

test('sign-in: a deactivated account is refused with its own message', async ({ page }, info) => {
  const f = riderSet(info);
  await page.goto('/sign-in');
  await page.getByLabel('Email address').fill(f.riders.deactivated.email);
  await page.getByLabel('Password').fill(f.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('This account has been deactivated and cannot be used.')).toBeVisible();
  expect((await (await page.request.get('/api/v1/auth/session')).json()).data.rider).toBeNull();
});
