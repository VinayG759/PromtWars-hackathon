import { test } from "node:test";
import assert from "node:assert/strict";
import Pause, { shouldCheck, decide, check, QUESTIONS, TEXT, DEFAULT_THRESHOLD, formatAmount } from "../public/sdk/pause-check.js";

const allText = (r) => `${r.title} ${r.lines.join(" ")}`;

test("checks only a new payee at or above the threshold", () => {
  assert.equal(DEFAULT_THRESHOLD, 10000);
  assert.equal(shouldCheck({ amount: 85000, newPayee: true }), true);
  assert.equal(shouldCheck({ amount: 10000, newPayee: true }), true);
  assert.equal(shouldCheck({ amount: 9999, newPayee: true }), false);
  assert.equal(shouldCheck({ amount: 85000, newPayee: false }), false);
});

test("the threshold can be changed, and bad input never triggers a check", () => {
  assert.equal(shouldCheck({ amount: 3000, newPayee: true, threshold: 2000 }), true);
  assert.equal(shouldCheck({ amount: 3000, newPayee: true, threshold: 5000 }), false);
  assert.equal(shouldCheck({ amount: "85000", newPayee: true }), true);
  assert.equal(shouldCheck({ amount: "lots", newPayee: true }), false);
  assert.equal(shouldCheck(), false);
});

test("being asked for the money stops the payment at once", () => {
  const r = decide({ askedForMoney: true });
  assert.equal(r.state, "stop");
  assert.equal(r.proceed, false);
  assert.equal(r.reason, "asked_for_money");
  assert.equal(r.title, "Stop. Do not pay.");
});

test("being told to hurry or keep it secret is enough to stop", () => {
  const r = decide({ askedForMoney: false, rushedOrSecret: true });
  assert.equal(r.state, "stop");
  assert.equal(r.reason, "rushed_or_secret");
  assert.equal(decide({ askedForMoney: true, rushedOrSecret: true }).reason, "both");
});

test("two no answers let the payment continue, but never call it safe", () => {
  const r = decide({ askedForMoney: false, rushedOrSecret: false });
  assert.equal(r.state, "continue");
  assert.equal(r.proceed, true);
  assert.equal(r.title, "Payment would continue.");
  assert.doesNotMatch(allText(r), /\bsafe/i);
});

test("nothing is decided until the questions are answered", () => {
  assert.equal(decide({}).state, "pending");
  assert.equal(decide({ askedForMoney: false }).state, "pending");
  assert.equal(decide().proceed, null);
});

test("the stop advice sends the person to call back on a saved number, and to 1930 if paid", () => {
  const r = decide({ askedForMoney: true });
  assert.match(allText(r), /number saved in your phone, never the number they give you/);
  assert.match(allText(r), /1930/);
});

test("the family word line appears only when a family word is set, and the word itself is never shown", () => {
  assert.ok(!decide({ askedForMoney: true }).lines.includes(TEXT.familyWord));
  assert.ok(!decide({ askedForMoney: true, familyWord: "  " }).lines.includes(TEXT.familyWord));
  const r = decide({ askedForMoney: true, familyWord: "mango-rickshaw" });
  assert.ok(r.lines.includes(TEXT.familyWord));
  assert.doesNotMatch(allText(r), /mango/);
  assert.ok(!decide({ askedForMoney: false, rushedOrSecret: false, familyWord: "mango" }).lines.includes(TEXT.familyWord));
});

test("no text anywhere in the kit says safe", () => {
  const every = [...QUESTIONS.map((q) => q.text), ...Object.values(TEXT)].join(" ");
  assert.doesNotMatch(every, /\bsafe/i);
});

test("the questions use the approved wording and stay short", () => {
  assert.equal(QUESTIONS[0].text, "Did someone ask you for this money, by call, message or voice note?");
  assert.equal(QUESTIONS[1].text, "Are you being told to keep it secret, or to hurry?");
  for (const q of QUESTIONS) assert.ok(q.text.split(/\s+/).length <= 14, q.text);
});

test("amounts are shown in rupees, Indian style", () => {
  assert.match(formatAmount(85000), /85,000/);
  assert.equal(formatAmount("x"), "");
});

test("check() refuses to run without a page instead of silently letting money through", async () => {
  await assert.rejects(() => check({ amount: 85000, newPayee: true }), /browser page/);
  assert.equal(Pause.check, check);
  assert.equal(Pause.shouldCheck, shouldCheck);
});
