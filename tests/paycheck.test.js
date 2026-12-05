import { test } from "node:test";
import assert from "node:assert/strict";
import { PAY_QUESTIONS, payVerdict } from "../public/lib/paycheck.js";

test("a payment asked for on a call is stopped at once", () => {
  assert.equal(payVerdict({ asked: "yes" }).state, "stop");
});

test("being told to hurry or keep it secret is enough to stop", () => {
  assert.equal(payVerdict({ asked: "no", pressure: "yes" }).state, "stop");
});

test("two no answers let the payment continue, but never call it safe", () => {
  const v = payVerdict({ asked: "no", pressure: "no" });
  assert.equal(v.state, "continue");
  assert.doesNotMatch(`${v.title} ${v.detail}`, /\bsafe\b/i);
});

test("nothing is decided until the questions are answered", () => {
  assert.equal(payVerdict({}).state, "pending");
  assert.equal(payVerdict({ asked: "no" }).state, "pending");
});

test("the stop advice sends the person to call back on a saved number", () => {
  const v = payVerdict({ asked: "yes" });
  assert.match(v.title, /Do not pay/);
  assert.match(v.detail, /number saved in your phone/);
});

test("there are two short questions", () => {
  assert.equal(PAY_QUESTIONS.length, 2);
  for (const q of PAY_QUESTIONS) assert.ok(q.ask.split(/\s+/).length <= 14, q.ask);
});
