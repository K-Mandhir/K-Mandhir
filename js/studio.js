// Wing Studio: preview glowing wings on an illustrated breed or your own photo. Runs fully in the browser.
import { BREEDS, dogSVG, svgURL, wingSprite, SCENES, sceneLayer, sceneFX, logoSVG, glowDot } from "./art.js";

const GAP = 62;            // distance from pair centre to each wing root (units)
const FLAT = 0.56;         // ground projection squash
const DEF_BREED = { x: .5, y: .80, s: .86, r: 0 };
const DEF_PHOTO = { x: .5, y: .84, s: .95, r: 0 };

export function mountStudio(root, app) {
  const { cfg, store, haptic, toast } = app;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const colors = cfg.colors, styles = cfg.wingStyles;
  const projector = cfg.products.find(p => p.id === "projector") || cfg.products[0];

  const saved = store.get("studio", {});
  const S = {
    mode: "breed", breed: saved.breed || "golden", style: saved.style || "fairy", color: saved.color || "pink",
    scene: saved.scene || "starry", glow: saved.glow ?? 1, speed: saved.speed ?? 1, night: saved.night ?? true,
    T: { ...DEF_BREED }, photo: null
  };
  if (app.profile && app.profile.breed && !saved.breed) S.breed = app.profile.breed;
  const persist = () => store.set("studio", { breed: S.breed, style: S.style, color: S.color, scene: S.scene, glow: S.glow, speed: S.speed, night: S.night });

  const dogImgs = {};
  for (const b of BREEDS) { const i = new Image(); i.decoding = "async"; i.src = svgURL(dogSVG(b)); dogImgs[b.id] = i; }
  const color = () => colors.find(c => c.id === S.color) || colors[0];
  const style = () => styles.find(s => s.id === S.style) || styles[0];
  const breed = () => BREEDS.find(b => b.id === S.breed) || BREEDS[0];
  const variant = () => projector.variants.find(v => v.colorId === S.color);

  /* ---------- markup ---------- */
  root.innerHTML = `
  <div class="studio">
    <div class="stage" id="stg">
      <canvas id="scv" tabindex="0" role="img" aria-label="Wing preview. Drag to move the wings, pinch to resize and rotate. Arrow keys move them."></canvas>
      <div class="stage-tag" id="stgTag"></div>
      <button class="icon-btn stage-reset" id="stgReset" type="button" aria-label="Reset wing position" hidden>
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="stage-hint" id="stgHint" hidden><span aria-hidden="true">👆</span> Drag to move · Pinch to resize &amp; rotate</div>
    </div>
    <p class="style-note" id="styleNote" aria-live="polite"></p>

    <div class="seg" role="tablist" aria-label="Studio controls">
      ${["Pup", "Wings", "Scene", "Glow"].map((t, i) => `<button role="tab" class="seg-btn" id="st-${t}" aria-controls="sp-${t}" aria-selected="${i === 0}" type="button">${t}</button>`).join("")}
    </div>

    <div class="seg-panel" id="sp-Pup" role="tabpanel" aria-labelledby="st-Pup">
      <div class="hscroll" id="breedList" role="group" aria-label="Choose your pup">
        <button type="button" class="pchip pchip-upload" id="upBtn" aria-pressed="false"><span class="pchip-ico" aria-hidden="true">📷</span><span>Your dog</span></button>
        ${BREEDS.map(b => `<button type="button" class="pchip" data-breed="${b.id}" aria-pressed="false"><img alt="" width="48" height="52" src="${dogImgs[b.id].src}"><span>${b.name}</span></button>`).join("")}
      </div>
      <input type="file" id="photoIn" accept="image/*" class="sr-only" tabindex="-1" aria-hidden="true">
      <p class="micro">Photos stay on your phone. Nothing is uploaded.</p>
    </div>

    <div class="seg-panel" id="sp-Wings" role="tabpanel" aria-labelledby="st-Wings" hidden>
      <p class="ctl-title">Style</p>
      <div class="grid3" id="styleList" role="radiogroup" aria-label="Wing style">
        ${styles.map(s => `<button type="button" role="radio" class="opt" data-style="${s.id}" aria-checked="false"><canvas width="96" height="56" data-prev="${s.id}" aria-hidden="true"></canvas><span>${s.name}</span></button>`).join("")}
      </div>
      <p class="ctl-title">Colour</p>
      <div class="grid4" id="colorList" role="radiogroup" aria-label="Wing colour">
        ${colors.map(c => {
          const v = projector.variants.find(x => x.colorId === c.id);
          const soon = !v || v.status === "coming_soon";
          return `<button type="button" role="radio" class="opt swatch" data-color="${c.id}" aria-checked="false" style="--c:${c.main}"><i aria-hidden="true"></i><span>${c.name}</span>${soon ? `<small class="soon">Soon</small>` : ""}</button>`;
        }).join("")}
      </div>
    </div>

    <div class="seg-panel" id="sp-Scene" role="tabpanel" aria-labelledby="st-Scene" hidden>
      <div class="hscroll" id="sceneList" role="radiogroup" aria-label="Scene">
        ${SCENES.map(s => `<button type="button" role="radio" class="scene-chip" data-scene="${s.id}" aria-checked="false"><i style="background:${s.thumb}" aria-hidden="true"></i><span>${s.name}</span></button>`).join("")}
      </div>
      <label class="toggle-row" id="nightRow" hidden><span>Night filter on photo</span><input type="checkbox" id="nightIn" class="switch-in"></label>
    </div>

    <div class="seg-panel" id="sp-Glow" role="tabpanel" aria-labelledby="st-Glow" hidden>
      <label class="slider"><span>Glow brightness</span><input type="range" id="glowIn" min="30" max="150" step="5"></label>
      <label class="slider"><span>Flutter speed</span><input type="range" id="speedIn" min="0" max="200" step="10"></label>
      <label class="slider"><span>Wing size</span><input type="range" id="sizeIn" min="35" max="220" step="1"></label>
      <label class="slider"><span>Rotate</span><input type="range" id="rotIn" min="-180" max="180" step="1"></label>
    </div>

    <div class="studio-actions">
      <button class="btn btn-ghost" id="saveCard" type="button">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 3v12m0 0-4-4m4 4 4-4M5 21h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        Glow card</button>
      <button class="btn btn-primary glow-pulse" id="getWings" type="button"></button>
    </div>
  </div>`;

  const $ = s => root.querySelector(s);
  const stage = $("#stg"), cv = $("#scv"), ctx = cv.getContext("2d");

  /* ---------- tabs ---------- */
  const tabs = [...root.querySelectorAll(".seg-btn")];
  tabs.forEach(tb => tb.addEventListener("click", () => {
    haptic();
    tabs.forEach(o => { const on = o === tb; o.setAttribute("aria-selected", on); $("#" + o.getAttribute("aria-controls")).hidden = !on; });
  }));
  root.querySelector(".seg").addEventListener("keydown", e => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    const n = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i + tabs.length - 1) % tabs.length : -1;
    if (n >= 0) { tabs[n].focus(); tabs[n].click(); }
  });

  /* ---------- controls ---------- */
  $("#breedList").addEventListener("click", e => {
    const b = e.target.closest("[data-breed]"); if (!b) return;
    haptic(); S.breed = b.dataset.breed; S.mode = "breed"; S.T = { ...DEF_BREED }; persist(); sync();
  });
  $("#upBtn").addEventListener("click", () => { haptic(); if (S.photo) { S.mode = "photo"; sync(); } $("#photoIn").click(); });
  $("#photoIn").addEventListener("change", e => {
    const f = e.target.files && e.target.files[0]; e.target.value = "";
    if (!f) return;
    const url = URL.createObjectURL(f), img = new Image();
    img.onload = () => {
      const max = 1600, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      S.photo = c; S.mode = "photo"; S.T = { ...DEF_PHOTO }; sync(); showHint(true);
    };
    img.onerror = () => { URL.revokeObjectURL(url); toast("Couldn't open that photo. Try another?"); };
    img.src = url;
  });
  $("#styleList").addEventListener("click", e => { const b = e.target.closest("[data-style]"); if (!b) return; haptic(); S.style = b.dataset.style; persist(); sync(); });
  $("#colorList").addEventListener("click", e => { const b = e.target.closest("[data-color]"); if (!b) return; haptic(); S.color = b.dataset.color; persist(); sync(); drawStylePreviews(); });
  $("#sceneList").addEventListener("click", e => { const b = e.target.closest("[data-scene]"); if (!b) return; haptic(); S.scene = b.dataset.scene; persist(); sync(); });
  $("#nightIn").addEventListener("change", e => { S.night = e.target.checked; persist(); });
  $("#glowIn").addEventListener("input", e => { S.glow = e.target.value / 100; persist(); });
  $("#speedIn").addEventListener("input", e => { S.speed = e.target.value / 100; persist(); });
  $("#sizeIn").addEventListener("input", e => { S.T.s = e.target.value / 100; markMoved(); });
  $("#rotIn").addEventListener("input", e => { S.T.r = e.target.value * Math.PI / 180; markMoved(); });
  $("#stgReset").addEventListener("click", () => { haptic(); S.T = S.mode === "photo" ? { ...DEF_PHOTO } : { ...DEF_BREED }; sync(); });

  // keyboard nudging on the canvas
  cv.addEventListener("keydown", e => {
    const step = e.shiftKey ? .05 : .01, m = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (m) { e.preventDefault(); S.T.x = clamp(S.T.x + m[0], 0, 1); S.T.y = clamp(S.T.y + m[1], 0, 1); markMoved(); }
    if (e.key === "+" || e.key === "=") { S.T.s = clamp(S.T.s * 1.06, .35, 2.2); markMoved(); }
    if (e.key === "-") { S.T.s = clamp(S.T.s / 1.06, .35, 2.2); markMoved(); }
  });

  function markMoved() {
    const d = S.mode === "photo" ? DEF_PHOTO : DEF_BREED;
    $("#stgReset").hidden = Math.abs(S.T.x - d.x) + Math.abs(S.T.y - d.y) + Math.abs(S.T.s - d.s) + Math.abs(S.T.r) < .01;
    $("#sizeIn").value = Math.round(S.T.s * 100);
    $("#rotIn").value = Math.round(S.T.r * 180 / Math.PI);
  }

  function sync() {
    root.querySelectorAll("[data-breed]").forEach(b => b.setAttribute("aria-pressed", S.mode === "breed" && b.dataset.breed === S.breed));
    $("#upBtn").setAttribute("aria-pressed", S.mode === "photo");
    $("#upBtn span:last-child").textContent = S.photo ? "Change photo" : "Your dog";
    root.querySelectorAll("[data-style]").forEach(b => b.setAttribute("aria-checked", b.dataset.style === S.style));
    root.querySelectorAll("[data-color]").forEach(b => b.setAttribute("aria-checked", b.dataset.color === S.color));
    root.querySelectorAll("[data-scene]").forEach(b => b.setAttribute("aria-checked", b.dataset.scene === S.scene));
    $("#nightRow").hidden = S.mode !== "photo"; $("#nightIn").checked = S.night;
    $("#glowIn").value = Math.round(S.glow * 100); $("#speedIn").value = Math.round(S.speed * 100);
    markMoved();
    const c = color(), st = style(), v = variant();
    $("#stgTag").textContent = `${S.mode === "photo" ? (app.profile?.name || "Your pup") : breed().name} · ${c.name} ${st.name}`;
    $("#styleNote").textContent = st.matchesProduct ? "" : cfg.styleNote;
    const gw = $("#getWings");
    if (v && v.status !== "coming_soon") gw.innerHTML = `Get these wings · ${app.money(v.price)}`;
    else gw.innerHTML = `Notify me · ${c.name}`;
    cv.setAttribute("aria-label", `${$("#stgTag").textContent} wings in the ${SCENES.find(s => s.id === S.scene).name} scene. Drag to move, pinch to resize and rotate. Arrow keys move them.`);
  }

  $("#getWings").addEventListener("click", () => {
    haptic(15);
    const v = variant();
    if (v && v.status !== "coming_soon") app.addToCart(projector.id, v.id, 1, $("#getWings"));
    else app.openWaitlist(projector.id, v ? v.id : S.color);
  });

  /* ---------- hint ---------- */
  function showHint(force) {
    if (!force && store.get("hintSeen", false)) return;
    const h = $("#stgHint"); h.hidden = false; h.classList.add("show");
    clearTimeout(showHint.t); showHint.t = setTimeout(() => h.classList.remove("show"), 3600);
  }
  const hideHint = () => { $("#stgHint").classList.remove("show"); store.set("hintSeen", true); };

  /* ---------- canvas sizing ---------- */
  let W = 0, H = 0, DPR = 1;
  function resize() {
    const r = stage.getBoundingClientRect(); if (!r.width) return;
    DPR = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height;
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  }
  new ResizeObserver(resize).observe(stage); resize();

  /* ---------- gestures ---------- */
  const pts = new Map(); let g0 = null;
  const local = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  function begin() {
    const p = [...pts.values()];
    g0 = { T: { ...S.T }, p };
    if (p.length >= 2) { g0.d = dist(p[0], p[1]); g0.a = ang(p[0], p[1]); g0.m = mid(p[0], p[1]); }
  }
  cv.addEventListener("pointerdown", e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, local(e)); begin(); hideHint(); });
  cv.addEventListener("pointermove", e => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e));
    const p = [...pts.values()];
    if (p.length === 1 && g0.p.length === 1) {
      S.T.x = clamp(g0.T.x + p[0].x - g0.p[0].x, -.1, 1.1); S.T.y = clamp(g0.T.y + p[0].y - g0.p[0].y, -.1, 1.1);
    } else if (p.length >= 2 && g0.d) {
      const m = mid(p[0], p[1]);
      S.T.s = clamp(g0.T.s * dist(p[0], p[1]) / g0.d, .35, 2.2);
      let r = g0.T.r + ang(p[0], p[1]) - g0.a;
      if (Math.abs(r) < .05) r = 0; // gentle snap to level
      S.T.r = r;
      S.T.x = clamp(g0.T.x + m.x - g0.m.x, -.1, 1.1); S.T.y = clamp(g0.T.y + m.y - g0.m.y, -.1, 1.1);
    }
    markMoved();
  });
  const end = e => { pts.delete(e.pointerId); if (pts.size) begin(); };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  cv.addEventListener("wheel", e => {
    e.preventDefault();
    if (e.shiftKey) S.T.r += e.deltaY * .003; else S.T.s = clamp(S.T.s * (1 - e.deltaY * .0015), .35, 2.2);
    markMoved();
  }, { passive: false });
  const dist = (a, b) => Math.hypot((a.x - b.x) * W, (a.y - b.y) * H);
  const ang = (a, b) => Math.atan2((b.y - a.y) * H, (b.x - a.x) * W);
  const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

  /* ---------- rendering ---------- */
  const sparks = [];
  let phase = 0;

  function drawPhoto(c, w, h, img) {
    const k = Math.max(w / img.width, h / img.height), iw = img.width * k, ih = img.height * k;
    c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
  }

  function dogGeom(w, h) {
    const dh = h * .6, dw = dh * 200 / 220, gy = h * .80, top = gy + h * .03 - dh;
    return { x: w / 2 - dw / 2, y: top, w: dw, h: dh, gy, pod: { x: w / 2, y: top + dh * (124 / 220), w: dw * .17, h: dw * .075, cw: dw * .36 } };
  }

  // toWorld: local wing-pair coords -> canvas coords
  const toWorld = (T, w, h, lx, ly) => ({ x: T.x * w + lx * Math.cos(T.r) - ly * Math.sin(T.r), y: T.y * h + lx * Math.sin(T.r) + ly * Math.cos(T.r) });

  function render(c, w, h, dpr, t, opt = {}) {
    const col = color(), photo = S.mode === "photo" && S.photo;
    const T = S.T, k = w / 400 * T.s;
    const pulse = reduce || opt.still ? 1 : .82 + .18 * Math.sin(t * 1.7);
    const flap = opt.still ? 1 : 1 - .16 * (.5 + .5 * Math.sin(phase));
    const tilt = opt.still ? 0 : .05 * Math.sin(phase + .6);

    // background
    if (photo) {
      drawPhoto(c, w, h, S.photo);
      if (S.night) { c.fillStyle = SCENES.find(s => s.id === S.scene).tint; c.fillRect(0, 0, w, h); }
    } else {
      c.drawImage(sceneLayer(S.scene, w, h, dpr), 0, 0, w, h);
    }
    sceneFX(c, S.scene, w, h, opt.still ? 2 : t, !!photo);

    const D = photo ? null : dogGeom(w, h);
    if (D) { // contact shadow under the wings
      c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(w / 2, D.gy + h * .03, D.w * .3, D.w * .06, 0, 0, 7); c.fill();
    }

    // wings
    const sp = wingSprite(S.style, col, k * dpr);
    const passes = S.glow > 1 ? [1, S.glow - 1] : [S.glow];
    c.save();
    c.globalCompositeOperation = "lighter";
    c.translate(T.x * w, T.y * h); c.rotate(T.r);
    for (const dir of [-1, 1]) {
      c.save();
      c.translate(dir * GAP * k, 0);
      c.scale(dir * k * flap, k * FLAT);
      c.rotate(dir * (-.12 + tilt));
      for (const a of passes) { c.globalAlpha = Math.min(1, a * pulse); c.drawImage(sp.canvas, sp.ox, sp.oy, sp.uw, sp.uh); }
      c.restore();
    }
    c.restore();

    // light beams from the collar pod to each wing
    if (D) {
      c.save(); c.globalCompositeOperation = "lighter";
      for (const dir of [-1, 1]) {
        const sx = D.pod.x + dir * D.pod.w * .25, sy = D.pod.y + D.pod.h * .3;
        const a = toWorld(T, w, h, dir * (GAP + 150) * k, -22 * k * FLAT * 1.6);
        const b = toWorld(T, w, h, dir * (GAP + 20) * k, 30 * k * FLAT * 1.6);
        const m = toWorld(T, w, h, dir * (GAP + 75) * k, 0);
        const gr = c.createLinearGradient(sx, sy, m.x, m.y);
        gr.addColorStop(0, col.main + "66"); gr.addColorStop(1, col.main + "00");
        c.globalAlpha = .45 * Math.min(1, S.glow) * pulse; c.fillStyle = gr;
        c.beginPath(); c.moveTo(sx, sy); c.lineTo(a.x, a.y); c.lineTo(b.x, b.y); c.closePath(); c.fill();
      }
      c.restore();
      drawDog(c, D, col);
    }

    // sparkles
    c.save(); c.globalCompositeOperation = "lighter";
    const dot = glowDot(col.main);
    if (opt.still) {
      for (let i = 0; i < 26; i++) {
        const dir = i % 2 ? 1 : -1, p = toWorld(T, w, h, dir * (GAP + ((i * 37) % 150)) * k, (((i * 53) % 60) - 40) * k * FLAT);
        const sz = (5 + (i % 3) * 3) * w / 400; c.globalAlpha = .4 + (i % 5) * .12; c.drawImage(dot, p.x - sz / 2, p.y - sz / 2, sz, sz);
      }
    } else {
      for (const s of sparks) { const sz = s.r * 5; c.globalAlpha = Math.sin(Math.PI * s.life / s.max); c.drawImage(dot, s.x * w - sz / 2, s.y * h - sz / 2, sz, sz); }
    }
    c.restore();
  }

  function drawDog(c, D, col) {
    const img = dogImgs[S.breed];
    if (!img.complete || !img.naturalWidth) return;
    c.drawImage(img, D.x, D.y, D.w, D.h);
    const p = D.pod;
    c.lineWidth = p.h * .5; c.strokeStyle = "#0B1026";
    c.beginPath(); c.ellipse(p.x, p.y, p.cw / 2, p.h * .55, 0, 0, Math.PI); c.stroke();
    const r = p.h / 2;
    c.beginPath(); c.roundRect ? c.roundRect(p.x - p.w / 2, p.y - r + p.h * .3, p.w, p.h, r) : c.rect(p.x - p.w / 2, p.y - r + p.h * .3, p.w, p.h);
    c.fillStyle = "#1C2B5E"; c.fill();
    for (const s of [-1, 1]) { const sz = r * 3; c.drawImage(glowDot(col.main), p.x + s * p.w * .25 - sz / 2, p.y + p.h * .3 - sz / 2, sz, sz); }
  }

  function stepSparks(dt) {
    if (reduce) { sparks.length = 0; return; }
    const T = S.T, k = W / 400 * T.s;
    if (sparks.length < 34 && Math.random() < .6 * Math.min(1, S.glow)) {
      const dir = Math.random() < .5 ? -1 : 1;
      const p = toWorld(T, W, H, dir * (GAP + Math.random() * 150) * k, (Math.random() * 60 - 40) * k * FLAT);
      sparks.push({ x: p.x / W, y: p.y / H, vy: -(.025 + Math.random() * .05), life: 0, max: 1.4 + Math.random() * 1.4, r: .8 + Math.random() * 1.8 });
    }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.life += dt; s.y += s.vy * dt; if (s.life > s.max) sparks.splice(i, 1); }
  }

  let last = performance.now(), running = false, raf = 0;
  function frame(now) {
    if (!running) return;
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    phase += dt * 2.3 * (reduce ? 0 : S.speed);
    stepSparks(dt);
    if (W) { ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H); render(ctx, W, H, DPR, now / 1000); }
    raf = requestAnimationFrame(frame);
  }

  /* ---------- style previews ---------- */
  function drawStylePreviews() {
    root.querySelectorAll("canvas[data-prev]").forEach(pc => {
      const x = pc.getContext("2d"); x.clearRect(0, 0, pc.width, pc.height);
      const sp = wingSprite(pc.dataset.prev, color(), .5);
      x.save(); x.globalCompositeOperation = "lighter";
      for (const dir of [-1, 1]) { x.save(); x.translate(48 + dir * 4, 30); x.scale(dir * .26, .26); x.drawImage(sp.canvas, sp.ox, sp.oy, sp.uw, sp.uh); x.restore(); }
      x.restore();
    });
  }

  /* ---------- glow card export (1080 x 1920) ---------- */
  async function exportCard() {
    const btn = $("#saveCard"); btn.disabled = true; btn.classList.add("busy");
    try {
      try { await Promise.all([document.fonts.load("700 64px Quicksand"), document.fonts.load("500 36px 'DM Sans'")]); } catch {}
      const CW = 1080, CH = 1920, c = document.createElement("canvas"); c.width = CW; c.height = CH;
      const x = c.getContext("2d"), col = color();
      const bg = x.createLinearGradient(0, 0, 0, CH); bg.addColorStop(0, "#0B1026"); bg.addColorStop(1, "#1A1450");
      x.fillStyle = bg; x.fillRect(0, 0, CW, CH);
      let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
      x.fillStyle = "#fff"; for (let i = 0; i < 120; i++) { x.globalAlpha = .2 + r() * .6; x.beginPath(); x.arc(r() * CW, r() * CH, r() * 2 + .5, 0, 7); x.fill(); }
      x.globalAlpha = 1;
      const halo = x.createRadialGradient(CW / 2, 870, 100, CW / 2, 870, 760); halo.addColorStop(0, col.main + "55"); halo.addColorStop(1, col.main + "00");
      x.fillStyle = halo; x.fillRect(0, 0, CW, CH);
      // header
      const logo = await loadImg(svgURL(logoSVG({ size: 128 }).replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')));
      x.font = "700 68px Quicksand, 'DM Sans', sans-serif"; x.textBaseline = "middle";
      const tw = x.measureText("Wingpup").width, lx = (CW - (128 + 20 + tw)) / 2;
      x.drawImage(logo, lx, 92, 128, 128); x.fillStyle = "#fff"; x.fillText("Wingpup", lx + 148, 160);
      // framed preview (4:5)
      const fx = 60, fy = 270, fw = 960, fh = 1200;
      x.save(); roundRect(x, fx, fy, fw, fh, 56); x.clip();
      x.translate(fx, fy); render(x, fw, fh, 1, 2, { still: true }); x.restore();
      x.save(); x.shadowColor = col.main; x.shadowBlur = 40; x.lineWidth = 6; x.strokeStyle = col.edge; roundRect(x, fx, fy, fw, fh, 56); x.stroke(); x.restore();
      // caption
      const who = S.mode === "photo" ? (app.profile?.name ? `${app.profile.name} got wings` : "My pup got wings") : `My ${breed().name} got wings`;
      x.textAlign = "center"; x.fillStyle = "#fff"; x.font = "700 70px Quicksand, 'DM Sans', sans-serif";
      fitText(x, who + " ✨", CW / 2, 1600, 960);
      x.fillStyle = "#C9D1F5"; x.font = "500 40px 'DM Sans', sans-serif";
      x.fillText(`${col.name} ${style().name} wings`, CW / 2, 1688);
      // footer pill
      const label = `Made at ${cfg.store.appUrl}`; x.font = "700 38px 'DM Sans', sans-serif";
      const pw = x.measureText(label).width + 90;
      x.fillStyle = "#FFC94D"; roundRect(x, (CW - pw) / 2, 1770, pw, 84, 42); x.fill();
      x.fillStyle = "#0B1026"; x.fillText(label, CW / 2, 1813);
      const blob = await new Promise(res => c.toBlob(res, "image/png"));
      if (!blob) throw new Error("export failed");
      app.showCard(blob, `wingpup-glow-card.png`);
      app.maybeInstallNudge();
    } catch (e) {
      toast("Couldn't make the card. Try again?");
    } finally { btn.disabled = false; btn.classList.remove("busy"); }
  }
  $("#saveCard").addEventListener("click", () => { haptic(); exportCard(); });

  function fitText(x, txt, cx, y, maxW) { let size = 70; while (x.measureText(txt).width > maxW && size > 40) { size -= 4; x.font = `700 ${size}px Quicksand, 'DM Sans', sans-serif`; } x.fillText(txt, cx, y); }
  function roundRect(x, X, Y, w, h, rr) { x.beginPath(); x.moveTo(X + rr, Y); x.arcTo(X + w, Y, X + w, Y + h, rr); x.arcTo(X + w, Y + h, X, Y + h, rr); x.arcTo(X, Y + h, X, Y, rr); x.arcTo(X, Y, X + w, Y, rr); x.closePath(); }
  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

  sync(); drawStylePreviews();
  Object.values(dogImgs).forEach(i => i.decode?.().catch(() => {}));

  return {
    show() { if (!running) { running = true; last = performance.now(); resize(); raf = requestAnimationFrame(frame); showHint(false); } },
    hide() { running = false; cancelAnimationFrame(raf); },
    setColor(id) { S.color = id; persist(); sync(); drawStylePreviews(); },
    setBreed(id) { S.breed = id; S.mode = "breed"; S.T = { ...DEF_BREED }; persist(); sync(); }
  };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
