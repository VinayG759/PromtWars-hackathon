import { test } from "node:test";
import assert from "node:assert/strict";
import handler, { checkRequest, COOLDOWN_MS } from "../api/family-call.js";
import twimlHandler, { familyTwiml, SAY_TO_FAMILY } from "../api/family-twiml.js";
import { twilioSignature, isFromTwilio } from "../api/_twilio.js";
import { toIndianMobile } from "../public/lib/phone.js";

const ENV = { TWILIO_ACCOUNT_SID: "AC123", TWILIO_AUTH_TOKEN: "secret", TWILIO_FROM_NUMBER: "+15550001111" };
function fakeRes() {
  return {
    statusCode: 200, body: null, headers: {},
    status(c) { this.statusCode = c; return this; },
    json(b) { this.body = b; return this; },
    send(b) { this.body = b; return this; },
    setHeader(k, v) { this.headers[k] = v; },
  };
}

test("only Indian mobile numbers are accepted, in any common format", () => {
  assert.equal(toIndianMobile("98765 43210"), "+919876543210");
  assert.equal(toIndianMobile("+91 98765-43210"), "+919876543210");
  assert.equal(toIndianMobile("09876543210"), "+919876543210");
  assert.equal(toIndianMobile("1234567890"), null, "landline-like start");
  assert.equal(toIndianMobile("+1 555 000 1111"), null);
  assert.equal(toIndianMobile(undefined), null);
});

test("a family call needs two different saved numbers and respects the cooldown", () => {
  assert.equal(checkRequest({ me: "9876543210" }, 0, new Map()).status, 400);
  assert.equal(checkRequest({ me: "9876543210", family: "+919876543210" }, 0, new Map()).status, 400);
  const ok = checkRequest({ me: "9876543210", family: "9123456789" }, 0, new Map());
  assert.deepEqual(ok, { me: "+919876543210", family: "+919123456789" });
  const recent = new Map([["+919123456789", 1000]]);
  assert.equal(checkRequest({ me: "9876543210", family: "9123456789" }, 1000 + COOLDOWN_MS - 1, recent).status, 429);
  assert.ok(checkRequest({ me: "9876543210", family: "9123456789" }, 1000 + COOLDOWN_MS, recent).me);
});

test("the call rings her first, with instructions fetched from our own signed endpoint", async () => {
  let sent;
  const fetchImpl = async (url, opts) => { sent = { url, body: new URLSearchParams(opts.body) }; return { ok: true, json: async () => ({ sid: "CA1" }) }; };
  const res = fakeRes();
  await handler({ method: "POST", headers: { host: "pause.test" }, body: { me: "9876543210", family: "9000000001" } }, res, { fetchImpl, env: ENV });
  assert.equal(res.statusCode, 200);
  assert.match(sent.url, /Accounts\/AC123\/Calls\.json$/);
  assert.equal(sent.body.get("To"), "+919876543210");
  assert.equal(sent.body.get("From"), ENV.TWILIO_FROM_NUMBER);
  assert.equal(sent.body.get("Url"), "https://pause.test/api/family-twiml?to=%2B919000000001");
  assert.equal(sent.body.get("Twiml"), null, "trial accounts refuse inline TwiML");
});

test("without Twilio keys, or when Twilio refuses, the app is told to use the dialler", async () => {
  const r1 = fakeRes();
  await handler({ method: "POST", headers: {}, body: {} }, r1, { env: {} });
  assert.equal(r1.statusCode, 503);
  const r2 = fakeRes();
  const fetchImpl = async () => ({ ok: false, status: 400, json: async () => ({ message: "unverified" }) });
  await handler({ method: "POST", headers: { host: "x" }, body: { me: "9876500000", family: "9000000002" } }, r2, { fetchImpl, env: ENV });
  assert.equal(r2.statusCode, 502);
  assert.match(r2.body.error, /from your phone/);
});

test("the call instructions only answer Twilio, checked by signature", () => {
  const url = "https://pause.test/api/family-twiml?to=%2B919000000001";
  const params = { CallSid: "CA1", From: "+15550001111" };
  const sig = twilioSignature("secret", url, params);
  assert.equal(isFromTwilio("secret", url, params, sig), true);
  assert.equal(isFromTwilio("secret", url, params, "forged"), false);
  assert.equal(isFromTwilio("secret", url, { ...params, From: "+1999" }, sig), false);

  const res = fakeRes();
  twimlHandler({ method: "POST", url: "/api/family-twiml?to=%2B919000000001", headers: { host: "pause.test" }, body: params }, res, { env: ENV });
  assert.equal(res.statusCode, 403, "no signature");

  const ok = fakeRes();
  twimlHandler({ method: "POST", url: "/api/family-twiml?to=%2B919000000001", headers: { host: "pause.test", "x-twilio-signature": sig }, body: params }, ok, { env: ENV });
  assert.equal(ok.statusCode, 200);
  assert.match(ok.body, /<Dial callerId="\+15550001111"[^>]*><Number url="https:\/\/pause.test\/api\/family-twiml\?whisper=1">\+919000000001<\/Number><\/Dial>/);
});

test("the trusted person hears who is calling and why before being joined", () => {
  const xml = familyTwiml({ whisper: true });
  assert.ok(xml.includes(SAY_TO_FAMILY));
  assert.doesNotMatch(xml, /<Dial/);
});

test("the signature matches however the platform re-encodes the address or hands over the form", () => {
  const params = { CallSid: "CA9", From: "+15550001111" };
  const signed = "https://pause.test/api/family-twiml?to=%2B919000000001";
  const sig = twilioSignature("secret", signed, params);
  for (const url of ["/api/family-twiml?to=%2B919000000001", "/api/family-twiml?to=+919000000001".replace("+", "%2B")]) {
    for (const body of [params, new URLSearchParams(params).toString()]) {
      const res = fakeRes();
      twimlHandler({ method: "POST", url, headers: { host: "pause.test", "x-twilio-signature": sig }, body }, res, { env: ENV });
      assert.equal(res.statusCode, 200, `${url} / ${typeof body}`);
    }
  }
});
