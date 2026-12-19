const C="gk-shell-v1",F="gk-fonts-v1";
self.addEventListener("install",e=>{
  self.skipWaiting();
  e.waitUntil(caches.open(C).then(c=>Promise.all(["./","index.html","manifest.json","icon-192.png","icon-512.png"].map(u=>c.add(new Request(u,{cache:"reload"})).catch(()=>{})))));
});
self.addEventListener("activate",e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==C&&k!==F)await caches.delete(k);
  await clients.claim();
})()));
self.addEventListener("fetch",e=>{
  const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    e.respondWith((async()=>{
      const nav=r.mode==="navigate";
      try{
        const n=await fetch(nav?u.origin+u.pathname+u.search:r,nav?{cache:"no-cache"}:undefined);
        if(n.ok){const c=await caches.open(C);c.put(nav?"index.html":r,n.clone())}
        return n;
      }catch(_){
        const c=await caches.open(C);
        return (nav?await c.match("index.html"):await c.match(r,{ignoreSearch:true}))||Response.error();
      }
    })());
  }else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith((async()=>{
      const c=await caches.open(F),m=await c.match(r);
      const net=fetch(r).then(n=>{if(n.ok||n.type==="opaque")c.put(r,n.clone());return n}).catch(()=>m);
      return m||net;
    })());
  }
});
