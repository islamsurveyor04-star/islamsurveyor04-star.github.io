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
const V='pwa-1';
const SHELL=["./","manifest.json","icon-192.png","icon-512.png","apple-touch-icon.png","app.js","index.html","style.css"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).catch(()=>{}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 e.respondWith((async()=>{
  if(r.mode==='navigate'){try{const f=await fetch(r);if(f.ok){const c=await caches.open(V);c.put(r,f.clone());return f}}catch(err){}
   return (await caches.match(r,{ignoreSearch:true}))||(await caches.match('./'))||(await caches.match('index.html'))||Response.error()}
  const hit=await caches.match(r,{ignoreSearch:true});
  if(hit){const rg=r.headers.get('range');
   if(rg){const b=await hit.clone().blob();const mm=/bytes=(\d*)-(\d*)/.exec(rg);let a=mm&&mm[1]?+mm[1]:0,z=mm&&mm[2]?+mm[2]:b.size-1;if(z>=b.size)z=b.size-1;
    return new Response(b.slice(a,z+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'application/octet-stream','Content-Range':'bytes '+a+'-'+z+'/'+b.size,'Content-Length':String(z-a+1),'Accept-Ranges':'bytes'}})}
   return hit}
  try{const res=await fetch(r);if(res.ok&&res.status===200){const c=await caches.open(V);c.put(r,res.clone())}return res}catch(err){return hit||Response.error()}
 })())});
