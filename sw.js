/* Offline shell. Bump VERSION when the app changes. */
const VERSION = "am-47e370";
const CORE = [
  "./", "./index.html", "./assets/styles.2219f59a.css", "./assets/app.eceb2583.js", "./assets/data.4696dcf4.js",
  "./assets/config.93db483a.js", "./assets/store.e13f0457.js", "./assets/admin.e46ab4ae.js",
  "./assets/fonts/fonts.30932c24.css", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Pages, styles and scripts go to the network first so an update shows at once;
   fonts and images are cache first. Everything falls back to the cache offline. */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;

  const fresh = req.mode === "navigate" || /\.(css|js)$/.test(url.pathname);

  if (fresh) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((hit) => hit || caches.match("./index.html")))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then((hit) => {
      const net = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(VERSION).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
