// Wingpup app core: config, router, views, cart, waitlist, install prompt.
import { logoSVG } from "./art.js";

/* ---------------- utilities ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const store = {
  get(k, d) { try { const v = localStorage.getItem("wp_" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("wp_" + k, JSON.stringify(v)); } catch {} }
};
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const haptic = (ms = 8) => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };
let tt;
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("on");
  clearTimeout(tt); tt = setTimeout(() => el.classList.remove("on"), 2600);
}
const img = (src, w) => /cdn\.shopify\.com/.test(src) ? `${src}${src.includes("?") ? "&" : "?"}width=${w}` : src;
const srcset = src => /cdn\.shopify\.com/.test(src) ? [360, 540, 720, 1080].map(w => `${img(src, w)} ${w}w`).join(", ") : "";
function picture(src, alt, { sizes = "100vw", eager = false, cls = "" } = {}) {
  return `<span class="media ${cls}"><img src="${esc(img(src, 720))}" ${srcset(src) ? `srcset="${esc(srcset(src))}" sizes="${sizes}"` : ""} alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async" onload="this.parentNode.classList.add('loaded')" onerror="this.parentNode.classList.add('loaded','broken')"></span>`;
}
const ICON = {
  home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  studio: '<path d="M12 13c-2-5-6-8-9-6s1 7 6 7c-3 1-4 4-2 5s4-1 5-5c1 4 3 6 5 5s1-4-2-5c5 0 9-4 6-7s-7 1-9 6z"/>',
  shop: '<path d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9zM9 8V6.5a3 3 0 0 1 6 0V8"/>',
  cart: '<path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2"/><circle cx="9.5" cy="19.5" r="1.4"/><circle cx="17" cy="19.5" r="1.4"/>',
  more: '<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>'
};
const icon = (n, s = 24) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON[n]}</svg>`;

/* ---------------- app state ---------------- */
const app = { store, haptic, toast, esc, profile: store.get("profile", null) };
let cfg, money, studio = null;
let cart = store.get("cart", []);

/* ---------------- theme ---------------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $('meta[name="theme-color"]').setAttribute("content", t === "light" ? "#F4F6FF" : "#0B1026");
  const b = $("#themeBtn"); if (b) { b.innerHTML = icon(t === "light" ? "moon" : "sun", 22); b.setAttribute("aria-label", t === "light" ? "Switch to night theme" : "Switch to light theme"); }
  const m = $("#themeSwitch"); if (m) m.checked = t === "light";
}
function toggleTheme() { const t = document.documentElement.dataset.theme === "light" ? "dark" : "light"; store.set("theme", t); applyTheme(t); haptic(); }

/* ---------------- cart ---------------- */
const findProduct = id => cfg.products.find(p => p.id === id);
const findVariant = (p, vid) => p && p.variants.find(v => v.id === vid);
const cartCount = () => cart.reduce((n, i) => n + i.qty, 0);
function saveCart() {
  cart = cart.filter(i => i.qty > 0 && findVariant(findProduct(i.productId), i.variantId));
  store.set("cart", cart);
  const n = cartCount(), b = $("#cartBadge");
  b.textContent = n; b.hidden = !n;
  $("#tab-cart").setAttribute("aria-label", n ? `Cart, ${n} item${n > 1 ? "s" : ""}` : "Cart");
}
function totals() {
  let sub = 0;
  for (const i of cart) { const v = findVariant(findProduct(i.productId), i.variantId); if (v) sub += v.price * i.qty; }
  let save = 0, tier = null;
  const groups = {};
  for (const t of cfg.bundleTiers || []) {
    const key = t.productIds.join(",");
    const q = cart.filter(i => t.productIds.includes(i.productId)).reduce((n, i) => n + i.qty, 0);
    if (q >= t.minQty && (!groups[key] || t.offEach * q > groups[key].save)) groups[key] = { save: t.offEach * q, tier: t };
  }
  for (const k in groups) { save += groups[k].save; tier = groups[k].tier; }
  return { sub, save, total: Math.max(0, sub - save), tier };
}
app.addToCart = (productId, variantId, qty = 1, fromEl) => {
  const p = findProduct(productId), v = findVariant(p, variantId);
  if (!v || v.status === "coming_soon") return app.openWaitlist(productId, variantId);
  const ex = cart.find(i => i.productId === productId && i.variantId === variantId);
  ex ? ex.qty = Math.min(10, ex.qty + qty) : cart.push({ productId, variantId, qty });
  saveCart(); haptic(18);
  if (fromEl) confetti(fromEl);
  const badge = $("#cartBadge"); badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump");
  toast(`${v.name} ${p.title.replace(/^Wingpup /, "")} added to cart`);
};
function checkoutURL() {
  const parts = cart.map(i => { const v = findVariant(findProduct(i.productId), i.variantId); return v && v.shopifyVariantId && v.status !== "coming_soon" ? `${v.shopifyVariantId}:${i.qty}` : null; }).filter(Boolean);
  return parts.length ? `https://${cfg.store.shopifyDomain}/cart/${parts.join(",")}` : null;
}

/* ---------------- confetti ---------------- */
function confetti(el) {
  if (reduceMotion) return;
  const r = el.getBoundingClientRect(), c = document.createElement("canvas");
  c.className = "confetti"; c.width = innerWidth * 2; c.height = innerHeight * 2; document.body.appendChild(c);
  const x = c.getContext("2d"); x.scale(2, 2);
  const cols = ["#FFC94D", "#5CC8FF", "#FF6FB8", "#A45CFF", "#FFFFFF"];
  const P = Array.from({ length: 46 }, () => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 3, s: 3 + Math.random() * 4, c: cols[Math.random() * 5 | 0], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
  let f = 0;
  (function tick() {
    x.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of P) { p.vy += .32; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - f / 70); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }
    if (++f < 70) requestAnimationFrame(tick); else c.remove();
  })();
}

/* ---------------- sheets (bottom modal) ---------------- */
const sheet = () => $("#sheet");
function openSheet(html, { label = "Dialog", onClose } = {}) {
  const d = sheet();
  $("#sheetBody").innerHTML = html;
  d.setAttribute("aria-label", label);
  d._onClose = onClose;
  if (!d.open) { d.showModal(); document.documentElement.classList.add("lock"); }
  const f = d.querySelector("[autofocus]"); if (f) setTimeout(() => f.focus(), 250);
}
function closeSheet() {
  const d = sheet(); if (!d.open) return;
  d.classList.add("closing");
  setTimeout(() => { d.classList.remove("closing"); d.close(); }, reduceMotion ? 0 : 200);
}

/* ---------------- waitlist ---------------- */
function soonOptions() {
  const out = [];
  for (const p of cfg.products) {
    const soonVariants = p.variants.filter(v => v.status === "coming_soon");
    for (const v of soonVariants) out.push({ value: `${p.id}:${v.id}`, label: `${p.title} · ${v.name}`, v });
    if (p.status === "coming_soon" && !soonVariants.length) out.push({ value: `${p.id}:`, label: p.title });
  }
  return out;
}
// Saves one waitlist entry on the Wingpup server (stored in the app's data folder on Embarko).
async function saveWaitlistEntry(entry, hp) {
  const res = await fetch("api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...entry, website: hp }) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.ok) throw new Error(out.error || "Couldn't save just now. Please try again.");
  const list = store.get("waitlist", []); list.push({ email: entry.email, product: entry.product }); store.set("waitlist", list);
  return out;
}
app.openWaitlist = (productId, variantId) => {
  const opts = soonOptions(), pre = `${productId}:${variantId || ""}`;
  const chosen = opts.find(o => o.value === pre) || opts[0];
  const c = chosen && chosen.v ? cfg.colors.find(x => x.id === chosen.v.colorId) : null;
  openSheet(`
    <div class="sheet-head"><span class="glow-dot" style="--c:${c ? c.main : "#5CC8FF"}"></span><h2 id="wlTitle">Notify me</h2></div>
    <p class="muted">Be first to know when it lands. One email, no spam.</p>
    <form id="wlForm" novalidate>
      <label class="sr-only" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label>
      <label class="field"><span>Your name</span><input name="name" autocomplete="given-name" maxlength="60" required autofocus></label>
      <label class="field"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" required></label>
      <label class="field"><span>Which product?</span><select name="product">${opts.map(o => `<option value="${esc(o.value)}" ${o === chosen ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select></label>
      <p class="form-err" role="alert"></p>
      <button class="btn btn-primary btn-block" type="submit">Notify me</button>
    </form>`, { label: "Join the waitlist" });
  const form = $("#wlForm");
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(form), name = fd.get("name").trim(), email = fd.get("email").trim(), product = fd.get("product"), hp = fd.get("website");
    const err = form.querySelector(".form-err");
    if (!name) { err.textContent = "Please add your name."; form.name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = "That email doesn't look right."; form.email.focus(); return; }
    const label = (opts.find(o => o.value === product) || {}).label || product;
    if (store.get("waitlist", []).some(x => x.email.toLowerCase() === email.toLowerCase() && x.product === product)) {
      return waitlistDone(name, label, true);
    }
    const btn = form.querySelector("button"); btn.disabled = true; btn.textContent = "Saving…";
    try { const out = await saveWaitlistEntry({ name, email, product, productLabel: label }, hp); waitlistDone(name, label, out.already); }
    catch (ex) { err.textContent = navigator.onLine === false ? "You're offline. Connect and try again." : ex.message; btn.disabled = false; btn.textContent = "Notify me"; }
  });
};
function waitlistDone(name, label, already) {
  haptic([10, 40, 18]);
  $("#sheetBody").innerHTML = `
    <div class="success">
      <div class="success-art">${logoSVG({ flutter: true, size: 96 })}<span class="burst" aria-hidden="true">${"<i></i>".repeat(10)}</span></div>
      <h2>${already ? "You're already on the list" : `You're on the list, ${esc(name)}!`}</h2>
      <p class="muted">We'll email you when <b>${esc(label)}</b> is ready.</p>
      <button class="btn btn-ghost btn-block" type="button" data-close>Done</button>
    </div>`;
}

/* ---------------- glow card sheet ---------------- */
let cardURL;
app.showCard = (blob, name) => {
  if (cardURL) URL.revokeObjectURL(cardURL);
  cardURL = URL.createObjectURL(blob);
  const file = new File([blob], name, { type: "image/png" });
  const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  openSheet(`
    <div class="sheet-head"><h2>Your glow card ✨</h2></div>
    <img class="card-preview" src="${cardURL}" alt="Your glow card: your pup with glowing wings">
    <p class="micro center">On iPhone you can also press and hold the image to save it.</p>
    <div class="row2">
      ${canShare ? `<button class="btn btn-primary" id="cardShare" type="button">${icon("share", 20)} Share</button>` : ""}
      <a class="btn ${canShare ? "btn-ghost" : "btn-primary btn-block"}" href="${cardURL}" download="${name}">Save image</a>
    </div>
    <p class="micro center">Tag <b>@${esc(cfg.store.instagram)}</b> so we can see your pup.</p>`, { label: "Your glow card" });
  const sb = $("#cardShare");
  if (sb) sb.addEventListener("click", async () => {
    try { await navigator.share({ files: [file], title: "My pup got wings", text: `Made at ${cfg.store.appUrl} ✨` }); } catch {}
  });
};

/* ---------------- install prompt ---------------- */
let deferredPrompt = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; refreshInstallRow(); });
addEventListener("appinstalled", () => { deferredPrompt = null; toast("Wingpup installed 🎉"); refreshInstallRow(); });
function refreshInstallRow() { const r = $("#installRow"); if (r) r.hidden = isStandalone() || !(deferredPrompt || isIOS()); }
async function promptInstall() {
  haptic();
  if (deferredPrompt) { deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch {} deferredPrompt = null; refreshInstallRow(); return; }
  openSheet(`
    <div class="sheet-head">${logoSVG({ size: 44 })}<h2>Add Wingpup to your Home Screen</h2></div>
    <ol class="ios-steps">
      <li>Tap the <b>Share</b> button ${icon("share", 18)} in Safari's toolbar.</li>
      <li>Scroll and tap <b>Add to Home Screen</b>.</li>
      <li>Tap <b>Add</b>. Wingpup opens full screen like an app.</li>
    </ol>
    <button class="btn btn-ghost btn-block" type="button" data-close>Got it</button>`, { label: "Install Wingpup" });
}
app.maybeInstallNudge = () => {
  if (isStandalone() || store.get("installNudged", false) || !(deferredPrompt || isIOS())) return;
  store.set("installNudged", true);
  setTimeout(() => {
    const b = $("#installBanner"); b.hidden = false; requestAnimationFrame(() => b.classList.add("on"));
  }, 1800);
};

/* ---------------- views ---------------- */
const TITLES = { home: "Wingpup", studio: "Wing Studio", shop: "Shop", product: "", cart: "Cart", more: "More" };
const TAB_OF = { home: "home", studio: "studio", shop: "shop", product: "shop", cart: "cart", more: "more" };

function renderHome() {
  const h = cfg.hero, c = cfg.copy, p = findProduct("projector") || cfg.products[0];
  const soon = soonOptions();
  const media = h.video
    ? `<video class="hero-media" autoplay muted loop playsinline preload="metadata" poster="${esc(img(h.poster, 720))}" aria-label="${esc(h.posterAlt)}"><source src="${esc(h.video)}" type="video/mp4"></video>`
    : picture(h.poster, h.posterAlt, { eager: true, cls: "hero-media" });
  $("#v-home").innerHTML = `
    <section class="hero">
      <div class="hero-card">
        ${media}
        <div class="hero-shade"></div>
        <svg class="hero-wings" viewBox="0 0 240 90" aria-hidden="true">
          <defs><radialGradient id="hwg" cx="0" cy=".5" r="1"><stop offset="0" stop-color="#EAF6FF"/><stop offset=".5" stop-color="#9AD5FF"/><stop offset="1" stop-color="#3FA9FF" stop-opacity=".1"/></radialGradient></defs>
          <g class="hw hw-l"><path d="M110 45C96 10 40 0 22 18s6 30 50 30C34 52 26 78 44 84s48-14 66-39z" fill="url(#hwg)"/></g>
          <g class="hw hw-r"><path d="M130 45C144 10 200 0 218 18s-6 30-50 30c38 4 46 30 28 36s-48-14-66-39z" fill="url(#hwg)"/></g>
        </svg>
        <div class="hero-copy">
          <p class="eyebrow">${app.profile?.name ? `Hi, ${esc(app.profile.name)} 🐾` : "Night walks, upgraded"}</p>
          <h1>${esc(c.heroTitle)}</h1>
          <p>${esc(c.pitch)}</p>
        </div>
      </div>
      <div class="row2 hero-ctas">
        <a class="btn btn-primary glow-pulse" href="#/studio">Try Wing Studio</a>
        <a class="btn btn-ghost" href="#/shop">Shop · ${money(p.price)}</a>
      </div>
    </section>

    <section class="block">
      <h2 class="h2">How it works</h2>
      <ol class="steps">
        ${c.howItWorks.map((s, i) => `<li class="step reveal" style="--d:${i * 120}ms"><span class="step-art step-${esc(s.icon)}" aria-hidden="true">${stepArt(s.icon)}</span><div><b>${i + 1}. ${esc(s.title)}</b><span>${esc(s.text)}</span></div></li>`).join("")}
      </ol>
    </section>

    <section class="block">
      <div class="h2-row"><h2 class="h2">Real night walks</h2><a class="link" href="#/product/${esc(p.id)}">See product</a></div>
      <div class="hscroll gallery-strip">
        ${p.images.slice(0, 4).map(im => `<a href="#/product/${esc(p.id)}" class="strip-item">${picture(im.src, im.alt, { sizes: "70vw" })}</a>`).join("")}
      </div>
    </section>

    ${soon.length ? `<section class="block">
      <div class="soon-card">
        <div class="soon-dots" aria-hidden="true">${soon.filter(o => o.v).map(o => { const cc = cfg.colors.find(x => x.id === o.v.colorId); return `<i style="--c:${cc ? cc.main : "#fff"}"></i>`; }).join("")}</div>
        <div><b>New colours are coming</b><span>${esc(soon.filter(o => o.v).map(o => o.v.name).join(", "))}. Want one first?</span></div>
        <button class="btn btn-small" type="button" data-notify="${esc(soon[0].value)}">Notify me</button>
      </div></section>` : ""}

    <p class="disclaimer">${esc(c.disclaimer)}</p>`;
  observeReveals($("#v-home"));
}
function stepArt(kind) {
  if (kind === "clip") return `<svg viewBox="0 0 64 64"><path d="M8 40c8-10 40-10 48 0" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity=".45"/><g class="clip-pod"><rect x="22" y="24" width="20" height="10" rx="5" fill="#1C2B5E" stroke="#5CC8FF" stroke-width="2"/><circle cx="27" cy="29" r="2" fill="#BDEBFF"/><circle cx="37" cy="29" r="2" fill="#BDEBFF"/></g></svg>`;
  if (kind === "wings") return `<svg viewBox="0 0 64 64"><g class="sw-l"><path d="M30 34C24 18 8 14 6 22s6 12 18 12C12 36 10 46 16 48s12-6 14-14z" fill="#5CC8FF"/></g><g class="sw-r"><path d="M34 34C40 18 56 14 58 22s-6 12-18 12c12 2 14 12 8 14s-12-6-14-14z" fill="#5CC8FF"/></g><circle cx="32" cy="33" r="4" fill="#FFC94D"/></svg>`;
  return `<svg viewBox="0 0 64 64">${[[14, 46], [24, 36], [36, 44], [46, 32]].map(([x, y], i) => `<g class="paw" style="--i:${i}"><ellipse cx="${x}" cy="${y}" rx="4.2" ry="3.6" fill="#FFC94D"/><circle cx="${x - 4}" cy="${y - 5}" r="1.6" fill="#FFC94D"/><circle cx="${x}" cy="${y - 6.5}" r="1.6" fill="#FFC94D"/><circle cx="${x + 4}" cy="${y - 5}" r="1.6" fill="#FFC94D"/></g>`).join("")}</svg>`;
}
let revealIO;
function observeReveals(root) {
  const els = root.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || reduceMotion) { els.forEach(e => e.classList.add("in")); return; }
  revealIO = revealIO || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }), { threshold: .25 });
  els.forEach(e => revealIO.observe(e));
}

function statusBadge(v) {
  if (!v) return "";
  if (v.status === "preorder") return `<span class="badge badge-gold">Pre-order</span>`;
  if (v.status === "coming_soon") return `<span class="badge">Coming soon</span>`;
  return `<span class="badge badge-blue">In stock</span>`;
}
function swatchDots(p) {
  return p.variants.map(v => { const c = cfg.colors.find(x => x.id === v.colorId); return c ? `<i style="--c:${c.main}" title="${esc(v.name)}"></i>` : ""; }).join("");
}

function renderShop() {
  const avail = cfg.products.filter(p => p.variants.some(v => v.status !== "coming_soon"));
  const tiers = cfg.bundleTiers || [];
  const soon = soonOptions();
  $("#v-shop").innerHTML = `
    <div class="grid-products">
      ${avail.map(p => {
        const first = p.variants.find(v => v.status !== "coming_soon");
        return `<a class="pcard" href="#/product/${esc(p.id)}">
          ${picture(p.images[0].src, p.images[0].alt, { sizes: "(min-width:600px) 50vw, 100vw", cls: "pcard-img" })}
          <div class="pcard-body">
            <div class="pcard-top">${statusBadge(first)}<span class="dots" aria-label="${p.variants.length} colours">${swatchDots(p)}</span></div>
            <h2>${esc(p.title)}</h2><p class="muted">${esc(p.short || "")}</p>
            <p class="price">${money(first.price)}</p>
          </div></a>`;
      }).join("")}
    </div>
    ${tiers.length ? `<div class="bundle-card">
      <b>Bundle &amp; save</b>
      <ul>${tiers.map(t => `<li><span>Buy ${t.minQty}+</span><span>save ${money(t.offEach)} each</span></li>`).join("")}</ul>
      <p class="micro">${esc(cfg.bundleNote)}</p></div>` : ""}
    ${soon.length ? `<h2 class="h2">Coming soon</h2>
    <div class="soon-list">
      ${soon.map(o => { const cc = o.v && cfg.colors.find(x => x.id === o.v.colorId); return `<div class="soon-row"><span class="glow-dot" style="--c:${cc ? cc.main : "#5CC8FF"}"></span><span>${esc(o.label)}</span><button class="btn btn-small" type="button" data-notify="${esc(o.value)}">Notify me</button></div>`; }).join("")}
    </div>` : ""}`;
}

function renderProduct(id, variantId) {
  const p = findProduct(id);
  if (!p) { $("#v-product").innerHTML = `<div class="empty"><h2>Product not found</h2><a class="btn btn-primary" href="#/shop">Back to shop</a></div>`; return; }
  let v = findVariant(p, variantId) || p.variants.find(x => x.status !== "coming_soon") || p.variants[0];
  let qty = 1;
  const tiers = (cfg.bundleTiers || []).filter(t => t.productIds.includes(p.id));
  const pol = cfg.policies;
  $("#appTitle").textContent = p.title.replace(/^Wingpup /, "");
  $("#v-product").innerHTML = `
    <div class="gallery" aria-roledescription="carousel" aria-label="Product photos">
      <div class="gallery-track" id="gTrack" tabindex="0">
        ${p.images.map((im, i) => `<div class="gallery-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${p.images.length}">${picture(im.src, im.alt, { eager: i === 0, sizes: "(min-width:600px) 560px, 100vw" })}</div>`).join("")}
      </div>
      <div class="gallery-dots" aria-hidden="true">${p.images.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>
    </div>
    <div class="pd">
      <div class="pd-head"><span id="pdBadge">${statusBadge(v)}</span><h1>${esc(p.title)}</h1><p class="price" id="pdPrice">${money(v.price)}</p></div>
      <p class="ctl-title" id="colorLbl">Colour: <b id="pdColorName">${esc(v.name)}</b></p>
      <div class="grid4" role="radiogroup" aria-labelledby="colorLbl">
        ${p.variants.map(x => { const c = cfg.colors.find(cc => cc.id === x.colorId); return `<button type="button" role="radio" class="opt swatch" data-v="${esc(x.id)}" aria-checked="${x === v}" style="--c:${c ? c.main : "#ccc"}"><i aria-hidden="true"></i><span>${esc(x.name)}</span>${x.status === "coming_soon" ? `<small class="soon">Soon</small>` : ""}</button>`; }).join("")}
      </div>
      <div class="buy-row" id="buyRow">
        <div class="stepper" id="qtyBox" role="group" aria-label="Quantity">
          <button type="button" data-q="-1" aria-label="Decrease quantity">−</button><output id="qtyOut" aria-live="polite">1</output><button type="button" data-q="1" aria-label="Increase quantity">+</button>
        </div>
        <button class="btn btn-primary glow-pulse" id="pdBuy" type="button"></button>
      </div>
      ${tiers.length ? `<p class="tier-line" id="tierLine"></p>` : ""}
      <a class="btn btn-ghost btn-block" id="pdStudio" href="#/studio">${icon("studio", 20)} Preview on your dog</a>
      ${p.preorderNote ? `<p class="note" id="preNote">${esc(p.preorderNote)}</p>` : ""}

      <div class="acc">
        <details open><summary>Description</summary><div><p>${esc(p.description)}</p><ul class="ticks">${(p.bullets || []).map(b => `<li>${esc(b)}</li>`).join("")}</ul></div></details>
        <details><summary>What's in the box</summary><div><ul class="ticks">${(p.inTheBox || []).map(b => `<li>${esc(b)}</li>`).join("")}</ul></div></details>
        <details><summary>Shipping</summary><div>${pol.shipping.map(([h, t]) => `<p><b>${esc(h)}.</b> ${esc(t)}</p>`).join("")}</div></details>
        <details><summary>Returns</summary><div>${pol.returns.map(([h, t]) => `<p><b>${esc(h)}.</b> ${esc(t)}</p>`).join("")}</div></details>
        <details><summary>FAQ</summary><div class="faq">${(p.faq || []).map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div></details>
      </div>
      <p class="disclaimer">${esc(cfg.copy.disclaimer)}</p>
    </div>`;

  const upd = () => {
    const soon = v.status === "coming_soon";
    $("#pdColorName").textContent = v.name; $("#pdBadge").innerHTML = statusBadge(v); $("#pdPrice").textContent = money(v.price);
    $("#qtyBox").hidden = soon; $("#qtyOut").textContent = qty;
    $("#pdBuy").textContent = soon ? `Notify me when ${v.name} lands` : `Add to cart · ${money(v.price * qty)}`;
    const pn = $("#preNote"); if (pn) pn.hidden = v.status !== "preorder";
    const tl = $("#tierLine");
    if (tl) {
      const t = [...tiers].reverse().find(t => qty >= t.minQty), next = tiers.find(t => qty < t.minQty);
      tl.hidden = soon;
      tl.innerHTML = t ? `🎉 ${t.label}: you save <b>${money(t.offEach * qty)}</b> at checkout` : next ? `Add ${next.minQty - qty} more to save ${money(next.offEach)} each` : "";
    }
    $("#v-product").querySelectorAll("[data-v]").forEach(b => b.setAttribute("aria-checked", b.dataset.v === v.id));
    store.set("pdVariant", v.id);
  };
  $("#v-product").querySelector(".grid4").addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (!b) return; haptic(); v = findVariant(p, b.dataset.v); upd(); });
  $("#qtyBox").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (!b) return; haptic(); qty = Math.max(1, Math.min(10, qty + +b.dataset.q)); upd(); });
  $("#pdBuy").addEventListener("click", e => { v.status === "coming_soon" ? app.openWaitlist(p.id, v.id) : app.addToCart(p.id, v.id, qty, e.currentTarget); });
  $("#pdStudio").addEventListener("click", () => { pendingStudioColor = v.colorId; });

  const track = $("#gTrack"), dots = [...$("#v-product").querySelectorAll(".gallery-dots i")];
  track.addEventListener("scroll", () => { const i = Math.round(track.scrollLeft / track.clientWidth); dots.forEach((d, j) => d.classList.toggle("on", i === j)); }, { passive: true });
  track.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); track.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" }); } });
  upd();
}
let pendingStudioColor = null;

function renderCart() {
  const el = $("#v-cart");
  if (!cart.length) {
    el.innerHTML = `<div class="empty">
      <div class="empty-art">${logoSVG({ flutter: true, size: 110 })}</div>
      <h2>Your cart is empty</h2><p class="muted">Try some wings on your pup first, then come back.</p>
      <div class="row2"><a class="btn btn-primary" href="#/studio">Try Wing Studio</a><a class="btn btn-ghost" href="#/shop">Shop</a></div></div>`;
    return;
  }
  const t = totals(), url = checkoutURL();
  el.innerHTML = `
    <ul class="cart-list">
      ${cart.map((i, idx) => {
        const p = findProduct(i.productId), v = findVariant(p, i.variantId), c = cfg.colors.find(x => x.id === v.colorId);
        return `<li class="cart-item">
          ${picture(p.images[0].src, "", { sizes: "88px", cls: "cart-thumb" })}
          <div class="ci-body">
            <b>${esc(p.title)}</b>
            <span class="muted ci-var"><i class="glow-dot sm" style="--c:${c ? c.main : "#fff"}"></i>${esc(v.name)} ${v.status === "preorder" ? "· Pre-order" : ""}</span>
            <div class="ci-row">
              <div class="stepper sm" role="group" aria-label="Quantity for ${esc(v.name)}"><button type="button" data-ci="${idx}" data-q="-1" aria-label="Decrease">−</button><output>${i.qty}</output><button type="button" data-ci="${idx}" data-q="1" aria-label="Increase">+</button></div>
              <span class="price">${money(v.price * i.qty)}</span>
            </div>
          </div>
          <button class="icon-btn ci-remove" type="button" data-rm="${idx}" aria-label="Remove ${esc(v.name)} ${esc(p.title)}">${icon("trash", 20)}</button>
        </li>`;
      }).join("")}
    </ul>
    <div class="summary">
      <div><span>Subtotal</span><span>${money(t.sub)}</span></div>
      ${t.save ? `<div class="save"><span>${esc(t.tier.label)} savings</span><span>−${money(t.save)}</span></div>` : nextTierHint()}
      <div class="total"><span>Estimated total</span><span>${money(t.total)}</span></div>
      <p class="micro">${t.save ? esc(cfg.bundleNote) + " " : ""}Shipping and taxes are calculated at checkout.</p>
    </div>
    <a class="btn btn-primary btn-block btn-lg glow-pulse ${url ? "" : "disabled"}" id="checkoutBtn" ${url ? `href="${esc(url)}" rel="noopener"` : 'aria-disabled="true"'}>${icon("lock", 20)} ${esc(cfg.copy.checkoutNote)}</a>
    <p class="micro center">You'll pay on Wingpup's Shopify checkout. This app never sees your card details.</p>`;
}
function nextTierHint() {
  const q = cart.reduce((n, i) => n + i.qty, 0), next = (cfg.bundleTiers || []).find(t => q < t.minQty);
  return next ? `<div class="hint"><span>Add ${next.minQty - q} more to save ${money(next.offEach)} each</span></div>` : "";
}

function renderMore() {
  $("#v-more").innerHTML = `
    <ul class="list">
      <li><label class="list-row"><span>Light mode</span><input type="checkbox" class="switch-in" id="themeSwitch"></label></li>
      <li id="installRow" hidden><button class="list-row" type="button" data-act="install"><span>Install the Wingpup app</span>${icon("chev", 20)}</button></li>
      <li><button class="list-row" type="button" data-act="shipping"><span>Shipping &amp; returns</span>${icon("chev", 20)}</button></li>
      <li><button class="list-row" type="button" data-act="privacy"><span>Privacy</span>${icon("chev", 20)}</button></li>
      <li><a class="list-row" href="mailto:${esc(cfg.store.contactEmail)}"><span>Contact us</span><span class="muted">${esc(cfg.store.contactEmail)}</span></a></li>
      <li><a class="list-row" href="https://www.instagram.com/${esc(cfg.store.instagram)}/" target="_blank" rel="noopener"><span>Instagram</span><span class="muted">@${esc(cfg.store.instagram)}</span></a></li>
    </ul>
    <p class="disclaimer">${esc(cfg.copy.disclaimer)}</p>
    <p class="micro center">Built with AI · Deployed on Embarko · #DeployWithEmbarko</p>`;
  applyTheme(document.documentElement.dataset.theme);
  $("#themeSwitch").addEventListener("change", toggleTheme);
  refreshInstallRow();
}
function policySheet(kind) {
  const pol = cfg.policies;
  if (kind === "privacy") openSheet(`<div class="sheet-head"><h2>Privacy</h2></div><p>${esc(pol.privacy)}</p><button class="btn btn-ghost btn-block" type="button" data-close>Close</button>`, { label: "Privacy" });
  else openSheet(`<div class="sheet-head"><h2>Shipping &amp; returns</h2></div>
    <h3 class="h3">Shipping</h3>${pol.shipping.map(([h, t]) => `<p><b>${esc(h)}.</b> ${esc(t)}</p>`).join("")}
    <h3 class="h3">Returns</h3>${pol.returns.map(([h, t]) => `<p><b>${esc(h)}.</b> ${esc(t)}</p>`).join("")}
    <p class="muted">Questions? <a href="mailto:${esc(cfg.store.contactEmail)}">${esc(cfg.store.contactEmail)}</a></p>
    <button class="btn btn-ghost btn-block" type="button" data-close>Close</button>`, { label: "Shipping and returns" });
}

/* ---------------- router ---------------- */
let current = null;
const scrollMem = {};
async function route() {
  const hash = location.hash.replace(/^#\/?/, "") || "home";
  const [name, arg] = hash.split("/");
  const view = TITLES.hasOwnProperty(name) ? name : "home";
  if (current) scrollMem[current] = scrollY;
  const prev = current; current = view;

  document.querySelectorAll(".view").forEach(v => { const on = v.id === "v-" + view; v.hidden = !on; v.classList.remove("enter", "enter-back", "enter-fwd"); });
  const el = $("#v-" + view);
  if (!reduceMotion && prev && prev !== view) { void el.offsetWidth; el.classList.add(view === "product" ? "enter-fwd" : prev === "product" ? "enter-back" : "enter"); }

  $("#appTitle").textContent = TITLES[view];
  $("#backBtn").hidden = view !== "product";
  $(".appbar-logo").hidden = view === "product";
  document.querySelectorAll(".tab").forEach(t => { const on = t.dataset.tab === TAB_OF[view]; t.classList.toggle("on", on); on ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current"); });
  document.title = view === "home" ? "Wingpup · Give your pup wings" : `${TITLES[view] || "Product"} · Wingpup`;

  if (view !== "studio" && studio) studio.hide();
  if (view === "home" && !el.dataset.ready) { renderHome(); el.dataset.ready = 1; }
  if (view === "shop") renderShop();
  if (view === "product") renderProduct(arg, store.get("pdVariant"));
  if (view === "cart") renderCart();
  if (view === "more" && !el.dataset.ready) { renderMore(); el.dataset.ready = 1; }
  if (view === "studio") {
    if (!studio) {
      el.innerHTML = `<div class="skel skel-stage"></div><div class="skel skel-line"></div><div class="skel skel-chips"></div>`;
      const { mountStudio } = await import("./studio.js");
      if (!studio) studio = mountStudio(el, app);
    }
    if (pendingStudioColor) { studio.setColor(pendingStudioColor); pendingStudioColor = null; }
    if (current === "studio") studio.show();
  }
  scrollTo(0, view === "product" ? 0 : (scrollMem[view] || 0));
}

/* ---------------- global events ---------------- */
document.addEventListener("click", e => {
  const t = e.target;
  const nb = t.closest("[data-notify]"); if (nb) { haptic(); const [pid, vid] = nb.dataset.notify.split(":"); app.openWaitlist(pid, vid); return; }
  if (t.closest("[data-close]")) { closeSheet(); return; }
  const act = t.closest("[data-act]");
  if (act) { const a = act.dataset.act; if (a === "install") promptInstall(); else policySheet(a); return; }
  const rm = t.closest("[data-rm]");
  if (rm) { haptic(12); cart.splice(+rm.dataset.rm, 1); saveCart(); renderCart(); toast("Removed from cart"); return; }
  const ci = t.closest("[data-ci]");
  if (ci) { haptic(); const it = cart[+ci.dataset.ci]; it.qty = Math.max(1, Math.min(10, it.qty + +ci.dataset.q)); saveCart(); renderCart(); return; }
  if (t.closest(".btn, .tab, .pchip, .opt, .scene-chip, .list-row, .icon-btn")) haptic(6);
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && sheet().open) { e.preventDefault(); closeSheet(); } });

/* ---------------- boot ---------------- */
async function boot() {
  applyTheme(store.get("theme", "dark"));
  try {
    const res = await fetch("data/products.json", { cache: "no-cache" });
    cfg = await res.json();
  } catch (e) {
    $("#v-home").innerHTML = `<div class="empty"><h2>Can't load Wingpup right now</h2><p class="muted">Check your connection and try again.</p><button class="btn btn-primary" onclick="location.reload()">Retry</button></div>`;
    return;
  }
  const fmt = new Intl.NumberFormat("en-US", { style: "currency", currency: cfg.store.currency || "USD" });
  money = n => fmt.format(n);
  app.cfg = cfg; app.money = money;

  $("#tabs").innerHTML = [["home", "Home"], ["studio", "Studio"], ["shop", "Shop"], ["cart", "Cart"], ["more", "More"]].map(([k, l]) =>
    `<a class="tab" id="tab-${k}" data-tab="${k}" href="#/${k === "home" ? "" : k}">${icon(k, 24)}<span>${l}</span>${k === "cart" ? '<b id="cartBadge" class="badge-count" hidden>0</b>' : ""}</a>`).join("");
  $("#themeBtn").addEventListener("click", toggleTheme);
  $("#backBtn").innerHTML = icon("back", 24);
  $("#backBtn").addEventListener("click", () => { haptic(); history.length > 1 ? history.back() : (location.hash = "#/shop"); });
  $("#sheet").addEventListener("click", e => { if (e.target === e.currentTarget) closeSheet(); });
  $("#sheet").addEventListener("close", () => { document.documentElement.classList.remove("lock"); const d = sheet(); if (d._onClose) d._onClose(); });
  $("#installBanner").addEventListener("click", e => {
    const b = $("#installBanner");
    if (e.target.closest("[data-install]")) promptInstall();
    if (e.target.closest("[data-install], [data-dismiss]")) { b.classList.remove("on"); setTimeout(() => b.hidden = true, 300); }
  });
  applyTheme(document.documentElement.dataset.theme);
  saveCart();
  addEventListener("hashchange", route);
  await route();

  const visits = store.get("visits", 0) + 1; store.set("visits", visits);
  if (visits >= 2) app.maybeInstallNudge();

  const sp = $("#splash");
  if (sp) { sp.classList.add("out"); setTimeout(() => sp.remove(), 500); }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    const reg = () => navigator.serviceWorker.register("sw.js").catch(() => {});
    document.readyState === "complete" ? reg() : addEventListener("load", reg);
  }
}
boot();
