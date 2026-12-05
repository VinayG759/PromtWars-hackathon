// Family code word: a secret word the family agrees on in advance, saved only on this phone.
// A cloned voice or a fake officer does not know it. But a frightened relative can forget it,
// so a wrong or missing answer never means "clone" on its own: the next step is always to call
// the person back on their saved number, and 112 if someone may really be in danger.

export const ASK = "Ask them: what is our family word?";

export const OUTCOMES = {
  said: {
    title: "Good sign. Still check before paying.",
    detail: "Call them back on the number saved in your phone before you send anything. Scammers can learn words too.",
  },
  failed: {
    title: "Do not send any money yet.",
    detail:
      "Panic can make anyone forget the word, so check another way: call them back on their saved number now. " +
      "If you cannot reach them and fear they are in danger, call 112. Police never ask you to pay a stranger on a call.",
  },
};

// Normalise for comparison: case, spaces and hyphens do not matter.
export function normaliseWord(word) {
  return (word || "").toString().toLowerCase().replace(/[\s\-_.]+/g, "").trim();
}

// A usable code word is at least 4 letters and not an obvious word scammers could guess.
const TOO_COMMON = new Set(["password", "family", "secret", "codeword", "1234", "12345", "abcd", "love", "home", "mummy", "papa"]);

export function validateWord(word) {
  const w = normaliseWord(word);
  if (w.length < 4) return { ok: false, reason: "Use at least 4 letters." };
  if (TOO_COMMON.has(w)) return { ok: false, reason: "Too easy to guess. Pick something odd, like 'mango-rickshaw'." };
  return { ok: true };
}

export function adviceFor(outcome) {
  return OUTCOMES[outcome] || OUTCOMES.failed;
}
