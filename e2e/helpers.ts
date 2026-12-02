import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';

// Shared by the public site's browser tests (S1.4). The site talks to the API only through its /api proxy, so
// these helpers do the same: requests from `page.request` share the page's cookies.
export const ORIGIN = 'http://localhost:4273';

export async function axe(page: Page) {
  // Playwright's Firefox crashes the page on the next interaction after an axe scan (session 10, admin):
  // axe runs in Chromium, WebKit and the mobile project; Firefox runs every other check.
  if (page.context().browser()?.browserType().name() === 'firefox') return;
  const r = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze();
  expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual(
    [],
  );
}

/** No horizontal scrolling at the current width (DESIGN_SYSTEM §5). */
export async function fits(page: Page) {
  const [scroll, width] = await page.evaluate(() => [
    document.documentElement.scrollWidth,
    window.innerWidth,
  ]);
  expect(scroll).toBeLessThanOrEqual(width);
}

/** A new rider for one test: a unique email on the E2E database and a throwaway passphrase. */
export function newRider(project: string, what: string) {
  const id = randomUUID().slice(0, 8);
  return {
    email: `e2e-site-${project}-${what}-${id}@example.test`,
    displayName: `E2E ${what}`,
    password: `e2e passphrase ${randomUUID()}`,
  };
}

/**
 * Signs a rider in through the API, so the page's browser context holds the rider cookie. Used with fixture
 * riders (e2e/fixtures.ts); only the sign-up journey registers through the API (5 per hour per IP).
 */
export async function signInThroughApi(page: Page, email: string, password: string) {
  const login = await page.request.post('/api/v1/auth/login', { data: { email, password } });
  expect(login.status()).toBe(200);
}
