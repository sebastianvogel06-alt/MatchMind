const V = 'matchmind-v34', CORE = ['./', 'index.html', 'app.css', 'app.js', 'health.js', 'fokus.js', 'coach.js', 'check.js', 'body.js', 'hud.js', 'swing.js', 'config.js', 'plan.json'];
const OPT = ['plan.enc'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' }))).then(() => Promise.all(OPT.map(u => c.add(u).catch(() => { })))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V && x !== 'mm-img').map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  // Bilder: einmal laden, dann aus dem Speicher (auch offline)
  if (/^https:\/\/raw\.githubusercontent\.com\/yuhonas\//.test(u.href)) { e.respondWith(caches.open('mm-img').then(c => c.match(u.href).then(h => h || fetch(u.href, { mode: 'cors' }).then(r => { if (r.ok) c.put(u.href, r.clone()); return r; })))); return; }
  if (u.href.startsWith('https://www.gstatic.com/firebasejs/')) { e.respondWith(caches.match(e.request).then(h => h || fetch(e.request).then(r => { const x = r.clone(); caches.open(V).then(c => c.put(e.request, x)); return r; }))); return; }
  if (u.origin !== location.origin || u.pathname.startsWith('/__/')) return;
  // App und Plan: immer frisch, offline aus dem Speicher
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const x = r.clone(); caches.open(V).then(c => c.put(e.request, x)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(h => h || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
