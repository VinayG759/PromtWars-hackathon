// Reality test for the voice check, outside the web app.
// Usage: node --env-file=.env tools/probe-voice.mjs <audiofile> [more files...]
// Prints the combined verdict and each provider's signal, with time, for each file. The key is never printed.

import { readFile } from "node:fs/promises";
import { extname, basename } from "node:path";
import { detectVoice } from "../api/voice.js";

const TYPES = { ".wav": "audio/wav", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".aac": "audio/aac", ".ogg": "audio/ogg", ".flac": "audio/flac", ".webm": "audio/webm" };

const files = process.argv.slice(2);
if (!files.length) {
  console.error("Usage: node --env-file=.env tools/probe-voice.mjs <audiofile> [more files...]");
  process.exit(1);
}
if (!process.env.ELEVENLABS_API_KEY && !process.env.AIORNOT_API_KEY) {
  console.error("ELEVENLABS_API_KEY and AIORNOT_API_KEY are both empty in .env");
  process.exit(1);
}

for (const file of files) {
  const audio = await readFile(file);
  const contentType = TYPES[extname(file).toLowerCase()] || "audio/wav";
  const out = await detectVoice(audio, { contentType, deadlineMs: 120_000 });
  console.log(`${basename(file)} (${(audio.length / 1024).toFixed(0)} KB, ${contentType}): ${out.verdict}  ${out.label || out.reason}  ${out.ms} ms`);
  for (const s of out.signals) {
    const score = s.score == null ? "-" : s.score.toFixed(2);
    console.log(`  ${s.provider}: ${s.verdict}  score ${score}  ${s.label || s.reason}${s.detail ? ` (${s.detail})` : ""}`);
  }
}
