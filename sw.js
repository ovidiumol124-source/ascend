const C = 'ascend-v14';
const FILES = ['./', 'index.html', 'manifest.json', 'css/app.css', 'js/scenes.js', 'js/body.js', 'js/data.js', 'js/core.js', 'js/ui.js', 'js/i18n.js', 'js/views.js', 'js/insights.js', 'js/trade.js', 'js/sync.js', 'js/app.js', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// întâi internetul (ca actualizările să apară imediat), iar fără internet, copia salvată
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === self.location.origin;
  e.respondWith(fetch(same ? new Request(e.request, { cache: 'no-cache' }) : e.request).then((r) => {
    if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(C).then((c) => c.put(e.request, cp)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || caches.match('index.html'))));
});
