import { randomUUID } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, ORIGIN, signInThroughApi } from './helpers';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test('account security: change password, review devices and sign-in activity', async ({
  page,
  browser,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const fixture = riderSet(info);
  const rider = fixture.riders.security;
  const newPassword = `e2e replacement ${randomUUID()}`;
  const other = await browser.newContext({ baseURL: ORIGIN });
  try {
    const otherPage = await other.newPage();
    await signInThroughApi(otherPage, rider.email, fixture.password);
    await signInThroughApi(page, rider.email, fixture.password);
    await page.goto('/account');

    const devices = page.getByRole('region', { name: 'Signed-in devices' });
    const activity = page.getByRole('region', { name: 'Sign-in activity' });
    await expect(devices.getByText('This device', { exact: true })).toBeVisible();
    await expect(activity.getByText('Signed in', { exact: true })).toHaveCount(2);

    const password = page.getByRole('region', { name: 'Password' });
    await password.getByLabel('Current password').fill(fixture.password);
    await password.getByLabel('New password').fill(newPassword);
    await password.getByRole('button', { name: 'Change password' }).click();
    await expect(password.getByRole('status')).toHaveText(
      'Password changed. Every other device has been signed out; you are still signed in here.',
    );
    await expect(devices.getByRole('button', { name: 'Sign out other devices' })).toHaveCount(0);
    expect((await other.request.get('/api/v1/me/profile')).status()).toBe(401);
    expect((await page.request.get('/api/v1/me/profile')).status()).toBe(200);

    const failed = await other.request.post('/api/v1/auth/login', {
      data: { email: rider.email, password: fixture.password },
    });
    expect(failed.status()).toBe(401);
    await signInThroughApi(otherPage, rider.email, newPassword);
    await page.reload();
    await expect(activity.getByText('Incorrect password', { exact: true })).toBeVisible();
    await expect(activity.locator('time').first()).toHaveAttribute('datetime', /T/);

    await devices.getByRole('button', { name: 'Sign out other devices' }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
    await dialog.getByRole('button', { name: 'Sign out', exact: true }).click();
    await expect(devices.getByRole('status')).toHaveText('Other devices signed out.');
    expect((await other.request.get('/api/v1/me/profile')).status()).toBe(401);
    expect((await page.request.get('/api/v1/me/profile')).status()).toBe(200);
    await fits(page);
    await axe(page);
  } finally {
    await other.close();
  }
});
