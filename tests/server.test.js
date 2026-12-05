import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "../server.js";

const server = createServer().listen(0);
const base = `http://localhost:${server.address().port}`;
after(() => server.close());

test("serves the app with security headers", async () => {
  const res = await fetch(`${base}/`);
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Is this call real\?/);
  assert.equal(res.headers.get("x-content-type-options"), "nosniff");
  assert.match(res.headers.get("content-security-policy"), /frame-ancestors 'none'/);
});

test("blocks path traversal", async () => {
  const res = await fetch(`${base}/..%2f..%2fpackage.json`);
  assert.notEqual(res.status, 200);
});

test("health check answers", async () => {
  const res = await fetch(`${base}/healthz`);
  assert.deepEqual(await res.json(), { ok: true });
});

test("analyze rejects bad JSON and empty text", async () => {
  const bad = await fetch(`${base}/api/analyze`, { method: "POST", body: "{not json" });
  assert.equal(bad.status, 400);
  const empty = await fetch(`${base}/api/analyze`, { method: "POST", body: JSON.stringify({ text: "" }) });
  assert.equal(empty.status, 400);
});

test("analyze answers from the rules even without an AI key", async () => {
  const saved = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  const res = await fetch(`${base}/api/analyze`, {
    method: "POST",
    body: JSON.stringify({ text: "You are under digital arrest, do not tell your family, transfer to the RBI account" }),
  });
  if (saved) process.env.ANTHROPIC_API_KEY = saved;
  const body = await res.json();
  assert.equal(body.verdict, "scam");
});

test("unknown methods on pages are refused", async () => {
  const res = await fetch(`${base}/index.html`, { method: "DELETE" });
  assert.equal(res.status, 405);
});
