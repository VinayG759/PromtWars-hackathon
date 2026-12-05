// Pause: the screen a frightened person uses during a call.
// Flow: start -> listening (live transcript + instant red flags) -> checking -> result (one clear action, read aloud).

import { findRedFlags } from "./lib/redflags.js";

const $ = (id) => document.getElementById(id);
const screens = ["start", "listening", "checking", "result"];
const FAMILY_KEY = "pause.familyNumber";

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

function renderLive(interim = "") {
  const text = (finalText + " " + interim).trim();
  $("transcript").textContent = text;
  $("transcript").scrollTop = $("transcript").scrollHeight;
  const flags = findRedFlags(text);
  $("flags-live").innerHTML = flags
    .map((f) => `<span class="chip"><i data-lucide="triangle-alert" aria-hidden="true"></i>${f.trick}</span>`)
    .join("");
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
  renderLive();
  show("listening");
  listening = true;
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
}

function stopListening() {
  listening = false;
  if (recognizer) recognizer.stop();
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
async function check(text) {
  const cleaned = (text || "").trim();
  if (cleaned.length < 3) {
    alertInline("Pause did not hear enough yet. Keep the call on speaker, or type what they said.");
    show("start");
    return;
  }
  show("checking");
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

function renderResult(r) {
  const verdict = VERDICT_ICON[r.verdict] ? r.verdict : "unclear";
  $("verdict").className = `verdict ${verdict}`;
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
  const spoken = `${r.headline} ${r.why} ${verdict === "scam" ? "Hang up now. You are allowed to." : ""}`;
  speak(spoken);
  $("read-again").onclick = () => speak(spoken);
}

// ---------- Trusted family number ----------
function loadFamily() {
  const number = localStorage.getItem(FAMILY_KEY) || "";
  $("family-number").value = number;
  const link = $("call-family");
  if (number) {
    link.href = `tel:${number}`;
    link.removeAttribute("aria-disabled");
    $("family-saved").textContent = `Saved: ${number}`;
  } else {
    link.href = "#family-title";
    link.setAttribute("aria-disabled", "true");
    $("family-saved").textContent = "No number saved yet.";
  }
}

// ---------- Wire up ----------
document.addEventListener("DOMContentLoaded", () => {
  icons();
  loadFamily();
  $("listen").onclick = startListening;
  $("show-type").onclick = () => { $("type-form").hidden = false; $("typed").focus(); };
  $("type-form").onsubmit = (e) => { e.preventDefault(); check($("typed").value); };
  $("example").onclick = () => { $("type-form").hidden = false; $("typed").value = EXAMPLE; $("typed").focus(); };
  $("check").onclick = () => { stopListening(); check($("transcript").textContent); };
  $("cancel").onclick = () => { stopListening(); show("start"); };
  $("again").onclick = () => { window.speechSynthesis?.cancel(); $("typed").value = ""; show("start"); };
  $("family-form").onsubmit = (e) => {
    e.preventDefault();
    const n = $("family-number").value.replace(/[^\d+]/g, "");
    if (n.length >= 10) localStorage.setItem(FAMILY_KEY, n);
    else if (!n) localStorage.removeItem(FAMILY_KEY);
    loadFamily();
  };
});
