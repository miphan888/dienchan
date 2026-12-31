/* Diện Chẩn — service worker (offline cache) */
var CACHE = 'dienchan-v7';
var CORE = [
  './', 'index.html', 'app.css', 'app.js', 'chart.js', 'art.js', 'manifest.webmanifest',
  'data/points.js', 'data/classify.js', 'data/conditions.js', 'data/articles.js', 'data/detail.js',
  'data/content.js', 'data/diagrams.js', 'data/guides.js', 'data/uses.js', 'data/meta.js', 'data/chart.js',
  'charts/front.jpg', 'charts/side.jpg',
  'icons/icon-192.png', 'icons/icon-512.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) caches.open(CACHE).then(function (c) { c.put(req, res.clone()); });
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
