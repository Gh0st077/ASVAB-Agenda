const CACHE="asvab-independent-v1-"+self.registration.scope;
const assets=["./index.html","./manifest.webmanifest","./favicon.svg"];
self.addEventListener("install",e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);await c.addAll(assets);await self.skipWaiting()})()));
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==self.location.origin)return;if(r.mode==="navigate"&&u.href.startsWith(self.registration.scope)){e.respondWith(fetch(r).then(res=>res.ok?res:Promise.reject()).catch(()=>caches.match(new URL("./index.html",self.registration.scope).href).then(x=>x||Response.error())))}else if(assets.some(x=>new URL(x,self.registration.scope).href===u.href)){e.respondWith(caches.match(r).then(x=>x||fetch(r)))}});
