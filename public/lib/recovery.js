// "I already paid": the fastest order of steps to try to freeze the money, plus a ready-to-read
// summary of the details the 1930 helpline and cybercrime.gov.in ask for.
// The first hours matter: helpline officials say early reports have a much better chance of
// freezing the money (an officials' claim, not an audited figure).

export const STEPS = [
  {
    id: "call1930",
    title: "Call 1930 now",
    detail: "The national cybercrime helpline. They can ask banks to freeze the money. Every minute counts.",
    action: { label: "Call 1930", href: "tel:1930" },
  },
  {
    id: "bank",
    title: "Call your bank and block payments",
    detail: "Use the number on the back of your card or in your bank app. Ask them to block your card, UPI and net banking, and to raise a fraud complaint.",
  },
  {
    id: "online",
    title: "File the complaint online",
    detail: "On cybercrime.gov.in choose 'Report cyber crime' then 'Financial fraud'. Use the details below. Keep the acknowledgement number.",
    action: { label: "Open cybercrime.gov.in", href: "https://cybercrime.gov.in" },
  },
  {
    id: "evidence",
    title: "Save the proof",
    detail: "Take screenshots of the payment, the chat, and the caller's number. Do not delete anything.",
  },
  {
    id: "stop",
    title: "Stop all contact",
    detail: "Do not answer the scammers again. Anyone who calls offering to 'recover' your money for a fee is also a scammer.",
  },
  {
    id: "family",
    title: "Tell your family",
    detail: "You did nothing shameful. These scams fool careful people. Ask someone to sit with you while you make these calls.",
  },
];

export const FIELDS = [
  { id: "amount", label: "How much did you send?", placeholder: "e.g. 50000" },
  { id: "when", label: "When? (date and time)", placeholder: "e.g. today 11:40 am" },
  { id: "how", label: "How did you pay?", placeholder: "UPI, bank transfer, card..." },
  { id: "txn", label: "Transaction ID / UTR number", placeholder: "From your payment app or SMS" },
  { id: "to", label: "Sent to (UPI ID or account number)", placeholder: "e.g. name@bank or account no." },
  { id: "caller", label: "Scammer's phone number", placeholder: "e.g. +91 98xxxxxxxx" },
];

// Plain text the person can read out on the 1930 call or paste into the online complaint.
export function reportText(details = {}) {
  const lines = ["Cyber fraud report: I was tricked by a fake police / digital arrest call and sent money."];
  for (const f of FIELDS) {
    const value = (details[f.id] || "").toString().trim();
    if (value) lines.push(`${f.label.replace(/\?.*$/, "").replace(/\(.*\)/, "").trim()}: ${value}`);
  }
  if (lines.length === 1) lines.push("(Add the amount, time, transaction ID and where the money went.)");
  return lines.join("\n");
}
