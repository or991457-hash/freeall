#!/usr/bin/env node
/**
 * freeall server
 * Zero-dependency Node.js server for the public site, admin panel and catalog API.
 */

const http = require("node:http");
const fs = require("node:fs");
const fsp = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const ROOT = __dirname;
const SEED_CATALOG_FILE = path.join(ROOT, "data", "catalog.json");
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(ROOT, "data");
const CATALOG_FILE = path.join(DATA_DIR, "catalog.json");
const PORT = Number(process.env.PORT || 8000);
const HOST = process.env.HOST || "127.0.0.1";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "freeall-admin";
const TRUST_PROXY = /^(1|true|yes)$/i.test(String(process.env.TRUST_PROXY || ""));
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const COOKIE_NAME = "freeall_admin";
const MAX_APP_COUNT = 500;
const MAX_BODY_BYTES = 2 * 1024 * 1024;

const sessions = new Map();
const loginAttempts = new Map();
let writeQueue = Promise.resolve();

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json"
};

const DEFAULT_AD = {
  enabled: true,
  duration: 5,
  label: "Sponsored",
  headline: "Your next favorite app is one short break away.",
  body: "This ad keeps freeall free for everyone. No sign-up, no tricks — just good apps.",
  ctaText: "Explore F-Droid",
  ctaUrl: "https://f-droid.org/",
  imageUrl: "",
  accent: "#d7ff64"
};

/* Helpers ------------------------------------------------------- */

function sendJson(res, status, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(body);
}

function sendError(res, status, message, extraHeaders = {}) {
  sendJson(res, status, { ok: false, error: message }, extraHeaders);
}

function setSecurityHeaders(res) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
}

function getClientIp(req) {
  if (TRUST_PROXY) {
    const forwarded = req.headers["x-forwarded-for"];
    if (typeof forwarded === "string" && forwarded.length) {
      return forwarded.split(",")[0].trim();
    }
  }
  return req.socket.remoteAddress || "unknown";
}

function hashPassword(value) {
  return crypto.createHash("sha256").update(String(value)).digest();
}

function passwordMatches(input) {
  const expected = hashPassword(ADMIN_PASSWORD);
  const actual = hashPassword(input);
  return crypto.timingSafeEqual(expected, actual);
}

function parseCookies(req) {
  const header = req.headers.cookie || "";
  const cookies = {};
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key) cookies[key] = decodeURIComponent(value);
  }
  return cookies;
}

function sessionFromRequest(req) {
  const token = parseCookies(req)[COOKIE_NAME];
  if (!token) return null;
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  return { token, ...session };
}

function requireAdmin(req, res) {
  const session = sessionFromRequest(req);
  if (!session) {
    sendError(res, 401, "Admin login required.");
    return null;
  }
  return session;
}

function sessionCookie(token, req) {
  const secure = req.headers["x-forwarded-proto"] === "https" || req.socket.encrypted;
  return [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    secure ? "Secure" : null
  ].filter(Boolean).join("; ");
}

function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`;
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsed = new URL(origin);
    return parsed.host === req.headers.host;
  } catch {
    return false;
  }
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const parts = [];
    req.on("data", (chunk) => {
      total += chunk.length;
      if (total > MAX_BODY_BYTES) {
        reject(new Error("Request body too large."));
        req.destroy();
        return;
      }
      parts.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(parts).toString("utf8")));
    req.on("error", reject);
  });
}

async function readJsonBody(req) {
  const raw = await readBody(req);
  if (!raw.trim()) throw new Error("Request body is empty.");
  return JSON.parse(raw);
}

function cleanString(value, maxLength = 500) {
  return String(value ?? "").trim().slice(0, maxLength);
}

function cleanUrl(value) {
  const raw = cleanString(value, 2000);
  if (!raw) return "";
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}

function cleanColor(value, fallback) {
  const raw = cleanString(value, 20);
  return /^#[0-9a-f]{3,8}$/i.test(raw) ? raw : fallback;
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function cleanStringArray(value, maxItems = 12, maxLength = 80) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => cleanString(item, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function validateCatalog(input) {
  if (!input || typeof input !== "object" || !Array.isArray(input.apps)) {
    throw new Error("Catalog must include an apps array.");
  }
  if (input.apps.length > MAX_APP_COUNT) {
    throw new Error(`Too many apps (maximum ${MAX_APP_COUNT}).`);
  }

  const seenIds = new Set();
  const apps = input.apps.map((raw, index) => {
    if (!raw || typeof raw !== "object") throw new Error(`App at position ${index + 1} is invalid.`);

    let id = cleanString(raw.id, 80).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
    if (!id) id = `app-${index + 1}`;
    while (seenIds.has(id)) id = `${id}-${index + 1}`;
    seenIds.add(id);

    const name = cleanString(raw.name, 100);
    const url = cleanUrl(raw.url);
    if (!name) throw new Error(`App at position ${index + 1} needs a name.`);
    if (!url) throw new Error(`"${name}" needs a valid http(s) download URL.`);

    const category = cleanString(raw.category, 50) || "Tools";
    const categoryKey = cleanString(raw.categoryKey, 50).toLowerCase().replace(/[^a-z0-9-]+/g, "-") || category.toLowerCase().replace(/[^a-z0-9]+/g, "-");

    return {
      id,
      name,
      developer: cleanString(raw.developer, 100) || "Independent developer",
      category,
      categoryKey,
      tagline: cleanString(raw.tagline, 220),
      description: cleanString(raw.description, 3000),
      rating: clampNumber(raw.rating, 0, 5, 4.5),
      downloads: cleanString(raw.downloads, 30) || "—",
      size: cleanString(raw.size, 30) || "—",
      version: cleanString(raw.version, 30) || "1.0",
      license: cleanString(raw.license, 50) || "Open source",
      updated: cleanString(raw.updated, 40) || "Recently",
      color1: cleanColor(raw.color1, "#1e88e5"),
      color2: cleanColor(raw.color2, "#5bb8ff"),
      icon: cleanString(raw.icon, 40) || "package",
      featured: Boolean(raw.featured),
      added: Math.round(clampNumber(raw.added, 0, 99999999, 0)),
      features: cleanStringArray(raw.features, 10, 160),
      tags: cleanStringArray(raw.tags, 10, 40),
      url
    };
  });

  const rawAd = input.settings && input.settings.ad && typeof input.settings.ad === "object"
    ? input.settings.ad
    : {};

  const ctaUrl = cleanUrl(rawAd.ctaUrl);
  const imageUrl = cleanUrl(rawAd.imageUrl);
  const ad = {
    enabled: rawAd.enabled !== false,
    duration: Math.round(clampNumber(rawAd.duration, 1, 30, DEFAULT_AD.duration)),
    label: cleanString(rawAd.label, 40) || DEFAULT_AD.label,
    headline: cleanString(rawAd.headline, 160) || DEFAULT_AD.headline,
    body: cleanString(rawAd.body, 500) || DEFAULT_AD.body,
    ctaText: cleanString(rawAd.ctaText, 60) || DEFAULT_AD.ctaText,
    ctaUrl: ctaUrl || DEFAULT_AD.ctaUrl,
    imageUrl,
    accent: cleanColor(rawAd.accent, DEFAULT_AD.accent)
  };

  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    settings: {
      siteName: cleanString(input.settings && input.settings.siteName, 60) || "freeall",
      ad
    },
    apps
  };
}

async function readCatalog() {
  const raw = await fsp.readFile(CATALOG_FILE, "utf8");
  const parsed = JSON.parse(raw);
  return validateCatalog(parsed);
}

async function ensureCatalogFile() {
  await fsp.mkdir(DATA_DIR, { recursive: true });
  try {
    await fsp.access(CATALOG_FILE);
    return;
  } catch {
    // First boot on a fresh volume: seed from the bundled catalogue.
  }
  if (CATALOG_FILE === SEED_CATALOG_FILE) return;
  try {
    await fsp.copyFile(SEED_CATALOG_FILE, CATALOG_FILE);
    console.log(`Seeded catalogue at ${CATALOG_FILE}`);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

function saveCatalog(catalog) {
  writeQueue = writeQueue.then(async () => {
    await fsp.mkdir(DATA_DIR, { recursive: true });
    const tempFile = `${CATALOG_FILE}.${process.pid}.tmp`;
    await fsp.writeFile(tempFile, `${JSON.stringify(catalog, null, 2)}\n`, "utf8");
    await fsp.rename(tempFile, CATALOG_FILE);
  });
  return writeQueue;
}

function pathIsBlocked(pathname) {
  if (pathname.startsWith("/data")) return true;
  if (pathname === "/server.js" || pathname === "/package.json" || pathname === "/.env") return true;
  if (pathname.split("/").some((segment) => segment.startsWith("."))) return true;
  return false;
}

async function serveStatic(req, res, pathname) {
  let filePath = pathname === "/" ? "/index.html" : pathname;
  if (filePath === "/admin" || filePath === "/admin/") filePath = "/admin.html";

  if (pathIsBlocked(filePath)) return sendError(res, 404, "Not found.");

  let decoded;
  try {
    decoded = decodeURIComponent(filePath);
  } catch {
    return sendError(res, 400, "Invalid path.");
  }

  const absolute = path.resolve(ROOT, `.${decoded}`);
  if (!absolute.startsWith(ROOT + path.sep)) return sendError(res, 403, "Forbidden.");

  try {
    const stat = await fsp.stat(absolute);
    if (!stat.isFile()) return sendError(res, 404, "Not found.");
  } catch {
    return sendError(res, 404, "Not found.");
  }

  const extension = path.extname(absolute).toLowerCase();
  const mime = MIME_TYPES[extension] || "application/octet-stream";
  res.writeHead(200, {
    "Content-Type": mime,
    "Content-Length": (await fsp.stat(absolute)).size,
    "Cache-Control": extension === ".html" ? "no-cache" : "public, max-age=0, must-revalidate"
  });

  if (req.method === "HEAD") return res.end();
  fs.createReadStream(absolute).pipe(res);
}

/* API ----------------------------------------------------------- */

async function handleApi(req, res, pathname) {
  if (!sameOrigin(req) && ["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    return sendError(res, 403, "Cross-origin request blocked.");
  }

  if (pathname === "/api/health" && req.method === "GET") {
    return sendJson(res, 200, { ok: true, uptime: Math.round(process.uptime()) });
  }

  if (pathname === "/api/catalog" && req.method === "GET") {
    try {
      return sendJson(res, 200, await readCatalog());
    } catch (error) {
      console.error("Catalog read failed:", error);
      return sendError(res, 500, "Catalog is unavailable.");
    }
  }

  if (pathname === "/api/admin/login" && req.method === "POST") {
    const ip = getClientIp(req);
    const now = Date.now();
    const attempts = loginAttempts.get(ip) || { count: 0, firstAt: now, blockedUntil: 0 };

    if (attempts.blockedUntil > now) {
      return sendError(res, 429, "Too many attempts. Try again in a few minutes.");
    }
    if (now - attempts.firstAt > 10 * 60 * 1000) {
      attempts.count = 0;
      attempts.firstAt = now;
    }
    attempts.count += 1;
    if (attempts.count > 8) {
      attempts.blockedUntil = now + 10 * 60 * 1000;
      loginAttempts.set(ip, attempts);
      return sendError(res, 429, "Too many attempts. Try again in a few minutes.");
    }
    loginAttempts.set(ip, attempts);

    let body;
    try {
      body = await readJsonBody(req);
    } catch (error) {
      return sendError(res, 400, error.message);
    }

    if (!passwordMatches(body.password || "")) {
      return sendError(res, 401, "Wrong password.");
    }

    loginAttempts.delete(ip);
    const token = crypto.randomBytes(32).toString("hex");
    const expiresAt = Date.now() + SESSION_TTL_MS;
    sessions.set(token, { expiresAt, createdAt: Date.now() });

    return sendJson(res, 200, { ok: true, expiresAt }, {
      "Set-Cookie": sessionCookie(token, req)
    });
  }

  if (pathname === "/api/admin/logout" && req.method === "POST") {
    const token = parseCookies(req)[COOKIE_NAME];
    if (token) sessions.delete(token);
    return sendJson(res, 200, { ok: true }, { "Set-Cookie": clearSessionCookie() });
  }

  if (pathname === "/api/admin/session" && req.method === "GET") {
    const session = sessionFromRequest(req);
    return sendJson(res, 200, {
      authenticated: Boolean(session),
      expiresAt: session ? session.expiresAt : null
    });
  }

  if (pathname === "/api/admin/catalog" && req.method === "GET") {
    if (!requireAdmin(req, res)) return;
    try {
      return sendJson(res, 200, await readCatalog());
    } catch (error) {
      console.error("Admin catalog read failed:", error);
      return sendError(res, 500, "Could not read catalog.");
    }
  }

  if (pathname === "/api/admin/catalog" && (req.method === "PUT" || req.method === "POST")) {
    if (!requireAdmin(req, res)) return;

    let body;
    try {
      body = await readJsonBody(req);
    } catch (error) {
      return sendError(res, 400, error.message);
    }

    let catalog;
    try {
      catalog = validateCatalog(body);
    } catch (error) {
      return sendError(res, 422, error.message);
    }

    try {
      await saveCatalog(catalog);
      return sendJson(res, 200, { ok: true, catalog });
    } catch (error) {
      console.error("Catalog save failed:", error);
      return sendError(res, 500, "Could not save catalog.");
    }
  }

  return sendError(res, 404, "API route not found.");
}

/* Server -------------------------------------------------------- */

const server = http.createServer(async (req, res) => {
  setSecurityHeaders(res);

  let url;
  try {
    url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  } catch {
    return sendError(res, 400, "Bad request.");
  }

  if (url.pathname.startsWith("/api/")) {
    try {
      await handleApi(req, res, url.pathname);
    } catch (error) {
      console.error("Unhandled API error:", error);
      if (!res.headersSent) sendError(res, 500, "Internal server error.");
    }
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    return sendError(res, 405, "Method not allowed.");
  }

  try {
    await serveStatic(req, res, url.pathname);
  } catch (error) {
    console.error("Static file error:", error);
    if (!res.headersSent) sendError(res, 500, "Internal server error.");
  }
});

setInterval(() => {
  const now = Date.now();
  for (const [token, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(token);
  }
  for (const [ip, attempt] of loginAttempts) {
    if (attempt.blockedUntil && attempt.blockedUntil < now - 10 * 60 * 1000) loginAttempts.delete(ip);
  }
}, 30 * 60 * 1000).unref();

async function start() {
  try {
    await ensureCatalogFile();
  } catch (error) {
    console.error("Could not prepare the catalogue file:", error);
    process.exit(1);
  }

  server.listen(PORT, HOST, () => {
    const displayHost = HOST === "0.0.0.0" || HOST === "::" ? "localhost" : HOST;
    console.log(`\nfreeall is running at http://${displayHost}:${PORT}`);
    if (HOST === "0.0.0.0" || HOST === "::") {
      console.log("Binding to all interfaces — use your public URL or LAN IP.");
    }
    console.log(`Admin panel:    http://${displayHost}:${PORT}/admin`);
    console.log(`Catalog file:   ${CATALOG_FILE}`);
    if (!process.env.ADMIN_PASSWORD) {
      console.warn("\n⚠  ADMIN_PASSWORD is not set. Using the development password: freeall-admin");
      console.warn("   Set a strong password before exposing this server publicly:\n");
      console.warn("   ADMIN_PASSWORD='your-strong-password' node server.js\n");
    }
  });
}

start();
