// Phone links (tel:1930, tel:112) on a device that cannot dial.
// On a laptop a tel: link opens an app picker or a blank browser tab and nothing gets dialled.
// One page-wide click handler covers every tel: link, including ones built later (the "I already
// paid" steps): phones dial as normal; elsewhere the link shows "Dial 1930 from your phone" beside it.

// A touch screen as the main pointer is how we tell a phone from a laptop.
export function canDial(win = globalThis) {
  return typeof win.matchMedia === "function" && win.matchMedia("(pointer: coarse)").matches;
}

// "tel:1930" -> "1930", "tel:+91 98..." -> "+9198...". Anything else -> "".
export function numberFromTel(href) {
  const m = /^tel:(.+)$/i.exec((href || "").toString().trim());
  return m ? decodeURIComponent(m[1]).replace(/[^\d+]/g, "") : "";
}

export function dialMessage(number) {
  return `Dial ${number} from your phone`;
}

// Shows (or refreshes) the note right after the link the person tapped.
function showNote(link, number) {
  const doc = link.ownerDocument;
  let note = link.nextElementSibling;
  if (!note || !note.classList.contains("dial-note")) {
    note = doc.createElement("p");
    note.className = "dial-note";
    note.setAttribute("role", "status");
    link.after(note);
  }
  const label = doc.createElement("span");
  label.textContent = dialMessage(number);
  const big = doc.createElement("strong");
  big.className = "dial-number";
  big.setAttribute("aria-hidden", "true");
  big.textContent = number;
  note.replaceChildren(label, big);
}

export function installDialFallback(doc = document, win = window) {
  doc.addEventListener("click", (event) => {
    const link = event.target.closest?.('a[href^="tel:"]');
    if (!link || canDial(win)) return;
    const number = numberFromTel(link.getAttribute("href"));
    if (!number) return;
    event.preventDefault();
    showNote(link, number);
  });
}
