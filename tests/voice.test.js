import { test } from "node:test";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import handler, { detectVoice, extensionFor, verdictFromResult } from "../api/voice.js";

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

// A scripted Reality Defender: presign, upload, then the given poll answers in order.
function fakeProvider(polls) {
  const calls = [];
  let i = 0;
  const fetchImpl = async (url, opts) => {
    calls.push({ url, method: opts.method, headers: opts.headers });
    const json = (body) => ({ ok: true, status: 200, json: async () => body });
    if (url.endsWith("/api/files/aws-presigned")) {
      return json({ requestId: "req-1", mediaId: "m-1", response: { signedUrl: "https://upload.example/abc" } });
    }
    if (url.startsWith("https://upload.example/")) return { ok: true, status: 200 };
    return json(polls[Math.min(i++, polls.length - 1)]);
  };
  return { fetchImpl, calls };
}

const fast = { apiKey: "test", pollMs: 1, sleep: async () => {} };
const analyzing = { resultsSummary: { status: "ANALYZING" } };

test("a cloned voice comes back as ai_voice with a 0..1 score", async () => {
  const { fetchImpl, calls } = fakeProvider([analyzing, { resultsSummary: { status: "FAKE", metadata: { finalScore: 97 } } }]);
  const out = await detectVoice(Buffer.alloc(10), { ...fast, fetchImpl, contentType: "audio/wav" });
  assert.equal(out.verdict, "ai_voice");
  assert.equal(out.score, 0.97);
  assert.equal(out.provider, "reality_defender");
  assert.equal(typeof out.ms, "number");
  assert.equal(calls[0].headers["X-API-KEY"], "test");
  assert.equal(calls[1].method, "PUT");
  assert.equal(calls[1].headers["X-API-KEY"], undefined, "the key never goes to the upload URL");
  assert.match(calls[2].url, /\/api\/media\/users\/req-1$/);
});

test("a real voice is human, with a reminder that human is not safe", async () => {
  const { fetchImpl } = fakeProvider([{ resultsSummary: { status: "AUTHENTIC", metadata: { finalScore: 4 } } }]);
  const out = await detectVoice(Buffer.alloc(10), { ...fast, fetchImpl });
  assert.equal(out.verdict, "human");
  assert.equal(out.score, 0.04);
  assert.match(out.note, /scammer/);
});

test("a provider that never finishes gives unclear, not a hang", async () => {
  const { fetchImpl } = fakeProvider([analyzing]);
  let clock = 0;
  const out = await detectVoice(Buffer.alloc(10), {
    apiKey: "test", fetchImpl, deadlineMs: 10_000, pollMs: 2_000,
    now: () => clock, sleep: async (ms) => { clock += ms; },
  });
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
  const out = await detectVoice(Buffer.alloc(10), { ...fast, fetchImpl: async () => ({ ok: false, status: 401 }) });
  assert.equal(out.verdict, "unclear");
  assert.match(out.detail, /401/);
});

test("unknown or uncertain provider statuses never become human", () => {
  assert.equal(verdictFromResult({ resultsSummary: { status: "SUSPICIOUS" } }).verdict, "unclear");
  assert.equal(verdictFromResult({}).verdict, "unclear");
  assert.equal(verdictFromResult({ overallStatus: "MANIPULATED" }).verdict, "ai_voice");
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

test("handler answers 200 unclear when the key is missing", async () => {
  const saved = process.env.REALITY_DEFENDER_API_KEY;
  delete process.env.REALITY_DEFENDER_API_KEY;
  const res = fakeRes();
  await handler(fakeReq(5000, { "content-type": "audio/wav" }), res);
  if (saved !== undefined) process.env.REALITY_DEFENDER_API_KEY = saved;
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.verdict, "unclear");
});
