import { test } from "node:test";
import assert from "node:assert/strict";
import { STEPS, FIELDS, reportText } from "../public/lib/recovery.js";

test("calling 1930 is the very first step", () => {
  assert.equal(STEPS[0].id, "call1930");
  assert.equal(STEPS[0].action.href, "tel:1930");
});

test("the steps cover bank, online complaint, proof and the recovery-scam warning", () => {
  const ids = STEPS.map((s) => s.id);
  for (const id of ["bank", "online", "evidence", "stop"]) assert.ok(ids.includes(id), id);
  assert.match(STEPS.find((s) => s.id === "stop").detail, /recover/i);
});

test("the report lists only what the person filled in", () => {
  const text = reportText({ amount: "50000", txn: "UTR123", to: "x@ybl" });
  assert.match(text, /How much did you send: 50000/);
  assert.match(text, /Transaction ID \/ UTR number: UTR123/);
  assert.doesNotMatch(text, /Scammer's phone number/);
});

test("an empty report still tells the person what to add", () => {
  assert.match(reportText({}), /Add the amount/);
});

test("every field has a label and a hint", () => {
  for (const f of FIELDS) assert.ok(f.label && f.placeholder, f.id);
});
