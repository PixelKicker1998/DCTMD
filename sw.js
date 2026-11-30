// GitHub project sites share an origin: never delete another app's cache.
const CACHE_PREFIX = 'clinical-shell-' + encodeURIComponent(new URL(self.registration.scope).pathname) + '-';
const CACHE = CACHE_PREFIX + 'v2';
const SHELL = ['./','index.html','styles.css','workspace.css','drawer.css','dossier.css','app.js','pwa.js','manifest.webmanifest','assets/schmerzzeichnung.jpg','assets/icon-192.png','assets/icon-512.png','assets/motion/motion.css','assets/motion/motion.js'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL))); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if(event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  if(!SHELL.some(path => new URL(path,self.registration.scope).href === url.href)) return;
  event.respondWith(fetch(event.request).then(response => {
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache => cache.put(event.request,copy)));}
    return response;
  }).catch(() => caches.open(CACHE).then(async cache => (await cache.match(event.request)) || (event.request.mode==='navigate' ? (await cache.match(new URL('index.html',self.registration.scope))) || Response.error() : Response.error()))));
});
