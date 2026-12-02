const V='v6',SHELL=['./','./index.html','./manifest.json','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open('shell-'+V).then(c=>c.addAll(SHELL)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>!n.endsWith(V)).map(n=>caches.delete(n)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.origin===location.origin){
    // Réseau d'abord : les mises à jour arrivent seules, cache en secours hors ligne
    e.respondWith(fetch(r,{cache:'no-cache'}).then(x=>{const y=x.clone();caches.open('shell-'+V).then(c=>c.put(r,y));return x})
      .catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('./index.html'))));
  }else if(/^(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname)){
    // Leaflet et polices uniquement. Les tuiles de carte ne sont plus interceptées (une tuile en erreur ne peut plus rester en cache).
    e.respondWith(caches.open('rt-'+V).then(async c=>{
      const m=await c.match(r);
      const n=fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}).catch(()=>m);
      return m||n;
    }));
  }
});
