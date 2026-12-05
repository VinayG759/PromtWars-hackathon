// POST /api/family-call  { me: "her number", family: "trusted person's number" }
// "Call my family": Twilio rings her phone first; when she answers, it rings her trusted person and
// joins the two calls so they can talk. The scammer says "tell no one"; this tells someone in one tap.
//
// Misuse guard: Indian mobiles only, two different numbers, a fixed message nobody can change,
// and at most one call per number every 10 minutes (per server instance; a trial account can only
// call numbers verified in Twilio anyway).

import { toIndianMobile } from "../public/lib/phone.js";
import { twilioConfig, placeCall, originOf } from "./_twilio.js";

export const COOLDOWN_MS = 10 * 60 * 1000;
const lastCall = new Map();

export function checkRequest(body, now = Date.now(), recent = lastCall) {
  const me = toIndianMobile(body?.me);
  const family = toIndianMobile(body?.family);
  if (!me) return { error: "Save your own mobile number first.", status: 400 };
  if (!family) return { error: "Save your trusted person's mobile number first.", status: 400 };
  if (me === family) return { error: "Your number and your trusted person's number must be different.", status: 400 };
  for (const n of [me, family]) {
    if (now - (recent.get(n) ?? -Infinity) < COOLDOWN_MS) return { error: "A call was just placed. Call them from your phone instead.", status: 429 };
  }
  return { me, family };
}

export default async function handler(req, res, { fetchImpl = fetch, env = process.env } = {}) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const config = twilioConfig(env);
  if (!config) return res.status(503).json({ error: "Calling is not set up. Call them from your phone." });

  const checked = checkRequest(req.body);
  if (checked.error) return res.status(checked.status).json({ error: checked.error });

  const url = `${originOf(req)}/api/family-twiml?${new URLSearchParams({ to: checked.family })}`;
  try {
    await placeCall({ to: checked.me, url, config, fetchImpl });
  } catch (err) {
    console.error("family-call:", err.message);
    return res.status(502).json({ error: "The call could not be placed. Call them from your phone." });
  }
  const now = Date.now();
  lastCall.set(checked.me, now);
  lastCall.set(checked.family, now);
  return res.status(200).json({ ok: true });
}
