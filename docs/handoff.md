STATUS: waiting for the next Sara

# Handoff: Pause, after round 1 (5 Dec 2026, ~16:20)

Read docs/decisions.md (1-30) and docs/lessons.md first. Then this.

## State
- Round 1 submitted before 14:30 (repo, Vercel URL, LinkedIn). Live: https://pause-scam-shield-brown.vercel.app (landing at /, app at /app.html). Repo: github.com/VinayG759/PromtWars-hackathon, one branch (main), MIT licence, description set.
- Live commit: "fix twilio signature check on vercel" (after c4b7a29). Vinay approves every deploy ("deploy").
- Live coach (api/coach.js): the AI writes each hint from the conversation; the app sends last_hint; a step counts only when the caller ANSWERED (dodges are noticed, asked again once, then move to callback). Runs on claude-sonnet-5-5 through structured output (callJson in api/_claude.js: forced tool_choice is a 400 on Sonnet 5.5), thinking between_tools, effort low, ~2.4 s per hint. Red only on demands (DEMAND_FLAGS in public/lib/redflags.js). Family caller: money alone is not red. Trigger: after each final speech-to-text phrase, or every 8 s (public/lib/coach.js).
- Simulations of the friend script live in the scratchpad (not repo); docs/friend-script.md is the script for the friend who acts the scammer (police and son calls).

## In progress (n4, briefed by b3 at ~16:15)
- Replace "Call my family" with "Report it: call 1930" plus a read-aloud script (public/lib/helpline.js already written, uncommitted). Remove all Twilio family-call code (api/family-call.js, family-twiml.js, _twilio.js, public/lib/phone.js, its tests). Fix tel: links on laptops (they open a browser and do nothing): show "Dial 1930 from your phone" when there's no phone dialler, applied to every tel: link including "I already paid" → Call 1930. n4 commits locally, does NOT push; reports to b3 and bc.
- Next Sara: review n4's diff, run npm test, screenshot, then ask Vinay "deploy?".

## Pending decisions (Vinay's)
- Remove the Twilio keys from Vercel production (TWILIO_ACCOUNT_SID / AUTH_TOKEN / FROM_NUMBER)? They're unused once n4's change lands. Never remove without asking.
- Price (suggested, not decided): banks Rs 10 per protected customer a year; families Rs 99 a month.
- Drill docs/judge-qa.md before round 2; practise docs/friend-script.md with the friend.

## Known gaps
- Coach sometimes says "dodged twice" one turn early, or gives a vague hint. Watch it in the next live run.
- tools/scam-call.mjs uses inline TwiML, which the Twilio trial refuses (it needs a Url, e.g. twimlets). Twilio is out of the demo anyway (decision 21).
