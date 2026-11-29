// Wingpup server: serves the app and saves waitlist sign-ups. No dependencies.
// Embarko sets PORT and DATA_DIR. Optional ADMIN_KEY env var enables the CSV export.
"use strict";
const http = require("http");
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");
const crypto = require("crypto");

const PORT = Number(process.env.PORT) || 8080;
const ROOT = __dirname;
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT, ".data");
const WAITLIST = path.join(DATA_DIR, "waitlist.jsonl");
const MESSAGES = path.join(DATA_DIR, "messages.jsonl");
const ADMIN_KEY = process.env.ADMIN_KEY || "";
fs.mkdirSync(DATA_DIR, { recursive: true });

const PUBLIC = new Set(["index.html", "manifest.webmanifest", "sw.js"]);
const PUBLIC_DIRS = new Set(["css", "js", "data", "icons", "media"]);
const TYPES = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".webmanifest": "application/manifest+json", ".svg": "image/svg+xml",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".mp4": "video/mp4", ".webm": "video/webm", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8"
};
const COMPRESSIBLE = /^(text\/|application\/(json|manifest)|image\/svg)/;

function send(res, status, body, headers = {}) {
  res.writeHead(status, { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", ...headers });
  res.end(body);
}
const json = (res, status, obj) => send(res, status, JSON.stringify(obj), { "Content-Type": TYPES[".json"], "Cache-Control": "no-store" });

function serveStatic(req, res, urlPath) {
  let rel;
  try { rel = path.posix.normalize(decodeURIComponent(urlPath)).replace(/^\/+/, ""); } catch { return send(res, 400, "Bad request"); }
  if (!rel || rel.includes("\0") || rel.split("/").includes("..")) rel = "index.html";
  const top = rel.split("/")[0];
  if (!(PUBLIC.has(rel) || (PUBLIC_DIRS.has(top) && rel.includes("/")))) rel = "index.html";
  const file = path.join(ROOT, rel);
  const back = path.relative(ROOT, file).split(path.sep);
  if (back[0] === ".." || !(PUBLIC.has(back.join("/")) || PUBLIC_DIRS.has(back[0]))) return send(res, 400, "Bad request");
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) return serveStatic(req, res, "/index.html");
    const ext = path.extname(file).toLowerCase(), type = TYPES[ext] || "application/octet-stream";
    const etag = `"${st.size.toString(16)}-${st.mtimeMs.toString(16)}"`;
    const fresh = rel === "index.html" || rel === "sw.js" || [".json", ".webmanifest", ".js", ".css"].includes(ext);
    const headers = { "Content-Type": type, ETag: etag, "Cache-Control": fresh ? "no-cache" : "public, max-age=3600, stale-while-revalidate=86400", Vary: "Accept-Encoding" };
    if (rel === "sw.js") headers["Service-Worker-Allowed"] = "/";
    if (req.headers["if-none-match"] === etag) return send(res, 304, "", headers);
    const accepts = String(req.headers["accept-encoding"] || "");
    let stream = fs.createReadStream(file);
    if (COMPRESSIBLE.test(type) && st.size > 1024) {
      if (/\bbr\b/.test(accepts)) { headers["Content-Encoding"] = "br"; stream = stream.pipe(zlib.createBrotliCompress({ params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } })); }
      else if (/\bgzip\b/.test(accepts)) { headers["Content-Encoding"] = "gzip"; stream = stream.pipe(zlib.createGzip({ level: 6 })); }
    } else headers["Content-Length"] = st.size;
    res.writeHead(200, { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", ...headers });
    if (req.method === "HEAD") return res.end();
    stream.pipe(res);
  });
}

// Simple per-IP rate limit for form posts
const hits = new Map();
function limited(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter(t => now - t < 60000);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 8;
}
function readBody(req, max = 4096) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on("data", c => { size += c.length; if (size > max) { reject(new Error("too_big")); req.destroy(); } else chunks.push(c); });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}
const clean = (s, n) => String(s || "").replace(/[\u0000-\u001f\u007f]/g, "").trim().slice(0, n);
function readWaitlist(file = WAITLIST) {
  try { return fs.readFileSync(file, "utf8").split("\n").filter(Boolean).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean); }
  catch { return []; }
}

async function handleWaitlist(req, res) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  if (limited(ip)) return json(res, 429, { ok: false, error: "Too many tries. Please wait a minute." });
  let data;
  try { data = JSON.parse(await readBody(req)); } catch { return json(res, 400, { ok: false, error: "Bad request" }); }
  if (data.website) return json(res, 200, { ok: true }); // honeypot: bots fill hidden fields
  const name = clean(data.name, 60), email = clean(data.email, 120).toLowerCase(), product = clean(data.product, 80), productLabel = clean(data.productLabel, 120);
  const phone = clean(data.phone, 16).replace(/[^\d+]/g, "");
  if (phone && !/^\+91[6-9]\d{9}$/.test(phone)) return json(res, 400, { ok: false, error: "Enter a 10-digit Indian mobile number, or leave it empty." });
  if (!name) return json(res, 400, { ok: false, error: "Please add your name." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(res, 400, { ok: false, error: "That email doesn't look right." });
  if (!/^[a-z0-9:_-]{1,80}$/i.test(product)) return json(res, 400, { ok: false, error: "Please pick a product." });
  if (readWaitlist().some(e => e.email === email && e.product === product)) return json(res, 200, { ok: true, already: true });
  const entry = { id: crypto.randomUUID(), name, email, phone, product, productLabel, createdAt: new Date().toISOString() };
  fs.appendFileSync(WAITLIST, JSON.stringify(entry) + "\n");
  return json(res, 201, { ok: true });
}

async function handleContact(req, res) {
  const ip = String(req.headers["x-forwarded-for"] || req.socket.remoteAddress || "").split(",")[0].trim();
  if (limited(ip)) return json(res, 429, { ok: false, error: "Too many tries. Please wait a minute." });
  let data;
  try { data = JSON.parse(await readBody(req, 8192)); } catch { return json(res, 400, { ok: false, error: "Bad request" }); }
  if (data.website) return json(res, 200, { ok: true });
  const name = clean(data.name, 60), email = clean(data.email, 120).toLowerCase(), message = String(data.message || "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, 1500);
  if (!name) return json(res, 400, { ok: false, error: "Please add your name." });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json(res, 400, { ok: false, error: "That email doesn't look right." });
  if (message.length < 5) return json(res, 400, { ok: false, error: "Please write a short message." });
  fs.appendFileSync(MESSAGES, JSON.stringify({ id: crypto.randomUUID(), name, email, message, createdAt: new Date().toISOString() }) + "\n");
  return json(res, 201, { ok: true });
}

function handleExport(req, res, url, kind) {
  const key = (String(req.headers.authorization || "").replace(/^Bearer\s+/i, "")) || url.searchParams.get("key") || "";
  const ok = ADMIN_KEY && key.length === ADMIN_KEY.length && crypto.timingSafeEqual(Buffer.from(key), Buffer.from(ADMIN_KEY));
  if (!ok) return send(res, 404, "Not found");
  const q = v => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const cols = kind === "messages" ? ["createdAt", "name", "email", "message"] : ["createdAt", "name", "email", "phone", "product", "productLabel"];
  const rows = [cols.join(",")].concat(readWaitlist(kind === "messages" ? MESSAGES : WAITLIST).map(e => cols.map(c => q(e[c])).join(",")));
  send(res, 200, rows.join("\n"), { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="wingpup-${kind}.csv"`, "Cache-Control": "no-store" });
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname === "/api/waitlist" && req.method === "POST") return await handleWaitlist(req, res);
    if (url.pathname === "/api/contact" && req.method === "POST") return await handleContact(req, res);
    if (url.pathname === "/api/waitlist.csv" && req.method === "GET") return handleExport(req, res, url, "waitlist");
    if (url.pathname === "/api/messages.csv" && req.method === "GET") return handleExport(req, res, url, "messages");
    if (url.pathname === "/api/health") return json(res, 200, { ok: true });
    if (url.pathname.startsWith("/api/")) return json(res, 404, { ok: false, error: "Not found" });
    if (req.method !== "GET" && req.method !== "HEAD") return send(res, 405, "Method not allowed");
    serveStatic(req, res, url.pathname);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { ok: false, error: "Something went wrong" });
  }
}).listen(PORT, "0.0.0.0", () => console.log(`Wingpup listening on ${PORT}`));
