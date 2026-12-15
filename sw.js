const V='ak-v4';
const BASE=['/','/index.html','/offline.html','/img/logo.png','/img/hero_m.jpg?v=6','/img/app/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(BASE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url); if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){
    e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put('/index.html',c));return res})
      .catch(()=>caches.match('/index.html').then(m=>m||caches.match('/offline.html'))));
    return;
  }
  if(/\.(jpg|jpeg|png|webp|svg|mp4)$/i.test(u.pathname)&&!r.headers.get('range')){
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok&&res.status===200&&!/\.mp4$/i.test(u.pathname)){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
  }
});
