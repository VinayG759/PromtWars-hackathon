// Live coach: when to ask for the next step, and how a step looks on screen.
// Pure functions so the rules are tested without a browser.

export const MIN_NEW_CHARS = 60;
export const MIN_GAP_MS = 6000;

// Ask again only when enough new speech has arrived, enough time has passed, and nothing is in flight.
export function shouldCoach({ textLength, lastLength, now, lastAt, inFlight }) {
  return !inFlight && textLength - lastLength >= MIN_NEW_CHARS && now - lastAt >= MIN_GAP_MS;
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
