// Cache only this game's URLs, even when other games share the same Pages host.
const root=self.registration.scope;
const prefix='mecha-wars:'+root+':';
const cacheName=prefix+'6fc8c48a4104a8b0';
const urls=["index.html","manifest.webmanifest","art/icon-192.png","art/icon-512.png","art/icon-180.png"].map(path=>new URL(path,root).href);
self.addEventListener('install',event=>{
 event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
 })());
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const key of await caches.keys()){
   if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
  }
  await self.clients.claim();
 })());
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);
 u.search='';
 const url=u.href===root?urls[0]:u.href;
 if(!urls.includes(url))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  const hit=await cache.match(url);
  if(hit)return hit;
  const response=await fetch(url);
  if(response.ok)await cache.put(url,response.clone());
  return response;
 })());
});
