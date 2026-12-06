/* KY APP — service worker
   - قشرة التطبيق (HTML/CSS/JS/خطوط/أيقونات) بتتخزن عشان يفتح أوفلاين
   - صور الأعمال: cache-first مع تحديث في الخلفية
   - الفيديوهات: مش بتتخزن (حجم كبير) وبتشتغل من الشبكة
*/
const VERSION = 'ky-v4';
const SHELL = VERSION + '-shell';
const IMGS = VERSION + '-img';

const SHELL_FILES = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/app.css',
  './assets/app.js',
  './assets/data.js',
  './assets/logo.png',
  './assets/logo-gold.png',
  './assets/fonts/cairo-arabic.woff2',
  './assets/fonts/cairo-latin.woff2',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL).then((c) => Promise.allSettled(SHELL_FILES.map((f) => c.add(new Request(f, { cache: 'reload' })))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  // فيديوهات: من الشبكة مباشرة
  if (/\.(mp4|webm|mov)$/i.test(url.pathname)) return;

  // صفحات: شبكة الأول، ولو مفيش نت نرجع القشرة
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(SHELL).then((c) => c.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // قشرة التطبيق: كاش الأول
  if (SHELL_FILES.some((f) => url.pathname.endsWith(f.replace('./', '/')))) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req)));
    return;
  }

  // صور: كاش الأول + تحديث في الخلفية
  if (/\.(jpe?g|png|webp|avif|svg|woff2)$/i.test(url.pathname)) {
    e.respondWith(
      caches.open(IMGS).then(async (cache) => {
        const hit = await cache.match(req);
        const net = fetch(req).then((res) => {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(() => null);
        return hit || (await net) || new Response('', { status: 504 });
      })
    );
  }
});
