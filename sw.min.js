/* Published as /sw.min.js after Jekyll. Blog pages refresh online and
   retain an offline fallback. Leave other GitHub Pages projects alone. */
importScripts('./assets/js/data/swconf.js');
const cacheName = 'laoyu-blog-' + swconf.cacheName;
const supported = /^(?:\/(?:index\.html)?$|\/page\d+\/|\/(?:software|archives|about|tags|categories|calendar|ar|aicoding|posts|world)\/|\/assets\/(?:portal|css|js|lib-custom)\/)/;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    if (!swconf.purge) {
      const cache = await caches.open(cacheName);
      await Promise.allSettled(swconf.resources.map(path =>
        cache.add(new Request(new URL(path, self.location.origin), {cache:'reload'}))));
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (/^(laoyu-blog-)?chirpy-\d+$/.test(key) && (key !== cacheName || swconf.purge)) {
        await caches.delete(key);
      }
    }
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data === 'SKIP_WAITING') event.waitUntil(self.skipWaiting());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (swconf.purge || req.method !== 'GET' || req.headers.has('range') ||
      url.origin !== self.location.origin || !supported.test(url.pathname) ||
      swconf.interceptor.paths.some(path => url.pathname.startsWith(path)) ||
      swconf.interceptor.urlPrefixes.some(prefix => req.url.startsWith(prefix))) return;
  const online = fetch(req, {cache: req.mode === 'navigate' ? 'no-cache' : req.cache});
  event.waitUntil(online.then(response => {
    if (response.ok && !response.redirected && !url.search &&
        !/no-store|private/i.test(response.headers.get('Cache-Control') || '')) {
      const copy = response.clone();
      return caches.open(cacheName).then(cache => cache.put(req, copy));
    }
  }).catch(() => {}));
  event.respondWith(online.catch(async error => {
    const cache = await caches.open(cacheName);
    const saved = await cache.match(req, {ignoreSearch:true});
    if (saved) return saved;
    throw error;
  }));
});
