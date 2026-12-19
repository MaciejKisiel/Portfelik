// Prosty service worker: pozwala zainstalować Portfelik jako aplikację.
// Zapamiętuje tylko tę stronę startową i ikony; dane budżetu zawsze idą prosto z Google.
var CACHE = 'portfelik-v1';
var PLIKI = ['./', './index.html', './manifest.webmanifest', './ikona-192.png', './ikona-512.png', './favicon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PLIKI); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== CACHE; }).map(function (x) { return caches.delete(x); })); }));
  self.clients.claim();
});
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;   // Google: bez ingerencji
  e.respondWith(fetch(e.request).then(function (r) {
    var kopia = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, kopia); }); return r;
  }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
