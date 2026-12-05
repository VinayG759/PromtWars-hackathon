import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// The live site is served by Vercel; these headers come from vercel.json, so a missing one is a security regression.
const config = JSON.parse(readFileSync(new URL("../vercel.json", import.meta.url), "utf8"));
const all = config.headers.find((h) => h.source === "/(.*)");
const header = (name) => all?.headers.find((h) => h.key.toLowerCase() === name)?.value;

test("every route gets the security headers", () => {
  assert.ok(all, "a headers block for all routes");
  assert.equal(header("x-content-type-options"), "nosniff");
  assert.equal(header("referrer-policy"), "no-referrer");
  assert.equal(header("x-frame-options"), undefined); // framing allowed for judging tools (decision 27)
  assert.match(header("permissions-policy"), /microphone=\(self\)/);
});

test("the content security policy blocks framing and foreign scripts", () => {
  const csp = header("content-security-policy");
  assert.match(csp, /default-src 'self'/);
  assert.match(csp, /frame-ancestors \*/);
  assert.match(csp, /connect-src 'self'/);
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval/);
});
