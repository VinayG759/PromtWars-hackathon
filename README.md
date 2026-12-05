# Pause

**Pause listens to a scam call while it is happening and tells a frightened person the one thing to do next: hang up, call family, or call 1930. Banks pay to put it inside their apps, and families pay for it for elderly parents.**

Live app: `<DEPLOYED_URL>` · Built for Fraud Shield: Fighting AI-Powered Scams (Hack2Skill x Google for Developers x Quad AI, PromptWars)

---

## The problem

The worst scams work while the call is still going on. A "police officer" says you are under *digital arrest*. A cloned voice of your son says he has been in an accident. The caller keeps you on the line, tells you not to tell anyone, and pushes you to pay now. Cutting you off from anyone who could give a second opinion is the whole trick.

| Fact | Source |
|---|---|
| Indians lost **over Rs 19,000 crore** to cyber fraud in 2025, across more than 21 lakh complaints. Another government count puts it at 28.15 lakh complaints. | I4C figures as reported by [GKToday](https://www.gktoday.in/why-indias-cyber-fraud-losses-are-surging-and-what-the-data-reveals-about-the-new-crime-economy) and [ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930) |
| Senior citizens and women reported **Rs 7,769.63 crore** in losses in 2025 | Rajya Sabha reply, reported by [Asianet/ANI](https://newsable.asianetnews.com/india/senior-citizens-women-lost-rs-7-769-crore-to-cyber-fraud-in-2025-articleshow-u9oad8w) |
| Digital arrest in 2024: **1,23,672 cases, Rs 1,935.51 crore lost** | Government data, reported by [Inc42](https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt) |

Speed matters once money has been sent. Helpline officials say a report made in the first hour or two gives a much better chance of freezing the money ([Telangana Today](https://telanganatoday.com/golden-hour-rule-to-rescue-of-cyber-fraud-victims-in-hyderabad)). That figure comes from the officials, not from an audit.

**Our view (reasoning, not a measured fact):** most scam tools ask a scared person to paste a message and then show a risk score. A number does not tell you what to do. Pause gives the person a calm second voice during the call and one action they can take.

## How it works

```mermaid
flowchart LR
    A[Call on speaker] --> B[Browser speech-to-text]
    B --> C[On-device red-flag rules<br/>instant, offline]
    C --> D[Live red flags on screen]
    B --> E["/api/analyze<br/>Claude reads the transcript"]
    C -- rules set the floor --> F[Combine]
    E --> F
    F --> G[One action, read aloud:<br/>hang up / call family / call 1930]
```

1. The person puts the call on speaker and presses **Listen to the call**. If listening is not possible, they can type what the caller says.
2. Speech-to-text runs in the browser (Web Speech API, `en-IN`). As the words come in, on-device rules ([public/lib/redflags.js](public/lib/redflags.js)) pick out nine tricks: arrest over video call, a claim to be a powerful agency, a parcel full of drugs, an ID "used in a crime", secrecy, a ban on hanging up, a demand for money, a request for an OTP or screen sharing, and a deadline.
3. When the person presses **Check now**, the transcript goes to [api/analyze.js](api/analyze.js). Claude (`claude-haiku-5-5`) has to answer through a single tool call (`report_verdict`), so the reply always has the same shape: a verdict, a headline of up to 8 words, one reason, up to 3 quoted tricks with the truth that breaks each one, and a sentence the person can say before hanging up.
4. The screen shows one action, reads it aloud, and offers big buttons: **Call my family** (a number the person saved earlier) and **Already paid? Call 1930**.

## Two checks: the story and the voice

| Check | What it looks at | Status |
|---|---|---|
| **Story check** | What the caller *says*: authority, secrecy, urgency, money. The on-device rules and Claude both read it. | Built and tested |
| **Voice check** | Whether the caller's *voice* was made by AI. A clip of about 10 seconds is sent to Reality Defender's deepfake detection API ([api/voice.js](api/voice.js)). | In progress |

The story check is the main defence and the voice check backs it up. Our reasoning: voice clones keep getting better, and phone audio is compressed, which hides the clues detectors look for. A clone, though, still has to tell the same story to get money: an emergency, secrecy, a payment. Checking the story still works when the voice sounds perfect.

## Safety design

- **The rules set a floor the AI cannot lower.** If the rules say *scam*, Claude can agree or go higher, but it can never bring the verdict down (`combine()` in [api/analyze.js](api/analyze.js), covered by tests).
- **It never says a call is safe.** The three verdicts are *scam*, *suspicious* and *unclear*. "Unclear" tells the person to call back on a number they already have.
- **It works offline.** If the network or the AI fails, the browser answers from the on-device rules, so the person never hits a dead end.
- **Nothing is stored.** Transcripts are not saved on any server. The family number stays only in the browser's `localStorage`.
- **It gives an action, not a score.** Every result ends in something the person can do: hang up, call family, call 1930. It also links to cybercrime.gov.in and to Chakshu (Sanchar Saathi) for reporting.
- **Model output is shown as plain text.** The page writes the AI's reply with `textContent`, never as HTML, and input is cut off at 6,000 characters.

## Accessibility

The people Pause is for are scared, rushed and often not comfortable with technology.

- Each screen has one main button. Main buttons are at least 68 px tall with 21 px text, and body text is 18 px.
- The verdict is **read aloud** (speech synthesis, Indian English, slightly slowed down), and a "Read it aloud" button repeats it.
- Short sentences in plain English that speak to the person directly ("You can hang up. You are allowed to.").
- Works with the keyboard: native buttons and forms, labelled fields, a thick visible focus outline, focus moves to the text box, and `aria-live` regions announce live flags and results to screen readers.
- Icons come from Lucide and are hidden from screen readers. Colour is never the only signal: every verdict also has an icon and a headline.
- If the browser has no speech-to-text, the page offers typing instead.

## Run it locally

Requirements: Node.js 20 or newer and the [Vercel CLI](https://vercel.com/docs/cli).

```bash
npm test          # runs the test suite, no network or keys needed
vercel dev        # serves public/ and the api/ functions at http://localhost:3000
```

Environment variables go in `.env`, which is never committed:

| Name | Used by |
|---|---|
| `ANTHROPIC_API_KEY` | `api/analyze.js` (story check) |
| `REALITY_DEFENDER_API_KEY` | `api/voice.js` (voice check, in progress) |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` | demo call (in progress) |

If no Anthropic key is set, the app still works and answers from the rules alone.

## Tests

`npm test` uses Node's built-in test runner. There are 13 tests and all of them pass. They cover:

- a full digital-arrest script trips all the expected red flags and comes out as *scam*
- an OTP request from a fake "RBI officer" comes out as *scam*
- an ordinary family call raises no flags
- one flag on its own is only *suspicious*, never a confident *scam*
- every flag's explanation is short and in plain words
- the AI cannot lower a *scam* verdict set by the rules, but it can raise the alarm
- with no AI, the rules still give an answer the person can act on
- the request to Claude forces the `report_verdict` tool call
- the API turns away bad requests and falls back to the rules when the AI is unavailable

## Honest limits

- **Speech-to-text makes mistakes**, especially with speakerphone audio, accents and mixed Hindi and English. The rules look for key phrases, so a missed word can mean a missed flag. Typing is always available as a backup.
- **Deepfake detectors get worse on phone audio.** Compression and noise remove the clues they rely on, and published benchmarks show high false-alarm rates for some detectors. That is why the voice result backs up the story check and never replaces it.
- **English only for now.** The rules and prompts are written in English. Hindi and other Indian languages are the next step.
- **The listening mode needs Chrome or Edge**, because the Web Speech API is not available in every browser.
- **It cannot hear the caller's audio directly.** The call has to be on speaker, near the device running Pause.

## Roadmap

1. **Indian languages:** Hindi first, then Tamil, Telugu, Kannada, Marathi and Bengali, for the rules, the prompts and the voice that reads the verdict.
2. **Android call screen:** Pause appears during a call from an unknown number, without the person having to open a browser.
3. **Bank SDK:** a component banks drop into their app. It sees the scam call and the payment attempt together, so it can step in right before the money moves.

## Project layout

```
public/            static app (index.html, app.js, style.css)
public/lib/        red-flag rules, shared by the browser and the server
api/analyze.js     story check: rules + Claude, merged with the rules as a floor
api/voice.js       voice check (in progress)
tests/             node:test suites
docs/              decisions log, lessons, research notes
```

## License

MIT
