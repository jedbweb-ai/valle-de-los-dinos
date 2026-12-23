/* juega sin internet: primero la version nueva de la red, si no hay, la guardada */
const C = 'dinos-ebf5cd4f', BASE = ['./', 'manifest.webmanifest', 'iconos/icono-192.png', 'iconos/icono-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(BASE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dinos-') && n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url); if (r.method !== 'GET') return;
  if (r.mode === 'navigate') {
    const net = fetch(r).then(res => { if (res.ok) { const k = res.clone(); e.waitUntil(caches.open(C).then(c => c.put('./', k))); } return res; });
    const wait = new Promise(ok => setTimeout(ok, 5000)).then(() => caches.match('./')).then(m => m || net);
    e.respondWith(Promise.race([net, wait]).catch(() => caches.match('./'))); return;
  }
  if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const k = res.clone(); e.waitUntil(caches.open(C).then(c => c.put(r, k))); } return res; })));
});
