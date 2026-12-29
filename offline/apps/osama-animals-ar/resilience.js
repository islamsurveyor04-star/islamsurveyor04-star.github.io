(function(){
var host=location.hostname,m=/^(.*)\.(pages\.dev|surge\.sh)$/.exec(host);
function altBase(){return m?location.protocol+'//'+m[1]+'.'+(m[2]==='pages.dev'?'surge.sh':'pages.dev')+'/':null}
function fresh(){var p=[];try{if(navigator.serviceWorker)p.push(navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.unregister()}))}))}catch(e){}
try{if(window.caches)p.push(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}))}catch(e){}
Promise.all(p).catch(function(){}).then(function(){location.replace(location.pathname.replace(/[^\/]*$/,'')+'?fresh='+Date.now())})}
window.__fresh=fresh;
function ui(){
 if(document.getElementById('rz-btn'))return;
 var b=document.createElement('button');b.id='rz-btn';b.textContent='⟳';b.setAttribute('aria-label','تحديث كامل');
 b.style.cssText='position:fixed;left:8px;bottom:8px;z-index:99998;width:44px;height:44px;border-radius:50%;border:0;background:#0006;color:#fff;font-size:24px;opacity:.55';
 b.onclick=function(){if(confirm('تحديث كامل للبرنامج؟ (مش هيمسح التقدم)'))fresh()};document.body.appendChild(b)}
function overlay(){
 if(document.getElementById('rz-ov'))return;var o=document.createElement('div');o.id='rz-ov';
 o.style.cssText='position:fixed;inset:0;z-index:99999;background:#fff7e0;color:#222;direction:rtl;text-align:center;padding:30px;font-family:sans-serif;display:flex;flex-direction:column;gap:16px;align-items:center;justify-content:center';
 var a=altBase();
 o.innerHTML='<h2 style="margin:0">الصفحة مش اتحملت كويس</h2><p style="margin:0">جرّب تحديث كامل، أو افتح النسخة التانية.</p>'+
 '<button id="rz-f" style="padding:16px 28px;font-size:20px;border:0;border-radius:16px;background:#2e9e5b;color:#fff">تحديث كامل</button>'+
 (a?'<a href="'+a+'" style="font-size:20px">النسخة التانية</a>':'');
 document.body.appendChild(o);document.getElementById('rz-f').onclick=fresh}
function blank(){var b=document.body;if(!b)return true;var t=(b.innerText||'').replace(/\s+/g,'');return t.length<8&&!b.querySelector('canvas,video,svg')}
window.addEventListener('load',function(){ui();setTimeout(function(){if(blank())overlay()},7000)});
window.addEventListener('error',function(e){var t=e.target;if(t&&t.tagName==='IMG'&&!t.__rz&&m){t.__rz=1;try{var u=new URL(t.currentSrc||t.src,location.href);t.src=altBase().replace(/\/$/,'')+u.pathname+u.search}catch(x){}}},true);
})();
