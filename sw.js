// 오프라인 캐시 (https 또는 localhost에서만 동작)
// 화면(HTML)은 인터넷 되면 최신본 → 안 되면 캐시, 음성·아이콘은 캐시 우선
const CACHE = 'hyodo-trip-v5';
const ASSETS = ['./', './index.html', './manifest.json', './icon.svg',
  ...['t0','t1','t2','t3','t4','c0','c1','c2','c3','c4','c5','h0',
     ...Array.from({length:15},(_,i)=>'n'+i)].map(k => './audio/' + k + '.mp3')];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
  );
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
