// Pause: the screen a frightened person uses during a call.
// Flow: start -> listening (live transcript + instant red flags) -> checking -> result (one clear action, read aloud).

import { findRedFlags } from "./lib/redflags.js";
import { blobToWav } from "./lib/wav.js";
import { QUESTIONS, quickVerdict } from "./lib/quickcheck.js";
import { STEPS, FIELDS, reportText } from "./lib/recovery.js";
import { ASK, adviceFor, validateWord } from "./lib/codeword.js";
import { shouldCoach, coachView, nextStep, WAITING } from "./lib/coach.js";
import { toIndianMobile } from "./lib/phone.js";
import * as PauseKit from "./sdk/pause-check.js";

const $ = (id) => document.getElementById(id);
const screens = ["start", "quick-check", "paid-help", "bank-demo", "listening", "checking", "result"];
const FAMILY_KEY = "pause.familyNumber";
const MY_KEY = "pause.myNumber";

const EXAMPLE =
  "Hello, this is Inspector Vikram Singh from Mumbai Police cyber crime branch. A FedEx parcel booked on your Aadhaar was seized with drugs. " +
  "Your Aadhaar is linked to a money laundering case. You are now under digital arrest. Do not disconnect this video call and do not tell anyone at home, " +
  "this is a confidential investigation. To prove you are innocent you must transfer your savings to the RBI verification account within one hour.";

function show(name) {
  for (const s of screens) $(s).hidden = s !== name;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function icons() {
  if (window.lucide) window.lucide.createIcons();
}

// ---------- Speech: read the verdict aloud for people who cannot read fast under stress ----------
function speak(text) {
  if (!("speechSynthesis" in window) || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-IN";
  u.rate = 0.92;
  window.speechSynthesis.speak(u);
}

// ---------- Listening: speech-to-text on the call's speaker audio ----------
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
let recognizer = null;
let listening = false;
let finalText = "";
let liveText = "";      // everything heard so far, including the words still being recognised
let coachTimer = null;
let recorder = null;
let chunks = [];
let micStream = null;

function renderLive(interim = "") {
  const text = (finalText + " " + interim).trim();
  liveText = text;
  $("transcript").textContent = text;
  $("transcript").scrollTop = $("transcript").scrollHeight;
  const flags = findRedFlags(text);
  $("flags-live").innerHTML = flags
    .map((f) => `<span class="chip"><i data-lucide="triangle-alert" aria-hidden="true"></i>${f.trick}</span>`)
    .join("");
  icons();
}

// ---------- Live coach: one silent next step on screen while the call goes on ----------
// Never spoken: on speakerphone the caller would hear it.
let coach = { step: WAITING, lastLength: 0, lastFinalLength: 0, lastAt: 0, inFlight: false, session: 0 };

function resetCoach() {
  coach = { step: WAITING, lastLength: 0, lastFinalLength: 0, lastAt: Date.now(), inFlight: false, session: coach.session + 1 };
  renderCoach(WAITING);
}

async function maybeCoach() {
  const text = liveText;
  const now = Date.now();
  const finalLength = finalText.length;
  if (!listening || !shouldCoach({ textLength: text.length, lastLength: coach.lastLength, finalLength, lastFinalLength: coach.lastFinalLength, sinceCheckMs: now - coach.lastAt, inFlight: coach.inFlight })) return;
  const session = coach.session;
  coach.inFlight = true;
  coach.lastLength = text.length;
  coach.lastFinalLength = finalLength;
  coach.lastAt = Date.now();
  try {
    const res = await fetch("/api/coach", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text, last_hint: coach.step.next }) });
    if (!res.ok) throw new Error(`status ${res.status}`);
    const step = await res.json();
    if (session !== coach.session || !listening) return; // stale: the person stopped or restarted
    coach.step = nextStep(coach.step, step);
    renderCoach(coach.step);
  } catch {
    // Network trouble: keep the last card, no popups. The live red flags still work on the device.
  } finally {
    if (session === coach.session) coach.inFlight = false;
  }
}

function renderCoach(step) {
  const view = coachView(step);
  $("coach-card").className = `verdict ${view.tone}`;
  const icon = document.createElement("i");
  icon.id = "coach-icon";
  icon.setAttribute("data-lucide", view.icon);
  icon.setAttribute("aria-hidden", "true");
  $("coach-icon").replaceWith(icon);
  $("coach-next").textContent = view.next;
  $("coach-say").textContent = view.say;
  $("coach-say").hidden = !view.say;
  $("coach-heard").textContent = view.heard;
  $("coach-heard").hidden = !view.heard;
  $("coach-why").hidden = !view.showWhy;
  icons();
}

function startListening() {
  if (!Recognition) {
    // No speech-to-text in this browser: fall back to typing, never a dead end.
    $("type-form").hidden = false;
    $("typed").focus();
    alertInline("Listening needs Chrome or Edge. Type what the caller is saying instead.");
    return;
  }
  finalText = "";
  liveText = "";
  listening = true;
  resetCoach();
  // Twice a second the coach checks whether a sentence has just been finished.
  clearInterval(coachTimer);
  coachTimer = setInterval(maybeCoach, 500);
  renderLive();
  show("listening");
  recognizer = new Recognition();
  recognizer.lang = "en-IN";
  recognizer.continuous = true;
  recognizer.interimResults = true;
  recognizer.onresult = (event) => {
    let interim = "";
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const r = event.results[i];
      if (r.isFinal) finalText += " " + r[0].transcript;
      else interim += r[0].transcript;
    }
    renderLive(interim);
  };
  // Browsers end recognition after a pause; keep listening until the person stops it.
  recognizer.onend = () => { if (listening) recognizer.start(); };
  recognizer.onerror = (e) => {
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      listening = false;
      show("start");
      alertInline("Pause needs the microphone. Allow it, or type what the caller said.");
    }
  };
  recognizer.start();
  startRecording();
}

// Record the same speaker audio so the voice check can hear whether the caller's voice is AI-generated.
async function startRecording() {
  chunks = [];
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false } });
    recorder = new MediaRecorder(micStream);
    recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
    recorder.start(1000);
  } catch {
    recorder = null; // the story check still works without the voice check
  }
}

function stopRecording() {
  return new Promise((resolve) => {
    if (!recorder || recorder.state === "inactive") return resolve(chunks.length ? new Blob(chunks, { type: chunks[0].type }) : null);
    recorder.onstop = () => {
      micStream?.getTracks().forEach((t) => t.stop());
      resolve(chunks.length ? new Blob(chunks, { type: chunks[0].type }) : null);
    };
    recorder.stop();
  });
}

function stopListening() {
  listening = false;
  clearInterval(coachTimer);
  coach.session += 1; // any coach answer still on its way is now stale
  if (recognizer) recognizer.stop();
  return stopRecording();
}

function alertInline(message) {
  let note = $("inline-note");
  if (!note) {
    note = document.createElement("p");
    note.id = "inline-note";
    note.className = "muted";
    note.setAttribute("role", "status");
    $("start").appendChild(note);
  }
  note.textContent = message;
}

// ---------- Checking ----------
async function checkVoice(audio) {
  if (!audio) return null;
  try {
    const wav = await blobToWav(audio);
    const res = await fetch("/api/voice", { method: "POST", headers: { "content-type": "audio/wav" }, body: wav });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

async function check(text, audio = null) {
  const cleaned = (text || "").trim();
  if (cleaned.length < 3 && audio) {
    show("checking");
    const voice = await checkVoice(audio);
    renderResult(voiceOnlyResult(voice), voice);
    return;
  }
  if (cleaned.length < 3) {
    alertInline("Pause did not hear enough yet. Keep the call on speaker, or type what they said.");
    show("start");
    return;
  }
  show("checking");
  const voicePromise = checkVoice(audio);
  let result;
  try {
    const res = await fetch("/api/analyze", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ text: cleaned }),
    });
    if (!res.ok) throw new Error(`status ${res.status}`);
    result = await res.json();
  } catch {
    // Offline or server down: still answer from the on-device rules.
    const flags = findRedFlags(cleaned);
    result = offlineResult(flags);
  }
  renderResult(result);
  // The voice check can take much longer than the story check: never make a scared person wait for it.
  if (audio) {
    $("voice-box").hidden = false;
    $("voice-box").className = "voice";
    $("voice-text").textContent = "Checking whether the voice is AI-generated...";
    const voice = await voicePromise;
    if (!$("result").hidden) renderResult(result, voice);
  }
}

function voiceOnlyResult(voice) {
  if (voice?.verdict === "ai_voice") {
    return { verdict: "scam", headline: "Do not send money. This voice is fake.", why: "Call them back on the number saved in your phone.", tricks: [], say_this: "", voiceNote: true };
  }
  return { verdict: "unclear", headline: "Check before you act.", why: "Call the person back on the number saved in your phone before you send anything.", tricks: [], say_this: "", voiceNote: true };
}

function offlineResult(flags) {
  const scam = flags.length >= 2;
  return {
    verdict: scam ? "scam" : flags.length ? "suspicious" : "unclear",
    headline: scam ? "Hang up. This is a scam." : "Be careful. Check before you act.",
    why: flags[0]?.truth || "Call the person or office back on a number you already have.",
    tricks: flags.slice(0, 3).map((f) => ({ quote: f.trick, truth: f.truth })),
    say_this: "",
  };
}

const VERDICT_ICON = { scam: "octagon-alert", suspicious: "triangle-alert", unclear: "circle-help" };

function renderVoice(voice) {
  const box = $("voice-box");
  if (!voice || !voice.verdict) { box.hidden = true; return; }
  box.hidden = false;
  box.className = `voice ${voice.verdict === "ai_voice" ? "ai_voice" : "unclear"}`;
  const pct = typeof voice.score === "number" ? ` (${Math.round(voice.score * 100)}% sure)` : "";
  $("voice-text").textContent =
    voice.verdict === "ai_voice" ? `This voice is AI-generated${pct}. ${voice.label ? voice.label + ". " : ""}A cloned voice can sound exactly like someone you know.`
    : "The voice check could not confirm this voice. Cloned voices can sound real, especially over a phone speaker. Call the person back on the number saved in your phone.";
}

function renderResult(r, voice = null) {
  if (voice?.verdict === "ai_voice" && r.verdict !== "scam") {
    r = { ...r, verdict: "scam", headline: "This voice is fake. Hang up.", why: "The caller's voice was made by a computer. " + (r.why || "") };
  }
  renderVoice(voice);
  const verdict = VERDICT_ICON[r.verdict] ? r.verdict : "unclear";
  $("verdict").className = `verdict ${verdict}`;
  renderCodeWord(verdict);
  // Official-sounding callers: show how to check them for real, outside their call.
  const police = ["digital_arrest", "fake_police", "fake_courier"].includes(r.scam_type) || r.police === true;
  $("verify-box").hidden = verdict === "unclear" || !police;
  // Only tell the person to hang up when there is a warning sign and a call to hang up (a voice note has none).
  document.querySelector(".action.hangup").hidden = verdict === "unclear" || r.voiceNote === true;
  $("verdict-icon").setAttribute("data-lucide", VERDICT_ICON[verdict]);
  $("headline").textContent = r.headline;
  $("why").textContent = r.why;

  $("say-box").hidden = !r.say_this;
  $("say-this").textContent = r.say_this ? `"${r.say_this}"` : "";

  const list = $("tricks");
  list.replaceChildren(
    ...(r.tricks || []).map((t) => {
      const li = document.createElement("li");
      const q = document.createElement("q");
      q.textContent = t.quote;
      const p = document.createElement("span");
      p.textContent = t.truth;
      li.append(q, p);
      return li;
    })
  );
  $("tricks-box").hidden = !(r.tricks && r.tricks.length);

  // Re-create the icon element so lucide redraws it with the new name.
  const holder = $("verdict-icon");
  const fresh = document.createElement("i");
  fresh.id = "verdict-icon";
  fresh.setAttribute("data-lucide", VERDICT_ICON[verdict]);
  fresh.setAttribute("aria-hidden", "true");
  holder.replaceWith(fresh);

  show("result");
  icons();
  const spoken = r.voiceNote
    ? `${r.headline} ${r.why}`
    : `${r.headline} ${voice?.verdict === "ai_voice" ? "The voice on this call is AI-generated." : ""} ${r.why} ${verdict === "scam" ? "Hang up now. You are allowed to." : ""}`;
  // Never spoken automatically: the call may still be on speaker and the caller would hear it.
  // The person taps "Read it aloud" once the call is over.
  $("read-again").onclick = () => speak(spoken);
}

// ---------- Three-tap check ----------
let quickAnswers = {};
let quickIndex = 0;

function startQuick() {
  quickAnswers = {};
  quickIndex = 0;
  showQuestion();
  show("quick-check");
}

function showQuestion() {
  const q = QUESTIONS[quickIndex];
  $("quick-step").textContent = `Question ${quickIndex + 1} of ${QUESTIONS.length}`;
  $("quick-title").textContent = q.ask;
  // Not read aloud: this screen is used during the call, and the caller could hear it.
}

function answerQuick(answer) {
  quickAnswers[QUESTIONS[quickIndex].id] = answer;
  quickIndex += 1;
  // Stop early once the answer is clear: a scared person should not tap more than needed.
  const sofar = quickVerdict(quickAnswers);
  if (quickIndex >= QUESTIONS.length || sofar.verdict === "scam") renderResult(sofar);
  else showQuestion();
}

// ---------- Already paid: steps + complaint details ----------
const PAID_KEY = "pause.paidDetails";

function buildPaid() {
  $("paid-steps").replaceChildren(
    ...STEPS.map((step) => {
      const li = document.createElement("li");
      const title = document.createElement("strong");
      title.textContent = step.title;
      const detail = document.createElement("span");
      detail.textContent = step.detail;
      li.append(title, detail);
      if (step.action) {
        const a = document.createElement("a");
        a.className = step.id === "call1930" ? "big report-now" : "secondary";
        a.href = step.action.href;
        if (step.action.href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
        a.textContent = step.action.label;
        li.append(a);
      }
      return li;
    })
  );
  const saved = JSON.parse(localStorage.getItem(PAID_KEY) || "{}");
  $("paid-form").replaceChildren(
    ...FIELDS.map((f) => {
      const label = document.createElement("label");
      label.textContent = f.label;
      const input = document.createElement("input");
      input.name = f.id;
      input.placeholder = f.placeholder;
      input.value = saved[f.id] || "";
      input.oninput = updateReport;
      label.append(input);
      return label;
    })
  );
  updateReport();
}

function updateReport() {
  const details = Object.fromEntries(new FormData($("paid-form")));
  localStorage.setItem(PAID_KEY, JSON.stringify(details));
  $("paid-report").textContent = reportText(details);
}

function showPaid() {
  window.speechSynthesis?.cancel();
  buildPaid();
  show("paid-help");
  icons();
  speak("Act fast. First, call 1930, the cybercrime helpline. Then call your bank to block payments.");
}

// ---------- Bank SDK demo: the Demo Bank screen calls the real bank kit (public/sdk/pause-check.js) ----------
function openBankDemo() {
  $("bank-status").textContent = "";
  $("bank-status").className = "bank-status";
  show("bank-demo");
}

async function payWithPause(e) {
  e.preventDefault();
  const payment = {
    amount: Number($("bank-amount").value.replace(/[^\d.]/g, "")) || 0,
    newPayee: true,
    payeeName: "R. Kumar",
    familyWord: localStorage.getItem(CODE_KEY) || undefined,
  };
  // Called from the Pay click, so the kit returns focus to the Pay button when it closes.
  const result = PauseKit.shouldCheck(payment) ? await PauseKit.check(payment) : { proceed: true };
  $("bank-status").className = `bank-status ${result.proceed ? "continue" : "stopped"}`;
  $("bank-status").textContent = result.proceed
    ? "Payment would continue. (Demo: no money moves.)"
    : "Payment stopped. Nothing was sent.";
}

// ---------- Family code word ----------
const CODE_KEY = "pause.codeWord";

function renderCodeWord(verdict) {
  const word = localStorage.getItem(CODE_KEY);
  // Show the check only when there is a warning sign and the family has set a word.
  $("code-box").hidden = verdict === "unclear" || !word;
  $("code-ask").textContent = ASK;
  $("code-reveal").textContent = "tap to show";
  $("code-advice").hidden = true;
}

function answerCode(outcome) {
  const advice = adviceFor(outcome);
  $("code-advice-title").textContent = advice.title;
  $("code-advice-detail").textContent = advice.detail;
  $("code-advice").hidden = false;
  icons();
}

function loadCodeWord() {
  const word = localStorage.getItem(CODE_KEY);
  $("code-saved").textContent = word ? "Saved. Pause will remind you to ask for it." : "No family word saved yet.";
}

// ---------- Trusted family number ----------
// With both numbers saved, "Call my family" asks Pause to ring her phone and join her trusted person in,
// so she reaches them without hanging up on anyone first. Without her number, or if that fails,
// it falls back to her own phone's dialler: never a dead end.
function loadFamily() {
  const family = localStorage.getItem(FAMILY_KEY) || "";
  const me = localStorage.getItem(MY_KEY) || "";
  $("family-number").value = family;
  $("my-number").value = me;
  const link = $("call-family");
  link.href = family ? `tel:${family}` : "#family-title";
  if (family) link.removeAttribute("aria-disabled");
  else link.setAttribute("aria-disabled", "true");
  $("family-saved").textContent = !family ? "No trusted person saved yet."
    : me ? `Saved. One tap rings your phone (${me}) and connects you to ${family}.`
    : `Saved: ${family}. Add your own number so Pause can connect you without hanging up.`;
}

async function callFamily(e) {
  e.preventDefault();
  const family = localStorage.getItem(FAMILY_KEY);
  const me = localStorage.getItem(MY_KEY);
  const status = $("family-call-status");
  status.hidden = false;
  if (!family || !me) {
    status.textContent = !family ? "Save your trusted person's mobile number below first." : "Add your own mobile number below, so Pause can ring you and connect you.";
    $("family-title").scrollIntoView({ behavior: "smooth" });
    return;
  }
  status.textContent = "Calling... Your phone will ring. Answer it to talk to your family.";
  try {
    const res = await fetch("/api/family-call", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ me, family }) });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || "The call could not be placed.");
    status.textContent = "Your phone will ring now. Answer it: Pause connects you to your family.";
  } catch (err) {
    status.textContent = `${err.message} Opening your dialler.`;
    window.location.href = `tel:${family}`;
  }
}

// ---------- Wire up ----------
document.addEventListener("DOMContentLoaded", () => {
  icons();
  loadFamily();
  $("listen").onclick = startListening;
  loadCodeWord();
  $("code-form").onsubmit = (e) => {
    e.preventDefault();
    const word = $("code-word").value;
    const check = validateWord(word);
    if (!check.ok) { $("code-saved").textContent = check.reason; return; }
    localStorage.setItem(CODE_KEY, word.trim());
    $("code-word").value = "";
    loadCodeWord();
  };
  $("code-reveal").onclick = () => { $("code-reveal").textContent = localStorage.getItem(CODE_KEY) || ""; };
  for (const b of document.querySelectorAll("[data-code]")) b.onclick = () => answerCode(b.dataset.code);
  $("quick").onclick = startQuick;
  $("bank-demo-link").onclick = openBankDemo;
  $("bank-form").onsubmit = payWithPause;
  $("bank-back").onclick = () => show("start");
  $("paid").onclick = showPaid;
  $("result-paid").onclick = showPaid;
  $("paid-back").onclick = () => { window.speechSynthesis?.cancel(); show("start"); };
  $("paid-copy").onclick = async () => {
    try { await navigator.clipboard.writeText($("paid-report").textContent); $("paid-copy").querySelector("span").textContent = "Copied"; }
    catch { $("paid-copy").querySelector("span").textContent = "Select the text above to copy"; }
  };
  $("quick-cancel").onclick = () => { window.speechSynthesis?.cancel(); show("start"); };
  for (const b of document.querySelectorAll("[data-answer]")) b.onclick = () => answerQuick(b.dataset.answer);
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
  $("show-type").onclick = () => { $("type-form").hidden = false; $("typed").focus(); };
  $("type-form").onsubmit = (e) => { e.preventDefault(); check($("typed").value); };
  $("example").onclick = () => { $("type-form").hidden = false; $("typed").value = EXAMPLE; $("typed").focus(); };
  const checkNow = async () => { const audio = await stopListening(); check($("transcript").textContent, audio); };
  $("check").onclick = checkNow;
  $("coach-why").onclick = checkNow;
  $("cancel").onclick = () => { stopListening(); show("start"); };
  $("again").onclick = () => { window.speechSynthesis?.cancel(); $("typed").value = ""; show("start"); };
  $("voice-file").onchange = (e) => { const f = e.target.files[0]; if (f) check("", f); e.target.value = ""; };
  $("call-family").onclick = callFamily;
  $("family-form").onsubmit = (e) => {
    e.preventDefault();
    const bad = [];
    for (const [input, key, label] of [["family-number", FAMILY_KEY, "trusted person's"], ["my-number", MY_KEY, "own"]]) {
      const raw = $(input).value.trim();
      const n = toIndianMobile(raw);
      if (n) localStorage.setItem(key, n);
      else if (!raw) localStorage.removeItem(key);
      else bad.push(label);
    }
    loadFamily();
    if (bad.length) $("family-saved").textContent = `Not saved: your ${bad.join(" and your ")} number. Use a 10-digit Indian mobile number, e.g. 98xxxxxxxx.`;
  };
});
