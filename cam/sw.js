const CACHE_NAME = 'mihome-cam-shell-v84-desktop-unified';
const SHELL_ASSETS = ['./', './index.html', './apple-touch-icon.png', './header-badge-128.png'];

self.addEventListener('install', event => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then(c => c.addAll(SHELL_ASSETS)).catch(() => {}));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('sw.js') || url.pathname.endsWith('go.html') || url.pathname.endsWith('endpoints.json') || url.pathname.includes('/api/') || url.pathname.includes('/archive/') || url.pathname.includes('/staging/')) return;
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html')) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const netResp = await fetch(req, { cache: 'no-cache' });
        if (netResp && netResp.ok) {
          cache.put('./index.html', netResp.clone()).catch(() => {});
          cache.put(req, netResp.clone()).catch(() => {});
          return netResp;
        }
      } catch (e) {}
      const cached = await cache.match('./index.html', { ignoreSearch: true }) || await cache.match(req, { ignoreSearch: true });
      return cached || Response.error();
    })());
  }
});
