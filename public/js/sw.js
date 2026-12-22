// Retire the legacy calculator cache after deployment.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()) if(k.startsWith('bd-bill-calc-')) await caches.delete(k);
 await self.registration.unregister();
})()));
