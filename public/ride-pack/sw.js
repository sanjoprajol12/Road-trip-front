/* global self, fetch, caches, URL */
const cacheName = 'mrn-pack-v4';
const assets = ['index.html', 'style.css', 'reader.js', 'manifest.webmanifest', 'mark.svg'].map(
  (file) => new URL(file, self.registration.scope).href,
);
self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(assets))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (/^mrn-pack-v[0-9]+$/.test(key) && key !== cacheName) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener('fetch', (e) => {
  if (e.request.method === 'GET' && assets.includes(e.request.url))
    e.respondWith(
      caches
        .open(cacheName)
        .then((cache) => cache.match(e.request))
        .then((r) => r || fetch(e.request)),
    );
});
