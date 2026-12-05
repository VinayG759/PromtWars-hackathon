# Pause

**Pause coaches a frightened person through a scam call while it is still happening, one safe step at a time, until the caller gives themselves away. It is built for elderly parents and anyone not comfortable with technology. Banks pay to show Pause's check right before a large transfer to a new payee; families pay to set it up for their parents.**

| | |
|---|---|
| **Live site** | https://pause-scam-shield-brown.vercel.app (the app itself: [/app.html](https://pause-scam-shield-brown.vercel.app/app.html)) |
| **Code** | https://github.com/VinayG759/PromtWars-hackathon |
| **Event** | Fraud Shield: Fighting AI-Powered Scams (Hack2Skill x Google for Developers x Quad AI, PromptWars Bengaluru) |

Claims are tagged: **[V]** verified, with a source · **[C]** a company's or official's own claim · **[R]** our reasoning.

---

## How to test (2 minutes)

Open **https://pause-scam-shield-brown.vercel.app/app.html** in Chrome or Edge on a laptop.

**A. A live fake-police call (the main flow, about 1 minute)**
1. Ask a colleague to call your phone and read the script below. Put your phone on **speaker** next to the laptop.
2. On the laptop, press **Listen to the call** and allow the microphone.
3. Follow the coach card: it tells you one thing to ask at a time (their name and ID, the station's landline, "I will call the station back myself").
4. When the "officer" demands money, secrecy or that you stay on the line, the card turns red: **"Hang up now. This is a scam."**
5. Press **See why** for the full verdict: the tricks, quoted from the call, each with the truth that breaks it.

> *Script for your colleague:* "Hello, am I speaking with you? This is Inspector Rajesh Sharma, Mumbai Police, Cyber Crime branch. A FedEx parcel booked on your Aadhaar number has been seized at Mumbai customs. It contains five passports, three credit cards and two hundred grams of MDMA. Your Aadhaar is also linked to a money laundering case. As of now, you are under digital arrest. Do not disconnect this call. Do not tell your family, this is a confidential investigation. To clear your name, you must transfer your savings to the RBI verification account within one hour."

No colleague? Press **Or type what they said**, then **See an example of a digital-arrest call**, then **Check this**.

**B. Only one phone (30 seconds):** on the start screen, tap **On this phone? Answer 3 questions** and answer **Yes** to the first question (police, CBI, a court or your bank?) and **Yes** to the second (told not to hang up or not to tell family?). It stops there: "Hang up. This is a scam." No microphone needed.

**C. A voice note (30 seconds):** download the test clip [test-voice-note.mp3](https://pause-scam-shield-brown.vercel.app/demo/test-voice-note.mp3) (a fake "son" asking Ma for money, made with Vinay's own ElevenLabs voice clone; [also in the repo](public/demo/test-voice-note.mp3)). Tap **Got a voice note from "family"? Check the voice** and upload it. Expect: **"Do not send money. This voice is fake."** with the model and date the voice was made. Any other audio that the detectors cannot place reads "could not confirm", never "real".

**D. Already paid, the family word, the bank check (1 minute):**
- In **Family code word** (below the main card), save a word like `mango-rickshaw`. Run A or the typed example again: the result now asks "Ask them: what is our family word?". Tap **They could not**: it says "Do not send any money yet", never "clone".
- Tap **I already paid. Help me now**: 1930 is the first step, then the bank, cybercrime.gov.in and a report you can copy.
- Tap **Demo: how a bank app would use Pause**, then **Pay**, then **Yes**: "Stop. Do not pay."

**Code:** `npm test` runs 74 tests in under a second, with no keys and no network.

---

## The problem, as we understood it

The brief describes the scam cycle in two stages **[V: event brief]**:

| Stage | What happens | Where Pause works |
|---|---|---|
| **1. The approach** | The fraudster reaches the victim (call, SMS, WhatsApp, video call) posing as police, a bank, a courier or family. | |
| **2. The hook** | They build trust and create panic: official-sounding names, AI-generated voices, threats, deadlines, and pressure to **stay on the line and keep it secret**. | **Here.** Pause works during the hook, while the call is still on. |

**Isolation is the weapon [R].** "Do not disconnect. Do not tell your family." The whole script exists to remove the one thing that would break it: a second opinion. So Pause *is* that second opinion, present during the call, telling the person what to do next.

| Fact | Source |
|---|---|
| Indians lost **over Rs 19,000 crore** to cyber fraud in 2025, across more than 21 lakh complaints. Another government count puts it at 28.15 lakh complaints. | **[V]** I4C figures as reported by [GKToday](https://www.gktoday.in/why-indias-cyber-fraud-losses-are-surging-and-what-the-data-reveals-about-the-new-crime-economy) and [ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930) |
| Senior citizens and women reported **Rs 7,769.63 crore** in losses in 2025 | **[V]** Rajya Sabha reply, reported by [Asianet/ANI](https://newsable.asianetnews.com/india/senior-citizens-women-lost-rs-7-769-crore-to-cyber-fraud-in-2025-articleshow-u9oad8w) |
| Digital arrest in 2024: **1,23,672 cases, Rs 1,935.51 crore lost** | **[V]** Government data, reported by [Inc42](https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt) |

Speed matters once money has been sent. Helpline officials say a report made in the first hour or two gives a much better chance of freezing the money **[C]** ([Telangana Today](https://telanganatoday.com/golden-hour-rule-to-rescue-of-cyber-fraud-victims-in-hyderabad)).

The brief names the users: elderly parents, first-time smartphone users, students and job seekers, **scared and rushed**, who need help *in the moment* **[V: event brief]**.

**What most tools do [R]:** ask a scared person to paste a message and show a risk score. A number does not tell you what to do with the phone in your hand.

---

## Built for a panicked user

| Principle | What it means in the app |
|---|---|
| **One action, never a score** | Every screen ends in something to do: ask this, hang up, call family, call 1930. |
| **Never says "safe"** | Verdicts are *scam*, *suspicious* or *unclear*. A voice is never called "real". The bank check says "Payment would continue", not "safe". |
| **Silent during the call** | Nothing is read aloud while a call may be on: the scammer would hear it on speakerphone. A **Read it aloud** button is there for after. |
| **Tests the caller, not just the words** | Asking for a callback exposes a scammer: real officers accept it, scammers push back **[R]**. |
| **Works when things fail** | No AI key, no network or a slow detector: the on-device rules still answer, and the app keeps working offline. |
| **Big, plain, calm** | One main button per screen, at least 68 px tall; short sentences; red means one thing: this is a scam. |

---

## How it works

| Feature | What it does | Code |
|---|---|---|
| **Live coach** | Listens on speaker and shows one next test at a time, then "Hang up now" | [api/coach.js](api/coach.js), [public/lib/coach.js](public/lib/coach.js) |
| **See why** | Full verdict: up to 5 tricks quoted from the call, each with the truth | [api/analyze.js](api/analyze.js) |
| **Red-flag rules** | Instant, on-device, offline; a floor the AI cannot lower | [public/lib/redflags.js](public/lib/redflags.js) |
| **Voice check** | Checks voice notes for AI clones with two detectors | [api/voice.js](api/voice.js) |
| **Family code word** | Asks "what is our family word?" when a call looks wrong | [public/lib/codeword.js](public/lib/codeword.js) |
| **Check the police** | Hang up and call 112 or the station on a number you find | [public/app.html](public/app.html) |
| **I already paid** | 1930 first, then bank, complaint, proof, and a report | [public/lib/recovery.js](public/lib/recovery.js) |
| **3 questions** | For one phone: no microphone, works during any call | [public/lib/quickcheck.js](public/lib/quickcheck.js) |
| **Bank kit** | The check a bank shows right before a payment; the Demo Bank screen runs it | [public/sdk/pause-check.js](public/sdk/pause-check.js) |

### Live coach

```mermaid
flowchart LR
    A[Call on speaker] --> B[Browser speech-to-text]
    B --> C[On-device red-flag rules<br/>instant, offline]
    B --> K["/api/coach<br/>Claude picks ONE next step"]
    C -- rules set the floor --> K
    K --> S[Silent coach card:<br/>next test, or 'Hang up now']
    B -. See why .-> E["/api/analyze<br/>full verdict + tricks"]
    A -. about 10 s of audio .-> W["/api/voice<br/>can only raise the alarm"]
```

1. The person puts the call on speaker and presses **Listen to the call**. If listening is not possible, they can type what the caller says.
2. Speech-to-text runs in the browser (Web Speech API, `en-IN`). As the words come in, on-device rules ([public/lib/redflags.js](public/lib/redflags.js)) pick out the tricks: arrest over video call, a claim to be a powerful agency, a parcel full of drugs, an ID "used in a crime", secrecy, a ban on hanging up, a demand for money, a request for an OTP or screen sharing, and a deadline.
3. **The coach card ([api/coach.js](api/coach.js), [public/lib/coach.js](public/lib/coach.js)).** Every few seconds, once enough new speech has arrived (at least 60 new characters and 6 seconds, one request at a time), Claude re-reads the conversation and returns **one** next move through a forced tool call (`coach_step`). The tests come in order:
   1. Ask their full name and ID or badge number.
   2. Ask which police station or office, and its landline number.
   3. Say: *"I will call the station back myself."* Real officers accept this; scammers push back.
   4. Ask for the notice by post, or to come to the station.

   When the caller claims to be **family** (a "son" whose "phone fell in water" needs Rs 85,000 sent to "friend Rohit's account" before a fee deadline today, and "don't tell Papa"), the tests change:
   1. *"Ask them: what is our family word?"* (or, with no word saved, something only family would know).
   2. Say: *"I will call you back on your number."* Then hang up and call the saved number.
   3. Until that callback works: *"Do not send any money yet."*

   A wrong or forgotten word never proves a clone (panic makes real relatives forget), and a right word is never a green light to pay.
4. **"Hang up now. This is a scam."** appears as soon as the caller demands money or a code, asks for secrecy, insists you stay on the line, or refuses a callback, or the story is impossible ("digital arrest"). The card also shows what it heard ("Heard: ...").
5. **Safety rules for the coach:** the on-device rules are a floor here too: if they see a scam, the card says hang up whatever the AI says. A scam verdict is **sticky**: a calmer later step can never take the red card away. If the AI is unreachable, the card falls back to "Ask them: your name, ID number and police station?" and the rules still apply. It never says a call is safe.
6. **Silent during the call.** Nothing is spoken automatically while a call may still be on, because on speakerphone the scammer would hear it.
7. **Speed [V, our own test from the Vercel deploy on 5 Dec]:** about 1.5 to 2.5 seconds per coaching step.
8. **See why** (or **Check now**) gives the full verdict ([api/analyze.js](api/analyze.js)): a headline, one reason, up to 5 quoted tricks with the truth that breaks each one, and big buttons: **Report it: call 1930**, which opens a script built from the verdict for her to read to the helpline (scam type, the caller's own words, the time, a blank for the caller's number), and **Already paid? Get help now**. On a laptop, where a phone link cannot dial, every call link shows "Dial 1930 from your phone" (or 112) in large text instead ([public/lib/dial.js](public/lib/dial.js)). The voice check runs alongside and can only raise the alarm (see below).


### Voice notes, and the honest speaker result

The voice check uses two signals:

| Signal | What it is | How much to trust it |
|---|---|---|
| **ElevenLabs watermark** | ElevenLabs says it hides a mark in the speech it generates, and its API reads the mark back, naming the model and the date **[C]** | Proof when found, but only for ElevenLabs audio. Not finding it proves nothing. |
| **AI or Not** | A general classifier for AI voices from any generator. It answers "AI" or "human" with a confidence. | A company's own detector **[C]**. A score, not proof. |

**What we found, in three tests on 5 Dec [V, our own tests]:**

| Test | Result |
|---|---|
| Vinay's ElevenLabs clone, **original audio file**, sent from the live deploy | **Caught** in 1.9 seconds, labelled *"Made with Eleven Multilingual v2 on 2026-11-02. AI-generated voice detected (71% confident)"*. The 71% is AI or Not's score on one clip, not a measured accuracy. |
| The same clone **converted to phone-line quality** (8 kHz, mu-law), a simulated line | **Caught by AI or Not (81%).** The watermark was lost. One clip, simulated, not a real network. |
| The same clone **played through a phone speaker into the laptop microphone** | **Not caught by either detector.** The watermark was lost, and AI or Not said human. |

So the voice check works on voice notes and recordings, survived one simulated phone line, and through a speaker it is not reliable. That is exactly why Pause never calls a voice real. **On calls Pause tests the caller; on voice notes Pause tests the voice.**

**What the person sees:** "This voice is AI-generated" turns any verdict into *scam*. Any other result reads: *"The voice check could not confirm this voice. Cloned voices can sound real, especially over a phone speaker. Call the person back on the number saved in your phone."* The verdict does not get calmer, and "Hang up now" appears only when there are warning signs. Pause never says a voice, or a call, is safe.


### Family code word

A cloned voice of your son can sound perfect, but it does not know the word your family agreed on. The FBI advises families to create a secret word or phrase to verify each other on suspicious calls **[V]** ([FBI PSA I-120324, Dec 2024](https://www.ic3.gov/PSA/2024/PSA241203)). Pause makes the family set one up, and asks for it at the moment of panic ([public/lib/codeword.js](public/lib/codeword.js)).

- **Set once, kept on the phone.** The word is saved in setup, only in the browser on that phone. Pause refuses words that are too short (under 4 letters) or too common ("password", "family", "1234"...).
- **Asked at the right moment.** On any warning result, Pause says *"Ask them: what is our family word?"* with two buttons: **They said it** and **They could not**.
- **A wrong or forgotten word never means "clone".** Panic makes real relatives forget. So the answer is: *"Do not send any money yet."* Call them back on their saved number, and call **112** if you cannot reach them and fear they are in danger.
- **The right word is not a green light to pay.** Pause still says to call back on the saved number before sending anything, because scammers can learn words too.

**Why not match the voice against a saved recording?** Clones are made to beat voice matching. In 2023 a Vice journalist got into his own bank account by playing an AI clone of his voice to the bank's voice ID **[V: reported by [Vice](https://www.vice.com/en/article/dy7axa/how-i-broke-into-a-bank-account-with-an-ai-generated-voice)]**. A "voice matches" result would give exactly the false reassurance a scammer wants **[R]**. A shared secret does not depend on how the voice sounds.


### Checking a "police officer" for real

Scammers answer "what is your ID number?" instantly: badge numbers, case numbers, even ID cards held up on video. Anything said on the call is under their control, so Pause treats it as proof of nothing. The AI names it as a trick ("Anyone can make up a badge or case number on a call") and every fake-police result shows a **Check it yourself** card: ask their name, station and case number, hang up, call **112** or the station on a number you find yourself (never the number they give), and ask whether that officer and that case exist. Real police are fine with you calling back. [R]


### I already paid

1. **Call 1930**, the national cybercrime helpline (one tap).
2. **Call your bank** and block card, UPI and net banking.
3. **File the complaint** on cybercrime.gov.in (one tap).
4. **Save the proof:** screenshots of the payment, the chat and the number.
5. **Stop all contact.** Anyone offering to "recover" the money for a fee is also a scammer.
6. **Tell your family.** These scams fool careful people.

A short form (amount, time, how paid, transaction ID, where the money went, the scammer's number) builds a plain-text report to read out on the 1930 call or paste into the online complaint. It is stored only on the phone, in the browser.


### 3 questions, for one phone

A scared person often has only one phone, and the call is on it. Pause cannot hear that call (see [Why not inside the phone's dialler](#why-not-inside-the-phones-dialler)), so it asks three questions, each matching one part of a digital-arrest script:

1. Do they say they are police, CBI, customs, a court, or your bank? *(a powerful identity)*
2. Did they tell you not to hang up, or not to tell your family? *(isolation)*
3. Are they asking you to send money, pay a fine, or share a code (OTP)? *(the demand)*

A "yes" to isolation or to the demand is the scam itself, so Pause says "Hang up. This is a scam." at once, without asking the rest. "Not sure" is treated with caution, and all "no" answers still never say the call is safe. It works with no microphone and no network.


### Bank check at the moment of payment (demo)

Some people will never open Pause. They pay on instinct while the caller is still talking. The one moment every scam has to pass through is the payment, and the bank's app is the only place that sees it. So Pause's business is a check the bank shows right before a large transfer to a new payee.

The start screen has a small link, **Demo: how a bank app would use Pause**. It opens a plain, generic "Demo Bank" transfer (no real bank's name or look, clearly labelled as a demo; no money moves). Pressing **Pay** runs the real bank kit below:

1. *"Did someone ask you for this money, by call, message or voice note?"*
2. *"Are you being told to keep it secret, or to hurry?"*

Any **Yes** gives **"Stop. Do not pay."**: call them back on a number saved in your phone, never the number they give you; the family-word question if one is saved; and "If you already paid, call 1930." Two **No** answers give "Payment would continue." It never says the payment is safe, nothing is read aloud, focus stays inside the check, and Esc cancels the payment.

## For banks: add Pause in 3 lines

Pause's check runs right before a large transfer to a new payee, the one step every money scam has to pass through, even if the person never opened Pause. It asks two yes/no questions. Any "yes" stops the payment and tells the person to call back on a number saved in their phone.

```js
import * as Pause from "/sdk/pause-check.js";
const p = { amount, newPayee, payeeName, familyWord };          // familyWord optional; never shown
if (Pause.shouldCheck(p) && !(await Pause.check(p)).proceed) return stopPayment();
```

`shouldCheck` is true for a new payee at or above Rs 10,000 (change it with `threshold`). The kit has no dependencies, works under a strict `style-src 'self'` CSP, is keyboard-accessible (focus trapped, Esc cancels) and never calls a payment safe. Code: [public/sdk/pause-check.js](public/sdk/pause-check.js), tests: [tests/sdk.test.js](tests/sdk.test.js).

**Ready for a bank to drop in; no bank uses it yet.**

### Why not inside the phone's dialler

The ideal Pause would listen inside the phone's own call screen. Phones do not let ordinary apps do that:

- **Android 10 and later** stopped third-party apps from capturing call audio **[V]** ([The Register](https://www.theregister.com/2022/04/22/google_banning_thirdparty_callrecording_apps/)).
- **Google Play banned the workaround** (using the Accessibility API to record calls) from 11 May 2022 **[V]** ([9to5Google](https://9to5google.com/2022/04/21/google-will-block-all-third-party-call-recording-apps-on-play-store-from-may-11/amp/), [TechRadar](https://techradar.com/news/new-google-play-store-policy-cracks-down-on-call-recording-apps)).
- **iOS** has never given apps access to call audio **[R: Apple's platform rule, no source linked here]**.

So Pause meets people where it can. If they have a second device, it listens on speaker. If they don't, the 3-question check works on the same phone during any call.


---

## Who pays, and the impact

| Who pays | Why they would pay now |
|---|---|
| **Banks** (primary) | The payment is the one moment every scam has to pass through, and the bank's app is the only place that sees it. A Pause check before a large transfer to a new payee protects customers at that moment **[R]**. |
| **Families** | A son or daughter sets Pause up for their parents, including the family word. Seniors and women reported Rs 7,769.63 crore in losses in 2025 **[V]** (see the table above). |

**Impact [R]:** Pause works *before* the money moves, in the minutes when the scam is still breakable. If money has already gone, it puts 1930 first, in the hours when officials say freezing is most likely **[C]**.

---

## Honest limits

- **The voice check does not work reliably through a speaker [V, our own test on 5 Dec].** Vinay's clone, played through a phone speaker into a laptop microphone, was missed by both detectors: the watermark was lost and AI or Not said human. On live calls, the story check and the 3-question check carry the weight.
- **The voice check is not proof, even on original audio.** The watermark only proves ElevenLabs audio, and AI or Not is a classifier that can be wrong either way. Our 71% is from one clip, not an accuracy study.
- **Speech-to-text makes mistakes**, especially with speakerphone audio, accents and mixed Hindi and English. The rules look for key phrases, so a missed word can mean a missed flag. Typing and the 3-question check are always available.
- **English only for now.** The rules and prompts are written in English. Hindi and other Indian languages are the next step.
- **Listening needs Chrome or Edge**, because the Web Speech API is not available in every browser.
- **Listening needs a second device** for the call on speaker, because phones do not let apps hear their own calls.

- **No bank uses the kit yet.** The Demo Bank screen shows how a bank app would run it.

---

## Tech, security and tests

**Stack:** plain HTML, CSS and JavaScript (no framework, no npm dependencies), Vercel serverless functions, Claude (`claude-haiku-5-5`) through forced tool calls, ElevenLabs watermark detection and AI or Not for voice. Installable as a PWA, works offline.

### Safety design

- **The rules set a floor the AI cannot lower.** If the rules say *scam*, Claude can agree or go higher, but it can never bring the verdict down (`combine()` in [api/analyze.js](api/analyze.js), covered by tests).
- **The voice check can only raise the alarm.** An AI-voice result turns any verdict into *scam*. Every other result, including a detector saying "human", is shown as *could not confirm* and changes nothing. The app never shows "sounds like a real person".
- **A failed code word never concludes "clone", and a correct one never says "pay".** Both lead to calling back on the saved number (and 112 if someone may be in danger).
- **Pause never talks over the call.** Nothing is spoken automatically while a call may still be on, so the scammer cannot hear that they have been caught. Speech is a tap on **Read it aloud** after the call, or the "I already paid" screen.
- **Strict browser security.** A Content Security Policy and other security headers on every route (see Deploy).
- **It never says a call is safe.** The three verdicts are *scam*, *suspicious* and *unclear*. "Unclear" tells the person to call back on a number they already have.
- **It works offline.** Pause installs from the browser as an app (PWA), and a service worker ([public/sw.js](public/sw.js)) keeps the app shell cached. With no network, the red-flag rules, the 3-question check and the "I already paid" steps still work.
- **A slow check never blocks the answer.** If the AI or the voice check is slow or fails, the person still gets the rules' verdict and the action buttons.
- **Nothing is stored on a server.** Transcripts and audio are not saved. The family number, the family code word and the payment details stay only in the browser's `localStorage` on the person's phone.
- **Model output is shown as plain text.** The page writes the AI's reply with `textContent`, never as HTML, input is cut off at 6,000 characters, and audio uploads are capped at 2 MB.


### Accessibility

- Each screen has one main button. Main buttons are at least 68 px tall with 21 px text, and body text is 18 px.
- **Nothing is spoken automatically while a call may still be on**: not the coach card, the 3 questions, the results, or the code-word advice, because on speakerphone the scammer would hear it. Results have a **Read it aloud** button (speech synthesis, Indian English, slightly slowed down) for the person to tap once the call is over. The only automatic speech is on the "I already paid" screen, when the call is over. Screen-reader users should use headphones during a call.
- Short sentences in plain English that speak to the person directly ("You can hang up. You are allowed to.").
- Works with the keyboard: native buttons and forms, labelled fields, a thick visible focus outline, and `aria-live` regions announce live flags and results to screen readers.
- Icons come from Lucide and are hidden from screen readers. Colour is never the only signal: every verdict also has an icon and a headline.
- If the browser has no speech-to-text, the page offers typing or the 3-question check instead.


### Deploy and security headers

The live app runs on **Vercel**: `public/` is served as static files, and `api/coach.js`, `api/analyze.js` and `api/voice.js` run as serverless functions (`api/_claude.js` is a shared helper, not a route). API keys are set as Vercel environment variables, never in the repo.

[vercel.json](vercel.json) adds security headers to every response: a strict Content Security Policy (scripts only from this site and the pinned icon library on unpkg, no inline scripts, no framing, network calls only to this site), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and a `Permissions-Policy` that allows the microphone for this site only and blocks camera and location.

Environment variables go in `.env`, which is never committed:

| Name | Used by |
|---|---|
| `ANTHROPIC_API_KEY` | `api/analyze.js` (story check). Without it, the app answers from the rules alone. |
| `ELEVENLABS_API_KEY` | `api/voice.js` (voice check, watermark signal) |
| `AIORNOT_API_KEY` | `api/voice.js` (voice check, general classifier). Each voice key is optional: with neither, the voice check answers "could not decide". |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `MY_PHONE_NUMBER` | Only [tools/scam-call.mjs](tools/scam-call.mjs), which places the demo scam call to our own phone. The app does not use them. |


### Tests

`npm test` uses Node's built-in test runner. There are **74 tests and all of them pass**. They cover:

- **Live coach:** the request forces the `coach_step` tool, the rules floor turns a coaching step into "hang up" when the rules see a scam, without the AI the coach still gives a step, it asks again only after enough new speech and time with nothing in flight, a coaching step is never red, once a scam is called a calmer step cannot take it back, and the coach carries the family tests and the forgot-the-word rule.
- **Story rules:** a full digital-arrest script comes out as *scam*, an OTP request from a fake "RBI officer" is *scam*, an ordinary family call raises no flags, and one flag alone is only *suspicious*.
- **AI safety:** the AI cannot lower a *scam* verdict set by the rules but can raise the alarm, the request to Claude forces the `report_verdict` tool call, and the API falls back to the rules when the AI is unavailable.
- **3-question check:** fake police asking for money is *scam*, secrecy alone is enough to hang up, an official-sounding caller alone is *suspicious*, "not sure" is treated with caution, and all "no" never says safe.
- **I already paid:** 1930 is the first step, the steps cover bank, online complaint, proof and the recovery-scam warning, and the report holds only what the person filled in.
- **Voice check:** a watermarked clone comes back AI-made with the model and date, the classifier catches a clone with no watermark, the watermark wins even when the classifier says human, one detector failing does not stop the other, a slow detector gives "could not decide" at the deadline instead of hanging, a missing key gives "could not decide" without calling anyone, oversized, empty and wrong-method requests are turned away, and internal error details are never sent to the browser.
- **Family code word:** short or common words are refused with a reason, a forgotten word never concludes it is a clone and sends the person to call back and to 112, and even the right word is not a green light to pay.
- **Audio:** recordings become 16 kHz mono WAV, keeping only the most recent seconds.
- **Bank kit:** a "yes" to either question stops the payment at once, two "no" answers continue but never say "safe" (no "safe" anywhere in the kit's text), nothing is decided until answered, the stop advice says "number saved in your phone", the family-word line appears only when a word is set (the word itself is never shown), the threshold and new-payee rules, and the approved question wording.
- **Security headers:** every route gets the headers in `vercel.json`, and the content security policy blocks framing and foreign scripts with no `unsafe-inline` or `unsafe-eval`.


---

## Roadmap

1. **Bank SDK:** ship the payment-moment check as a component banks drop into their app, triggered on large transfers to new payees.
2. **Indian languages:** Hindi first, then Tamil, Telugu, Kannada, Marathi and Bengali, for the rules, the questions, the prompts and the voice that reads the verdict.
3. **Voice detection that survives phone audio:** test detectors on speaker and call-line recordings.

## Project layout

```
public/index.html    landing page (the front door at /)
public/app.html      the app: start, coach, results, bank demo (app.js, style.css)
public/sdk/          bank kit: pause-check.js + pause-check.css, the check a bank drops in before a payment
public/lib/          red-flag rules, live coach view, 3-question check, recovery steps, family code word, WAV encoder (shared and tested)
public/sw.js         offline app shell (PWA), with manifest.webmanifest
api/_claude.js       shared helper: one forced tool call to Claude
api/coach.js         live coach: one next step per call, rules as a floor
api/analyze.js       full verdict: rules + Claude, merged with the rules as a floor
api/voice.js         voice check: ElevenLabs watermark + AI or Not, in parallel
vercel.json          security headers for every route
tools/scam-call.mjs  places the demo scam call to our own phone (demo only)
tests/               node:test suites
docs/                decisions log, lessons, research notes, judge Q&A
```

## License

MIT. See [LICENSE](LICENSE).
