import { test } from "node:test";
import assert from "node:assert/strict";
import { toMono16k, encodeWav, TARGET_RATE } from "../public/lib/wav.js";

test("stereo 48 kHz becomes mono 16 kHz", () => {
  const left = new Float32Array(48000).fill(0.5);
  const right = new Float32Array(48000).fill(-0.5);
  const out = toMono16k([left, right], 48000);
  assert.equal(out.length, TARGET_RATE);
  assert.ok(Math.abs(out[100]) < 1e-6, "channels averaged");
});

test("only the most recent seconds are kept", () => {
  const ch = new Float32Array(16000 * 30);
  ch.fill(1, 16000 * 25); // last 5 s are loud
  const out = toMono16k([ch], 16000, 10);
  assert.equal(out.length, 16000 * 10);
  assert.equal(out[out.length - 1], 1);
  assert.equal(out[0], 0);
});

test("WAV header is valid 16-bit mono PCM", () => {
  const wav = encodeWav(new Float32Array([0, 1, -1, 2]));
  const v = new DataView(wav.buffer);
  const tag = (o) => String.fromCharCode(...wav.slice(o, o + 4));
  assert.equal(tag(0), "RIFF");
  assert.equal(tag(8), "WAVE");
  assert.equal(v.getUint16(22, true), 1);
  assert.equal(v.getUint32(24, true), TARGET_RATE);
  assert.equal(v.getUint32(40, true), 8);
  assert.equal(v.getInt16(46, true), 32767);
  assert.equal(v.getInt16(48, true), -32768);
  assert.equal(v.getInt16(50, true), 32767, "clipped");
});
