import { expect, test } from '@playwright/test';

for (const directory of ['routes', 'destinations']) {
  test(directory + ' comparison retains choices across filters and fits the viewport', async ({ page }) => {
    const items = ['First', 'Second', 'Third', 'Fourth'].map((name) => ({
      name,
      id: name,
      slug: name,
      province: 'Koshi',
      facts: [],
      km: 15,
      minutes: null,
      difficulty: 'easy',
      segments: [{ track: [] }],
      services: [],
    }));
    await page.route('**/api/v1/' + directory + '**', async (route) => {
      const leaf = new URL(route.request().url()).pathname.split('/').pop();
      const data = leaf === directory ? items : leaf === 'services' ? [] : items.find((i) => i.slug === leaf);
      await route.fulfill({ json: { data } });
    });
    await page.goto('/' + directory);
    for (const name of ['First', 'Second', 'Third'])
      await page.getByRole('checkbox', { name: 'Compare ' + name }).check();
    await expect(page.getByRole('checkbox', { name: 'Compare Fourth' })).toBeDisabled();
    await page.locator('main select[name=province]').first().selectOption('Koshi');
    await page.locator('main form:has(select[name=province]) button').first().click();
    await expect(page).toHaveURL(/province=Koshi/);
    await expect(page.getByRole('heading', { name: 'Compare (3/3)' })).toBeVisible();
    await expect(page.getByText('Unknown', { exact: true }).first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth),
    ).toBeLessThanOrEqual(0);
    await page.getByRole('button', { name: 'Remove Second' }).click();
    await expect(page.getByRole('checkbox', { name: 'Compare Fourth' })).toBeEnabled();
  });
}

test('route suggestions respect limits and clear without retaining preferences', async ({ page }) => {
  test.skip(process.env.E2E_TRIP_ROUTE !== '1', 'Uses the local route fixture');
  await page.goto('/routes');
  await page.getByText('Find a ride that fits').click();
  const form = page.locator('main details').first();
  await form.getByLabel(/Starting destination/).fill('Match origin');
  await form.getByLabel('Available days').fill('1');
  await form.getByLabel('Riding hours per day').fill('1');
  await form.getByLabel(/Maximum distance/).fill('10');
  await form.getByRole('button', { name: 'Find matches' }).click();
  await expect(form.getByText(/No published routes/)).toBeVisible();
  await form.getByLabel(/Maximum distance/).fill('20');
  await form.getByRole('button', { name: 'Find matches' }).click();
  await expect(form.getByRole('link', { name: 'Plan this ride' })).toHaveAttribute(
    'href',
    '/trips?route=e2e-match',
  );
  await form.getByLabel('Riding interests').selectOption('heritage');
  await form.getByLabel('Listed riding seasons').selectOption('winter');
  await form.getByRole('button', { name: 'Find matches' }).click();
  await expect(form.getByText(/No published routes/)).toBeVisible();
  await form.getByRole('button', { name: 'Clear preferences' }).click();
  await expect(form.getByLabel(/Starting destination/)).toHaveValue('');
  await expect(form.getByRole('link', { name: 'Plan this ride' })).toHaveCount(0);
});
