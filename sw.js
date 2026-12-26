// Check the worker itself and its registration before installing or touching any caches.
if(self.registration.scope!=='https://pixelkicker1998.github.io/DCTMD/'||
   self.location.href!=='https://pixelkicker1998.github.io/DCTMD/sw.js'){
  throw new Error('DCTMD ist für diesen Installationspfad nicht freigegeben.');
}
// GitHub project sites share an origin: never delete another app's cache.
const CACHE_PREFIX = 'clinical-shell-' + encodeURIComponent(new URL(self.registration.scope).pathname) + '-';
const CACHE = CACHE_PREFIX + 'v25';
const SHELL = ['./','index.html','styles.css','workspace.css','drawer.css','dossier.css','print.css','case-crypto.js','case-analysis.js','case-reports.js','timeline.js','handouts.js','case-tools.js','case-tools.css','translations.js','languages.js','instruments.js','scores.js','diagnosis.js','version-check.js','license.js','app.js','assets/flussdiagramm-1.png','assets/flussdiagramm-2.png','pwa.js','manifest.webmanifest','assets/schmerzzeichnung.jpg','assets/icon-192.png','assets/icon-512.png','assets/motion/motion.css','assets/motion/motion.js'];
self.addEventListener('install', event => { event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL))); });
self.addEventListener('activate', event => { event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE).map(key => caches.delete(key)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if(event.request.method !== 'GET' || url.origin !== self.location.origin) return;
  // A contact check must never receive the cached start page or the offline fallback.
  if(event.request.cache==='no-store')return;
  url.search='';url.hash='';
  if(!SHELL.some(path => new URL(path,self.registration.scope).href === url.href)) return;
  // Keep the installed version coherent and start immediately, even on a stalled connection.
  // Increment CACHE when shipping application changes; a new worker precaches the next version.
  event.respondWith(caches.open(CACHE).then(async cache => {
    const cached=await cache.match(url.href);
    if(cached)return cached;
    try {const response=await fetch(event.request);return response;}
    catch {return event.request.mode==='navigate'?(await cache.match(new URL('index.html',self.registration.scope)))||Response.error():Response.error();}
  }));
});
self.addEventListener('message',event=>{
  if(event.data?.type!=='CHECK_OFFLINE'||!event.ports?.[0])return;
  event.waitUntil(caches.open(CACHE).then(async cache=>{
    const results=await Promise.all(SHELL.map(path=>cache.match(new URL(path,self.registration.scope))));
    event.ports[0].postMessage({ready:results.every(Boolean),version:CACHE});
  }).catch(()=>event.ports[0].postMessage({ready:false})));
});
