import { expect, test, type Browser } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, ORIGIN, signInThroughApi } from './helpers';

// S1.4-P8 against the real API over HTTP: the account page lists where the rider is signed in (this device
// marked), signs out one other device after asking, then every other device; the signed-out devices really
// lose their session, and this one keeps working.

// Traces, videos and screenshots could capture the password: off for this file.
test.use({ trace: 'off', video: 'off', screenshot: 'off' });

// Neither matches any browser project's own device, so the names are unique in the list.
const PHONE_UA = 'Mozilla/5.0 (Android 14; Mobile; rv:140.0) Gecko/140.0 Firefox/140.0';
const MAC_UA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15';

async function device(browser: Browser, userAgent: string, email: string, password: string) {
  const context = await browser.newContext({ baseURL: ORIGIN, userAgent });
  const page = await context.newPage();
  await signInThroughApi(page, email, password);
  const signedIn = async () =>
    (await (await page.request.get('/api/v1/auth/session')).json()).data.rider !== null;
  return { context, signedIn };
}

test('devices: listed with this one marked; sign out one, then every other; this one stays', async ({
  page,
  browser,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const f = riderSet(info);
  const rider = f.riders.devices;

  const phone = await device(browser, PHONE_UA, rider.email, f.password);
  const mac = await device(browser, MAC_UA, rider.email, f.password);
  await signInThroughApi(page, rider.email, f.password);

  await page.goto('/account/devices');
  const section = page.getByRole('region', { name: 'Devices' });
  const list = section.getByRole('list', { name: 'Signed-in devices' });
  await expect(list.getByRole('listitem')).toHaveCount(3);
  await expect(list.getByRole('listitem').first()).toContainText('This device');
  await expect(list.getByRole('listitem').first().getByRole('button')).toHaveCount(0);
  await expect(list.getByText('Firefox on Android', { exact: true })).toBeVisible();
  await expect(list.getByText('Safari on macOS', { exact: true })).toBeVisible();
  await fits(page);
  await axe(page);

  // Sign out the phone: asked first; Cancel sends nothing.
  await section.getByRole('button', { name: 'Sign out Firefox on Android' }).click();
  const dialog = page.getByRole('dialog', { name: 'Sign out this device?' });
  await expect(dialog).toContainText('Firefox on Android will be signed out.');
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await axe(page);
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await expect(dialog).toBeHidden();
  expect(await phone.signedIn()).toBe(true);

  // By keyboard (D3): Enter opens it, Cancel has focus, Esc closes it, focus returns to the button.
  const phoneButton = section.getByRole('button', { name: 'Sign out Firefox on Android' });
  await phoneButton.focus();
  await page.keyboard.press('Enter');
  await expect(dialog.getByRole('button', { name: 'Cancel' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('button', { name: 'Sign out' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(phoneButton).toBeFocused();
  expect(await phone.signedIn()).toBe(true);

  await section.getByRole('button', { name: 'Sign out Firefox on Android' }).click();
  await dialog.getByRole('button', { name: 'Sign out' }).click();
  await expect(section.getByText('That device has been signed out.')).toBeVisible();
  await expect(list.getByRole('listitem')).toHaveCount(2);
  expect(await phone.signedIn()).toBe(false);
  expect(await mac.signedIn()).toBe(true);

  // Every other device.
  await section.getByRole('button', { name: 'Sign out every other device' }).click();
  const others = page.getByRole('dialog', { name: 'Sign out every other device?' });
  await expect(others).toContainText('1 other device will be signed out. You stay signed in here.');
  await others.getByRole('button', { name: 'Sign out' }).click();
  await expect(section.getByText('Every other device has been signed out.')).toBeVisible();
  await expect(section.getByText('You are not signed in anywhere else.')).toBeVisible();
  await expect(list.getByRole('listitem')).toHaveCount(1);
  expect(await mac.signedIn()).toBe(false);
  await axe(page);

  // This device still works: still signed in, and a change is accepted.
  await expect(
    page
      .getByRole('navigation', { name: 'Site' })
      .getByRole('button', { name: `Signed in as ${rider.displayName}` }),
  ).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Account sections' })
    .getByRole('link', { name: 'Profile' })
    .click();
  await page.getByLabel('Home city (optional)').fill('Pokhara');
  await page.getByRole('button', { name: 'Save profile' }).click();
  await expect(page.getByText('Profile saved.')).toBeVisible();

  await phone.context.close();
  await mac.context.close();
});
