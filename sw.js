/* Doomsday Watchlist service worker.
   VERSION badalne par purana cache apne aap hat jata hai. */
const VERSION = 'v2.0.0';
const CACHE = 'doomsday-watchlist-' + VERSION;
const CORE = ["./", "index.html", "manifest.webmanifest", "anton.woff", "apple-touch-icon.png", "avengers-endgame.jpg", "avengers-infinity-war.jpg", "black-panther-wakanda-forever.jpg", "captain-america-brave-new-world.jpg", "captain-america-first-avenger.jpg", "doctor-strange-multiverse-of-madness.jpg", "falcon-and-the-winter-soldier.jpg", "fantastic-four-first-steps.jpg", "hero-doom.jpg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "logo-doomsday.png", "loki.jpg", "lora.woff", "mask-poster.jpg", "poster.jpg", "shang-chi.jpg", "spider-man-brand-new-day.jpg", "spider-man-no-way-home.jpg", "the-avengers.jpg", "thunderbolts.jpg", "x-men-days-of-future-past.jpg", "x-men.jpg"];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys
        .filter((k) => k.startsWith('doomsday-watchlist-') && k !== CACHE)
        .map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Page: pehle network (taaki update mile), offline ho to cache
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('index.html', copy));
          return res;
        })
        .catch(() => caches.match('index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // Baaki files: cache se turant, peeche se refresh
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
