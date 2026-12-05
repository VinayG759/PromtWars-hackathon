// POST /api/voice   body: raw audio bytes (content-type audio/wav, audio/ogg, audio/mpeg, audio/mp4 ...)
// Answers one question: does this voice sound AI-generated?
// Claude cannot hear audio, so Reality Defender does the listening:
//   1. ask for a presigned upload URL, 2. PUT the bytes there, 3. poll for the result.
// Every path ends in an answer within the deadline. When we cannot tell, the answer is "unclear", never "human".
// A "human" verdict only means the voice is not synthetic: a real person can still be a scammer.

const BASE_URL = "https://api.prd.realitydefender.xyz";
const MAX_BYTES = 2 * 1024 * 1024;
const DEADLINE_MS = 50_000; // Vercel stops the function at 60 s; leave room to answer
const POLL_MS = 2_000;
const IN_PROGRESS = new Set(["ANALYZING", "DOWNLOADING"]);

// Reality Defender picks the decoder from the file extension.
const EXTENSIONS = {
  "audio/wav": "wav", "audio/x-wav": "wav", "audio/wave": "wav",
  "audio/mpeg": "mp3", "audio/mp3": "mp3",
  "audio/mp4": "m4a", "audio/x-m4a": "m4a", "audio/aac": "aac",
  "audio/ogg": "ogg", "audio/flac": "flac", "audio/x-flac": "flac",
  "audio/webm": "webm", // not on Reality Defender's documented list; kept so the provider's answer shows up as "unclear"
};

export function extensionFor(contentType = "") {
  return EXTENSIONS[contentType.split(";")[0].trim().toLowerCase()] || "wav";
}

const unclear = (reason, extra = {}) => ({ verdict: "unclear", score: null, provider: "reality_defender", reason, ms: 0, ...extra });

export function verdictFromResult(result) {
  const raw = result?.resultsSummary?.status || result?.overallStatus || "";
  const status = raw === "FAKE" ? "MANIPULATED" : raw;
  const final = result?.resultsSummary?.metadata?.finalScore;
  const score = typeof final === "number" ? Math.min(1, Math.max(0, final / 100)) : null;
  if (status === "MANIPULATED") return { verdict: "ai_voice", score, provider: "reality_defender", status };
  if (status === "AUTHENTIC") {
    return { verdict: "human", score, provider: "reality_defender", status, note: "The voice sounds human. A real person can still be a scammer." };
  }
  return { ...unclear(`provider status ${status || "missing"}`), score, status };
}

// Upload the audio and wait for the verdict, giving up at the deadline.
export async function detectVoice(audio, {
  apiKey = process.env.REALITY_DEFENDER_API_KEY,
  contentType = "audio/wav",
  fetchImpl = fetch,
  deadlineMs = DEADLINE_MS,
  pollMs = POLL_MS,
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  now = Date.now,
} = {}) {
  if (!apiKey) return unclear("voice check is not configured");
  const start = now();
  const left = () => deadlineMs - (now() - start);
  const call = async (url, opts) => {
    const res = await fetchImpl(url, { ...opts, signal: AbortSignal.timeout(Math.max(1, left())) });
    if (!res.ok) throw new Error(`${opts.method || "GET"} ${new URL(url).pathname} failed: ${res.status}`);
    return res;
  };
  const auth = { "X-API-KEY": apiKey };

  try {
    const signed = await (await call(`${BASE_URL}/api/files/aws-presigned`, {
      method: "POST",
      headers: { ...auth, "content-type": "application/json" },
      body: JSON.stringify({ fileName: `call.${extensionFor(contentType)}` }),
    })).json();
    const uploadUrl = signed?.response?.signedUrl;
    const requestId = signed?.requestId;
    if (!uploadUrl || !requestId) return unclear("provider returned no upload URL");

    await call(uploadUrl, { method: "PUT", headers: { "content-type": "application/octet-stream" }, body: audio });

    while (left() > 0) {
      const result = await (await call(`${BASE_URL}/api/media/users/${requestId}`, { method: "GET", headers: auth })).json();
      const status = result?.resultsSummary?.status || result?.overallStatus;
      if (status && !IN_PROGRESS.has(status)) return { ...verdictFromResult(result), ms: now() - start };
      if (left() <= pollMs) break;
      await sleep(pollMs);
    }
    return unclear("voice check took too long", { ms: now() - start });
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

// Vercel parses req.body lazily; we never touch it and read the raw stream instead.
export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Use POST" });
  if (Number(req.headers?.["content-length"]) > MAX_BYTES) return res.status(413).json({ error: "Recording too long. Send about 10 seconds." });

  let audio;
  try {
    audio = await readBody(req, MAX_BYTES);
  } catch (err) {
    if (err instanceof TooLarge) return res.status(413).json({ error: "Recording too long. Send about 10 seconds." });
    throw err;
  }
  if (audio.length < 1000) return res.status(400).json({ error: "No recording received." });

  const out = await detectVoice(audio, { contentType: req.headers?.["content-type"] });
  if (out.detail) console.error("voice:", out.reason, "-", out.detail);
  const { detail, ...body } = out;
  return res.status(200).json(body);
}
