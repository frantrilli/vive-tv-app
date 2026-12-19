/* Vive TV · Publicaciones: funciona sin conexión. La app se guarda en el celu; las noticias se buscan cuando hay internet. */
const V = 'vivetv-v10';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'render.js', 'logo_l.png', 'logo_d.png', 'manifest.webmanifest', 'fonts/fonts.css',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png',
  'fonts/JTUSjIg1_i6t8kCHKm459Wlhyw.woff2', 'fonts/JTUSjIg1_i6t8kCHKm459Wdhyzbi.woff2', 'fonts/pxiDyp8kv8JHgFVrJJLmy15VF9eO.woff2'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'vivetv-media').map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.headers.get('range')) return; // los videos se piden por partes: van directo a la red
  if (u.pathname.endsWith('/data/noticias.json')) { // primero la red, si no hay, lo último guardado
    e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(V).then(c => c.put('data/noticias.json', cp)); return r; }).catch(() => caches.match('data/noticias.json')));
    return;
  }
  if (u.pathname.includes('/data/media/')) { // fotos de las noticias: se guardan para ver sin conexión
    e.respondWith(caches.open('vivetv-media').then(async c => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok && !/video/.test(r.headers.get('content-type') || '')) c.put(e.request, r.clone()); return r; }));
    return;
  }
  // app: primero lo guardado, y se actualiza en segundo plano
  e.respondWith(caches.open(V).then(async c => { const hit = await c.match(e.request, { ignoreSearch: true }); const net = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit); return hit || net; }));
});
