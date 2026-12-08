// Offline PWA Service Worker for Dream Portals (app shell + runtime MP3 caching for Airplane Mode).

const SHELL_CACHE = 'dream-portals-shell-v5';
const AUDIO_CACHE = 'dream-portals-audio-v4';

const SHELL_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './icon.svg',
  './manifest.webmanifest',
  './js/app.js',
  './js/audio-engine.js',
  './js/library.js',
  './js/membership.js',
  './js/portals.js',
  './js/sleep-log.js',
  './js/visuals.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== SHELL_CACHE && k !== AUDIO_CACHE)
          .map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first for MP3 narration clips (skip Range requests so streaming seeks stay native)
  if (url.pathname.endsWith('.mp3') && !request.headers.has('range')) {
    event.respondWith(
      caches.open(AUDIO_CACHE).then(async (cache) => {
        const hit = await cache.match(request);
        if (hit) return hit;
        const res = await fetch(request);
        if (res.ok && res.status === 200) {
          cache.put(request, res.clone());
        }
        return res;
      })
    );
    return;
  }

  // Network-first with cache fallback for app shell & manifest
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok && res.status === 200 && !url.pathname.endsWith('.mp3')) {
          const clone = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(request, clone));
        }
        return res;
      })
      .catch(() => caches.match(request))
  );
});
