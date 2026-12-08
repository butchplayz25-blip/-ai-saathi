// Saves the app files on the phone so it opens without internet.
// The AI model itself is saved separately by the WebLLM library.
const CACHE = "ai-saathi-v1";

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(["./", "./index.html"])));
  self.skipWaiting();
});

self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const host = new URL(req.url).hostname;
  // Model files are cached by WebLLM; skip them here to avoid saving twice.
  if (host.includes("huggingface") || host.endsWith("hf.co")) return;

  e.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok || res.type === "opaque") {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then(r => r || (req.mode === "navigate" ? caches.match("./index.html") : undefined))
      )
  );
});
