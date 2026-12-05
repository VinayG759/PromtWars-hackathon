// Payment-moment check: what a bank's app would show right before a large transfer to a new payee.
// It catches the person who never opens Pause and pays on instinct. Two yes/no questions;
// any "yes" stops the payment. Two "no" answers let it continue, but never call it safe.

export const PAY_QUESTIONS = [
  { id: "asked", ask: "Wait. Did someone on a call ask you to make this payment?" },
  { id: "pressure", ask: "Are you being told to keep it secret, or to hurry?" },
];

export const STOP = {
  state: "stop",
  title: "Stop. Do not pay.",
  detail:
    "Someone asking you to pay during a call, in secret or in a hurry, is how these scams work. " +
    "Hang up and call them back on a number saved in your phone, never the number they give you.",
};

export const CONTINUE = {
  state: "continue",
  title: "Payment would continue.",
  detail: "If anyone calls you about this payment later, call your bank on the number on your card.",
};

export const PENDING = { state: "pending" };

// answers: { asked: "yes" | "no", pressure: "yes" | "no" }
export function payVerdict(answers = {}) {
  const values = PAY_QUESTIONS.map((q) => answers[q.id]);
  if (values.includes("yes")) return STOP;
  if (values.every((v) => v === "no")) return CONTINUE;
  return PENDING;
}
