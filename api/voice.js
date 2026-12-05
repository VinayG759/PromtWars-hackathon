// POST /api/voice   body: raw audio bytes (content-type audio/wav, audio/mpeg, audio/ogg ...)
// Answers one question: was this voice made by an AI voice generator?
// Claude cannot hear audio. ElevenLabs embeds an inaudible watermark in the speech it generates,
// and its content-provenance API reads it back, naming the model and the date the audio was made.
// The watermark proves "AI-made" when found. Its absence proves nothing (other tools leave no watermark,
// and a phone line may damage it), so "not detected" is "unclear", never "human".
// Every path ends in an answer within the deadline.

const WATERMARK_URL = "https://api.elevenlabs.io/v1/content-provenance/watermark";
const MAX_BYTES = 2 * 1024 * 1024;
const DEADLINE_MS = 50_000; // the function must answer before the platform stops it

const EXTENSIONS = {
  "audio/wav": "wav", "audio/x-wav": "wav", "audio/wave": "wav",
  "audio/mpeg": "mp3", "audio/mp3": "mp3",
  "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac",
  "audio/ogg": "ogg", "audio/flac": "flac", "audio/x-flac": "flac", "audio/webm": "webm",
};

export function extensionFor(contentType = "") {
  return EXTENSIONS[contentType.split(";")[0].trim().toLowerCase()] || "wav";
}

const unclear = (reason, extra = {}) => ({ verdict: "unclear", score: null, provider: "elevenlabs_watermark", reason, ...extra });

// Turn the provider's answer into what the screen shows.
export function verdictFromWatermark(result) {
  if (result?.is_detected === true) {
    const model = result.details?.model || "an AI voice model";
    const date = result.details?.generated_at ? ` on ${result.details.generated_at.slice(0, 10)}` : "";
    return { verdict: "ai_voice", score: 1, provider: "elevenlabs_watermark", label: `Made with ${model}${date}`, details: result.details || null };
  }
  return unclear("no AI watermark found. This does not prove the voice is real");
}

// One provider today. A second (e.g. a general AI-voice classifier) would be another function like this one,
// and detectVoice would run both and take the stronger alarm.
async function checkWatermark(audio, { apiKey, contentType, fetchImpl, signal }) {
  const form = new FormData();
  form.append("file", new Blob([audio], { type: contentType }), `call.${extensionFor(contentType)}`);
  const res = await fetchImpl(WATERMARK_URL, { method: "POST", headers: { "xi-api-key": apiKey }, body: form, signal });
  if (!res.ok) throw new Error(`watermark check failed: ${res.status}`);
  return verdictFromWatermark(await res.json());
}

export async function detectVoice(audio, {
  apiKey = process.env.ELEVENLABS_API_KEY,
  contentType = "audio/wav",
  fetchImpl = fetch,
  deadlineMs = DEADLINE_MS,
  now = Date.now,
} = {}) {
  const start = now();
  if (!apiKey) return unclear("voice check is not configured", { ms: 0 });
  try {
    const out = await checkWatermark(audio, { apiKey, contentType, fetchImpl, signal: AbortSignal.timeout(deadlineMs) });
    return { ...out, ms: now() - start };
  } catch (err) {
    const timedOut = err.name === "TimeoutError" || err.name === "AbortError";
    return unclear(timedOut ? "voice check took too long" : "voice check failed", { ms: now() - start, detail: err.message });
  }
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
  const { detail, ...body } = out;
  if (detail) console.error("voice:", out.reason, "-", detail);
  return res.status(200).json(body);
}
