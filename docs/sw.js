// Service worker: makes Bloomletter installable and usable offline.
// Pages and app files are network-first (always fresh when online, cached copy
// when offline). Fonts are cache-first since they never change.
const CACHE = 'bloomletter-v1';
const CORE = [
  './', 'index.html', 'letter.html', 'styles.css', 'app.js', 'catalog.json', 'pwa.js',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'flowers/red-roses.svg', 'flowers/pink-peonies.svg', 'flowers/sunflowers.svg', 'flowers/spring-tulips.svg',
  'flowers/white-daisies.svg', 'flowers/lavender.svg', 'flowers/stargazer-lilies.svg', 'flowers/wildflowers.svg',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(req, copy));
      return res;
    })));
    return;
  }

  if (url.origin !== location.origin || url.pathname.includes('/api/')) return;

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
