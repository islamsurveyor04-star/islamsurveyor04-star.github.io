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
const VER='20261208-1336';
const SHELL='ts11-shell-'+VER, AUD='ts11-audio-'+VER;
const SHELL_FILES=["./","index.html","app.js","lessons.js","style.css","config.js","manifest.json"];
const AUD_FILES=["audio/T1-01.mp3","audio/T1-02.mp3","audio/T1-03.mp3","audio/T1-04.mp3","audio/T1-05.mp3","audio/T1-06.mp3","audio/T1-07.mp3","audio/T1-08.mp3","audio/T1-09.mp3","audio/T1-10.mp3","audio/T1-11.mp3","audio/T2-01.mp3","audio/T2-02.mp3","audio/T2-03.mp3","audio/T2-04.mp3","audio/T2-05.mp3","audio/T2-06.mp3","audio/T2-07.mp3","audio/T2-08.mp3","audio/T2-09.mp3","audio/T2-10.mp3","audio/T2-11.mp3","audio/T3-01.mp3","audio/T3-02.mp3","audio/T3-03.mp3","audio/T3-04.mp3","audio/T3-05.mp3","audio/T3-06.mp3","audio/T3-07.mp3","audio/T3-08.mp3","audio/T3-09.mp3","audio/T3-10.mp3","audio/T3-11.mp3","audio/T3-12.mp3","audio/T3-13.mp3","audio/T4-01.mp3","audio/T4-02.mp3","audio/T4-03.mp3","audio/T4-04.mp3","audio/T4-05.mp3","audio/T4-06.mp3","audio/T4-07.mp3","audio/T4-08.mp3","audio/T4-09.mp3","audio/T4-10.mp3","audio/T4-11.mp3","audio/T4-12.mp3","audio/T4-13.mp3","audio/T5-01.mp3","audio/T5-02.mp3","audio/T5-03.mp3","audio/T5-04.mp3","audio/T5-05.mp3","audio/T5-06.mp3","audio/T5-07.mp3","audio/T5-08.mp3","audio/T5-09.mp3","audio/T5-10.mp3","audio/T5-11.mp3","audio/T5-12.mp3","audio/T5-13.mp3","audio/T5-14.mp3","audio/T6-01.mp3","audio/T6-02.mp3","audio/T6-03.mp3","audio/T6-04.mp3","audio/T6-05.mp3","audio/T6-06.mp3","audio/T6-07.mp3","audio/T6-08.mp3","audio/T6-09.mp3","audio/T6-10.mp3","audio/T6-11.mp3","audio/T6-12.mp3","audio/T7-01.mp3","audio/T7-02.mp3","audio/T7-03.mp3","audio/T7-04.mp3","audio/T7-05.mp3","audio/T7-06.mp3","audio/T7-07.mp3","audio/T7-08.mp3","audio/T7-09.mp3","audio/T8-01.mp3","audio/T8-02.mp3","audio/T8-03.mp3","audio/T8-04.mp3","audio/T8-05.mp3","audio/T8-06.mp3","audio/T8-07.mp3","audio/T8-08.mp3","audio/T8-09.mp3","audio/T8-10.mp3","audio/T8-11.mp3","audio/T9-01.mp3","audio/T9-02.mp3","audio/T9-03.mp3","audio/T9-04.mp3","audio/T9-05.mp3","audio/T9-06.mp3","audio/T9-07.mp3","audio/T9-08.mp3","audio/T9-09.mp3","audio/T9-10.mp3","audio/T9-11.mp3"];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(SHELL).then(c=>c.addAll(SHELL_FILES)).then(()=>self.skipWaiting()).catch(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL&&k!==AUD).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin)return;
  if(AUD_FILES.indexOf(u.pathname.replace(/^.*\//,'audio/'))>=0||/\/audio\//.test(u.pathname)){
    e.respondWith(caches.open(AUD).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{c.put(r,res.clone());return res}).catch(()=>hit))));
    return;
  }
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{const c=res.clone();caches.open(SHELL).then(x=>x.put(r,c));return res}).catch(()=>caches.match('index.html'))));
});
self.addEventListener('message',e=>{
  if(e.data&&e.data.type==='precache'&&AUD_FILES.length){
    caches.open(AUD).then(c=>Promise.all(AUD_FILES.map(f=>c.match(f).then(h=>h||fetch(f).then(r=>c.put(f,r)).catch(()=>0)))));
  }
});
