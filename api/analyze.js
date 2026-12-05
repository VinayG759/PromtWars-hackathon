// POST /api/analyze  { text: "what the caller said" }
// Returns one verdict the frightened person can act on: what is happening, why, and what to do now.
// Two layers: the instant red-flag rules (always run) and Claude reading the whole conversation.
// The rules are a floor: Claude can raise the alarm, never lower it below what the rules found.

import { findRedFlags, verdictFromFlags } from "../public/lib/redflags.js";

const MODEL = "claude-haiku-5-5";
const MAX_CHARS = 6000;
const LEVEL = { unclear: 0, suspicious: 1, scam: 2 };

const SYSTEM = `You protect people in India who are on a phone or video call right now and may be talking to a scammer.
The person is scared, rushed and may not be comfortable with technology. They read your answer in seconds.
You receive a transcript of what the caller said (speech-to-text, may have errors, may mix Hindi and English).

Focus: digital arrest and fake police / CBI / customs / courier / TRAI / bank-official calls.
Facts you may rely on: no Indian police, CBI, ED or court arrests anyone over a video call; "digital arrest" does not exist;
no agency asks citizens to transfer money to a "safe" or "verification" account; real officials do not demand secrecy from family;
if money was already sent, call 1930 (national cybercrime helpline) or report at cybercrime.gov.in immediately.

Rules:
- Never tell the person a call is safe. If you cannot tell, say so and tell them to verify by calling back on a number they already have.
- Use short, plain English. No jargon. Speak to the person directly ("you").
- Quote the caller's own words when you point out a trick. Order tricks from most dangerous to least.
- Look past the wording: name disguised requests (a 'reference number' or 'verification code' is an OTP; a 'temporary', 'refundable' or 'secured' account is the theft) and manipulation (posing as a helper, blocking you from your bank or family).
- If the caller offers a badge number, ID card, case or FIR number, point out that anyone can make these up and that they prove nothing on a call; the only real check is calling the station back on a number the person finds themselves.
- Always call the report_verdict tool exactly once.`;

const TOOL = {
  name: "report_verdict",
  description: "Report the verdict for the person on the call.",
  input_schema: {
    type: "object",
    properties: {
      verdict: { type: "string", enum: ["scam", "suspicious", "unclear"] },
      scam_type: { type: "string", enum: ["digital_arrest", "fake_police", "fake_courier", "fake_bank", "other", "none"] },
      headline: { type: "string", description: "At most 8 words, e.g. 'Hang up. This is a scam.'" },
      why: { type: "string", description: "One plain sentence: the single biggest reason." },
      tricks: {
        type: "array",
        maxItems: 5,
        items: {
          type: "object",
          properties: {
            quote: { type: "string", description: "Short quote of what the caller said." },
            truth: { type: "string", description: "One sentence: why this proves it is a scam." },
          },
          required: ["quote", "truth"],
        },
      },
      say_this: { type: "string", description: "One short sentence the person can say before hanging up, or empty." },
    },
    required: ["verdict", "scam_type", "headline", "why", "tricks", "say_this"],
  },
};

export async function askClaude(text, { apiKey = process.env.ANTHROPIC_API_KEY, fetchImpl = fetch } = {}) {
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not set");
  const res = await fetchImpl("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: 600,
      system: SYSTEM,
      tools: [TOOL],
      tool_choice: { type: "tool", name: TOOL.name },
      messages: [{ role: "user", content: `Transcript of the caller:\n"""${text}"""` }],
    }),
  });
  if (!res.ok) throw new Error(`Claude request failed: ${res.status}`);
  const data = await res.json();
  const call = (data.content || []).find((block) => block.type === "tool_use");
  if (!call) throw new Error("Claude returned no verdict");
  return call.input;
}

// Merge the AI verdict with the rule floor into what the screen shows.
export function combine(flags, ai) {
  const ruleVerdict = verdictFromFlags(flags);
  if (!ai) {
    return {
      verdict: ruleVerdict,
      scam_type: flags.some((f) => f.id === "video_arrest") ? "digital_arrest" : flags.length ? "fake_police" : "none",
      headline: ruleVerdict === "scam" ? "Hang up. This is a scam." : ruleVerdict === "suspicious" ? "Be careful. Check before you act." : "Not sure yet. Verify first.",
      why: flags[0]?.truth || "Call the person or office back on a number you already have before doing anything.",
      tricks: flags.slice(0, 3).map((f) => ({ quote: f.trick, truth: f.truth })),
      say_this: ruleVerdict === "unclear" ? "" : "I will call your office back myself.",
      source: "rules",
    };
  }
  const verdict = LEVEL[ai.verdict] >= LEVEL[ruleVerdict] ? ai.verdict : ruleVerdict;
  return { ...ai, verdict, source: "ai" };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  const text = typeof req.body?.text === "string" ? req.body.text.slice(0, MAX_CHARS) : "";
  if (text.trim().length < 3) return res.status(400).json({ error: "Tell me what the caller said." });

  const flags = findRedFlags(text);
  let ai = null;
  try {
    ai = await askClaude(text);
  } catch (err) {
    console.error("analyze: AI unavailable, using rules only:", err.message);
  }
  return res.status(200).json({ ...combine(flags, ai), flags: flags.map((f) => f.id) });
}
