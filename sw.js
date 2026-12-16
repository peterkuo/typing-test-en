/* KeyFlow Offline-First PWA Service Worker */
const CACHE_NAME = 'keyflow-cache-v2.0';
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './favicon.svg',
  './og-image.svg',
  './manifest.webmanifest',
  './js/i18n.js',
  './js/words.js',
  './js/passages.js',
  './js/data.js',
  './js/audio.js',
  './js/storage.js',
  './js/engine.js',
  './js/charts.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Only cache same-origin app assets; never intercept third-party analytics
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req).then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      }).catch(() => cached);

      return cached || networkFetch;
    })
  );
});
