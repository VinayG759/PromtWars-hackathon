# How AI-powered scams work in India (pre-kickoff research, 5 Dec 2026)

Each claim is marked:
- **[V]**: verified. It comes from government data reported in the press, with a link.
- **[N]**: reported by news or a security company, with a link, but not checked against a primary document.
- **[R]**: our own reasoning, not a fact.

Before any number goes into the pitch, check it again against a Parliament answer, PIB or I4C. Sources disagree on the 2025 totals.

---

## 1. The size of the problem

| Claim | Mark | Source |
|---|---|---|
| 2025: about 28.15 lakh cyber-fraud complaints and ₹22,495 crore lost, up from 22.68 lakh complaints in 2024 | V | [ThePrint](https://theprint.in/india/cybercrime-saw-24-spike-in-2025-indians-lost-rs-22495-crore-mainly-in-investment-scams/2859930), [FPJ](https://www.freepressjournal.in/amp/mumbai/over-24-lakh-cyber-complaints-22495-crore-fraud-reported-in-2025) |
| Another I4C figure for 2025 gives ₹19,813 crore across ~21.7 lakh complaints, counting "cheating" only. **The two numbers measure different things; say "over ₹19,000 crore" to be safe.** | N | [GKToday](https://www.gktoday.in/why-indias-cyber-fraud-losses-are-surging-and-what-the-data-reveals-about-the-new-crime-economy) |
| Investment scams are ~76–77% of 2025 losses; digital arrest is ~8% | N | [NewsBytes](https://www.newsbytesapp.com/news/science/this-is-how-much-india-lost-to-cybercrimes-in-6-years/story) |
| 2025: senior citizens and women filed complaints totalling ₹7,769.63 crore (1,03,488 seniors; 4,63,114 women). From a Rajya Sabha reply. | V | [Asianet/ANI](https://newsable.asianetnews.com/india/senior-citizens-women-lost-rs-7-769-crore-to-cyber-fraud-in-2025-articleshow-u9oad8w) |
| Top states by loss: Maharashtra ₹3,203 cr, Karnataka ₹2,413 cr, Tamil Nadu ₹1,897 cr | N | [NewsBytes](https://www.newsbytesapp.com/news/science/this-is-how-much-india-lost-to-cybercrimes-in-6-years/story) |
| Digital arrest, 2024: 1,23,672 cases, ₹1,935.51 crore lost | V | [Inc42](https://inc42.com/buzz/indians-lost-inr-1935-cr-to-digital-arrest-scams-in-2024-govt) |
| Digital arrest, 2025: cases down ~86%, losses down ~66% from 2024 | N | [ThePrint](https://theprint.in/india/governance/after-465-spike-in-2024-mha-data-shows-digital-arrest-scams-are-on-a-decline-in-india/2857002) |
| ~45–46% of digital arrest operations come from Southeast Asia (Cambodia, Myanmar, Laos) | N | [Open](https://openthemagazine.com/india/how-digital-arrest-scams-work-and-why-mhas-kill-switch-could-be-a-game-changer) |
| I4C has blocked 83,000+ WhatsApp accounts linked to digital arrest | N | [OdishaBytes](https://odishabytes.com/digital-arrest-scam-govt-blocks-83000-whatsapp-accounts-7-8-lakh-sim-cards-know-how-to-stay-safe) |
| On 1 Dec 2025 the Supreme Court told the CBI to lead an all-India probe into digital arrests | N | [Open](https://openthemagazine.com/india/how-digital-arrest-scams-work-and-why-mhas-kill-switch-could-be-a-game-changer) |

**Takeaway [R]:** investment scams lose the most money. Digital arrest and voice clones are the most frightening *in the moment*, and the brief is about "in the moment".

---

## 2. The scams the brief is pointing at

### a. Digital arrest (a fake police officer on a video call)
- **How it starts:** a call from a "courier", "TRAI", "customs" or "CBI" officer: a parcel in your name held drugs, or your Aadhaar was used for money laundering. [N] [Open](https://openthemagazine.com/india/how-digital-arrest-scams-work-and-why-mhas-kill-switch-could-be-a-game-changer)
- **How they build trust:** uniforms, a fake police-station background, ID cards held up to the camera, forged "arrest letters". [N] [AU Bank](https://www.au.bank.in/blogs/video-call-digital-arrest-scams-india)
- **How they keep you on the line:** you must not hang up the video call and must not tell family. Sometimes they say family will be arrested too. This can go on for **days**. [N] [AU Bank](https://www.au.bank.in/blogs/video-call-digital-arrest-scams-india), [ISACA](https://www.isaca.org/resources/news-and-trends/industry-news/2025/trapped-virtually-understanding-digital-arrest-scams)
- **The payoff:** you move money to a "safe RBI account" for "verification".
- **The truth to tell the victim:** no police, CBI or court arrests anyone over WhatsApp, Skype, Zoom or any video call. [N, same as government advisories]
- **The key insight [R]:** isolation is the weapon. It removes the second opinion that would break the scam. **A tool that becomes that second opinion, during the call, attacks the scam's core.**

### b. Voice clone of a relative ("I'm in trouble, send money")
- A short clip from social media is enough to clone a voice; the clone calls a parent or relative with an emergency: an accident, an arrest, a hospital. [N] [Scroll](https://scroll.in/article/1066442/family-member-in-distress-or-an-ai-voice-clone-the-rise-of-a-disturbing-new-cyber-crime-scam)
- Cases: Indore, Nov 2025, ~₹1.8 lakh (a "relative abroad") ([AIID](https://incidentdatabase.ai/cite/1566/)); Indore, ₹97,500 (cousin's voice), called the state's first confirmed case ([FPJ](https://www.freepressjournal.in/amp/indore/indore-cyber-crime-43-year-old-school-teacher-falls-victim-to-ai-voice-cloning-loses-97k)); Hyderabad, 59-year-old woman, ~₹1.4 lakh ([IndiaAI](https://indiaai.gov.in/news/a-woman-from-hyderabad-loses-1-4-lakh-rupees-in-an-ai-scam)). [N]
- **Advice police give:** hang up and call back on the number saved in your phone; agree a family code word. [N]

### c. Deepfake celebrity investment videos
- Fake videos of famous people pitch a "scheme"; a link moves you to a WhatsApp/Telegram group or a fake trading app; a fake early profit gets you to invest more. [N] [The Quint](https://www.thequint.com/news/webqoof/deepfake-investment-scam-where-ai-generated-celebrity-videos-promote-illegal-investment-schemes)
- Pune: a 59-year-old lost ₹43 lakh after a deepfake of NR and Sudha Murthy. [N] [Outlook Business](https://www.outlookbusiness.com/magazine/trust-nr-narayana-murthy-first-check-if-its-an-ai-video)
- The RBI issued an advisory in Nov 2024 about deepfakes of its Governor. [N, same source]

### d. Sextortion video calls
- A stranger video-calls again and again; your face is captured and pasted onto explicit footage; you're blackmailed. [N] [Vice](https://www.vice.com/en/article/india-instagram-sextortion-phishing-deepfake-porn-scam)

---

## 3. Deepfake voice and video: what you need to explain to a judge

**How they are made [R, general knowledge, safe to say]:**
- **Voice clone:** a model learns a voice from a few seconds to a minute of audio and can say any new sentence in that voice. Some can do it live during a call.
- **Face swap / deepfake video:** a model maps one person's face onto another's in real time, often from photos taken from social media.

**Signs of a fake (they help, but don't prove anything) [N]:** lips out of sync with the voice, strange or rare blinking, blurry edges around the face, lighting on the face that doesn't match the room, robotic or flat emotion in the voice. [Quick Heal](https://www.quickheal.co.in/knowledge-centre/deepfake-scam-how-to-spot-ai-video-call-fraud-before-it-costs-you-money/), [Moneylife](https://www.moneylife.in/article/fraud-alert-fake-faces-real-problems/79107.html)

**The honest limit, which will impress the judges [R]:** detection gets worse as the models improve, and a scared person can't check pixels. **Checking the *story* (urgency, secrecy, a demand for money, a threat) is more reliable than checking the *pixels*.** The best defence is to verify through another channel you already trust. A real-time "AI vs AI" detector is what most teams will pitch (lesson 1).

---

## 4. What the victim should do next, and who to contact

| When | Action | Mark | Source |
|---|---|---|---|
| **During** a suspicious call | Hang up. Call the person or office back on a number *you* already have. Real police never arrest anyone by video call. | N | [AU Bank](https://www.au.bank.in/blogs/video-call-digital-arrest-scams-india) |
| **Money already sent** | Call **1930** (the national cybercrime helpline, run by I4C under the Home Ministry) or file at **cybercrime.gov.in**, *at once* | V | [Kerala Police](https://ps.keralapolice.gov.in/ernakulamruralcyber-ps/notifications/National-Cyber-Crime-Reporting-Helpline-No-1930-3338) |
| "Golden hour" | Reported in the first ~2 hours: a 70–80% chance of freezing the money, per helpline operators; 15–20% after that. Mumbai Police call it the "golden 15 minutes". **These are officials' own claims, not an audit.** | N | [Telangana Today](https://telanganatoday.com/golden-hour-rule-to-rescue-of-cyber-fraud-victims-in-hyderabad), [Deccan Herald](https://www.deccanherald.com/india/maharashtra/mumbai-fights-back-complaints-on-cyber-crime-helpline-1930-touches-1-lakh-mark-rs-241-cr-saved-3491941) |
| **Lost no money, but got a fraud call/SMS/WhatsApp** | Report it on **Chakshu** (Sanchar Saathi website or app, run by DoT). It covers communications from the last 30 days. Not for money already lost: use 1930 for that. | V | [Sanchar Saathi](https://sancharsaathi.gov.in/sfc/) |
| **Also** | Call your bank's fraud line to block your card/UPI. | R | |
| Beware | Anyone calling *from* "1930" asking for money is a scammer; the helpline doesn't call people for money. | N | [Deccan Herald](https://www.deccanherald.com/india/maharashtra/mumbai-fights-back-complaints-on-cyber-crime-helpline-1930-touches-1-lakh-mark-rs-241-cr-saved-3491941) |

---

## 5. What this means for today [R, all our own reasoning, to be tested against the real brief]

1. **The moment matters more than the verdict.** The brief says "help in the moment, not after". The scammer's tool is **fear + isolation + urgency**. The helper's job is to be the calm second voice, in the victim's own language, telling them what to do *next*.
2. **Expect most teams to build:** "paste the message → scam %" or "upload the clip → deepfake %". Both put the work on a scared person and give a number, not an action.
3. **Who could pay (to answer at kickoff):** banks (each fraud claim costs them money, and RBI pushes them on fraud), telcos (DoT pressure on spam), insurers (cyber-fraud cover), and families (a guardian plan for elderly parents, close to Dost's model). Pick one once the brief is out.
4. **Overlap with Dost:** Dost's deferred list had a "scam shield" for elderly users. Note this, but we **cannot reuse Dost code** (the no-pre-built rule). Ideas and research only.
