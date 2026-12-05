// The 3-tap check: works on the same phone during any call (normal, WhatsApp, video),
// because it needs no microphone. Three yes/no questions map to the three parts of a
// digital-arrest or fake-police script: a powerful identity, isolation, and a demand.

export const QUESTIONS = [
  {
    id: "authority",
    ask: "Do they say they are police, CBI, customs, a court, or your bank?",
    trick: "They claim to be a powerful office",
    truth: "Real officers do not phone people to demand money. Hang up and call the office yourself on a number you look up.",
  },
  {
    id: "isolation",
    ask: "Did they tell you not to hang up, or not to tell your family?",
    trick: "They want you alone and on the line",
    truth: "No real officer stops you from ending a call or talking to your family. Secrecy is how the scam works.",
  },
  {
    id: "demand",
    ask: "Are they asking you to send money, pay a fine, or share a code (OTP)?",
    trick: "They are asking for money or a code",
    truth: "No police, court or bank asks you to transfer money or share an OTP over a call. This is the theft.",
  },
];

// answers: { authority: "yes"|"no"|"unsure", isolation: ..., demand: ... }
export function quickVerdict(answers = {}) {
  const yes = QUESTIONS.filter((q) => answers[q.id] === "yes");
  const unsure = QUESTIONS.filter((q) => answers[q.id] === "unsure");
  const ids = new Set(yes.map((q) => q.id));
  const tricks = yes.map((q) => ({ quote: q.trick, truth: q.truth }));

  // Isolation or a demand is the scam itself; either one is enough to hang up.
  if (ids.has("isolation") || ids.has("demand")) {
    return {
      police: ids.has("authority"),
      verdict: "scam",
      headline: "Hang up. This is a scam.",
      why: ids.has("authority")
        ? "Real police never arrest anyone on a call, and never ask for money or secrecy."
        : yes[0].truth,
      tricks,
      say_this: "I will call your office back myself.",
    };
  }
  if (ids.has("authority") || unsure.length > 0) {
    return {
      police: ids.has("authority"),
      verdict: "suspicious",
      headline: "Be careful. Check before you act.",
      why: "Hang up and call the office back on a number you find yourself, not the one they give you.",
      tricks,
      say_this: "I will call your office back myself.",
    };
  }
  return {
    verdict: "unclear",
    headline: "No warning signs so far.",
    why: "If they later ask for money, a code or secrecy, hang up. When unsure, call back on a number you already have.",
    tricks: [],
    say_this: "",
  };
}
