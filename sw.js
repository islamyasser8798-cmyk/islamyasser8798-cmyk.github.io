const CACHE='iy-site-v11';
const SHELL=['./','index.html','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png','logo.jpg','app/','app/index.html'];
// The /sascoffe/ subpath is a separate site (own manifest, icons and service worker at /sascoffe/sw.js).
// Never intercept, serve or cache its traffic from this worker.
function isSascoffe(pathname){ return pathname==='/sascoffe' || pathname.startsWith('/sascoffe/'); }
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==self.location.origin)return;
  if(isSascoffe(url.pathname))return; // hands off: browser does a plain network fetch
  if(/\.(mp4|webm|mov|m4v)$/i.test(url.pathname))return; // never intercept video: keeps range/seek working
  if(e.request.mode==='navigate'){
    e.respondWith(
      fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r;})
        .catch(()=>caches.match(e.request).then(m=>m||caches.match('./')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
      if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}
      return r;
    }))
  );
});
