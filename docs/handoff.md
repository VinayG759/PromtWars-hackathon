STATUS: taken over 5 Dec

# Handoff: Pause, PromptWars Fraud Shield (5 Dec 2026, 13:15)

**Deadline: submit on Hack2Skill by 2:30 PM IST** (moved from 2:00). 2 attempts, only the latest counts. Plan: submit by ~1:45, keep the second attempt as backup. Vinay submits; check his form screenshot before he presses Submit.

## Read first
1. `docs/decisions.md` (1-20): every decision. Check all work against it.
2. `docs/lessons.md`: past-hackathon lessons, checked like decisions.
3. `README.md` (what the AI judge reads), `docs/judge-qa.md`, `docs/demo-script.md`, `docs/linkedin-post.md`.

## What Pause is
A calm second opinion for someone on a scam call right now (the brief's "hook" stage): digital arrest, fake police, fake relative / cloned voice. Gives one action, never a score; never says a call is safe or a voice is real.
- Live: https://pause-scam-shield-brown.vercel.app (Vercel; Vinay chose to submit this link, decision 10). Repo: https://github.com/VinayG759/PromtWars-hackathon (public, one branch `main`, ~0.5 MB).
- AI judge criteria (form): code quality, security, efficiency, testing, accessibility, problem-statement alignment.
- `npm test`: 67 passing (node:test, no deps).

## Features (all live)
- **Live coach mode** (the pitch, decision 16): call on speaker, second device listens; `api/coach.js` returns one next test at a time. Police: name+ID, station landline, "I will call the station back", then verdict. Family: family word, call back on saved number, no money until then. Verdict on money / code / secrecy / stay-on-line / refused callback. Silent during the call (nothing auto-spoken anywhere a call may be on; "Read it aloud" button after).
- Full check (`api/analyze.js`): up to 5 tricks quoting the caller, incl. disguised OTP ("six digit reference number"), "don't call your bank", fake badge numbers. Rules (`public/lib/redflags.js`) are a floor the AI can't lower.
- Voice check (`api/voice.js`): ElevenLabs watermark + AI or Not Pro in parallel. Original clip: both catch (1.9 s, "Made with Eleven Multilingual v2 on 2026-11-02"). Phone-line simulation: AI or Not 81%, watermark lost. Through a speaker: both miss. Demo it via the voice-note upload (decision 17).
- 3-tap check (not pitched; answer for "only one phone"), "I already paid" steps (1930 first), family code word, "Check if they're real police" card (call 112 / station on a number you find), installable PWA, offline.
- Payment-moment check: demo screen ("Demo: how a bank app would use Pause"), runs the bank kit `public/sdk/pause-check.js` (decisions 19, 23).
- Security headers + CSP in `vercel.json`; Cloud Run removed (decision 10).

## Keys
`.env` (git-ignored): ANTHROPIC, ELEVENLABS (watermark permission on), AIORNOT (Pro), REALITY_DEFENDER (unused, free tier image-only), TWILIO_* + MY_PHONE_NUMBER. Vercel production env has ANTHROPIC, ELEVENLABS, AIORNOT. Deploy: `vercel deploy --prod --yes` (the GitHub link also auto-deploys on push).

## What's left (in order)
1. Docs pass for decisions 17-20 (README voice-note demo line, family coach tests, payment-moment roadmap; judge-qa; LinkedIn). Then commit + push (explicit paths, short lowercase messages, no AI attribution).
2. Vinay posts LinkedIn (short version was given in chat; draft in `docs/linkedin-post.md`), then fills the form: challenge Fraud Shield, repo link, Vercel link, LinkedIn link. Check his screenshot before Submit.
3. Demo prep: Vinay generates clips with his clone. Police scene as 3 clips (A: intro + "you are a victim"; he asks for ID; B: badge MH 04 7721 + station; he says he'll call back; C: "don't call the bank, confidential, read me the six-digit reference number"). Relative part (decision 21): no live call. Upload the clone MP3 as a voice note (decision 17), show the honest speaker result, and describe the family-word coaching in words. Call via WhatsApp from a second device (Twilio trial plays a notice and shows a +1 number). Rehearse on the live app. Drill judge questions (judge-qa.md) without help.

## Vinay's open decisions
- Price for the pitch (suggested, reasoning only: banks Rs 10 per protected customer per year; families Rs 99/month). Not decided.
- Screen-reader users: coach card is aria-live (keep, advise one earphone) - suggested, not confirmed.
- APK via pwabuilder.com after submission: optional.

## Sessions
- promtwars-hackathon-e2: built voice check and coach UI; idle.
- promtwars-hackathon-bc: built Twilio script, owns README/judge-qa/linkedin docs passes; Vinay is continuing the discussion here.
- n4: idle, can be closed.
