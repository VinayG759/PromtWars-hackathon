import { test } from "node:test";
import assert from "node:assert/strict";
import { validateWord, normaliseWord, adviceFor, ASK } from "../public/lib/codeword.js";

test("spaces, case and hyphens do not matter", () => {
  assert.equal(normaliseWord(" Mango-Rickshaw "), normaliseWord("mango rickshaw"));
});

test("short or common words are refused with a reason", () => {
  assert.equal(validateWord("abc").ok, false);
  assert.equal(validateWord("Password").ok, false);
  assert.match(validateWord("family").reason, /guess/);
  assert.equal(validateWord("mango-rickshaw").ok, true);
});

test("a forgotten word never concludes it is a clone: it sends the person to call back and to 112", () => {
  const a = adviceFor("failed");
  assert.match(a.detail, /call them back/i);
  assert.match(a.detail, /112/);
  assert.doesNotMatch(a.title + a.detail, /clone|fake/i);
});

test("even the right word is not a green light to pay", () => {
  const a = adviceFor("said");
  assert.match(a.detail, /call them back/i);
  assert.doesNotMatch(a.title + a.detail, /\bsafe\b/i);
});

test("unknown outcomes fall back to the cautious advice", () => {
  assert.deepEqual(adviceFor("whatever"), adviceFor("failed"));
  assert.match(ASK, /family word/);
});
