var C='pipes-v1';
self.addEventListener('install',function(e){self.skipWaiting();e.waitUntil(caches.open(C).then(function(c){return c.addAll(['./','./index.html'])}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(C).then(function(c){
    return c.match(e.request).then(function(hit){
      var net=fetch(e.request).then(function(res){ if(res&&res.status===200)c.put(e.request,res.clone()); return res; }).catch(function(){return hit||c.match('./index.html')});
      return hit||net;
    });
  }));
});
