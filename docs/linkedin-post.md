# LinkedIn post (draft, for Vinay to post himself)

---

Today I built Pause, solo, at #PromptWars: Fraud Shield by Hack2Skill, Google for Developers and Quad AI.

Pause coaches someone through a scam call while it is still happening. Put the call on speaker, and Pause shows one step at a time, silently, so the caller never hears it.

When a "police officer" says you are under digital arrest, Pause says: ask their ID, ask the station's landline, tell them you will call the station back. Real officers are fine with that. The moment the caller asks for money, a code or secrecy, it says: hang up now.

When a voice that sounds like your son says he's had an accident, Pause says: ask for your family word, don't send any money yet, call him back on his saved number. If he forgets the word, it never says "clone", because real people forget things in a panic.

And if the "son" sends a voice note instead, Pause checks the voice itself. It caught my own ElevenLabs clone and named the model and the date I made it. Played through a phone speaker, the same clone fooled both detectors. That's why on calls Pause tests the caller, and on voice notes it tests the voice.

Some choices I made on purpose:
- One action, not a scam score.
- It never tells you a call is safe, or that a voice is real.
- The on-device rules set a floor the AI cannot lower, and it keeps working offline.

Who pays: banks, by showing Pause's check right before a large transfer to a new payee, the one moment every scam has to pass through. The app has a demo of exactly that. Families pay too, for their parents.

English only for now. Indian languages come next.

Code: https://github.com/VinayG759/PromtWars-hackathon
Try it: https://pause-scam-shield-brown.vercel.app

#FraudShield #AI
