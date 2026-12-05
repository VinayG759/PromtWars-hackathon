# Decisions: Fraud Shield hackathon (H2S x Google for Developers x Quad AI)

Each decision is written the moment Vinay makes it. When one changes, edit its line; never add a second, conflicting one.

1. **Event** (5 Dec 2026, Vinay): today we build for "Fraud Shield: Fighting AI-Powered Scams". The brief (problem, challenge, example, constraints) opens at kickoff on 5 Dec.
2. **No head start** (event rule): nothing is built before kickoff. Before kickoff we only research, set up accounts and tools, and prepare the lessons.
3. **Who the user is** (event brief): someone scared, under pressure, possibly not tech-savvy, who needs help *during* the scam, not after. A tool only an engineer could use loses.
4. **Repo** (5 Dec, Vinay): https://github.com/VinayG759/PromtWars-hackathon, the one repo we submit.
5. **Submission rules** (event Resources page): at most **2 submission attempts**; repo **under 10 MB**; repo **public**; **only one branch** (`main`). So: no worktree or feature branches pushed to GitHub, ever. Commit no media, models or builds.
6. **Build tool** (5 Dec, Vinay, confirmed with organisers onsite): any AI tool is allowed. We build with Claude Code; Antigravity stays installed as the listed prerequisite.
7. **Deadline and deliverables** (brief): submissions close **2:30 PM, 5 Dec** (moved from 2:00, see 14). Three links: public GitHub repo, deployed link, LinkedIn post. Solo. Only the latest of 2 attempts counts. **Hack2Skill's AI evaluates the submission**: everything in English.
8. **Idea** (5 Dec, Vinay said go): **Pause**, the hook stage. A calm second opinion for someone on a scam call right now: they speak or type what the caller says; it names the trick and gives one action (hang up, call family, 1930); nothing is read aloud during a call (see 15). Gives an action, not a score. Who pays: banks embed it in their app; families pay for elderly parents.
9. **AI** (5 Dec, Vinay): Claude through the Anthropic API (key in `.env`). Hosting: see 10.
10. **Deploy on Vercel** (5 Dec, Vinay): the form's "Cloud run URL" field is read as "live deployed URL"; we submit https://pause-scam-shield-brown.vercel.app. Risk accepted by Vinay: the field names Cloud Run. `server.js` + `Dockerfile` stay so it can also run on Cloud Run.
11. **Voice check = ElevenLabs watermark + AI or Not Pro** (5 Dec, Vinay paid $5 for AI or Not). Reality Defender dropped (free plan is image-only).
12. **Never call a voice real** (5 Dec, after our speaker test failed): through a phone speaker both detectors missed the clone. The app only ever raises the alarm on voice. Demo shows the voice check on an original voice note; live calls are caught by the story check and the 3-tap check. Said openly as an honest limit.
13. **Judged by Hack2Skill's AI on:** code quality, security, efficiency, testing, accessibility, problem-statement alignment.
14. **Deadline moved to 2:30 PM** (organisers, 5 Dec). Plan: coach mode done by 1:30, submit by 1:45, second attempt kept as backup.
15. **Live coach mode** (5 Dec, Vinay): on speaker, Pause coaches step by step (ask name and ID, ask station and landline, say "I will call the station back", then the verdict once the caller demands money, codes or secrecy) instead of judging after the first sentences. Coaching is shown silently: nothing is read aloud during the call, because the scammer would hear it.
16. **Pitch leads with live coach mode only** (5 Dec, Vinay): the 3-tap check is not pitched. It stays in the app (built and tested) as the answer if a judge asks about a single phone.
17. **Voice-note path in the demo** (5 Dec 13:11, Vinay): upload the clone MP3 through "Got a voice note from family? Check the voice"; both detectors run and show the model and date. Framing: "On calls Pause tests the caller; on voice notes Pause tests the voice." Do not claim AI or Not catches other tools' clones: we only tested our ElevenLabs clone.
18. **Coach tests for callers claiming to be family** (5 Dec 13:11, Vinay): family word (or something only family knows), then "I will call you back on your number", and no money until the callback works. A wrong or forgotten word never proves a clone; a right one is never a green light. Built in api/coach.js.
19. **Payment-moment check, pitch only** (5 Dec 13:11, Vinay): answer to "what if they never open Pause?": a bank SDK shows the check right before a large transfer to a new payee. Roadmap, not built.
20. **Phone-line test** (5 Dec, our test): the clone converted to phone-line quality (8 kHz, mu-law): ElevenLabs watermark lost, AI or Not still caught it (81%). Through a speaker both missed. Say "in our test", one clip, simulated line.
21. **No live fake-relative call in the demo** (5 Dec, Vinay): the relative part is the voice-note upload (17) plus the honest speaker result, with the family-word coaching (18) described in words. 18 stays in the app.
