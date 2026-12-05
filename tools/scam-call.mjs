// Places the demo scammer call: Twilio rings MY_PHONE_NUMBER and plays an MP3.
// Usage: node --env-file=.env tools/scam-call.mjs <public-mp3-url> [--twice] [--dry-run]

const REQUIRED = {
  TWILIO_ACCOUNT_SID: 'your Twilio Account SID (starts with AC), from the Twilio console home page',
  TWILIO_AUTH_TOKEN: 'your Twilio Auth Token, from the Twilio console home page',
  TWILIO_FROM_NUMBER: 'your Twilio phone number in +E.164 form, e.g. +15551234567',
  MY_PHONE_NUMBER: 'the phone that receives the call, in +E.164 form, e.g. +919876543210 (must be verified on a trial account)',
};

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const twice = args.includes('--twice');
const mp3Url = args.find((a) => !a.startsWith('--'));

const problems = [];
if (!mp3Url) problems.push('Missing the MP3 URL. Usage: node --env-file=.env tools/scam-call.mjs <public-mp3-url> [--twice] [--dry-run]');
else if (!/^https:\/\/\S+$/.test(mp3Url)) problems.push(`The MP3 URL must be a public https:// address, got: ${mp3Url}`);
for (const [name, hint] of Object.entries(REQUIRED)) {
  if (!process.env[name]) problems.push(`${name} is missing in .env: ${hint}`);
}
if (problems.length) {
  for (const p of problems) console.error(p);
  process.exit(1);
}

const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: token, TWILIO_FROM_NUMBER: from, MY_PHONE_NUMBER: to } = process.env;

const escapeXml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const twiml = `<Response><Play loop="${twice ? 2 : 1}">${escapeXml(mp3Url)}</Play></Response>`;

const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${sid}/Calls.json`;
const body = new URLSearchParams({ To: to, From: from, Twiml: twiml });

if (dryRun) {
  const mask = (s) => (s.length > 6 ? `${s.slice(0, 4)}${'*'.repeat(s.length - 6)}${s.slice(-2)}` : '***');
  console.log('DRY RUN: nothing sent, no call placed.');
  console.log(`POST ${endpoint.replace(sid, mask(sid))}`);
  console.log(`Auth: Basic ${mask(sid)}:${'*'.repeat(8)}`);
  console.log(`To:    ${mask(to)}`);
  console.log(`From:  ${mask(from)}`);
  console.log(`Twiml: ${twiml}`);
  process.exit(0);
}

const res = await fetch(endpoint, {
  method: 'POST',
  headers: {
    Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
    'Content-Type': 'application/x-www-form-urlencoded',
  },
  body,
});
const data = await res.json().catch(() => ({}));

if (!res.ok) {
  console.error(`Twilio refused the call (HTTP ${res.status}, code ${data.code ?? 'none'}): ${data.message ?? 'no message'}`);
  if (data.code === 21219) console.error('Trial accounts can only call verified numbers: verify MY_PHONE_NUMBER in the Twilio console.');
  if (data.more_info) console.error(`More: ${data.more_info}`);
  process.exit(1);
}

console.log(`Call placed. SID: ${data.sid}  Status: ${data.status}`);
console.log('Answer on speaker, press any key at the trial notice, and hold the phone near the laptop.');
