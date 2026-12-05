# Judge questions: practise answering these out loud, without notes

Each answer is short enough to say in about 20 seconds. Tags show where each claim comes from:
**[V]** verified, with a source · **[C]** a company's own claim · **[R]** our reasoning (never say it as if it were industry fact).

---

### 1. Why not just give a scam score, like everyone else?
A score puts the work on a frightened person. "73% scam" does not tell you what to do with the phone in your hand. Pause always ends with an action: hang up, call your family, or call 1930. Scammers win by cutting you off and rushing you, so what helps is a calm voice saying what to do next. **[R]**

### 2. How do you tell a cloned voice?
Two ways. The main one is the story: a clone still has to say "emergency, keep it secret, send money now", and our rules and Claude catch that whatever the voice sounds like. **[R]** The backup is the voice check, and it is live with two detectors running at the same time. ElevenLabs' watermark check looks for the hidden mark ElevenLabs says it puts in the speech it generates **[C]**, which is proof for ElevenLabs audio. AI or Not is a general classifier for voices from any generator **[C: their own detector]**. On the original audio file, Vinay's clone came back AI-made in 1.9 seconds: "Made with Eleven Multilingual v2 on 2026-11-02. AI-generated voice detected (71% confident)". **[V: our own test, 5 Dec, one clip]** Converted to phone-line quality (8 kHz), the watermark was lost but AI or Not still caught it at 81%. **[V: our own test, one clip, simulated line]** Played through a phone speaker into the laptop mic, neither caught it. **[V: our own test]** So: on calls Pause tests the caller; on voice notes Pause tests the voice. Don't claim AI or Not catches other tools' clones; we only tested our ElevenLabs clone.

### 3. Your own clone fooled both detectors over a speaker. Doesn't that break the product?
No, it shapes it, and we tested it ourselves. Over a speaker, the watermark is lost and the classifier said human. **[V: our own test, 5 Dec]** That is exactly why Pause never calls a voice real. Any result that isn't "AI voice" reads: "The voice check could not confirm this voice. Cloned voices can sound real, especially over a phone speaker. Call the person back on the number saved in your phone." **[V: public/app.js]** A clone that sounds perfect still has to say "emergency, secret, pay now", and that is what the story check and the 3 questions catch. **[R]** On a voice note, where we get the original audio, the voice check did catch the clone, with the model and date. **[V: our own test]**

### 4. What if the AI is wrong, or says it is fine when it isn't?
It cannot say a call is fine. There is no "safe" verdict, only scam, suspicious and unclear. And the on-device rules set a floor: if they find a scam, the AI can agree or go higher but cannot bring it down. That is in the code and covered by tests. **[V: api/analyze.js, tests/analyze.test.js]**

### 5. What happens with no internet, or if the API is down?
Pause installs from the browser as an app and keeps working offline. The red-flag rules, the 3 questions and the "already paid" steps all run on the phone, so the person still gets an answer and the action buttons. Claude and the voice check improve the answer, but the person never waits for them. **[V: public/sw.js, public/app.js]**

### 6. Privacy: you are recording people's calls?
Nothing is stored on a server. The transcript and audio go to the server for that one check and are not saved. The family number and the "I already paid" details stay only on the person's own phone, in the browser. Pause listens only after the person presses the button, and the person on the call is the one choosing to do it. **[V: the code has no database]** On the law around recording calls in India: we have not checked it, so say that if asked. **[R]**

### 7. Who pays, and why would they pay now?
Banks first. Every fraud claim costs them money and customer trust, and they are under pressure from the RBI on fraud. **[R: we have not checked a specific RBI rule, so don't cite one.]** A bank would put Pause inside its own app, right next to the payment button. Second, families: a son or daughter sets it up for their parents. Seniors and women reported Rs 7,769 crore in losses in 2025, from a Rajya Sabha reply. **[V: [Asianet/ANI](https://newsable.asianetnews.com/india/senior-citizens-women-lost-rs-7-769-crore-to-cyber-fraud-in-2025-articleshow-u9oad8w)]** *Price: still open. Decide before the pitch; don't make up a number on stage.*

### 8. Truecaller already detects AI voices. Why you?
Truecaller's AI Call Scanner checks whether a voice is AI, but only if Truecaller is your default dialler, on Android, with Premium, and in India it was listed as beta-only **[C: [Truecaller FAQ](https://truecallercare.freshdesk.com/support/solutions/articles/81000413994-ai-call-scanner-faqs)]**. It tells you "AI voice" or "human". It does not catch a *real* human scammer pretending to be a police officer, which is how digital arrest works, and it doesn't tell you what to do. Pause reads the story, works in any browser, and ends with an action. Our own voice check also says *which* tool made a clone, when it is ElevenLabs. **[R]**

### 9. Google already flags scam calls on Android. Isn't this done?
Google's Scam Detection does read the call for scam patterns, and that is close to our idea. In India it runs on Pixel 9 and newer, in English **[V: [TechCrunch, Nov 2025](https://techcrunch.com/2025/11/20/google-steps-up-ai-scam-protection-in-india-but-gaps-remain)]**. Most Indian families do not own a Pixel. Pause runs on any phone with a browser, calls your saved family member with one tap, and is built for a bank to embed, not for one phone brand. Google proves the need; we take it to everyone else. **[R]**

### 10. Banks already send fraud SMS alerts. Isn't that enough?
Those alerts come after the money has moved. The danger is the 20 minutes *before* the payment, while the person is still on the call. That moment is the one Pause covers, and our bank SDK plan puts the 3-question check right before a large transfer. **[R]** Once money has gone, speed matters: helpline officials say reports made within the first hour or two have a much better chance of freezing it **[C: officials quoted in [Telangana Today](https://telanganatoday.com/golden-hour-rule-to-rescue-of-cyber-fraud-victims-in-hyderabad)]**, which is why "call 1930" is one tap away.

### 11. Why English only, in India?
Time. In one day we chose to do one language properly and test it rather than do five badly. Google's own scam detection launched in India in English only too **[V: TechCrunch above]**. Hindi is next, and the design is ready for it: the rules are phrase lists and the AI prompt can switch language. **[R]**

### 12. Speech-to-text on a speakerphone? That will be full of mistakes.
Yes, it will make mistakes, and we say so in the README. Two things help. The rules look for key ideas (arrest, secrecy, transfer, OTP), and a scam script repeats them many times, so one wrong word rarely hides the scam. And Claude reads the whole transcript, so it copes with garbled words better than exact matching. If listening fails, the person can type, or answer the 3 questions. **[R]**

### 13. Why isn't this inside the phone's call screen?
Phones don't let ordinary apps hear calls. Android 10 and later stopped third-party apps from capturing call audio, and Google Play banned the Accessibility workaround from 11 May 2022. **[V: [The Register](https://www.theregister.com/2022/04/22/google_banning_thirdparty_callrecording_apps/), [9to5Google](https://9to5google.com/2022/04/21/google-will-block-all-third-party-call-recording-apps-on-play-store-from-may-11/amp/)]** iOS has never allowed it. **[R: not sourced, say "as far as we know"]** Only the phone maker can do it, which is why Google's version runs on Pixels. So Pause listens on speaker from a second device, or asks 3 questions on the same phone. **[R]**

### 14. What if the person only has one phone?
Then they tap "On this phone? Answer 3 questions". It needs no microphone, so it works during any call, WhatsApp and video calls included. The questions match the three parts of the script: a powerful identity, "don't hang up, don't tell anyone", and a demand for money or an OTP. A "yes" to either of the last two ends it straight away: hang up. **[V: public/lib/quickcheck.js, tests/quickcheck.test.js]**

### 15. What if they already paid?
"I already paid. Help me now" puts 1930 first, one tap, then the bank block, cybercrime.gov.in, saving proof, a warning that "recovery agents" are scammers too, and telling family. A short form builds the report they read out on the 1930 call, and it stays only on their phone. **[V: public/lib/recovery.js]** Early reports have a better chance of freezing the money. **[C: helpline officials, [Telangana Today](https://telanganatoday.com/golden-hour-rule-to-rescue-of-cyber-fraud-victims-in-hyderabad)]**

### 16. What if a real relative, actually in trouble, forgets the family word?
Then Pause does not say "clone". Panic makes real people forget, so a wrong or missing word only means "Do not send any money yet". Call them back on the number saved in your phone, and if you cannot reach them and fear they are in danger, call 112. Police never ask you to pay a stranger on a call. **[V: public/lib/codeword.js, tests]** And it works the other way: even the right word is not a green light to pay, because scammers can learn words too. **[V: same]**

### 17. Why a code word and not voice matching against a saved recording?
Clones are built to beat voice matching. In 2023 a Vice journalist got into his own bank account by playing an AI clone of his voice to the bank's voice ID. **[V: reported by [Vice](https://www.vice.com/en/article/dy7axa/how-i-broke-into-a-bank-account-with-an-ai-generated-voice)]** A "voice matches" result would be false reassurance. **[R]** A family code word is what the FBI already advises **[V: [FBI PSA, Dec 2024](https://www.ic3.gov/PSA/2024/PSA241203)]**. Nobody remembers it in a panic, so Pause makes the family set one up and asks for it at that moment. **[R]**

### 18. Why not just give a verdict?
Because the call is still going on. A scared person needs to know what to do *right now*, with the caller talking. So Pause coaches, one test at a time: ask their name and ID, ask the station's landline, then say "I will call the station back myself". Testing the caller exposes the scam: real officers accept a callback, scammers push back, demand secrecy or ask for money. The moment they do, the card says "Hang up now. This is a scam." **[V: api/coach.js, tests/coach.test.js]** on the behaviour; **[R]** that a callback separates real officers from scammers.

### 19. Doesn't the scammer hear Pause?
No. Nothing is spoken automatically while a call may still be on: not the coaching, the 3 questions, the result, or the code-word advice. On speakerphone, anything read aloud would reach the caller. The result has a "Read it aloud" button the person taps once the call is over. The only automatic speech is the "I already paid" screen, when the call is already over. **[V: public/app.js]** Screen-reader users should wear headphones during a call.

### 20. What if they never open Pause and just pay on instinct?
That's the real gap, and it's why the business is a bank SDK. The bank's app sees the transfer, so right before a large payment to a new payee it shows Pause's check: "Did someone just ask you for this money? What is your family word?" That's the one moment every scam has to pass through. It's built as a demo: on the start screen, "Demo: how a bank app would use Pause" opens a generic Demo Bank transfer, and pressing Pay brings up two questions. Any yes means "Stop. Do not pay." **[V: public/sdk/pause-check.js, tests/sdk.test.js]** The kit is ready for a bank to drop in; no bank uses it yet. The real SDK inside a bank's app is the roadmap. **[R]**

### 21. A fake "son" asks Ma for money. What does Pause tell her?
The scenario: a voice note in her son's cloned voice. His "phone fell in water", the college fee deadline is today, send Rs 85,000 to "friend Rohit's account", "don't tell Papa", and "I can't call, I'm in the exam hall". That last line is the trap: it blocks the one check that would expose the clone, a callback. If she uploads the voice note, Pause checks the voice: "Do not send money. This voice is fake. Call them back on the number saved in your phone." **[V: public/app.js; the voice check caught our ElevenLabs clone on the original file]** If it comes as a call, the coach asks for the family word and says "Do not send any money yet" until a callback on his saved number works. **[V: api/coach.js]** A forgotten word never means "clone"; a right word never means "pay". **[V: tests]**

---

## Extra: questions to ask yourself before you go up
- Can I explain "rules are a floor" in one sentence without saying "floor"? *(The app's own checks can raise the alarm. The AI can add to it, never remove it.)*
- Can I name the three verdicts and why "safe" isn't one?
- Can I say in two sentences where the voice check works (voice notes) and where it doesn't (through a speaker), and why that's fine?
- Can I name the three doors and who each one is for?
- Can I say what Pause does when the family word is wrong, and why it isn't "clone"?
- Can I name the coach's three tests in order, and what makes it say "Hang up now"?
