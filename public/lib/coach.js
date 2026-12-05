// Live coach: when to ask for the next step, and how a step looks on screen.
// Pure functions so the rules are tested without a browser.

// A turn in a conversation ends when the talking pauses. The coach reads each turn as it ends,
// so the person gets the next question right after the caller (or they) finish a sentence.
export const MIN_NEW_CHARS = 8;     // ignore tiny speech-to-text corrections
export const SETTLE_MS = 1500;      // a pause this long ends a turn
export const MAX_WAIT_MS = 8000;    // during a long speech, still check this often

// Ask again when new speech has arrived and either the talking has paused or a long speech
// has gone unchecked, and no earlier request is still on its way.
export function shouldCoach({ textLength, lastLength, sinceSpeechMs, sinceCheckMs, inFlight }) {
  if (inFlight || textLength - lastLength < MIN_NEW_CHARS) return false;
  return sinceSpeechMs >= SETTLE_MS || sinceCheckMs >= MAX_WAIT_MS;
}

export const WAITING = { phase: "listening", next: "Let them talk. Pause is listening.", say_this: "", noticed: "", verdict: "unclear" };

// What the coach card shows for one step. Red appears only for a scam verdict.
export function coachView(step) {
  const s = step || WAITING;
  if (s.phase === "verdict" && s.verdict === "scam") {
    return {
      tone: "scam",
      icon: "octagon-alert",
      next: "Hang up now. This is a scam.",
      say: "",
      heard: s.noticed ? `Heard: ${s.noticed}` : "",
      showWhy: true,
    };
  }
  return {
    tone: s.phase === "listening" ? "unclear" : "suspicious",
    icon: s.phase === "listening" ? "ear" : "message-circle-question",
    next: s.next || WAITING.next,
    say: s.say_this ? `Say: "${s.say_this}"` : "",
    heard: s.noticed ? `Heard: ${s.noticed}` : "",
    showWhy: false,
  };
}

const isScam = (s) => s?.phase === "verdict" && s?.verdict === "scam";

// Once the coach has called a scam, a later, calmer step must not take the red card away.
export function nextStep(current, incoming) {
  if (!incoming) return current;
  if (isScam(current) && !isScam(incoming)) return current;
  return incoming;
}
