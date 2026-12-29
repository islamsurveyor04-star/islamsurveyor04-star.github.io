/* يخدم الصوت المستورد من كاش الحزم (oa-v1) الأول، وبعدها النت */
self.addEventListener('fetch',function(e){
  try{
    var u=new URL(e.request.url);
    if(u.origin!==location.origin)return;
    if(u.pathname.indexOf('/audio/')<0)return;
    if(e.request.method!=='GET')return;
    e.respondWith(caches.open('oa-v1').then(function(c){return c.match(e.request,{ignoreSearch:true})}).then(function(r){return r||fetch(e.request)}));
  }catch(x){}
});
self.addEventListener('install',e=>e.waitUntil(caches.open('c3d-v2').then(c=>c.addAll(['app.js','config.js','index.html','lessons.js','style.css'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!=='c3d-v2'&&k!=='oa-v1'}).map(function(k){return caches.delete(k)}))}).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>e.respondWith(fetch(e.request).then(function(r){if(r&&r.ok){var cp=r.clone();caches.open('c3d-v2').then(function(c){c.put(e.request,cp)})}return r}).catch(function(){return caches.match(e.request)})));
