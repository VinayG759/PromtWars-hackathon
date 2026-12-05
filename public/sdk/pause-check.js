// Pause bank kit: a two-question check a bank or UPI app shows right before a large transfer to a new payee.
// That is the one moment every money scam has to pass through, whether the victim ever opened Pause or not.
//
// Use:
//   import * as Pause from "/sdk/pause-check.js";
//   if (Pause.shouldCheck(p) && !(await Pause.check(p)).proceed) return stopPayment();
//
// No dependencies. Styles come from pause-check.css next to this file (added as a <link>, so a strict
// "style-src 'self'" CSP is fine). The decision logic below has no DOM and is tested in Node.
// It never says a payment or a person is safe: it only says stop, or that the payment will continue.

export const DEFAULT_THRESHOLD = 10000;

export const QUESTIONS = [
  { key: "askedForMoney", text: "Did someone ask you for this money, by call, message or voice note?" },
  { key: "rushedOrSecret", text: "Are you being told to keep it secret, or to hurry?" },
];

export const TEXT = {
  stopTitle: "Stop. Do not pay.",
  callBack: "Call them back on a number saved in your phone, never the number they give you.",
  familyWord: "Ask them: what is our family word?",
  alreadyPaid: "If you already paid, call 1930.",
  continueTitle: "Payment would continue.",
  continueLine: "If anything feels wrong, stop and call them back first.",
};

// True when the transfer is to a new payee and at or above the threshold (in rupees).
export function shouldCheck({ amount, newPayee, threshold = DEFAULT_THRESHOLD } = {}) {
  const value = Number(amount);
  const limit = Number(threshold);
  return Boolean(newPayee) && Number.isFinite(value) && Number.isFinite(limit) && value >= limit;
}

// Turns the answers (true = yes, false = no, missing = not answered yet) into what the screen says.
// Any "yes" means stop at once. Only two "no" answers let the payment continue.
export function decide({ askedForMoney, rushedOrSecret, familyWord } = {}) {
  const asked = askedForMoney === true;
  const rushed = rushedOrSecret === true;
  if (asked || rushed) {
    const lines = [TEXT.callBack];
    if (hasFamilyWord(familyWord)) lines.push(TEXT.familyWord);
    lines.push(TEXT.alreadyPaid);
    const reason = asked && rushed ? "both" : asked ? "asked_for_money" : "rushed_or_secret";
    return { state: "stop", proceed: false, reason, title: TEXT.stopTitle, lines };
  }
  if (askedForMoney === false && rushedOrSecret === false) {
    return { state: "continue", proceed: true, reason: "no_warning_signs", title: TEXT.continueTitle, lines: [TEXT.continueLine] };
  }
  return { state: "pending", proceed: null, reason: "pending", title: "", lines: [] };
}

// The family word itself is never shown or sent anywhere: the kit only needs to know one exists.
function hasFamilyWord(word) {
  return typeof word === "string" ? word.trim().length > 0 : Boolean(word);
}

export function formatAmount(amount) {
  const value = Number(amount);
  if (!Number.isFinite(value)) return "";
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

// ---------------------------------------------------------------------------------------------
// The modal. Everything below needs a browser document.
// ---------------------------------------------------------------------------------------------

const P = "pause-ck";
const CSS_ID = `${P}-css`;
let openDialog = null;

function addStylesheet() {
  if (document.getElementById(CSS_ID)) return;
  const link = document.createElement("link");
  link.id = CSS_ID;
  link.rel = "stylesheet";
  link.href = new URL("./pause-check.css", import.meta.url).href;
  document.head.appendChild(link);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label, variant) {
  const b = el("button", `${P}-btn ${P}-btn-${variant}`, label);
  b.type = "button";
  return b;
}

// Shows the check and resolves with { proceed, reason, answers }.
// Esc or "Cancel payment" resolves { proceed: false, reason: "cancelled" }.
export function check({ amount, newPayee, payeeName, familyWord, container, threshold } = {}) {
  if (typeof document === "undefined") {
    return Promise.reject(new Error("Pause.check needs a browser page. Use decide() for the logic alone."));
  }
  if (openDialog) return openDialog;

  addStylesheet();
  const host = container || document.body;
  const returnFocusTo = document.activeElement;
  const answers = {};

  const overlay = el("div", `${P}-overlay`);
  const dialog = el("div", `${P}-dialog`);
  dialog.setAttribute("role", "dialog");
  dialog.setAttribute("aria-modal", "true");
  dialog.setAttribute("aria-labelledby", `${P}-title`);
  dialog.setAttribute("aria-describedby", `${P}-body`);

  const brand = el("p", `${P}-brand`, "Pause check before you pay");
  const title = el("h2", `${P}-title`);
  title.id = `${P}-title`;
  title.tabIndex = -1;
  const body = el("div", `${P}-body`);
  body.id = `${P}-body`;
  const actions = el("div", `${P}-actions`);
  dialog.append(brand, title, body, actions);
  overlay.appendChild(dialog);

  const summary = () => {
    const who = payeeName ? String(payeeName) : "a new payee";
    const sum = formatAmount(amount);
    return sum ? `You are sending ${sum} to ${who}, a new payee.` : `You are sending money to ${who}, a new payee.`;
  };

  const promise = new Promise((resolve) => {
    const finish = (result) => {
      document.removeEventListener("keydown", onKey, true);
      overlay.remove();
      openDialog = null;
      if (returnFocusTo && typeof returnFocusTo.focus === "function") returnFocusTo.focus();
      resolve({ ...result, answers: { ...answers } });
    };

    const render = (heading, paragraphs, buttons, tone) => {
      dialog.className = `${P}-dialog${tone ? ` ${P}-${tone}` : ""}`;
      title.textContent = heading;
      body.replaceChildren(...paragraphs.map((t) => el("p", `${P}-line`, t)));
      actions.replaceChildren(...buttons);
      title.focus();
    };

    const showResult = () => {
      const r = decide({ ...answers, familyWord });
      if (!r.proceed) {
        const done = button("Cancel payment", "stop");
        done.onclick = () => finish({ proceed: false, reason: r.reason });
        render(r.title, r.lines, [done], "stop");
      } else {
        const go = button("Continue payment", "primary");
        go.onclick = () => finish({ proceed: true, reason: r.reason });
        const back = button("Cancel payment", "quiet");
        back.onclick = () => finish({ proceed: false, reason: "cancelled" });
        render(r.title, r.lines, [go, back], "");
      }
    };

    const ask = (index) => {
      const q = QUESTIONS[index];
      const yes = button("Yes", "answer");
      const no = button("No", "answer");
      yes.onclick = () => {
        answers[q.key] = true;
        showResult(); // any yes is enough to stop: no need to ask more
      };
      no.onclick = () => {
        answers[q.key] = false;
        if (index + 1 < QUESTIONS.length) ask(index + 1);
        else showResult();
      };
      const cancel = button("Cancel payment", "quiet");
      cancel.onclick = () => finish({ proceed: false, reason: "cancelled" });
      const lead = index === 0 ? [summary()] : [];
      render(q.text, [...lead, `Question ${index + 1} of ${QUESTIONS.length}`], [yes, no, cancel], "");
    };

    // Keep focus inside the dialog; Esc cancels.
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        finish({ proceed: false, reason: "cancelled" });
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [...dialog.querySelectorAll("button")];
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const inside = dialog.contains(document.activeElement);
      if (event.shiftKey && (document.activeElement === first || document.activeElement === title || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey, true);
    host.appendChild(overlay);
    ask(0);
  });

  openDialog = promise;
  return promise;
}

const Pause = { check, shouldCheck, decide, DEFAULT_THRESHOLD };
export default Pause;

// For pages that load the kit with a plain <script type="module" src="..."> and no import.
if (typeof window !== "undefined" && !window.Pause) window.Pause = Pause;
