/* Карта жизни — офлайн-кэш. Новая версия ждёт, пока пользователь нажмёт «Обновить». */
const VERSION='karta-v2.2.2';
const FILES=['./','index.html','app.css','core.js','views.js','views2.js','voice.js','boot.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)))});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();caches.open(VERSION).then(c=>c.put(e.request,cp))}return res}).catch(()=>caches.match('index.html'))))});
