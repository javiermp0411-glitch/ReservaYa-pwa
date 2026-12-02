const CACHE_NAME = 'reservaya-shell-v5';
const OFFLINE_URL = '/offline.html';
const OFFLINE_DOCUMENTS = [
  { route: '/centro-de-ayuda', copy: '/offline-docs/centro-de-ayuda.html' },
  { route: '/politica-de-cancelacion', copy: '/offline-docs/politica-de-cancelacion.html' },
  { route: '/terminos-y-condiciones', copy: '/offline-docs/terminos-y-condiciones.html' },
];
const APP_SHELL = [
  OFFLINE_URL,
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/offline-docs/info.css',
  ...OFFLINE_DOCUMENTS.map(({ copy }) => copy),
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('reservaya-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ),
    ),
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (
    request.method !== 'GET' ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/auth/') ||
    url.pathname.startsWith('/_next/data/')
  ) {
    return;
  }

  const offlineDocument = OFFLINE_DOCUMENTS.find(({ route }) => route === url.pathname);
  if (request.mode === 'navigate' && offlineDocument) {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(offlineDocument.copy)) || Response.error();
      }),
    );
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(OFFLINE_URL)) || Response.error();
      }),
    );
    return;
  }

  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const cached = await cache.match(request);
        if (cached) return cached;

        const response = await fetch(request);
        if (response.ok) await cache.put(request, response.clone());
        return response;
      }),
    );
  }
});
