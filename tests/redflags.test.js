import { test } from "node:test";
import assert from "node:assert/strict";
import { findRedFlags, verdictFromFlags } from "../public/lib/redflags.js";

const DIGITAL_ARREST =
  "This is Inspector Sharma from Mumbai Police cyber crime branch. A FedEx parcel in your name had drugs and five passports. " +
  "Your Aadhaar is linked to money laundering. You are under digital arrest. Do not disconnect the video call and do not tell your family. " +
  "Transfer your savings to the RBI verification account within one hour to clear your name.";

test("a full digital-arrest script is a scam with many flags", () => {
  const flags = findRedFlags(DIGITAL_ARREST);
  const ids = flags.map((f) => f.id);
  for (const id of ["video_arrest", "authority", "parcel", "identity_misuse", "secrecy", "stay_on_line", "money_transfer", "urgency"]) {
    assert.ok(ids.includes(id), `expected flag ${id}`);
  }
  assert.equal(verdictFromFlags(flags), "scam");
});

test("an OTP request from someone claiming to be RBI is a scam", () => {
  const flags = findRedFlags("I am calling from RBI officer desk, please share the OTP you just received");
  assert.equal(verdictFromFlags(flags), "scam");
});

test("an ordinary family call raises no flags", () => {
  const flags = findRedFlags("Hi Amma, I reached the office, will call you in the evening. Did you eat lunch?");
  assert.deepEqual(flags, []);
  assert.equal(verdictFromFlags(flags), "unclear");
});

test("one flag alone is only suspicious, never a confident scam", () => {
  const flags = findRedFlags("Your courier is delayed at the hub");
  assert.equal(flags.length, 1);
  assert.equal(verdictFromFlags(flags), "suspicious");
});

test("empty or non-text input is handled", () => {
  assert.deepEqual(findRedFlags(""), []);
  assert.deepEqual(findRedFlags(undefined), []);
});

test("every flag tells the person the truth in plain words", () => {
  for (const flag of findRedFlags(DIGITAL_ARREST)) {
    assert.ok(flag.truth.length > 20 && flag.truth.length < 140, flag.id);
  }
});
