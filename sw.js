const C = 'ascend-v21';
const FILES = ['./', 'index.html', 'manifest.json', 'css/app.css', 'js/scenes.js', 'js/body.js', 'js/data.js', 'js/core.js', 'js/ui.js', 'js/i18n.js', 'js/views.js', 'js/insights.js', 'js/days.js', 'js/trade.js', 'js/sync.js', 'js/app.js', 'icons/icon-192.png', 'icons/icon-512.png'];
const WAIT = 2500; // cât așteptăm internetul înainte să pornim din copia salvată
self.addEventListener('install', (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// întâi internetul (ca actualizările să apară imediat). Dacă semnalul e slab și nu răspunde în 2,5 s,
// pornim din copia salvată, iar versiunea nouă se salvează în fundal pentru data viitoare.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const same = new URL(e.request.url).origin === self.location.origin;
  const net = fetch(same ? new Request(e.request, { cache: 'no-cache' }) : e.request);
  const save = net.then((r) => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); return caches.open(C).then((c) => c.put(e.request, cp)); } }).catch(() => {});
  const cached = () => caches.match(e.request, { ignoreSearch: true });
  e.respondWith(new Promise((resolve) => {
    let done = false;
    const finish = (r) => { if (done || !r) return false; done = true; resolve(r); return true; };
    const timer = setTimeout(() => { cached().then(finish); }, WAIT);
    net.then((r) => { clearTimeout(timer); finish(r); }, () => {
      clearTimeout(timer);
      cached().then((hit) => hit || caches.match('index.html')).then((r) => { if (!finish(r)) finish(Response.error()); });
    });
  }));
  e.waitUntil(save);
});
