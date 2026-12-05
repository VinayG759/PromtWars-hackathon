import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import handler, { detectVoice, extensionFor, verdictFromWatermark } from "../api/voice.js";

function fakeRes() {
  return {
    statusCode: 200, body: null,
    status(code) { this.statusCode = code; return this; },
    json(obj) { this.body = obj; return this; },
  };
}

function fakeReq(bytes, headers = {}, method = "POST") {
  const req = Readable.from([Buffer.alloc(bytes)]);
  req.method = method;
  req.headers = headers;
  return req;
}

const json = (body, status = 200) => async () => ({ ok: status < 400, status, json: async () => body });
const DETECTED = { is_detected: true, details: { product: "tts", model: "Eleven Multilingual v2", generated_at: "2026-11-02T15:00:18.105511+00:00" } };

test("a watermarked clone comes back as ai_voice, naming the model and date", async () => {
  let sent;
  const fetchImpl = async (url, opts) => { sent = { url, opts }; return json(DETECTED)(); };
  const out = await detectVoice(Buffer.alloc(10), { apiKey: "test", fetchImpl, contentType: "audio/mpeg" });
  assert.equal(out.verdict, "ai_voice");
  assert.equal(out.score, 1);
  assert.equal(out.label, "Made with Eleven Multilingual v2 on 2026-11-02");
  assert.equal(typeof out.ms, "number");
  assert.match(sent.url, /content-provenance\/watermark$/);
  assert.equal(sent.opts.headers["xi-api-key"], "test");
  assert.equal(sent.opts.body.get("file").name, "call.mp3");
});

test("no watermark is unclear, never human", async () => {
  const out = await detectVoice(Buffer.alloc(10), { apiKey: "test", fetchImpl: json({ is_detected: false, details: null }) });
  assert.equal(out.verdict, "unclear");
  assert.match(out.reason, /does not prove/);
  assert.notEqual(verdictFromWatermark({}).verdict, "human");
});

test("a slow provider gives unclear at the deadline, not a hang", async () => {
  const fetchImpl = (url, opts) => new Promise((_, reject) => {
    opts.signal.addEventListener("abort", () => reject(opts.signal.reason));
  });
  const out = await detectVoice(Buffer.alloc(10), { apiKey: "test", fetchImpl, deadlineMs: 20 });
  assert.equal(out.verdict, "unclear");
  assert.match(out.reason, /too long/);
});

test("a missing key gives unclear without calling anyone", async () => {
  let called = false;
  const out = await detectVoice(Buffer.alloc(10), { apiKey: "", fetchImpl: async () => { called = true; } });
  assert.equal(out.verdict, "unclear");
  assert.equal(called, false);
});

test("a provider error gives unclear", async () => {
  const out = await detectVoice(Buffer.alloc(10), { apiKey: "test", fetchImpl: json({}, 401) });
  assert.equal(out.verdict, "unclear");
  assert.match(out.detail, /401/);
});

test("the file extension follows the content type", () => {
  assert.equal(extensionFor("audio/ogg; codecs=opus"), "ogg");
  assert.equal(extensionFor("audio/mpeg"), "mp3");
  assert.equal(extensionFor(undefined), "wav");
});

test("handler rejects GET with 405", async () => {
  const res = fakeRes();
  await handler(fakeReq(0, {}, "GET"), res);
  assert.equal(res.statusCode, 405);
});

test("handler rejects a body over 2 MB with 413, by header or by stream", async () => {
  const r1 = fakeRes();
  await handler(fakeReq(10, { "content-length": String(3 * 1024 * 1024) }), r1);
  assert.equal(r1.statusCode, 413);
  const r2 = fakeRes();
  await handler(fakeReq(2 * 1024 * 1024 + 1), r2);
  assert.equal(r2.statusCode, 413);
});

test("handler rejects an empty recording with 400", async () => {
  const res = fakeRes();
  await handler(fakeReq(10), res);
  assert.equal(res.statusCode, 400);
});

test("handler answers 200 unclear when the key is missing, and hides internal detail", async () => {
  const saved = process.env.ELEVENLABS_API_KEY;
  delete process.env.ELEVENLABS_API_KEY;
  const res = fakeRes();
  await handler(fakeReq(5000, { "content-type": "audio/wav" }), res);
  if (saved !== undefined) process.env.ELEVENLABS_API_KEY = saved;
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.verdict, "unclear");
  assert.equal(res.body.detail, undefined);
});
