// 오프라인 캐시 (https 또는 localhost에서만 동작)
// 화면(HTML)은 인터넷 되면 최신본 → 안 되면 캐시, 음성·아이콘은 캐시 우선
const CACHE = 'healing-trip-v9';
const AUDIO = ["t0", "t1", "t2", "r4", "t3", "t4", "r5", "r6", "r7", "r8", "r9", "r10", "r11", "r12", "r13", "n0", "n1", "n3", "n4", "n5", "n6", "n7", "n8", "n9", "n10", "n11", "n12", "n13", "n14", "c4", "c5", "p0", "p1", "p2", "p3", "p4", "p12", "p13", "p14", "p5", "p6", "p7", "p8", "p9", "p10", "p11", "p15", "p16", "p17", "d0", "d1", "d2", "d3", "d4", "d5", "d6", "d7", "w0", "w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8", "w9", "w10", "w11", "w12", "w13", "w14", "w15", "w16", "w17", "w18", "w19", "w20", "w21", "w22", "w23", "w24", "w25", "w26", "w27", "w28", "w29", "w30", "w31", "w32", "w33", "w34", "w35", "w36", "w37", "w38", "w39"];
const ASSETS = ['./', './index.html', './manifest.json', './icon.svg', ...AUDIO.map(k => './audio/' + k + '.mp3')];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || req.url.endsWith('.html') || req.url.endsWith('/');
  if (isPage) {
    e.respondWith(
      fetch(req).then(res => {
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
    );
  } else {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});
