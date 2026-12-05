// Draw the Lucide icons once the library has loaded (no inline scripts: the CSP forbids them).
window.addEventListener("DOMContentLoaded", () => {
  if (window.lucide) window.lucide.createIcons();
});
