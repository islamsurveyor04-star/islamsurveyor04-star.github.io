/* robust service worker: never blank, network-first for pages, alt-host fallback, safe caching */
const V='osama-r2-animals-1796322642';
const ASSETS=[];
const SHELL=['./','index.html','manifest.webmanifest'];
function alt(u){const m=/^(.*)\.(pages\.dev|surge\.sh)$/.exec(u.hostname);if(!m)return null;const o=m[2]==='pages.dev'?'surge.sh':'pages.dev';return u.protocol+'//'+m[1]+'.'+o+u.pathname+u.search}
function tf(req,ms,opt){const ac=new AbortController();const t=setTimeout(()=>ac.abort(),ms);return fetch(req,Object.assign({signal:ac.signal},opt||{})).finally(()=>clearTimeout(t))}
const OFFLINE='<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><body dir=rtl style="font-family:sans-serif;text-align:center;padding:30px;background:#fff7e0"><h2>مفيش اتصال دلوقتي</h2><p>الصفحة مش اتحملت. جرّب تاني أو افتح النسخة التانية.</p><p><a href="./fresh.html" style="display:inline-block;padding:16px 28px;background:#2e9e5b;color:#fff;border-radius:16px;font-size:20px;text-decoration:none">تحديث كامل</a></p><p><a id=o href="#" style="font-size:18px">النسخة التانية</a></p><script>var h=location.hostname,m=/^(.*)\\.(pages\\.dev|surge\\.sh)$/.exec(h);if(m)document.getElementById("o").href=location.protocol+"//"+m[1]+"."+(m[2]=="pages.dev"?"surge.sh":"pages.dev")+"/";<\/script>';
async function ok(c,req,r){try{if(r&&r.status===200&&r.type!=='opaque')await c.put(req,r.clone())}catch(e){}return r}
function ranged(hit,rg){return hit.blob().then(b=>{const m=/bytes=(\d*)-(\d*)/.exec(rg);let s=+m[1]||0,e=m[2]?+m[2]:b.size-1;e=Math.min(e,b.size-1);return new Response(b.slice(s,e+1),{status:206,headers:{'Content-Type':hit.headers.get('Content-Type')||'audio/mpeg','Content-Range':'bytes '+s+'-'+e+'/'+b.size,'Content-Length':e-s+1,'Accept-Ranges':'bytes'}})})}
self.addEventListener('install',e=>{e.waitUntil((async()=>{const c=await caches.open(V);await Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})));self.skipWaiting()})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim();
 (async()=>{const c=await caches.open(V);for(let i=0;i<ASSETS.length;i+=4){await Promise.all(ASSETS.slice(i,i+4).map(u=>c.match(u).then(r=>r||c.add(u)).catch(()=>{})))}})()})())});
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(V);
  if(r.mode==='navigate'){try{const n=await tf(r,6000);if(n.ok){c.put(u.pathname.endsWith('/')?'./':r,n.clone()).catch(()=>{});}return n}catch(x){}
   const h=(await c.match(r,{ignoreSearch:true}))||(await c.match('./'))||(await c.match('index.html'));if(h)return h;
   return new Response(OFFLINE,{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}})}
  const live=/\.(json|js|css|webmanifest)$/.test(u.pathname)&&!/\/(a|v|m)\//.test(u.pathname);
  const hit=await c.match(r,{ignoreSearch:true});
  if(hit&&!live){const rg=r.headers.get('range');return rg?ranged(hit,rg):hit}
  try{const n=await tf(r,live?5000:12000);if(n.ok&&n.status===200)return ok(c,r,n);if(hit)return hit;if(n.status!==404)return n}catch(x){if(hit)return hit}
  const a=alt(u);if(a){try{const n=await tf(a,12000,{mode:'cors'});if(n.ok)return n}catch(x){}try{const n=await tf(a,12000,{mode:'no-cors'});return n}catch(x){}}
  return new Response('',{status:504})})())});
