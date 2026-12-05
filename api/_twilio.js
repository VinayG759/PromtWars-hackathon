// Twilio helpers: place a call, and check that a request really comes from Twilio.
// Files starting with "_" are not routes on Vercel.

import crypto from "node:crypto";

export function twilioConfig(env = process.env) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_FROM_NUMBER: from } = env;
  return sid && token && from ? { sid, token, from } : null;
}

// Ring `to`; when answered, Twilio fetches its instructions (TwiML) from `url`.
// A trial account refuses TwiML sent inline, so the instructions always come from a URL.
export async function placeCall({ to, url, config, fetchImpl = fetch }) {
  const res = await fetchImpl(`https://api.twilio.com/2010-04-01/Accounts/${config.sid}/Calls.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${config.sid}:${config.token}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: to, From: config.from, Url: url }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Twilio ${res.status}: ${data.message || "call refused"}`);
  return data.sid;
}

// Twilio signs each request: HMAC-SHA1 of the full URL plus the POST fields sorted by name.
// https://www.twilio.com/docs/usage/security#validating-requests
export function twilioSignature(token, url, params = {}) {
  const data = Object.keys(params).sort().reduce((acc, k) => acc + k + params[k], url);
  return crypto.createHmac("sha1", token).update(data, "utf8").digest("base64");
}

export function isFromTwilio(token, url, params, signature) {
  if (typeof signature !== "string" || !signature) return false;
  const expected = Buffer.from(twilioSignature(token, url, params));
  const given = Buffer.from(signature);
  return expected.length === given.length && crypto.timingSafeEqual(expected, given);
}

// The address of the call instructions. Built in one place, from the same parts, both when we hand it
// to Twilio and when we check Twilio's signature on it, so the two always match byte for byte
// (the raw request address can come back re-encoded by the hosting platform).
export function twimlUrl(origin, params) {
  return `${origin}/api/family-twiml?${new URLSearchParams(params)}`;
}

// The public address of this deployment, as the request reached it.
export function originOf(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host;
  const proto = req.headers["x-forwarded-proto"] || "https";
  return `${proto}://${host}`;
}

export const xmlEscape = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
