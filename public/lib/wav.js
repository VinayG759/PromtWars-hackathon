// Turn a browser recording (webm/opus from MediaRecorder) into a small 16 kHz mono 16-bit WAV.
// Voice-detection services accept WAV but not webm, and 16 kHz mono keeps 12 s under ~400 KB.

export const TARGET_RATE = 16000;

// Average all channels into one, then resample with linear interpolation.
export function toMono16k(channels, sourceRate, maxSeconds = 12) {
  const length = channels[0].length;
  const mono = new Float32Array(length);
  for (const ch of channels) for (let i = 0; i < length; i++) mono[i] += ch[i] / channels.length;

  const ratio = sourceRate / TARGET_RATE;
  const outLength = Math.floor(length / ratio);
  const keep = Math.min(outLength, maxSeconds * TARGET_RATE);
  const start = outLength - keep; // keep the most recent audio
  const out = new Float32Array(keep);
  for (let i = 0; i < keep; i++) {
    const pos = (start + i) * ratio;
    const j = Math.floor(pos);
    const frac = pos - j;
    const a = mono[j] ?? 0;
    const b = mono[j + 1] ?? a;
    out[i] = a + (b - a) * frac;
  }
  return out;
}

// Encode float samples (-1..1) as a 16-bit PCM WAV file.
export function encodeWav(samples, rate = TARGET_RATE) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buffer);
  const text = (offset, s) => { for (let i = 0; i < s.length; i++) v.setUint8(offset + i, s.charCodeAt(i)); };
  text(0, "RIFF"); v.setUint32(4, 36 + samples.length * 2, true); text(8, "WAVE");
  text(12, "fmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  text(36, "data"); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(buffer);
}

// Browser only: decode a recorded Blob and return a WAV Blob.
export async function blobToWav(blob, maxSeconds = 12) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)();
  try {
    const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
    const channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
    return new Blob([encodeWav(toMono16k(channels, audio.sampleRate, maxSeconds))], { type: "audio/wav" });
  } finally {
    ctx.close();
  }
}
