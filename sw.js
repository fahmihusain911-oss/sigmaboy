const C="sigmaboy-v1";
const A=["./","index.html","manifest.webmanifest","icon.svg","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=="sb-tok").map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return;
  if(/\/_drive\/[\w-]+$/.test(u.pathname)){
    e.respondWith((async()=>{
      const t=await(await caches.open("sb-tok")).match("tok");
      if(!t)return new Response("no token",{status:401});
      const h=new Headers({Authorization:"Bearer "+await t.text()});
      const rg=e.request.headers.get("range");if(rg)h.set("Range",rg);
      return fetch("https://www.googleapis.com/drive/v3/files/"+u.pathname.split("/").pop()+"?alt=media&supportsAllDrives=true",{headers:h});
    })());
    return;
  }
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match("index.html"))));
});
