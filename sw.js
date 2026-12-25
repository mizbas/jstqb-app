// オフライン用。まず通信し、つながらないときだけ保存済みを使う。公開用のファイルを変えたら番号を上げる
const C = 'jstqb-15', F = ['./', 'index.html', 'app.css', 'app.js', 'engine.js', 'data/ch1.js', 'data/ch2.js', 'data/ch3.js', 'data/ch4.js', 'data/ch5.js', 'data/ch6.js', 'manifest.webmanifest', 'icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('jstqb-') && x !== C).map(x => caches.delete(x))))));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r.ok ? r : caches.open(C).then(c => c.match(e.request, { ignoreSearch: true })).then(x => x || r); }).catch(() => caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }))));
});
