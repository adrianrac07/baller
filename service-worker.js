<<<<<<< HEAD
const CACHE_NAME = 'netwise-offline-v2';
=======
const CACHE_NAME = 'netwise-offline-v5';
>>>>>>> 4bfaf48 (as)
const SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './data.js',
  './reviewer-guides.js',
  './manifest.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL);
    const response = await fetch('./data.js');
    const source = await response.text();
    const images = [...new Set([...source.matchAll(/"image":"([^"]+)"/g)].map(match => `./${match[1]}`))];
    await cache.addAll(images);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith('netwise-offline-') && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    if (cached) return cached;
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        const cache = await caches.open(CACHE_NAME);
        cache.put(event.request, response.clone());
      }
      return response;
    } catch {
      return new Response('This page is not cached yet. Connect once and reload to save it for offline use.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }
  })());
});
