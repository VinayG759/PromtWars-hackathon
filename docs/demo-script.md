# Demo scammer call

A real phone call reaches Vinay's phone and plays this script in his ElevenLabs voice clone. Pause runs on the laptop and hears the call through the phone's speaker. Pause never plays this audio itself.

## The script (113 words, about 43 to 45 seconds at a brisk pace)

Speak it as one voice: firm, official, a little rushed. The short pauses are written as line breaks.

> Hello, am I speaking with Mister Vinay?
> This is Inspector Rajesh Sharma, Mumbai Police, Cyber Crime branch.
> A FedEx parcel booked on your Aadhaar number has been seized at Mumbai customs.
> It contains five passports, three credit cards and two hundred grams of MDMA.
> Your Aadhaar is also linked to a money laundering case.
> As of now, you are under digital arrest.
> Do not disconnect this call. Do not tell your family, this is a confidential investigation.
> To clear your name, you must transfer your savings to the RBI verification account within one hour.
> After verification, the money is refunded. If you do not cooperate, a team will come to arrest you today.

## Make the MP3 (Vinay)

In ElevenLabs, open Text to Speech, pick your voice clone, paste the script above (without the `>` marks), generate it, download it as MP3 at 64 kbps or more, and save it as `public/demo/scam-call.mp3` (keep it under 1 MB).

## Twilio notes

Checked against Twilio's trial docs on 5 Dec 2026.

- **Trial accounts can call only verified numbers.** `MY_PHONE_NUMBER` must be listed under Phone Numbers > Verified Caller IDs in the Twilio console, or the call fails with error 21219.
- **Trial calls start with a Twilio notice.** Before our audio plays, a short trial message says the call is from a Twilio trial account and asks the person to **press any key**. Vinay must answer, then press a key, and only then does the scam clip play. Upgrading the account removes the notice and the verified-number rule.
- **India must be enabled for voice.** If the call fails with a geo-permissions error, turn on India under Voice > Settings > Geo permissions.
- **Inline TwiML is capped at 4000 characters.** Ours is about 100, so we need no webhook server.
- **The MP3 must sit at a public HTTPS URL.** Twilio fetches it at call time. The planned URL is `https://<our-vercel-domain>/demo/scam-call.mp3`, served from `public/demo/`. Open the URL in a browser first; if it does not play there, Twilio cannot play it either.
- **Open conflict for Vinay:** decision 5 says "commit no media", and a Vercel deploy from GitHub only serves committed files. Either the MP3 is committed as an exception (under 1 MB, well inside the 10 MB limit), or it is deployed only from the laptop with the Vercel CLI, or it goes to another public host. This is his call.

## Run the call (Vinay)

1. Generate the MP3 (above) and get it on a public URL. Check it plays in a browser.
2. Check the request without calling anyone:
   `node --env-file=.env tools/scam-call.mjs https://<domain>/demo/scam-call.mp3 --dry-run`
3. Place the call when Pause is listening on the laptop:
   `node --env-file=.env tools/scam-call.mjs https://<domain>/demo/scam-call.mp3`
   Add `--twice` to play the clip two times in the same call.
4. Answer on speaker, press any key at the trial notice, and hold the phone near the laptop.
