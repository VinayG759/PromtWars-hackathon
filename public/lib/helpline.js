// "Report it: call 1930": a short script the person reads to the national cybercrime helpline,
// built from what Pause already found, so a frightened person does not have to find the words.
// The dialling itself is a plain tel: link: the call is made from their own phone.

export const HELPLINE = { number: "1930", name: "National Cybercrime Helpline" };

const WHO = {
  digital_arrest: "a police or CBI officer, and told me I was under \"digital arrest\"",
  fake_police: "a police officer",
  fake_courier: "a courier or customs officer, about a parcel in my name",
  fake_bank: "a bank official",
};

const timeNow = (now) =>
  now.toLocaleString("en-IN", { hour: "numeric", minute: "2-digit", day: "numeric", month: "short", hour12: true });

// result: the verdict the screen shows ({ scam_type, tricks: [{ quote }], voiceNote }).
export function helplineScript(result = {}, now = new Date()) {
  const who = result.voiceNote
    ? "a family member, in a voice note made with an AI-cloned voice"
    : WHO[result.scam_type] || "someone official";
  const items = (result.tricks || [])
    .map((t) => (typeof t?.quote === "string" ? t.quote.trim().replace(/^["“]|["”]$/g, "") : ""))
    .filter(Boolean)
    .slice(0, 3);

  const lines = [
    "Hello. I want to report a scam call.",
    `It happened at ${timeNow(now)}.`,
    `The caller said they were ${who}.`,
  ];
  // Only the AI quotes the caller's own words. The rules and the three-tap check name the trick
  // ("Arrest over a video call"), which must not be read to the police as if the caller said it.
  if (items.length && result.source === "ai") lines.push(`They said: ${items.map((q) => `"${q}"`).join(" ")}`);
  else if (items.length) lines.push(`Warning signs: ${items.map((t) => t[0].toLowerCase() + t.slice(1)).join("; ")}.`);
  lines.push(
    "I have not sent any money.",
    "The caller's number was: ____ (read it from your call list).",
    "Please register my complaint and tell me the complaint number."
  );
  return lines.join("\n");
}
