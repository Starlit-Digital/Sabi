const ROOT = new URL('./', self.location.href);
const CACHE_PREFIX = 'sabi-questions-' + ROOT.pathname + '-';
const CACHE = CACHE_PREFIX + 'v7';
const PAGE = new URL('app-v7.html', ROOT).href;
const SHELL = [
  'app-v7.html', 'sabi.css?v=7', 'sabi.js?v=7', 'manifest.webmanifest',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png',
  'icons/maskable-512.png', 'icons/apple-touch-icon.png'
];
const CLIPS = Array.from({ length: 60 }, (_, i) =>
  'audio/' + String(i + 1).padStart(2, '0') + '.wav?v=7');
const ASSETS = [...SHELL, ...CLIPS].map(path => new URL(path, ROOT).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    try {
      await cache.addAll(ASSETS.map(url => new Request(url, { cache: 'reload' })));
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await Promise.all((await caches.keys())
      .filter(name => name !== CACHE && (name.startsWith(CACHE_PREFIX) ||
        (ROOT.pathname === '/sabi/' && /^sabi-questions-v\d+$/.test(name))))
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function mediaRange(response, range) {
  const bytes = await response.arrayBuffer();
  const size = bytes.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  const headers = new Headers(response.headers);
  headers.delete('content-encoding');
  headers.set('accept-ranges', 'bytes');
  if (!match || (!match[1] && !match[2])) {
    headers.set('content-range', 'bytes */' + size);
    headers.set('content-length', '0');
    return new Response(null, { status: 416, headers });
  }
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start >= size || end < start) {
    headers.set('content-range', 'bytes */' + size);
    headers.set('content-length', '0');
    return new Response(null, { status: 416, headers });
  }
  headers.set('content-range', 'bytes ' + start + '-' + end + '/' + size);
  headers.set('content-length', String(end - start + 1));
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== ROOT.origin ||
      !url.pathname.startsWith(ROOT.pathname)) return;
  const key = request.mode === 'navigate' &&
    (url.pathname === ROOT.pathname || url.pathname === ROOT.pathname + 'index.php' || url.pathname === ROOT.pathname + 'index.html')
    ? PAGE : url.href;
  if (!ASSETS.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const response = await cache.match(key);
    if (!response) return fetch(request);
    const range = request.headers.get('range');
    return range ? mediaRange(response, range) : response;
  })());
});

self.addEventListener('message', event => {
  if (event.data !== 'offline-status' || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const matches = await Promise.all(ASSETS.map(url => cache.match(url)));
    event.ports[0].postMessage(matches.every(Boolean));
  })());
});
