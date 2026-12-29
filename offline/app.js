(function(){
var CACHE='oa-v1';
var BASE=location.pathname.replace(/[^\/]*$/,'');
var S={failed:[],manifest:null,cachedSet:{},running:false,paused:false,cancel:false,picked:{}};
function $(id){return document.getElementById(id);}
function ar(n){return String(n).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
function fmt(b){
  if(b>=1e9) return ar((b/1e9).toFixed(1))+' جيجا';
  if(b>=1e6){var v=b/1e6;return ar(v>=100?Math.round(v):v.toFixed(1))+' ميجا';}
  if(b>=1e3) return ar(Math.round(b/1e3))+' كيلو';
  return ar(b)+' بايت';
}
function sleep(ms){return new Promise(function(r){setTimeout(r,ms);});}
function pct(a,b){return b?Math.floor(a*100/b):0;}

/* theme */
(function(){
  var b=$('theme');
  function sync(){var d=document.documentElement.dataset.theme==='dark';$('themeico').textContent=d?'☀️':'🌙';}
  b.onclick=function(){var d=document.documentElement.dataset.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=d;try{localStorage.setItem('oa-theme',d);}catch(e){}sync();};
  sync();
})();

function appCached(a){
  var n=0,b=0;
  for(var i=0;i<a.assets.length;i++){if(a.assets[i].k==='audio')continue;var p=BASE+'apps/'+a.slug+'/'+a.assets[i].p;if(S.cachedSet[p]){n++;b+=a.assets[i].s;}}
  return {n:n,b:b};
}
function progCount(a){return a.fileCount-a.audioCount;}
function progBytes(a){return a.bytes-a.audioBytes;
}
function audioCached(a){
  var n=0,b=0;
  for(var i=0;i<a.assets.length;i++){var x=a.assets[i];if(x.k==='audio'&&S.cachedSet[BASE+'apps/'+a.slug+'/'+x.p]){n++;b+=x.s;}}
  return {n:n,b:b};
}
function totals(){
  var n=0,b=0,tb=0,tf=0;
  S.manifest.apps.forEach(function(a){var c=appCached(a);n+=c.n;b+=c.b;tb+=progBytes(a);tf+=progCount(a);});
  return {n:n,b:b,tb:tb,tf:tf};
}

function renderHero(){
  var t=totals();
  var el=$('bigtotal');
  el.innerHTML=fmt(t.b)+' <small>منزّل من '+fmt(t.tb)+' · '+ar(t.n)+' من '+ar(t.tf)+' ملف</small>';
  $('dlall').textContent=(t.n>=t.tf&&t.tf>0)?'✅ كل البرامج منزّلة — نزّل الناقص':'⬇️ نزّل كل البرامج للأوفلاين ('+fmt(t.tb-t.b)+' فاضل)';
  var p=document.createElement('div');
  $('space').textContent=t.n?('على التليفون: '+fmt(t.b)+' أوف لاين.'):'لسه مفيش حاجة منزّلة.';
  renderApps();
}

function renderApps(){
  var box=$('apps');box.textContent='';
  S.manifest.apps.filter(function(a){return ['osama-stories','osama-letters-ar'].indexOf(a.slug)<0}).forEach(function(a){
    var c=appCached(a),p=pct(c.b,progBytes(a));
    var d=document.createElement('div');d.className='app';
    var st=c.n>=progCount(a)?'full':(c.n?'part':'none');
    var stx=st==='full'?'✓ كامل':(st==='part'?'⏳ '+ar(p)+'٪':'مش منزّل');
    d.innerHTML='<div class="apphead"><span class="aico">'+a.icon+'</span>'+
      '<span class="atx"><b>'+a.title+'</b><span>حجم البرنامج (من غير الصوت) '+fmt(progBytes(a))+(c.n&&c.n<progCount(a)?' · باقي للتنزيل '+fmt(progBytes(a)-c.b):'')+(a.audioCount?' · الصوت (اختياري، بيتجاب من النت وقت السماع) '+fmt(a.audioBytes)+' · '+ar(a.audioCount)+' مقطع':'')+'</span></span>'+
      '<span class="chip '+st+'">'+stx+'</span></div>'+
      '<div class="appbar"><i style="width:'+p+'%"></i></div>';
    var row=document.createElement('div');row.className='approw';
    var b1=document.createElement('button');b1.className='btn primary';b1.type='button';
    b1.textContent=c.n>=progCount(a)?'🔄 يتأكد':(c.n?'⬇️ كمّل الناقص ('+fmt(progBytes(a)-c.b)+')':'⬇️ نزّل البرنامج ('+fmt(progBytes(a))+')');
    b1.onclick=function(){var list=missingOf([a],'prog');if(!list.length){alert('البرنامج ده منزّل كامل.');return;}start(list,'تنزيل: '+a.title);};
    var b2=document.createElement('button');b2.className='btn';b2.type='button';b2.textContent='▶️ افتح';
    b2.onclick=function(){OAPack.touch(a.slug);OAPack.evict(S.manifest,BASE,CACHE,20*1024*1024,a.slug).then(function(){renderSpace();});window.open('apps/'+a.slug+'/','_blank');};
    var b3=document.createElement('button');b3.className='btn';b3.type='button';b3.textContent='⬇ نزّل حزمة أوفلاين';
    b3.style.gridColumn='1/-1';b3.style.width='100%';b3.onclick=function(){packApp(a,b3);};
    row.appendChild(b1);row.appendChild(b2);row.appendChild(b3);
    var ac=audioCached(a);
    if(a.audioCount&&ac.n<a.audioCount){var b5=document.createElement('button');b5.className='btn';b5.type='button';b5.textContent='🎧 نزّل الصوت على الجهاز ('+fmt(a.audioBytes-ac.b)+')';
      b5.onclick=function(){var l=missingOf([a],'audio');if(!l.length)return;if(!confirm('هينزّل صوت «'+a.title+'» ('+fmt(a.audioBytes-ac.b)+') ويخزّنه على التليفون. متأكد؟'))return;OAPack.storeSet(true).then(function(){paintStream();start(l,'تنزيل صوت: '+a.title);});};
      row.appendChild(b5);}
    if(ac.n){var b4=document.createElement('button');b4.className='btn ghost';b4.type='button';b4.textContent='🗑️ امسح الصوت ('+fmt(ac.b)+')';
      b4.onclick=function(){if(!confirm('هيمسح صوت «'+a.title+'» من التليفون ('+fmt(ac.b)+'). البرنامج هيفضل شغال بدون صوت. متأكد؟'))return;
        OAPack.clearAudio(a,BASE,CACHE).then(function(r){Object.keys(S.cachedSet).forEach(function(k){if(k.indexOf(BASE+'apps/'+a.slug+'/audio/')===0)delete S.cachedSet[k];});banner('اتمسح '+ar(r.n)+' مقطع ('+fmt(r.bytes)+').');renderHero();showSpace();renderSpace();});};
      row.appendChild(b4);}
    d.appendChild(row);
    var hp=document.createElement('div');hp.className='apphelp';hp.innerHTML='⬇️ نزّل: يحمّل البرنامج على التليفون ليشتغل من غير نت.<br>▶️ افتح: يفتح البرنامج.<br>⬇ حزمة أوفلاين: ملف zip واحد تنزّله على الكمبيوتر وتنقله للتليفون وتستورده.';d.appendChild(hp);
    box.appendChild(d);
  });
}

function missingOf(apps,mode){
  mode=mode||'prog';var out=[];
  apps.forEach(function(a){a.assets.forEach(function(x){
    var au=x.k==='audio';if(mode==='prog'&&au)return;if(mode==='audio'&&!au)return;
    var p=BASE+'apps/'+a.slug+'/'+x.p;if(!S.cachedSet[p])out.push({slug:a.slug,p:x.p,u:x.u,s:x.s});});});
  return out;
}

function showProg(label){
  $('prog').hidden=false;$('progtitle').textContent=label;
  try{$('prog').scrollIntoView({behavior:'smooth',block:'center'});}catch(e){}
}
function banner(msg){
  try{var b=document.getElementById('errbar');
    if(!b){b=document.createElement('div');b.id='errbar';b.setAttribute('role','alert');
      b.style.cssText='position:fixed;inset:auto 10px 10px 10px;z-index:99;background:#b00020;color:#fff;padding:14px;border-radius:14px;font-weight:800;font-size:15px;box-shadow:0 10px 24px rgba(0,0,0,.3)';
      document.body.appendChild(b);}
    b.textContent=msg;
    setTimeout(function(){if(b&&b.parentNode)b.parentNode.removeChild(b);},9000);
  }catch(e){}
}
window.addEventListener('error',function(e){banner('في حاجة وقفت التنزيل: '+(e&&e.message?e.message:'خطأ')+' — جرّب تحديث الصفحة.');});
window.addEventListener('unhandledrejection',function(e){banner('في حاجة وقفت التنزيل — جرّب تحديث الصفحة.');});
function hideProg(){$('prog').hidden=true;}

function logFail(a,e){
  try{var l=JSON.parse(localStorage.getItem('oa-faillog')||'[]');l.push({t:new Date().toISOString().slice(0,19),app:a.slug,f:a.p,err:String(e&&e.message||e)});localStorage.setItem('oa-faillog',JSON.stringify(l.slice(-100)));}catch(x){}
}
function fetchRetry(a){
  var tries=[0,1500,4000,9000],i=0;
  function go(){
    return sleep(tries[i]).then(function(){return fetchAsset(a.u);}).catch(function(e){
      if(++i<tries.length&&!S.cancel)return go();
      logFail(a,e);throw e;
    });
  }
  return go();
}
function fetchAsset(u){
  function once(mode){
    return fetch(u,{mode:mode,cache:'no-store'}).then(function(r){
      if(r&&(r.ok||r.type==='opaque'))return r;
      throw new Error('HTTP '+(r&&r.status));
    });
  }
  return once('cors').catch(function(){return once('no-cors');}).catch(function(){return once('cors');});
}

function start(assets,label){
  var _rb=$('retrybtn'),_lb=$('logbtn');if(_rb)_rb.remove();if(_lb)_lb.remove();
  if(S.running){banner('في تنزيل شغال دلوقتي — استنى يخلص أو دوس وقف مؤقت.');return;}
  if(!assets.length){alert('مفيش حاجة ناقصة.');return;}
  S.running=true;S.paused=false;S.cancel=false;
  try{localStorage.setItem('oa-dlq',JSON.stringify({t:Date.now(),label:label,total:assets.length}));}catch(e){}
  if(assets.some(function(x){return /^audio\//.test(x.p);}))OAPack.storeSet(true).then(paintStream);
  var total=assets.length,totalBytes=0;
  assets.forEach(function(a){totalBytes+=a.s;});
  var done=0,bytes=0,fail=0,idx=0;S.failed=[];
  var t0=Date.now(),lastT=t0,lastB=0,speed=0;
  showProg(label);
  $('pause').textContent='⏸️ وقف مؤقت';
  function upd(){
    var p=pct(bytes,totalBytes);
    $('barfill').style.width=p+'%';
    $('progpct').textContent=ar(p)+'٪';
    var now=Date.now();
    if(now-lastT>900){speed=(bytes-lastB)/((now-lastT)/1000);lastB=bytes;lastT=now;}
    var left=totalBytes-bytes;
    var eta=speed>0?Math.round(left/speed):0;
    var mm=Math.floor(eta/60),ss=eta%60;
    $('progmeta').innerHTML=ar(done)+' من '+ar(total)+' ملف · '+fmt(bytes)+' من '+fmt(totalBytes)+
      (fail?' · <b style="color:var(--warn)">'+ar(fail)+' فشل</b>':'')+
      (speed>0?' · '+fmt(speed)+'/ث · باقي '+ar(mm)+':'+ar(('0'+ss).slice(-2)):'');
  }
  caches.open(CACHE).then(function(cache){
    function worker(){
      if(S.cancel)return Promise.resolve();
      if(S.paused)return sleep(300).then(worker);
      var i=idx++;if(i>=total)return Promise.resolve();
      var a=assets[i],mirror=BASE+'apps/'+a.slug+'/'+a.p;
      return cache.match(mirror,{ignoreSearch:true}).then(function(hit){
        if(hit){done++;bytes+=a.s;S.cachedSet[mirror]=1;return;}
        return fetchRetry(a).then(function(r){
          return cache.put(new Request(mirror),r).then(function(){done++;bytes+=a.s;S.cachedSet[mirror]=1;});
        }).catch(function(){fail++;S.failed.push(a);});
      }).then(function(){upd();return worker();});
    }
    var ws=[];for(var k=0;k<4;k++)ws.push(worker());
    return Promise.all(ws);
  }).then(function(){
    S.running=false;upd();
    try{if(!fail&&!S.cancel)localStorage.removeItem('oa-dlq');}catch(e){}
    var secs=Math.round((Date.now()-t0)/1000);
    $('progtitle').textContent=(S.cancel?'اتوقف':'خلص')+' — '+fmt(bytes)+' في '+ar(Math.floor(secs/60))+':'+ar(('0'+(secs%60)).slice(-2));
    $('progmeta').innerHTML+='<br>'+(fail?('⚠️ '+ar(fail)+' ملف مشي مش عارف ينزل بعد ٣ محاولات.'):'✅ كل حاجة نزلت، تقدر تقفل النت وتفتح البرامج.');
    var old=$('retrybtn');if(old)old.remove();
    if(fail){
      var rb=document.createElement('button');rb.id='retrybtn';rb.className='btn primary';rb.type='button';rb.textContent='🔁 أعد المحاولة للفاشل ('+ar(fail)+')';
      rb.onclick=function(){rb.remove();var l=(S.failed||[]).filter(function(x){return !S.cachedSet[BASE+'apps/'+x.slug+'/'+x.p];});if(l.length)start(l,'إعادة المحاولة للفاشل');};
      var lb=document.createElement('button');lb.id='logbtn';lb.className='btn ghost';lb.type='button';lb.textContent='📋 سجل الأخطاء';
      lb.onclick=function(){var l=[];try{l=JSON.parse(localStorage.getItem('oa-faillog')||'[]');}catch(e){}alert(l.slice(-20).map(function(x){return x.app+'/'+x.f+' : '+x.err;}).join('\n')||'مفيش سجل');};
      var host=$('progmeta').parentNode;host.appendChild(rb);host.appendChild(lb);
    }
    renderHero();
    if(fail){banner('⚠️ '+ar(fail)+' ملف مشي مش عارف ينزل — دوس «تحديث» تاني.');}
    setTimeout(function(){if(!S.running)hideProg();},fail?60000:9000);
  });
}

/* storage */
function showSpace(){
  if(!navigator.storage||!navigator.storage.estimate){return;}
  navigator.storage.estimate().then(function(e){
    if(!e||!e.usage)return;
    $('space').textContent='المساحة المستخدمة على التليفون: '+fmt(e.usage)+(e.quota?' من '+fmt(e.quota):'')+'.';
  }).catch(function(){});
}


/* حزمة أوفلاين */
function packApp(a,btn){
  if(!window.OAPack){alert('الحزمة مش متاحة');return;}
  var old=btn.textContent;btn.disabled=true;
  OAPack.exportApp(a,BASE,CACHE,function(i,n){btn.textContent='⏳ '+ar(pct(i,n))+'٪';}).then(function(r){
    var u=URL.createObjectURL(r.blob),l=document.createElement('a');l.href=u;l.download='library-'+a.slug+'.oapack.zip';document.body.appendChild(l);l.click();
    setTimeout(function(){URL.revokeObjectURL(u);l.remove();},60000);
    btn.textContent='✓ '+fmt(r.blob.size);
    if(r.fail)banner('⚠️ '+ar(r.fail)+' ملف ما اتضافش للحزمة (محتاج نت).');
  }).catch(function(e){banner('فشل عمل الحزمة: '+(e&&e.message?e.message:''));btn.textContent=old;}).then(function(){btn.disabled=false;setTimeout(function(){btn.textContent=old;},6000);});
}
function zipAll(btn){
  if(S.running){banner('في شغل شغال دلوقتي.');return;}
  var apps=S.manifest.apps.filter(function(a){return a.audioCount>0;});
  if(!confirm('هينزّل '+ar(apps.length)+' ملف zip (واحد لكل برنامج فيه صوت) في فولدر التنزيلات. ممكن المتصفح يسأل «السماح بتنزيلات متعددة»، وافق. كمّل؟'))return;
  S.running=true;showProg('حزم zip: كل البرامج اللي فيها صوت');var i=0,okn=0,bad=[],tot=0;
  function one(){
    if(i>=apps.length)return Promise.resolve();
    var a=apps[i++];$('progmeta').textContent=ar(i)+' من '+ar(apps.length)+' · '+a.title;
    return OAPack.exportApp(a,BASE,CACHE,function(k,n){var p=pct((i-1)*100+pct(k,n),apps.length*100);$('barfill').style.width=p+'%';$('progpct').textContent=ar(p)+'٪';}).then(function(r){
      var u=URL.createObjectURL(r.blob),l=document.createElement('a');l.href=u;l.download='library-'+a.slug+'.oapack.zip';document.body.appendChild(l);l.click();
      setTimeout(function(){URL.revokeObjectURL(u);l.remove();},120000);okn++;tot+=r.blob.size;
      if(r.fail)bad.push(a.title+' (ناقص '+r.fail+')');
      return sleep(1500);
    }).catch(function(e){bad.push(a.title+': '+(e&&e.message||'فشل'));logFail({slug:a.slug,p:'(zip)'},e);}).then(one);
  }
  one().then(function(){S.running=false;$('progtitle').textContent='خلص تحميل الحزم';$('progmeta').innerHTML='✅ '+ar(okn)+' حزمة · '+fmt(tot)+(bad.length?'<br>⚠️ '+bad.join('<br>⚠️ '):'')+'<br>انقلها للتليفون واستوردها من «استيراد حزمة».';});
}
function importPacks(files){
  var all=[].slice.call(files);if(!all.length)return;
  var zips=all.filter(function(f){return /\.zip$/i.test(f.name);});
  var loose=all.filter(function(f){return !/\.zip$/i.test(f.name);});
  showProg('استيراد حزمة');var msgs=[];
  function prog(name){return function(k,n){var p=pct(k,n);$('barfill').style.width=p+'%';$('progpct').textContent=ar(p)+'٪';$('progmeta').textContent=name+' · '+ar(k)+' من '+ar(n)+' ملف';};}
  function done(r){if(r.bundle){try{localStorage.setItem('oa-lastup',new Date().toISOString().slice(0,10));}catch(e){}if(r.apps)r.apps.forEach(function(ap){});msgs.push('✅ '+r.title+': اتضاف '+ar(r.ok)+' · اتجاهل '+ar(r.skip||0));renderFresh();return;}
    r.keys.forEach(function(k){S.cachedSet[k]=1;});msgs.push('✅ '+r.title+': اتضاف '+ar(r.ok)+' جديد · اتجاهل '+ar(r.skip||0)+' موجود'+(r.miss?(' · ناقص '+ar(r.miss)):''));}
  function fail(n){return function(e){msgs.push('⚠️ '+n+': '+(e&&e.message?e.message:'فشل'));};}
  function one(i){
    if(i>=zips.length){
      if(!loose.length)return Promise.resolve();
      return OAPack.importAudioFiles(loose,S.manifest,BASE,CACHE,prog('ملفات صوت')).then(done).catch(fail('ملفات سايبة'));
    }
    var f=zips[i];
    return OAPack.importFile(f,S.manifest,BASE,CACHE,prog(f.name)).then(done).catch(fail(f.name)).then(function(){return one(i+1);});
  }
  one(0).then(function(){$('progtitle').textContent='خلص الاستيراد';$('progmeta').innerHTML=msgs.join('<br>');renderHero();setTimeout(hideProg,20000);});
}
/* ملف عندك بنفس المسار لكن حجمه اتغيّر (اتحدّث على السيرفر) = يتعامل كأنه ناقص */
function staleCheck(){
  return caches.open(CACHE).then(function(cache){
    var list=[];S.manifest.apps.forEach(function(a){a.assets.forEach(function(x){if(x.k==='audio'||x.k==='asset'){var k=BASE+'apps/'+a.slug+'/'+x.p;if(S.cachedSet[k])list.push({k:k,s:x.s});}});});
    var i=0,stale=0;
    function w(){if(i>=list.length)return;var x=list[i++];
      return cache.match(x.k,{ignoreSearch:true}).then(function(r){
        var cl=r&&r.headers.get('content-length');
        if(r&&cl&&+cl!==x.s){stale++;delete S.cachedSet[x.k];return cache.delete(x.k);}
      }).catch(function(){}).then(w);}
    return Promise.all([w(),w(),w(),w()]).then(function(){if(stale){renderHero();}return stale;});
  });
}

function paintStream(){
  var b=$('stream');if(!b)return;
  OAPack.storeGet().then(function(on){b.textContent=on?'💾 الوضع: أوفلاين (صوت متخزن) — ارجع للسماع من النت':'🎧 الوضع: سماع من النت (مفيش صوت متخزن)';b.dataset.on=on?'1':'';});
}
function purgeAudio(){
  var tot=0;
  var apps=S.manifest.apps.filter(function(a){return a.audioCount;});
  var chain=Promise.resolve();
  apps.forEach(function(a){chain=chain.then(function(){return OAPack.clearAudio(a,BASE,CACHE);}).then(function(r){tot+=r.bytes;Object.keys(S.cachedSet).forEach(function(k){if(k.indexOf(BASE+'apps/'+a.slug+'/audio/')===0)delete S.cachedSet[k];});});});
  return chain.then(function(){return tot;});
}

/* ---- أقسام الموسوعة: نصوص كاملة، كل قسم ملف لوحده ---- */
function dlPack(url,onp){
  return fetch(url,{cache:'no-store'}).then(function(r){
    if(!r.ok)throw new Error('HTTP '+r.status);
    var tot=+(r.headers.get('content-length')||0);
    if(!r.body||!r.body.getReader)return r.blob();
    var rd=r.body.getReader(),chunks=[],got=0;
    function step(){
      return rd.read().then(function(x){
        if(x.done)return new Blob(chunks,{type:'application/zip'});
        chunks.push(x.value);got+=x.value.length;
        onp&&onp(got,tot);
        return step();
      });
    }
    return step();
  });
}
function renderSections(){
  var box=$('secpacks');if(!box)return;
  box.hidden=false;box.textContent='';
  var h=document.createElement('p');h.className='space';h.textContent='بنقرا الأقسام…';box.appendChild(h);
  fetch('data/sections.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(list){
    box.textContent='';
    var t=document.createElement('p');t.className='space';
    t.textContent='نزّل القسم مرة واحدة بس. أول ما ينزل: دوس «📂 اقرأ حزمة» واختار الملف — هيتثبت لوحده، وبعدها تقرا كتبه من غير نت.';
    box.appendChild(t);
    list.forEach(function(s){
      var r=document.createElement('div');r.className='sbrow';
      var n=document.createElement('span');n.className='sbn';n.textContent=s.title;
      var m=document.createElement('span');m.className='sbs';m.textContent=ar(s.books)+' كتاب · '+fmt(s.bytes)+(s.note?' · '+s.note:'');
      var b=document.createElement('a');b.className='btn tiny';b.type='button';
      b.href='https://islam-pack-ar.surge.sh/packs/'+s.key+'.zip';b.setAttribute('download','');
      b.textContent=OAPack.installed(s.key)?'✅ مثبت':'⬇ نزّل';
      r.appendChild(n);r.appendChild(m);r.appendChild(b);
      box.appendChild(r);
    });
    box.scrollIntoView({behavior:'smooth',block:'start'});
  }).catch(function(e){box.textContent='مش قادر أجيب قائمة الأقسام: '+String(e&&e.message||e);});
}
/* boot */
function readPack(file){
  showProg('قراءة الحزمة');
  OAPack.bundleInfo(file).then(function(info){
    hideProg();
    S.packFile=file;
    var box=$('blist');box.hidden=false;box.textContent='';
    var h=document.createElement('p');h.className='space';
    h.textContent='الحزمة: '+(info.title||'')+' · '+ar(info.apps.length)+' برنامج · '+fmt(file.size)+' — اختار اللي تحبه ويتثبت لوحده.';
    box.appendChild(h);
    info.apps.slice().sort(function(x,y){return y.bytes-x.bytes;}).forEach(function(a2){
      var r=document.createElement('div');r.className='sbrow';
      var n=document.createElement('span');n.className='sbn';n.textContent=a2.title;
      var s=document.createElement('span');s.className='sbs';s.textContent=fmt(a2.bytes)+' · '+ar(a2.files)+' ملف';
      var b=document.createElement('button');b.className='btn tiny';b.type='button';
      var done=OAPack.installed(a2.key||a2.slug);
      b.textContent=done?'✅ مثبت':'⬇ ثبّت';
      b.onclick=function(){
        b.disabled=true;
        OAPack.installBundleApp(file,a2,S.manifest,BASE,CACHE,function(k,n){b.textContent='⏳ '+ar(pct(k,n))+'٪';})
          .then(function(r2){
            b.textContent='✅ مثبت';b.disabled=false;
            return refreshCached().then(function(){renderHero();renderSpace();
              banner('اتثبت «'+a2.title+'»: اتضاف '+ar(r2.ok)+' · اتجاهل '+ar(r2.skip||0)+' موجود.');});
          }).catch(function(e){b.textContent='⚠️ فشل';b.disabled=false;banner('فشل التثبيت: '+String(e&&e.message||e));});
      };
      r.appendChild(n);r.appendChild(s);r.appendChild(b);
      box.appendChild(r);
    });
    box.scrollIntoView({behavior:'smooth',block:'start'});
  }).catch(function(e){hideProg();banner('مش قادر أقرأ الحزمة: '+String(e&&e.message||e));});
}
var BUNDLE=['mawsu3a','basair','arcpro-sim-ar','arcpro-real-sim-ar','civil3d-sim','ts11-sim-ar','ts06-sim-ar','pygis-sim-ar','cutfill','pipe-editor'];
function dlBlob(blob,name){
  var u=URL.createObjectURL(blob),l=document.createElement('a');
  l.href=u;l.download=name;document.body.appendChild(l);l.click();
  setTimeout(function(){URL.revokeObjectURL(u);l.remove();},180000);
}
function bundleIslam(){
  if(S.running){banner('في شغل شغال دلوقتي.');return;}
  var apps=S.manifest.apps.filter(function(a){return BUNDLE.indexOf(a.slug)>=0;});
  var tot=0;apps.forEach(function(a){tot+=a.bytes;});
  if(!confirm('هيتبني ملف واحد فيه '+ar(apps.length)+' برنامج بحجم '+fmt(tot)+'، وهينزل في فولدر التنزيلات. كمّل؟'))return;
  S.running=true;showProg('حزمة إسلام');
  OAPack.exportBundle(BUNDLE,S.manifest,BASE,CACHE,function(k,n){var p=pct(k,n);$('barfill').style.width=p+'%';$('progpct').textContent=ar(p)+'٪';$('progmeta').textContent=ar(k)+' من '+ar(n)+' ملف';},'حزمة إسلام')
   .then(function(r){
     S.running=false;
     dlBlob(r.blob,'islam-library-pack.zip');
     $('progtitle').textContent='خلصت الحزمة';
     $('progmeta').innerHTML='✅ '+ar(r.files)+' ملف · '+fmt(r.blob.size)+(r.fail?'<br>⚠️ '+ar(r.fail)+' ملف مشي ينزل — جرّب تاني':'')+'<br>انقل الملف للتليفون واستورده من «استيراد حزمة».';
     setTimeout(hideProg,20000);
   }).catch(function(e){S.running=false;$('progtitle').textContent='فشلت الحزمة';$('progmeta').textContent=String(e&&e.message||e);});
}
function loadIndex(){
  return fetch('data/files.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).catch(function(){return null;});
}
function updatePack(){
  if(S.running){banner('في شغل شغال دلوقتي.');return;}
  loadIndex().then(function(idx){
    if(!idx||!idx.files){banner('مفيش فهرس تحديثات على السيرفر.');return;}
    var last=localStorage.getItem('oa-lastup')||'';
    var items=[];
    S.manifest.apps.forEach(function(a){a.assets.forEach(function(x){
      var rec=idx.files['apps/'+a.slug+'/'+x.p],d=rec?rec[1]:'';
      var cached=!!S.cachedSet[BASE+'apps/'+a.slug+'/'+x.p];
      if(!cached||(!last&&d)||(d&&last&&d>last))items.push({slug:a.slug,p:x.p,u:x.u,s:x.s});
    });});
    if(!items.length){alert('مفيش جديد — كل حاجة عندك محدّثة.');return;}
    var tb=0;items.forEach(function(x){tb+=x.s;});
    if(!confirm('حزمة التحديث: '+ar(items.length)+' ملف بحجم '+fmt(tb)+'. تنزّل zip صغير بالجديد بس؟'))return;
    S.running=true;showProg('حزمة تحديث');
    var slugs=[];items.forEach(function(x){if(slugs.indexOf(x.slug)<0)slugs.push(x.slug);});
    var meta={format:'oa-pack-2',title:'تحديث المكتبة',v:idx.v,apps:slugs.map(function(s){return {slug:s};})};
    OAPack.zipFiles(items,meta,BASE,CACHE,function(k,n){var p=pct(k,n);$('barfill').style.width=p+'%';$('progpct').textContent=ar(p)+'٪';$('progmeta').textContent=ar(k)+' من '+ar(n)+' ملف';})
     .then(function(r){
       S.running=false;dlBlob(r.blob,'library-update.zip');
       $('progtitle').textContent='خلصت حزمة التحديث';
       $('progmeta').innerHTML='✅ '+ar(r.files)+' ملف · '+fmt(r.blob.size)+'<br>استوردها من «استيراد حزمة» وهيضيف الناقص بس.';
       setTimeout(hideProg,15000);
     }).catch(function(e){S.running=false;$('progtitle').textContent='فشلت';$('progmeta').textContent=String(e&&e.message||e);});
  });
}
function renderFresh(){
  var el=$('fresh');if(!el)return;
  loadIndex().then(function(idx){
    if(!idx||!idx.files){el.textContent='';return;}
    var last=localStorage.getItem('oa-lastup')||'';
    var newer=0,missing=0;
    S.manifest.apps.forEach(function(a){a.assets.forEach(function(x){
      var rec=idx.files['apps/'+a.slug+'/'+x.p],d=rec?rec[1]:'';
      if(!S.cachedSet[BASE+'apps/'+a.slug+'/'+x.p]){missing++;return;}
      if(last&&d&&d>last)newer++;
    });});
    var msg;
    if(!missing&&!newer)msg='كله محدّث — مفيش جديد';
    else if(!last&&missing)msg='لسه محمّلتش حاجة — دوس «حزمة إسلام»';
    else msg=(newer?('فيه <b>'+ar(newer)+'</b> ملف جديد'):'مفيش جديد')+(missing?(' · و<b>'+ar(missing)+'</b> ملف مش عندك'):'');
    el.innerHTML='آخر تحديث عندك: <b>'+(last||'لسه مفيش')+'</b> · '+msg+' · آخر نسخة على السيرفر: '+idx.v;
  }).catch(function(){});
}
function refreshCached(){
  return caches.open(CACHE).then(function(c){return c.keys();}).then(function(keys){var set={};keys.forEach(function(r){set[new URL(r.url).pathname]=1;});S.cachedSet=set;});
}
function renderSpace(){
  var box=$('spacebox');if(!box)return;
  if(!S.manifest||!window.OAPack){setTimeout(renderSpace,700);return;}
  OAPack.audit(S.manifest,BASE,CACHE).then(function(list){
    var used=0,pinB=0;
    list.forEach(function(a){if(a.pinned)pinB+=a.bytes;else used+=a.bytes;});
    box.hidden=false;
    $('sbtxt').innerHTML='<b>'+fmt(used)+'</b> من ٢٠ ميجا'+(pinB?' · مثبّت أوفلاين: '+fmt(pinB):'');
    $('sbfill').style.width=Math.min(100,Math.round(used/OAPack.CAP*100))+'%';
    $('sbfill').className=used>OAPack.CAP?'over':'';
    var L=$('sblist');L.textContent='';
    if(!list.length){L.innerHTML='<p class="sbempty">مفيش برامج متخزنة. اللي تفتحه بيتخزن مؤقتاً، ولما المساحة تكبر الأقدم بيتمسح لوحده.</p>';}
    list.sort(function(x,y){return y.bytes-x.bytes;}).forEach(function(a){
      var app=S.manifest.apps.filter(function(z){return z.slug===a.slug;})[0]||{};
      var r=document.createElement('div');r.className='sbrow';
      var n=document.createElement('span');n.className='sbn';n.textContent=(app.icon||'📦')+' '+a.title;
      var s=document.createElement('span');s.className='sbs';s.textContent=fmt(a.bytes)+' · '+ar(a.files)+' ملف'+(a.pinned?' · مثبّت':'');
      var pb=document.createElement('button');pb.className='btn tiny'+(a.pinned?' on':'');pb.type='button';pb.textContent=a.pinned?'📌 مثبّت':'📌 ثبّت أوفلاين';
      pb.onclick=function(){
        if(a.pinned){OAPack.pin(a.slug,false);renderSpace();return;}
        OAPack.pin(a.slug,true);
        var miss=missingOf([app],'prog');
        if(miss.length){start(miss,'تثبيت أوفلاين: '+a.title);}
        renderSpace();
      };
      var db=document.createElement('button');db.className='btn tiny ghost';db.type='button';db.textContent='🗑️';
      db.onclick=function(){if(!confirm('يمسح «'+a.title+'» من الكاش؟ (مش هيتأثر لو مثبّت)'))return;OAPack.clearApp(a.slug,BASE,CACHE).then(refreshCached).then(function(){renderHero();renderSpace();});};
      r.appendChild(n);r.appendChild(s);r.appendChild(pb);r.appendChild(db);L.appendChild(r);
    });
  }).catch(function(e){window.__rserr=String(e&&e.message||e);});
}
window.__rs=function(){return renderSpace();};
function resumeBtn(){
  var old=$('resumebtn');if(old)old.remove();
  var q=null;try{q=JSON.parse(localStorage.getItem('oa-dlq')||'null');}catch(e){}
  var pend=window.OAPack?OAPack.impPending():[];
  var miss=S.manifest?missingOf(S.manifest.apps,'prog'):[];
  if(q&&miss.length){
    var b=document.createElement('button');b.id='resumebtn';b.className='btn primary';b.type='button';
    b.textContent='▶️ كمّل التنزيل اللي وقف ('+ar(miss.length)+' ملف)';
    b.onclick=function(){start(miss,'كمّل التنزيل');};
    var host=$('dlall').parentNode;host.insertBefore(b,host.firstChild);
  }
  if(pend.length){
    var p2=document.createElement('p');p2.className='space';p2.id='impnote';
    p2.textContent='فيه استيراد لسه ما خلصش ('+pend.map(function(x){return x.slug+' '+ar(x.done)+'/'+ar(x.total);}).join(' · ')+') — جرّب الاستيراد تاني وهو هيكمّل من اللي ناقص.';
    var host2=$('dlall').parentNode;host2.appendChild(p2);
  }
}
function boot(){
  var zb=$('zipall');if(zb)zb.onclick=function(){zipAll(zb);};

  var ub=$('updp');if(ub)ub.onclick=function(){updatePack();};
  var rp=$('readpack'),pf=$('packfile');if(rp&&pf){rp.onclick=function(){pf.click();};pf.onchange=function(){if(pf.files&&pf.files[0])readPack(pf.files[0]);pf.value='';};}
  var sb=$('secbtn');if(sb)sb.onclick=renderSections;
  var cb2=$('sbclear');if(cb2)cb2.onclick=function(){
    if(!confirm('هيفضّي كل البرامج المتخزنة ما عدا المثبّتة. كمّل؟'))return;
    OAPack.clearUnpinned(S.manifest,BASE,CACHE).then(function(n){banner('اتفضّى '+fmt(n)+' من الكاش.');return refreshCached();}).then(function(){renderHero();renderSpace();});
  };
  var sb=$('stream');if(sb){sb.onclick=function(){OAPack.storeGet().then(function(on){if(on){if(!confirm('هترجع لسماع الصوت من النت، وهيتمسح الصوت المخزّن على التليفون. متأكد؟'))return;return purgeAudio().then(function(n){return OAPack.storeSet(false).then(function(){banner('اتمسح '+fmt(n)+' صوت. الصوت هيتجاب من النت.');renderHero();showSpace();});});}return OAPack.storeSet(true).then(function(){banner('الصوت اللي تنزّله هيتخزّن على التليفون.');});}).then(paintStream);};paintStream();}
  var ip=$('impack'),ifl=$('impfile');if(ip&&ifl){ip.onclick=function(){ifl.click();};ifl.onchange=function(){importPacks(ifl.files);ifl.value='';};var idr=$('impdir'),ibt=$('imfolder');
  if(idr&&ibt){
    ibt.onclick=function(){
      if(window.showDirectoryPicker){
        window.showDirectoryPicker().then(function(dir){
          var out=[];
          function walk(d,pre){
            var it=d.values(),chain=Promise.resolve();
            var step=function(){
              return it.next().then(function(r){
                if(r.done)return;
                var e=r.value,nm=pre?pre+'/'+e.name:e.name;
                if(e.kind==='directory')return walk(e,nm).then(step);
                return e.getFile().then(function(f){out.push({rel:nm,f:f});}).then(step);
              });
            };
            return step();
          }
          return walk(dir,'').then(function(){
            showProg('استيراد فولدر');var msgs=[];
            return OAPack.importDir(out,S.manifest,BASE,CACHE,function(k,n){var pp=pct(k,n);$('barfill').style.width=pp+'%';$('progpct').textContent=ar(pp)+'٪';$('progmeta').textContent='فولدر · '+ar(k)+' من '+ar(n)+' ملف';})
              .then(function(r){r.keys.forEach(function(k){S.cachedSet[k]=1;});msgs.push('✅ '+r.title+': اتضاف '+ar(r.ok)+' جديد · اتجاهل '+ar(r.skip||0)+' موجود');return msgs;});
          }).catch(function(e){return ['⚠️ '+(e&&e.message||'فشل')];}).then(function(msgs){
            $('progtitle').textContent='خلص الاستيراد';$('progmeta').innerHTML=msgs.join('<br>');renderHero();renderSpace();setTimeout(hideProg,8000);
          });
        }).catch(function(e){if(e&&e.name==='AbortError')return;banner('مش قادر أفتح الفولدر — جرّب «استيراد حزمة» بدل منه.');});
        return;
      }
      banner('المتصفح ده مش بيسمح بفتح فولدر مباشرة. على أندرويد: اختار ملفات الصوت (أو حزمة zip) بدل الفولدر.');
      idr.click();
    };
    idr.onchange=function(){importPacks(idr.files);idr.value='';};
  }
  }
  fetch('data/manifest.json',{cache:'no-cache'}).then(function(r){return r.json();}).then(function(m){
    S.manifest=m;
    return caches.open(CACHE).then(function(c){return c.keys();}).then(function(keys){
      var set={};keys.forEach(function(r){set[new URL(r.url).pathname]=1;});
      S.cachedSet=set;
      $('sub').textContent=ar(m.apps.length)+' برنامج · '+ar(m.totalFiles)+' ملف صوت';
      renderHero();showSpace();renderSpace();resumeBtn();renderFresh();
      OAPack.storeGet().then(function(on){if(on)return;return purgeAudio().then(function(n){if(n){banner('اتمسح '+fmt(n)+' صوت قديم مخزّن عشان الوضع الافتراضي سماع من النت.');renderHero();renderSpace();}});}).catch(function(){});
      try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist();}catch(e){}
      if(navigator.onLine)setTimeout(function(){checkUpdate(false);},2500);
    });
  }).catch(function(){
    $('bigtotal').textContent='مش قادر أحمّل القائمة';
    $('lead').textContent='افتح الصفحة وانت متصل بالنت مرة واحدة الأول.';
  });
}

function askConfirm(miss,label){
  var tb=0;miss.forEach(function(a){tb+=a.s;});
  $('confirmtx').textContent='هتنزّل '+ar(miss.length)+' ملف صوت بحجم '+fmt(tb)+'. كمّل؟';
  $('confirm').hidden=false;
  $('okgo').onclick=function(){$('confirm').hidden=true;start(miss,label);};
  $('nogo').onclick=function(){$('confirm').hidden=true;};
  $('confirm').scrollIntoView({behavior:'smooth',block:'center'});
}

function checkUpdate(manual){
  return fetch('data/manifest.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json();}).then(function(m){
    if(m.v!==S.manifest.v){
      S.manifest=m;
      var miss=missingOf(m.apps,'prog');
      renderHero();
      if(manual){
        if(miss.length){askConfirm(miss,'تحديث: '+ar(miss.length)+' ملف');}
        else alert('مفيش جديد. كل الصوتيات محدّثة.');
      }else if(miss.length){
        $('update').textContent='🔄 تحديث ('+ar(miss.length)+' جديد)';
      }
    }else{
      if(manual){
        var miss2=missingOf(S.manifest.apps,'prog');
        if(miss2.length)askConfirm(miss2,'تحديث: '+ar(miss2.length)+' ملف ناقص');
        else alert('مفيش جديد. كل الصوتيات محدّثة.');
      }
    }
  }).catch(function(){if(manual)alert('محتاج نت عشان يتأكد من الجديد.');});
}

/* wire buttons */
$('dlall').onclick=function(){
  var miss=missingOf(S.manifest.apps,'prog');
  if(!miss.length){alert('كل البرامج منزّلة بالفعل.');return;}
  askConfirm(miss,'تنزيل كل البرامج (من غير الصوت)');
};
$('update').onclick=function(){checkUpdate(true);};
$('pause').onclick=function(){S.paused=!S.paused;$('pause').textContent=S.paused?'▶️ كمّل':'⏸️ وقف مؤقت';};
$('cancel').onclick=function(){S.cancel=true;};
$('clear').onclick=function(){
  if(!confirm('هيمسح كل الصوتيات المنزّلة من التليفون. متأكد؟'))return;
  caches.delete(CACHE).then(function(){location.reload();});
};
$('pick').onclick=function(){
  var box=$('picklist');box.textContent='';
  S.manifest.apps.forEach(function(a){
    var c=appCached(a);
    var lab=document.createElement('label');lab.className='pickrow';
    var cb=document.createElement('input');cb.type='checkbox';cb.checked=!!S.picked[a.slug];cb.dataset.slug=a.slug;
    cb.onchange=function(){S.picked[a.slug]=cb.checked;};
    var n=document.createElement('span');n.className='pn';n.textContent=a.icon+' '+a.title;
    var s=document.createElement('span');s.className='ps';s.textContent=fmt(a.bytes)+(c.n>=progCount(a)?' · كامل':'');
    lab.appendChild(cb);lab.appendChild(n);lab.appendChild(s);box.appendChild(lab);
  });
  $('pickbox').hidden=false;$('pickbox').scrollIntoView({behavior:'smooth'});
};
$('closePick').onclick=function(){$('pickbox').hidden=true;};
$('dlsel').onclick=function(){
  var sel=S.manifest.apps.filter(function(a){return S.picked[a.slug];});
  if(!sel.length){alert('علّم على برنامج واحد على الأقل.');return;}
  var miss=missingOf(sel);
  if(!miss.length){alert('البرامج دي منزّلة كاملة.');return;}
  var tb=0;miss.forEach(function(a){tb+=a.s;});
  if(!confirm('هتنزّل '+ar(miss.length)+' ملف بحجم '+fmt(tb)+'. ابدأ؟'))return;
  $('pickbox').hidden=true;
  start(miss,'تنزيل المختار');
};

if(document.readyState!=='loading')boot();else document.addEventListener('DOMContentLoaded',boot);
})();
