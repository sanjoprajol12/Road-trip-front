import { expect, test } from '@playwright/test';
import { riderSet } from './fixtures';
import { axe, fits, ORIGIN, signInThroughApi } from './helpers';
import { latestEmailTo, linkIn } from './mailpit';

// S1.4-P3 against the real API over HTTP: an unconfirmed fixture rider sees the banner, asks for a new link,
// opens the real link from Mailpit and is confirmed. The link's token follows B9: removed from the address bar
// before the router starts, never stored, logged or put in a URL, sent once in one request body.

// Traces, videos and screenshots would capture the token and password: off for this file.
test.use({ trace: 'off', video: 'off', screenshot: 'off' });

test('confirm email: banner, a new link from Mailpit, confirmed once, and the link then refused', async ({
  page,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 780 });
  const f = riderSet(info);
  const rider = f.riders.unconfirmed;
  await signInThroughApi(page, rider.email, f.password);

  // The banner: what the rider cannot do yet, and a new link.
  await page.goto('/');
  const banner = page.getByRole('region', { name: 'Email confirmation' });
  await expect(banner).toContainText('Until you do, you can read but not post or change anything.');
  await fits(page);
  await axe(page);
  await banner.getByRole('button', { name: 'Send a new link' }).click();
  await expect(banner.getByRole('status')).toContainText(`A new link is on its way to ${rider.email}.`);

  // The real email and its one-time link to this site.
  const mail = await latestEmailTo(rider.email);
  expect(mail.subject).toBe('Confirm your email address');
  const link = linkIn(mail.text, '/verify-email');
  expect(link.startsWith(`${ORIGIN}/verify-email#token=`)).toBe(true);
  const token = decodeURIComponent(link.split('#token=')[1]!);

  const requests: { url: string; body: string | null }[] = [];
  const consoleLines: string[] = [];
  page.on('request', (r) => requests.push({ url: r.url(), body: r.postData() }));
  page.on('console', (m) => consoleLines.push(m.text()));

  await page.goto(link);
  await expect(page.getByText('Email address confirmed')).toBeVisible();
  expect(page.url()).toBe(`${ORIGIN}/verify-email`); // removed before the router started
  await expect(banner).toHaveCount(0); // confirmed: the banner is gone
  await axe(page);

  // B9 leak checks: the token only in the body of the one confirmation request.
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  expect(await page.content()).not.toContain(token);
  for (const line of consoleLines) expect(line).not.toContain(token);
  for (const r of requests) expect(decodeURIComponent(r.url)).not.toContain(token);
  expect(requests.filter((r) => r.body?.includes(token)).map((r) => new URL(r.url).pathname)).toEqual([
    '/api/v1/auth/email/verify',
  ]);
  expect((await (await page.request.get('/api/v1/auth/session')).json()).data.rider.emailVerified).toBe(true);

  // The same link again: used, so refused. Leave the page first: from /verify-email itself the link would only
  // change the fragment, which browsers handle without loading the page (opening it from the email loads it).
  await page.goto('/');
  await page.goto(link);
  await expect(page.getByText('This link cannot be used')).toBeVisible();
  expect(page.url()).toBe(`${ORIGIN}/verify-email`);
});

test('confirm email: the page without a link says to open the email, and sends nothing', async ({ page }) => {
  const posts: string[] = [];
  page.on('request', (r) => {
    if (r.method() === 'POST') posts.push(r.url());
  });
  await page.goto('/verify-email');
  await expect(page.getByText('Open the link from your email')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Sign in to ask for a new link.' })).toBeVisible();
  await axe(page);
  expect(posts).toEqual([]);
});
