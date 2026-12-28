// Service worker de Mi Centro: primero red, y copia guardada si no hay internet.
const CACHE = 'mi-centro-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  if (new URL(r.url).origin !== self.location.origin) return; // nunca tocar las llamadas a Google
  e.respondWith((async () => {
    try {
      const net = await fetch(r);
      if (net.ok) (await caches.open(CACHE)).put(r, net.clone());
      return net;
    } catch (err) {
      const hit = await caches.match(r);
      if (hit) return hit;
      if (r.mode === 'navigate') {
        const home = await caches.match(self.registration.scope);
        if (home) return home;
      }
      throw err;
    }
  })());
});
