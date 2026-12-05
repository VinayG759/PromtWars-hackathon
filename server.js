// Cloud Run entry point: serves the static app from public/ and the API routes,
// reusing the same handlers that run as Vercel functions. No dependencies.

import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import analyze from "./api/analyze.js";
import coach from "./api/coach.js";
import voice from "./api/voice.js";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "public");
const PORT = Number(process.env.PORT) || 8080;
const MAX_JSON = 64 * 1024;
const JSON_ROUTES = { "/api/analyze": analyze, "/api/coach": coach };

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".mp3": "audio/mpeg",
  ".webmanifest": "application/manifest+json",
  ".json": "application/json",
};

// Security headers on every response.
const SECURITY_HEADERS = {
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "x-frame-options": "DENY",
  "permissions-policy": "microphone=(self), camera=(), geolocation=()",
  "content-security-policy":
    "default-src 'self'; script-src 'self' https://unpkg.com; style-src 'self'; img-src 'self' data:; media-src 'self' blob:; connect-src 'self'; frame-ancestors 'none'",
};

// Adds the Express-style helpers (status, json) the shared handlers expect.
function wrap(res) {
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => {
    res.setHeader("content-type", "application/json; charset=utf-8");
    res.end(JSON.stringify(body));
    return res;
  };
  return res;
}

async function readJson(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_JSON) throw Object.assign(new Error("too large"), { status: 413 });
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8") || "{}");
  } catch {
    throw Object.assign(new Error("bad json"), { status: 400 });
  }
}

async function serveStatic(pathname, res) {
  const safe = normalize(pathname === "/" ? "/index.html" : pathname).replace(/^(\.\.[/\\])+/, "");
  const file = join(ROOT, safe);
  if (!file.startsWith(ROOT)) return res.status(403).end("Forbidden");
  try {
    const body = await readFile(file);
    res.setHeader("content-type", TYPES[extname(file)] || "application/octet-stream");
    res.setHeader("cache-control", extname(file) === ".html" ? "no-cache" : "public, max-age=300");
    res.end(body);
  } catch {
    res.status(404).end("Not found");
  }
}

export function createServer() {
  return http.createServer(async (req, rawRes) => {
    const res = wrap(rawRes);
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
    const { pathname } = new URL(req.url, "http://localhost");
    try {
      if (JSON_ROUTES[pathname]) {
        if (req.method === "POST") req.body = await readJson(req);
        return await JSON_ROUTES[pathname](req, res);
      }
      if (pathname === "/api/voice") return await voice(req, res);
      if (pathname === "/healthz") return res.status(200).json({ ok: true });
      if (req.method !== "GET" && req.method !== "HEAD") return res.status(405).json({ error: "Method not allowed" });
      return await serveStatic(pathname, res);
    } catch (err) {
      if (!res.headersSent) res.status(err.status || 500).json({ error: err.status ? err.message : "Server error" });
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === normalize(process.argv[1])) {
  createServer().listen(PORT, () => console.log(`Pause listening on :${PORT}`));
}
