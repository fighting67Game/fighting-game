// Dateien mit Prüfsumme im Namen ändern sich nie: einmal laden, dann aus dem Speicher. Alles andere immer frisch, damit jeder die neueste Version hat.
const C = 'fg-1', fest = u => /\/(Build|StreamingAssets\/lager)\//.test(u.pathname);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (fest(u)) { e.respondWith((async () => { const c = await caches.open(C), h = await c.match(u.href); if (h) return h; const r = await fetch(e.request); if (r.status === 200) { try { await c.put(u.href, r.clone()); } catch (x) { } } return r; })()); return; }
  e.respondWith((async () => { const c = await caches.open(C); try { const r = await fetch(e.request, { cache: 'no-cache' }); if (r.status === 200) c.put(u.href, r.clone()).catch(() => { }); return r; } catch (x) { return (await c.match(u.href)) || Response.error(); } })());
});
// Alte Versionen wegwerfen
self.addEventListener('message', e => { if (!Array.isArray(e.data)) return; const da = new Set(e.data); e.waitUntil((async () => { const c = await caches.open(C); for (const q of await c.keys()) if (fest(new URL(q.url)) && !da.has(q.url)) await c.delete(q);
  // Den Rest still im Hintergrund holen, eins nach dem anderen. Danach gibt es keine Ladezeiten mehr
  for (const u of e.data) { if (await c.match(u)) continue; try { const r = await fetch(u); if (r.status === 200) await c.put(u, r); } catch (x) { return; } } })()); });
