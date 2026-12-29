/* حزمة أوفلاين: zip بدون ضغط (store). تصدير + استيراد من غير مكتبات */
(function(){
var CT={mp3:'audio/mpeg',webm:'audio/webm',m4a:'audio/mp4',ogg:'audio/ogg',wav:'audio/wav',webp:'image/webp',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',svg:'image/svg+xml',gif:'image/gif',json:'application/json',js:'text/javascript',css:'text/css',html:'text/html',webmanifest:'application/manifest+json',pdf:'application/pdf',txt:'text/plain',md:'text/plain'};
function ctype(n){var e=(n.split('.').pop()||'').toLowerCase();return CT[e]||'application/octet-stream';}
function putSmart(cache,key,blob){
  return cache.match(new Request(key),{ignoreSearch:true}).then(function(hit){
    if(hit&&hit.type!=='opaque'){
      return hit.clone().blob().then(function(b){
        if(b&&b.size===blob.size)return 'skip';
        return cache.put(new Request(key),new Response(blob,{status:200,headers:{'Content-Type':ctype(key),'Content-Length':String(blob.size)}})).then(function(){return 'upd';});
      }).catch(function(){return 'skip';});
    }
    return cache.put(new Request(key),new Response(blob,{status:200,headers:{'Content-Type':ctype(key),'Content-Length':String(blob.size)}})).then(function(){return 'new';});
  });
}
var T=null;function crc(u8){if(!T){T=new Uint32Array(256);for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0;}}
 var c=0xFFFFFFFF;for(var i=0;i<u8.length;i++)c=T[(c^u8[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function u16(v,n){v.push(n&255,(n>>8)&255);}function u32(v,n){v.push(n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255);}
var enc=new TextEncoder(),dec=new TextDecoder();
function lfh(name,c,sz){var b=[];u32(b,0x04034b50);u16(b,20);u16(b,0x0800);u16(b,0);u16(b,0);u16(b,0x21);u32(b,c);u32(b,sz);u32(b,sz);u16(b,name.length);u16(b,0);return new Uint8Array(b.concat(Array.from(name)));}
function cdh(name,c,sz,off){var b=[];u32(b,0x02014b50);u16(b,20);u16(b,20);u16(b,0x0800);u16(b,0);u16(b,0);u16(b,0x21);u32(b,c);u32(b,sz);u32(b,sz);u16(b,name.length);u16(b,0);u16(b,0);u16(b,0);u16(b,0);u32(b,0);u32(b,off);return new Uint8Array(b.concat(Array.from(name)));}
/* تصدير: files=[{p,u,s}]  base=مسار المرآة في الكاش */
function exportApp(a,base,cacheName,prog){
  return caches.open(cacheName).then(function(cache){
    var parts=[],cd=[],off=0,i=0,total=a.assets.length,fail=0;
    function add(nameStr,blob,u8){
      var name=enc.encode(nameStr);
      return (u8?Promise.resolve(u8):blob.arrayBuffer().then(function(ab){return new Uint8Array(ab);})).then(function(d){
        var c=crc(d),h=lfh(name,c,d.length);parts.push(h,d);cd.push(cdh(name,c,d.length,off));off+=h.length+d.length;});
    }
    var meta={format:'oa-pack-1',slug:a.slug,title:a.title,files:a.assets.map(function(x){return {p:x.p,s:x.s};})};
    return add('oa-pack.json',null,enc.encode(JSON.stringify(meta))).then(function(){
      function next(){
        if(i>=total)return;var x=a.assets[i++];
        return cache.match(base+'apps/'+a.slug+'/'+x.p,{ignoreSearch:true}).then(function(hit){
          if(hit&&hit.type!=='opaque')return hit.blob();
          function tr(n){return fetch(x.u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.blob();}).catch(function(e){if(n>=3)throw e;return new Promise(function(s){setTimeout(s,[1500,4000,9000][n]);}).then(function(){return tr(n+1);});});}
          return tr(0);
        }).then(function(b){return add(x.p,b);}).catch(function(){fail++;}).then(function(){prog&&prog(i,total);return next();});
      }
      return next();
    }).then(function(){
      var cdsz=0;cd.forEach(function(c){cdsz+=c.length;});
      var e=[];u32(e,0x06054b50);u16(e,0);u16(e,0);u16(e,cd.length);u16(e,cd.length);u32(e,cdsz);u32(e,off);u16(e,0);
      var blob=new Blob(parts.concat(cd,[new Uint8Array(e)]),{type:'application/zip'});
      return {blob:blob,fail:fail,files:cd.length-1};
    });
  });
}
function rd(file,a,b){return file.slice(a,b).arrayBuffer().then(function(x){return new DataView(x);});}
function listZip(file){
  var n=Math.min(file.size,65557);
  return rd(file,file.size-n,file.size).then(function(v){
    var p=-1;for(var i=n-22;i>=0;i--){if(v.getUint32(i,true)===0x06054b50){p=i;break;}}
    if(p<0)throw new Error('الملف ده مش حزمة صحيحة');
    var cnt=v.getUint16(p+10,true),cs=v.getUint32(p+12,true),co=v.getUint32(p+16,true);
    return rd(file,co,co+cs).then(function(c){
      var out=[],o=0;
      for(var k=0;k<cnt;k++){
        if(c.getUint32(o,true)!==0x02014b50)throw new Error('الحزمة تالفة');
        var meth=c.getUint16(o+10,true),csz=c.getUint32(o+20,true),nl=c.getUint16(o+28,true),el=c.getUint16(o+30,true),cl=c.getUint16(o+32,true),lo=c.getUint32(o+42,true);
        var name=dec.decode(new Uint8Array(c.buffer,o+46,nl));
        out.push({name:name,meth:meth,size:csz,off:lo});o+=46+nl+el+cl;
      }
      return out;
    });
  });
}
function readEntry(file,e){
  return rd(file,e.off,e.off+30).then(function(h){
    var ds=e.off+30+h.getUint16(26,true)+h.getUint16(28,true);
    var blob=file.slice(ds,ds+e.size);
    if(e.meth!==8)return blob;
    if(typeof DecompressionStream!=='function')throw new Error('الحزمة مضغوطة والمتصفح ده مش بيفكّها');
    return new Response(blob.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
  });
}
/* استيراد: manifest = manifest الهب، بيرجع {slug,ok,skipped} */
function importFile(file,manifest,base,cacheName,prog,only){
  return listZip(file).then(function(ents){
    var me=ents.filter(function(e){return e.name==='oa-pack.json';})[0];
    if(!me){
      var mm=ents.filter(function(e){return e.name==='manifest.json';})[0];
      if(!mm)throw new Error('الملف ده مش حزمة من المكتبة');
      var byName={};ents.forEach(function(e){byName[e.name]=e;});
      return readEntry(file,mm).then(function(b){return b.text();}).then(function(t){
        var _m=JSON.parse(t);if(only&&_m.slug!==only)throw new Error('الحزمة دي مش بتاعة البرنامج ده');return applyAudio(_m,function(f){var e=byName[f];if(!e)return Promise.resolve(null);if(e.meth!==0)throw new Error('الحزمة مضغوطة بطريقة مش مدعومة');return readEntry(file,e);},manifest,base,cacheName,prog);
      });
    }
    return readEntry(file,me).then(function(b){return b.text();}).then(function(t){
      var meta=JSON.parse(t);
      if(meta.format==='oa-pack-2'){
        var out={bundle:true,title:meta.title||'',apps:[],ok:0,skip:0};
        var chain=Promise.resolve();
        (meta.apps||[]).forEach(function(ap){
          chain=chain.then(function(){
            var app=manifest.apps.filter(function(a){return a.slug===ap.slug;})[0];
            if(!app)return;
            var allowed={};app.assets.forEach(function(x){allowed[x.p]=1;});
            var todo=ents.filter(function(e){var mm=/^([^\/]+)\/(.*)$/.exec(e.name);return mm&&mm[1]===ap.slug&&allowed[mm[2]]&&e.name!=='oa-pack.json';});
            return caches.open(cacheName).then(function(cache){
              var i=0,ok=0,skip=0;
              function nx(){
                if(i>=todo.length)return;var e=todo[i++];
                var rel=/^([^\/]+)\/(.*)$/.exec(e.name)[2];
                return readEntry(file,e).then(function(b){return putSmart(cache,base+'apps/'+ap.slug+'/'+rel,b);})
                  .then(function(r){if(r==='skip')skip++;else ok++;})
                  .then(function(){impMark(ap.slug,i,todo.length);prog&&prog(i,todo.length);return nx();});
              }
              return Promise.all([nx(),nx(),nx()]).then(function(){impDone(ap.slug);out.apps.push({slug:ap.slug,title:app.title,ok:ok,skip:skip});out.ok+=ok;out.skip+=skip;});
            });
          });
        });
        return chain.then(function(){return out;});
      }
      if(only&&meta.slug!==only)throw new Error('الحزمة دي مش بتاعة البرنامج ده');if(meta.format!=='oa-pack-1')throw new Error('نسخة الحزمة مش مدعومة');
      var app=manifest.apps.filter(function(a){return a.slug===meta.slug;})[0];
      if(!app)throw new Error('البرنامج «'+meta.slug+'» مش موجود في المكتبة دي');
      var allowed={};app.assets.forEach(function(x){allowed[x.p]=1;});
      var todo=ents.filter(function(e){return e.name!=='oa-pack.json'&&allowed[e.name];});
      if(todo.some(function(e){return e.meth!==0;}))throw new Error('الحزمة مضغوطة بطريقة مش مدعومة. نزّلها من زرار «حزمة» في المكتبة نفسها.');
      return caches.open(cacheName).then(function(cache){
        var i=0,ok=0,skip=0,keys=[];
        function next(){
          if(i>=todo.length)return;var e=todo[i++];
          return readEntry(file,e).then(function(b){
            var key=base+'apps/'+meta.slug+'/'+e.name;
            return putSmart(cache,key,b).then(function(r){if(r==='skip'){skip++;}else{ok++;keys.push(key);}});
          }).then(function(){impMark(meta.slug,i,todo.length);prog&&prog(i,todo.length);return next();});
        }
        var ws=[next(),next(),next()];
        return Promise.all(ws).then(function(){impDone(meta.slug);var ha=keys.some(function(k){return /\/audio\//.test(k);});return (ha?storeSet(true):Promise.resolve()).then(function(){return {slug:meta.slug,title:app.title,ok:ok,skip:skip,total:app.assets.length,keys:keys};});});
      });
    });
  });
}
function applyAudio(man,getBlob,manifest,base,cacheName,prog){
  if(!man||man.format!=='oa-audio-1')throw new Error('ملف manifest مش مدعوم');
  var app=manifest.apps.filter(function(a){return a.slug===man.slug;})[0];
  if(!app)throw new Error('البرنامج «'+man.slug+'» مش موجود في المكتبة دي');
  var allowed={};app.assets.forEach(function(x){allowed[x.p]=1;});
  var todo=(man.files||[]).filter(function(x){return allowed[x.key];});
  return caches.open(cacheName).then(function(cache){
    var i=0,ok=0,skip=0,miss=0,keys=[];
    function next(){
      if(i>=todo.length)return;var x=todo[i++];
      return Promise.resolve(getBlob(x.f)).then(function(b){
        if(!b){miss++;return;}
        var key=base+'apps/'+man.slug+'/'+x.key;
        return putSmart(cache,key,b).then(function(r){if(r==='skip'){skip++;}else{ok++;keys.push(key);}});
      }).then(function(){impMark(man.slug,i,todo.length);prog&&prog(i,todo.length);return next();});
    }
    return Promise.all([next(),next(),next()]).then(function(){impDone(man.slug);return (ok?storeSet(true):Promise.resolve()).then(function(){return {slug:man.slug,title:app.title,ok:ok,skip:skip,total:todo.length,miss:miss,keys:keys};});});
  });
}
/* ملفات سايبة: manifest.json + mp3 (أو فولدر) */
function importAudioFiles(files,manifest,base,cacheName,prog,only){
  var list=[].slice.call(files),mf=list.filter(function(f){return /(^|\/)manifest\.json$/i.test(f.webkitRelativePath||f.name)||f.name==='manifest.json';})[0];
  if(!mf)return Promise.reject(new Error('اختار ملف manifest.json مع مقاطع الصوت (أو الفولدر كله)'));
  var by={};list.forEach(function(f){by[f.name]=f;var rp=f.webkitRelativePath;if(rp){by[rp]=f;by[rp.split('/').slice(1).join('/')]=f;}});
  return mf.text().then(function(t){
    var _m=JSON.parse(t);if(only&&_m.slug!==only)throw new Error('الحزمة دي مش بتاعة البرنامج ده');return applyAudio(_m,function(fn){return by[fn]||by[fn.split('/').pop()]||null;},manifest,base,cacheName,prog);
  });
}
function clearAudio(a,base,cacheName){
  return caches.open(cacheName).then(function(c){
    var n=0,b=0,list=a.assets.filter(function(x){return x.k==='audio';});
    var i=0;
    function w(){if(i>=list.length)return;var x=list[i++];
      return c.match(base+'apps/'+a.slug+'/'+x.p,{ignoreSearch:true}).then(function(r){if(r)return c.delete(base+'apps/'+a.slug+'/'+x.p).then(function(ok){if(ok){n++;b+=x.s;}});}).catch(function(){}).then(w);}
    return Promise.all([w(),w(),w(),w()]).then(function(){return {n:n,bytes:b};});
  });
}
function storeGet(){return caches.has('oa-store');}
function storeSet(on){return on?caches.open('oa-store').then(function(){return true;}):caches.delete('oa-store').then(function(){return false;});}
function streamGet(){return caches.has('oa-store').then(function(x){return !x;});}

/* ---- استيراد تراكمي: علامة تقدّم + فولدر من الكمبيوتر ---- */
function impMark(slug,done,total){try{localStorage.setItem('oa-imp:'+slug,JSON.stringify({d:done,t:total,u:Date.now()}));}catch(e){}}
function impDone(slug){try{localStorage.removeItem('oa-imp:'+slug);}catch(e){}}
function impPending(){var out=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(k.indexOf('oa-imp:')===0){var v=JSON.parse(localStorage.getItem(k)||'{}');out.push({slug:k.slice(7),done:v.d||0,total:v.t||0});}}}catch(e){}return out;}
function importDir(files,manifest,base,cacheName,prog,only){
  var by={},best=null;
  files.forEach(function(x){var b=x.rel.split('/').pop();if(!by[b])by[b]=x.f;by[x.rel]=x.f;
    if(b==='manifest.json'){var d=x.rel.split('/').length;if(!best||d<best.d)best={d:d,f:x.f,rel:x.rel};}});
  if(!best)return Promise.reject(new Error('مفيش ملف manifest.json جوه الفولدر ده'));
  return best.f.text().then(function(tx){
    var _m=JSON.parse(tx);if(only&&_m.slug!==only)throw new Error('الحزمة دي مش بتاعة البرنامج ده');
    return applyAudio(_m,function(fn){return by[fn]||by[fn.split('/').pop()]||null;},manifest,base,cacheName,prog);
  });
}

/* ---- zip عام: أي ليستة ملفات (حزمة إسلام / حزمة تحديث) ---- */
function zipFiles(items,meta,base,cacheName,prog){
  return caches.open(cacheName).then(function(cache){
    var parts=[],cd=[],off=0,i=0,total=items.length,fail=0;
    function add(nameStr,u8){
      var name=enc.encode(nameStr),c=crc(u8),h=lfh(name,c,u8.length);
      parts.push(h,u8);cd.push(cdh(name,c,u8.length,off));off+=h.length+u8.length;
    }
    add('oa-pack.json',enc.encode(JSON.stringify(meta)));
    function one(x){
      var key=base+'apps/'+x.slug+'/'+x.p;
      return cache.match(key,{ignoreSearch:true}).then(function(hit){
        if(hit&&hit.type!=='opaque')return hit.blob();
        function tr(n){return fetch(x.u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.blob();}).catch(function(e){if(n>=3)throw e;return new Promise(function(s){setTimeout(s,[1500,4000,9000][n]);}).then(function(){return tr(n+1);});});}
        return tr(0);
      }).then(function(b){return b.arrayBuffer();}).then(function(ab){add(x.slug+'/'+x.p,new Uint8Array(ab));}).catch(function(){fail++;});
    }
    function next(){if(i>=total)return Promise.resolve();var x=items[i++];return one(x).then(function(){prog&&prog(i,total);return next();});}
    return Promise.all([next(),next(),next()]).then(function(){
      var cdsz=0;cd.forEach(function(c){cdsz+=c.length;});
      var e=[];u32(e,0x06054b50);u16(e,0);u16(e,0);u16(e,cd.length);u16(e,cd.length);u32(e,cdsz);u32(e,off);u16(e,0);
      return {blob:new Blob(parts.concat(cd,[new Uint8Array(e)]),{type:'application/zip'}),fail:fail,files:items.length};
    });
  });
}
function exportBundle(slugs,manifest,base,cacheName,prog,title){
  var apps=manifest.apps.filter(function(a){return slugs.indexOf(a.slug)>=0;});
  var items=[];
  apps.forEach(function(a){a.assets.forEach(function(x){items.push({slug:a.slug,p:x.p,u:x.u,s:x.s});});});
  var meta={format:'oa-pack-2',title:title||'\u062d\u0632\u0645\u0629 \u0627\u0644\u0645\u0643\u062a\u0628\u0629',v:manifest.v,apps:apps.map(function(a){return {slug:a.slug,title:a.title,files:a.assets.length};})};
  return zipFiles(items,meta,base,cacheName,prog);
}
/* ---- كاش تلقائي بسقف ٢٠ ميجا (LRU) + تثبيت أوفلاين ---- */
var CAP=20*1024*1024;
function lruGet(){try{return JSON.parse(localStorage.getItem('oa-lru')||'{}')}catch(e){return {}}}
function lruSet(o){try{localStorage.setItem('oa-lru',JSON.stringify(o))}catch(e){}}
function pins(){try{return JSON.parse(localStorage.getItem('oa-pin')||'[]')}catch(e){return []}}
function pin(slug,on){var p=pins(),i=p.indexOf(slug);if(on&&i<0)p.push(slug);if(!on&&i>=0)p.splice(i,1);try{localStorage.setItem('oa-pin',JSON.stringify(p))}catch(e){}return p;}
function touch(slug){var o=lruGet();o[slug]=Date.now();lruSet(o);}
function audit(manifest,base,cacheName){
  return caches.open(cacheName).then(function(c){
    return c.keys().then(function(rs){
      var have={};rs.forEach(function(r){have[new URL(r.url).pathname]=1;});
      var lru=lruGet(),P=pins(),out=[];
      manifest.apps.forEach(function(a){
        var nb=0,na=0,nn=0;
        a.assets.forEach(function(x){
          if(!have[base+'apps/'+a.slug+'/'+x.p])return;
          nn++;
          if(x.k==='audio'){na+=x.s;}else{nb+=x.s;}
        });
        if(!nn)return;
        out.push({slug:a.slug,title:a.title,icon:a.icon,files:nn,bytes:nb+na,progBytes:nb,audioBytes:na,pinned:P.indexOf(a.slug)>=0,used:lru[a.slug]||0});
      });
      return out;
    });
  });
}
function clearApp(slug,base,cacheName){
  return caches.open(cacheName).then(function(c){
    return c.keys().then(function(rs){
      var pre=base+'apps/'+slug+'/';
      var hits=rs.filter(function(r){return r.url.indexOf(pre)>=0;});
      return Promise.all(hits.map(function(r){return c.delete(r);})).then(function(){return hits.length;});
    });
  });
}
function evict(manifest,base,cacheName,cap,keep){
  cap=cap||CAP;
  return audit(manifest,base,cacheName).then(function(list){
    var tot=0;list.forEach(function(a){if(!a.pinned&&a.slug!==keep)tot+=a.bytes;});
    if(tot<=cap)return {freed:0,removed:[]};
    var cand=list.filter(function(a){return !a.pinned&&a.slug!==keep;}).sort(function(x,y){return (x.used||0)-(y.used||0);});
    var freed=0,removed=[],chain=Promise.resolve();
    cand.forEach(function(a){chain=chain.then(function(){
      if(tot-freed<=cap)return;
      return clearApp(a.slug,base,cacheName).then(function(){freed+=a.bytes;removed.push(a.slug);});
    });});
    return chain.then(function(){return {freed:freed,removed:removed};});
  });
}
function clearUnpinned(manifest,base,cacheName){
  return audit(manifest,base,cacheName).then(function(list){
    var tot=0,chain=Promise.resolve();
    list.filter(function(a){return !a.pinned;}).forEach(function(a){chain=chain.then(function(){return clearApp(a.slug,base,cacheName).then(function(){tot+=a.bytes;});});});
    return chain.then(function(){return tot;});
  });
}

/* ---- قراءة حزمة كبيرة + استخراج جزئي لبرنامج واحد ---- */
function bundleInfo(file){
  return listZip(file).then(function(ents){
    var idx=ents.filter(function(e){return e.name==='pack-index.json'||e.name==='oa-pack.json';})[0];
    if(!idx)throw new Error('\u0627\u0644\u0645\u0644\u0641 \u062f\u0647 \u0645\u0634 \u062d\u0632\u0645\u0629 \u0645\u0643\u062a\u0628\u0629');
    return readEntry(file,idx).then(function(b){return b.text();}).then(function(tx){
      var meta=JSON.parse(tx),by={};
      ents.forEach(function(e){var m=/^([^\/]+)\/(.+)$/.exec(e.name);if(!m)return;var a=by[m[1]]||(by[m[1]]={n:0,b:0});a.n++;a.b+=e.size;});
      var apps=(meta.apps||[]).map(function(a){
        var key=a.key||a.slug,s=by[key]||{n:0,b:0};
        return {key:key,slug:a.slug,title:a.title||a.slug,files:s.n,bytes:s.b};
      }).filter(function(a){return a.files>0;});
      return {title:meta.title||'',v:meta.v||'',apps:apps,total:ents.length};
    });
  });
}
function installBundleApp(file,entry,manifest,base,cacheName,prog){
  var key=entry.key||entry.slug,slug=entry.slug||entry.key;
  return listZip(file).then(function(ents){
    var app=manifest.apps.filter(function(a){return a.slug===slug;})[0];
    if(!app)throw new Error('\u0627\u0644\u0628\u0631\u0646\u0627\u0645\u062c \u062f\u0647 \u0645\u0634 \u0641\u064a \u0627\u0644\u0645\u0643\u062a\u0628\u0629');
    var allowed={};app.assets.forEach(function(x){allowed[x.p]=1;});
    var pre=key+'/';
    var todo=ents.filter(function(e){
      if(e.name.indexOf(pre)!==0)return false;
      var rel=e.name.slice(pre.length);
      return allowed[rel]||/^data\//.test(rel)||/^audio\//.test(rel)||/^texts\//.test(rel);
    });
    return caches.open(cacheName).then(function(cache){
      var i=0,ok=0,skip=0;
      function nx(){
        if(i>=todo.length)return;var e=todo[i++];
        var rel=e.name.slice(pre.length);
        return readEntry(file,e).then(function(b){return putSmart(cache,base+'apps/'+slug+'/'+rel,b);})
          .then(function(r){if(r==='skip')skip++;else ok++;})
          .then(function(){prog&&prog(i,todo.length);return nx();});
      }
      return Promise.all([nx(),nx(),nx()]).then(function(){
        try{localStorage.setItem('oa-inst:'+key,new Date().toISOString().slice(0,10));}catch(e){}
        return {slug:slug,key:key,title:entry.title,ok:ok,skip:skip,total:todo.length};
      });
    });
  });
}
function installed(slug){try{return localStorage.getItem('oa-inst:'+slug)||'';}catch(e){return '';}}
window.OAPack={CAP:CAP,bundleInfo:bundleInfo,installBundleApp:installBundleApp,installed:installed,zipFiles:zipFiles,exportBundle:exportBundle,clearAudio:clearAudio,storeGet:storeGet,storeSet:storeSet,streamGet:streamGet,importAudioFiles:importAudioFiles,importDir:importDir,impPending:impPending,exportApp:exportApp,importFile:importFile,audit:audit,evict:evict,pin:pin,pins:pins,touch:touch,clearApp:clearApp,clearUnpinned:clearUnpinned};
})();
