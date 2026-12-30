// Internet primeiro, para receber atualizações; cópia salva quando estiver sem conexão.
const C = 'metas2027-v1';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); });
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('metas2027-') && k !== C) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  const key = r.mode === 'navigate' ? './' : r;
  const net = fetch(r).then(async x => { if (x.ok) await (await caches.open(C)).put(key, x.clone()); return x; });
  const slow = new Promise(ok => setTimeout(ok, 4000));
  e.waitUntil(net.catch(() => {}));
  e.respondWith(Promise.race([net, slow]).catch(() => null).then(async x => x || await caches.match(key) || net));
});
