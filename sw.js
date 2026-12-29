const V = "lib-v370";
const CORE = ['./', 'index.html', 'sec/work.html', 'sec/deen.html', 'sec/health.html', 'sec/social.html', 'sec/looks.html', 'sec/culture.html', 'sec/fun.html',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'version.json', 'reset.html'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(V)
      .then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(x => x !== V && x.indexOf('lib-') === 0).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', e => { if (e.data === 'skip') self.skipWaiting(); });

const OFFLINE = '<!doctype html><meta charset="utf-8"><body style="font:18px system-ui;text-align:center;padding:24px">الصفحة دي مش متخزنة لسه وانت أوف لاين.</body>';

function cacheHtml(req, res) {
  res.clone().text().then(t => {
    if (t && t.length > 800) caches.open(V).then(c => c.put(req, new Response(t, { status: res.status, statusText: res.statusText, headers: res.headers }))).catch(() => {});
  }).catch(() => {});
}

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) {
    if (u.hostname === 'basair-audio.surge.sh') {
      e.respondWith(caches.open('oa-v1').then(c => c.match(e.request, { ignoreSearch: true }).then(h => h || fetch(e.request))));
    }
    return;
  }

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request, { cache: 'no-store' })
        .then(r => { if (r && r.ok) cacheHtml(e.request, r); return r; })
        .catch(() => caches.open(V)
          .then(c => c.match(e.request, { ignoreSearch: true })
            .then(h => h || c.match('/index.html', { ignoreSearch: true })
              .then(h2 => h2 || new Response(OFFLINE, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } })))))
    );
    return;
  }

  e.respondWith(
    caches.open(V)
      .then(c => c.match(e.request, { ignoreSearch: true })
        .then(h => h || fetch(e.request).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(V).then(cc => cc.put(e.request, cp)).catch(() => {}); } return r; }))
        .catch(() => new Response('', { status: 504 })))
  );
});
