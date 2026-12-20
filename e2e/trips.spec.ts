import { test, expect } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, signInThroughApi } from './helpers';
test.use({ trace: 'off', video: 'off', screenshot: 'off' });
test('a rider saves a plan and opens an encrypted copy without a network', async ({
  page,
  context,
}, info) => {
  const f = riderSet(info);
  await signInThroughApi(page, f.riders.ridepack.email, f.password);
  await page.goto('/trips');
  await page.getByLabel('Name', { exact: true }).fill('Valley trip');
  await page.getByLabel('Start date').fill('2027-01-10');
  await page.getByLabel('End date').fill('2027-01-12');
  await page.getByRole('button', { name: 'Plan a ride' }).click();
  await page.getByRole('button', { name: 'Add · Stop' }).click();
  await page.getByLabel('Stop 1').fill('Lakeside');
  if (process.env.E2E_TRIP_ROUTE === '1') {
    await page.getByRole('combobox', { name: 'Choose a route' }).selectOption('e2e-trip-map');
    const add = page.getByRole('button', { name: 'Add to itinerary' });
    await add.click();
    await page.getByRole('combobox', { name: 'Segment' }).selectOption({ index: 2 });
    await add.click();
    await page.getByRole('combobox', { name: 'Segment' }).selectOption({ label: 'Valley' });
    await add.click();
    await expect(page.getByRole('button', { name: 'Already in itinerary' })).toBeDisabled();
  }
  await page.getByRole('button', { name: 'Save', exact: true }).first().click();
  await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  if (process.env.E2E_TRIP_ROUTE === '1') {
    await page.getByRole('button', { name: 'Add · Costs in NPR' }).click();
    await page.getByLabel('Expense category 1').selectOption('food');
    await page.getByLabel('Name', { exact: true }).last().fill('Lunch');
    await page.getByLabel('Planned', { exact: true }).fill('250');
    await page.getByLabel('Spent', { exact: true }).fill('220.25');
    await expect(page.getByText('Food · Planned 250.00 · Spent 220.25')).toBeVisible();
    await page.getByLabel('Estimate fuel', { exact: true }).check();
    await expect(page.getByLabel('Planned distance (km)')).toHaveValue('4');
    await page.getByLabel('Fuel economy (km/L)').fill('20');
    await page.getByLabel('Fuel price (NPR/L)').fill('150');
    await page.getByLabel('Usable fuel (L)').fill('0.1');
    await expect(page.getByText(/Estimated fuel · 0.20 L · NPR 30.00/)).toBeVisible();
    await page.getByRole('button', { name: 'Save', exact: true }).first().click();
    await expect(page.getByText('Saved', { exact: true })).toBeVisible();
  }
  await fits(page);
  await axe(page);
  const pass = 'test offline only 123';
  await page.getByLabel(/Offline passphrase/).fill(pass);
  await page.getByRole('button', { name: 'Save encrypted copy' }).click();
  await expect(page.getByText(/Bookmark the offline reader/)).toBeVisible();
  if (process.env.E2E_TRIP_ROUTE === '1') {
    await page.route('**/api/v1/routes/e2e-trip-map', (route) =>
      route.fulfill({ json: { data: { version: 99 } } }),
    );
    await page.getByLabel(/Offline passphrase/).fill('replacement passphrase');
    await page.getByRole('button', { name: 'Save encrypted copy' }).click();
    await expect(page.getByText(/previous copy is unchanged/)).toBeVisible();
    await page.unroute('**/api/v1/routes/e2e-trip-map');
  }
  await page.getByRole('link', { name: 'Open offline reader' }).click();
  await expect(page.getByRole('heading', { name: 'Offline Ride Pack' })).toBeVisible();
  await context.setOffline(true);
  try {
    await page.reload();
    await page.getByLabel('Offline passphrase').fill('wrong passphrase');
    await page.getByRole('button', { name: 'Open ride plan' }).click();
    await expect(page.getByText(/Check your passphrase/)).toBeVisible();
    await page.getByLabel('Offline passphrase').fill(pass);
    await page.getByRole('button', { name: 'Open ride plan' }).click();
    await expect(page.getByText(/Lakeside/)).toBeVisible();
    if (process.env.E2E_TRIP_ROUTE === '1') {
      await expect(page.getByText('Food · Planned 250.00 · Spent 220.25')).toBeVisible();
      await expect(page.getByText(/Total planned 280.00 · Spent 220.25/)).toBeVisible();
      await expect(page.getByText(/Ridge → Lake · 4 km · No recent fuel listing/)).toBeVisible();
      await expect(page.getByText(/This stretch exceeds/)).toBeVisible();
      await expect(page.locator('svg polyline')).toHaveCount(1);
      await expect(page.getByText(/No recorded track · Valley/)).toBeVisible();
      await expect(page.getByText(/Fixture register · Last confirmed 2024-01-01/)).toBeVisible();
      await expect(page.getByText(/Over a year old/)).toBeVisible();
      await expect(page.getByText(/Estimated fuel · 0.20 L · NPR 30.00/)).toBeVisible();
      await expect(page.getByText(/Plan a fuel stop/)).toBeVisible();
      await expect(page.getByText('Checkpoint · Valley')).toBeVisible();
      await expect(page.getByText(/Ridge → Valley · 2 km · Time unknown · Gravel/)).toHaveCount(1);
      await expect(page.getByText(/Valley → Lake · 2 km · Estimated 12 min · Gravel/)).toHaveCount(2);
    }
    await page.getByRole('button', { name: 'Lock' }).click();
    await expect(page.getByText(/Lakeside/)).toHaveCount(0);
  } finally {
    await context.setOffline(false);
  }
});

test('a rider submits a ride experience without publishing it', async ({ page }, info) => {
  test.skip(process.env.E2E_TRIP_ROUTE !== '1', 'Requires the rider route fixture');
  const f = riderSet(info);
  await signInThroughApi(page, f.riders.experience.email, f.password);
  await page.goto('/routes/e2e-trip-map');
  await page.getByText('Report road conditions', { exact: true }).first().press('Enter');
  const form = page.locator('form:has([name=observed])').first();
  await form.locator('[name=observed]').fill('2026-01-01');
  await form.locator('[name=condition]').selectOption('rough');
  await form.locator('[name=note]').fill('Gravel at the bend');
  await form.getByRole('checkbox', { name: 'Ride experience' }).check();
  await form.locator('[name=bike]').fill('Fixture bike');
  await form.locator('[name=days]').fill('2');
  await form.locator('[name=expenses]').fill('1200.50');
  const story = 'Trip review ' + info.project.name + ' ' + Date.now() + ' from the lake to the pass.';
  await form.locator('[name=story]').fill(story);
  await form.locator('[name=lessons]').fill('Carry enough water.');
  await form.getByLabel('Fuel availability').fill('The valley pump closed at sunset.');
  await form.getByLabel('Practical tip').fill('Carry a spare tube.');
  await fits(page);
  await form.getByRole('button', { name: 'Submit for review' }).click();
  await expect(form.getByText('Submitted for review.')).toBeVisible();
  const own = await page.request.get('/api/v1/me/road-reports');
  expect(own.ok()).toBe(true);
  expect((await own.json()).data).toContainEqual(
    expect.objectContaining({
      status: 'pending',
      experience: expect.objectContaining({
        story,
        observations: { fuel: 'The valley pump closed at sunset.', practical: 'Carry a spare tube.' },
      }),
    }),
  );
  const response = await page.request.get('/api/v1/routes/e2e-trip-map/reports');
  expect(response.ok()).toBe(true);
  expect(await response.text()).not.toContain(story);
});

test('private draft covers selected segments and saved route preferences can be forgotten', async ({
  page,
}, info) => {
  test.skip(process.env.E2E_TRIP_ROUTE !== '1', 'Requires the rider route fixture');
  const f = riderSet(info);
  await signInThroughApi(page, f.riders.draft.email, f.password);
  await page.goto('/routes');
  await page.getByText('Find a ride that fits').click();
  const prefs = page.locator('main details').first();
  await prefs.getByLabel('Available days').fill('2');
  await prefs.getByLabel('Riding hours per day').fill('4');
  await prefs.getByLabel(/Maximum distance/).fill('80');
  await prefs.getByLabel('Riding interests').selectOption('heritage');
  await prefs.getByRole('button', { name: 'Save these preferences' }).click();
  await expect(prefs.getByText('Preferences saved to your account.')).toBeVisible();
  await prefs.getByRole('button', { name: 'Clear preferences' }).click();
  await prefs.getByRole('button', { name: 'Use saved preferences' }).click();
  await expect(prefs.getByLabel('Riding interests')).toHaveValue('heritage');
  page.once('dialog', (dialog) => dialog.accept());
  await prefs.getByRole('button', { name: 'Delete saved preferences' }).click();
  await expect(prefs.getByText('Saved preferences deleted.')).toBeVisible();
  await page.goto('/routes/e2e-trip-map');
  await page.getByText('Report road conditions', { exact: true }).first().press('Enter');
  const form = page.locator('form:has([name=observed])').first();
  await form.locator('[name=observed]').fill('2026-01-01');
  await form.locator('[name=condition]').selectOption('rough');
  const extraSegment = form.locator('input[type=checkbox][name=journey]').first();
  await extraSegment.press('Space');
  await expect(extraSegment).toBeChecked();
  await form.getByText('Add segments from another route').press('Enter');
  const routes = form.getByLabel('Browse published routes');
  await expect(routes).toBeVisible();
  await routes.selectOption('e2e-match');
  await form.getByRole('button', { name: /Include · Match origin/ }).click();
  await form.getByRole('button', { name: 'Remove segment' }).click();
  await form.getByRole('button', { name: /Include · Match origin/ }).click();
  const note = 'Draft journey ' + Date.now();
  await form.locator('[name=note]').fill(note);
  await form.getByRole('button', { name: 'Save private draft' }).click();
  await form.getByRole('link', { name: 'Go to my reports' }).click();
  const draft = page.locator('article').filter({ hasText: note });
  await expect(draft.getByText(/Private draft/)).toBeVisible();
  await expect(draft.getByRole('listitem')).toHaveCount(3);
  await expect(draft.getByRole('listitem').filter({ hasText: 'Fixture recommendation' })).toContainText(
    'Match origin → Match end',
  );
  await draft.getByText('Revise report', { exact: true }).click();
  await expect(draft.getByRole('button', { name: 'Remove segment' })).toBeVisible();
  await draft.getByText('Revise report', { exact: true }).click();
  await draft.getByText('Manage draft and photos').click();
  await draft.locator('input[type=file]').setInputFiles({
    name: 'test.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
      'base64',
    ),
  });
  await draft.getByLabel('Describe the photo').fill('Fixture image');
  await draft.getByLabel('Photo credit').fill('Test rider');
  await draft.getByLabel(/I have permission/).check();
  await draft.getByRole('button', { name: 'Attach photo' }).click();
  await expect(draft.getByRole('img', { name: 'Fixture image' })).toBeVisible();
  await expect(draft.getByRole('button', { name: 'Discard draft' })).toBeEnabled();
  page.once('dialog', (dialog) => dialog.accept());
  await draft.getByRole('button', { name: 'Discard draft' }).click();
  await expect(draft).toHaveCount(0);
});

test('start a ride report with only saved route segments', async ({ page }, info) => {
  test.skip(process.env.E2E_TRIP_ROUTE !== '1', 'Requires the rider route fixture');
  const f = riderSet(info);
  await signInThroughApi(page, f.riders.journey.email, f.password);
  await page.goto('/trips');
  await page.getByLabel('Name', { exact: true }).first().fill('Private valley notes');
  await page.getByLabel('Start date').first().fill('2026-01-10');
  await page.getByLabel('End date').first().fill('2026-01-12');
  await page.getByRole('button', { name: 'Plan a ride' }).click();
  await page.getByRole('combobox', { name: 'Choose a route' }).selectOption('e2e-trip-map');
  await page.getByRole('button', { name: 'Add to itinerary' }).click();
  await page.getByRole('button', { name: 'Save', exact: true }).first().click();
  await page.getByRole('link', { name: 'Write a ride report' }).click();
  await expect(page.getByText(/Only the route segments/)).toBeVisible();
  const form = page.locator('details[open] form:has([name=observed])');
  await expect(form.locator('[name=journey]').first()).toBeChecked();
  await expect(form.locator('[name=story]')).toBeVisible();
  for (const name of ['story', 'expenses', 'observed', 'note'])
    await expect(form.locator('[name=' + name + ']')).toHaveValue('');
  expect(page.url()).toMatch(/\/routes\/e2e-trip-map$/);
  expect(await page.evaluate(() => JSON.stringify(history.state))).not.toContain('Private valley notes');
});

test('service observations remain private during submission and revision', async ({ page }, info) => {
  test.skip(process.env.E2E_TRIP_ROUTE !== '1', 'Requires the rider route fixture');
  const f = riderSet(info);
  await signInThroughApi(page, f.riders.observation.email, f.password);
  await page.goto('/routes/e2e-trip-map');
  const point = page.locator('article').filter({ hasText: 'Fixture fuel stop' }).last();
  await point.getByText('Rider observations', { exact: true }).click();
  const note = 'Fuel available at noon ' + Date.now();
  await point.locator('[name=observed]').fill('2026-01-01');
  await point.getByLabel('What did you observe here?').fill(note);
  await point.getByRole('button', { name: 'Submit for review' }).click();
  await expect(point.getByText('Submitted for review.')).toBeVisible();
  await page.goto('/account/notifications');
  const own = page.locator('article').filter({ hasText: note });
  await expect(own.getByRole('heading')).toContainText('Pending review');
  await own.getByText('Revise report').click();
  await own.getByLabel('What did you observe here?').fill(note + ' after lunch');
  await own.getByRole('button', { name: 'Submit for review' }).click();
  await expect(own.locator('p').first()).toHaveText(note + ' after lunch');
  await page.goto('/routes/e2e-trip-map');
  await point.getByText('Rider observations', { exact: true }).click();
  await expect(point.getByLabel('What did you observe here?')).toBeVisible();
  await expect(point).not.toContainText(note);
});

test('the rider flag form targets the chosen service observation', async ({ page }, info) => {
  test.skip(process.env.E2E_TRIP_ROUTE !== '1', 'Requires the rider route fixture');
  const f = riderSet(info);
  await signInThroughApi(page, f.riders.serviceflag.email, f.password);
  const id = crypto.randomUUID();
  await page.route('**/api/v1/services/*/observations?*', (route) =>
    route.fulfill({ json: { data: [{ id, note: 'Fixture opening hours', observed: '2026-01-01' }] } }),
  );
  let kind = '';
  await page.route('**/api/v1/me/service-observations/' + id + '/flag', (route) => {
    kind = route.request().postDataJSON().kind;
    return route.fulfill({ json: { data: { id } } });
  });
  await page.goto('/routes/e2e-trip-map');
  const point = page.locator('article').filter({ hasText: 'Fixture fuel stop' }).last();
  await point.getByText('Rider observations', { exact: true }).click();
  await point.getByText('Flag this observation').click();
  const flag = point.locator('form:has([name=kind])');
  await flag.locator('select').selectOption('dangerous');
  await flag.getByRole('button', { name: 'Submit for review' }).click();
  await expect(point.getByText('Submitted for review.')).toBeVisible();
  expect(kind).toBe('dangerous');
});
