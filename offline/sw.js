var SHELL='oa-shell-v174';
var AUDIO='oa-v1';
var CORE=['./','index.html','style.css','app.js','pack.js','player.js','manifest.webmanifest','icon-192.png','icon-512.png','data/manifest.json','data/files.json','data/sections.json','precache.json','apps/basair/index.html','apps/basair/data.js'];
var map=null;
function abs(u){return new URL(u,self.registration.scope);}
function full(u){return abs(u).pathname;}
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(SHELL).then(function(c){return Promise.all(CORE.map(function(u){return c.add(u).catch(function(){});}));}).then(function(){return self.skipWaiting();}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(k){
    return Promise.all(k.filter(function(x){return x!==SHELL&&x!==AUDIO;}).map(function(x){return caches.delete(x);}));
  }).then(function(){return self.clients.claim();}));
});
function assetMap(){
  if(map)return Promise.resolve(map);
  return fetch('data/manifest.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(m){
    map={};
    m.apps.forEach(function(a){a.assets.forEach(function(x){map[full('apps/'+a.slug+'/'+x.p)]=abs(x.u).href;});});
    return map;
  }).catch(function(){map={};return map;});
}
function grab(u){
  return fetch(u).then(function(r){if(r&&r.ok)return r;throw new Error('HTTP '+r.status);})
    .catch(function(){return fetch(u,{mode:'no-cors'});});
}
function withRange(hit,req,u){
  var rg=req.headers.get('range');
  if(!rg||u.pathname.indexOf('/audio/')<0)return Promise.resolve(hit);
  return hit.clone().blob().then(function(b){
    var mm=/bytes=(\d*)-(\d*)/.exec(rg);var a=mm&&mm[1]?+mm[1]:0,z=mm&&mm[2]?+mm[2]:b.size-1;
    if(z>=b.size)z=b.size-1;
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+a+'-'+z+'/'+b.size,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}});
  });
}
function revalidate(req,key){
  return fetch(req,{cache:'no-store'}).then(function(r){
    if(r&&r.ok){var cp=r.clone();caches.open(SHELL).then(function(c){c.put(new Request(key),cp);});}
    return r;
  }).catch(function(){return null;});
}
function serve(req){
  var u=new URL(req.url);
  var key=u.pathname;
  if(key.charAt(key.length-1)==='/')key+='index.html';
  return caches.open(SHELL).then(function(sh){
    return sh.match(key,{ignoreSearch:true}).then(function(hit){
      if(hit){
        // stale-while-revalidate: answer from cache now, refresh in the background
        if(key.indexOf('/audio/')<0)revalidate(req,key);
        return hit;
      }
      return caches.open(AUDIO).then(function(au){
        return au.match(key,{ignoreSearch:true}).then(function(hit2){
          if(hit2){
            if(key.indexOf('/audio/')<0)revalidate(req,key);
            return withRange(hit2,req,u);
          }
          if(key.indexOf('/apps/')>=0){
            return assetMap().then(function(mp){
              var orig=mp[key];
              if(!orig){
                return fetch(req).then(function(r){
                  if(r&&r.ok&&!req.headers.get('range')){au.put(new Request(key),r.clone()).catch(function(){});}
                  return r;
                }).catch(function(){return new Response('',{status:504});});
              }
              return caches.has('oa-store').then(function(store){
                if(!store&&key.indexOf('/audio/')>=0){
                  return fetch(new Request(orig,{headers:req.headers})).then(function(r){
                    if(r&&r.ok&&!req.headers.get('range')){
                      var cp=r.clone();
                      au.put(new Request(key),cp).catch(function(){});
                    }
                    return r;
                  }).catch(function(){return new Response('',{status:504});});
                }
                return grab(orig).then(function(r){
                  if(r&&(r.ok||r.type==='opaque'))au.put(new Request(key),r.clone());
                  return r;
                }).catch(function(){return fetch(req).catch(function(){return new Response('',{status:504});});});
              });
            });
          }
          return fetch(req).then(function(r){
            if(r&&r.ok){
              if(key.indexOf('/audio/')<0){sh.put(new Request(key),r.clone());}
              else if(!req.headers.get('range')){au.put(new Request(key),r.clone()).catch(function(){});}
            }
            return r;
          }).catch(function(){return new Response('',{status:504});});
        });
      });
    });
  });
}
function netFirst(req){
  var key=new URL(req.url).pathname;
  return fetch(req,{cache:'no-store'}).then(function(r){
    if(r&&r.ok)caches.open(SHELL).then(function(c){c.put(new Request(key),r.clone());});
    return r;
  }).catch(function(){
    return caches.open(SHELL).then(function(c){return c.match(key,{ignoreSearch:true});}).then(function(h){return h||new Response('{}',{headers:{'content-type':'application/json'}});});
  });
}
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var u=new URL(req.url);
  if(u.origin!==location.origin)return;
  if(u.pathname.indexOf('/packs/')>=0)return;
  if(req.mode==='navigate'){
    e.respondWith(serve(req).then(function(r){
      if(r&&r.status!==504)return r;
      return caches.open(SHELL).then(function(c){return c.match('/offline/index.html',{ignoreSearch:true});}).then(function(h){
        return h||new Response('<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>المكتبة</title><body style="font:18px system-ui;padding:24px;text-align:center">الصفحة دي مش متخزنة على الجهاز لسه. افتح المكتبة وثبّت البرنامج الأول.</body></html>',{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}});
      });
    }));
    return;
  }
  if(u.pathname.slice(-19)==='data/manifest.json'){e.respondWith(netFirst(req));return;}
  if(u.pathname.slice(-15)==='data/files.json'){e.respondWith(netFirst(req));return;}
  e.respondWith(serve(req));
});
