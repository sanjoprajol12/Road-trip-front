import assert from 'node:assert/strict';

const origin = new URL(process.env.PUBLIC_ORIGIN ?? '');
assert.ok(
  ['http:', 'https:'].includes(origin.protocol) && origin.href === origin.origin + '/',
  'PUBLIC_ORIGIN must be an HTTP origin',
);

function detailPath(path, label) {
  assert.match(path ?? '', /^\/(routes|destinations)\/[a-z0-9][a-z0-9-]*$/, label);
  return path;
}

const detail = detailPath(process.argv[2], 'Pass a published destination or route path');
const unpublished =
  process.argv[3] && detailPath(process.argv[3], 'The optional second path must be unpublished');

function get(path, options = {}) {
  const url = new URL(path, origin);
  assert.equal(url.origin, origin.origin, 'Checks must stay on the rider origin');
  return fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(5000), ...options });
}

async function checkPublicPage(path) {
  const response = await get(path === '/' ? path : path + '?release-check=1');
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get('content-type') ?? '', /text\/html/i, path);
  assert.match(response.headers.get('cache-control') ?? '', /\bno-store\b/i, path);
  assert.doesNotMatch(response.headers.get('x-robots-tag') ?? '', /noindex/i, path);
  const html = await response.text();
  const head = html.split('</head>', 1)[0];
  const canonical = new URL(path, origin).href;
  assert.ok(head.includes(`rel="canonical" href="${canonical}"`), 'Incorrect canonical for ' + path);
  assert.ok(head.includes(`property="og:url" content="${canonical}"`), 'Incorrect sharing URL for ' + path);
  assert.match(head, /<meta [^>]*property="og:title" content="[^"]+"/, 'Missing sharing title for ' + path);
  return html;
}

try {
  const site = await get('/api/v1/site');
  assert.equal(site.status, 200, 'Public API proxy');
  const { data } = await site.json();
  assert.equal(typeof data?.name, 'string', 'Public site settings');
  assert.equal(data.maintenance, false, 'Public site is in maintenance');

  const home = await checkPublicPage('/');
  await checkPublicPage(detail);
  const asset = home.match(/src="(\/assets\/[a-zA-Z0-9._-]+\.js)"/)?.[1];
  assert.ok(asset, 'No JavaScript entry referenced by the homepage');
  const script = await get(asset, { method: 'HEAD' });
  assert.equal(script.status, 200, 'JavaScript entry');
  assert.match(script.headers.get('content-type') ?? '', /javascript/i, 'JavaScript content type');

  const account = await get('/account', { method: 'HEAD' });
  assert.equal(account.status, 200, 'Account shell');
  assert.match(account.headers.get('x-robots-tag') ?? '', /\bnoindex\b/i, 'Account indexing header');

  const pack = await get('/ride-pack');
  assert.ok([301, 308].includes(pack.status), 'Offline pack redirect');
  assert.equal(new URL(pack.headers.get('location'), origin).href, new URL('/ride-pack/', origin).href);
  assert.equal((await get('/ride-pack/', { method: 'HEAD' })).status, 200, 'Offline pack entry');

  if (unpublished) {
    const hidden = await get(unpublished);
    assert.equal(hidden.status, 404, unpublished);
    assert.match(hidden.headers.get('x-robots-tag') ?? '', /\bnoindex\b/i, unpublished);
    assert.doesNotMatch(await hidden.text(), /rel="canonical"|property="og:url"/, unpublished);
  }

  console.log('Rider release checks passed' + (unpublished ? ', including the unpublished detail' : ''));
} catch (error) {
  console.error('Rider release check failed:', error.message);
  if (error instanceof assert.AssertionError && typeof error.actual === 'number') {
    console.error('Received', error.actual, 'expected', error.expected);
  }
  process.exitCode = 1;
}
