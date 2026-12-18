import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, ORIGIN, signInThroughApi } from './helpers';

// S1.4-P9 against the real API over HTTP: a wrong password from another browser, then a sign-in here; the
// account page lists both, newest first, in words, with the browser named and never the raw user agent.

// Traces, videos and screenshots could capture the password: off for this file.
test.use({ trace: 'off', video: 'off', screenshot: 'off' });

// Matches no browser project's own device, so its name is unique on the page.
const PHONE_UA = 'Mozilla/5.0 (Android 14; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0';

test('sign-in activity: a wrong password elsewhere, then this sign-in, newest first', async ({
  page,
  browser,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const f = riderSet(info);
  const rider = f.riders.activity;

  const phone = await browser.newContext({ baseURL: ORIGIN, userAgent: PHONE_UA });
  const wrong = await phone.request.post('/api/v1/auth/login', {
    data: { email: rider.email, password: `${f.password} wrong` },
  });
  expect(wrong.status()).toBe(401);
  await phone.close();

  await signInThroughApi(page, rider.email, f.password);
  await page.goto('/account/activity');
  const section = page.getByRole('region', { name: 'Sign-in activity' });
  const items = section.getByRole('list', { name: 'Recent sign-in attempts' }).getByRole('listitem');
  await expect(items).toHaveCount(2);
  await expect(items.nth(0)).toContainText('Signed in');
  await expect(items.nth(0)).not.toContainText('Firefox on Android');
  await expect(items.nth(1)).toContainText('Wrong password');
  await expect(items.nth(1)).toContainText('From Firefox on Android');
  await expect(section).not.toContainText('Gecko');
  await fits(page);
  await axe(page);
});
