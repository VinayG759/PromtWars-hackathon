# LinkedIn post (draft, for Vinay to post himself)

---

Today I built Pause, solo, at #PromptWars: Fraud Shield by Hack2Skill, Google for Developers and Quad AI.

Pause helps someone on a scam call while the call is still happening, and tells them the one thing to do next. A "police officer" says you are under digital arrest, or a voice that sounds like your son says he is in trouble and needs money now.

There are three ways in:
- Listen on speaker: Pause hears the call from a second device, flags the tricks as the caller speaks, and checks whether the voice was made by AI with two detectors at once. It caught my own ElevenLabs voice clone in under 2 seconds, and even named the model and the date I made it.
- On this phone? Answer 3 questions: no microphone needed, so it works during any call, WhatsApp included.
- I already paid: 1930 first, then the bank, the online complaint, and a report ready to read out on the call.

Some choices I made on purpose:
- It gives you an action, not a scam score. A frightened person needs to know what to do next, not a percentage.
- It never tells you a call is safe. Even when a voice sounds human, it reminds you a real person can still be a scammer.
- The on-device rules set a floor the AI cannot lower. It installs as an app and keeps working offline.

Why not inside the phone's call screen? Android and iOS don't let apps hear calls, so Pause meets people where it can.

Banks could show the 3-question check right before a large transfer, and families could set it up for elderly parents.

It only works in English for now, and I still have to test the voice check on audio played through a speaker. Indian languages come next.

Code: https://github.com/VinayG759/PromtWars-hackathon
Try it: https://pause-scam-shield-brown.vercel.app

#FraudShield #AI
