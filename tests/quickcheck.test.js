import { test } from "node:test";
import assert from "node:assert/strict";
import { quickVerdict, QUESTIONS } from "../public/lib/quickcheck.js";

test("fake police asking for money is a scam", () => {
  const r = quickVerdict({ authority: "yes", isolation: "no", demand: "yes" });
  assert.equal(r.verdict, "scam");
  assert.equal(r.tricks.length, 2);
});

test("being told to keep it secret is enough to hang up", () => {
  assert.equal(quickVerdict({ authority: "no", isolation: "yes", demand: "no" }).verdict, "scam");
});

test("an official-sounding caller alone is suspicious, not safe", () => {
  assert.equal(quickVerdict({ authority: "yes", isolation: "no", demand: "no" }).verdict, "suspicious");
});

test("not sure is treated with caution", () => {
  assert.equal(quickVerdict({ authority: "unsure", isolation: "no", demand: "no" }).verdict, "suspicious");
});

test("all no never says the call is safe", () => {
  const r = quickVerdict({ authority: "no", isolation: "no", demand: "no" });
  assert.equal(r.verdict, "unclear");
  assert.doesNotMatch(r.headline + r.why, /\bsafe\b/i);
});

test("there are exactly three questions, each short enough to read under stress", () => {
  assert.equal(QUESTIONS.length, 3);
  for (const q of QUESTIONS) assert.ok(q.ask.length < 80, q.id);
});

test("an official-sounding caller marks the result for the call-the-station check", () => {
  assert.equal(quickVerdict({ authority: "yes", isolation: "yes", demand: "no" }).police, true);
  assert.equal(quickVerdict({ authority: "no", isolation: "yes", demand: "no" }).police, false);
});
