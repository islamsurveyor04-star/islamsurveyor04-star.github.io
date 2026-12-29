(function () {
  'use strict';
  var SYSTEMS = window.BODY.systems;
  var MEDIA = window.BODY_MEDIA || {};
  var scene = document.getElementById('scene');
  var sysbar = document.getElementById('sysbar');
  var partbar = document.getElementById('partbar');
  var sheet = document.getElementById('sheet');
  var partTitle = document.getElementById('partTitle');
  var partEn = document.getElementById('partEn');
  var partShort = document.getElementById('partShort');
  var partText = document.getElementById('partText');
  var partList = document.getElementById('partList');
  var btnSay = document.getElementById('btnSay');
  var btnDissect = document.getElementById('btnDissect');
  var dissectbar = document.getElementById('dissectbar');
  var dCount = document.getElementById('dCount');
  var dProg = document.getElementById('dProg');
  var hint = document.getElementById('hint');
  var overlay = document.getElementById('overlay');
  var q = document.getElementById('q');
  var qres = document.getElementById('qres');
  var creditEl = document.getElementById('imgcredit');
  var sheetCredit = document.getElementById('sheetcredit');

  var EXT = (function () {
    try {
      var c = document.createElement('canvas');
      return c.toDataURL('image/webp').indexOf('data:image/webp') === 0 ? '.webp' : '.jpg';
    } catch (e) { return '.jpg'; }
  })();

  var activeSys = SYSTEMS[0];
  var current = null;
  var soundOn = localStorage.getItem('body.sound') !== '0';
  var audio = new Audio();
  audio.preload = 'none';
  var timer = null;
  var vb = { x: 0, y: 0, w: 1000, h: 1000 };
  var base = { x: 0, y: 0, w: 1000, h: 1000 };
  var anim = null;
  var dissect = { on: false, list: [], i: 0 };

  var ICONS = {
    organs: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21s-7.6-4.7-7.6-10.2A4.4 4.4 0 0 1 12 8.2a4.4 4.4 0 0 1 7.6 2.6C19.6 16.3 12 21 12 21z"/></svg>',
    bones: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.2 2.6a2.7 2.7 0 0 0-2 4.6l7.8 7.8a2.7 2.7 0 1 0 3.5 3.5 2.7 2.7 0 1 0 3.5-3.5L11.2 7.2a2.7 2.7 0 0 0-1-4.6 2.7 2.7 0 0 0-4 .0z"/></svg>',
    muscles: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 15.5c0-4 2.8-7.3 6.8-7.3H14l5 3.4-2.1 3.6h-3.3L11 20H6.4A2.4 2.4 0 0 1 4 17.6z"/></svg>',
    arteries: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2S5 10.2 5 14.2a7 7 0 0 0 14 0C19 10.2 12 2 12 2z"/></svg>',
    veins: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 2.6S5.4 10.6 5.4 14.4a6.6 6.6 0 0 0 13.2 0C18.6 10.6 12 2.6 12 2.6z"/></svg>',
    nerves: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 2 4 14h6.2l-1 8L19 10h-6.2z"/></svg>',
    endocrine: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 2h6v2h-1v5l5.6 10.2A1.9 1.9 0 0 1 17.9 22H6.1a1.9 1.9 0 0 1-1.7-2.8L10 9V4H9z"/></svg>',
    lymph: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 20 5v6.6c0 5-3.9 8.4-8 10-4.1-1.6-8-5-8-10V5z"/></svg>',
    cell: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.2" fill="currentColor" stroke="none"/></svg>',
    krebs: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2a8.8 8.8 0 1 0 8.4 6.3"/><path d="M20.4 2.6v4.6h-4.6"/></svg>'
  };

  function m(sys) { return MEDIA[sys.id] || { w: 1000, h: 1000, spots: {} }; }
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }

  /* ---------- scene ---------- */
  function buildScene() {
    var html = '';
    SYSTEMS.forEach(function (sys) {
      var md = m(sys);
      var spots = md.spots || {};
      var r = Math.max(md.w, md.h) * 0.019;
      html += '<g class="layer" data-sys="' + sys.id + '" style="color:' + sys.color + '">';
      html += '<image class="plate" x="0" y="0" width="' + md.w + '" height="' + md.h + '" ' +
        'href="img/' + sys.id + EXT + '" xlink:href="img/' + sys.id + EXT + '" preserveAspectRatio="xMidYMid meet"/>';
      var n = 0;
      (sys.parts || []).forEach(function (p) {
        var s = spots[p.key];
        if (!s) return;
        n++;
        var cx = s[0] * md.w, cy = s[1] * md.h;
        html += '<g class="hot" data-key="' + p.key + '" data-sys="' + sys.id + '" tabindex="0" role="button" aria-label="' + p.ar + '">' +
          '<circle class="hit" cx="' + cx + '" cy="' + cy + '" r="' + (r * 1.55) + '"/>' +
          '<circle class="ring" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>' +
          '<circle class="dot" cx="' + cx + '" cy="' + cy + '" r="' + (r * 0.62) + '"/>' +
          '<text class="num" x="' + cx + '" y="' + (cy + r * 0.34) + '" font-size="' + (r * 0.95) + '">' + toAr(n) + '</text>' +
          '</g>';
      });
      html += '</g>';
    });
    scene.innerHTML = html;
  }

  function chips() {
    SYSTEMS.forEach(function (sys) {
      var b = document.createElement('button');
      b.className = 'chip';
      b.dataset.sys = sys.id;
      b.style.setProperty('--c1', sys.c1 || '#2b3a63');
      b.style.setProperty('--c2', sys.c2 || '#18223b');
      b.style.setProperty('--c3', (sys.color || '#39d98a') + '55');
      b.innerHTML = '<span class="ic">' + (ICONS[sys.id] || sys.icon || '') + '</span><span class="nm">' + sys.name + '</span>';
      b.addEventListener('click', function () { selectSystem(sys.id); });
      sysbar.appendChild(b);
    });
  }

  function buildPartbar(sys) {
    partbar.innerHTML = '';
    (sys.parts || []).forEach(function (p, i) {
      var b = document.createElement('button');
      b.className = 'pchip';
      b.dataset.key = p.key;
      b.textContent = (sys.view === 'krebs' ? (toAr(i + 1) + ' · ') : '') + p.ar;
      b.addEventListener('click', function () { selectPart(p.key); });
      partbar.appendChild(b);
    });
  }

  function markPartbar(key) {
    Array.prototype.forEach.call(partbar.children, function (c) {
      c.classList.toggle('active', c.dataset.key === key);
    });
    var act = partbar.querySelector('.pchip.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }

  function credit(sys) {
    var md = m(sys), c = md.credit || {};
    var line = (c.ar || '') + ' · ' + (c.src || '') + ' · ' + (c.lic || '');
    if (creditEl) {
      creditEl.innerHTML = '';
      var a = document.createElement('a');
      a.href = c.url || '#';
      a.target = '_blank';
      a.rel = 'noopener';
      a.textContent = line;
      creditEl.appendChild(a);
      creditEl.classList.remove('hidden');
    }
    if (sheetCredit) {
      sheetCredit.innerHTML = '';
      var b = document.createElement('a');
      b.href = c.url || '#';
      b.target = '_blank';
      b.rel = 'noopener';
      b.textContent = 'الصورة: ' + line;
      sheetCredit.appendChild(b);
    }
  }

  function selectSystem(id, keepQuiet) {
    var sys = SYSTEMS.filter(function (s) { return s.id === id; })[0];
    if (!sys) return;
    activeSys = sys;
    stopDissect(true);
    current = null;
    Array.prototype.forEach.call(sysbar.children, function (c) {
      c.classList.toggle('active', c.dataset.sys === id);
    });
    Array.prototype.forEach.call(scene.querySelectorAll('.layer'), function (l) {
      l.classList.toggle('active', l.dataset.sys === id);
    });
    var md = m(sys);
    base = { x: 0, y: 0, w: md.w, h: md.h };
    setVB(base, true);
    clearSel();
    credit(sys);
    buildPartbar(sys);
    sheet.classList.remove('open');
    var act = sysbar.querySelector('.chip.active');
    if (act && act.scrollIntoView) act.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    if (!keepQuiet) showIntro(sys);
    layoutScene();
  }

  function layoutScene() {
    var stageEl = document.querySelector('.stage');
    if (!stageEl) return;
    var stageH = stageEl.clientHeight || 600;
    var vis = Math.max(200, window.innerHeight - stageEl.getBoundingClientRect().top - 10);
    if (window.matchMedia && window.matchMedia('(min-width:820px)').matches) {
      scene.style.height = Math.min(stageH, vis) + 'px';
      return;
    }
    var sr = sheet.getBoundingClientRect(), tr = stageEl.getBoundingClientRect();
    var avail = stageH;
    if (sheet.classList.contains('open')) {
      var top = sr.top;
      if (top > window.innerHeight - 4) { top = window.innerHeight * 0.54; }  /* sheet still sliding in */
      avail = top - tr.top - 8;
    }
    scene.style.height = Math.max(230, Math.min(stageH, avail)) + 'px';
  }

  function showIntro(sys) {
    var it = sys.intro || {};
    partTitle.textContent = sys.name;
    partEn.textContent = sys.en || '';
    partShort.textContent = it.short || '';
    partText.textContent = it.text || '';
    partList.innerHTML = '';
    (it.bullets || []).forEach(function (b) {
      var li = document.createElement('li');
      li.textContent = b;
      partList.appendChild(li);
    });
    btnSay.dataset.say = it.say || it.text || '';
    btnSay.dataset.key = sys.key || '';
    btnSay.textContent = '🔊 اسمع المقدمة';
    btnDissect.textContent = '🧩 فصّص حتة حتة';
    sheet.classList.add('open');
    layoutScene();
    requestAnimationFrame(layoutScene);
    setTimeout(layoutScene, 320);
    if(!sheet._relay){sheet._relay=1;sheet.addEventListener('transitionend',function(){layoutScene();applyVB();});}
  }

  function clearSel() {
    Array.prototype.forEach.call(scene.querySelectorAll('.hot.sel'), function (e) { e.classList.remove('sel'); });
  }

  function selectPart(key, opts) {
    opts = opts || {};
    var p = (activeSys.parts || []).filter(function (x) { return x.key === key; })[0];
    if (!p) return;
    current = p;
    clearSel();
    var g = scene.querySelector('.hot[data-key="' + key + '"]');
    if (g) g.classList.add('sel');
    partTitle.textContent = p.ar;
    partEn.textContent = p.en || '';
    partShort.textContent = p.short || '';
    partText.textContent = p.body || '';
    partList.innerHTML = '';
    (p.bullets || []).forEach(function (b) {
      var li = document.createElement('li');
      li.textContent = b;
      partList.appendChild(li);
    });
    btnSay.dataset.say = p.say || ((p.short || '') + '. ' + (p.body || ''));
    btnSay.dataset.key = p.key;
    btnSay.textContent = '🔊 اسمع الشرح';
    btnDissect.textContent = '🧩 فصّصني حتة حتة';
    sheet.classList.add('open');
    layoutScene();
    requestAnimationFrame(layoutScene);
    setTimeout(layoutScene, 320);
    if(!sheet._relay){sheet._relay=1;sheet.addEventListener('transitionend',function(){layoutScene();applyVB();});}
    if (g) focus(g); else setVB(base);
    markPartbar(key);
    hint.classList.add('gone');
    if (!opts.silent) play(p.key, p.say);
  }

  /* ---------- viewBox + gestures ---------- */
  function applyVB() { scene.setAttribute('viewBox', vb.x + ' ' + vb.y + ' ' + vb.w + ' ' + vb.h); }
  function clampVB(v) {
    var minW = base.w * 0.16;
    var w = Math.min(Math.max(v.w, minW), base.w);
    var f = w / v.w;
    var h = v.h * f;
    var maxH = base.h * 1.35;
    if (h > maxH) { h = maxH; w = maxH * (v.w / v.h); }
    var x = Math.min(Math.max(v.x, base.x - w * 0.35), base.x + base.w - w + w * 0.35);
    var y = Math.min(Math.max(v.y, base.y - h * 0.35), base.y + base.h - h + h * 0.35);
    return { x: x, y: y, w: w, h: h };
  }
  function setVB(v, instant) {
    var from = { x: vb.x, y: vb.y, w: vb.w, h: vb.h };
    var to = clampVB(v);
    if (instant) {
      if (anim) { cancelAnimationFrame(anim); anim = null; }
      vb = to; applyVB(); return;
    }
    animateVB(from, to);
  }
  function animateVB(from, to) {
    var start = performance.now(), dur = 360;
    if (anim) cancelAnimationFrame(anim);
    function step(t) {
      var k = Math.min(1, (t - start) / dur);
      var e = 1 - Math.pow(1 - k, 3);
      vb = {
        x: from.x + (to.x - from.x) * e,
        y: from.y + (to.y - from.y) * e,
        w: from.w + (to.w - from.w) * e,
        h: from.h + (to.h - from.h) * e
      };
      applyVB();
      if (k < 1) anim = requestAnimationFrame(step); else anim = null;
    }
    anim = requestAnimationFrame(step);
  }

  function focus(g) {
    var b;
    try { b = g.getBBox(); } catch (e) { return; }
    if (!b || !b.width) return;
    var cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    var r = scene.getBoundingClientRect();
    var ar = (r.width && r.height) ? r.width / r.height : base.w / base.h;
    var w = Math.max(base.w * 0.58, b.width * 5);
    var h = w / ar;
    setVB({ x: cx - w / 2, y: cy - h * 0.42, w: w, h: h });
  }

  function toSvg(clientX, clientY) {
    var r = scene.getBoundingClientRect();
    var s = Math.min(r.width / vb.w, r.height / vb.h);
    var ox = (r.width - vb.w * s) / 2, oy = (r.height - vb.h * s) / 2;
    return { x: vb.x + (clientX - r.left - ox) / s, y: vb.y + (clientY - r.top - oy) / s };
  }
  function zoomAt(clientX, clientY, factor) {
    var p = toSvg(clientX, clientY);
    var w = vb.w * factor;
    setVB({ x: p.x - (p.x - vb.x) * factor, y: p.y - (p.y - vb.y) * factor, w: w, h: vb.h * factor });
  }

  var ptrs = {}, lastDist = 0, dragged = false, startPt = null;
  scene.addEventListener('pointerdown', function (e) {
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    dragged = false;
    startPt = { x: e.clientX, y: e.clientY };
    if (scene.setPointerCapture) { try { scene.setPointerCapture(e.pointerId); } catch (err) {} }
  });
  scene.addEventListener('pointermove', function (e) {
    if (!ptrs[e.pointerId]) return;
    var prev = ptrs[e.pointerId];
    ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    var ids = Object.keys(ptrs);
    if (ids.length >= 2) {
      var a = ptrs[ids[0]], b = ptrs[ids[1]];
      var d = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastDist) {
        var f = lastDist / d;
        if (Math.abs(1 - f) > 0.004) {
          var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
          var p = toSvg(mx, my);
          var w = vb.w * f;
          vb = clampVB({ x: p.x - (p.x - vb.x) * f, y: p.y - (p.y - vb.y) * f, w: w, h: vb.h * f });
          applyVB();
        }
      }
      lastDist = d;
      dragged = true;
      return;
    }
    if (startPt && Math.hypot(e.clientX - startPt.x, e.clientY - startPt.y) > 6) dragged = true;
    if (dragged && vb.w < base.w * 0.999) {
      var r = scene.getBoundingClientRect();
      var s = Math.min(r.width / vb.w, r.height / vb.h);
      vb = clampVB({ x: vb.x - (e.clientX - prev.x) / s, y: vb.y - (e.clientY - prev.y) / s, w: vb.w, h: vb.h });
      applyVB();
    }
  });
  function endPtr(e) {
    delete ptrs[e.pointerId];
    if (Object.keys(ptrs).length < 2) lastDist = 0;
    if (Object.keys(ptrs).length === 0) startPt = null;
  }
  scene.addEventListener('pointerup', endPtr);
  scene.addEventListener('pointercancel', endPtr);
  scene.addEventListener('wheel', function (e) {
    e.preventDefault();
    zoomAt(e.clientX, e.clientY, e.deltaY > 0 ? 1.14 : 0.88);
  }, { passive: false });
  scene.addEventListener('dblclick', function (e) { e.preventDefault(); zoomAt(e.clientX, e.clientY, 0.62); });

  /* ---------- audio ---------- */
  function words(s) { return (s || '').split(/\s+/).filter(Boolean).length; }
  function play(key, text) {
    clearTimeout(timer);
    audio.pause();
    btnSay.classList.remove('playing');
    if (!soundOn || !key) { afterSilent(text); return; }
    audio.src = 'audio/' + key + '.mp3';
    var p = audio.play();
    if (p && p.catch) {
      p.then(function () { btnSay.classList.add('playing'); })
       .catch(function () { afterSilent(text); });
    } else {
      btnSay.classList.add('playing');
    }
  }
  function afterSilent(text) {
    btnSay.classList.remove('playing');
    if (!dissect.on) return;
    var ms = Math.max(6000, Math.min(24000, words(text) * 430 + 1500));
    timer = setTimeout(function () { if (dissect.on) step(1); }, ms);
  }
  audio.addEventListener('ended', function () {
    btnSay.classList.remove('playing');
    if (dissect.on) step(1);
  });
  audio.addEventListener('error', function () {
    btnSay.classList.remove('playing');
    if (audio.src) afterSilent(btnSay.dataset.say);
  });

  /* ---------- dissect ---------- */
  function startDissect() {
    dissect.on = true;
    dissect.list = (activeSys.parts || []).map(function (p) { return p.key; });
    dissect.i = current ? Math.max(0, dissect.list.indexOf(current.key)) : 0;
    dissectbar.classList.remove('hidden');
    sheet.classList.add('dissecting');
    updateDissect();
    selectPart(dissect.list[dissect.i]);
  }
  function step(d) {
    if (!dissect.on) return;
    dissect.i = (dissect.i + d + dissect.list.length) % dissect.list.length;
    updateDissect();
    selectPart(dissect.list[dissect.i]);
  }
  function updateDissect() {
    var n = dissect.list.length;
    dCount.textContent = toAr(dissect.i + 1) + ' / ' + toAr(n);
    dProg.style.width = ((dissect.i + 1) / n * 100) + '%';
  }
  function stopDissect(quiet) {
    dissect.on = false;
    clearTimeout(timer);
    dissectbar.classList.add('hidden');
    sheet.classList.remove('dissecting');
    if (!quiet) { audio.pause(); btnSay.classList.remove('playing'); }
  }

  /* ---------- search ---------- */
  function buildIndex() {
    var idx = [];
    SYSTEMS.forEach(function (s) {
      (s.parts || []).forEach(function (p) {
        idx.push({ sys: s.id, sysName: s.name, key: p.key, ar: p.ar, en: p.en || '', short: p.short || '' });
      });
    });
    return idx;
  }
  var INDEX = buildIndex();
  function runSearch(term) {
    var t = (term || '').trim();
    qres.innerHTML = '';
    if (!t) {
      qres.innerHTML = '<div class="qempty">اكتب اسم أي جزء: قلب، كبد، عصب وركي، كريبس...</div>';
      return;
    }
    var hits = INDEX.filter(function (r) {
      return (r.ar + ' ' + r.en + ' ' + r.short).toLowerCase().indexOf(t.toLowerCase()) >= 0;
    }).slice(0, 40);
    if (!hits.length) { qres.innerHTML = '<div class="qempty">مفيش نتيجة بالاسم ده</div>'; return; }
    hits.forEach(function (h) {
      var d = document.createElement('div');
      d.className = 'qrow';
      d.innerHTML = '<div><div class="q1"></div><div class="q2"></div></div><div>‹</div>';
      d.querySelector('.q1').textContent = h.ar;
      d.querySelector('.q2').textContent = h.sysName + (h.short ? ' · ' + h.short : '');
      d.addEventListener('click', function () {
        overlay.classList.add('hidden');
        selectSystem(h.sys, true);
        selectPart(h.key);
      });
      qres.appendChild(d);
    });
  }

  /* ---------- events ---------- */
  scene.addEventListener('click', function (e) {
    if (dragged) { dragged = false; return; }
    var g = e.target.closest ? e.target.closest('.hot') : null;
    if (!g) return;
    var key = g.dataset.key;
    if (dissect.on) {
      var i = dissect.list.indexOf(key);
      if (i >= 0) { dissect.i = i; updateDissect(); }
    }
    selectPart(key);
  });
  scene.addEventListener('keydown', function (e) {
    var g = e.target.closest ? e.target.closest('.hot') : null;
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); selectPart(g.dataset.key); }
  });

  btnSay.addEventListener('click', function () {
    var k = this.dataset.key, t = this.dataset.say;
    if (this.classList.contains('playing')) { audio.pause(); this.classList.remove('playing'); return; }
    play(k, t);
  });
  btnDissect.addEventListener('click', function () {
    if (dissect.on) stopDissect(); else startDissect();
  });
  document.getElementById('dNext').addEventListener('click', function () { step(1); });
  document.getElementById('dSay').addEventListener('click', function () {
    if (current) play(current.key, current.say);
  });
  document.getElementById('dPrev').addEventListener('click', function () { step(-1); });
  document.getElementById('dStop').addEventListener('click', function () { stopDissect(); });
  document.getElementById('btnClose').addEventListener('click', function () { sheet.classList.remove('open'); layoutScene(); });
  document.getElementById('btnZoomReset').addEventListener('click', function () {
    clearSel(); current = null; setVB(base); sheet.classList.remove('open'); layoutScene();
    Array.prototype.forEach.call(partbar.children, function (c) { c.classList.remove('active'); });
  });
  document.getElementById('btnSound').addEventListener('click', function () {
    soundOn = !soundOn;
    localStorage.setItem('body.sound', soundOn ? '1' : '0');
    this.classList.toggle('on', soundOn);
    this.textContent = soundOn ? '🔊' : '🔇';
    this.setAttribute('aria-pressed', String(soundOn));
    if (!soundOn) { audio.pause(); btnSay.classList.remove('playing'); }
  });
  document.getElementById('btnSearch').addEventListener('click', function () {
    overlay.classList.remove('hidden'); q.value = ''; runSearch(''); q.focus();
  });
  document.getElementById('btnSearchClose').addEventListener('click', function () { overlay.classList.add('hidden'); });
  q.addEventListener('input', function () { runSearch(this.value); });
  overlay.addEventListener('click', function (e) { if (e.target === overlay) overlay.classList.add('hidden'); });
  window.addEventListener('resize', function () { layoutScene(); applyVB(); });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { overlay.classList.add('hidden'); stopDissect(); sheet.classList.remove('open'); }
    if (dissect.on && e.key === 'ArrowLeft') step(1);
    if (dissect.on && e.key === 'ArrowRight') step(-1);
  });

  /* ---------- boot ---------- */
  buildScene();
  chips();
  var sb = document.getElementById('btnSound');
  sb.classList.toggle('on', soundOn);
  sb.textContent = soundOn ? '🔊' : '🔇';
  sb.setAttribute('aria-pressed', String(soundOn));
  selectSystem(SYSTEMS[0].id, true);
  showIntro(activeSys);

  /* deep link: #<part-key> or #s:<system-id> */
  (function () {
    var h = (location.hash || '').replace('#', '');
    if (!h) return;
    if (h.indexOf('s:') === 0) { selectSystem(h.slice(2)); return; }
    if (h.indexOf('d:') === 0) { selectSystem(h.slice(2), true); startDissect(); return; }
    var found = INDEX.filter(function (r) { return r.key === h; })[0];
    if (found) { selectSystem(found.sys, true); selectPart(found.key); }
  })();

  /* shared player bridge: all parts in order */
  var ORDER = []; SYSTEMS.forEach(function (s) { (s.parts || []).forEach(function (p) { ORDER.push({ sys: s.id, key: p.key }); }); });
  window.__oaSteps = {
    get total() { return ORDER.length; },
    get cur() { var k = current ? current.key : null, i = -1; ORDER.forEach(function (o, n) { if (o.key === k) i = n; }); return i < 0 ? 0 : i; },
    go: function (n) { n = Math.max(0, Math.min(n, ORDER.length - 1)); var o = ORDER[n]; try { clearTimeout(timer); audio.pause(); } catch (e) {} selectSystem(o.sys, true); selectPart(o.key); }
  };
})();

/* رسالة لو الصوت مش محفوظ على الجهاز */
document.addEventListener('error', function (e) {
  var t = e.target;
  if (!t || !t.tagName || t.tagName !== 'AUDIO') return;
  var d = document.getElementById('libmsg');
  if (!d) {
    d = document.createElement('div'); d.id = 'libmsg';
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;background:#fff6e0;border:1px solid #e8d59a;color:#8a5a00;padding:10px 14px;border-radius:12px;font-family:inherit;font-size:.95rem;z-index:99999;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.08)';
    document.body.appendChild(d);
  }
  d.textContent = 'الصوت مش محفوظ على الجهاز — نزّل حزمة الصوت واستوردها الأول.';
  clearTimeout(window.__libmsgT);
  window.__libmsgT = setTimeout(function () { if (d && d.parentNode) d.parentNode.removeChild(d); }, 7000);
}, true);
