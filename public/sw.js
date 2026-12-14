/* ShopNekt — minimal PWA service worker (offline app shell).
 * Strategy:
 *   - Navigations: network-first, fall back to the cached offline page.
 *   - Static assets (/_next/static, /icons, fonts): cache-first.
 *   - Everything else: network (no caching) — never cache dynamic data.
 * Version the cache on deploy so stale shells are purged.
 */
const CACHE_NAME = "shopnekt-shell-v1";
const OFFLINE_URL = "/offline.html";
const OFFLINE_PRECACHE = [OFFLINE_URL];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(OFFLINE_PRECACHE).catch(() => {})),
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))),
    ),
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Static assets: cache-first
  if (url.pathname.startsWith("/_next/static") || url.pathname.startsWith("/icons") || url.pathname === "/favicon.ico") {
    event.respondWith(
      caches.match(req).then(
        (cached) =>
          cached ||
          fetch(req).then((res) => {
            if (res.ok) {
              const clone = res.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
            }
            return res;
          }),
      ),
    );
    return;
  }

  // Navigations: network-first with offline fallback
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          // Refresh the offline fallback only — never cache dynamic/private pages.
          if (res.ok) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(OFFLINE_URL).then((cached) => cached ?? new Response("Offline", { status: 503 }))),
    );
  }
});
