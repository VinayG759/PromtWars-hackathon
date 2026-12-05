// POST /api/voice   body: raw audio bytes (content-type audio/wav, audio/mpeg, audio/ogg ...)
// Answers one question: was this voice made by an AI voice generator?
// Claude cannot hear audio, so two providers listen, in parallel:
//   - ElevenLabs watermark: ElevenLabs hides an inaudible mark in the speech it generates and its
//     content-provenance API reads it back, naming the model and date. Found = proof. Absent = proves nothing.
//   - AI or Not: a general classifier for AI voices from any generator. Answers "ai" or "human" with a confidence.
// An AI verdict from either one wins. "human" comes only from the classifier and always carries the reminder
// that a real person can still be a scammer. When we cannot tell, the answer is "unclear".
// Every path ends in an answer within the deadline.

const WATERMARK_URL = "https://api.elevenlabs.io/v1/content-provenance/watermark";
const AIORNOT_URL = "https://api.aiornot.com/v1/reports/voice";
const MAX_BYTES = 2 * 1024 * 1024;
const DEADLINE_MS = 50_000; // the function must answer before the platform stops it
const HUMAN_NOTE = "The voice sounds human. A real person can still be a scammer.";

const EXTENSIONS = {
  "audio/wav": "wav", "audio/x-wav": "wav", "audio/wave": "wav",
  "audio/mpeg": "mp3", "audio/mp3": "mp3",
  "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac",
  "audio/ogg": "ogg", "audio/flac": "flac", "audio/x-flac": "flac", "audio/webm": "webm",
};

export function extensionFor(contentType = "") {
  return EXTENSIONS[contentType.split(";")[0].trim().toLowerCase()] || "wav";
}

const unclear = (provider, reason, extra = {}) => ({ verdict: "unclear", score: null, provider, reason, ...extra });

// Each provider's answer, turned into one signal.
export function verdictFromWatermark(result) {
  const provider = "elevenlabs_watermark";
  if (result?.is_detected === true) {
    const model = result.details?.model || "an AI voice model";
    const date = result.details?.generated_at ? ` on ${result.details.generated_at.slice(0, 10)}` : "";
    return { verdict: "ai_voice", score: 1, provider, label: `Made with ${model}${date}`, details: result.details || null };
  }
  return unclear(provider, "no AI watermark found. This does not prove the voice is real");
}

export function verdictFromAiOrNot(result) {
  const provider = "aiornot";
  const verdict = result?.report?.verdict;
  const confidence = result?.report?.confidence;
  const score = typeof confidence === "number" ? Math.min(1, Math.max(0, confidence)) : null;
  const pct = score == null ? "" : ` (${Math.round(score * 100)}% confident)`;
  if (verdict === "ai") return { verdict: "ai_voice", score, provider, label: `AI-generated voice detected${pct}` };
  if (verdict === "human") return { verdict: "human", score, provider, label: `Sounds like a real voice${pct}` };
  return unclear(provider, `classifier answer ${verdict || "missing"}`);
}

function upload(audio, contentType) {
  const form = new FormData();
  form.append("file", new Blob([audio], { type: contentType }), `call.${extensionFor(contentType)}`);
  return form;
}

async function checkWatermark(audio, { apiKey, contentType, fetchImpl, signal }) {
  const res = await fetchImpl(WATERMARK_URL, { method: "POST", headers: { "xi-api-key": apiKey }, body: upload(audio, contentType), signal });
  if (!res.ok) throw new Error(`watermark check failed: ${res.status}`);
  return verdictFromWatermark(await res.json());
}

async function checkAiOrNot(audio, { apiKey, contentType, fetchImpl, signal }) {
  const res = await fetchImpl(AIORNOT_URL, { method: "POST", headers: { Authorization: `Bearer ${apiKey}` }, body: upload(audio, contentType), signal });
  if (!res.ok) throw new Error(`AI or Not check failed: ${res.status}`);
  return verdictFromAiOrNot(await res.json());
}

const PROVIDERS = [
  { name: "elevenlabs_watermark", check: checkWatermark, key: "elevenlabs" },
  { name: "aiornot", check: checkAiOrNot, key: "aiornot" },
];

// Run one provider; any failure becomes an "unclear" signal so the other can still answer.
async function runProvider({ name, check }, audio, apiKey, opts) {
  if (!apiKey) return unclear(name, "not configured");
  try {
    return await check(audio, { ...opts, apiKey });
  } catch (err) {
    const timedOut = err.name === "TimeoutError" || err.name === "AbortError";
    return unclear(name, timedOut ? "took too long" : "failed", { detail: err.message });
  }
}

// The stronger alarm wins: any ai_voice, then a classifier "human", then unclear.
export function combineSignals(signals) {
  const ai = signals.filter((s) => s.verdict === "ai_voice");
  if (ai.length) {
    return {
      verdict: "ai_voice",
      score: Math.max(...ai.map((s) => s.score ?? 0)),
      provider: ai.map((s) => s.provider).join("+"),
      label: ai.map((s) => s.label).join(". "),
    };
  }
  const human = signals.find((s) => s.verdict === "human");
  if (human) return { verdict: "human", score: human.score, provider: human.provider, label: human.label, note: HUMAN_NOTE };
  return {
    verdict: "unclear", score: null, provider: signals.map((s) => s.provider).join("+"),
    reason: signals.map((s) => `${s.provider}: ${s.reason}`).join("; "),
  };
}

export async function detectVoice(audio, {
  keys = { elevenlabs: process.env.ELEVENLABS_API_KEY, aiornot: process.env.AIORNOT_API_KEY },
  contentType = "audio/wav",
  fetchImpl = fetch,
  deadlineMs = DEADLINE_MS,
  now = Date.now,
} = {}) {
  const start = now();
  const opts = { contentType, fetchImpl, signal: AbortSignal.timeout(deadlineMs) };
  const signals = await Promise.all(PROVIDERS.map((p) => runProvider(p, audio, keys[p.key], opts)));
  return { ...combineSignals(signals), signals, ms: now() - start };
}

class TooLarge extends Error {}

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw new TooLarge();
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

const TOO_LONG = { error: "Recording too long. Send about 10 seconds." };

// Vercel parses req.body lazily; we never touch it and read the raw stream instead.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  if (Number(req.headers?.["content-length"]) > MAX_BYTES) return res.status(413).json(TOO_LONG);

  let audio;
  try {
    audio = await readBody(req, MAX_BYTES);
  } catch (err) {
    if (err instanceof TooLarge) return res.status(413).json(TOO_LONG);
    throw err;
  }
  if (audio.length < 1000) return res.status(400).json({ error: "No recording received." });

  const out = await detectVoice(audio, { contentType: req.headers?.["content-type"] || "audio/wav" });
  const signals = out.signals.map(({ detail, ...signal }) => {
    if (detail) console.error("voice:", signal.provider, signal.reason, "-", detail);
    return signal;
  });
  return res.status(200).json({ ...out, signals });
}
