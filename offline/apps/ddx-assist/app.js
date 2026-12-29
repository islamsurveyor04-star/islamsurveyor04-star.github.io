/* مساعد التشخيص التفريقي — محرك شجرة التفاصيل (كل تخصص في ملف، بيتحمّل عند الحاجة) */
(function(){
  'use strict';

  var GROUPS = [], SYM = {}, RF = [], PRESETS = [], CONDG = {};
  var CONDS = {}, SRC = {}, NUT = [], SYMTREE = {}, TREES = {};
  var GLOAD = {}, TLOAD = {};
  var OPEN = {};
  var group = 'general', q = '';

  function norm(s){
    return (s||'').toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
      .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه')
      .replace(/[^\w\u0600-\u06FF ]/g,' ').replace(/\s+/g,' ').trim();
  }
  function esc(s){
    return String(s==null?'':s).replace(/[&<>"]/g, function(c){
      return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c];
    });
  }
  function gName(id){ for(var i=0;i<GROUPS.length;i++) if(GROUPS[i][0]===id) return GROUPS[i][1]; return ''; }
  function gIcon(id){ for(var i=0;i<GROUPS.length;i++) if(GROUPS[i][0]===id) return GROUPS[i][2]; return ''; }

  var elTabs = document.getElementById('tabs');
  var elList = document.getElementById('list');
  var elOut = document.getElementById('out');
  var elTail = document.getElementById('tail');
  var elRf = document.getElementById('rfbar');
  var elQ = document.getElementById('q');

  function loadGroup(g){
    if(GLOAD[g]) return GLOAD[g];
    var p = fetch('data/'+g+'.json', { cache:'force-cache' })
      .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(function(d){
        for(var k in (d.sources||{})) SRC[k] = d.sources[k];
        (d.conditions||[]).forEach(function(c){
          var cc = {}; for(var kk in c) cc[kk] = c[kk]; cc.g = d.id; CONDS[c.i] = cc;
        });
        (d.redflags||[]).forEach(function(r){ RF.push({ a:r.a, b:r.b, ar:r.ar, act:r.act, s:r.s }); });
        return d;
      });
    GLOAD[g] = p;
    p.catch(function(){ delete GLOAD[g]; });
    return p;
  }

  function loadTrees(g){
    if(TLOAD[g]) return TLOAD[g];
    var p = fetch('data/tree-'+g+'.json', { cache:'force-cache' })
      .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
      .then(function(d){
        (d.trees||[]).forEach(function(t){
          t.g = d.id;
          (t.syms||[]).forEach(function(s){ SYMTREE[s] = t; });
        });
        TREES[g] = d.trees || [];
        return d;
      });
    TLOAD[g] = p;
    p.catch(function(){ delete TLOAD[g]; });
    return p;
  }

  function loadNutrients(){
    return fetch('data/nutrients.json', { cache:'force-cache' })
      .then(function(r){ return r.json(); })
      .then(function(list){ NUT = list || []; NUT.forEach(function(n){ if(n.src) SRC[n.id] = n.src; }); })
      .catch(function(){ NUT = []; });
  }

  function tab(id, icon, name, n){
    return '<button class="tab'+(group===id?' on':'')+'" data-g="'+esc(id)+'">'+
           '<span>'+icon+'</span><span>'+esc(name)+'</span><span class="n">'+n+'</span></button>';
  }
  function symCount(g){
    var n = 0;
    for(var id in SYM) if(g === 'all' || SYM[id].g === g) n++;
    return n;
  }
  function renderTabs(){
    var html = tab('all','🗂️','الكل', symCount('all'));
    GROUPS.forEach(function(g){ html += tab(g[0], g[2], g[1], symCount(g[0])); });
    elTabs.innerHTML = html;
    Array.prototype.forEach.call(elTabs.querySelectorAll('.tab'), function(b){
      b.addEventListener('click', function(){
        group = b.getAttribute('data-g');
        renderTabs();
        ensureTrees().then(renderList);
      });
    });
  }

  function ensureTrees(){
    var need = (group === 'all') ? GROUPS.map(function(g){ return g[0]; }) : [group];
    for(var sid in OPEN){ if(SYM[sid] && need.indexOf(SYM[sid].g) < 0) need.push(SYM[sid].g); }
    var jobs = need.filter(function(g){ return !TREES[g]; }).map(function(g){ return loadTrees(g).catch(function(){ return null; }); });
    if(!jobs.length) return Promise.resolve();
    elList.innerHTML = '<p class="hint">بجمّع الأعراض…</p>';
    return Promise.all(jobs);
  }

  function optCount(node){
    var n = 0;
    (node.opts||[]).forEach(function(o){ n++; if(o.n) n += optCount(o.n); });
    return n;
  }

  function renderList(){
    var gs = (group === 'all') ? GROUPS.map(function(g){ return g[0]; }) : [group];
    var nq = norm(q), html = '', count = 0;
    gs.forEach(function(g){
      var list = TREES[g] || [], parts = [];
      list.forEach(function(t){
        var hit = '';
        if(nq){
          if(norm(t.ar).indexOf(nq) > -1) hit = t.ar;
          else {
            for(var i=0;i<(t.syms||[]).length;i++){
              var s = SYM[t.syms[i]];
              if(s && norm(s.ar+' '+s.en).indexOf(nq) > -1){ hit = s.ar; break; }
            }
          }
          if(!hit) return;
        }
        parts.push(cardHTML(t, hit));
        count++;
      });
      if(parts.length){
        if(group === 'all') html += '<div class="sec-title">'+gIcon(g)+' '+esc(gName(g))+'</div>';
        html += parts.join('');
      }
    });
    if(!count) html = '<p class="hint">مفيش عرض بالاسم ده. جرّب كلمة أقصر، أو بدّل التخصص من فوق.</p>';
    elList.innerHTML = html;
    bindList();
  }

  function cardHTML(t, hit){
    var sym = t.syms[0], open = false;
    for(var i=0;i<t.syms.length;i++){ if(OPEN[t.syms[i]] !== undefined){ sym = t.syms[i]; open = true; break; } }
    var h = '<article class="tcard'+(open?' open':'')+'">';
    h += '<button class="thead" data-s="'+esc(sym)+'" data-open="'+(open?'1':'0')+'">'+
         '<span class="ticon">'+esc(t.ic||'🔎')+'</span>'+
         '<span class="tt"><b>'+esc(t.ar)+'</b>'+
         '<span class="tmeta">'+optCount(t)+' تفصيلة'+(hit?' · '+esc(hit):'')+'</span></span>'+
         '<span class="chev">'+(open?'−':'+')+'</span></button>';
    if(open) h += '<div class="tbody">'+pathBar(t, sym)+renderDrill(t, sym, OPEN[sym]||[], 0, t)+'</div>';
    return h + '</article>';
  }

  function pathBar(t, sym){
    var path = OPEN[sym] || [];
    if(!path.length) return '';
    var node = t, labels = [];
    for(var i=0;i<path.length;i++){
      var o = (node.opts||[])[path[i]];
      if(!o) break;
      labels.push(o.a); node = o.n;
      if(!node) break;
    }
    var h = '<div class="path"><span class="pl">المسار</span><b>'+esc(t.ar)+'</b>';
    labels.forEach(function(l){ h += '<i>›</i><b>'+esc(l)+'</b>'; });
    h += '<button class="backstep" data-s="'+esc(sym)+'">↩ رجوع خطوة</button></div>';
    return h;
  }

  function renderDrill(t, sym, path, depth, node){
    var chosen = path[depth];
    var h = '<div class="q"><span class="qk">'+(depth===0?'السؤال':'أعمق')+'</span>'+esc(node.q)+'</div>';
    h += '<div class="opts">';
    (node.opts||[]).forEach(function(o, i){
      var on = chosen === i;
      h += '<div class="ow">';
      h += '<button class="opt'+(on?' on':'')+'" data-s="'+esc(sym)+'" data-d="'+depth+'" data-i="'+i+'">'+
           '<span class="onum">'+(i+1)+'</span><span class="olab">'+esc(o.a)+'</span>'+
           (o.f?'<span class="ofl">⚠️</span>':'')+'</button>';
      if(on){
        if(o.f) h += '<div class="flagbox"><b>⚠️ '+esc(o.f.ar)+'</b>'+(o.f.act?'<span>'+esc(o.f.act)+'</span>':'')+'</div>';
        if(o.n && o.n.opts && o.n.opts.length){
          h += '<div class="nest">'+renderDrill(t, sym, path, depth+1, o.n)+'</div>';
        } else {
          if(o.need) h += '<div class="needbox"><b>اللي لسه محتاج يتأكد منه</b>'+esc(o.need)+'</div>';
          if(o.act) h += '<div class="needbox act"><b>الخطوة الجاية</b>'+esc(o.act)+'</div>';
          h += '<div class="leaftip">وصلت لأدق وصف في المسار ده — النتيجة تحت في «الاحتمالات».</div>';
        }
      }
      h += '</div>';
    });
    return h + '</div>';
  }

  function bindList(){
    Array.prototype.forEach.call(elList.querySelectorAll('.thead'), function(b){
      b.addEventListener('click', function(){
        var sym = b.getAttribute('data-s');
        if(b.getAttribute('data-open') === '1') delete OPEN[sym];
        else {
          var t = SYMTREE[sym];
          OPEN[sym] = (t.pre && t.pre[sym]) ? t.pre[sym].slice() : [];
        }
        renderList(); renderOut();
      });
    });
    Array.prototype.forEach.call(elList.querySelectorAll('.opt'), function(b){
      b.addEventListener('click', function(){
        var sym = b.getAttribute('data-s'), d = +b.getAttribute('data-d'), i = +b.getAttribute('data-i');
        var path = (OPEN[sym]||[]).slice(0, d);
        path.push(i);
        OPEN[sym] = path;
        renderList(); renderOut();
      });
    });
    Array.prototype.forEach.call(elList.querySelectorAll('.backstep'), function(b){
      b.addEventListener('click', function(){
        var sym = b.getAttribute('data-s');
        var path = (OPEN[sym]||[]).slice();
        path.pop();
        OPEN[sym] = path;
        renderList(); renderOut();
      });
    });
  }

  function collect(){
    var sc = {}, why = {}, ex = {}, flags = [], need = {}, act = {}, used = [];
    for(var sym in OPEN){
      var t = SYMTREE[sym];
      if(!t) continue;
      var path = OPEN[sym] || [];
      if(!path.length) continue;
      used.push(t.ar);
      var node = t;
      for(var d=0; d<path.length; d++){
        var o = (node.opts||[])[path[d]];
        if(!o) break;
        if(o.d) for(var id in o.d){
          var w = o.d[id];
          sc[id] = (sc[id]||0) + w;
          (why[id] = why[id]||[]).push({ t:o.a, s:t.ar, w:w });
          if(o.need) need[id] = o.need;
          if(o.act) act[id] = o.act;
        }
        if(o.x) for(var j=0;j<o.x.length;j++){ if(!ex[o.x[j]]) ex[o.x[j]] = { by:o.a }; }
        if(o.f) flags.push(o.f);
        node = o.n;
        if(!node) break;
      }
    }
    return { sc:sc, why:why, ex:ex, flags:flags, need:need, act:act, used:used };
  }

  function rfHits(){
    var hits = [], seen = {};
    RF.forEach(function(r){
      if(!OPEN[r.a]) return;
      if(r.b && !OPEN[r.b]) return;
      var k = r.ar || (r.a+'|'+r.b);
      if(seen[k]) return;
      seen[k] = 1; hits.push(r);
    });
    return hits;
  }

  function dangerHTML(hits, flags){
    if(!hits.length && !flags.length) return '';
    var h = '<div class="rfbox"><h2>⚠️ علامات خطر — تحويل فوري قبل أي فحص</h2><ul>';
    hits.forEach(function(r){
      h += '<li><b>'+esc(r.ar||'')+'</b><span class="act">'+esc(r.act||'')+'</span>'+
           (r.s && SRC[r.s] ? '<a href="'+esc(SRC[r.s][1])+'" target="_blank" rel="noopener">'+esc(SRC[r.s][0])+'</a>' : '')+'</li>';
    });
    flags.forEach(function(f){ h += '<li><b>'+esc(f.ar||'')+'</b>'+(f.act?'<span class="act">'+esc(f.act)+'</span>':'')+'</li>'; });
    return h + '</ul></div>';
  }

  function whyText(list){
    var seen = {}, out = [];
    list.forEach(function(x){
      var w = x.w === 3 ? 'علامة مميزة' : (x.w === 2 ? 'دليل قوي' : 'دليل مساند');
      var s = x.t + ' (' + w + ')';
      if(!seen[s]){ seen[s] = 1; out.push(s); }
    });
    return out.join('، ');
  }

  function ixHTML(c){
    var list = c.ix || [];
    if(!list.length) return '<p class="hint">الفحوصات لسه مش مكتوبة للحالة دي — راجع المصدر.</p>';
    var h = '<div class="ix">';
    list.forEach(function(x, xi){
      if(typeof x === 'string') x = { n:x };
      h += '<details class="ixi"'+(xi===0?' open':'')+'><summary><b>'+esc(x.n)+'</b>'+(x.why?'<span class="ixwhy">'+esc(x.why)+'</span>':'')+'</summary>'+
           '<div class="ixb">'+
           (x.up?'<div><b>لو النتيجة كده:</b> '+esc(x.up)+'</div>':'')+
           (x.dn?'<div><b>ولو النتيجة كده:</b> '+esc(x.dn)+'</div>':'')+
           (x.s && SRC[x.s]?'<div class="dsrc"><a href="'+esc(SRC[x.s][1])+'" target="_blank" rel="noopener">'+esc(SRC[x.s][0])+'</a></div>':'')+
           '</div></details>';
    });
    return h + '</div>';
  }

  function condMore(c){
    var h = '';
    if(c.causes && c.causes.length){
      h += '<div class="row"><span class="lab">الأسباب</span><ul class="causes">';
      c.causes.forEach(function(x){
        var cs = SRC[x.s];
        h += '<li>'+esc(x.t)+(cs?' <a href="'+esc(cs[1])+'" target="_blank" rel="noopener">('+esc(cs[0].split('—')[0].trim())+')</a>':'')+'</li>';
      });
      h += '</ul></div>';
    }
    if(c.drugs && c.drugs.length){
      h += '<div class="row"><span class="lab">الأدوية المرشحة</span><div class="drugs">';
      c.drugs.forEach(function(d){
        var ds = SRC[d.s];
        h += '<div class="drug">'+
          '<div class="dname">'+esc(d.a)+(d.br?' <span class="brands">'+esc(d.br)+'</span>':'')+'</div>'+
          (d.why?'<div class="dline"><b>ليه الدواء ده:</b> '+esc(d.why)+'</div>':'')+
          (d.not?'<div class="dline"><b>ليه مش غيره:</b> '+esc(d.not)+'</div>':'')+
          (d.dose?'<div class="dline"><b>جرعة البالغ المرجعية:</b> '+esc(d.dose)+'</div>':'')+
          (d.warn?'<div class="dline"><b>أهم التحذيرات/التداخلات:</b> '+esc(d.warn)+'</div>':'')+
          (d.doseq?'<details class="dq"><summary>نص المصدر (اقتباس)</summary><p>'+esc(d.doseq)+'</p></details>':'')+
          (d.chk?'<div class="dchk">تاريخ فحص المصدر: '+esc(d.chk)+'</div>':'')+
          (ds?'<div class="dsrc">المصدر: <a href="'+esc(ds[1])+'" target="_blank" rel="noopener">'+esc(ds[0])+'</a></div>':'')+
        '</div>';
      });
      h += '</div><p class="safety">الاختيار النهائي والجرعة مسؤولية الطبيب. البرنامج مش بيوصف دواء ولا بيحسب جرعة لمريض بعينه.</p></div>';
    }
    return h;
  }

  function renderOut(){
    var c = collect();
    elRf.innerHTML = dangerHTML(rfHits(), c.flags);

    var rows = [], id;
    for(id in c.sc){ if(!c.ex[id]) rows.push({ id:id, sc:c.sc[id] }); }
    rows.sort(function(a,b){
      if(b.sc !== a.sc) return b.sc - a.sc;
      var A = CONDS[a.id], B = CONDS[b.id];
      return ((B && B.mm)?1:0) - ((A && A.mm)?1:0);
    });

    if(!rows.length){
      elOut.innerHTML = '';
      elTail.innerHTML = presetsHTML() + nutriList();
      bindPresets();
      return;
    }

    var need = [], missing = {};
    rows.forEach(function(r){ if(!CONDS[r.id] && CONDG[r.id] && !missing[CONDG[r.id]]){ missing[CONDG[r.id]] = 1; need.push(CONDG[r.id]); } });
    if(need.length){
      Promise.all(need.map(function(g){ return loadGroup(g).catch(function(){ return null; }); })).then(function(){
        renderOut();
      });
      elOut.innerHTML = '<p class="hint">بجمّع الاحتمالات…</p>';
      return;
    }

    var total = 0; rows.forEach(function(r){ total += r.sc; });
    var top = rows[0].sc;
    var html = '<div class="res-head"><h2>الاحتمالات مرتّبة</h2><span class="count">'+rows.length+' احتمال مطابق</span></div>';
    if(c.used.length) html += '<p class="hint">مبني على: '+esc(c.used.join('، '))+'</p>';

    rows.slice(0, 8).forEach(function(r, i){
      var cd = CONDS[r.id] || { ar:r.id, en:'' };
      var pct = Math.round(r.sc/total*100), bar = Math.max(6, Math.round(r.sc/top*100));
      var src = SRC[cd.s];
      html += '<article class="dx'+(i===0?' lead':'')+'">';
      html += '<div class="dx-h"><div class="rank">'+(i+1)+'</div><div class="dx-t"><h3>'+esc(cd.ar)+
              '<span class="badge">'+esc(gIcon(cd.g))+' '+esc(gName(cd.g))+'</span>'+
              (cd.mm?'<span class="badge mm">لا يفوتك</span>':'')+'</h3>'+
              '<div class="en">'+esc(cd.en||'')+'</div></div>'+
              '<div class="pct"><b>'+pct+'%</b><span>ترجيح نسبي</span></div></div>';
      html += '<div class="bar"><i style="width:'+bar+'%"></i></div>';
      if(c.why[r.id]) html += '<div class="row"><span class="lab">ليه في المكان ده (من اختياراتك)</span><span class="why">'+esc(whyText(c.why[r.id]))+'</span></div>';
      if(cd.t) html += '<div class="row"><span class="lab">اللي يفرّقه عن أقرب احتمال</span><div class="tests">'+esc(cd.t)+'</div></div>';
      html += '<div class="row"><span class="lab">الفحوصات المطلوبة وتفسير النتيجة</span>'+ixHTML(cd)+'</div>';
      var st = c.act[r.id] || cd.step;
      if(st) html += '<div class="row"><span class="lab">الخطوة العلاجية المبدئية</span><div class="step">'+esc(st)+'</div></div>';
      if(cd.dz) html += '<div class="row"><span class="lab">علامات خطر في الحالة دي</span><div class="danger">'+esc(cd.dz)+'</div></div>';
      if(c.need[r.id]) html += '<div class="row"><span class="lab">لسه محتاج تتأكد من</span><span class="why">'+esc(c.need[r.id])+'</span></div>';
      var more = condMore(cd);
      if(more) html += '<details class="more"><summary>الأسباب والأدوية المرشحة</summary>'+more+'</details>';
      if(src) html += '<div class="src">المصدر: <a href="'+esc(src[1])+'" target="_blank" rel="noopener">'+esc(src[0])+'</a></div>';
      html += '</article>';
    });
    if(rows.length > 8) html += '<p class="hint">فيه '+(rows.length-8)+' احتمال تاني بترجيح أقل.</p>';

    var exIds = Object.keys(c.ex);
    if(exIds.length){
      html += '<div class="ruled"><h2>اتشالوا بسبب اختياراتك</h2><ul>';
      exIds.forEach(function(x){
        var cd = CONDS[x];
        html += '<li><b>'+esc(cd?cd.ar:x)+'</b><span>'+esc(c.ex[x].by)+' — مش متوافق مع الاختيار ده</span></li>';
      });
      html += '</ul></div>';
    }

    html += nutriBlock();
    elOut.innerHTML = html;
    elTail.innerHTML = presetsHTML() + nutriList();
    bindPresets();
  }

  function nutriBlock(){
    if(!NUT.length) return '';
    var hits = NUT.filter(function(n){ return (n.sym||[]).some(function(id){ return OPEN[id]; }); });
    if(!hits.length) return '';
    var h = '<div class="nutri"><h2>🧪 أسباب غذائية محتملة للأعراض المختارة</h2><ul>';
    hits.forEach(function(n){
      var matched = (n.sym||[]).filter(function(id){ return OPEN[id]; }).map(function(id){ return SYM[id]?SYM[id].ar:id; });
      var s = SRC[n.id] || n.src;
      h += '<li><b>'+esc(n.ar)+'</b> <span class="en2">'+esc(n.en||'')+'</span>'+
           '<div class="nline"><b>الأعراض المطابقة:</b> '+esc(matched.join('، '))+'</div>'+
           '<div class="nline"><b>اللي يثبتها:</b> '+esc(n.test||'')+'</div>'+
           (n.note?'<div class="nline dim2">'+esc(n.note)+'</div>':'')+
           (s?'<div class="dsrc"><a href="'+esc(s[1])+'" target="_blank" rel="noopener">'+esc(s[0])+'</a></div>':'')+
           '</li>';
    });
    return h + '</ul></div>';
  }

  function nutriList(){
    if(!NUT.length) return '';
    var h = '<details class="nutrilist"><summary>🧪 الأسباب الغذائية المحتملة (عرض ← نقص محتمل)</summary><ul>';
    NUT.forEach(function(n){
      var syms = (n.sym||[]).map(function(id){ return SYM[id]?SYM[id].ar:id; });
      var s = SRC[n.id] || n.src;
      h += '<li><b>'+esc(n.ar)+'</b>'+
           '<div class="nline"><b>أعراض ممكن تظهر:</b> '+esc(syms.join('، '))+'</div>'+
           '<div class="nline"><b>اللي يثبتها:</b> '+esc(n.test||'')+'</div>'+
           (s?'<div class="dsrc"><a href="'+esc(s[1])+'" target="_blank" rel="noopener">'+esc(s[0])+'</a></div>':'')+
           '</li>';
    });
    return h + '</ul></details>';
  }

  var CURRENT = [];
  function presetsHTML(){
    var list = PRESETS.slice();
    if(group !== 'all'){
      var f = PRESETS.filter(function(p){
        return (p.sym||[]).some(function(s){ return SYMTREE[s] && SYMTREE[s].g === group; });
      });
      if(f.length) list = f;
    }
    CURRENT = list;
    if(!list.length) return '';
    var h = '<div class="sec-title">حالات جاهزة للتجربة</div><div class="presets">';
    list.slice(0,6).forEach(function(p, i){ h += '<button class="preset" data-p="'+i+'">'+esc(p.ar)+'</button>'; });
    return h + '</div>';
  }
  function bindPresets(){
    Array.prototype.forEach.call(document.querySelectorAll('.preset'), function(b){
      b.addEventListener('click', function(){
        var p = CURRENT[+b.getAttribute('data-p')];
        if(!p) return;
        var gs = {};
        (p.sym||[]).forEach(function(id){ if(SYM[id]) gs[SYM[id].g] = 1; });
        var jobs = Object.keys(gs).filter(function(g){ return !TREES[g]; }).map(function(g){ return loadTrees(g).catch(function(){ return null; }); });
        Promise.all(jobs).then(function(){
          OPEN = {};
          (p.sym||[]).forEach(function(id){
            if(SYMTREE[id]) OPEN[id] = (SYMTREE[id].pre && SYMTREE[id].pre[id]) ? SYMTREE[id].pre[id].slice() : [];
          });
          renderList(); renderOut();
          window.scrollTo({ top: 0, behavior:'smooth' });
        });
      });
    });
  }

  var tmr = null;
  elQ.addEventListener('input', function(){
    clearTimeout(tmr);
    tmr = setTimeout(function(){ q = elQ.value; renderList(); }, 120);
  });

  function boot(idx){
    GROUPS = idx.groups || [];
    (idx.symptoms||[]).forEach(function(s){ SYM[s.i] = { ar:s.ar, en:s.en, g:s.g }; });
    CONDG = idx.conds || {};
    RF = (idx.redflags||[]).map(function(r){ return { a:r.a, b:r.b, ar:r.ar, act:r.act, s:r.s }; });
    PRESETS = idx.presets || [];

    try{
      var h = location.hash.replace(/^#/,'');
      if(h) h.split('&').forEach(function(p){
        var kv = p.split('=');
        if(kv[0]==='g' && kv[1]) group = kv[1];
        if(kv[0]==='s' && kv[1]) decodeURIComponent(kv[1]).split(',').forEach(function(id){
          if(SYM[id.trim()]){ OPEN[id.trim()] = []; group = SYM[id.trim()].g; }
        });
        if(kv[0]==='p' && kv[1]){
          var last = Object.keys(OPEN).pop();
          if(last) OPEN[last] = kv[1].split('.').filter(function(x){ return x!==''; }).map(Number);
        }
      });
    }catch(e){}

    renderTabs();
    ensureTrees().then(function(){
      renderTabs(); renderList(); renderOut();
      if(/[#&]r=1/.test(location.hash)) setTimeout(function(){
        var o = document.getElementById('out');
        if(o) window.scrollTo(0, o.offsetTop - 6);
      }, 60);
    });
    loadNutrients().then(function(){ renderOut(); });
  }

  fetch('data/index.json', { cache:'force-cache' })
    .then(function(r){ if(!r.ok) throw new Error('http '+r.status); return r.json(); })
    .then(boot)
    .catch(function(){
      elOut.innerHTML = '<div class="empty"><p>البيانات مش محمّلة.</p>'+
        '<p class="small">افتح الأداة من لينك المكتبة (أونلاين أول مرة)، وبعدها هتشتغل أوفلاين.</p></div>';
    });

})();
