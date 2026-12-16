/* Only the kitchen page is controlled; other launcher games are untouched. */
const base=new URL("./",self.location.href);
// Scope-qualified namespace cannot be deleted by legacy workers on the old path.
const PREFIX="nexus-pwa:kitchen:"+encodeURIComponent(new URL("recipes.html",base).href)+":";
const CACHE=PREFIX+"bens-kitchen-offline-v20";
const shell=["recipes.html","kitchen.webmanifest","images/kitchen/icon-192.png","images/kitchen/icon-512.png","portal-header.css?v=core05","core/design-tokens.css?v=1","core/themes.css?v=1","core/settings.js?v=1","core/appearance.js?v=2","core/performance.js?v=2","nexus-icon.svg","nexus-history.js?v=3","core/applications.js?v=3","kitchen/kitchen.css?v=nav09","kitchen/data.js?v=core06","kitchen/app.js?v=nav09","core/navigation-path.css?v=2","core/navigation-path.js?v=2","images/recipes/sage-beef-egg-burritos.webp"].map(x=>new URL(x,base).href);
// Serve compatible shared assets to an already open v15 shell after upgrade.
const priorAssets=new Map([
 ["core/performance.js?v=1","core/performance.js?v=2"],
 ["nexus-history.js?v=2","nexus-history.js?v=3"],
 ["core/applications.js?v=2","core/applications.js?v=3"]
].map(([old,current])=>[new URL(old,base).href,new URL(current,base).href]));
self.addEventListener("install",event=>{event.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(shell.slice(0,18));await Promise.allSettled(shell.slice(18).map(x=>cache.add(x)));await self.skipWaiting();})());});
self.addEventListener("activate",event=>{event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim();})());});
self.addEventListener("fetch",event=>{const req=event.request,u=new URL(req.url);if(req.method!=="GET"||u.origin!==base.origin)return;const kitchenPage=u.pathname===new URL("recipes.html",base).pathname;const isAsset=shell.includes(u.href)||priorAssets.has(u.href)||u.pathname.startsWith(new URL("images/recipes/",base).pathname);if(!kitchenPage&&!isAsset)return;event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(req);if(response.ok){try{await cache.put(req,response.clone());if(kitchenPage&&u.href!==shell[0])await cache.put(shell[0],response.clone());}catch{}}return response;}catch{const hit=await cache.match(req)||(priorAssets.has(u.href)?await cache.match(priorAssets.get(u.href)):null)||(kitchenPage?await cache.match(shell[0]):null);return hit||new Response("Offline asset unavailable",{status:503,headers:{"Content-Type":"text/plain"}});}})());});
