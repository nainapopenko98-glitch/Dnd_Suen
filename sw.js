const CACHE_NAME = 'dnd-spells-v10';
const ASSETS = [
  './',
  './index.html',
  './manifest.json',
  'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'
];

// Установка: кэшируем файлы
self.addEventListener('install', (e) => {
  self.skipWaiting(); // Принудительно активируем новый Service Worker
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
});

// Активация: удаляем старые кэши
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key))
      );
    })
  );
  self.clients.claim(); // Берем контроль над страницей сразу
});

// Единый обработчик fetch
self.addEventListener('fetch', (e) => {
  // Не кэшируем не-GET запросы (например, запросы к Supabase)
  if (e.request.method !== 'GET') return;

  // Стратегия "Сначала сеть, потом кэш" (Network First)
  e.respondWith(
    fetch(e.request)
      .then((response) => {
        // Если сеть есть, обновляем кэш свежей версией
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(e.request, responseClone);
        });
        return response;
      })
      .catch(() => {
        // Если сети нет, отдаем из кэша
        return caches.match(e.request);
      })
  );
});
