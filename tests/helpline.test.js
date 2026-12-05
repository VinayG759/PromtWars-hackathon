import { test } from "node:test";
import assert from "node:assert/strict";
import { HELPLINE, helplineScript } from "../public/lib/helpline.js";
import { canDial, numberFromTel, dialMessage } from "../public/lib/dial.js";

const AT = new Date("2026-12-05T14:05:00+05:30");
const SCAM = {
  verdict: "scam",
  source: "ai",
  scam_type: "digital_arrest",
  tricks: [
    { quote: "You are under digital arrest", truth: "x" },
    { quote: "Do not tell your family", truth: "x" },
    { quote: "Transfer to the RBI account", truth: "x" },
    { quote: "Stay on the video call", truth: "x" },
  ],
};

test("the helpline is 1930", () => {
  assert.equal(HELPLINE.number, "1930");
});

test("the script names the scam type", () => {
  assert.match(helplineScript(SCAM, AT), /digital arrest/);
  assert.match(helplineScript({ scam_type: "fake_courier" }, AT), /courier/);
  assert.match(helplineScript({ scam_type: "fake_bank" }, AT), /bank official/);
});

test("it quotes at most 3 tricks", () => {
  const script = helplineScript(SCAM, AT);
  assert.match(script, /"You are under digital arrest"/);
  assert.match(script, /"Transfer to the RBI account"/);
  assert.doesNotMatch(script, /Stay on the video call/);
  assert.doesNotMatch(helplineScript({ scam_type: "fake_police", tricks: [] }, AT), /They said:/);
});

test("rule labels are listed as warning signs, never quoted as the caller's words", () => {
  const rules = { verdict: "scam", source: "rules", tricks: [{ quote: "Arrest over a video call" }, { quote: "Asks you to move money" }] };
  const quick = { verdict: "scam", tricks: [{ quote: "They claim to be a powerful office" }] };
  assert.match(helplineScript(rules, AT), /Warning signs: arrest over a video call; asks you to move money./);
  assert.doesNotMatch(helplineScript(rules, AT), /They said:|"Arrest/);
  assert.match(helplineScript(quick, AT), /Warning signs: they claim to be a powerful office./);
});

test("it says voice note when the scam came as a voice note", () => {
  assert.match(helplineScript({ voiceNote: true, tricks: [] }, AT), /voice note/);
});

test("it has the time and a blank for the caller's number", () => {
  const script = helplineScript(SCAM, AT);
  // The time is shown in the phone's own time zone, so compute what this machine should print.
  const when = AT.toLocaleString("en-IN", { hour: "numeric", minute: "2-digit", day: "numeric", month: "short", hour12: true });
  assert.ok(script.includes(`It happened at ${when}.`), script);
  assert.match(script, /The caller's number was: ____/);
  assert.match(script, /complaint number/);
});

test("it never says safe", () => {
  for (const r of [SCAM, { voiceNote: true }, {}, undefined]) assert.doesNotMatch(helplineScript(r, AT), /\bsafe/i);
});

test("tel: links: only a touch-screen device counts as able to dial", () => {
  const win = (coarse) => ({ matchMedia: (q) => ({ matches: q === "(pointer: coarse)" && coarse }) });
  assert.equal(canDial(win(true)), true);
  assert.equal(canDial(win(false)), false);
  assert.equal(canDial({}), false);
});

test("tel: links: the number is read from the link and shown with a plain instruction", () => {
  assert.equal(numberFromTel("tel:1930"), "1930");
  assert.equal(numberFromTel("tel:+91%2098765%2043210"), "+919876543210");
  assert.equal(numberFromTel("https://cybercrime.gov.in"), "");
  assert.equal(dialMessage("1930"), "Dial 1930 from your phone");
});
