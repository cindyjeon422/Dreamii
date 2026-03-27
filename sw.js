const CACHE_NAME = 'dreamii-v1';

const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/css/base.css',
  '/css/onboarding.css',
  '/css/dashboard.css',
  '/css/goals.css',
  '/js/main.js',
  '/js/state.js',
  '/js/router.js',
  '/js/db.js',
  '/js/supabase.js',
  '/js/utils.js',
  '/js/screens/room.js',
  '/js/screens/onboarding.js',
  '/js/screens/dream-setup.js',
  '/js/screens/goals-menu.js',
  '/js/screens/dashboard.js',
  '/js/sheets/savings.js',
  '/js/sheets/expense.js',
  '/js/sheets/goal-editor.js',
  '/js/sheets/settings.js',
  '/js/components/confirm.js',
  '/js/components/celebrate.js',
  '/js/components/sparkles.js',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Let Supabase and esm.sh pass through — never cache these
  if (url.hostname.includes('supabase.co') || url.hostname === 'esm.sh') return;

  // Google Fonts — network first, cache fallback
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      fetch(event.request)
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
          return res;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Everything else (own origin) — cache first
  event.respondWith(
    caches.match(event.request).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(res => {
        if (res.ok) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(event.request, clone));
        }
        return res;
      });
    })
  );
});
