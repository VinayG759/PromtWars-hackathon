# Pause

**Pause tells a frightened person on a scam call the one thing to do next (hang up, call family, or call 1930) and checks voice notes for AI-cloned voices. Banks pay to put it inside their apps, right before a large transfer, and families pay for it for elderly parents.**

Live app: **https://pause-scam-shield-brown.vercel.app** · Code: **https://github.com/VinayG759/PromtWars-hackathon**
Built for Fraud Shield: Fighting AI-Powered Scams (Hack2Skill x Google for Developers x Quad AI, PromptWars)

Claims are tagged: **[V]** verified, with a source · **[C]** a company's or official's own claim · **[R]** our reasoning.

---

## The problem

The worst scams work while the call is still going on. A "police officer" says you are under *digital arrest*. A cloned voice of your son says he has been in an accident. The caller keeps you on the line, tells you not to tell anyone, and pushes you to pay now. Cutting you off from anyone who could give a second opinion is the whole trick.

| Fact | Source |
|---|---|
| Indians lost **over Rs 19,000 crore** to cyber fraud in 2025, across more than 21 lakh complaints. Another government count puts it at 28.15 lakh complaints. | **[V]** I4C figures as reported by [GKToday](https://www.gktoday.in/why-indias-cyber-fraud-losses-are-surging-and-what-the-data-reveals-about-the-new-crime-economy) and [ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930) |
| Senior citizens and women reported **Rs 7,769.63 crore** in losses in 2025 | **[V]** Rajya Sabha reply, reported by [Asianet/ANI](https://newsable.asianetnews.com/india/senior-citizens-women-lost-rs-7-769-crore-to-cyber-fraud-in-2025-articleshow-u9oad8w) |
| Digital arrest in 2024: **1,23,672 cases, Rs 1,935.51 crore lost** | **[V]** Government data, reported by [Inc42](https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt) |

Speed matters once money has been sent. Helpline officials say a report made in the first hour or two gives a much better chance of freezing the money **[C]** ([Telangana Today](https://telanganatoday.com/golden-hour-rule-to-rescue-of-cyber-fraud-victims-in-hyderabad)).

**Our view [R]:** most scam tools ask a scared person to paste a message and then show a risk score. A number does not tell you what to do. Pause gives the person a calm second voice during the call and one action they can take.

## Three ways in

The start screen offers three doors, one for each situation a person can be in.

| Door | When to use it | What happens |
|---|---|---|
| **Listen on speaker** | The call is on one phone, and Pause is open on a second device (another phone, a laptop) | Pause hears the call and **coaches** the person silently, one test at a time (ask name and ID, ask the station's landline, "I will call the station back myself"), until the caller gives themselves away. Then: "Hang up now. This is a scam." |
| **On this phone? Answer 3 questions** | The person has only the phone the call is on, including WhatsApp and video calls | Three yes/no questions, no microphone needed. It stops early as soon as the answer is clear ([public/lib/quickcheck.js](public/lib/quickcheck.js)) |
| **I already paid. Help me now** | The money has gone | The fastest steps in order, starting with 1930, plus a report to read out on the call ([public/lib/recovery.js](public/lib/recovery.js)) |

There is also a small link on the start screen: **Got a voice note from "family"? Check the voice.** It uploads a voice note or recording to the voice check. This is where the voice check works best, because it gets the original audio.

### 1. Listen on speaker: live coaching

A scared person does not need a verdict in the first ten seconds. They need to know what to do *while the call goes on*. So while Pause listens, it coaches: one next test at a time, shown silently on screen.

```mermaid
flowchart LR
    A[Call on speaker] --> B[Browser speech-to-text]
    B --> C[On-device red-flag rules<br/>instant, offline]
    B --> K["/api/coach<br/>Claude picks ONE next step"]
    C -- rules set the floor --> K
    K --> S[Silent coach card:<br/>next test, or 'Hang up now']
    B -. Check now .-> E["/api/analyze<br/>full verdict + tricks"]
    A -. about 10 s of audio .-> W["/api/voice<br/>can only raise the alarm"]
```

1. The person puts the call on speaker and presses **Listen to the call**. If listening is not possible, they can type what the caller says.
2. Speech-to-text runs in the browser (Web Speech API, `en-IN`). As the words come in, on-device rules ([public/lib/redflags.js](public/lib/redflags.js)) pick out the tricks: arrest over video call, a claim to be a powerful agency, a parcel full of drugs, an ID "used in a crime", secrecy, a ban on hanging up, a demand for money, a request for an OTP or screen sharing, and a deadline.
3. **The coach card ([api/coach.js](api/coach.js), [public/lib/coach.js](public/lib/coach.js)).** Every few seconds, once enough new speech has arrived (at least 60 new characters and 6 seconds, one request at a time), Claude re-reads the conversation and returns **one** next move through a forced tool call (`coach_step`). The tests come in order:
   1. Ask their full name and ID or badge number.
   2. Ask which police station or office, and its landline number.
   3. Say: *"I will call the station back myself."* Real officers accept this; scammers push back.
   4. Ask for the notice by post, or to come to the station.

   When the caller claims to be **family** (a crying "Ma, it's me", then a "doctor" or "police officer" takes over), the tests change:
   1. *"Ask them: what is our family word?"* (or, with no word saved, something only family would know).
   2. Say: *"I will call you back on your number."* Then hang up and call the saved number.
   3. Until that callback works: *"Do not send any money yet."*

   A wrong or forgotten word never proves a clone (panic makes real relatives forget), and a right word is never a green light to pay.
4. **"Hang up now. This is a scam."** appears as soon as the caller demands money or a code, asks for secrecy, insists you stay on the line, or refuses a callback, or the story is impossible ("digital arrest"). The card also shows what it heard ("Heard: ...").
5. **Safety rules for the coach:** the on-device rules are a floor here too: if they see a scam, the card says hang up whatever the AI says. A scam verdict is **sticky**: a calmer later step can never take the red card away. If the AI is unreachable, the card falls back to "Ask them: your name, ID number and police station?" and the rules still apply. It never says a call is safe.
6. **Silent during the call.** Nothing is spoken automatically while a call may still be on, because on speakerphone the scammer would hear it.
7. **Speed [V, our own test from the Vercel deploy on 5 Dec]:** about 1.5 to 2.5 seconds per coaching step.
8. **Check now** gives the full verdict ([api/analyze.js](api/analyze.js)): a headline, one reason, up to 3 quoted tricks with the truth that breaks each one, and big buttons: **Call my family** and **Already paid? Call 1930**. The voice check runs alongside and can only raise the alarm (see below).

### 2. On this phone? Answer 3 questions

A scared person often has only one phone, and the call is on it. Pause cannot hear that call (see [Why not inside the phone's dialler](#why-not-inside-the-phones-dialler)), so it asks three questions instead. Each one matches one part of a digital-arrest script:

1. Do they say they are police, CBI, customs, a court, or your bank? *(a powerful identity)*
2. Did they tell you not to hang up, or not to tell your family? *(isolation)*
3. Are they asking you to send money, pay a fine, or share a code (OTP)? *(the demand)*

A "yes" to isolation or to the demand is the scam itself, so Pause says "Hang up. This is a scam." at once, without asking the rest. "Not sure" is treated with caution, and all "no" answers still never say the call is safe. It works with no microphone and no network.

### 3. I already paid. Help me now

Six steps in the order that gives the best chance of freezing the money:

1. **Call 1930**, the national cybercrime helpline (one tap).
2. **Call your bank** and block card, UPI and net banking.
3. **File the complaint** on cybercrime.gov.in (one tap).
4. **Save the proof:** screenshots of the payment, the chat and the number.
5. **Stop all contact.** Anyone offering to "recover" the money for a fee is also a scammer.
6. **Tell your family.** These scams fool careful people.

A short form (amount, time, how paid, transaction ID, where the money went, the scammer's number) builds a plain-text report to read out on the 1930 call or paste into the online complaint. It is stored only on the phone, in the browser.

## Two checks: the story and the voice

| Check | What it looks at | Status |
|---|---|---|
| **Story check** | What the caller *says*: authority, secrecy, urgency, money. The on-device rules and Claude both read it. | **Live**. Carries live calls, with the 3-question check |
| **Voice check** | Whether the caller's *voice* was made by AI. About 10 seconds of audio goes to [api/voice.js](api/voice.js), which asks two detectors at the same time (below). An AI result from either one wins. | **Live**. Works on original audio (voice notes, recordings). **Not reliable through a speaker** |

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

On a live call, the story check and the 3-question check carry the weight **[R]**. A clone can sound perfect on speaker, but it still has to tell the same story to get money: an emergency, secrecy, a payment. Checking the story works whatever the voice sounds like.

## Checking a "police officer" for real

Scammers answer "what is your ID number?" instantly: badge numbers, case numbers, even ID cards held up on video. Anything said on the call is under their control, so Pause treats it as proof of nothing. The AI names it as a trick ("Anyone can make up a badge or case number on a call") and every fake-police result shows a **Check it yourself** card: ask their name, station and case number, hang up, call **112** or the station on a number you find yourself (never the number they give), and ask whether that officer and that case exist. Real police are fine with you calling back. [R]

## Family code word

A cloned voice of your son can sound perfect, but it does not know the word your family agreed on. The FBI advises families to create a secret word or phrase to verify each other on suspicious calls **[V]** ([FBI PSA I-120324, Dec 2024](https://www.ic3.gov/PSA/2024/PSA241203)). Pause makes the family set one up, and asks for it at the moment of panic ([public/lib/codeword.js](public/lib/codeword.js)).

- **Set once, kept on the phone.** The word is saved in setup, only in the browser on that phone. Pause refuses words that are too short (under 4 letters) or too common ("password", "family", "1234"...).
- **Asked at the right moment.** On any warning result, Pause says *"Ask them: what is our family word?"* with two buttons: **They said it** and **They could not**.
- **A wrong or forgotten word never means "clone".** Panic makes real relatives forget. So the answer is: *"Do not send any money yet."* Call them back on their saved number, and call **112** if you cannot reach them and fear they are in danger.
- **The right word is not a green light to pay.** Pause still says to call back on the saved number before sending anything, because scammers can learn words too.

**Why not match the voice against a saved recording?** Clones are made to beat voice matching. In 2023 a Vice journalist got into his own bank account by playing an AI clone of his voice to the bank's voice ID **[V: reported by [Vice](https://www.vice.com/en/article/dy7axa/how-i-broke-into-a-bank-account-with-an-ai-generated-voice)]**. A "voice matches" result would give exactly the false reassurance a scammer wants **[R]**. A shared secret does not depend on how the voice sounds.

## Why not inside the phone's dialler

The ideal Pause would listen inside the phone's own call screen. Phones do not let ordinary apps do that:

- **Android 10 and later** stopped third-party apps from capturing call audio **[V]** ([The Register](https://www.theregister.com/2022/04/22/google_banning_thirdparty_callrecording_apps/)).
- **Google Play banned the workaround** (using the Accessibility API to record calls) from 11 May 2022 **[V]** ([9to5Google](https://9to5google.com/2022/04/21/google-will-block-all-third-party-call-recording-apps-on-play-store-from-may-11/amp/), [TechRadar](https://techradar.com/news/new-google-play-store-policy-cracks-down-on-call-recording-apps)).
- **iOS** has never given apps access to call audio **[R: Apple's platform rule, no source linked here]**.

So Pause meets people where it can. If they have a second device, it listens on speaker. If they don't, the 3-question check works on the same phone during any call.

## Check at the moment of payment (bank SDK demo)

Some people will never open Pause. They pay on instinct while the caller is still talking. The one moment every scam has to pass through is the payment, and the bank's app is the only place that sees it. So Pause's business is a check the bank shows right before a large transfer to a new payee.

The start screen has a small link, **Demo: how a bank app would use Pause**. It opens a plain, generic "Demo Bank" transfer (no real bank's name or look, clearly labelled as a demo; no money moves). Pressing **Pay** brings up the Pause check ([public/lib/paycheck.js](public/lib/paycheck.js)):

1. *"Wait. Did someone on a call ask you to make this payment?"*
2. *"Are you being told to keep it secret, or to hurry?"*

Any **Yes** gives **"Stop. Do not pay."**: call them back on a number saved in your phone, the family-word question (if a word is saved), **Call 1930**, and **Check if they're real police**. Two **No** answers give "Payment would continue." It never says the payment is safe, and nothing is read aloud.

## Safety design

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

## Accessibility

The people Pause is for are scared, rushed and often not comfortable with technology.

- Each screen has one main button. Main buttons are at least 68 px tall with 21 px text, and body text is 18 px.
- **Nothing is spoken automatically while a call may still be on**: not the coach card, the 3 questions, the results, or the code-word advice, because on speakerphone the scammer would hear it. Results have a **Read it aloud** button (speech synthesis, Indian English, slightly slowed down) for the person to tap once the call is over. The only automatic speech is on the "I already paid" screen, when the call is over. Screen-reader users should use headphones during a call.
- Short sentences in plain English that speak to the person directly ("You can hang up. You are allowed to.").
- Works with the keyboard: native buttons and forms, labelled fields, a thick visible focus outline, and `aria-live` regions announce live flags and results to screen readers.
- Icons come from Lucide and are hidden from screen readers. Colour is never the only signal: every verdict also has an icon and a headline.
- If the browser has no speech-to-text, the page offers typing or the 3-question check instead.

## Run it locally

Requirements: Node.js 20 or newer and the [Vercel CLI](https://vercel.com/docs/cli). No npm packages to install.

```bash
npm test          # runs the test suite, no network or keys needed
vercel dev        # serves public/ and the api/ functions locally
```

## Deploy

The live app runs on **Vercel**: `public/` is served as static files, and `api/coach.js`, `api/analyze.js` and `api/voice.js` run as serverless functions (`api/_claude.js` is a shared helper, not a route). API keys are set as Vercel environment variables, never in the repo.

[vercel.json](vercel.json) adds security headers to every response: a strict Content Security Policy (scripts only from this site and the pinned icon library on unpkg, no inline scripts, no framing, network calls only to this site), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, and a `Permissions-Policy` that allows the microphone for this site only and blocks camera and location.

Environment variables go in `.env`, which is never committed:

| Name | Used by |
|---|---|
| `ANTHROPIC_API_KEY` | `api/analyze.js` (story check). Without it, the app answers from the rules alone. |
| `ELEVENLABS_API_KEY` | `api/voice.js` (voice check, watermark signal) |
| `AIORNOT_API_KEY` | `api/voice.js` (voice check, general classifier). Each voice key is optional: with neither, the voice check answers "could not decide". |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`, `MY_PHONE_NUMBER` | Only [tools/scam-call.mjs](tools/scam-call.mjs), which places the demo scam call to our own phone. The app does not use them. |

## Tests

`npm test` uses Node's built-in test runner. There are **68 tests and all of them pass**. They cover:

- **Live coach:** the request forces the `coach_step` tool, the rules floor turns a coaching step into "hang up" when the rules see a scam, without the AI the coach still gives a step, it asks again only after enough new speech and time with nothing in flight, a coaching step is never red, once a scam is called a calmer step cannot take it back, and the coach carries the family tests and the forgot-the-word rule.
- **Story rules:** a full digital-arrest script comes out as *scam*, an OTP request from a fake "RBI officer" is *scam*, an ordinary family call raises no flags, and one flag alone is only *suspicious*.
- **AI safety:** the AI cannot lower a *scam* verdict set by the rules but can raise the alarm, the request to Claude forces the `report_verdict` tool call, and the API falls back to the rules when the AI is unavailable.
- **3-question check:** fake police asking for money is *scam*, secrecy alone is enough to hang up, an official-sounding caller alone is *suspicious*, "not sure" is treated with caution, and all "no" never says safe.
- **I already paid:** 1930 is the first step, the steps cover bank, online complaint, proof and the recovery-scam warning, and the report holds only what the person filled in.
- **Voice check:** a watermarked clone comes back AI-made with the model and date, the classifier catches a clone with no watermark, the watermark wins even when the classifier says human, one detector failing does not stop the other, a slow detector gives "could not decide" at the deadline instead of hanging, a missing key gives "could not decide" without calling anyone, oversized, empty and wrong-method requests are turned away, and internal error details are never sent to the browser.
- **Family code word:** short or common words are refused with a reason, a forgotten word never concludes it is a clone and sends the person to call back and to 112, and even the right word is not a green light to pay.
- **Audio:** recordings become 16 kHz mono WAV, keeping only the most recent seconds.
- **Payment-moment check:** a payment asked for on a call is stopped at once, hurry or secrecy alone is enough to stop, two "no" answers let it continue but never call it safe, nothing is decided until both are answered, and the stop advice sends the person to call back on a saved number.
- **Security headers:** every route gets the headers in `vercel.json`, and the content security policy blocks framing and foreign scripts with no `unsafe-inline` or `unsafe-eval`.

## Honest limits

- **The voice check does not work reliably through a speaker [V, our own test on 5 Dec].** Vinay's clone, played through a phone speaker into a laptop microphone, was missed by both detectors: the watermark was lost and AI or Not said human. On live calls, the story check and the 3-question check carry the weight.
- **The voice check is not proof, even on original audio.** The watermark only proves ElevenLabs audio, and AI or Not is a classifier that can be wrong either way. Our 71% is from one clip, not an accuracy study.
- **Speech-to-text makes mistakes**, especially with speakerphone audio, accents and mixed Hindi and English. The rules look for key phrases, so a missed word can mean a missed flag. Typing and the 3-question check are always available.
- **English only for now.** The rules and prompts are written in English. Hindi and other Indian languages are the next step.
- **Listening needs Chrome or Edge**, because the Web Speech API is not available in every browser.
- **Listening needs a second device** for the call on speaker, because phones do not let apps hear their own calls.

## Roadmap

1. **Bank SDK:** ship the payment-moment check (demo below) as a component banks drop into their app, triggered on large transfers to new payees.
2. **Indian languages:** Hindi first, then Tamil, Telugu, Kannada, Marathi and Bengali, for the rules, the questions, the prompts and the voice that reads the verdict.
3. **Voice detection that survives phone audio:** test detectors on speaker and call-line recordings, and in a bank SDK check voice notes in the app where the original audio is available.

## Project layout

```
public/              static app (index.html, app.js, style.css), PWA manifest and service worker
public/lib/          red-flag rules, live coach view, 3-question check, payment-moment check, recovery steps, family code word, WAV encoder (shared and tested)
api/_claude.js       shared helper: one forced tool call to Claude
api/coach.js         live coach: one next step per call, rules as a floor
api/analyze.js       story check: rules + Claude, merged with the rules as a floor
api/voice.js         voice check: ElevenLabs watermark + AI or Not, in parallel
vercel.json          security headers for every route
tools/scam-call.mjs  places the demo scam call to our own phone (demo only)
tests/               node:test suites
docs/                decisions log, lessons, research notes, judge Q&A
```

## License

MIT
