import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits } from './helpers';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

test('profile: sign in to continue, correct a taken username, save and reload', async ({ page }, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const fixture = riderSet(info);
  const rider = fixture.riders.profile;
  await page.goto('/account');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount$/);
  await page.getByLabel('Email address').fill(rider.email);
  await page.getByLabel('Password').fill(fixture.password);
  await page.getByLabel('Password').press('Enter');
  await expect(page).toHaveURL(/\/account$/);
  const email = page.getByLabel('Email address');
  await expect(email).toHaveValue(rider.email);
  await expect(email).not.toBeEditable();
  await fits(page);
  await axe(page);

  const username = page.getByLabel('Username');
  await username.fill(fixture.takenUsername);
  await username.press('Enter');
  const error = page.getByRole('link', { name: 'This username is taken.' });
  await expect(error).toBeVisible();
  await error.press('Enter');
  await expect(username).toBeFocused();
  const availableUsername = `rider_${rider.id.replaceAll('-', '').slice(-18)}`;
  await username.fill(availableUsername);
  await page.getByLabel('Display name').fill('E2E updated profile');
  await page.getByLabel('Home city').fill('Pokhara');
  await page.getByLabel('Bio', { exact: true }).fill('E2E profile text.');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'Profile saved.' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Signed in as E2E updated profile' })).toBeVisible();
  await page.reload();
  await expect(username).toHaveValue(availableUsername);
  await expect(page.getByLabel('Home city')).toHaveValue('Pokhara');
  await expect(page.getByLabel('Bio', { exact: true })).toHaveValue('E2E profile text.');

  const link = page.getByRole('link', { name: 'View public profile' });
  const publicPath = await link.getAttribute('href');
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await page.goto(publicPath!);
  await expect(page.getByRole('heading', { name: 'E2E updated profile' })).toBeVisible();
  await expect(page.getByText('E2E profile text.')).toBeVisible();
  await expect(page.getByText(rider.email)).toHaveCount(0);
  await fits(page);
  await axe(page);
});
