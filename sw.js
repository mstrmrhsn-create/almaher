/* أكاديمية الماهر - Service Worker
   الهدف: يخلّي المنصة تتثبّت كتطبيق، ويفضل كل تعديل تعمله يظهر للطلاب فورًا:
   - الصفحة والملفات: الأولوية للإنترنت دايمًا (مفيش نسخة قديمة تتعرض مع وجود نت)
   - لو النت فاصل: تتعرض آخر نسخة اتفتحت قبل كده
   - Firebase والخطوط والمواقع الخارجية: ماتتخزّنش وماتتعدّلش */
const CACHE = 'almaher-shell-v2';
const SHELL = ['./', 'index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'icon-maskable-192.png', 'icon-maskable-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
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
  if (url.origin !== self.location.origin) return;   // Firebase / fonts / أي موقع خارجي: يعدّي زي ما هو

  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined))
      )
  );
});
