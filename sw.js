const CACHE_NAME='mezello-v001';
const SHELL=['./','./index.html','./styles.css?v=0.0.1','./app.js?v=0.0.1','./manifest.webmanifest','./assets/mezello-icon.svg','./assets/mezello-app-icon-512.png','./assets/mezello-apple-touch-icon.png'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const request=event.request;if(request.method!=='GET')return;const url=new URL(request.url);
 if(url.origin!==self.location.origin&&request.destination==='image'){
  event.respondWith(caches.open(CACHE_NAME).then(async cache=>{const cached=await cache.match(request);if(cached)return cached;try{const response=await fetch(request,{mode:'no-cors'});if(response)cache.put(request,response.clone());return response;}catch(e){return cached||Response.error();}}));return;
 }
 if(url.origin===self.location.origin){event.respondWith(caches.match(request).then(cached=>cached||fetch(request).then(response=>{if(response&&response.ok){const copy=response.clone();caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));}return response;}).catch(()=>caches.match('./index.html'))));}
});