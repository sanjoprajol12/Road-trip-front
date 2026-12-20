import assert from 'node:assert/strict';
import test from 'node:test';
import { metadataFor } from './live-metadata.mjs';

const origins = { apiOrigin: 'http://127.0.0.1:4001', publicOrigin: 'https://rides.example.test' };
const site = { name: 'Rides & routes', description: 'Fresh editorial copy.' };

function api(t, data) {
  return t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url.origin, origins.apiOrigin);
    assert.deepEqual(options.headers, { Accept: 'application/json' });
    return Object.hasOwn(data, url.pathname)
      ? Response.json({ data: data[url.pathname] })
      : new Response(null, { status: 404 });
  });
}

test('uses current public content, escaped tags and canonical links', async (t) => {
  const values = {
    '/api/v1/site': {
      ...site,
      front: { images: { banner: 'cover' } },
      frontMedia: [{ id: 'cover', alt: 'A trail "above" town' }],
    },
    '/api/v1/destinations/ridge': { name: '<Ridge>', description: 'Published\n  description.' },
  };
  api(t, values);
  const home = await metadataFor('/', origins);
  assert.equal(home.status, 200);
  assert.match(home.html, /<title[^>]*>Rides &amp; routes<\/title>/);
  assert.match(home.html, /https:\/\/rides\.example\.test\/api\/v1\/media\/cover\/image/);
  assert.match(home.html, /A trail &quot;above&quot; town/);
  const detail = await metadataFor('/destinations/ridge', origins);
  assert.match(detail.html, /&lt;Ridge&gt; · Rides &amp; routes/);
  assert.match(detail.html, /Published description\./);
  delete values['/api/v1/destinations/ridge'];
  const unpublished = await metadataFor('/destinations/ridge', origins);
  assert.equal(unpublished.status, 404);
  assert.equal(unpublished.noindex, true);
  assert.doesNotMatch(unpublished.html, /canonical|Ridge/);
});

test('private pages bypass the API and maintenance has no public metadata', async (t) => {
  const fetch = api(t, { '/api/v1/site': { ...site, maintenance: true } });
  const account = await metadataFor('/account/notifications', origins);
  assert.equal(account.status, 200);
  assert.equal(account.noindex, true);
  assert.equal(fetch.mock.callCount(), 0);
  const maintenance = await metadataFor('/routes', origins);
  assert.equal(maintenance.status, 503);
  assert.equal(maintenance.noindex, true);
  assert.doesNotMatch(maintenance.html, /canonical|Fresh editorial copy/);
});
