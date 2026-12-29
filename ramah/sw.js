const CACHE = 'ramah-v25';
const CORE = [
  './',
  './index.html',
  './assets/styles.css',
  './assets/main.js',
  './assets/live.js',
  './assets/store.js',
  './manifest.webmanifest',
  './assets/ramah-emblem.webp',
  './assets/ramah-emblem-white.webp',
  './assets/submark.svg',
  './assets/hero-bg-1.webp',
  './assets/hero-bg-2.webp',
  './assets/hero-bg-3.webp',
  './assets/hero-bg-4.webp',
  './assets/video-poster-clean.webp',
  './assets/band-rider.webp',
  './assets/icon-horse.svg',
  './assets/icon-trophy.svg',
  './assets/icon-calendar.svg',
  './assets/icon-users.svg',
  './assets/ramah-film-poster.webp',
  './assets/gallery/gallery-01.jpg',
  './assets/gallery/gallery-02.jpg',
  './assets/gallery/gallery-03.jpg',
  './assets/gallery/gallery-04.jpg',
  './assets/icon-192.png',
  './assets/icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.headers.get('range') || /\.(mp4|webm)$/i.test(url.pathname)) return;

  // page navigations: network first, cached shell when offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('./index.html')));
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
