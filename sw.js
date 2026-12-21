/* Toaster1D - caché de dependencias y recursos externos */
const CACHE_NAME = "toaster1d-assets-v1";

self.addEventListener("install", event => {
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith("toaster1d-") && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  // No interceptar navegación ni APIs; cachear librerías, CSS, fuentes, texturas y recursos GET.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request, { ignoreVary: true });
    if (cached) return cached;

    try {
      const response = await fetch(request);
      // Las respuestas normales y opaque (CDN) se pueden almacenar.
      if (response && (response.ok || response.type === "opaque")) {
        try { await cache.put(request, response.clone()); } catch (e) {
          console.warn("No se pudo guardar en caché:", request.url, e);
        }
      }
      return response;
    } catch (error) {
      // Si no hay internet, intentar una coincidencia por URL.
      const fallback = await cache.match(request.url, { ignoreVary: true });
      if (fallback) return fallback;
      throw error;
    }
  })());
});
