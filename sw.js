// AMG registro: permite abrir la pagina sin senal y despierta la cola de marcajes guardados sin conexion.
// Primero intenta la red; si no hay senal, usa la ultima copia guardada. No toca las llamadas al sistema (Google).
var CACHE = 'amg-registro-v1';
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(['./', './index.html']).catch(function(){}); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k.indexOf('amg-registro-') === 0 && k !== CACHE; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(fetch(r).then(function(res){
    if (res && res.ok && res.type === 'basic') { var copia = res.clone(); caches.open(CACHE).then(function(c){ c.put(r, copia); }); }
    return res;
  }).catch(function(){
    return caches.match(r, { ignoreSearch: true }).then(function(m){
      return m || (r.mode === 'navigate' ? caches.match('./index.html').then(function(x){ return x || caches.match('./'); }) : Response.error());
    });
  }));
});
self.addEventListener('sync', function(e){
  if (e.tag !== 'amg-sync') return;
  e.waitUntil(self.clients.matchAll({ includeUncontrolled: true }).then(function(cs){ cs.forEach(function(c){ c.postMessage({ type: 'FLUSH_QUEUE' }); }); }));
});
