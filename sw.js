const VERSION = '5.3.51';
const scope = self.registration.scope;
const prefix = 'kr2melo-field:' + scope + ':';
const cacheName = prefix + VERSION;
const mobileFiles = ['mobile.html','mobile.css','mobile.js','field-offline.js','mobile.webmanifest',
  'sync.js','financial.js','reading-average.js','backup-validator.js','backup-storage.js',
  'assets/logo.png','assets/icon-192.png','assets/icon-512.png','assets/entenda-hidrometro.jpg'];
const panelFiles = ['index.html','consulta.html','consulta.js','consulta.css','styles.css','auditor.js',
  'app.js','dashboard.js','history-bills.js','offline-start.js','manifest.webmanifest','assets/assinatura.png'];
const urlFor = name => new URL(name, scope).href;
const mobileUrls = new Set(mobileFiles.map(urlFor));
const panelUrls = new Set(panelFiles.map(urlFor));
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  // Install the complete field application as one unit, independent of panel availability.
  await cache.addAll(mobileFiles.map(name => new Request(urlFor(name), {cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
  }
  await self.clients.claim();
  const cache = await caches.open(cacheName);
  await Promise.allSettled(panelFiles.map(name => cache.add(new Request(urlFor(name), {cache:'reload'}))));
})()));
self.addEventListener('message', event => {
  if (!['verify-field','repair-field'].includes(event.data) || !event.ports[0]) return;
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    if (event.data === 'repair-field') {
      const missing = [];
      for (const file of mobileFiles) if (!await cache.match(urlFor(file))) missing.push(new Request(urlFor(file), {cache:'reload'}));
      if (missing.length) await cache.addAll(missing).catch(() => {});
    }
    const ready = (await Promise.all(mobileFiles.map(name=>cache.match(urlFor(name))))).every(Boolean);
    event.ports[0].postMessage({version:VERSION, ready});
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = ''; url.hash = '';
  if (url.href === scope) url.href = urlFor('index.html');
  if (mobileUrls.has(url.href)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(url.href)) || fetch(event.request)));
  } else if (panelUrls.has(url.href)) {
    event.respondWith(fetch(event.request).catch(async () => (await (await caches.open(cacheName)).match(url.href)) || Response.error()));
  }
});
