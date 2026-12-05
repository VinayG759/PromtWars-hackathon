import { test } from "node:test";
import assert from "node:assert/strict";
import handler, { askClaude, combine } from "../api/analyze.js";
import { findRedFlags } from "../public/lib/redflags.js";

function fakeRes() {
  return {
    statusCode: 200, body: null,
    status(code) { this.statusCode = code; return this; },
    json(obj) { this.body = obj; return this; },
  };
}

const AI_UNCLEAR = { verdict: "unclear", scam_type: "none", headline: "Not sure", why: "x", tricks: [], say_this: "" };

test("the rules are a floor: AI cannot lower a scam verdict", () => {
  const flags = findRedFlags("You are under digital arrest, transfer money to the safe account now");
  const out = combine(flags, AI_UNCLEAR);
  assert.equal(out.verdict, "scam");
  assert.equal(out.source, "ai");
});

test("AI can raise the alarm above the rules", () => {
  const out = combine([], { ...AI_UNCLEAR, verdict: "scam" });
  assert.equal(out.verdict, "scam");
});

test("without AI the rules still give an actionable answer", () => {
  const flags = findRedFlags("CBI officer here, do not disconnect, pay the penalty by UPI immediately");
  const out = combine(flags, null);
  assert.equal(out.verdict, "scam");
  assert.equal(out.source, "rules");
  assert.ok(out.tricks.length > 0);
  assert.match(out.headline, /scam/i);
});

test("askClaude sends a forced tool call and reads the verdict", async () => {
  let sent;
  const fetchImpl = async (url, opts) => {
    sent = JSON.parse(opts.body);
    return { ok: true, json: async () => ({ content: [{ type: "tool_use", name: "report_verdict", input: AI_UNCLEAR }] }) };
  };
  const out = await askClaude("hello", { apiKey: "test", fetchImpl });
  assert.deepEqual(out, AI_UNCLEAR);
  assert.equal(sent.tool_choice.name, "report_verdict");
});

test("askClaude fails loudly without a key", async () => {
  await assert.rejects(() => askClaude("hi", { apiKey: "" }), /not set/);
});

test("handler rejects GET and empty text", async () => {
  const r1 = fakeRes(); await handler({ method: "GET" }, r1); assert.equal(r1.statusCode, 405);
  const r2 = fakeRes(); await handler({ method: "POST", body: { text: " " } }, r2); assert.equal(r2.statusCode, 400);
});

test("handler falls back to rules when the AI is unavailable", async () => {
  const saved = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  const res = fakeRes();
  await handler({ method: "POST", body: { text: "Digital arrest. Do not tell your family. Transfer to RBI account." } }, res);
  if (saved) process.env.ANTHROPIC_API_KEY = saved;
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.verdict, "scam");
  assert.equal(res.body.source, "rules");
});
