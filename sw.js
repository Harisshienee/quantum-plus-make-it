// Offline cache: network first (so updates arrive), cached copy when there is no internet
const CACHE = 'qp-make-it-v14';
const FILES = ['./', 'index.html', 'spin.html', 'style.css', 'common.js', 'manifest.json', 'img/quantum-plus.png', 'vendor/three.min.js',
  'draw-game.html', 'code-tuktuk.html', 'colour-life.html', 'lantern-sheet.html', 'sheet.html', 'print-pack.html', 'lantern-art.js', 'sheet-marks.js', 'vendor/qrcode.min.js', 'sheets.html', 'characters.js', 'paper-app.html', 'beat-board.html', 'beat-sheet.html', 'beat-grid.js', 'ar-core.js', 'doodle.html', 'doodle-ai.js', 'doodle-model.bin'];

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(res => {
    const copy = res.clone();
    caches.open(CACHE).then(c => c.put(e.request, copy));
    return res;
  }).catch(() => caches.match(e.request)));
});
