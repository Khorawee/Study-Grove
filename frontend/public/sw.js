// PUBLIC_ASSET_MANIFEST is supplied by the HTTP server from the public source tree.
const {version,paths}=/* PUBLIC_ASSET_MANIFEST */ {version:'development',paths:[]};
const cacheName='study-grove-shell-'+version;
const publicPaths=new Set(paths);

self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(paths)));
});

self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
   const keys=await caches.keys();
   await Promise.all(keys.filter(key=>key.startsWith('study-grove-shell-')&&key!==cacheName).map(key=>caches.delete(key)));
   await self.clients.claim();
 })());
});

self.addEventListener('fetch',event=>{
 const request=event.request;
 if(request.method!=='GET')return;
 const url=new URL(request.url);
 if(url.origin!==self.location.origin||!publicPaths.has(url.pathname))return;
 if(request.mode==='navigate'&&url.pathname==='/'){
   event.respondWith(fetch(request).catch(async()=>(await caches.open(cacheName)).match('/')));
 }else if(!url.search){
   event.respondWith((async()=>{
     const cached=await (await caches.open(cacheName)).match(url.pathname);
     return cached??fetch(request);
   })());
 }
});
