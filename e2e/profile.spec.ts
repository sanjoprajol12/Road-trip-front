import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, signInThroughApi } from './helpers';

test.use({ trace: 'off', screenshot: 'off', video: 'off' });

// S1.4-P6 against the real API over HTTP: the profile, with a taken username refused on its field (D1).

test('profile: a guest is sent to sign-in and back to the account page', async ({ page }, info) => {
  const f = riderSet(info);
  await page.goto('/account');
  await expect(page).toHaveURL(/\/sign-in\?next=%2Faccount$/);
  await expect(page.getByText('Sign in to continue')).toBeVisible();
  await page.getByLabel('Email address').fill(f.riders.profile.email);
  await page.getByLabel('Password').fill(f.password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Profile' })).toBeVisible();
});

test('profile: edit, a taken username on its field, then saved and shown in the header', async ({
  page,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const f = riderSet(info);
  const rider = f.riders.profile;
  const taken = f.riders.taken.username!;
  await signInThroughApi(page, rider.email, f.password);

  // From the header link.
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Site' });
  await nav.getByRole('button', { name: /^Signed in as/ }).click();
  await nav.getByRole('link', { name: 'Your account' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Your account' })).toBeVisible();
  await expect(page.getByLabel('Display name')).toHaveValue(rider.displayName);
  await expect(page.getByText(rider.email)).toBeVisible();
  await fits(page);
  await axe(page);

  // A format error before sending, with a mouse click straight after typing: the press must not add an error
  // line that moves the button before the click completes (F-1; this click was lost before the fix).
  await page.getByLabel('Username (optional)').fill('Not Valid');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(
    page.getByRole('link', { name: 'Use 3 to 30 lower-case letters, numbers or _.' }),
  ).toBeVisible();

  // Another rider's username: the API answers 409, the error lands on the field, nothing else is lost.
  const newName = `${rider.displayName} edited`;
  await page.getByLabel('Display name').fill(newName);
  await page.getByLabel('Username (optional)').fill(taken);
  await page.getByLabel('Home city (optional)').fill('Pokhara');
  await page.getByLabel('About you (optional)').fill('Rides the Kali Gandaki every spring.');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByRole('link', { name: 'This username is taken.' })).toBeVisible();
  await expect(page.getByLabel('Username (optional)')).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByLabel('Home city (optional)')).toHaveValue('Pokhara');
  await axe(page);
  await fits(page);

  // A free username: saved; the header shows the new name; a reload reads the stored profile.
  const own = `${taken.slice(0, 26)}_own`;
  await page.getByLabel('Username (optional)').fill(own);
  await page.getByLabel('Username (optional)').press('Enter');
  await expect(page.getByText('Profile saved.')).toBeVisible();
  await expect(nav.getByRole('button', { name: `Signed in as ${newName}` })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel('Display name')).toHaveValue(newName);
  await expect(page.getByLabel('Username (optional)')).toHaveValue(own);
  await expect(page.getByLabel('Home city (optional)')).toHaveValue('Pokhara');
  await expect(page.getByLabel('About you (optional)')).toHaveValue('Rides the Kali Gandaki every spring.');

  // Clearing an optional field stores none.
  await page.getByLabel('Home city (optional)').fill('');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Profile saved.')).toBeVisible();
  const stored = (await (await page.request.get('/api/v1/me/profile')).json()).data;
  expect(stored.homeCity).toBeNull();
  const publicLink = page.getByRole('link', { name: 'View public profile' });
  const publicPath = await publicLink.getAttribute('href');
  expect(publicPath).toBe(`/riders/${own}`);
  await nav.getByRole('button', { name: /^Signed in as/ }).click();
  await nav.getByRole('button', { name: 'Sign out' }).click();
  await expect(nav.getByRole('link', { name: 'Sign in' })).toBeVisible();
  await page.goto(publicPath!);
  await expect(page.getByRole('heading', { name: newName })).toBeVisible();
  await expect(page.getByText('Rides the Kali Gandaki every spring.')).toBeVisible();
  await expect(page.getByText(rider.email)).toHaveCount(0);
  await fits(page);
  await axe(page);
});
