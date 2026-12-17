/* Service Worker: macht die App offline nutzbar. Bei jeder neuen Version VERSION erhöhen. */
var VERSION='trainingslog-v5';
var FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==VERSION}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  var r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  /* Netz zuerst (damit Updates ankommen), sonst aus dem Cache */
  e.respondWith(fetch(r,{cache:'no-cache'}).then(function(res){
    var copy=res.clone();caches.open(VERSION).then(function(c){c.put(r,copy)});return res;
  }).catch(function(){return caches.match(r).then(function(m){return m||caches.match('./index.html')})}));
});
