const C = 'mahami-v12';
const F = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mahami-') && k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// يفتح فورًا من الذاكرة، ثم يحدّث النسخة في الخلفية
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.includes('version.json') || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    caches.open(C).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(e.request, { cache: 'no-store' }).then(r => {
        if (r && r.ok && new URL(e.request.url).origin === location.origin) c.put(e.request, r.clone());
        return r;
      }).catch(() => hit);
      return hit || net;
    }))
  );
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const c of list) if ('focus' in c) return c.focus();
      return self.clients.openWindow('./');
    })
  );
});
