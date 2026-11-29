// Wingpup service worker.
// Code, styles, data and pages: network first (always fresh), cache only as an offline fallback.
// Images and media: cache first. Upgrading from an older version reloads open tabs once.
const V = "wingpup-v4";
const SHELL = ["/", "/css/app.css", "/js/app.js", "/js/art.js", "/js/studio.js", "/data/products.json", "/manifest.webmanifest",
  "/icons/icon-192.png", "/icons/favicon-48.png", "/media/hero-night.webp", "/media/logo-96.webp", "/media/logo-192.webp", "/media/logo-192.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    const old = keys.filter(k => k !== V && k !== V + "-img");
    await Promise.all(old.map(k => caches.delete(k)));
    await self.clients.claim();
    if (old.length) { // an older version was running: reload open tabs so code and styles match
      const wins = await self.clients.matchAll({ type: "window" });
      for (const w of wins) { try { await w.navigate(w.url); } catch {} }
    }
  })());
});

const isMedia = url => /\.(png|jpe?g|webp|avif|svg|ico|mp4|webm)$/i.test(url.pathname);
async function networkFirst(req, fallbackUrl) {
  const cache = await caches.open(V);
  try {
    const res = await fetch(req, { cache: "no-cache" });
    if (res.ok) cache.put(fallbackUrl || req, res.clone());
    return res;
  } catch {
    return (await cache.match(fallbackUrl || req, { ignoreSearch: true })) || (await cache.match("/")) || Response.error();
  }
}
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (url.pathname.startsWith("/api/")) return;
    if (req.mode === "navigate") { e.respondWith(networkFirst(req, "/")); return; }
    if (isMedia(url)) {
      e.respondWith(caches.open(V + "-img").then(async c => (await c.match(req)) || fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; })));
      return;
    }
    e.respondWith(networkFirst(req));
  } else if (url.hostname === "cdn.shopify.com") {
    e.respondWith(caches.open(V + "-img").then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); if (r.ok || r.type === "opaque") { c.put(req, r.clone()); trim(c, 40); } return r;
    }));
  }
});
async function trim(c, max) { const ks = await c.keys(); for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]); }
