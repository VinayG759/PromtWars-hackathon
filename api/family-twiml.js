// The call instructions (TwiML) Twilio fetches during a "Call my family" call. Only Twilio may read them:
// every request must carry a valid Twilio signature.
//   /api/family-twiml?to=+91...      her leg: a short line, then ring her trusted person and join them
//   /api/family-twiml?whisper=1      what the trusted person hears before being connected

import { toIndianMobile } from "../public/lib/phone.js";
import { twilioConfig, isFromTwilio, originOf, xmlEscape } from "./_twilio.js";

export const SAY_TO_HER = "Pause is connecting you to your family. Stay on the line.";
export const SAY_TO_FAMILY =
  "This is Pause. Someone in your family may be on a scam call right now, from a caller pretending to be police or family. Connecting you to them now.";

const say = (text) => `<Say language="en-IN">${xmlEscape(text)}</Say>`;

export function familyTwiml({ to, whisper, from, origin }) {
  if (whisper) return `<Response>${say(SAY_TO_FAMILY)}</Response>`;
  const whisperUrl = `${origin}/api/family-twiml?whisper=1`;
  return `<Response>${say(SAY_TO_HER)}<Dial callerId="${xmlEscape(from)}" timeout="30"><Number url="${xmlEscape(whisperUrl)}">${xmlEscape(to)}</Number></Dial>${say("Your family did not answer. Please call them yourself.")}</Response>`;
}

export default function handler(req, res, { env = process.env } = {}) {
  const config = twilioConfig(env);
  if (!config) return res.status(503).send("Not set up");

  const origin = originOf(req);
  const params = req.method === "POST" && req.body && typeof req.body === "object" ? req.body : {};
  if (!isFromTwilio(config.token, `${origin}${req.url}`, params, req.headers["x-twilio-signature"])) {
    return res.status(403).send("Forbidden");
  }

  const query = new URL(req.url, origin).searchParams;
  const whisper = query.get("whisper") === "1";
  const to = toIndianMobile(query.get("to") || "");
  if (!whisper && !to) return res.status(400).send("Bad number");

  res.setHeader("Content-Type", "text/xml");
  return res.status(200).send(familyTwiml({ to, whisper, from: config.from, origin }));
}
