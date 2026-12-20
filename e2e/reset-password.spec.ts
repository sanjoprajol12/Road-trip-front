import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, ORIGIN, signInThroughApi } from './helpers';
import { latestEmailTo, linkIn } from './mailpit';

// S1.4-P5 against the real API over HTTP: forgot → the real email from Mailpit → reset (B9 link rules) →
// every device signed out → the new password works, the old one does not.
// Password resets share one counter of 5 per 10 minutes per IP (defect D-4, recorded in the P5 report): this
// file resets once per project, and reuses the link in Chromium only (5 in CI with four projects).

// Traces, videos and screenshots would capture the token and passwords: off for this file.
test.use({ trace: 'off', video: 'off', screenshot: 'off' });

test('reset password: from the sign-in page to a new password; every device signed out', async ({
  page,
  browser,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const f = riderSet(info);
  const rider = f.riders.reset;
  const newPassword = `${f.password} after reset`;

  // Another device where the rider is signed in.
  const other = await browser.newContext({ baseURL: ORIGIN });
  const otherPage = await other.newPage();
  await signInThroughApi(otherPage, rider.email, f.password);

  // Forgot: from the sign-in page; the same answer as for any address.
  await page.goto('/sign-in');
  await page.getByRole('link', { name: 'Forgot your password?' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Reset your password' })).toBeVisible();
  await fits(page);
  await axe(page);
  await page.getByLabel('Email address').fill(rider.email);
  await page.getByRole('button', { name: 'Send the link' }).click();
  await expect(page.getByRole('heading', { name: 'Check your email' })).toBeFocused();
  await expect(page.getByRole('main')).not.toContainText(rider.email); // nothing says the account exists

  const mail = await latestEmailTo(rider.email);
  expect(mail.subject).toBe('Reset your password');
  const link = linkIn(mail.text, '/reset-password');
  expect(link.startsWith(`${ORIGIN}/reset-password#token=`)).toBe(true);
  const token = decodeURIComponent(link.split('#token=')[1]!);

  const requests: { url: string; body: string | null }[] = [];
  const consoleLines: string[] = [];
  page.on('request', (r) => requests.push({ url: r.url(), body: r.postData() }));
  page.on('console', (m) => consoleLines.push(m.text()));

  // Reset: the token leaves the address bar before the router starts; a short password is refused first.
  await page.goto(link);
  await expect(page.getByRole('heading', { level: 1, name: 'Choose a new password' })).toBeVisible();
  expect(page.url()).toBe(`${ORIGIN}/reset-password`);
  await axe(page);
  await page.getByLabel('New password').fill('short');
  await page.getByRole('button', { name: 'Save the new password' }).click();
  await expect(page.getByRole('link', { name: 'Use 12 to 128 characters.' })).toBeVisible();
  await page.getByLabel('New password').fill(newPassword);
  await page.getByRole('button', { name: 'Save the new password' }).click();
  await expect(page.getByText('Password changed')).toBeVisible();

  // B9 leak checks: the token only in the body of the one reset request.
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect(await page.content()).not.toContain(token);
  for (const line of consoleLines) expect(line).not.toContain(token);
  for (const r of requests) expect(decodeURIComponent(r.url)).not.toContain(token);
  expect(requests.filter((r) => r.body?.includes(token)).map((r) => new URL(r.url).pathname)).toEqual([
    '/api/v1/auth/password/reset',
  ]);

  // Every device signed out: the other one too.
  expect((await (await otherPage.request.get('/api/v1/auth/session')).json()).data.rider).toBeNull();
  await other.close();

  // The old password no longer works; the new one does.
  await page.getByRole('link', { name: 'Go to sign-in' }).click();
  await page.getByLabel('Email address').fill(rider.email);
  await page.getByLabel('Password').fill(f.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('The email or password is not correct.')).toBeVisible();
  await page.getByLabel('Password').fill(newPassword);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(
    page
      .getByRole('navigation', { name: 'Site' })
      .getByRole('button', { name: `Signed in as ${rider.displayName}` }),
  ).toBeVisible();
  await fits(page);

  if (info.project.name !== 'chromium') return;
  // Chromium only (the reset limit): the same link again is refused. Leave the page first, so the link
  // loads the page rather than only changing the fragment.
  await page.goto('/');
  await page.goto(link);
  await page.getByLabel('New password').fill(`${newPassword} again`);
  await page.getByRole('button', { name: 'Save the new password' }).click();
  await expect(page.getByText('This reset link cannot be used')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ask for a new link' })).toHaveAttribute(
    'href',
    '/forgot-password',
  );
});

test('reset password: the page without a link says to open the email', async ({ page }) => {
  await page.goto('/reset-password');
  await expect(page.getByText('Open your reset link')).toBeVisible();
  await expect(page.getByLabel('New password')).toHaveCount(0);
  await axe(page);
});
