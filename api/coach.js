// POST /api/coach  { text: "the conversation so far", last_hint: "the hint the screen showed last" }
// Live coaching during a call on speaker. Pause re-reads the growing conversation after each sentence
// and returns ONE next move, written by the AI from what was actually said: a question that tests the
// caller, a line to say, or, once the call has shown enough, the verdict. It is shown silently on
// screen, because anything read aloud on speakerphone would be heard by the scammer.

import { findRedFlags, DEMAND_FLAGS } from "../public/lib/redflags.js";
import { callJson } from "./_claude.js";

const MAX_CHARS = 8000;
const MAX_HINT_CHARS = 200;
// The coach must follow its rules exactly (one move, count only real dodges), so it uses a stronger
// model than the one-shot check. Overridable for testing speed and accuracy.
export const COACH_MODEL = process.env.COACH_MODEL || "claude-sonnet-5-5";

const SYSTEM = `You coach a frightened person in India, live, during a phone or video call that is on speaker.
You get the conversation so far from speech-to-text: both voices mixed, no speaker labels, may have errors.
You also get the hint the person's screen showed last. They read your coaching in one glance while the caller talks.

Read what just happened, then give ONE next move that fits it. Write it yourself, in plain words, about this call.

What to find out from someone claiming to be police, CBI, customs, a court, a bank or a courier, roughly in this order:
1. Their full name and badge or ID number.
2. Which police station or office, and its landline number.
3. The person says: "I will call the station back myself." (Real officers accept this. Scammers push back.)
4. Ask for the notice by post, or to come to the station.
From someone claiming to be family (son, daughter, a relative, "it's me", "Ma") or speaking for them:
1. The family word, or something only family would know.
2. The person says: "I will call you back on your number."
3. No money until that callback works.

A step is done only when the CALLER actually gave the answer (a name AND a number; a station AND a landline)
or accepted the callback. The person asking is not enough.
- A dodge is a CALLER reply, after the person asked, that does not give the answer (changes the subject, says it is not
  important, repeats his name only). Count dodges only from the caller's replies, never from the person's own questions.
- After the first dodge: say so in "noticed" (e.g. "He did not give a badge number") and have the person ask again once,
  firmly, in different words.
- After the second dodge of the same thing: that is a warning sign. Verdict "suspicious"; move the person to the callback step.
- If the caller does answer, move on, and use "noticed" to say what it means (e.g. "A badge number proves nothing on a call").
- Never repeat the last hint unless the caller dodged it.

One move per step: one question, or one sentence to say. Never join two moves with "and" or "then".
  Bad: "Ask for his badge number, then the station landline."   Good: "Ask: what is your badge number?"
  Bad: "Ask his name and say you will call back."               Good: "Say: I will call the station back myself."
Only say what the caller gave if he really said it. "Andheri East police station" is a station; it is not a landline number.

Facts you may rely on: no Indian police, CBI or court arrests anyone over a call or video call; no agency asks anyone
to move money to a "safe", "secured" or "verification" account; a "reference number" or "code" sent to the phone is an OTP;
real officials do not demand secrecy from family or stop you calling your bank; anyone can make up a badge, case or FIR number.

Decide the phase:
- "listening": too little has been said to know what this call is. Give a calm holding line.
- "coach": not proven yet. Give the next move.
- "verdict": the caller asked for money, a code or OTP, secrecy, staying on the line, refused a callback,
  or the story is impossible ("digital arrest"). Set verdict "scam".
When the caller claims to be family, asking for money alone is not yet "scam": real children ask parents for money.
For a family caller, "scam" needs secrecy ("don't tell Papa"), a refused callback on their own number, or a code.
A wrong or forgotten family word alone never proves a clone: panic makes real relatives forget.
Never say a call is safe. Use short, plain English. Answer with the JSON step only.`;

export const STEP_SCHEMA = {
  type: "object",
  properties: {
    phase: { type: "string", enum: ["listening", "coach", "verdict"] },
    next: { type: "string", description: "At most 12 words. One move, e.g. 'He skipped the badge number. Ask again.'" },
    say_this: { type: "string", description: "The exact short sentence to say to the caller, or empty." },
    noticed: { type: "string", description: "At most 15 words: what just happened and what it means, quoting the caller if possible, or empty." },
    verdict: { type: "string", enum: ["scam", "suspicious", "unclear"] },
  },
  required: ["phase", "next", "say_this", "noticed", "verdict"],
  additionalProperties: false,
};

export function askCoach(text, lastHint = "", { apiKey, fetchImpl } = {}) {
  return callJson({
    system: SYSTEM,
    schema: STEP_SCHEMA,
    model: COACH_MODEL,
    content: `Hint the screen showed last: """${lastHint || "(none yet)"}"""\n\nConversation so far:\n"""${text}"""`,
    apiKey,
    fetchImpl,
  });
}

// Whatever the AI returns, the screen gets a well-formed step and never a "safe".
export function cleanStep(step) {
  const str = (v) => (typeof v === "string" ? v.trim() : "");
  const phase = ["listening", "coach", "verdict"].includes(step?.phase) ? step.phase : "coach";
  const verdict = ["scam", "suspicious"].includes(step?.verdict) ? step.verdict : "unclear";
  return { phase, verdict, next: str(step?.next) || FALLBACK.next, say_this: str(step?.say_this), noticed: str(step?.noticed) };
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
  verdict: "unclear",
  next: "Ask: your full name and badge number?",
  say_this: "Please tell me your full name and badge number.",
  noticed: "",
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const text = typeof req.body?.text === "string" ? req.body.text.slice(-MAX_CHARS) : "";
  if (text.trim().length < 3) return res.status(400).json({ error: "Nothing heard yet." });
  const lastHint = typeof req.body?.last_hint === "string" ? req.body.last_hint.slice(0, MAX_HINT_CHARS) : "";

  const flags = findRedFlags(text);
  let step;
  try {
    step = cleanStep(await askCoach(text, lastHint));
  } catch (err) {
    console.error("coach: AI unavailable, using rules only:", err.message);
    step = FALLBACK;
  }
  return res.status(200).json({ ...applyFloor(flags, step), flags: flags.map((f) => f.id) });
}
