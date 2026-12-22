const CACHE="asvab-independent-v2-"+self.registration.scope;
const assets=["./index.html","./manifest.webmanifest","./favicon.svg"];
self.addEventListener("install",e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(assets.map(path=>new Request(new URL(path,self.registration.scope),{cache:"reload"})));
 await self.skipWaiting();
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>key!==CACHE&&key.startsWith("asvab-independent-")&&key.endsWith("-"+self.registration.scope)).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=="GET"||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(r.mode==="navigate"){
  e.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const response=await fetch(r);
    if(!response.ok)throw Error("No disponible");
    const base=new URL("./",self.registration.scope),index=new URL("./index.html",self.registration.scope);
    if((u.pathname===base.pathname||u.pathname===index.pathname)&&response.headers.get("content-type")?.includes("text/html"))await cache.put(index.href,response.clone());
    return response;
   }catch{return (await cache.match(new URL("./index.html",self.registration.scope).href))||Response.error();}
  })());
 }else if(assets.some(x=>new URL(x,self.registration.scope).href===u.href)){
  e.respondWith(caches.open(CACHE).then(cache=>cache.match(r)).then(x=>x||fetch(r)));
 }
});
