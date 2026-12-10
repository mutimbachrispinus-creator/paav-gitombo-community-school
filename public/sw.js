const CACHE_NAME = 'paav-gitombo-v4';
const STATIC_ASSETS = [
  '/manifest.json',
  '/favicon.ico?v=20261202b',
  '/icon.png?v=20261202b',
  '/images/pwa_icon_192.png?v=20261202b',
  '/images/pwa_icon_512.png?v=20261202b',
  '/images/pwa_maskable_192.png?v=20261202b',
  '/images/pwa_maskable_512.png?v=20261202b',
  '/images/paav_crest.png?v=20261202b',
  '/images/paav_crest.svg'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS).catch(() => {});
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      self.clients.claim(),
      caches.keys().then((keys) => {
        return Promise.all(
          keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
        );
      })
    ])
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);

  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/staff-portal') ||
    url.pathname.startsWith('/hidden-admin') ||
    url.pathname.startsWith('/admin') ||
    url.pathname.startsWith('/_next/') ||
    !url.protocol.startsWith('http') ||
    event.request.mode === 'navigate'
  ) {
    return;
  }

  if (url.pathname.includes('paav_crest') || url.pathname.includes('logo') || url.pathname.includes('icon')) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const clone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return networkResponse;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  if (url.pathname.startsWith('/images/')) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) => {
        return cache.match(event.request).then((cached) => {
          const fetchPromise = fetch(event.request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.status === 200) {
                cache.put(event.request, networkResponse.clone());
              }
              return networkResponse;
            })
            .catch(() => cached);
          return cached || fetchPromise;
        });
      })
    );
  }
});
