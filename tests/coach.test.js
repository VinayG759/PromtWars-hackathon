import { test } from "node:test";
import assert from "node:assert/strict";
import handler, { askCoach, applyFloor, cleanStep } from "../api/coach.js";
import { findRedFlags } from "../public/lib/redflags.js";
import { shouldCoach, coachView, nextStep, WAITING, MIN_NEW_CHARS, MAX_WAIT_MS } from "../public/lib/coach.js";

function fakeRes() {
  return {
    statusCode: 200, body: null,
    status(code) { this.statusCode = code; return this; },
    json(obj) { this.body = obj; return this; },
  };
}

const COACH = { phase: "coach", next: "Ask them: which police station, and its landline?", say_this: "Which station are you calling from?", noticed: "", verdict: "suspicious" };
const SCAM_TEXT = "You are under digital arrest. Do not tell your family. Transfer your savings to the RBI safe account now.";

// ---------- API ----------

test("askCoach asks for a structured step and sends the conversation with the last hint shown", async () => {
  let sent;
  const fetchImpl = async (url, opts) => {
    sent = JSON.parse(opts.body);
    return { ok: true, json: async () => ({ content: [{ type: "text", text: JSON.stringify(COACH) }] }) };
  };
  const out = await askCoach("Hello, I am calling from the police station.", "Ask: your full name and badge number?", { apiKey: "test", fetchImpl });
  assert.deepEqual(out, COACH);
  assert.equal(sent.output_config.format.type, "json_schema");
  assert.equal(sent.tool_choice, undefined, "Sonnet 5.5 refuses a forced tool call");
  assert.match(sent.messages[0].content, /calling from the police station/);
  assert.match(sent.messages[0].content, /showed last: """Ask: your full name and badge number\?"""/);
});

test("the coach counts a step done only when the caller answered, and reacts to a dodge", async () => {
  let sent;
  const fetchImpl = async (url, opts) => { sent = JSON.parse(opts.body); return { ok: true, json: async () => ({ content: [{ type: "text", text: JSON.stringify(COACH) }] }) }; };
  await askCoach("x", "", { apiKey: "k", fetchImpl });
  assert.match(sent.system, /done only when the CALLER actually gave the answer/);
  assert.match(sent.system, /dodged/);
  assert.match(sent.system, /Never repeat the last hint unless the caller dodged it/);
});


test("applyFloor turns a rules-scam into the verdict, whatever the AI said", () => {
  const out = applyFloor(findRedFlags(SCAM_TEXT), COACH);
  assert.equal(out.phase, "verdict");
  assert.equal(out.verdict, "scam");
  assert.match(out.next, /Hang up/);
});

test("applyFloor leaves a coaching step alone when the rules see no scam", () => {
  assert.deepEqual(applyFloor([], COACH), COACH);
});

test("handler rejects GET with 405 and empty text with 400", async () => {
  const r1 = fakeRes(); await handler({ method: "GET" }, r1); assert.equal(r1.statusCode, 405);
  const r2 = fakeRes(); await handler({ method: "POST", body: { text: "  " } }, r2); assert.equal(r2.statusCode, 400);
});

test("without the AI the coach still gives a step, and the rules floor still applies", async () => {
  const saved = process.env.ANTHROPIC_API_KEY;
  delete process.env.ANTHROPIC_API_KEY;
  const calm = fakeRes();
  await handler({ method: "POST", body: { text: "Hello madam, I am calling from the police station." } }, calm);
  const scam = fakeRes();
  await handler({ method: "POST", body: { text: SCAM_TEXT } }, scam);
  if (saved !== undefined) process.env.ANTHROPIC_API_KEY = saved;
  assert.equal(calm.statusCode, 200);
  assert.equal(calm.body.phase, "coach");
  assert.match(calm.body.next, /badge number/);
  assert.equal(scam.body.phase, "verdict");
  assert.equal(scam.body.verdict, "scam");
});

// ---------- Screen rules ----------

test("the coach reads each finished sentence", () => {
  const base = { textLength: 100, lastLength: 50, finalLength: 90, lastFinalLength: 40, sinceCheckMs: 0, inFlight: false };
  assert.equal(shouldCoach(base), true);
  assert.equal(shouldCoach({ ...base, finalLength: 40 }), false, "no sentence finished yet");
  assert.equal(shouldCoach({ ...base, textLength: 50 + MIN_NEW_CHARS - 1 }), false, "nothing new");
  assert.equal(shouldCoach({ ...base, inFlight: true }), false, "one request at a time");
});

test("during a long speech the coach still checks every few seconds", () => {
  const talking = { textLength: 300, lastLength: 100, finalLength: 40, lastFinalLength: 40, inFlight: false };
  assert.equal(shouldCoach({ ...talking, sinceCheckMs: MAX_WAIT_MS }), true);
  assert.equal(shouldCoach({ ...talking, sinceCheckMs: MAX_WAIT_MS - 1 }), false);
});

test("the scary story alone keeps the person testing; it does not jump to the verdict", () => {
  const story = "This is Sub Inspector Kadam, Andheri East police, cyber cell. A FedEx parcel booked with your Aadhaar number was stopped at Mumbai customs with passports and MDMA.";
  const flags = findRedFlags(story);
  assert.ok(flags.length >= 2, "the rules do see the story");
  assert.deepEqual(applyFloor(flags, COACH), COACH);
});

test("each kind of demand turns the coach red on its own", () => {
  for (const line of ["Do not tell your family about this.", "Please stay on the line with me.", "Transfer the balance to the RBI account.", "Read me the OTP.", "You are under digital arrest."]) {
    const out = applyFloor(findRedFlags(line), COACH);
    assert.equal(out.verdict, "scam", line);
  }
});

test("a scam verdict turns the card red with one instruction and a See why button", () => {
  const view = coachView({ phase: "verdict", verdict: "scam", next: "anything", say_this: "x", noticed: "do not tell relatives" });
  assert.equal(view.tone, "scam");
  assert.equal(view.next, "Hang up now. This is a scam.");
  assert.equal(view.showWhy, true);
  assert.match(view.heard, /do not tell relatives/);
});

test("a coaching step shows the next test and what to say, never red", () => {
  const view = coachView(COACH);
  assert.equal(view.tone, "suspicious");
  assert.equal(view.next, COACH.next);
  assert.equal(view.say, `Say: "${COACH.say_this}"`);
  assert.equal(view.showWhy, false);
  assert.equal(coachView(null).next, WAITING.next);
});

test("once a scam is called, a calmer later step cannot take it back", () => {
  const scam = { phase: "verdict", verdict: "scam", next: "", say_this: "", noticed: "safe account" };
  assert.equal(nextStep(scam, COACH), scam);
  assert.equal(nextStep(COACH, scam), scam);
  assert.equal(nextStep(COACH, null), COACH);
});

// ---------- Server route ----------

test("the coach prompt carries the family tests and the forgot-the-word rule", async () => {
  const { askCoach } = await import("../api/coach.js");
  let sent;
  const fetchImpl = async (url, opts) => {
    sent = JSON.parse(opts.body);
    return { ok: true, json: async () => ({ content: [{ type: "text", text: JSON.stringify(COACH) }] }) };
  };
  await askCoach("Ma it's me", "", { apiKey: "k", fetchImpl });
  assert.match(sent.system, /family word/);
  assert.match(sent.system, /never proves a clone/);
  assert.match(sent.system, /call you back on your number/);
});

test("odd AI answers become a well-formed step that never says safe", () => {
  const step = cleanStep({ phase: "party", verdict: "safe", next: "  ", say_this: 3 });
  assert.equal(step.phase, "coach");
  assert.equal(step.verdict, "unclear");
  assert.ok(step.next.length > 0);
  assert.equal(step.say_this, "");
});
