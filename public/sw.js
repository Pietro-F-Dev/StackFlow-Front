// StockFlow PWA service worker.
// Minimal: activates immediately, satisfies installability, no offline cache (yet).

const VERSION = "stockflow-v1";

self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

// Pass-through fetch handler — required for installability prompt.
// We could cache here later; for now we just let the network handle requests.
self.addEventListener("fetch", (event) => {
  // Don't intercept range requests, dev assets, or MSW worker calls.
  if (event.request.method !== "GET") return;
  // Default browser fetch; nothing to add right now.
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.STOCKFLOW_VERSION = VERSION;
