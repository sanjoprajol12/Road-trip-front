import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, newRider, ORIGIN } from './helpers';
import { latestEmailTo, linkIn } from './mailpit';

// S1.4-P2 against the real API over HTTP: sign-up, and the email path (API → queue → worker → Mailpit).
// Registration is limited to 5 per hour per IP: this file registers once per project, plus once in Chromium
// for the "existing email" check (5 in CI with four projects). Every other test uses fixture riders.

// Traces, videos and screenshots could capture the password: off for this file.
test.use({ trace: 'off', video: 'off', screenshot: 'off' });

test('sign-up: from the header to "check your email"; the emailed link confirms; then sign in (D1)', async ({
  page,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const rider = newRider(info.project.name, 'signup');
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));

  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Site' })
    .getByRole('link', { name: 'Create an account' })
    .click();
  await expect(page.getByRole('heading', { level: 1, name: 'Create an account' })).toBeVisible();
  await fits(page);
  await axe(page);

  // An empty form: the summary takes focus and links to each field.
  await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.locator('[aria-labelledby="error-summary-title"]')).toBeFocused();
  await page.getByRole('link', { name: 'Enter your name.' }).click();
  await expect(page.getByLabel('Your name')).toBeFocused();

  await page.getByLabel('Your name').fill(rider.displayName);
  await page.getByLabel('Email address').fill(rider.email);
  await page.getByLabel('Choose a password').fill(rider.password);
  await page.getByLabel('Choose a password').press('Enter');
  const heading = page.getByRole('heading', { name: 'Check your email' });
  await expect(heading).toBeFocused();
  await expect(page.getByText(`We sent a message to ${rider.email}.`)).toBeVisible();
  await axe(page);

  // The real email: a confirmation link to this site, valid 24 hours.
  const mail = await latestEmailTo(rider.email);
  expect(mail.subject).toBe('Confirm your email address');
  expect(linkIn(mail.text, '/verify-email').startsWith(`${ORIGIN}/verify-email#token=`)).toBe(true);

  // The password went only in the request body: never in a URL, storage or the page.
  for (const url of requests) expect(decodeURIComponent(url)).not.toContain(rider.password);
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect(await page.content()).not.toContain(rider.password);

  // D1 as one journey (S1.4-P10): the new rider opens the emailed link, is confirmed, and signs in.
  await page.goto(linkIn(mail.text, '/verify-email'));
  await expect(page.getByText('Email address confirmed')).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Sign in' }).click();
  await page.getByLabel('Email address').fill(rider.email);
  await page.getByLabel('Password').fill(rider.password);
  await page.getByLabel('Password').press('Enter');
  await expect(
    page
      .getByRole('navigation', { name: 'Site' })
      .getByRole('button', { name: `Signed in as ${rider.displayName}` }),
  ).toBeVisible();
  // Confirmed: no banner, and the session says so.
  await expect(page.getByRole('region', { name: 'Email confirmation' })).toHaveCount(0);
  expect((await (await page.request.get('/api/v1/auth/session')).json()).data.rider.emailVerified).toBe(true);
});

test('sign-up: an address that already has an account gets the same answer (D2)', async ({ page }, info) => {
  test.skip(info.project.name !== 'chromium', 'one extra registration only: 5 per hour per IP');
  const f = riderSet(info);
  const existing = f.riders.existing;
  await page.goto('/sign-up');
  await page.getByLabel('Your name').fill('Someone Else');
  await page.getByLabel('Email address').fill(existing.email);
  await page.getByLabel('Choose a password').fill(`another passphrase ${Date.now()}`);
  const answered = page.waitForResponse((r) => r.url().endsWith('/api/v1/auth/register'));
  await page.getByRole('button', { name: 'Create account' }).click();
  expect((await answered).status()).toBe(202);
  // Word for word the answer a new address gets (only the address differs). Text content, not the rendered
  // text: the heading is styled in capitals.
  const answer = page.getByRole('region', { name: 'Check your email' });
  await expect(answer.getByRole('heading', { name: 'Check your email' })).toBeFocused();
  await expect(answer).toContainText(
    `We sent a message to ${existing.email}. Open the link in it to continue.`,
  );
  await expect(answer).toContainText('If nothing arrives within a few minutes, check your spam folder.');
  // The account holder is told someone tried, with a reset link; nobody else learns anything.
  const mail = await latestEmailTo(existing.email);
  expect(mail.subject).toBe('Someone tried to register with your email address');
  expect(linkIn(mail.text, '/reset-password').startsWith(`${ORIGIN}/reset-password#token=`)).toBe(true);
});
