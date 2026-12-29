/* خلي الصفحة فاتحة دايماً حتى لو المتصفح على الوضع الغامق */
(function(){try{
 if(window.__oaForceLight)return;window.__oaForceLight=1;
 var d=document;
 function go(){
   try{
   var h=d.documentElement;
   if(h&&h.style)h.style.colorScheme='only light';
   if(!d.querySelector('meta[name="color-scheme"]')){
     var m=d.createElement('meta');m.name='color-scheme';m.content='only light';
     (d.head||h).insertBefore(m,(d.head||h).firstChild);
   }
   if(!d.getElementById('oaForceLightCss')){
     var st=d.createElement('style');st.id='oaForceLightCss';
     st.textContent=':root{color-scheme:only light!important}html{background:#f2f6fa}';
     (d.head||h).appendChild(st);
   }
   }catch(e){}
 }
 if(d.head)go();else d.addEventListener('DOMContentLoaded',go);
}catch(e){}})();
/* library gate: back/links to the library exist only when opened from inside the library (?lib=1 mark) */
(function(){
 if(window.__oaGate)return;window.__oaGate=1;
 var p=location.pathname,isRoot=(p==='/'||p==='/index.html');
 var from=false;
 try{if(/[?&]lib=1(&|$)/.test(location.search))sessionStorage.setItem('oaLib','1');from=sessionStorage.getItem('oaLib')==='1'}catch(e){}
 if(isRoot){from=true;try{sessionStorage.setItem('oaLib','1')}catch(e){}}
 window.__oaFromLib=from;
 function sameOrigin(u){return u.origin===location.origin}
 if(from){
  function tag(e){
   try{var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;var u=new URL(a.href,location.href);
    if(!/^https?:$/.test(u.protocol)||!sameOrigin(u)||u.searchParams.get('lib')==='1')return;
    if(u.pathname===location.pathname&&u.search===location.search&&u.hash)return;
    u.searchParams.set('lib','1');a.href=u.href;}catch(x){}
  }
  ['pointerdown','touchstart','mousedown','click','auxclick','contextmenu','keydown'].forEach(function(n){document.addEventListener(n,tag,true)});
  return;
 }
 if(isRoot)return;
 function isLib(u){return sameOrigin(u)&&(u.pathname==='/'||u.pathname==='/index.html'||/^\/(map|lessons|survey)(\/|$)/.test(u.pathname)||u.pathname==='/offline/'||u.pathname==='/offline/index.html')}
 function strip(){
  try{
   ['libBack','oaExit','oaBackLib','libBackSpace'].forEach(function(i){var e=document.getElementById(i);if(e&&e.parentNode)e.parentNode.removeChild(e)});
   var as=document.querySelectorAll('a[href],area[href]');
   for(var i=0;i<as.length;i++){var a=as[i],h=a.getAttribute('href')||'',hid=a.getAttribute('data-oahid')==='1';
    if(hid&&h==='#')continue;
    var lib=false;try{lib=isLib(new URL(a.href,location.href))}catch(e){}
    if(lib){a.setAttribute('data-oahid','1');a.setAttribute('href','#');a.style.display='none';a.setAttribute('aria-hidden','true');a.tabIndex=-1;a.addEventListener('click',function(ev){ev.preventDefault()},true)}
    else if(hid){a.removeAttribute('data-oahid');a.style.display='';a.removeAttribute('aria-hidden');a.tabIndex=0}
   }
  }catch(e){}
 }
 function start(){strip();try{new MutationObserver(strip).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['href']})}catch(e){}}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
 setInterval(strip,1500);
})();

/* shared install-as-app button: /install.js */
(function(){
 if(window.__oaInstall)return;window.__oaInstall=1;
 try{
  var standalone=function(){return (window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||(window.matchMedia&&matchMedia('(display-mode: window-controls-overlay)').matches)||navigator.standalone===true};
  if(standalone())return;
  var ua=navigator.userAgent||'';
  var ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  var dp=null,btn=null,sheet=null;
  try{if(sessionStorage.getItem('oa_inst_hide')==='1'&&!ios){}}catch(e){}
  function ensureManifest(){
   if(window.__oaFromLib&&!document.querySelector('link[rel="manifest"]')){var l=document.createElement('link');l.rel='manifest';l.href='/manifest.webmanifest';document.head.appendChild(l);}
  }
  function ensureSW(){
   try{
    if(!window.__oaFromLib)return;
    if(!('serviceWorker' in navigator))return;
    if(location.pathname.indexOf('/offline/')===0)return;
    if(navigator.serviceWorker.controller)return;
    (function(){
      var V='230';
      function clean(){try{if(window.caches)caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return caches.delete(k)}))}).catch(function(){})}catch(e){}}
      function reg(){try{navigator.serviceWorker.register('/sw.js?v='+V,{updateViaCache:'none'}).catch(function(){})}catch(e){}}
      navigator.serviceWorker.getRegistrations().then(function(rs){
        var old=rs.filter(function(r){var w=r.active||r.waiting||r.installing;return w&&String(w.scriptURL).indexOf('v='+V)<0;});
        if(!old.length){reg();return;}
        Promise.all(old.map(function(r){return r.unregister()})).then(function(){
          clean();
          var g='sw_fix_'+V;var done=false;
          try{done=sessionStorage.getItem(g)==='1'}catch(e){}
          if(done){reg();return;}
          try{sessionStorage.setItem(g,'1')}catch(e){}
          setTimeout(function(){location.replace(location.pathname+'?fix='+Date.now());},250);
        }).catch(function(){reg();});
      }).catch(function(){reg();});
    })();
   }catch(e){}
  }
  function css(el,s){el.style.cssText=s}
  function remove(){if(btn&&btn.parentNode)btn.parentNode.removeChild(btn);btn=null;if(sheet&&sheet.parentNode)sheet.parentNode.removeChild(sheet);sheet=null}
  function showSheet(){
   if(sheet)return;
   sheet=document.createElement('div');
   css(sheet,'position:fixed;left:0;right:0;top:0;bottom:0;z-index:2147483647;background:rgba(0,0,0,.65);display:flex;align-items:center;justify-content:center;direction:rtl;font-family:Tahoma,Arial,sans-serif');
   var b=document.createElement('div');
   css(b,'background:#fff;color:#111;border-radius:16px;padding:18px 16px;max-width:340px;margin:16px;font-size:17px;line-height:1.8;box-shadow:0 8px 30px rgba(0,0,0,.4)');
   b.innerHTML='<b style="font-size:19px">تثبيت المكتبة على الأيفون</b><ol style="margin:10px 22px 14px;padding:0"><li>افتح الصفحة في <b>Safari</b>.</li><li>دوس زرار المشاركة <b>⬆︎</b> (تحت في النص).</li><li>اختار <b>«إضافة إلى الشاشة الرئيسية»</b>.</li><li>دوس <b>إضافة</b>.</li></ol>';
   var c=document.createElement('button');c.type='button';c.textContent='تمام';
   css(c,'width:100%;min-height:48px;border:0;border-radius:12px;background:#0f766e;color:#fff;font:800 18px Tahoma,Arial,sans-serif');
   c.onclick=function(){if(sheet&&sheet.parentNode)sheet.parentNode.removeChild(sheet);sheet=null};
   sheet.onclick=function(e){if(e.target===sheet)c.onclick()};
   b.appendChild(c);sheet.appendChild(b);document.body.appendChild(sheet);
  }
  function show(){
   if(btn||standalone())return;
   if(document.getElementById('installBtn')||document.querySelector('.libinst'))return;
   try{var _ex=document.querySelectorAll('button,a');for(var _i=0;_i<_ex.length;_i++){var _t=(_ex[_i].textContent||'').replace(/\s+/g,' ').trim();if(/ثبّت التطبيق|تثبيت التطبيق/.test(_t))return}}catch(e){}
   if(!document.querySelector('link[rel="manifest"]')){try{ensureManifest()}catch(e){}}
   if(!document.body){document.addEventListener('DOMContentLoaded',show);return}
   btn=document.createElement('button');btn.type='button';btn.id='oaInstallBtn';
   btn.textContent='⬇ ثبّت التطبيق';btn.setAttribute('aria-label','ثبّت التطبيق');
   css(btn,'display:inline-flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;margin-inline-start:auto;border:2px solid #0f766e;border-radius:14px;background:#dff2ec;color:#0b3d33;font:800 13px system-ui,Tahoma,Arial,sans-serif;white-space:nowrap;flex:0 1 auto;min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;box-sizing:border-box;direction:rtl;cursor:pointer');
   btn.onclick=function(){
    if(dp){var p=dp;dp=null;p.prompt();if(p.userChoice)p.userChoice.then(function(){remove()}).catch(function(){});}
    else if(ios)showSheet();
   };
   var host=document.querySelector('.top-actions')||document.querySelector('.top-row')||document.querySelector('.topbar')||document.querySelector('.toolbar')||document.querySelector('header.top')||document.querySelector('header');
   if(host){host.appendChild(btn);try{var _hcs=getComputedStyle(host);if(_hcs.display.indexOf('flex')>=0){host.style.flexWrap='wrap';host.style.maxWidth='100%'}}catch(e){}return}
   var bar=document.createElement('div');
   css(bar,'display:flex;flex-wrap:wrap;justify-content:flex-start;gap:6px;padding:8px 10px;background:#eef4f9;border-bottom:1px solid rgba(20,30,50,.14);max-width:100%;box-sizing:border-box');
   bar.appendChild(btn);
   if(document.body.firstChild)document.body.insertBefore(bar,document.body.firstChild);else document.body.appendChild(bar);
  }
  function place(){
   if(!btn)return;
   if(document.getElementById('oaExit')){btn.style.bottom='auto';btn.style.top='4px';btn.style.left='50%';btn.style.transform='translateX(-50%)';btn.style.minHeight='36px';btn.style.padding='0 10px';btn.style.fontSize='13px'}
  }
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();dp=e;ensureManifest();show()});
  window.addEventListener('appinstalled',function(){dp=null;remove()});
  if(ios){ if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',show);else show(); }
  ensureManifest();ensureSW();
 }catch(e){}
})();

/* shared back-to-library button for pages that have none */
(function(){
 try{
  if(!/islam-library-ar\.surge\.sh$/.test(location.hostname))return;
  var p=location.pathname;if(!window.__oaFromLib||p==='/'||p==='/index.html'||p.indexOf('/orders-')===0)return;
  function has(){
   if(document.getElementById('oaExit')||document.getElementById('libBack')||document.getElementById('libBackSpace')||document.getElementById('oaBackLib'))return true;
   var as=document.querySelectorAll('a[href]');
   for(var i=0;i<as.length;i++){var h=as[i].getAttribute('href')||'';if(h==='/'||h==='/index.html'||/^(\.\.\/)+(index\.html)?$/.test(h)||/^(\.\.\/)+index\.html$/.test(h)||h==='../')return true}
   return false;
  }
  function add(){/* زرار المكتبة اتشال بطلب إسلام — المكتبة هي اللي فيها اللينكات */}
  if(document.readyState==='complete')setTimeout(add,1200);else window.addEventListener('load',function(){setTimeout(add,1200)});
 }catch(e){}
})();
/* زرار حزمة الأوفلاين + استيراد جوه صفحة البرنامج (من جوه المكتبة بس) */
(function(){
 try{
  var m=location.pathname.match(/^\/offline\/apps\/([^\/]+)\//);
  var from=false;try{from=sessionStorage.getItem('oaLib')==='1'||/[?&]lib=1(&|$)/.test(location.search)}catch(e){}
  if(!m||!from||!window.fetch||!window.caches)return;
  var slug=m[1],BS='font:800 15px system-ui,sans-serif;background:#0f3d3a;color:#fff;border:2px solid #fff;border-radius:14px;padding:12px 14px;min-height:48px;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)';
  function lp(){return window.OAPack?Promise.resolve():new Promise(function(res,rej){var s=document.createElement('script');s.src='/offline/pack.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
  function go(){
   fetch('/offline/data/manifest.json').then(function(r){return r.json()}).then(function(mf){
    var a=mf.apps.filter(function(x){return x.slug===slug})[0];
    if(!a||(a.bytes<1000000&&!a.audioCount))return;
    var box=document.createElement('div');box.id='oaPackBox';box.style.cssText='position:fixed;left:10px;bottom:10px;z-index:2147483000;display:flex;flex-direction:column;gap:8px;align-items:stretch;max-width:60vw';
    var b=document.createElement('button');b.id='oaPackBtn';b.type='button';b.textContent='⬇ حزمة أوفلاين';b.style.cssText=BS;
    var ib=document.createElement('button');ib.id='oaImpBtn';ib.type='button';ib.textContent='⬆ استيراد حزمة';ib.style.cssText=BS;
    var fi=document.createElement('input');fi.type='file';fi.multiple=true;fi.accept='.zip,.json,audio/*,application/zip,application/json';fi.hidden=true;
    var msg=document.createElement('div');msg.id='oaImpMsg';msg.style.cssText='display:none;background:#fff;color:#0f201d;border:2px solid #0f3d3a;border-radius:12px;padding:10px;font:700 14px/1.5 system-ui,sans-serif';
    b.onclick=function(){
     var old=b.textContent;b.disabled=true;b.textContent='⏳ …';
     lp().then(function(){return window.OAPack.exportApp(a,'/offline/','oa-v1',function(i,n){b.textContent='⏳ '+Math.floor(i*100/n)+'٪'})}).then(function(r){
      var u=URL.createObjectURL(r.blob),l=document.createElement('a');l.href=u;l.download='library-'+slug+'.oapack.zip';document.body.appendChild(l);l.click();
      setTimeout(function(){URL.revokeObjectURL(u);l.remove()},60000);b.textContent='✓ تم'+(r.fail?' (ناقص '+r.fail+')':'');
     }).catch(function(){b.textContent='⚠️ فشل'}).then(function(){b.disabled=false;setTimeout(function(){b.textContent=old},6000)});
    };
    ib.onclick=function(){fi.click()};
    fi.onchange=function(){
     var all=[].slice.call(fi.files);fi.value='';if(!all.length)return;
     var zips=all.filter(function(f){return /\.zip$/i.test(f.name)}),loose=all.filter(function(f){return !/\.zip$/i.test(f.name)});
     msg.style.display='block';msg.textContent='⏳ بيستورد…';var out=[],tot=0;
     function pg(k,n){msg.textContent='⏳ '+k+' من '+n+' ملف'}
     lp().then(function(){
      var chain=Promise.resolve();
      zips.forEach(function(f){chain=chain.then(function(){return window.OAPack.importFile(f,mf,'/offline/','oa-v1',pg,slug)}).then(function(r){tot+=r.ok;out.push('✅ '+f.name+': '+r.ok+' ملف')},function(e){out.push('⚠️ '+f.name+': '+(e&&e.message||'فشل'))})});
      if(loose.length)chain=chain.then(function(){return window.OAPack.importAudioFiles(loose,mf,'/offline/','oa-v1',pg,slug)}).then(function(r){if(r){tot+=r.ok;out.push('✅ ملفات صوت: '+r.ok+(r.miss?' (ناقص '+r.miss+')':''))}},function(e){out.push('⚠️ '+(e&&e.message||'فشل'))});
      return chain;
     }).then(function(){msg.innerHTML=out.join('<br>')+(tot?'<br>اتستورد '+tot+' ملف. اقفل الصفحة وافتحها تاني لو الصوت لسه ما اشتغلش.':'')});
    };
    var tg=document.createElement('button');tg.id='oaPackTg';tg.type='button';tg.textContent='📦';tg.setAttribute('aria-label','حزمة أوفلاين');tg.style.cssText=BS+';width:52px;padding:0;font-size:22px;align-self:flex-start';
    var panel=document.createElement('div');panel.style.cssText='display:none;flex-direction:column;gap:8px';
    panel.appendChild(msg);panel.appendChild(ib);panel.appendChild(b);
    if(a.audioCount){
     var cb=document.createElement('button');cb.id='oaClrAudio';cb.type='button';cb.textContent='🗑️ امسح الصوت';cb.style.cssText=BS;
     cb.onclick=function(){
      if(!confirm('هيمسح صوت البرنامج ده من التليفون. البرنامج هيفضل شغال بدون صوت. متأكد؟'))return;
      lp().then(function(){return window.OAPack.clearAudio(a,'/offline/','oa-v1')}).then(function(r){msg.style.display='block';msg.textContent='اتمسح '+r.n+' مقطع ('+(r.bytes/1e6).toFixed(1)+' ميجا).'}).catch(function(){msg.style.display='block';msg.textContent='⚠️ فشل المسح'});
     };
     var sb=document.createElement('button');sb.id='oaStream';sb.type='button';sb.style.cssText=BS;
     function ps(){lp().then(function(){return window.OAPack.storeGet()}).then(function(on){sb.textContent=on?'💾 الوضع: أوفلاين (صوت متخزن) — ارجع للسماع من النت':'🎧 الوضع: سماع من النت (مفيش صوت متخزن)'})}
     sb.onclick=function(){lp().then(function(){return window.OAPack.storeGet()}).then(function(on){
       if(on)return window.OAPack.clearAudio(a,'/offline/','oa-v1').then(function(r){return window.OAPack.storeSet(false).then(function(){msg.style.display='block';msg.textContent='اتمسح '+r.n+' مقطع. الصوت هيتجاب من النت ومش هيتخزّن.';ps();});});
       if(!confirm('هيخزّن الصوت على التليفون بعد كده. متأكد؟'))return;
       return window.OAPack.storeSet(true).then(function(){msg.style.display='block';msg.textContent='الصوت اللي تسمعه هيتخزّن على التليفون.';ps();});
     }).catch(function(){msg.style.display='block';msg.textContent='⚠️ فشل'});
     };
     ps();panel.appendChild(sb);panel.appendChild(cb);
    }
    var pb=document.createElement('button');pb.id='oaPin';pb.type='button';pb.style.cssText=BS;
    function pps(){try{var P=window.OAPack.pins();pb.textContent=P.indexOf(a.slug)>=0?'📌 مثبّت أوفلاين (اضغط للإلغاء)':'📌 ثبّت أوفلاين (يشتغل من غير نت)'}catch(e){}}
    pb.onclick=function(){
      var on=false;try{on=window.OAPack.pins().indexOf(a.slug)>=0}catch(e){}
      if(on){window.OAPack.pin(a.slug,false);pps();msg.style.display='block';msg.textContent='اتلغى التثبيت — البرنامج ممكن يتمسح من الكاش لو المساحة كبرت.';return;}
      window.OAPack.pin(a.slug,true);pps();
      var todo=a.assets.filter(function(x){return x.k!=='audio';});
      var i=0,ok=0,bad=0;
      caches.open('oa-v1').then(function(c){
        function next(){
          if(i>=todo.length){msg.style.display='block';msg.textContent='✅ اتثبّت '+ok+' من '+todo.length+' ملف'+(bad?' · فشل '+bad:'');return;}
          var x=todo[i++],key='/offline/apps/'+a.slug+'/'+x.p;
          return c.match(new Request(key),{ignoreSearch:true}).then(function(h){
            if(h){ok++;return;}
            return fetch('/offline/'+x.u,{cache:'no-store'}).then(function(r){if(r&&r.ok)return c.put(new Request(key),r).then(function(){ok++;});throw 0;}).catch(function(){bad++;});
          }).then(function(){msg.style.display='block';msg.textContent='⏳ '+i+' من '+todo.length+' ملف';return next();});
        }
        return Promise.all([next(),next(),next()]);
      });
    };
    pps();panel.appendChild(pb);
    if(a.audioCount)lp().then(function(){return window.OAPack.storeGet()}).then(function(on){if(on)return;return window.OAPack.clearAudio(a,'/offline/','oa-v1').then(function(r){if(r&&r.n){msg.style.display='block';msg.textContent='اتمسح '+r.n+' مقطع صوت قديم ('+(r.bytes/1e6).toFixed(1)+' ميجا) — الوضع الافتراضي سماع من النت.';}});}).catch(function(){});
    tg.onclick=function(){panel.style.display=panel.style.display==='flex'?'none':'flex'};
    box.appendChild(panel);box.appendChild(tg);box.appendChild(fi);document.body.appendChild(box);
   }).catch(function(){});
  }
  if(document.readyState==='complete')setTimeout(go,1500);else addEventListener('load',function(){setTimeout(go,1500)});
 }catch(e){}
})();
