// Cache only this game, even if the GitHub Pages account hosts other sites.
// Change the version with every release to stage an updated copy before switching.
const prefix = 'fluffys-little-world:';
const version = prefix + 'f191701b3d304eaa';
const root = self.registration.scope;
const appFiles = [
  './', './manifest.webmanifest', './icons/apple-touch-icon.png',
  './icons/fluffy-64.png', './icons/fluffy-192.png',
  './icons/fluffy-512.png', './icons/fluffy-maskable-512.png'
].map(path => new URL(path, root).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    // Allow a fresh browser-cached page on first install. Revalidate on upgrades.
    const policy = self.registration.active ? 'no-cache' : 'default';
    await cache.addAll(appFiles.map(url => new Request(url, { cache: policy })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter(k => k.startsWith(prefix) && k !== version);
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const path = new URL(req.url);
  path.search = '';
  path.hash = '';
  const key = path.href === root + 'index.html' ? root : path.href;
  if (!appFiles.includes(key)) return;
  event.respondWith((async () => {
    const hit = await caches.match(key, { cacheName: version }).catch(() => null);
    return hit || fetch(req);
  })());
});
