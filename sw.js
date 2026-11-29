// Wingpup service worker: app shell offline, fresh product data, cached product photos.
const V = "wingpup-v3";
const SHELL = ["./", "index.html", "css/app.css", "js/app.js", "js/art.js", "js/studio.js", "data/products.json", "manifest.webmanifest", "icons/icon-192.png", "icons/favicon-48.png", "media/hero-night.webp", "media/logo-96.webp", "media/logo-192.webp", "media/logo-192.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== V + "-img").map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.pathname.includes("/api/")) return;
  if (url.origin === location.origin) {
    // products.json: network first so price edits show immediately; everything else: stale-while-revalidate
    if (url.pathname.endsWith("products.json")) {
      e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); return r; }).catch(() => caches.match(req)));
      return;
    }
    e.respondWith(caches.match(req, { ignoreSearch: req.mode === "navigate" }).then(hit => {
      const net = fetch(req).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(req, c)); } return r; }).catch(() => hit || caches.match("index.html"));
      return hit || net;
    }));
  } else if (url.hostname === "cdn.shopify.com") {
    e.respondWith(caches.open(V + "-img").then(async c => {
      const hit = await c.match(req); if (hit) return hit;
      const r = await fetch(req); if (r.ok || r.type === "opaque") { c.put(req, r.clone()); trim(c, 40); } return r;
    }));
  }
});
async function trim(c, max) { const ks = await c.keys(); for (let i = 0; i < ks.length - max; i++) await c.delete(ks[i]); }
