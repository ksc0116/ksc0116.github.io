// 오프라인 실행: 저장본을 바로 보여 주고, 인터넷이 되면 뒤에서 새 버전을 받아 둔다
const NAME = 'shift-calendar-v2';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shift-calendar-') && k !== NAME).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(NAME).then(async c => {
    const old = await c.match(key);
    const fresh = fetch(e.request.url, {cache: 'no-cache'}).then(async r => { if (r.ok) await c.put(key, r.clone()); return r; });
    if (!old) return fresh;
    e.waitUntil(fresh.catch(() => {}));
    return old;
  }));
});
