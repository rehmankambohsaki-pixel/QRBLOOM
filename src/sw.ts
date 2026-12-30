/// <reference lib="webworker" />

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null } | string>;
};

const ASSET_CACHE = 'qrbloom-assets-v3';
const HTML_CACHE = 'qrbloom-html-v3';
const OFFLINE_URL = '/offline.html';

const EXCLUDED_EXACT_PATHS = new Set([
  '/89bdfbff7b4e541e1e1e48c1a868cf78.txt',
  '/ads.txt',
  '/sitemap.xml',
  '/robots.txt',
  '/sw.js',
]);

const EXCLUDED_HOSTS = [
  'googlesyndication.com',
  'doubleclick.net',
  'googleadservices.com',
  'adservice.google.com',
  'adtrafficquality.google',
  'googletagmanager.com',
  'google-analytics.com',
  'analytics.google.com',
  'clarity.ms',
  '5gvci.com',
  'quge5.com',
  '3nbf4.com',
  'nap5k.com',
  'n6wxm.com',
  'uplcm.com',
  'a-ads.com',
  'aads.com',
  'firebaseio.com',
  'firebaseapp.com',
  'firestore.googleapis.com',
  'identitytoolkit.googleapis.com',
  'securetoken.googleapis.com',
  'firebase.googleapis.com',
];

function isExcludedRequest(url: URL): boolean {
  const host = url.hostname.toLowerCase();
  if (
    EXCLUDED_HOSTS.some(
      (blocked) => host === blocked || host.endsWith(`.${blocked}`)
    )
  ) {
    return true;
  }

  if (url.origin === self.location.origin) {
    const pathname = url.pathname;
    if (
      pathname.startsWith('/api/') ||
      pathname.startsWith('/node_modules/') ||
      pathname.startsWith('/src/') ||
      pathname.startsWith('/@') ||
      pathname.startsWith('/__vite') ||
      pathname === '/dev-sw.js' ||
      url.searchParams.has('v') ||
      url.searchParams.has('t') ||
      url.searchParams.has('import') ||
      EXCLUDED_EXACT_PATHS.has(pathname) ||
      pathname.includes('firebase')
    ) {
      return true;
    }
  }

  return false;
}

function isHtmlRequest(request: Request, url: URL): boolean {
  if (request.mode === 'navigate') return true;
  const accept = request.headers.get('accept') || '';
  if (accept.includes('text/html')) return true;
  return url.pathname === '/' || url.pathname.endsWith('.html');
}

function isHashedOrStaticAsset(_request: Request, url: URL): boolean {
  if (url.origin !== self.location.origin) return false;
  if (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/fonts/')) {
    return true;
  }
  return (
    url.pathname === '/site.webmanifest' ||
    /\.(?:png|svg|ico|webp|woff2)$/i.test(url.pathname)
  );
}

const injectedManifest = self.__WB_MANIFEST;
const rawManifest = Array.isArray(injectedManifest) ? injectedManifest : [];
const precacheUrls: string[] = Array.from(
  new Set(
    [
      OFFLINE_URL,
      '/site.webmanifest',
      '/qrbloom-icon-192.png',
      '/qrbloom-icon-512.png',
      '/qrbloom-icon-maskable-512.png',
      '/favicon-v2.svg',
      '/favicon-v2-32x32.png',
      '/fonts/dm-sans-latin.woff2',
      ...rawManifest
        .map((entry) => (typeof entry === 'string' ? entry : entry.url))
        .filter((u) => {
          const normalized = u.startsWith('/') ? u : `/${u}`;
          if (EXCLUDED_EXACT_PATHS.has(normalized)) return false;
          if (normalized.endsWith('.html') && normalized !== OFFLINE_URL) return false;
          if (normalized === '/index.html') return false;
          return true;
        }),
    ].map((u) => (u.startsWith('/') ? u : `/${u}`))
  )
);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(ASSET_CACHE)
      .then(async (cache) => {
        await Promise.all(
          precacheUrls.map(async (url) => {
            try {
              const req = new Request(url, { cache: 'reload' });
              const res = await fetch(req);
              if (res.ok) {
                await cache.put(url, res);
              }
            } catch {
              // Skip individual optional precache failure in dev
            }
          })
        );
      })
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  const activeCaches = new Set([ASSET_CACHE, HTML_CACHE]);
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !activeCaches.has(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url: URL;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;
  if (isExcludedRequest(url)) return;
  if (url.origin !== self.location.origin) return;

  if (isHtmlRequest(request, url)) {
    // Network-first for HTML pages, falling back to cached page then offline.html
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches
              .open(HTML_CACHE)
              .then((cache) => cache.put(request, copy))
              .catch(() => {});
          }
          return response;
        })
        .catch(async () => {
          const cachedHtml =
            (await caches.match(request, { ignoreSearch: true })) ||
            (await caches.match('/')) ||
            (await caches.match('/index.html'));
          if (cachedHtml) return cachedHtml;
          const offlinePage = await caches.match(OFFLINE_URL);
          if (offlinePage) return offlinePage;
          return new Response(
            'You are offline. QR generation works after the page has loaded once.',
            {
              status: 503,
              headers: { 'Content-Type': 'text/plain; charset=utf-8' },
            }
          );
        })
    );
    return;
  }

  if (isHashedOrStaticAsset(request, url)) {
    // Cache-first for hashed JS/CSS/font/icon assets
    event.respondWith(
      caches.match(request).then(async (cached) => {
        if (cached) return cached;
        const response = await fetch(request);
        if (response && response.ok) {
          const copy = response.clone();
          caches
            .open(ASSET_CACHE)
            .then((cache) => cache.put(request, copy))
            .catch(() => {});
        }
        return response;
      })
    );
  }
});
