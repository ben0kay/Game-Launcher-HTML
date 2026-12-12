'use strict';

const PREFIX = 'gpt-theme-park-offline-';
const CACHE = PREFIX + 'v0.5.87';
const scope = self.registration.scope;
const shell = new URL('index.html', scope).href;
const assets = new Set([
  'index.html',
  'style.css?v=26',
  'navy.css?v=48',
  'track.js?v=14',
  'model.js?v=65',
  'path-fx.js?v=12',
  'track-core.js?v=2',
  'coaster.js?v=13',
  'needs.js?v=8',
  'rides.js?v=40',
  'transport.js?v=16',
  'shops.js?v=34',
  'carnival.js?v=4',
  'facilities.js?v=6',
  'visitors.js?v=43',
  'staff.js?v=8',
  'scene.js?v=62',
  'audio.js?v=6',
  'park-guide.js?v=1',
  'app.js?v=82',
  'park-install.js?v=1',
  'park.webmanifest',
  'icon-192.png',
  'icon-512.png'
].map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  // A release activates only after its complete shell is available.
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll([...assets].map(url => new Request(url, {cache: 'reload'})))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const page = request.mode === 'navigate' && (url.origin + url.pathname === shell ||
    url.origin + url.pathname === scope);
  if (!page && !assets.has(url.href)) return;
  const key = page ? shell : url.href;
  event.respondWith(caches.open(CACHE).then(async cache =>
    (await cache.match(key)) || fetch(request)
  ));
});
