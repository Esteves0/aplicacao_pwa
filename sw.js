const CACHE_NAME = 'kanban-cache-v1';
const ASSETS_TO_CACHE = [
  'index.html',
  'style.css',
  'script.js',
  'manifest.json',
  'icone.png'
];

// Instala o Service Worker e guarda os arquivos no cache interno
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('PWA: Arquivos cacheados com sucesso!');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
});

// Ativa o Service Worker e limpa caches antigos se houver atualização
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('PWA: Limpando cache antigo');
            return caches.delete(cache);
          }
        })
      );
    })
  );
});

// Intercepta as requisições para fazer o app funcionar offline
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      // Retorna o arquivo do cache se encontrar, senão busca na internet
      return cachedResponse || fetch(event.request);
    })
  );
});
