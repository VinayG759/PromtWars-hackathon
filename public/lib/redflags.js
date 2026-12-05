// Instant, offline red-flag check for digital-arrest and fake-police scripts.
// Runs in the browser (no network needed) and on the server (as a floor under the AI verdict).
// Each flag names the trick and the plain-language truth that breaks it.

export const RED_FLAGS = [
  {
    id: "video_arrest",
    pattern: /digital(ly)? arrest|arrest(ed)? (you )?(on|over|through|via) (a )?(video|skype|whatsapp|zoom)|stay on (the )?video|video call.*(police|cbi|ed|court)|(police|cbi|ed|court).*video call/i,
    trick: "Arrest over a video call",
    truth: "No police, CBI or court in India arrests anyone over a video call. 'Digital arrest' does not exist.",
  },
  {
    id: "authority",
    pattern: /\b(cbi|ed|enforcement directorate|narcotics|ncb|customs|trai|cyber ?crime (branch|department|cell)|crime branch|mumbai police|delhi police|income tax|rbi officer|supreme court|high court|judge)\b/i,
    trick: "Claims to be a powerful agency",
    truth: "Real officers do not call you to demand money. Hang up and call the office yourself on a number you look up.",
  },
  {
    id: "parcel",
    pattern: /parcel|courier|package|fedex|dhl|blue ?dart|shipment|drugs? (found|in)|mdma|passports? (found|in)/i,
    trick: "A parcel in your name with illegal items",
    truth: "This is a script. A courier company does not transfer your call to the police.",
  },
  {
    id: "identity_misuse",
    pattern: /aadhaar|aadhar|pan card|sim (card )?(issued|registered)|money laundering|hawala|your (bank )?account (is|was) used|illegal (transaction|activity)|warrant/i,
    trick: "Says your ID was used in a crime",
    truth: "Even if your ID were misused, no agency settles it over the phone or asks you to pay.",
  },
  {
    id: "secrecy",
    pattern: /(don'?t|do not|never) (tell|inform|share|speak|talk)|keep (this|it) (secret|confidential)|confidential (case|matter|investigation)|national secret|your family (will|can) (also )?be arrested/i,
    trick: "Tells you to keep it secret",
    truth: "Secrecy is how the scam works. Tell a family member right now.",
  },
  {
    id: "stay_on_line",
    pattern: /(don'?t|do not) (disconnect|cut|hang up|end the call|leave)|stay on (the )?(line|call)|keep (your )?(camera|video) on|(must|have to) (remain|stay) (in|on) (the )?(room|call|camera)/i,
    trick: "Won't let you hang up",
    truth: "You can hang up. A real officer will not stop you from ending a call.",
  },
  {
    id: "money_transfer",
    pattern: /transfer|safe account|secure account|rbi account|verification (account|amount|fee)|refundable|security deposit|bail (amount|money)|settle (the )?case|clear your name|pay (a )?(fine|penalty)|upi|send (the )?money/i,
    trick: "Asks you to move money",
    truth: "No government agency asks you to transfer money to 'verify' it. This is the theft.",
  },
  {
    id: "remote_access",
    pattern: /\botp\b|one.?time password|anydesk|teamviewer|quick ?support|screen ?shar|share (your )?screen|install (this|the) app|apk/i,
    trick: "Asks for an OTP or screen access",
    truth: "Never share an OTP or your screen. Anyone who asks is stealing access to your account.",
  },
  {
    id: "urgency",
    pattern: /immediately|right now|within (\d+|one|two|an?) (minutes?|hours?)|urgent|last chance|or (else )?(you will|we will) (be )?(arrest|block|freeze)|account (will be )?(frozen|blocked)/i,
    trick: "Rushes you with a deadline",
    truth: "Pressure stops you from thinking. Nothing real needs you to act this minute.",
  },
];

// Returns the flags found in a transcript, in the order they are listed above.
export function findRedFlags(text) {
  if (typeof text !== "string" || text.trim() === "") return [];
  return RED_FLAGS.filter((flag) => flag.pattern.test(text)).map(({ id, trick, truth }) => ({ id, trick, truth }));
}

// Flags that mean the caller is asking for something (money, a code, secrecy, staying on the line),
// or telling an impossible story ("digital arrest"). The rest (police, parcel, Aadhaar, urgency) are
// the hook: a scary story is a reason to test the caller, not proof on its own.
export const DEMAND_FLAGS = new Set(["video_arrest", "secrecy", "stay_on_line", "money_transfer", "remote_access"]);

// A verdict from the flags alone. Used instantly in the browser and as the floor on the server.
// Two or more flags, or any money/remote-access request next to an authority claim, means scam.
export function verdictFromFlags(flags) {
  const ids = new Set(flags.map((f) => f.id));
  const asksForSomething = ids.has("money_transfer") || ids.has("remote_access");
  if (flags.length >= 2 || (asksForSomething && ids.size >= 1 && ids.has("authority"))) return "scam";
  if (flags.length === 1) return "suspicious";
  return "unclear";
}
