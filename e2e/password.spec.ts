import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, ORIGIN, signInThroughApi } from './helpers';
import { latestEmailTo } from './mailpit';

// S1.4-P7 against the real API over HTTP: change the password on the account page; every other device is
// signed out, this one stays signed in and keeps working (new CSRF token), and the new password signs in.

// Traces, videos and screenshots could capture the passwords: off for this file.
test.use({ trace: 'off', video: 'off', screenshot: 'off' });

test('change password: wrong current one refused, then changed; other devices signed out, this one stays', async ({
  page,
  browser,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const f = riderSet(info);
  const rider = f.riders.changer;
  const newPassword = `${f.password} changed`;
  const requests: string[] = [];
  page.on('request', (r) => requests.push(r.url()));

  // Another device where the rider is signed in.
  const other = await browser.newContext({ baseURL: ORIGIN });
  const otherPage = await other.newPage();
  await signInThroughApi(otherPage, rider.email, f.password);

  await signInThroughApi(page, rider.email, f.password);
  await page.goto('/account/password');
  const section = page.getByRole('region', { name: 'Password' });
  await expect(section.getByLabel('Current password')).toBeVisible();
  await fits(page);
  await axe(page);

  // A wrong current password: on its field, emptied; nothing changes.
  await section.getByLabel('Current password').fill(`${f.password} wrong`);
  await section.getByLabel('New password').fill(newPassword);
  await section.getByRole('button', { name: 'Change password' }).click();
  await expect(page.getByRole('link', { name: 'The current password is not correct.' })).toBeVisible();
  await expect(section.getByLabel('Current password')).toHaveValue('');
  await axe(page);

  // The right one, by mouse straight after typing (F-1).
  await section.getByLabel('Current password').fill(f.password);
  await section.getByRole('button', { name: 'Change password' }).click();
  await expect(
    section.getByText(
      'Password changed. Every other device has been signed out; you are still signed in here.',
    ),
  ).toBeVisible();
  await expect(section.getByLabel('New password')).toHaveValue('');

  // The other device is signed out; this one is not, and its next change is accepted (new CSRF token).
  expect((await (await otherPage.request.get('/api/v1/auth/session')).json()).data.rider).toBeNull();
  await other.close();
  const nav = page.getByRole('navigation', { name: 'Site' });
  await expect(nav.getByRole('button', { name: `Signed in as ${rider.displayName}` })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Account sections' })
    .getByRole('link', { name: 'Profile' })
    .click();
  await page.getByLabel('Home city (optional)').fill('Butwal');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Profile saved.')).toBeVisible();

  // The email that tells the rider.
  expect((await latestEmailTo(rider.email)).subject).toBe('Your password was changed');

  // No password in any address or in storage.
  for (const url of requests) {
    expect(decodeURIComponent(url)).not.toContain(f.password);
    expect(decodeURIComponent(url)).not.toContain(newPassword);
  }
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);

  // Sign out; the old password is refused and the new one works.
  await nav.getByRole('button', { name: /^Signed in as/ }).click();
  await nav.getByRole('button', { name: 'Sign out' }).click();
  await expect(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await page.goto('/sign-in');
  await page.getByLabel('Email address').fill(rider.email);
  await page.getByLabel('Password').fill(f.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByText('The email or password is not correct.')).toBeVisible();
  await page.getByLabel('Password').fill(newPassword);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(nav.getByRole('button', { name: `Signed in as ${rider.displayName}` })).toBeVisible();
});
