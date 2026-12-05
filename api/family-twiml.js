// The call instructions (TwiML) Twilio fetches during a "Call my family" call. Only Twilio may read them:
// every request must carry a valid Twilio signature.
//   /api/family-twiml?to=+91...      her leg: a short line, then ring her trusted person and join them
//   /api/family-twiml?whisper=1      what the trusted person hears before being connected

import { toIndianMobile } from "../public/lib/phone.js";
import { twilioConfig, isFromTwilio, originOf, twimlUrl, xmlEscape } from "./_twilio.js";

export const SAY_TO_HER = "Pause is connecting you to your family. Stay on the line.";
export const SAY_TO_FAMILY =
  "This is Pause. Someone in your family may be on a scam call right now, from a caller pretending to be police or family. Connecting you to them now.";

const say = (text) => `<Say language="en-IN">${xmlEscape(text)}</Say>`;

export function familyTwiml({ to, whisper, from, origin }) {
  if (whisper) return `<Response>${say(SAY_TO_FAMILY)}</Response>`;
  const whisperUrl = twimlUrl(origin, { whisper: "1" });
  return `<Response>${say(SAY_TO_HER)}<Dial callerId="${xmlEscape(from)}" timeout="30"><Number url="${xmlEscape(whisperUrl)}">${xmlEscape(to)}</Number></Dial>${say("Your family did not answer. Please call them yourself.")}</Response>`;
}

// Twilio POSTs its details as a form. The platform may hand them over parsed, or as raw text.
function formFields(req) {
  if (req.method !== "POST" || req.body == null) return {};
  if (typeof req.body === "string" || Buffer.isBuffer(req.body)) return Object.fromEntries(new URLSearchParams(String(req.body)));
  return typeof req.body === "object" ? req.body : {};
}

export default function handler(req, res, { env = process.env } = {}) {
  const config = twilioConfig(env);
  if (!config) return res.status(503).send("Not set up");

  const origin = originOf(req);
  const query = new URL(req.url, origin).searchParams;
  const whisper = query.get("whisper") === "1";
  const rawTo = query.get("to") || "";
  // Rebuild the exact address we gave Twilio, then check its signature on that.
  const signedUrl = twimlUrl(origin, whisper ? { whisper: "1" } : { to: rawTo });
  const params = formFields(req);
  if (!isFromTwilio(config.token, signedUrl, params, req.headers["x-twilio-signature"])) {
    console.error("family-twiml: signature check failed", { whisper, host: req.headers.host, fwdHost: req.headers["x-forwarded-host"], proto: req.headers["x-forwarded-proto"], bodyType: typeof req.body, fields: Object.keys(params).length, rawPathHasPlus: /to=%2B|to=\+/.exec(req.url)?.[0] });
    return res.status(403).send("Forbidden");
  }

  const to = toIndianMobile(rawTo);
  if (!whisper && !to) return res.status(400).send("Bad number");

  res.setHeader("Content-Type", "text/xml");
  return res.status(200).send(familyTwiml({ to, whisper, from: config.from, origin }));
}
