# Judge questions: practise answering these out loud, without notes

Each answer is short enough to say in about 20 seconds. Tags show where each claim comes from:
**[V]** verified, with a source · **[C]** a company's own claim · **[R]** our reasoning (never say it as if it were industry fact).

---

### 1. Why not just give a scam score, like everyone else?
A score puts the work on a frightened person. "73% scam" does not tell you what to do with the phone in your hand. Pause always ends with an action: hang up, call your family, or call 1930. Scammers win by cutting you off and rushing you, so what helps is a calm voice saying what to do next. **[R]**

### 2. How do you tell a cloned voice?
Two ways. The main one is the story: a clone still has to say "emergency, keep it secret, send money now", and our rules and Claude catch that whatever the voice sounds like. The backup is the voice check: about 10 seconds of audio goes to Reality Defender, a deepfake detection company, which says whether the voice looks AI-generated. *(Say "in progress" if it isn't live by the demo.)* **[R]** on the method; Reality Defender's detection is **[C]**.

### 3. What if the deepfake detector is wrong?
It will be, sometimes. Phone audio is compressed, and a benchmark published by a rival company reported more than half of real clips flagged as fake for Reality Defender ([Resemble AI's write-up](https://www.resemble.ai/resources/audio-deepfake-detection-benchmark-results-how-8-systems-performed-in-2026), a competitor's claim **[C]**). So the voice result never decides alone. It only adds weight to the story check, and the advice works whichever way it goes: hang up and call back on a number you already have. Doing that is safe even if the caller was real. **[R]**

### 4. What if the AI is wrong, or says it is fine when it isn't?
It cannot say a call is fine. There is no "safe" verdict, only scam, suspicious and unclear. And the on-device rules set a floor: if they find a scam, the AI can agree or go higher but cannot bring it down. That is in the code and covered by tests. **[V: api/analyze.js, tests/analyze.test.js]**

### 5. What happens with no internet, or if the API is down?
The red-flag rules run in the browser, so they keep working offline and the person still gets an answer and the action buttons. The AI improves the answer but nothing depends on it. **[V: public/app.js]**

### 6. Privacy: you are recording people's calls?
Nothing is stored. The transcript goes to the server for that one check and is not saved. The family number stays only on the person's own phone, in the browser. Pause listens only after the person presses the button, and the person on the call is the one choosing to do it. **[V: the code has no database]** On the law around recording calls in India: we have not checked it, so say that if asked. **[R]**

### 7. Who pays, and why would they pay now?
Banks first. Every fraud claim costs them money and customer trust, and they are under pressure from the RBI on fraud. **[R: we have not checked a specific RBI rule, so don't cite one.]** A bank would put Pause inside its own app, right next to the payment button. Second, families: a son or daughter sets it up for their parents. Seniors and women reported Rs 7,769 crore in losses in 2025, from a Rajya Sabha reply. **[V: [Asianet/ANI](https://newsable.asianetnews.com/india/senior-citizens-women-lost-rs-7-769-crore-to-cyber-fraud-in-2025-articleshow-u9oad8w)]** *Price: still open. Decide before the pitch; don't make up a number on stage.*

### 8. Truecaller already detects AI voices. Why you?
Truecaller's AI Call Scanner checks whether a voice is AI, but only if Truecaller is your default dialler, on Android, with Premium, and in India it was listed as beta-only **[C: [Truecaller FAQ](https://truecallercare.freshdesk.com/support/solutions/articles/81000413994-ai-call-scanner-faqs)]**. It tells you "AI voice" or "human". It does not catch a *real* human scammer pretending to be a police officer, which is how digital arrest works, and it doesn't tell you what to do. Pause reads the story, works in any browser, and ends with an action. **[R]**

### 9. Google already flags scam calls on Android. Isn't this done?
Google's Scam Detection does read the call for scam patterns, and that is close to our idea. In India it runs on Pixel 9 and newer, in English **[V: [TechCrunch, Nov 2025](https://techcrunch.com/2025/11/20/google-steps-up-ai-scam-protection-in-india-but-gaps-remain)]**. Most Indian families do not own a Pixel. Pause runs on any phone with a browser, calls your saved family member with one tap, and is built for a bank to embed, not for one phone brand. Google proves the need; we take it to everyone else. **[R]**

### 10. Banks already send fraud SMS alerts. Isn't that enough?
Those alerts come after the money has moved. The danger is the 20 minutes *before* the payment, while the person is still on the call. That moment is the one Pause covers. **[R]** Once money has gone, speed matters: helpline officials say reports made within the first hour or two have a much better chance of freezing it **[C: officials quoted in [Telangana Today](https://telanganatoday.com/golden-hour-rule-to-rescue-of-cyber-fraud-victims-in-hyderabad)]**, which is why "call 1930" is one tap away.

### 11. Why English only, in India?
Time. In one day we chose to do one language properly and test it rather than do five badly. Google's own scam detection launched in India in English only too **[V: TechCrunch above]**. Hindi is next, and the design is ready for it: the rules are phrase lists and the AI prompt can switch language. **[R]**

### 12. Speech-to-text on a speakerphone? That will be full of mistakes.
Yes, it will make mistakes, and we say so in the README. Two things help. The rules look for key ideas (arrest, secrecy, transfer, OTP), and a scam script repeats them many times, so one wrong word rarely hides the scam. And Claude reads the whole transcript, so it copes with garbled words better than exact matching. If listening fails, the person can type. **[R]**

---

## Extra: questions to ask yourself before you go up
- Can I explain "rules are a floor" in one sentence without saying "floor"? *(The app's own checks can raise the alarm. The AI can add to it, never remove it.)*
- Can I name the three verdicts and why "safe" isn't one?
- If the voice check isn't live, can I say so plainly and still show the story check working live?
