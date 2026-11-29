// Wingpup store: config, router, views, bag, waitlist, contact, install prompt.

/* ---------------- utilities ---------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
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
const imgURL = (src, w) => /cdn\.shopify\.com/.test(src) ? `${src}${src.includes("?") ? "&" : "?"}width=${w}` : src;
const srcset = src => /cdn\.shopify\.com/.test(src) ? [360, 540, 720, 1080, 1440].map(w => `${imgURL(src, w)} ${w}w`).join(", ") : "";
function picture(src, alt, { sizes = "100vw", eager = false, cls = "" } = {}) {
  return `<span class="media ${cls}"><img src="${esc(imgURL(src, 720))}" ${srcset(src) ? `srcset="${esc(srcset(src))}" sizes="${sizes}"` : ""} alt="${esc(alt)}" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></span>`;
}
// fade images in once loaded (no inline handlers)
document.addEventListener("load", e => { const t = e.target; if (t.tagName === "IMG" && t.parentNode.classList.contains("media")) t.parentNode.classList.add("loaded"); }, true);
document.addEventListener("error", e => { const t = e.target; if (t.tagName === "IMG" && t.parentNode.classList.contains("media")) t.parentNode.classList.add("loaded", "broken"); }, true);

const ICON = {
  home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
  studio: '<path d="M12 12.5C10 8 6.5 5.5 4 7s.5 6 5 6c-2.5 1-3.5 3.5-2 4.5s3.5-.5 5-5c1.5 4.5 3.5 6 5 5s.5-3.5-2-4.5c4.5 0 7.5-4.5 5-6s-6 1-8 5.5z"/>',
  shop: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
  bag: '<path d="M5.5 8h13l-1 11.1a1 1 0 0 1-1 .9h-9a1 1 0 0 1-1-.9zM9 8V7a3 3 0 0 1 6 0v1"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h10"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  trash: '<path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
  check: '<path d="M5 12.5 10 17l9-10"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  truck: '<path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  returns: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/>',
  spark: '<path d="M12 3v4m0 10v4M3 12h4m10 0h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m4 7 8 6 8-6"/>',
  instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor"/>',
  youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="m10 9.2 5 2.8-5 2.8z" fill="currentColor"/>',
  facebook: '<path d="M14 8.5h2.5V5H14c-2.2 0-3.5 1.5-3.5 3.6V11H8v3.4h2.5V21H14v-6.6h2.4l.6-3.4h-3V9.2c0-.5.3-.7 1-.7z"/>'
};
const icon = (n, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${ICON[n]}</svg>`;

/* neon wing outline, drawn like the Wingpup banner */
const WING_D = "M2 2C20-32 70-76 118-68C158-61 160-20 104-4C150 8 158 48 118 60C82 70 32 42 2 2Z";
let nwId = 0;
function wingPair(color, { cls = "", draw = true } = {}) {
  const one = side => {
    const id = "nwb" + (nwId++), L = side === "l";
    return `<svg class="nw nw-${side}" viewBox="${L ? "-168" : "-8"} -82 176 154" aria-hidden="true"><defs><filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs><g${L ? ' transform="scale(-1 1)"' : ""}><path class="nw-glow" filter="url(#${id})" d="${WING_D}"/><path class="nw-line${draw ? " draw" : ""}" pathLength="1" d="${WING_D}"/></g></svg>`;
  };
  return `<div class="wings ${cls}" style="--glow:${color}"><span class="wing-ground"></span>${one("l")}${one("r")}</div>`;
}
const logoImg = (h = 30, cls = "") => `<img class="logo-img ${cls}" src="/media/logo-96.webp" srcset="/media/logo-96.webp 96w, /media/logo-192.webp 192w" sizes="${Math.round(h * 1.62)}px" width="${Math.round(h * 1.62)}" height="${h}" alt="">`;

/* ---------------- state ---------------- */
const app = { store, haptic, toast, esc };
let cfg, money, studio = null;
let bag = store.get("bag", []);

const P = id => cfg.products.find(p => p.id === id);
const C = id => cfg.colors.find(c => c.id === id) || cfg.colors[0];
const baseOf = p => (p && p.type === "bundle" ? P(p.bundleOf.productId) : p);
const soon = p => !p || baseOf(p).status === "coming_soon";
const priceOf = p => {
  if (p.type !== "bundle") return p.price;
  const b = baseOf(p), q = p.bundleOf.qty, t = tierFor(b.id, q);
  return b.price * q - (t ? t.offEach * q : 0);
};
function tierFor(productId, qty) {
  return [...(cfg.bundleTiers || [])].filter(t => t.productIds.includes(productId) && qty >= t.minQty).sort((a, b) => b.minQty - a.minQty)[0] || null;
}
app.productForColor = colorId => cfg.products.find(p => p.type === "wings" && p.colorId === colorId);

/* ---------------- theme ---------------- */
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  $('meta[name="theme-color"]').setAttribute("content", t === "light" ? "#FBF5F2" : "#0C050E");
  const b = $("#themeBtn"); if (b) { b.innerHTML = icon(t === "light" ? "moon" : "sun", 21); b.setAttribute("aria-label", t === "light" ? "Switch to night theme" : "Switch to light theme"); }
  const m = $("#themeSwitch"); if (m) m.checked = t === "light";
}
function toggleTheme() { const t = document.documentElement.dataset.theme === "light" ? "dark" : "light"; store.set("theme", t); applyTheme(t); haptic(); }

/* ---------------- bag ---------------- */
const bagCount = () => bag.reduce((n, i) => n + i.qty, 0);
function saveBag() {
  bag = bag.filter(i => i.qty > 0 && P(i.productId) && !soon(P(i.productId)));
  store.set("bag", bag);
  const n = bagCount(), b = $("#bagBadge");
  if (b) { b.textContent = n; b.hidden = !n; }
  const t = $("#tab-bag"); if (t) t.setAttribute("aria-label", n ? `Bag, ${n} item${n > 1 ? "s" : ""}` : "Bag");
}
function totals() {
  let sub = 0, save = 0, tierLabel = "";
  for (const i of bag) sub += P(i.productId).price * i.qty;
  const byProduct = {};
  for (const i of bag) byProduct[i.productId] = (byProduct[i.productId] || 0) + i.qty;
  for (const id in byProduct) { const t = tierFor(id, byProduct[id]); if (t) { save += t.offEach * byProduct[id]; tierLabel = t.label; } }
  return { sub, save, total: Math.max(0, sub - save), tierLabel };
}
app.addToCart = (productId, qty = 1, fromEl) => {
  let p = P(productId);
  if (!p) return;
  if (p.type === "bundle") { qty = p.bundleOf.qty * qty; p = baseOf(p); }
  if (soon(p)) return app.openWaitlist(p.id);
  const ex = bag.find(i => i.productId === p.id);
  ex ? ex.qty = Math.min(10, ex.qty + qty) : bag.push({ productId: p.id, qty });
  saveBag(); haptic(18);
  if (fromEl) confetti(fromEl, C(p.colorId).main);
  const badge = $("#bagBadge"); badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump");
  addedSheet(p);
};
function checkoutURL() {
  const parts = bag.map(i => { const p = P(i.productId); return p && p.shopifyVariantId && !soon(p) ? `${p.shopifyVariantId}:${i.qty}` : null; }).filter(Boolean);
  return parts.length ? `https://${cfg.store.shopifyDomain}/cart/${parts.join(",")}` : null;
}

/* ---------------- confetti ---------------- */
function confetti(el, main = "#FF4FAE") {
  if (reduceMotion) return;
  const r = el.getBoundingClientRect(), c = document.createElement("canvas");
  c.className = "confetti"; c.width = innerWidth * 2; c.height = innerHeight * 2; document.body.appendChild(c);
  const x = c.getContext("2d"); x.scale(2, 2);
  const cols = [main, "#FFFFFF", "#FFB868", "#FF9ED4"];
  const Q = Array.from({ length: 42 }, () => ({ x: r.left + r.width / 2, y: r.top + r.height / 2, vx: (Math.random() - .5) * 9, vy: -Math.random() * 9 - 3, s: 3 + Math.random() * 4, c: cols[Math.random() * cols.length | 0], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
  let f = 0;
  (function tick() {
    x.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of Q) { p.vy += .32; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.max(0, 1 - f / 70); x.fillStyle = p.c; x.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); x.restore(); }
    if (++f < 70) requestAnimationFrame(tick); else c.remove();
  })();
}

/* ---------------- sheet ---------------- */
const sheet = () => $("#sheet");
function openSheet(html, { label = "Dialog" } = {}) {
  const d = sheet();
  $("#sheetBody").innerHTML = html;
  d.setAttribute("aria-label", label);
  if (!d.open) { d.showModal(); document.documentElement.classList.add("lock"); }
  const f = d.querySelector("[autofocus]"); if (f) setTimeout(() => f.focus(), 280);
}
function closeSheet() {
  const d = sheet(); if (!d.open) return;
  d.classList.add("closing");
  setTimeout(() => { d.classList.remove("closing"); d.close(); }, reduceMotion ? 0 : 220);
}

function addedSheet(p) {
  const n = bag.find(i => i.productId === p.id)?.qty || 1, next = (cfg.bundleTiers || []).find(t => t.productIds.includes(p.id) && n < t.minQty);
  const media = p.images && p.images[0] ? picture(p.images[0].src, "", { sizes: "72px", cls: "added-thumb" }) : `<span class="added-thumb art-mini" style="--glow:${C(p.colorId).main}"></span>`;
  openSheet(`
    <div class="added">
      ${media}
      <div><p class="eyebrow">${icon("check", 16)} Added to bag</p><b>${esc(p.title)}</b><span class="muted">Qty ${n} · ${money(p.price * n)}</span></div>
    </div>
    ${next ? `<button class="upsell" type="button" data-upsell="${esc(p.id)}" data-add="${next.minQty - n}">
      <span>${icon("spark", 20)}</span><span><b>Make it a ${esc(next.label)}</b><small>Add ${next.minQty - n} more, save ${money(next.offEach * next.minQty)} in total</small></span>${icon("arrow", 18)}</button>` : ""}
    <div class="row2">
      <button class="btn btn-ghost" type="button" data-close>Keep shopping</button>
      <a class="btn btn-primary" href="/bag" data-close>View bag</a>
    </div>`, { label: "Added to bag" });
}

/* ---------------- waitlist + contact ---------------- */
async function postJSON(url, body) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || !out.ok) throw new Error(out.error || "Couldn't send just now. Please try again.");
  return out;
}
function soonList() { return cfg.products.filter(p => p.type === "wings" && p.status === "coming_soon"); }
function waitlistForm(preId, { inline = false } = {}) {
  const list = soonList(), pre = list.find(p => p.id === preId) || list[0];
  return `
  <form class="wl-form" novalidate data-wl>
    <div class="color-pick" role="radiogroup" aria-label="Which colour?">
      ${list.map(p => `<label class="cp" style="--c:${C(p.colorId).main}"><input type="radio" name="product" value="${esc(p.id)}" ${p === pre ? "checked" : ""}><i aria-hidden="true"></i><span>${esc(C(p.colorId).name)}</span></label>`).join("")}
    </div>
    <div class="${inline ? "fields-inline" : ""}">
      <label class="field"><span>Your name</span><input name="name" autocomplete="given-name" maxlength="60" required ${inline ? "" : "autofocus"}></label>
      <label class="field"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" required></label>
    </div>
    <label class="field"><span>WhatsApp <em>(optional)</em></span><span class="tel"><b>+91</b><input name="phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="12" placeholder="98765 43210"></span></label>
    <label class="hp" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label>
    <p class="form-err" role="alert"></p>
    <button class="btn btn-primary btn-block" type="submit">Notify me</button>
    <p class="micro">One message when it lands. No spam.</p>
  </form>`;
}
function bindWaitlist(root) {
  $$("[data-wl]", root).forEach(form => form.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(form), name = fd.get("name").trim(), email = fd.get("email").trim(), phone = String(fd.get("phone") || "").replace(/\D/g, "");
    const pid = fd.get("product"), p = P(pid), err = $(".form-err", form);
    if (!name) { err.textContent = "Please add your name."; form.name.focus(); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = "That email doesn't look right."; form.email.focus(); return; }
    if (phone && !/^[6-9]\d{9}$/.test(phone)) { err.textContent = "Enter a 10-digit Indian mobile number, or leave it empty."; form.phone.focus(); return; }
    const btn = $("button[type=submit]", form); btn.disabled = true; btn.textContent = "Saving…";
    try {
      const out = await postJSON("/api/waitlist", { name, email, phone: phone ? "+91" + phone : "", product: pid, productLabel: p ? p.title : pid, website: fd.get("website") });
      haptic([10, 40, 18]);
      form.outerHTML = success(out.already ? "You're already on the list" : `You're on the list, ${esc(name)}!`, `We'll tell you the moment <b>${esc(p ? p.title : "it")}</b> lands.`, C(p?.colorId).main);
    } catch (ex) { err.textContent = navigator.onLine === false ? "You're offline. Connect and try again." : ex.message; btn.disabled = false; btn.textContent = "Notify me"; }
  }));
}
function success(title, text, color = "#FF4FAE") {
  return `<div class="success" style="--glow:${color}">
    <div class="success-art">${logoImg(64)}<span class="burst" aria-hidden="true">${"<i></i>".repeat(10)}</span></div>
    <h3>${title}</h3><p class="muted">${text}</p></div>`;
}
app.openWaitlist = productId => {
  const p = P(productId) || soonList()[0];
  openSheet(`<div class="sheet-head"><span class="glow-dot" style="--c:${C(p?.colorId).main}"></span><h2>Notify me</h2></div>
    <p class="muted">Be first to know when ${esc(p ? C(p.colorId).name : "new colours")} lands.</p>${waitlistForm(p?.id)}`, { label: "Join the waitlist" });
  bindWaitlist($("#sheetBody"));
};

/* ---------------- glow card sheet ---------------- */
let cardURL;
app.showCard = (blob, name) => {
  if (cardURL) URL.revokeObjectURL(cardURL);
  cardURL = URL.createObjectURL(blob);
  const file = new File([blob], name, { type: "image/png" });
  const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  openSheet(`
    <div class="sheet-head"><h2>Your glow card</h2></div>
    <img class="card-preview" src="${cardURL}" alt="Your glow card: your pup with glowing wings">
    <p class="micro center">On iPhone you can also press and hold the image to save it.</p>
    <div class="row2">
      ${canShare ? `<button class="btn btn-primary" id="cardShare" type="button">${icon("share", 19)} Share</button>` : ""}
      <a class="btn ${canShare ? "btn-ghost" : "btn-primary btn-block"}" href="${cardURL}" download="${name}">Save image</a>
    </div>`, { label: "Your glow card" });
  const sb = $("#cardShare");
  if (sb) sb.addEventListener("click", async () => { try { await navigator.share({ files: [file], title: "My pup got wings", text: `Made at ${cfg.store.appUrl}` }); } catch {} });
};

/* ---------------- install prompt ---------------- */
let deferredPrompt = null;
const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent);
addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferredPrompt = e; refreshInstallRow(); });
addEventListener("appinstalled", () => { deferredPrompt = null; toast("Wingpup installed"); refreshInstallRow(); });
function refreshInstallRow() { const r = $("#installRow"); if (r) r.hidden = isStandalone() || !(deferredPrompt || isIOS()); }
async function promptInstall() {
  haptic();
  if (deferredPrompt) { deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch {} deferredPrompt = null; refreshInstallRow(); return; }
  openSheet(`<div class="sheet-head">${logoImg(36)}<h2>Add Wingpup to your Home Screen</h2></div>
    <ol class="ios-steps"><li>Tap <b>Share</b> ${icon("share", 17)} in Safari.</li><li>Tap <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>. Wingpup opens full screen, like an app.</li></ol>
    <button class="btn btn-ghost btn-block" type="button" data-close>Got it</button>`, { label: "Install Wingpup" });
}
app.maybeInstallNudge = () => {
  if (isStandalone() || store.get("installNudged", false) || !(deferredPrompt || isIOS())) return;
  store.set("installNudged", true);
  setTimeout(() => { const b = $("#installBanner"); b.hidden = false; requestAnimationFrame(() => b.classList.add("on")); }, 1800);
};

/* ---------------- shared bits ---------------- */
const chip = p => {
  if (p.type === "bundle") return `<span class="chip chip-pink">Save ${money(baseOf(p).price * p.bundleOf.qty - priceOf(p))}</span>`;
  if (p.status === "preorder") return `<span class="chip chip-pink">Pre-order</span>`;
  if (p.status === "coming_soon") return `<span class="chip">Coming soon</span>`;
  return `<span class="chip chip-pink">In stock</span>`;
};
function productMedia(p, { eager = false, sizes = "50vw" } = {}) {
  const b = baseOf(p);
  if (b.images && b.images.length) return picture(b.images[0].src, b.images[0].alt, { eager, sizes, cls: "pm-img" }) + (p.type === "bundle" ? `<span class="qty-badge">×${p.bundleOf.qty}</span>` : "");
  return artPanel(b.colorId, { label: true });
}
function artPanel(colorId, { label = false, draw = false } = {}) {
  const c = C(colorId);
  return `<span class="art" style="--glow:${c.main}"><span class="art-bg" aria-hidden="true"></span>${wingPair(c.main, { cls: "wings-art", draw })}${label ? `<span class="art-label">Illustration · photos soon</span>` : ""}<span class="sr-only">${esc(c.name)} wings illustration</span></span>`;
}
function card(p, { sizes = "50vw" } = {}) {
  const b = baseOf(p);
  return `<a class="pcard reveal" href="/p/${esc(p.id)}" style="--glow:${C(b.colorId).main}">
    <span class="pcard-media">${productMedia(p, { sizes })}<span class="pcard-chip">${chip(p)}</span></span>
    <span class="pcard-body"><b>${esc(p.title)}</b><span class="muted">${esc(p.short)}</span>
    <span class="pcard-price">${soon(p) ? `<span class="notify-link">Notify me ${icon("arrow", 15)}</span>` : money(priceOf(p))}</span></span></a>`;
}
function sectionHead(eyebrow, title, link) {
  return `<div class="sec-head reveal"><div><p class="eyebrow">${eyebrow}</p><h2>${title}</h2></div>${link || ""}</div>`;
}
function stepArt(kind) {
  if (kind === "clip") return `<svg viewBox="0 0 64 64"><path d="M8 40c8-10 40-10 48 0" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" opacity=".35"/><g class="clip-pod"><rect x="22" y="24" width="20" height="10" rx="5" fill="#2A1230" stroke="#FF4FAE" stroke-width="2"/><circle cx="27" cy="29" r="2" fill="#FFD2EA"/><circle cx="37" cy="29" r="2" fill="#FFD2EA"/></g></svg>`;
  if (kind === "wings") return `<svg viewBox="0 0 64 64"><g class="sw-l"><path d="M30 34C24 18 8 14 6 22s6 12 18 12C12 36 10 46 16 48s12-6 14-14z" fill="none" stroke="#FF4FAE" stroke-width="2.6"/></g><g class="sw-r"><path d="M34 34C40 18 56 14 58 22s-6 12-18 12c12 2 14 12 8 14s-12-6-14-14z" fill="none" stroke="#FF4FAE" stroke-width="2.6"/></g><circle cx="32" cy="33" r="3.5" fill="#FFB868"/></svg>`;
  return `<svg viewBox="0 0 64 64">${[[14, 46], [24, 36], [36, 44], [46, 32]].map(([x, y], i) => `<g class="paw" style="--i:${i}"><ellipse cx="${x}" cy="${y}" rx="4.2" ry="3.6" fill="#FF4FAE"/><circle cx="${x - 4}" cy="${y - 5}" r="1.6" fill="#FF4FAE"/><circle cx="${x}" cy="${y - 6.5}" r="1.6" fill="#FF4FAE"/><circle cx="${x + 4}" cy="${y - 5}" r="1.6" fill="#FF4FAE"/></g>`).join("")}</svg>`;
}

/* ---------------- views ---------------- */
function renderHome() {
  const c = cfg.copy, pink = app.productForColor("pink"), wings = cfg.products.filter(p => p.type === "wings"), bundles = cfg.products.filter(p => p.type === "bundle");
  const s = cfg.store.socials;
  $("#v-home").innerHTML = `
  <section class="hero" id="hero" style="--glow:${C("pink").main}">
    <img class="hero-bg" src="/media/hero-night.webp" alt="" fetchpriority="high" decoding="async">
    <span class="hero-shade" aria-hidden="true"></span>
    <span class="bokeh" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
    <canvas class="snow" id="snow" aria-hidden="true"></canvas>
    <div class="hero-inner">
      <p class="pill-eyebrow"><span class="dot-live"></span> Pre-orders open</p>
      <h1>${esc(c.tagline)}<span class="h1-dot">.</span></h1>
      <p class="hero-sub">${esc(c.heroSub)}</p>
      <div class="hero-stage">${wingPair(C("pink").main, { cls: "wings-hero" })}</div>
      <div class="hero-pick" role="radiogroup" aria-label="Preview a wing colour">
        ${wings.map((p, i) => `<button type="button" role="radio" class="hp-dot" data-hero-color="${esc(p.colorId)}" aria-checked="${i === 0}" aria-label="${esc(C(p.colorId).name)} wings" style="--c:${C(p.colorId).main}"></button>`).join("")}
        <span class="hp-label" id="heroColorLabel">${esc(C("pink").mood)}</span>
      </div>
      <div class="hero-ctas">
        <a class="btn btn-primary btn-lg" id="heroBuy" href="/p/${esc(pink.id)}">Shop Pink · ${money(pink.price)}</a>
        <a class="btn btn-glass btn-lg" href="/studio">Try on your dog</a>
      </div>
    </div>
  </section>

  <div class="marquee" aria-label="Highlights"><div class="marquee-track">${[...c.marquee, ...c.marquee].map(m => `<span>${esc(m)}</span><i aria-hidden="true">✦</i>`).join("")}</div></div>

  <section class="sec">
    ${sectionHead("The collection", "Pick your glow", `<a class="link" href="/shop">Shop all ${icon("arrow", 15)}</a>`)}
    <div class="rail">${wings.map(p => colorCard(p)).join("")}</div>
  </section>

  <section class="sec spotlight reveal">
    <div class="spot-media">${picture(pink.images[0].src, pink.images[0].alt, { sizes: "(min-width:640px) 600px, 100vw" })}<span class="spot-tag">${chip(pink)}</span></div>
    <div class="spot-body">
      <p class="eyebrow">The original</p>
      <h2>${esc(pink.title)}</h2>
      <p class="muted">${esc(cfg.details.description)}</p>
      <ul class="ticks">${cfg.details.bullets.slice(0, 3).map(b => `<li>${esc(b)}</li>`).join("")}</ul>
      <div class="spot-buy"><span class="price-lg">${money(pink.price)}<small>${esc(cfg.checkout.taxNote)}</small></span>
      <button class="btn btn-primary" type="button" data-add-id="${esc(pink.id)}">Add to bag</button></div>
    </div>
  </section>

  <section class="story reveal">
    <img src="/media/night-houses.webp" alt="" loading="lazy" decoding="async">
    <div class="story-copy"><p class="eyebrow">Night walks, upgraded</p><h2>${esc(c.storyTitle)}</h2><p>${esc(c.storyText)}</p></div>
  </section>

  <section class="sec">
    ${sectionHead("Ready in seconds", "Three steps to wings")}
    <ol class="steps">${c.howItWorks.map((s, i) => `<li class="step reveal" style="--d:${i * 110}ms"><span class="step-n">0${i + 1}</span><span class="step-art" aria-hidden="true">${stepArt(s.icon)}</span><div><b>${esc(s.title)}</b><span>${esc(s.text)}</span></div></li>`).join("")}</ol>
  </section>

  <section class="sec">
    <a class="studio-promo reveal" href="/studio">
      <span class="sp-art" aria-hidden="true"><img src="${dogThumb()}" alt="" width="120" height="132">${wingPair(C("pink").main, { cls: "wings-promo", draw: false })}</span>
      <span class="sp-copy"><p class="eyebrow">Wing Studio</p><b>See it on your dog first</b><span>Upload a photo, pick a colour and style, and save a glow card to share. Your photo never leaves your phone.</span><span class="link">Open Wing Studio ${icon("arrow", 15)}</span></span>
    </a>
  </section>

  <section class="sec">
    ${sectionHead("Why Wingpup", "Not another blinking collar")}
    <div class="compare reveal" role="table" aria-label="Wingpup compared with an LED collar">
      <div class="cmp-row cmp-head" role="row"><span role="columnheader"></span><span role="columnheader">${logoImg(20)} Wingpup</span><span role="columnheader">LED collar</span></div>
      ${c.compare.map(([t, a, b]) => `<div class="cmp-row" role="row"><span role="cell">${esc(t)}</span><span role="cell" class="${a ? "yes" : "no"}">${icon(a ? "check" : "x", 18)}<span class="sr-only">${a ? "Yes" : "No"}</span></span><span role="cell" class="${b ? "yes dim" : "no"}">${icon(b ? "check" : "x", 18)}<span class="sr-only">${b ? "Yes" : "No"}</span></span></div>`).join("")}
    </div>
  </section>

  <section class="sec">
    ${sectionHead("Real night walks", "Out in the wild")}
    <div class="gallery-rail">${pink.images.slice(1, 5).map(im => `<a href="/p/${esc(pink.id)}" class="gr-item reveal">${picture(im.src, im.alt, { sizes: "72vw" })}</a>`).join("")}</div>
  </section>

  <section class="sec">
    ${sectionHead("Gifting season", "Better in packs")}
    <div class="bundle-grid">${bundles.map(p => `<a class="bundle reveal" href="/p/${esc(p.id)}"><span class="b-n">×${p.bundleOf.qty}</span><span class="b-copy"><b>${esc(p.title)}</b><span class="muted">${esc(p.short)}</span></span><span class="b-price">${money(priceOf(p))}<small>Save ${money(baseOf(p).price * p.bundleOf.qty - priceOf(p))}</small></span></a>`).join("")}</div>
  </section>

  <section class="sec">
    ${sectionHead("Questions", "Before you order")}
    <div class="acc reveal">${cfg.faq.slice(0, 5).map(f => `<details><summary>${esc(f.q)}</summary><div><p>${esc(f.a)}</p></div></details>`).join("")}</div>
    <a class="link" href="/page/faq">All questions ${icon("arrow", 15)}</a>
  </section>

  <section class="sec waitlist-sec" id="waitlist">
    <img class="wl-banner reveal" src="/media/banner.webp" alt="Wingpup: light-up wings for every night walk" loading="lazy" decoding="async" width="1400" height="467">
    <div class="wl-card reveal">
      <p class="eyebrow">Coming soon</p>
      <h2>Blue, Purple &amp; Red are on the way</h2>
      <p class="muted">Get first dibs. We'll message you the moment your colour lands.</p>
      ${waitlistForm(null, { inline: true })}
    </div>
  </section>

  ${footer()}`;
  bindWaitlist($("#v-home"));
  observeReveals($("#v-home"));
  startSnow();
}
function colorCard(p) {
  const c = C(p.colorId);
  return `<a class="ccard reveal" href="/p/${esc(p.id)}" style="--glow:${c.main}">
    <span class="cc-top">${chip(p)}</span>
    ${wingPair(c.main, { cls: "wings-card", draw: false })}
    <span class="cc-body"><b>${esc(c.name)}</b><span>${esc(c.mood)}</span><span class="cc-price">${soon(p) ? `Notify me ${icon("arrow", 14)}` : money(p.price)}</span></span>
  </a>`;
}
let dogThumbURL;
function dogThumb() {
  if (dogThumbURL) return dogThumbURL;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220"><ellipse cx="100" cy="170" rx="52" ry="46" fill="#E2A653"/><ellipse cx="100" cy="162" rx="25" ry="33" fill="#F5D49A"/><rect x="75" y="168" width="20" height="46" rx="10" fill="#E2A653"/><rect x="105" y="168" width="20" height="46" rx="10" fill="#E2A653"/><ellipse cx="85" cy="213" rx="13" ry="7" fill="#F5D49A"/><ellipse cx="115" cy="213" rx="13" ry="7" fill="#F5D49A"/><ellipse cx="100" cy="86" rx="44" ry="40" fill="#E2A653"/><ellipse cx="100" cy="107" rx="22" ry="17" fill="#F5D49A"/><path d="M62 60 Q38 66 44 112 Q50 132 66 120 Q74 94 74 64 Z" fill="#C68737"/><path d="M138 60 Q162 66 156 112 Q150 132 134 120 Q126 94 126 64 Z" fill="#C68737"/><circle cx="82" cy="84" r="5.6" fill="#241820"/><circle cx="118" cy="84" r="5.6" fill="#241820"/><circle cx="83.8" cy="82" r="1.9" fill="#fff"/><circle cx="119.8" cy="82" r="1.9" fill="#fff"/><ellipse cx="100" cy="101" rx="8.5" ry="6" fill="#241820"/><path d="M96 111.5 Q100 124 104 111.5 Z" fill="#FF7FA8"/><path d="M76 126 Q100 136 124 126" stroke="#160818" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="92" y="126" width="16" height="7" rx="3.5" fill="#2A1230"/><circle cx="96" cy="129.5" r="1.8" fill="#FFD2EA"/><circle cx="104" cy="129.5" r="1.8" fill="#FFD2EA"/></svg>`;
  return dogThumbURL = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
function footer() {
  const s = cfg.store.socials;
  return `<footer class="footer">
    <div class="f-brand">${logoImg(34)}<span class="wordmark">wingpup</span></div>
    <p class="muted">${esc(cfg.copy.tagline)}.</p>
    <div class="socials">
      <a href="${esc(s.instagram)}" target="_blank" rel="noopener" aria-label="Wingpup on Instagram">${icon("instagram")}</a>
      <a href="${esc(s.youtube)}" target="_blank" rel="noopener" aria-label="Wingpup on YouTube">${icon("youtube")}</a>
      <a href="${esc(s.facebook)}" target="_blank" rel="noopener" aria-label="Wingpup on Facebook">${icon("facebook")}</a>
      <a href="mailto:${esc(cfg.store.contactEmail)}" aria-label="Email Wingpup">${icon("mail")}</a>
    </div>
    <nav class="f-links" aria-label="Footer">
      <a href="/shop">Shop</a><a href="/studio">Wing Studio</a><a href="/page/shipping">Shipping &amp; returns</a><a href="/page/faq">FAQ</a>
      <a href="/page/contact">Contact</a><a href="/page/about">Our story</a><a href="/page/privacy">Privacy</a><a href="/page/built">How I built this</a>
    </nav>
    <p class="micro">${esc(cfg.copy.disclaimer)}</p>
    <p class="micro">© ${new Date().getFullYear()} Wingpup · Built with AI · Deployed on Embarko · #DeployWithEmbarko</p>
  </footer>`;
}
let revealIO;
function observeReveals(root) {
  const els = $$(".reveal:not(.in)", root);
  if (!("IntersectionObserver" in window) || reduceMotion) { els.forEach(e => e.classList.add("in")); return; }
  revealIO = revealIO || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  els.forEach(e => revealIO.observe(e));
}

/* hero snow: light, pauses off-screen */
let snowRAF = 0, snowOn = false;
function startSnow() {
  const cv = $("#snow"); if (!cv || reduceMotion) return;
  const x = cv.getContext("2d"); let W, H;
  const fit = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * Math.min(devicePixelRatio, 2); cv.height = H * Math.min(devicePixelRatio, 2); x.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); };
  fit(); addEventListener("resize", fit);
  const F = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.6 + .5, s: .015 + Math.random() * .035, w: Math.random() * 6.28 }));
  let last = performance.now();
  const tick = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    x.clearRect(0, 0, W, H); x.fillStyle = "rgba(255,255,255,.75)";
    for (const f of F) { f.y += f.s * dt * 2.2; if (f.y > 1) { f.y = -.02; f.x = Math.random(); } const px = (f.x + .012 * Math.sin(now / 1200 + f.w)) * W; x.beginPath(); x.arc(px, f.y * H, f.r, 0, 7); x.fill(); }
    if (snowOn) snowRAF = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => { snowOn = e.isIntersecting && current === "home"; cancelAnimationFrame(snowRAF); if (snowOn) { last = performance.now(); snowRAF = requestAnimationFrame(tick); } }).observe(cv);
}

function renderShop(filter = shopFilter) {
  shopFilter = filter;
  const items = cfg.products.filter(p => filter === "all" ? true : filter === "now" ? !soon(p) : soon(p));
  $("#v-shop").innerHTML = `
    <div class="page-head"><p class="eyebrow">Shop</p><h1>All wings</h1><p class="muted">${cfg.products.length} products · prices in ₹, ${esc(cfg.checkout.taxNote.toLowerCase())}</p></div>
    <div class="filters" role="radiogroup" aria-label="Filter products">
      ${[["all", "All"], ["now", "Available now"], ["soon", "Coming soon"]].map(([k, l]) => `<button type="button" role="radio" class="filter" data-filter="${k}" aria-checked="${k === filter}">${l}</button>`).join("")}
    </div>
    <div class="grid">${items.map(p => card(p, { sizes: "(min-width:640px) 300px, 50vw" })).join("")}</div>
    <div class="perks reveal">
      <div>${icon("truck", 22)}<span><b>Ships to India</b><small>Tracking by email</small></span></div>
      <div>${icon("returns", 22)}<span><b>14-day returns</b><small>Unused, in original box</small></span></div>
      <div>${icon("lock", 22)}<span><b>Secure checkout</b><small>On Shopify</small></span></div>
    </div>
    ${footer()}`;
  observeReveals($("#v-shop"));
}
let shopFilter = "all";

function renderProduct(id) {
  const p = P(id);
  if (!p) { $("#v-product").innerHTML = `<div class="empty"><h2>Product not found</h2><a class="btn btn-primary" href="/shop">Back to shop</a></div>`; return; }
  const b = baseOf(p), c = C(b.colorId), isSoon = soon(p), d = cfg.details, pol = cfg.policies;
  const packs = (cfg.bundleTiers || []).filter(t => t.productIds.includes(b.id));
  let qty = p.type === "bundle" ? p.bundleOf.qty : 1;
  const imgs = b.images || [];
  const gallery = imgs.length
    ? `<div class="gallery-track" id="gTrack" tabindex="0" aria-label="Product photos, swipe for more">${imgs.map((im, i) => `<div class="gallery-slide">${picture(im.src, im.alt, { eager: i === 0, sizes: "(min-width:640px) 600px, 100vw" })}</div>`).join("")}</div>
       <div class="gallery-dots" aria-hidden="true">${imgs.map((_, i) => `<i class="${i ? "" : "on"}"></i>`).join("")}</div>`
    : `<div class="gallery-art">${artPanel(b.colorId, { label: true, draw: true })}</div>`;
  $("#appTitle").textContent = p.title;
  $("#v-product").innerHTML = `
    <div class="gallery" style="--glow:${c.main}">${gallery}</div>
    ${imgs.length > 1 ? `<div class="thumbs" role="tablist" aria-label="Choose photo">${imgs.map((im, i) => `<button type="button" class="thumb" data-thumb="${i}" aria-label="Photo ${i + 1}" aria-selected="${i === 0}">${picture(im.src, "", { sizes: "64px" })}</button>`).join("")}</div>` : ""}
    <div class="pd" style="--glow:${c.main}">
      <div class="pd-head">${chip(p)}<h1>${esc(p.title)}</h1><p class="muted">${esc(p.short)}</p></div>
      <div class="pd-price" id="pdPrice"></div>

      <p class="opt-label">Colour <b>${esc(c.name)}</b></p>
      <div class="swatches" role="list">
        ${cfg.products.filter(x => x.type === "wings").map(x => { const xc = C(x.colorId); return `<a role="listitem" class="sw ${x.colorId === b.colorId ? "on" : ""}" href="/p/${esc(x.id)}" aria-label="${esc(xc.name)}${soon(x) ? ", coming soon" : ""}" aria-current="${x.colorId === b.colorId ? "true" : "false"}" style="--c:${xc.main}"><i></i>${soon(x) ? '<small>Soon</small>' : ""}</a>`; }).join("")}
      </div>

      ${!isSoon && packs.length ? `<p class="opt-label">Pack</p>
      <div class="packs" role="radiogroup" aria-label="Pack size">
        ${[{ minQty: 1, label: "Single", offEach: 0 }, ...packs].map(t => `<button type="button" role="radio" class="pack" data-qty="${t.minQty}" aria-checked="${t.minQty === qty}"><b>${esc(t.label)}</b><span>${money(b.price * t.minQty - t.offEach * t.minQty)}</span>${t.offEach ? `<small>Save ${money(t.offEach * t.minQty)}</small>` : `<small>&nbsp;</small>`}</button>`).join("")}
      </div>` : ""}

      <div class="buy" id="buyMain">
        ${isSoon ? `<button class="btn btn-primary btn-lg btn-block" type="button" data-notify="${esc(b.id)}">Notify me when ${esc(c.name)} lands</button>`
                 : `<button class="btn btn-primary btn-lg btn-block" type="button" id="pdAdd"></button>`}
        <a class="btn btn-ghost btn-block" href="/studio" data-studio-color="${esc(b.colorId)}">${icon("studio", 19)} Try ${esc(c.name)} on your dog</a>
      </div>

      <ul class="pd-perks">
        <li>${icon("truck", 20)}<span>${b.status === "preorder" ? "Pre-order. Ships in order placed, tracking by email" : "Ships to India, tracking by email"}</span></li>
        <li>${icon("returns", 20)}<span>14-day returns on unused items</span></li>
        <li>${icon("lock", 20)}<span>${esc(cfg.checkout.label)}</span></li>
      </ul>

      <div class="acc">
        <details open><summary>Description</summary><div><p>${esc(d.description)}</p><ul class="ticks">${d.bullets.map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></details>
        <details><summary>What's in the box</summary><div><ul class="ticks">${(p.type === "bundle" ? d.inTheBox.map(x => x.replace(/^1 ×/, `${p.bundleOf.qty} ×`)) : d.inTheBox).map(x => `<li>${esc(x)}</li>`).join("")}</ul></div></details>
        ${b.status === "preorder" ? `<details><summary>Pre-order</summary><div><p>${esc(d.preorderNote)}</p></div></details>` : ""}
        <details><summary>Shipping</summary><div>${pol.shipping.map(([h, t]) => `<p><b>${esc(h)}.</b> ${esc(t)}</p>`).join("")}</div></details>
        <details><summary>Returns</summary><div>${pol.returns.map(([h, t]) => `<p><b>${esc(h)}.</b> ${esc(t)}</p>`).join("")}</div></details>
        <details><summary>FAQ</summary><div class="faq">${cfg.faq.map(f => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div></details>
      </div>
      <p class="micro">${esc(cfg.copy.disclaimer)}</p>
    </div>
    <section class="sec">${sectionHead("More colours", "Complete the pack")}<div class="rail">${cfg.products.filter(x => x.type === "wings" && x.colorId !== b.colorId).map(colorCard).join("")}</div></section>
    ${footer()}
    ${isSoon ? "" : `<div class="sticky-buy" id="stickyBuy" aria-hidden="true"><span><b>${esc(p.title)}</b><small id="sbPrice"></small></span><button class="btn btn-primary" type="button" id="sbAdd" tabindex="-1">Add to bag</button></div>`}`;

  const upd = () => {
    const t = tierFor(b.id, qty), unit = b.price, total = unit * qty - (t ? t.offEach * qty : 0);
    $("#pdPrice").innerHTML = isSoon ? `<span class="price-lg">Coming soon</span>`
      : `<span class="price-lg">${money(total)}${qty > 1 ? `<s>${money(unit * qty)}</s>` : ""}<small>${esc(cfg.checkout.taxNote)}${qty > 1 ? ` · ${money(total / qty)} each` : ""}</small></span>`;
    const add = $("#pdAdd"); if (add) add.textContent = `Add to bag · ${money(total)}`;
    const sp = $("#sbPrice"); if (sp) sp.textContent = money(total);
    $$(".pack", $("#v-product")).forEach(x => x.setAttribute("aria-checked", +x.dataset.qty === qty));
  };
  $("#v-product").addEventListener("click", e => {
    const pk = e.target.closest(".pack"); if (pk) { haptic(); qty = +pk.dataset.qty; upd(); }
    if (e.target.closest("#pdAdd, #sbAdd")) app.addToCart(b.id, qty, e.target.closest("button"));
    const th = e.target.closest("[data-thumb]"); if (th) { const tr = $("#gTrack"); tr.scrollTo({ left: tr.clientWidth * +th.dataset.thumb, behavior: reduceMotion ? "auto" : "smooth" }); }
  });
  const tr = $("#gTrack");
  if (tr) {
    const dots = $$(".gallery-dots i", $("#v-product")), thumbs = $$(".thumb", $("#v-product"));
    tr.addEventListener("scroll", () => { const i = Math.round(tr.scrollLeft / tr.clientWidth); dots.forEach((d, j) => d.classList.toggle("on", i === j)); thumbs.forEach((t, j) => t.setAttribute("aria-selected", i === j)); }, { passive: true });
    tr.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); tr.scrollBy({ left: (e.key === "ArrowRight" ? 1 : -1) * tr.clientWidth, behavior: reduceMotion ? "auto" : "smooth" }); } });
  }
  const sb = $("#stickyBuy"), main = $("#buyMain"), sbAdd = $("#sbAdd");
  if (stickyIO) stickyIO.disconnect();
  if (sb && "IntersectionObserver" in window) {
    stickyIO = new IntersectionObserver(([e]) => { if (!sb.isConnected) return; const show = !e.isIntersecting && e.boundingClientRect.top < 0 && current === "product"; sb.classList.toggle("on", show); sb.setAttribute("aria-hidden", !show); sbAdd.tabIndex = show ? 0 : -1; });
    stickyIO.observe(main);
  }
  upd(); observeReveals($("#v-product"));
  const rv = store.get("recent", []).filter(x => x !== b.id); rv.unshift(b.id); store.set("recent", rv.slice(0, 8));
}

let stickyIO;
function renderBag() {
  const el = $("#v-bag");
  if (!bag.length) {
    el.innerHTML = `<div class="empty">
      <div class="empty-art">${wingPair(C("pink").main, { cls: "wings-empty" })}</div>
      <h1>Your bag is empty</h1><p class="muted">Try some wings on your pup first, then come back.</p>
      <div class="row2"><a class="btn btn-primary" href="/shop">Shop wings</a><a class="btn btn-ghost" href="/studio">Wing Studio</a></div></div>`;
    return;
  }
  const t = totals(), url = checkoutURL(), q = bagCount();
  const tiers = (cfg.bundleTiers || []).filter(x => bag.some(i => x.productIds.includes(i.productId)));
  const next = tiers.find(x => q < x.minQty), top = tiers[tiers.length - 1];
  el.innerHTML = `
    <div class="page-head"><h1>Your bag</h1><p class="muted">${q} item${q > 1 ? "s" : ""}</p></div>
    ${top ? `<div class="progress" style="--p:${Math.min(1, q / top.minQty)}"><p>${next ? `Add <b>${next.minQty - q}</b> more to save <b>${money(next.offEach)}</b> on each` : `<b>${esc(t.tierLabel)} unlocked.</b> You're saving ${money(t.save)}`}</p><span><i></i></span></div>` : ""}
    <ul class="bag-list">
      ${bag.map((i, idx) => {
        const p = P(i.productId), c = C(p.colorId);
        return `<li class="bag-item">
          ${p.images && p.images[0] ? picture(p.images[0].src, "", { sizes: "84px", cls: "bag-thumb" }) : `<span class="bag-thumb art-mini" style="--glow:${c.main}"></span>`}
          <div class="bi-body">
            <b>${esc(p.title)}</b>
            <span class="muted bi-var"><i class="glow-dot sm" style="--c:${c.main}"></i>${esc(c.name)}${p.status === "preorder" ? " · Pre-order" : ""}</span>
            <div class="bi-row">
              <div class="stepper" role="group" aria-label="Quantity for ${esc(p.title)}"><button type="button" data-bi="${idx}" data-q="-1" aria-label="Decrease">−</button><output>${i.qty}</output><button type="button" data-bi="${idx}" data-q="1" aria-label="Increase">+</button></div>
              <span class="price">${money(p.price * i.qty)}</span>
            </div>
          </div>
          <button class="icon-btn bi-remove" type="button" data-rm="${idx}" aria-label="Remove ${esc(p.title)}">${icon("trash", 19)}</button>
        </li>`;
      }).join("")}
    </ul>
    <div class="summary">
      <div><span>Subtotal</span><span>${money(t.sub)}</span></div>
      ${t.save ? `<div class="save"><span>${esc(t.tierLabel)} savings</span><span>−${money(t.save)}</span></div>` : ""}
      <div class="total"><span>Total</span><span>${money(t.total)}</span></div>
      <p class="micro">${esc(cfg.checkout.taxNote)}. Shipping, if any, is shown at checkout. ${t.save ? esc(cfg.bundleNote) : ""}</p>
    </div>
    <a class="btn btn-primary btn-lg btn-block ${url ? "" : "disabled"}" id="checkoutBtn" ${url ? `href="${esc(url)}" rel="noopener"` : 'aria-disabled="true"'}>${icon("lock", 19)} ${esc(cfg.checkout.label)}</a>
    <p class="micro center">${esc(cfg.checkout.currencyNote)} This app never sees your card details.</p>
    ${footer()}`;
}

function renderMore() {
  const s = cfg.store.socials;
  const row = (href, label, ico, extra = "") => `<li><a class="list-row" href="${href}" ${extra}><span class="lr-ico">${icon(ico, 20)}</span><span>${label}</span>${icon("chev", 18)}</a></li>`;
  $("#v-more").innerHTML = `
    <div class="page-head"><div class="more-brand">${logoImg(40)}<div><span class="wordmark">wingpup</span><p class="muted">${esc(cfg.copy.tagline)}</p></div></div></div>
    <p class="list-title">Shop</p>
    <ul class="list">${row("/shop", "All wings", "shop")}${row("/studio", "Wing Studio", "studio")}${row("/home/waitlist", "Join the waitlist", "spark")}</ul>
    <p class="list-title">Help</p>
    <ul class="list">${row("/page/shipping", "Shipping &amp; returns", "truck")}${row("/page/faq", "FAQ", "spark")}${row("/page/contact", "Contact us", "mail")}</ul>
    <p class="list-title">About</p>
    <ul class="list">${row("/page/about", "Our story", "home")}${row("/page/built", "How I built this", "studio")}${row("/page/privacy", "Privacy", "lock")}</ul>
    <p class="list-title">Settings</p>
    <ul class="list">
      <li><label class="list-row"><span class="lr-ico">${icon("moon", 20)}</span><span>Light mode</span><input type="checkbox" class="switch-in" id="themeSwitch"></label></li>
      <li id="installRow" hidden><button class="list-row" type="button" data-act="install"><span class="lr-ico">${icon("share", 20)}</span><span>Install the app</span>${icon("chev", 18)}</button></li>
    </ul>
    <div class="socials center-row">
      <a href="${esc(s.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${icon("instagram")}</a>
      <a href="${esc(s.youtube)}" target="_blank" rel="noopener" aria-label="YouTube">${icon("youtube")}</a>
      <a href="${esc(s.facebook)}" target="_blank" rel="noopener" aria-label="Facebook">${icon("facebook")}</a>
    </div>
    <p class="micro center">${esc(cfg.copy.disclaimer)}</p>`;
  applyTheme(document.documentElement.dataset.theme);
  $("#themeSwitch").addEventListener("change", toggleTheme);
  refreshInstallRow();
}

const PAGES = {
  about: "Our story", shipping: "Shipping & returns", faq: "FAQ", contact: "Contact us", privacy: "Privacy", built: "How I built this"
};
function renderPage(slug) {
  const el = $("#v-page"), pol = cfg.policies, s = cfg.store.socials;
  let body = "";
  if (slug === "about") body = `<div class="prose">${cfg.about.map(t => `<p>${esc(t)}</p>`).join("")}</div><img class="page-banner" src="/media/banner.webp" alt="Wingpup: light-up wings for every night walk" loading="lazy" width="1400" height="467">`;
  else if (slug === "shipping") body = `<div class="prose"><h2>Shipping</h2>${pol.shipping.map(([h, t]) => `<p><b>${esc(h)}.</b> ${esc(t)}</p>`).join("")}<h2>Returns</h2>${pol.returns.map(([h, t]) => `<p><b>${esc(h)}.</b> ${esc(t)}</p>`).join("")}</div>`;
  else if (slug === "faq") body = `<div class="acc">${cfg.faq.map(f => `<details><summary>${esc(f.q)}</summary><div><p>${esc(f.a)}</p></div></details>`).join("")}</div>`;
  else if (slug === "privacy") body = `<div class="prose"><p>${esc(pol.privacy)}</p></div>`;
  else if (slug === "contact") body = `
    <p class="muted">Questions about your order or Wingpup? Send a message and we'll reply by email.</p>
    <form class="contact-form" id="contactForm" novalidate>
      <label class="field"><span>Your name</span><input name="name" autocomplete="name" maxlength="60" required></label>
      <label class="field"><span>Email</span><input name="email" type="email" inputmode="email" autocomplete="email" maxlength="120" required></label>
      <label class="field"><span>Message</span><textarea name="message" rows="5" maxlength="1500" required></textarea></label>
      <label class="hp" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label>
      <p class="form-err" role="alert"></p>
      <button class="btn btn-primary btn-block" type="submit">Send message</button>
    </form>
    <div class="contact-alt"><a href="mailto:${esc(cfg.store.contactEmail)}">${icon("mail", 18)} ${esc(cfg.store.contactEmail)}</a></div>
    <div class="socials center-row"><a href="${esc(s.instagram)}" target="_blank" rel="noopener" aria-label="Instagram">${icon("instagram")}</a><a href="${esc(s.youtube)}" target="_blank" rel="noopener" aria-label="YouTube">${icon("youtube")}</a><a href="${esc(s.facebook)}" target="_blank" rel="noopener" aria-label="Facebook">${icon("facebook")}</a></div>`;
  else if (slug === "built") { const b = cfg.built; body = `
    <div class="built-hero">${wingPair(C("pink").main, { cls: "wings-built" })}</div>
    <p class="lead">${esc(b.intro)}</p>
    <ol class="timeline">${b.steps.map(([h, t], i) => `<li class="reveal" style="--d:${i * 90}ms"><span>0${i + 1}</span><div><b>${esc(h)}</b><p>${esc(t)}</p></div></li>`).join("")}</ol>
    <div class="embarko-badge"><span class="eb-mark" aria-hidden="true">▲</span><span><small>Deployed on</small><b>Embarko</b></span></div>
    <p class="center hashtag">#DeployWithEmbarko</p>`; }
  else { el.innerHTML = `<div class="empty"><h2>Page not found</h2><a class="btn btn-primary" href="/">Home</a></div>`; return; }
  el.innerHTML = `<div class="page-head"><h1>${esc(PAGES[slug])}</h1></div>${body}${footer()}`;
  $("#appTitle").textContent = PAGES[slug];
  observeReveals(el);
  const cf = $("#contactForm");
  if (cf) cf.addEventListener("submit", async e => {
    e.preventDefault();
    const fd = new FormData(cf), name = fd.get("name").trim(), email = fd.get("email").trim(), message = fd.get("message").trim(), err = $(".form-err", cf);
    if (!name) { err.textContent = "Please add your name."; return cf.name.focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { err.textContent = "That email doesn't look right."; return cf.email.focus(); }
    if (message.length < 5) { err.textContent = "Please write a short message."; return cf.message.focus(); }
    const btn = $("button", cf); btn.disabled = true; btn.textContent = "Sending…";
    try { await postJSON("/api/contact", { name, email, message, website: fd.get("website") }); cf.outerHTML = success(`Thanks, ${esc(name)}!`, "We got your message and will reply by email."); }
    catch (ex) { err.textContent = ex.message; btn.disabled = false; btn.textContent = "Send message"; }
  });
}

/* ---------------- router ---------------- */
const TITLES = { home: "", studio: "", shop: "", p: "", bag: "", more: "", page: "" };
const DOC_TITLES = { studio: "Wing Studio", shop: "Shop", bag: "Bag", more: "More" };
const TAB_OF = { home: "home", studio: "studio", shop: "shop", p: "shop", bag: "bag", more: "more", page: "more" };
const VIEW_OF = { home: "home", studio: "studio", shop: "shop", p: "product", bag: "bag", more: "more", page: "page" };
let current = null, pendingStudioColor = null, firstRoute = true;
const scrollMem = {};

function navigate(path, { replace = false } = {}) {
  if (path === location.pathname + location.search) { route(); return; }
  history[replace ? "replaceState" : "pushState"]({}, "", path);
  route();
}
async function route() {
  const raw = location.pathname.replace(/^\/+/, "").replace(/\/+$/, "");
  const [nameRaw, arg] = raw.split("/");
  const name = TITLES.hasOwnProperty(nameRaw) ? nameRaw : "home";
  const swap = () => doRoute(name, arg);
  if (!firstRoute && document.startViewTransition && !reduceMotion) {
    try { const vt = document.startViewTransition(swap); vt.ready.catch(() => {}); vt.finished.catch(() => {}); await vt.updateCallbackDone; return; } catch {}
  }
  await swap();
}
async function doRoute(name, arg) {
  const view = VIEW_OF[name];
  if (current) scrollMem[current] = scrollY;
  const prev = current; current = view;
  $$(".view").forEach(v => { v.hidden = v.id !== "v-" + view; });
  const el = $("#v-" + view);
  if (!document.startViewTransition && !reduceMotion && prev && prev !== view) { el.classList.remove("enter"); void el.offsetWidth; el.classList.add("enter"); }

  document.body.dataset.view = view;
  $("#appTitle").textContent = TITLES[name];
  const sub = name === "p" || name === "page";
  $("#backBtn").hidden = !sub; $(".brand").hidden = sub;
  const tab = TAB_OF[name], tabs = $$(".tab");
  tabs.forEach((t, i) => { const on = t.dataset.tab === tab; t.classList.toggle("on", on); on ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current"); if (on) $(".dock").style.setProperty("--ti", i); });
  document.title = name === "home" ? "Wingpup · Light-up wings for every night walk" : `${DOC_TITLES[name] || (name === "p" ? (P(arg)?.title || "Product") : PAGES[arg] || "Wingpup")} · Wingpup`;

  if (view !== "studio" && studio) studio.hide();
  if (view === "home" && !el.dataset.ready) { renderHome(); el.dataset.ready = 1; }
  if (view === "shop") renderShop();
  if (view === "product") renderProduct(arg);
  if (view === "bag") renderBag();
  if (view === "more" && !el.dataset.ready) { renderMore(); el.dataset.ready = 1; }
  if (view === "page") renderPage(arg);
  if (view === "studio") {
    if (!studio) {
      el.innerHTML = `<div class="page-head"><p class="eyebrow">Wing Studio</p><h1>Try wings on your dog</h1></div><div class="skel skel-stage"></div><div class="skel skel-line"></div>`;
      const { mountStudio } = await import("./studio.js");
      if (!studio) { el.innerHTML = `<div class="page-head studio-head"><p class="eyebrow">Wing Studio</p><h1>Try wings on your dog</h1></div><div id="studioRoot"></div>`; studio = mountStudio($("#studioRoot"), app); }
    }
    if (pendingStudioColor) { studio.setColor(pendingStudioColor); pendingStudioColor = null; }
    if (current === "studio") studio.show();
  }
  onScroll();
  const target = (view === "product" || view === "page") && prev !== view ? 0 : (view === "home" && arg === "waitlist" ? null : (scrollMem[view] || 0));
  if (target === null) { const w = $("#waitlist"); if (w) w.scrollIntoView(); } else scrollTo(0, target);
  firstRoute = false;
}

function onScroll() {
  const hero = current === "home" ? $("#hero") : null;
  const over = hero && scrollY < hero.offsetHeight - 90;
  document.body.classList.toggle("over-hero", !!over);
  document.body.classList.toggle("scrolled", scrollY > 4);
}

/* ---------------- global events ---------------- */
document.addEventListener("click", e => {
  const t = e.target;
  const hc = t.closest("[data-hero-color]");
  if (hc) {
    haptic(); const hero = $("#hero"), col = C(hc.dataset.heroColor), p = app.productForColor(col.id);
    hero.style.setProperty("--glow", col.main); $(".wings-hero").style.setProperty("--glow", col.main);
    $$("[data-hero-color]").forEach(x => x.setAttribute("aria-checked", x === hc));
    $("#heroColorLabel").textContent = col.mood;
    const hb = $("#heroBuy"); hb.href = `/p/${p.id}`; hb.textContent = soon(p) ? `Notify me · ${col.name}` : `Shop ${col.name} · ${money(p.price)}`;
    return;
  }
  const nb = t.closest("[data-notify]"); if (nb) { haptic(); app.openWaitlist(nb.dataset.notify); return; }
  const ad = t.closest("[data-add-id]"); if (ad) { app.addToCart(ad.dataset.addId, 1, ad); return; }
  const up = t.closest("[data-upsell]"); if (up) { const p = P(up.dataset.upsell); const ex = bag.find(i => i.productId === p.id); ex.qty += +up.dataset.add; saveBag(); confetti(up, C(p.colorId).main); closeSheet(); toast(`${p.title}: ${ex.qty} in bag`); if (current === "bag") renderBag(); return; }
  const sc = t.closest("[data-studio-color]"); if (sc) pendingStudioColor = sc.dataset.studioColor;
  if (t.closest("[data-close]")) { closeSheet(); if (!t.closest("a")) return; }
  const act = t.closest("[data-act]"); if (act && act.dataset.act === "install") { promptInstall(); return; }
  const fl = t.closest("[data-filter]"); if (fl) { haptic(); renderShop(fl.dataset.filter); return; }
  const rm = t.closest("[data-rm]"); if (rm) { haptic(12); bag.splice(+rm.dataset.rm, 1); saveBag(); renderBag(); toast("Removed from bag"); return; }
  const bi = t.closest("[data-bi]"); if (bi) { haptic(); const it = bag[+bi.dataset.bi]; it.qty = Math.max(1, Math.min(10, it.qty + +bi.dataset.q)); saveBag(); renderBag(); return; }
  if (t.closest(".btn, .tab, .pchip, .opt, .scene-chip, .list-row, .icon-btn, .pcard, .ccard")) haptic(6);
  const a = t.closest("a[href]");
  if (a && !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && !a.target && !a.hasAttribute("download")) {
    const url = new URL(a.href, location.href);
    if (url.origin === location.origin && !url.pathname.startsWith("/api/")) { e.preventDefault(); navigate(url.pathname + url.search); }
  }
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && sheet().open) { e.preventDefault(); closeSheet(); } });
addEventListener("scroll", onScroll, { passive: true });

/* ---------------- boot ---------------- */
async function boot() {
  applyTheme(store.get("theme", "dark"));
  try { cfg = await (await fetch("/data/products.json", { cache: "no-cache" })).json(); }
  catch { $("#v-home").innerHTML = `<div class="empty"><h2>Can't load Wingpup right now</h2><p class="muted">Check your connection and try again.</p><button class="btn btn-primary" type="button" onclick="location.reload()">Retry</button></div>`; return; }
  const fmt = new Intl.NumberFormat(cfg.store.locale || "en-IN", { style: "currency", currency: cfg.store.currency || "INR", maximumFractionDigits: 0 });
  money = n => fmt.format(Math.round(n));
  app.cfg = cfg; app.money = money;

  $("#tabs").innerHTML = `<span class="dock-ind" aria-hidden="true"></span>` + [["home", "Home", "/"], ["studio", "Studio", "/studio"], ["shop", "Shop", "/shop"], ["bag", "Bag", "/bag"], ["more", "More", "/more"]].map(([k, l, h]) =>
    `<a class="tab" id="tab-${k}" data-tab="${k}" href="${h}">${icon(k, 22)}<span>${l}</span>${k === "bag" ? '<b id="bagBadge" class="badge-count" hidden>0</b>' : ""}</a>`).join("");
  $("#themeBtn").addEventListener("click", toggleTheme);
  $("#backBtn").innerHTML = icon("back", 22);
  $("#backBtn").addEventListener("click", () => { haptic(); history.length > 1 ? history.back() : navigate("/shop"); });
  $("#sheet").addEventListener("click", e => { if (e.target === e.currentTarget) closeSheet(); });
  $("#sheet").addEventListener("close", () => document.documentElement.classList.remove("lock"));
  $("#installBanner").addEventListener("click", e => {
    const b = $("#installBanner");
    if (e.target.closest("[data-install]")) promptInstall();
    if (e.target.closest("[data-install], [data-dismiss]")) { b.classList.remove("on"); setTimeout(() => b.hidden = true, 300); }
  });
  applyTheme(document.documentElement.dataset.theme);
  saveBag();
  addEventListener("popstate", route);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  if (location.hash.startsWith("#/")) history.replaceState({}, "", location.hash.slice(1) || "/"); // old #/ links still work
  await route();

  const visits = store.get("visits", 0) + 1; store.set("visits", visits);
  if (visits >= 2) app.maybeInstallNudge();
  const sp = $("#splash"); if (sp) { sp.classList.add("out"); setTimeout(() => sp.remove(), 500); }
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    const reg = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    document.readyState === "complete" ? reg() : addEventListener("load", reg);
  }
}
boot();
