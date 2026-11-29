// Wingpup art: logo, illustrated dogs, wing shapes and night scenes. All procedural, no image files.

/* ---------------- logo ---------------- */
export function logoSVG({ flutter = false, size = 40 } = {}) {
  const cls = flutter ? ' class="logo-flutter"' : "";
  return `<svg${cls} width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true" focusable="false">
  <defs><linearGradient id="lgw" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#BDEBFF"/><stop offset="1" stop-color="#3FA9FF"/></linearGradient></defs>
  <g class="lw lw-l"><path d="M24 30C17 16 6 12 3 18s3 14 15 16C9 36 6 44 11 47s11-3 15-11z" fill="url(#lgw)"/></g>
  <g class="lw lw-r"><path d="M40 30C47 16 58 12 61 18s-3 14-15 16c9 2 12 10 7 13s-11-3-15-11z" fill="url(#lgw)"/></g>
  <path d="M19 22c-3 2-5 10-2 16 2 3 4 2 5-1l1-12z" fill="#0F1A3D"/><path d="M45 22c3 2 5 10 2 16-2 3-4 2-5-1l-1-12z" fill="#0F1A3D"/>
  <ellipse cx="32" cy="33" rx="13" ry="12.5" fill="#1C2B5E" stroke="#5CC8FF" stroke-width="1.2"/>
  <ellipse cx="32" cy="38.5" rx="7.2" ry="5.6" fill="#E9EEFF"/>
  <circle cx="27" cy="30.5" r="2" fill="#fff"/><circle cx="37" cy="30.5" r="2" fill="#fff"/>
  <circle cx="27.4" cy="30.9" r="1.1" fill="#0B1026"/><circle cx="37.4" cy="30.9" r="1.1" fill="#0B1026"/>
  <ellipse cx="32" cy="36.4" rx="2.6" ry="1.9" fill="#0B1026"/>
  <path d="M30.2 40.4q1.8 4.6 3.6 0z" fill="#FFC94D"/>
</svg>`;
}

/* ---------------- dogs (front view, viewBox 200x220) ---------------- */
export const BREEDS = [
  { id: "golden",    name: "Golden Retriever", fur: "#E2A653", fur2: "#F5D49A", dark: "#C68737", ears: "floppy", muzzle: "long" },
  { id: "lab",       name: "Labrador",         fur: "#7A4C2C", fur2: "#946240", dark: "#5E391F", ears: "floppy", muzzle: "long" },
  { id: "husky",     name: "Husky",            fur: "#646C79", fur2: "#F6F6F8", dark: "#4B525D", ears: "pointy", muzzle: "long", husky: true },
  { id: "pug",       name: "Pug",              fur: "#E9D2A9", fur2: "#E9D2A9", dark: "#3B2B27", ears: "fold", muzzle: "flat", mask: true },
  { id: "frenchie",  name: "French Bulldog",   fur: "#DCC2A2", fur2: "#F2E4D2", dark: "#B9987A", ears: "bat", muzzle: "flat" },
  { id: "shihtzu",   name: "Shih Tzu",         fur: "#F8F2EA", fur2: "#FFFFFF", dark: "#C9A27A", ears: "long", muzzle: "fluffy", bow: true },
  { id: "corgi",     name: "Corgi",            fur: "#E08A3C", fur2: "#FFF6EC", dark: "#C46E25", ears: "pointy", muzzle: "long", blaze: true },
  { id: "beagle",    name: "Beagle",           fur: "#B9773D", fur2: "#FFF8EF", dark: "#3A2A22", ears: "floppy", muzzle: "long", blaze: true, saddle: true },
  { id: "poodle",    name: "Poodle",           fur: "#E8B98A", fur2: "#F1CCA4", dark: "#D9A472", ears: "curly", muzzle: "long", curly: true },
  { id: "chihuahua", name: "Chihuahua",        fur: "#D9A867", fur2: "#F6E3C4", dark: "#BF8A47", ears: "bat", muzzle: "long", small: true }
];

const mirror = d => d.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (m, x, y) => `${200 - +x} ${y}`);

export function dogSVG(b) {
  const flat = b.muzzle === "flat";
  const noseY = flat ? 97 : 101;
  const P = [], back = [], front = [];
  const pink = "#F4B6C8";
  if (b.ears === "pointy") {
    const e = "M60 74 L68 20 L98 52 Z", ei = "M68 64 L71 32 L88 52 Z";
    back.push(`<path d="${e}" fill="${b.fur}"/><path d="${mirror(e)}" fill="${b.fur}"/><path d="${ei}" fill="${pink}"/><path d="${mirror(ei)}" fill="${pink}"/>`);
  } else if (b.ears === "bat") {
    const big = b.small;
    const e = big ? "M60 80 Q30 14 64 8 Q94 26 94 58 Z" : "M58 76 Q46 18 72 14 Q94 26 94 56 Z";
    const ei = big ? "M66 70 Q46 26 66 20 Q86 34 86 58 Z" : "M64 66 Q58 30 73 26 Q86 34 86 56 Z";
    back.push(`<path d="${e}" fill="${b.fur}"/><path d="${mirror(e)}" fill="${b.fur}"/><path d="${ei}" fill="#F3B9C8"/><path d="${mirror(ei)}" fill="#F3B9C8"/>`);
  } else if (b.ears === "floppy") {
    const e = "M62 60 Q38 66 44 112 Q50 132 66 120 Q74 94 74 64 Z";
    front.push(`<path d="${e}" fill="${b.dark}"/><path d="${mirror(e)}" fill="${b.dark}"/>`);
  } else if (b.ears === "fold") {
    const e = "M60 56 Q48 62 54 82 Q70 76 78 58 Z";
    front.push(`<path d="${e}" fill="${b.dark}"/><path d="${mirror(e)}" fill="${b.dark}"/>`);
  } else if (b.ears === "long") {
    front.push(`<ellipse cx="58" cy="104" rx="17" ry="34" fill="${b.dark}"/><ellipse cx="142" cy="104" rx="17" ry="34" fill="${b.dark}"/>`);
  } else if (b.ears === "curly") {
    for (const s of [-1, 1]) for (const [dx, dy, r] of [[44, 76, 13], [48, 96, 14], [46, 116, 13], [52, 132, 11]])
      front.push(`<circle cx="${100 + s * dx}" cy="${dy}" r="${r}" fill="${b.dark}"/>`);
  }
  // body
  if (b.curly) {
    for (const [x, y, r] of [[70, 150, 24], [130, 150, 24], [62, 178, 22], [138, 178, 22], [100, 140, 26], [80, 196, 20], [120, 196, 20]])
      P.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="${b.fur}"/>`);
  } else {
    P.push(`<ellipse cx="100" cy="170" rx="52" ry="46" fill="${b.fur}"/>`);
  }
  if (b.saddle) P.push(`<path d="M52 168 Q56 132 100 128 Q144 132 148 168 Q140 150 100 150 Q60 150 52 168Z" fill="${b.dark}"/>`);
  P.push(`<ellipse cx="100" cy="162" rx="25" ry="33" fill="${b.fur2}"/>`);
  P.push(`<rect x="75" y="168" width="20" height="46" rx="10" fill="${b.fur}"/><rect x="105" y="168" width="20" height="46" rx="10" fill="${b.fur}"/>`);
  P.push(`<ellipse cx="85" cy="213" rx="13" ry="7" fill="${b.fur2}"/><ellipse cx="115" cy="213" rx="13" ry="7" fill="${b.fur2}"/>`);
  P.push(...back);
  // head
  P.push(`<ellipse cx="100" cy="86" rx="${flat ? 47 : 44}" ry="${flat ? 41 : 40}" fill="${b.fur}"/>`);
  if (b.husky) {
    P.push(`<path d="M100 58 Q68 62 64 96 Q70 124 100 128 Q130 124 136 96 Q132 62 100 58 Z" fill="${b.fur2}"/>`);
    P.push(`<path d="M100 54 L93 82 L107 82 Z" fill="${b.fur}"/>`);
  }
  if (b.blaze) P.push(`<path d="M100 52 Q94 70 92 92 L108 92 Q106 70 100 52Z" fill="${b.fur2}"/>`);
  if (b.curly) P.push(`<circle cx="100" cy="50" r="18" fill="${b.fur}"/><circle cx="86" cy="56" r="12" fill="${b.fur}"/><circle cx="114" cy="56" r="12" fill="${b.fur}"/>`);
  if (b.bow) {
    P.push(`<ellipse cx="100" cy="50" rx="15" ry="12" fill="${b.fur}"/><ellipse cx="100" cy="68" rx="18" ry="12" fill="${b.dark}" opacity=".55"/>`);
    P.push(`<path d="M100 40 L86 32 L86 48 Z M100 40 L114 32 L114 48 Z" fill="#FF4FAE"/><circle cx="100" cy="40" r="4" fill="#FFB868"/>`);
  }
  // muzzle
  if (b.mask) {
    P.push(`<ellipse cx="100" cy="104" rx="26" ry="19" fill="${b.dark}"/>`);
    P.push(`<path d="M86 66 Q100 60 114 66 M88 72 Q100 67 112 72" stroke="${b.dark}" stroke-width="2" fill="none" opacity=".45" stroke-linecap="round"/>`);
  } else if (b.muzzle === "fluffy") {
    P.push(`<ellipse cx="100" cy="108" rx="28" ry="21" fill="${b.fur2}"/><path d="M80 116 Q100 140 120 116" fill="${b.fur2}"/>`);
  } else {
    P.push(`<ellipse cx="100" cy="${flat ? 103 : 107}" rx="${flat ? 23 : 22}" ry="${flat ? 15 : 17}" fill="${b.fur2}"/>`);
  }
  P.push(...front);
  const ex = b.mask ? 19 : 18, er = b.mask ? 7 : (b.small ? 6.4 : 5.6);
  for (const s of [-1, 1]) {
    const cx = 100 + s * ex;
    if (b.husky) P.push(`<circle cx="${cx}" cy="84" r="${er}" fill="#58B4FF"/><circle cx="${cx}" cy="84" r="2.7" fill="#1B1420"/>`);
    else P.push(`<circle cx="${cx}" cy="84" r="${er}" fill="#241820"/>`);
    P.push(`<circle cx="${cx + 1.8}" cy="82" r="${er * .33}" fill="#fff"/>`);
    P.push(`<ellipse cx="${100 + s * 30}" cy="100" rx="6.5" ry="4" fill="#FF8FB8" opacity=".35"/>`);
  }
  P.push(`<ellipse cx="100" cy="${noseY}" rx="8.5" ry="6" fill="#241820"/><ellipse cx="97.5" cy="${noseY - 2}" rx="2.6" ry="1.5" fill="#fff" opacity=".5"/>`);
  const my = noseY + 8;
  P.push(`<path d="M100 ${my - 3} Q100 ${my + 3} 94 ${my + 2} M100 ${my - 3} Q100 ${my + 3} 106 ${my + 2}" stroke="#241820" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  P.push(`<path d="M96 ${my + 2.5} Q100 ${my + 15} 104 ${my + 2.5} Z" fill="#FF7FA8"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 220">${P.join("")}</svg>`;
}
export const svgURL = s => "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);

/* ---------------- wings ---------------- */
// Each wing is drawn pointing right from its root at (0,0), in a ~170 x 220 unit box.
function fairyPath() {
  const p = new Path2D();
  p.moveTo(0, 0); p.bezierCurveTo(22, -72, 118, -104, 152, -62); p.bezierCurveTo(170, -36, 116, -8, 0, 0);
  p.moveTo(0, 0); p.bezierCurveTo(62, 6, 124, 30, 110, 76); p.bezierCurveTo(96, 110, 30, 74, 0, 0);
  return p;
}
function butterflyPath() {
  const p = new Path2D();
  p.moveTo(0, 0); p.bezierCurveTo(4, -96, 132, -124, 160, -74);
  p.bezierCurveTo(166, -62, 158, -56, 162, -46); p.bezierCurveTo(160, -30, 120, -10, 0, 0);
  p.moveTo(0, 0); p.bezierCurveTo(74, 0, 146, 34, 128, 84);
  p.bezierCurveTo(124, 98, 112, 96, 108, 106); p.bezierCurveTo(84, 124, 18, 74, 0, 0);
  return p;
}
function angelPath() {
  const p = new Path2D();
  const feathers = [[-78, 70, 13], [-64, 104, 15], [-50, 132, 16], [-36, 152, 17], [-22, 162, 17], [-8, 160, 16], [6, 146, 15], [20, 122, 14], [34, 92, 12]];
  for (const [deg, len, w] of feathers) {
    const a = deg * Math.PI / 180, cx = Math.cos(a) * len / 2, cy = Math.sin(a) * len / 2;
    p.moveTo(cx + Math.cos(a) * len / 2, cy + Math.sin(a) * len / 2);
    p.ellipse(cx, cy, len / 2, w, a, 0, Math.PI * 2);
  }
  // shoulder coverts
  p.moveTo(70, -24); p.ellipse(34, -24, 38, 26, -0.35, 0, Math.PI * 2);
  return p;
}
function dragonPath() {
  const p = new Path2D();
  // leading edge (arm bone) out to the tip, then a scalloped membrane between finger tips
  p.moveTo(0, 0); p.lineTo(16, -26); p.quadraticCurveTo(76, -100, 152, -96);
  p.quadraticCurveTo(128, -60, 168, -34);
  p.quadraticCurveTo(126, -12, 146, 26);
  p.quadraticCurveTo(108, 22, 100, 68);
  p.quadraticCurveTo(56, 40, 0, 0);
  return p;
}
function veins(style) {
  const p = new Path2D();
  if (style === "dragon") {
    for (const [x, y] of [[152, -96], [168, -34], [146, 26], [100, 68]]) { p.moveTo(22, -28); p.lineTo(x, y); }
    return p;
  }
  if (style === "angel") {
    for (const deg of [-64, -36, -8, 20]) { const a = deg * Math.PI / 180; p.moveTo(6 * Math.cos(a), 6 * Math.sin(a)); p.lineTo(120 * Math.cos(a), 120 * Math.sin(a)); }
    return p;
  }
  p.moveTo(4, -2); p.quadraticCurveTo(70, -50, 140, -62);
  p.moveTo(4, -2); p.quadraticCurveTo(80, -30, 130, -34);
  p.moveTo(4, 2); p.quadraticCurveTo(60, 30, 100, 70);
  p.moveTo(4, 2); p.quadraticCurveTo(70, 14, 110, 34);
  return p;
}
const PATHS = {};
const getPath = s => PATHS[s] || (PATHS[s] = { body: s === "butterfly" ? butterflyPath() : s === "angel" ? angelPath() : s === "dragon" ? dragonPath() : fairyPath(), veins: veins(s) });
const SPOTS = {
  fairy: [[112, -60, 7], [92, -46, 4.5], [86, 48, 6], [66, 30, 3.5]],
  butterfly: [[146, -70, 5], [150, -50, 4], [118, 82, 5], [106, 96, 4], [96, -60, 8], [80, 44, 7]],
  angel: [],
  dragon: []
};

// Pre-render one glowing wing to an offscreen sprite (cheap to draw every frame).
const spriteCache = new Map();
export function wingSprite(style, color, pxPerUnit) {
  const ppu = Math.max(0.25, Math.round(pxPerUnit * 4) / 4);
  const key = `${style}|${color.id}|${ppu}`;
  if (spriteCache.has(key)) return spriteCache.get(key);
  const pad = 46, ux0 = -20 - pad, uy0 = -130 - pad, uw = 210 + pad * 2, uh = 260 + pad * 2;
  const c = document.createElement("canvas");
  c.width = Math.ceil(uw * ppu); c.height = Math.ceil(uh * ppu);
  const x = c.getContext("2d");
  x.scale(ppu, ppu); x.translate(-ux0, -uy0);
  const { body, veins: vp } = getPath(style);
  const g = x.createRadialGradient(10, 0, 4, 40, 0, 175);
  g.addColorStop(0, color.core); g.addColorStop(0.35, color.edge); g.addColorStop(0.8, color.main); g.addColorStop(1, color.main + "00");
  x.shadowColor = color.main; x.shadowBlur = 34 * ppu;
  x.fillStyle = g; x.fill(body);
  x.shadowBlur = 12 * ppu; x.lineWidth = style === "angel" ? 2 : style === "dragon" ? 2.6 : 3.2; x.strokeStyle = color.edge; x.stroke(body);
  x.shadowBlur = 0; x.globalAlpha = 0.55; x.lineWidth = 1.6; x.strokeStyle = color.core; x.stroke(vp);
  x.fillStyle = color.core;
  for (const [sx, sy, r] of SPOTS[style]) { x.beginPath(); x.arc(sx, sy, r, 0, 7); x.fill(); }
  const sprite = { canvas: c, ox: ux0, oy: uy0, uw, uh };
  if (spriteCache.size > 40) spriteCache.delete(spriteCache.keys().next().value);
  spriteCache.set(key, sprite);
  return sprite;
}

/* glow dot sprite: a soft round light, far cheaper than shadowBlur per frame */
const dotCache = new Map();
export function glowDot(col) {
  if (dotCache.has(col)) return dotCache.get(col);
  const c = document.createElement("canvas"); c.width = c.height = 32;
  const x = c.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, "#fff"); g.addColorStop(.18, col); g.addColorStop(.45, col + "88"); g.addColorStop(1, col + "00");
  x.fillStyle = g; x.fillRect(0, 0, 32, 32); dotCache.set(col, c); return c;
}

/* ---------------- scenes ---------------- */
export const SCENES = [
  { id: "starry",    name: "Starry sky",   thumb: "linear-gradient(#0D0A22,#3A2370)", tint: "rgba(12,8,40,.55)" },
  { id: "park",      name: "Night park",   thumb: "linear-gradient(#081B2A,#14402F)", tint: "rgba(6,22,26,.55)" },
  { id: "city",      name: "City street",  thumb: "linear-gradient(#120F2E,#3B2F5E)", tint: "rgba(16,10,40,.55)" },
  { id: "halloween", name: "Halloween",    thumb: "linear-gradient(#1A0B2E,#7A3410)", tint: "rgba(34,10,30,.55)" },
  { id: "christmas", name: "Christmas",    thumb: "linear-gradient(#0B1530,#1D3B5A)", tint: "rgba(8,16,44,.5)" }
];

function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
export const HORIZON = 0.63;

// Static layer of a scene, drawn once per size into an offscreen canvas.
const sceneCache = new Map();
export function sceneLayer(id, W, H, dpr) {
  const key = `${id}|${Math.round(W)}|${Math.round(H)}|${dpr}`;
  if (sceneCache.has(key)) return sceneCache.get(key);
  const c = document.createElement("canvas");
  c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
  const x = c.getContext("2d"); x.scale(dpr, dpr);
  const r = rng(11), hz = H * HORIZON;
  const grad = (stops, y0 = 0, y1 = H) => { const g = x.createLinearGradient(0, y0, 0, y1); stops.forEach(([o, col]) => g.addColorStop(o, col)); return g; };
  const glow = (cx, cy, rad, col) => { const g = x.createRadialGradient(cx, cy, 0, cx, cy, rad); g.addColorStop(0, col); g.addColorStop(1, col.replace(/[\d.]+\)$/, "0)")); x.fillStyle = g; x.fillRect(cx - rad, cy - rad, rad * 2, rad * 2); };

  if (id === "starry") {
    x.fillStyle = grad([[0, "#0B0920"], [1, "#2A1A52"]], 0, hz); x.fillRect(0, 0, W, hz);
    x.fillStyle = grad([[0, "#1C1436"], [1, "#0E0A1F"]], hz, H); x.fillRect(0, hz, W, H - hz);
    glow(W * .8, H * .14, W * .2, "rgba(255,236,250,.75)");
    x.fillStyle = "#FFF6FC"; x.beginPath(); x.arc(W * .8, H * .14, W * .045, 0, 7); x.fill();
    x.fillStyle = "rgba(255,255,255,.5)"; for (let i = 0; i < 90; i++) { x.beginPath(); x.arc(r() * W, hz + r() * (H - hz), r() * 1.4 + .3, 0, 7); x.fill(); }
  } else if (id === "park") {
    x.fillStyle = grad([[0, "#06121F"], [1, "#123047"]], 0, hz); x.fillRect(0, 0, W, hz);
    x.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc(r() * W, r() * hz * .7, r() + .3, 0, 7); x.fill(); }
    x.fillStyle = "#081A1C"; x.beginPath(); x.moveTo(0, hz);
    for (let i = 0; i <= 14; i++) { const tx = i / 14 * W; x.quadraticCurveTo(tx - W / 28, hz - H * (.08 + r() * .1), tx, hz - H * .03); }
    x.lineTo(W, hz); x.closePath(); x.fill();
    x.fillStyle = grad([[0, "#0E2A22"], [1, "#07160F"]], hz, H); x.fillRect(0, hz, W, H - hz);
    x.fillStyle = "rgba(120,110,90,.18)"; x.beginPath(); x.moveTo(W * .44, hz); x.lineTo(W * .56, hz); x.lineTo(W * .95, H); x.lineTo(W * .05, H); x.closePath(); x.fill();
    const lx = W * .86; x.fillStyle = "#0A0F14"; x.fillRect(lx - 2, H * .3, 4, hz - H * .3 + H * .06);
    glow(lx, H * .3, W * .22, "rgba(255,214,140,.42)");
    x.fillStyle = "#FFE7B0"; x.beginPath(); x.arc(lx, H * .3, 5, 0, 7); x.fill();
  } else if (id === "city") {
    x.fillStyle = grad([[0, "#0F0B26"], [1, "#3A2A5E"]], 0, hz); x.fillRect(0, 0, W, hz);
    let bx = -10;
    while (bx < W) {
      const bw = W * (.08 + r() * .1), bh = H * (.18 + r() * .3);
      x.fillStyle = r() > .5 ? "#140F2C" : "#1A1436"; x.fillRect(bx, hz - bh, bw, bh);
      for (let wy = hz - bh + 8; wy < hz - 8; wy += 11) for (let wx = bx + 5; wx < bx + bw - 6; wx += 9)
        if (r() > .62) { x.fillStyle = r() > .3 ? "rgba(255,210,120,.75)" : "rgba(150,210,255,.7)"; x.fillRect(wx, wy, 4, 5); }
      bx += bw + 2;
    }
    x.fillStyle = grad([[0, "#1A1630"], [1, "#0B0A16"]], hz, H); x.fillRect(0, hz, W, H - hz);
    for (let i = 0; i < 26; i++) { x.fillStyle = r() > .5 ? "rgba(255,200,120,.07)" : "rgba(140,200,255,.06)"; const sx = r() * W; x.fillRect(sx, hz, 3 + r() * 5, (H - hz) * (.3 + r() * .6)); }
    for (const lx of [W * .08, W * .92]) { x.fillStyle = "#07060E"; x.fillRect(lx - 2, H * .36, 4, hz - H * .36 + H * .1); glow(lx, H * .36, W * .16, "rgba(255,220,160,.4)"); }
    x.strokeStyle = "rgba(255,255,255,.08)"; x.setLineDash([18, 16]); x.lineWidth = 3; x.beginPath(); x.moveTo(W / 2, hz + 4); x.lineTo(W / 2, H); x.stroke(); x.setLineDash([]);
  } else if (id === "halloween") {
    x.fillStyle = grad([[0, "#12061F"], [.75, "#3A1430"], [1, "#6B2A14"]], 0, hz); x.fillRect(0, 0, W, hz);
    glow(W * .7, H * .2, W * .3, "rgba(255,150,60,.45)");
    x.fillStyle = "#FFB15C"; x.beginPath(); x.arc(W * .7, H * .2, W * .1, 0, 7); x.fill();
    x.fillStyle = "rgba(200,100,40,.35)"; x.beginPath(); x.arc(W * .67, H * .18, W * .02, 0, 7); x.arc(W * .74, H * .23, W * .014, 0, 7); x.fill();
    x.fillStyle = grad([[0, "#1E0F22"], [1, "#0C0610"]], hz, H); x.fillRect(0, hz, W, H - hz);
    x.strokeStyle = "#0A0410"; x.lineCap = "round";
    const branch = (bx, by, len, ang, w) => { if (w < .8) return; const ex = bx + Math.cos(ang) * len, ey = by + Math.sin(ang) * len; x.lineWidth = w; x.beginPath(); x.moveTo(bx, by); x.lineTo(ex, ey); x.stroke(); branch(ex, ey, len * .72, ang - .45, w * .66); branch(ex, ey, len * .7, ang + .38, w * .66); };
    branch(W * .12, hz + H * .02, H * .16, -Math.PI / 2 - .08, 9);
    const pumpkin = (px, py, s) => {
      glow(px, py, s * 2.4, "rgba(255,140,40,.35)");
      x.fillStyle = "#E06A1A"; for (const dx of [-.55, 0, .55]) { x.beginPath(); x.ellipse(px + dx * s, py, s * .6, s * .75, 0, 0, 7); x.fill(); }
      x.fillStyle = "#3D5A1E"; x.fillRect(px - s * .08, py - s * .95, s * .16, s * .3);
      x.fillStyle = "#FFD36B"; x.beginPath(); x.moveTo(px - s * .5, py - s * .1); x.lineTo(px - s * .25, py - s * .35); x.lineTo(px - s * .1, py - s * .1); x.moveTo(px + s * .5, py - s * .1); x.lineTo(px + s * .25, py - s * .35); x.lineTo(px + s * .1, py - s * .1); x.fill();
      x.beginPath(); x.moveTo(px - s * .45, py + s * .2); x.quadraticCurveTo(px, py + s * .55, px + s * .45, py + s * .2); x.quadraticCurveTo(px, py + s * .35, px - s * .45, py + s * .2); x.fill();
    };
    pumpkin(W * .1, H * .9, W * .05); pumpkin(W * .9, H * .86, W * .04);
    x.fillStyle = "rgba(170,120,200,.12)"; x.fillRect(0, hz - H * .02, W, H * .05);
  } else if (id === "christmas") {
    x.fillStyle = grad([[0, "#081028"], [1, "#1A3050"]], 0, hz); x.fillRect(0, 0, W, hz);
    x.fillStyle = "rgba(255,255,255,.7)"; for (let i = 0; i < 50; i++) { x.beginPath(); x.arc(r() * W, r() * hz * .8, r() + .3, 0, 7); x.fill(); }
    const tree = (tx, ty, h) => { x.fillStyle = "#06231A"; for (let k = 0; k < 3; k++) { const y = ty - h * (.32 * k), w = h * (.42 - k * .1); x.beginPath(); x.moveTo(tx, y - h * .45); x.lineTo(tx - w, y); x.lineTo(tx + w, y); x.closePath(); x.fill(); } x.fillStyle = "rgba(230,240,255,.55)"; for (let k = 0; k < 3; k++) { const y = ty - h * (.32 * k), w = h * (.42 - k * .1); x.fillRect(tx - w * .9, y - 2, w * 1.8, 3); } };
    tree(W * .12, hz + H * .02, H * .3); tree(W * .3, hz, H * .2); tree(W * .78, hz, H * .22); tree(W * .93, hz + H * .02, H * .32);
    x.fillStyle = grad([[0, "#2A3A5E"], [1, "#151F3A"]], hz, H); x.fillRect(0, hz, W, H - hz);
    x.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 80; i++) { x.beginPath(); x.arc(r() * W, hz + r() * (H - hz), r() * 1.5 + .4, 0, 7); x.fill(); }
  }
  if (sceneCache.size > 12) sceneCache.delete(sceneCache.keys().next().value);
  sceneCache.set(key, c);
  return c;
}

// Animated bits drawn every frame (stars, snow, bats, fireflies, lights).
const fx = (() => {
  const r = rng(29);
  return {
    stars: Array.from({ length: 50 }, () => ({ x: r(), y: r() * .55, rr: r() * 1.3 + .3, p: r() * 6.28 })),
    snow: Array.from({ length: 70 }, () => ({ x: r(), y: r(), s: .03 + r() * .05, rr: r() * 1.8 + .6, w: r() * 6.28 })),
    flies: Array.from({ length: 14 }, () => ({ x: r(), y: .5 + r() * .45, p: r() * 6.28, s: .3 + r() * .5 })),
    bats: Array.from({ length: 4 }, () => ({ y: .08 + r() * .3, s: .03 + r() * .03, p: r(), k: .6 + r() * .6 })),
    bulbs: Array.from({ length: 22 }, (_, i) => ({ x: (i + .5) / 22, p: r() * 6.28, c: ["#FF4D6D", "#FFC94D", "#4DFFB8", "#5CC8FF", "#FF8BD6"][i % 5] }))
  };
})();

export function sceneFX(ctx, id, W, H, t, overPhoto = false) {
  const tw = (p, sp = 1) => .45 + .55 * Math.abs(Math.sin(t * sp + p));
  if (id === "starry") {
    ctx.fillStyle = "#fff";
    for (const s of fx.stars) { ctx.globalAlpha = tw(s.p, .9); ctx.beginPath(); ctx.arc(s.x * W, s.y * H, s.rr, 0, 7); ctx.fill(); }
  } else if (id === "park") {
    const d = glowDot("#D9FF6B"), sz = 12;
    for (const f of fx.flies) { ctx.globalAlpha = tw(f.p, 1.6) * .9; ctx.drawImage(d, (f.x + .03 * Math.sin(t * f.s + f.p)) * W - sz / 2, (f.y + .02 * Math.cos(t * f.s * 1.3 + f.p)) * H - sz / 2, sz, sz); }
  } else if (id === "halloween") {
    ctx.fillStyle = "#07020C";
    for (const b of fx.bats) {
      const bx = ((b.p + t * b.s) % 1.2 - .1) * W, by = b.y * H + Math.sin(t * 2 + b.p * 9) * 8, s = W * .028 * b.k, f = Math.sin(t * 14 * b.k + b.p * 9);
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx - s * .6, by - s * (.2 + f * .5), bx - s * 1.2, by - s * f * .2);
      ctx.quadraticCurveTo(bx - s * .6, by + s * .1, bx, by + s * .2);
      ctx.quadraticCurveTo(bx + s * .6, by + s * .1, bx + s * 1.2, by - s * f * .2);
      ctx.quadraticCurveTo(bx + s * .6, by - s * (.2 + f * .5), bx, by); ctx.fill();
    }
  } else if (id === "christmas") {
    // string lights along the top
    ctx.globalAlpha = 1; ctx.strokeStyle = "rgba(20,30,20,.9)"; ctx.lineWidth = 1.5;
    ctx.beginPath(); for (let i = 0; i <= 22; i++) { const px = i / 22 * W, py = H * .05 + Math.sin(i / 22 * Math.PI * 3) * H * .015 + H * .012; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    for (const b of fx.bulbs) { const px = b.x * W, py = H * .05 + Math.sin(b.x * Math.PI * 3) * H * .015 + H * .02; ctx.globalAlpha = tw(b.p, 1.4); ctx.drawImage(glowDot(b.c), px - 9, py - 9, 18, 18); }
    ctx.fillStyle = "#fff";
    for (const s of fx.snow) { const sy = ((s.y + t * s.s) % 1) * H, sx = (s.x + .012 * Math.sin(t + s.w)) * W; ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(sx, sy, s.rr, 0, 7); ctx.fill(); }
  } else if (id === "city" && overPhoto) {
    ctx.fillStyle = "rgba(255,210,140,.5)";
    for (const s of fx.stars.slice(0, 18)) { ctx.globalAlpha = tw(s.p, .6) * .5; ctx.beginPath(); ctx.arc(s.x * W, s.y * H * .5, 3 + s.rr * 3, 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
}
