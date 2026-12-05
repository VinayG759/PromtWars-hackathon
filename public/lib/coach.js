// Live coach: when to ask for the next step, and how a step looks on screen.
// Pure functions so the rules are tested without a browser.

// The coach reads the call sentence by sentence: speech-to-text marks a phrase "final" when a speaker
// finishes it, and that is when the next hint is most useful. During a long speech with no finished
// phrase, it still checks every few seconds.
export const MIN_NEW_CHARS = 8;     // ignore tiny speech-to-text corrections
export const MAX_WAIT_MS = 8000;

export function shouldCoach({ textLength, lastLength, finalLength, lastFinalLength, sinceCheckMs, inFlight }) {
  if (inFlight || textLength - lastLength < MIN_NEW_CHARS) return false;
  return finalLength > lastFinalLength || sinceCheckMs >= MAX_WAIT_MS;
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
