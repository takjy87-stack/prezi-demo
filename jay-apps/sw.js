// Cache only this launcher's own files; no external target app content is cached.
const CACHE='jay-public-launcher-shell-v4-schedule-20261231';
const ROOT=new URL('./',self.location.href);
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
const URLS=FILES.map(name=>new URL(name,ROOT).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(URLS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jay-public-launcher-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;const url=new URL(request.url);
 // A site-root deployment never intercepts unrelated paths or any third-party request.
 if(url.origin!==ROOT.origin)return;
 if(request.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL('index.html',ROOT).pathname)){
  event.respondWith(fetch(request).then(async response=>{if(response.ok){const cache=await caches.open(CACHE);await cache.put(new URL('index.html',ROOT).href,response.clone())}return response}).catch(()=>caches.open(CACHE).then(c=>c.match(new URL('index.html',ROOT).href))));return;
 }
 if(!URLS.includes(url.href))return;
 event.respondWith(caches.match(request).then(hit=>hit||fetch(request)));
});
