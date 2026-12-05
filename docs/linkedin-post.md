# LinkedIn post (draft, for Vinay to post himself)

---

Today I built Pause, solo, at #PromptWars: Fraud Shield by Hack2Skill, Google for Developers and Quad AI.

Pause helps someone on a scam call while the call is still happening, and tells them the one thing to do next. A "police officer" says you are under digital arrest, or a voice that sounds like your son says he is in trouble and needs money now.

There are three ways in:
- Listen on speaker: Pause coaches you silently, one test at a time (ask their ID, ask the station's landline, say you will call back), and the moment the caller asks for money or secrecy it says: hang up now.
- On this phone? Answer 3 questions: no microphone needed, so it works during any call, WhatsApp included.
- I already paid: 1930 first, then the bank, the online complaint, and a report ready to read out on the call.

It also checks voice notes for AI clones with two detectors at once. On the original file it caught my own ElevenLabs clone in under 2 seconds, and even named the model and the date I made it. Then I played the same clone through a phone speaker, and neither detector caught it. So Pause never tells you a voice is real. On a live call, it watches what the caller asks for, because a perfect clone still has to ask for money and secrecy.

The last piece is a family code word. The family sets one up once, and when a call looks wrong Pause asks: "what is our family word?" If they can't answer, it never says "clone", because real people forget things in a panic. It says: don't send money yet, call them back on their saved number, and call 112 if you fear they are in danger.

Some choices I made on purpose:
- It gives you an action, not a scam score. A frightened person needs to know what to do next, not a percentage.
- It never tells you a call is safe, or that a voice is real.
- The on-device rules set a floor the AI cannot lower. It installs as an app and keeps working offline.

Why not inside the phone's call screen? Android and iOS don't let apps hear calls, so Pause meets people where it can.

Banks could show the 3-question check right before a large transfer, and families could set it up for elderly parents.

It only works in English for now. Indian languages come next.

Code: https://github.com/VinayG759/PromtWars-hackathon
Try it: https://pause-scam-shield-brown.vercel.app

#FraudShield #AI
