// The Pages workflow stamps __BUILD_ID__ with the commit SHA on every deployment.
// A new cache per deployment guarantees the new HTML, CSS and JavaScript are fetched.
const CACHE_NAME='mezello-v074-__BUILD_ID__';
const SHELL=[
  './',
  './index.html',
  './styles.css?v=__BUILD_ID__',
  './recipes-data.js?v=__BUILD_ID__',
  './recipes-lunch-extra.js?v=__BUILD_ID__',
  './recipes-dinner-extra.js?v=__BUILD_ID__',
  './coles-catalogue.js?v=__BUILD_ID__',
  './budget-intelligence.js?v=__BUILD_ID__',
  './app.js?v=__BUILD_ID__',
  './manifest.webmanifest',
  './assets/mezello-icon.svg',
  './assets/mezello-horizontal-logo.jpg',
  './assets/mezello-app-icon-512.png',
  './assets/mezello-apple-touch-icon.png',
  './assets/recipe-photo-pending.svg'
];
self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache=>{
      // Force a fresh network fetch for every shell asset; do not reuse stale HTTP cache entries.
      await Promise.all(SHELL.map(async asset=>{
        const request=new Request(new URL(asset,self.registration.scope).href,{cache:'reload'});
        const response=await fetch(request);
        if(!response.ok)throw new Error('Unable to cache app shell asset: '+asset);
        await cache.put(request,response);
      }));
    }).then(()=>self.skipWaiting())
  );
});
self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys
        .filter(key=>key.startsWith('mezello-')&&key!==CACHE_NAME)
        .map(key=>caches.delete(key))
      ))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin&&request.destination==='image'){
    event.respondWith(caches.open(CACHE_NAME).then(async cache=>{
      const cached=await cache.match(request);
      if(cached)return cached;
      try{
        const response=await fetch(request,{mode:'no-cors'});
        if(response)await cache.put(request,response.clone());
        return response;
      }catch(error){
        return cached||Response.error();
      }
    }));
    return;
  }
  if(url.origin===self.location.origin){
    event.respondWith(
      caches.open(CACHE_NAME).then(async cache=>{
        const cached=await cache.match(request);
        if(cached)return cached;
        try{
          const response=await fetch(request);
          if(response&&response.ok)await cache.put(request,response.clone());
          return response;
        }catch(error){
          return cached||(request.mode==='navigate'?cache.match('./index.html'):Response.error());
        }
      })
    );
  }
});