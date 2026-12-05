// POST /api/coach  { text: "the conversation so far" }
// Live coaching during a call on speaker. Pause re-reads the growing conversation every few
// seconds and returns ONE next move: a question that tests the caller, a line to say, or,
// once the call has shown enough, the verdict. It is shown silently on screen, because
// anything read aloud on speakerphone would be heard by the scammer.

import { findRedFlags, DEMAND_FLAGS } from "../public/lib/redflags.js";
import { callTool } from "./_claude.js";

const MAX_CHARS = 8000;

const SYSTEM = `You coach a frightened person in India, live, during a phone or video call that is on speaker.
You get the conversation so far from speech-to-text: both voices mixed, no speaker labels, may have errors.
The person reads your coaching on screen in one glance while the caller is talking.

Your job is to help them test the caller safely, one step at a time, and to call it only when the call has shown enough.
Good tests for someone claiming to be police, CBI, customs, a court, a bank or a courier:
1. Ask their full name and ID or badge number.
2. Ask which police station or office, and its landline number.
3. Say: "I will call the station back myself." (Real officers accept this. Scammers push back.)
4. Ask: "Can you send the notice by post, or can I come to the station?"
If the caller claims to be family (son, daughter, grandchild, a relative, "it's me", "Ma", "Papa"), or someone speaking for them
(a doctor, police or a friend who "has" them), use these tests instead, in order:
1. Ask them: what is our family word? (If the person says no word was ever set, use: ask something only family would know.)
2. Say: "I will call you back on your number." Then hang up and call the saved number.
3. Until the callback works: do not send any money yet.
A wrong or forgotten family word never proves a clone: panic makes real relatives forget. A right answer is never a green light to pay.
Give exactly ONE test per step: one question or one sentence, never two joined together.
Do not repeat a test the person has already asked. Pick the next one in order.

Facts you may rely on: no Indian police, CBI or court arrests anyone over a call or video call; no agency asks anyone
to transfer money to a "safe", "secured" or "verification" account; a "reference number" or "code" sent to the phone is an OTP;
real officials do not demand secrecy from family or stop you calling your bank; anyone can make up a badge, case or FIR number.

Decide:
- "listening": too little has been said to know what this call is. Give a calm holding line, or test 1 if they claim authority or to be family.
- "coach": suspicious but not proven. Give the next test to ask.
- "verdict": the caller has asked for money, a code, secrecy, staying on the line, or refused a callback, or the story is
  impossible (e.g. "digital arrest"). Give the verdict.
Never say a call is safe. If it seems genuine, keep testing with the callback step.
Use short, plain English. Always call the coach_step tool exactly once.`;

const TOOL = {
  name: "coach_step",
  description: "The single next move for the person on the call.",
  input_schema: {
    type: "object",
    properties: {
      phase: { type: "string", enum: ["listening", "coach", "verdict"] },
      next: { type: "string", description: "At most 12 words. What to do now, e.g. 'Ask them: which police station, and its landline number?'" },
      say_this: { type: "string", description: "The exact short sentence to say to the caller, or empty." },
      noticed: { type: "string", description: "At most 15 words: the latest warning sign heard, quoting the caller if possible, or empty." },
      verdict: { type: "string", enum: ["scam", "suspicious", "unclear"] },
    },
    required: ["phase", "next", "say_this", "noticed", "verdict"],
  },
};

export function askCoach(text, { apiKey, fetchImpl } = {}) {
  return callTool({
    system: SYSTEM,
    tool: TOOL,
    maxTokens: 300,
    content: `Conversation so far:\n"""${text}"""`,
    apiKey,
    fetchImpl,
  });
}

// The rules are a floor here too, but only for demands: once the caller asks for money, a code,
// secrecy or staying on the line, the coach gives the verdict whatever the AI said. The scary story
// alone (police, parcel, Aadhaar) keeps the person testing the caller, one question at a time.
export function applyFloor(flags, step) {
  const demand = flags.find((f) => DEMAND_FLAGS.has(f.id));
  if (!demand || (step.phase === "verdict" && step.verdict === "scam")) return step;
  return {
    ...step,
    phase: "verdict",
    verdict: "scam",
    next: "Hang up now. This is a scam.",
    noticed: step.noticed || demand.trick,
  };
}

const FALLBACK = {
  phase: "coach",
  next: "Ask them: your name, ID number and police station?",
  say_this: "Please tell me your name, ID number and police station.",
  noticed: "",
  verdict: "unclear",
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const text = typeof req.body?.text === "string" ? req.body.text.slice(-MAX_CHARS) : "";
  if (text.trim().length < 3) return res.status(400).json({ error: "Nothing heard yet." });

  const flags = findRedFlags(text);
  let step;
  try {
    step = await askCoach(text);
  } catch (err) {
    console.error("coach: AI unavailable, using rules only:", err.message);
    step = FALLBACK;
  }
  return res.status(200).json({ ...applyFloor(flags, step), flags: flags.map((f) => f.id) });
}
