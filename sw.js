const CACHE_NAME = 'workflow-v1';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './icon.svg',
  './convocatorias y residencias artísticas.html',
  './CV_Carta_ATS.html',
  './Seguimiento y control.html',
  './Seguimiento_Postulaciones.html',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;

  // Solo interceptamos peticiones de tipo "document" (HTML) para manejar el caché offline
  if (request.destination === 'document') {
    event.respondWith(
      caches.match(request).then(cachedResponse => {
        if (cachedResponse) {
          return cachedResponse; // Devuelve la versión en caché
        }
        // Si no está en caché, intenta la red
        return fetch(request)
          .then(networkResponse => {
            // Clona la respuesta para poder guardarla en caché
            const responseToCache = networkResponse.clone();
            // Sólo cacheamos respuestas exitosas (200)
            if (networkResponse.ok) {
              event.waitUntil(
                caches.open(CACHE_NAME).then(cache => {
                  cache.put(request, responseToCache);
                })
              );
            }
            return networkResponse;
          })
          .catch(() => {
            // Si falla la red, intenta servir index.html (la página principal)
            return caches.match('index.html');
          });
      } else {
        // Para otros tipos de recursos (imágenes, CSS, JS) simplemente sirve desde caché o red
        event.respondWith(
          caches.match(request).then(cached => cached || fetch(request))
        );
      }
});