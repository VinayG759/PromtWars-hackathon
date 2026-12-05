// Keep the app shell available offline so the 3-tap check and the on-device rules work with no network.
const CACHE = "pause-v14";
const SHELL = ["/", "/landing.css", "/landing/landing.js", "/app.html", "/style.css", "/app.js", "/lib/redflags.js", "/lib/quickcheck.js", "/lib/wav.js", "/lib/recovery.js", "/sdk/pause-check.js", "/sdk/pause-check.css", "/lib/codeword.js", "/lib/coach.js", "/lib/helpline.js", "/lib/dial.js", "/icon.svg"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL))));
self.addEventListener("activate", (e) =>
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))))
);
// Network first (fresh code), cache as the fallback. API calls are never cached.
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Only our own files: other sites (the icon library) load under the page's own security policy.
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api/")) return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        // Copy the response now, before the page reads it: a body can only be read once.
        if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
