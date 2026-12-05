// Reality test for the voice check, outside the web app.
// Usage: node --env-file=.env tools/probe-voice.mjs <audiofile> [more files...]
// Prints the verdict, score and time for each file. The key is never printed.

import { readFile } from "node:fs/promises";
import { extname, basename } from "node:path";
import { detectVoice } from "../api/voice.js";

const TYPES = { ".wav": "audio/wav", ".mp3": "audio/mpeg", ".m4a": "audio/mp4", ".aac": "audio/aac", ".ogg": "audio/ogg", ".flac": "audio/flac", ".webm": "audio/webm" };

const files = process.argv.slice(2);
if (!files.length) {
  console.error("Usage: node --env-file=.env tools/probe-voice.mjs <audiofile> [more files...]");
  process.exit(1);
}
if (!process.env.REALITY_DEFENDER_API_KEY) {
  console.error("REALITY_DEFENDER_API_KEY is empty in .env");
  process.exit(1);
}

for (const file of files) {
  const audio = await readFile(file);
  const contentType = TYPES[extname(file).toLowerCase()] || "audio/wav";
  const out = await detectVoice(audio, { contentType, deadlineMs: 120_000 });
  const score = out.score == null ? "-" : out.score.toFixed(2);
  console.log(`${basename(file)} (${(audio.length / 1024).toFixed(0)} KB, ${contentType}): ${out.verdict}  score ${score}  status ${out.status || "-"}  ${out.ms} ms${out.reason ? `  reason: ${out.reason}` : ""}${out.detail ? ` (${out.detail})` : ""}`);
}
