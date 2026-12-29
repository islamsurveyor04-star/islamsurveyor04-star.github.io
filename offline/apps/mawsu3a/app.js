/* ===== الموسوعة — دليل الكتب + المكتبة الصوتية ===== */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/\d/g, function (d) { return AR[+d]; }); }
  function num(n) { return ar(String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function store(k, v) {
    try { if (v === undefined) { var x = localStorage.getItem(k); return x ? JSON.parse(x) : null; } localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; }
  }

  /* ---------- أيقونات SVG (مش معتمدة على خط إيموجي) ---------- */
  var ICON = {
    pulse:'<path d="M3 12h4l2-5 3 10 2-5h7"/>',
    heart:'<path d="M12 20s-7-4.3-7-9a3.8 3.8 0 0 1 7-2.2A3.8 3.8 0 0 1 19 11c0 4.7-7 9-7 9z"/>',
    lungs:'<path d="M12 3.5v7"/><path d="M11 10.5c-2.6 0-4.6 2.2-4.6 5.6 0 2.7 1.2 4.4 2.9 4.4 1.5 0 2.4-1.1 2.4-2.8V10.5z"/><path d="M13 10.5c2.6 0 4.6 2.2 4.6 5.6 0 2.7-1.2 4.4-2.9 4.4-1.5 0-2.4-1.1-2.4-2.8V10.5z"/>',
    brain:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16"/><path d="M8.2 8.5c1.6-.9 3.3-.5 3.8 1.2.4 1.4 1.9 1.9 3.8 1.1M8.2 15.5c1.6.9 3.3.5 3.8-1.2.4-1.4 1.9-1.9 3.8-1.1"/>',
    stomach:'<path d="M9 3.5v6c0 2.8 1.8 4 4 4 3 0 5 2 5 4.6S16 22 13 22h-1c-4.2 0-7-3-7-7.2V3.5"/>',
    droplet:'<path d="M12 3c3.2 4 5 6.2 5 9a5 5 0 0 1-10 0c0-2.8 1.8-5 5-9z"/>',
    scale:'<path d="M12 4v16"/><path d="M5 8h14"/><path d="M5 8l-3 6h6z"/><path d="M19 8l-3 6h6z"/>',
    bone:'<path d="M8 16l8-8"/><circle cx="6" cy="14" r="2.2"/><circle cx="8" cy="18" r="2.2"/><circle cx="18" cy="10" r="2.2"/><circle cx="16" cy="6" r="2.2"/>',
    blood:'<path d="M12 3c3.2 4 5 6.2 5 9a5 5 0 0 1-10 0c0-2.8 1.8-5 5-9z"/><path d="M12 11v5M9.5 13.5h5"/>',
    bandage:'<rect x="2.5" y="8" width="19" height="8" rx="4" transform="rotate(-30 12 12)"/><circle cx="12" cy="12" r="1.2"/>',
    cloud:'<path d="M7 18h9a4 4 0 0 0 .5-8A5.5 5.5 0 0 0 6.1 11.5 3.5 3.5 0 0 0 7 18z"/>',
    rain:'<path d="M7 15h9a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 7 9.5 3.2 3.2 0 0 0 7 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',
    sofa:'<path d="M4 12V9a2 2 0 0 1 4 0v3"/><path d="M20 12V9a2 2 0 0 0-4 0v3"/><rect x="4" y="12" width="16" height="6" rx="2"/><path d="M6 18v2M18 18v2"/>',
    user:'<circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5"/>',
    puzzle:'<path d="M10 4h3a2 2 0 0 1 0 4h-.5v3H16v-.5a2 2 0 0 1 4 0V14a2 2 0 0 1-4 0v-.5h-3.5V17H13a2 2 0 0 1 0 4H8a2 2 0 0 1 0-4h.5v-3.5H6a2 2 0 0 1-2-2V9h.5A2 2 0 0 1 6.5 5"/>',
    book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H12v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H12v16h5.5A2.5 2.5 0 0 1 20 21z"/>',
    syringe:'<path d="M14 4l6 6"/><path d="M17 7l-9 9-3 1 1-3 9-9z"/><path d="M11 9l4 4"/>',
    pill:'<rect x="3" y="9" width="18" height="7" rx="3.5" transform="rotate(-45 12 12)"/><path d="M9.5 9.5l5 5"/>',
    baby:'<circle cx="12" cy="9" r="4"/><path d="M6 20c1-3 3.4-4.5 6-4.5s5 1.5 6 4.5"/>',
    leaf:'<path d="M20 4c-8 0-14 4-14 10a5 5 0 0 0 5 5c6 0 9-6 9-15z"/><path d="M5 20c2-6 6-9 11-11"/>',
    globe:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c3 3.5 3 13.5 0 17-3-3.5-3-13.5 0-17z"/>',
    ribbon:'<path d="M12 3l3 5-3 3-3-3z"/><path d="M12 11v10"/><path d="M9 21l3-4 3 4"/>',
    moon:'<path d="M20 14a8 8 0 1 1-9-11 6.5 6.5 0 0 0 9 11z"/>',
    candle:'<path d="M12 3c1.5 2 2 3 2 4a2 2 0 0 1-4 0c0-1 .5-2 2-4z"/><rect x="8" y="11" width="8" height="10" rx="1.5"/>',
    columns:'<path d="M3 9l9-5 9 5z"/><path d="M5 9v9M9.5 9v9M14.5 9v9M19 9v9"/><path d="M3 21h18"/>',
    bug:'<ellipse cx="12" cy="13" rx="4" ry="6"/><path d="M12 7V4M8 9L5 7M16 9l3-2M8 13H4M16 13h4M8 17l-3 2M16 17l3 2"/>',
    lotus:'<path d="M12 4c2 3 2 6 0 9-2-3-2-6 0-9z"/><path d="M5 10c3 0 5 2 6 5-3 0-6-2-6-5z"/><path d="M19 10c-3 0-5 2-6 5 3 0 6-2 6-5z"/><path d="M4 16c4 3 12 3 16 0"/>',
    gear:'<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M18.4 5.6l-2 2M7.6 16.4l-2 2"/>',
    divide:'<path d="M5 12h14"/><circle cx="12" cy="7" r="1.4"/><circle cx="12" cy="17" r="1.4"/>',
    briefcase:'<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/><path d="M3 12h18"/>',
    sprout:'<path d="M12 21v-8"/><path d="M12 13c0-4 3-6 7-6 0 4-3 6-7 6z"/><path d="M12 15c0-3-2.5-5-6-5 0 3 2.5 5 6 5z"/>',
    scroll:'<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 0 2 2H8a2 2 0 0 1-2-2z"/><path d="M6 4a2 2 0 0 0-2 2v1h4"/><path d="M9 8h7M9 12h7"/>',
    flask:'<path d="M9 3h6"/><path d="M10 3v6L5 19a2 2 0 0 0 1.8 2h10.4A2 2 0 0 0 19 19l-5-10V3"/><path d="M7.5 15h9"/>',
    code:'<path d="M9 8l-4 4 4 4"/><path d="M15 8l4 4-4 4"/>',
    star:'<path d="M12 4l2.4 5 5.6.8-4 4 1 5.6L12 16.8 7 19.4l1-5.6-4-4 5.6-.8z"/>',
    body:'<circle cx="12" cy="5" r="2.2"/><path d="M12 7.5v6"/><path d="M8 10h8"/><path d="M12 13.5l-3 7M12 13.5l3 7"/>',
    folder:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h6a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    file:'<path d="M6 3h7l5 5v13H6z"/><path d="M13 3v5h5"/>',
    dot:'<circle cx="12" cy="12" r="3"/>'
  };
  function ico(k) {
    var p = ICON[k] || ICON.dot;
    return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>';
  }
  var CHEV = '<svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6l-6 6 6 6"/></svg>';

  function kb(n) {
    if (!n) return '';
    if (n >= 1048576) return ar((n / 1048576).toFixed(1)) + ' م.ب';
    return ar(Math.round(n / 1024)) + ' ك.ب';
  }

  /* ---------- بذر المكتبة الصوتية من التسجيلات الموجودة على الموقع ---------- */
  function seedAudio() {
    fetch('audio/index.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d || !d.books || !d.books.length) return;
      var gone = store('enc.audio.del') || [];
      var ch = false;
      d.books.forEach(function (b) {
        if (gone.indexOf(b.i) > -1) return;
        if (AUDIO.some(function (x) { return x.i === b.i; })) return;
        AUDIO.push({ i: b.i, t: b.t, a: b.a || '', u: b.u || '', c: b.c || 0, dur: b.dur || 0, sec: b.sec || 'كتب مختارة', lang: b.lang || 'ar', at: Date.now() });
        ch = true;
      });
      if (ch) { store('enc.audio', AUDIO); paintBadge(); if (location.hash.indexOf('/audio') > -1) renderAudio(); }
    }).catch(function () { });
  }

  /* ---------- المظهر: فاتح دايماً (مفيش وضع غامق) ---------- */
  try { document.documentElement.dataset.theme = 'light'; document.documentElement.style.colorScheme = 'only light'; } catch (e) { }
  try { var _mt = document.querySelector('meta[name=theme-color]'); if (_mt) _mt.setAttribute('content', '#f4f6fa'); } catch (e) { }

  /* ---------- شريط المكتبة + التثبيت ---------- */
  var libbar = $('#libbar'), libback = $('#libback'), installBtn = $('#installBtn');
  var params = new URLSearchParams(location.search);
  if (libbar) libbar.hidden = false;
  if (libback) libback.hidden = !params.has('lib');
  var deferred = null, standalone = false;
  try { standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { }
  addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferred = e;
    if (!standalone && installBtn) installBtn.hidden = false;
  });
  if (installBtn) installBtn.addEventListener('click', function () {
    if (deferred) { deferred.prompt(); deferred = null; installBtn.hidden = true; return; }
    toast('من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية»');
  });
  if (!standalone) setTimeout(function () { if (!deferred && installBtn) installBtn.hidden = false; }, 1200);

  /* ---------- توست ---------- */
  var toastEl = $('#toast'), toastT = null;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 2600);
  }

  /* ---------- البيانات ---------- */
  var TREE = null, CACHE = {}, AUDIO = store('enc.audio') || [];
  var FULL = {};   // كتب ليها قراءة كاملة مسجلة (صور صفحات + صوت)
  (function () {
    fetch('audio/full/index.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      (d && d.books || []).forEach(function (x) { FULL[x.i || x] = x; });
      if (location.hash.indexOf('/b/') > -1) { try { route(); } catch (e) { } }
    }).catch(function () { });
  })();
  var SORT = store('enc.sort') || 'hot';
  var SORTS = [['hot', 'الأشهر'], ['new', 'الأحدث'], ['abc', 'أبجديًا']];
  function sortBooks(list) {
    var a = list.slice();
    if (SORT === 'new') a.sort(function (x, y) { return (y.y || 0) - (x.y || 0); });
    else if (SORT === 'abc') a.sort(function (x, y) { return (x.t || '').localeCompare(y.t || '', 'ar'); });
    else a.sort(function (x, y) {
      var r = (y.r || 0) - (x.r || 0);
      if (r) return r;
      var l = (x.lang === 'ar' ? 0 : 1) - (y.lang === 'ar' ? 0 : 1);
      if (l) return l;
      return (y.y || 0) - (x.y || 0);
    });
    return a;
  }

  function loadTree() {
    if (TREE) return Promise.resolve(TREE);
    return fetch('data/tree.json').then(function (r) { return r.json(); }).then(function (t) { TREE = t; return t; });
  }
  function loadSection(id) {
    if (CACHE[id]) return Promise.resolve(CACHE[id]);
    return fetch('data/' + id + '.json').then(function (r) { return r.json(); }).then(function (d) {
      return fetch('data/syn/' + id + '.json').then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }).then(function (syn) {
        (function walk(ns) {
          for (var i = 0; i < ns.length; i++) {
            var g = ns[i].g || [];
            for (var j = 0; j < g.length; j++) { if (syn[g[j].i]) g[j].syn = syn[g[j].i]; }
            if (ns[i].kids) walk(ns[i].kids);
          }
        })(d.kids || []);
        CACHE[id] = d; return d;
      });
    });
  }

  /* ---------- المكتبة الصوتية ---------- */
  function loadAllSections() {
    return loadTree().then(function (t) {
      return Promise.all((t.sections || []).map(function (s) {
        return loadSection(s.id).catch(function () { return null; });
      }));
    });
  }
  var SYNMAP = {};
  function openWsum(id) {
    var box = $('#wsum'); if (!box) return;
    if (!box.hidden) { box.hidden = true; var tg = $('#wsumTag'); if (tg) tg.textContent = 'اقرأ'; return; }
    var show = function (t) {
      box.innerHTML = '<b>ملخص مكتوب</b><p>' + esc(t) + '</p>';
      box.hidden = false;
      var tg2 = $('#wsumTag'); if (tg2) tg2.textContent = 'اقفل';
      box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    };
    if (SYNMAP[id] && !inAudio(id)) { show(SYNMAP[id]); return; }
    box.hidden = false; box.textContent = 'بنجيب الملخص…';
    fetch('audio/books/' + id + '/index.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var t = d && d.pages && d.pages[0] && d.pages[0].text;
      if (t) { SYNMAP[id] = t; show(t); } else { box.textContent = 'مفيش ملخص مكتوب للكتاب ده لسه.'; }
    }).catch(function () { box.textContent = 'مفيش ملخص مكتوب للكتاب ده لسه.'; });
  }
  function inAudio(id) { return AUDIO.some(function (b) { return b.i === id; }); }
  function addAudio(book, secT) {
    if (inAudio(book.i)) return;
    AUDIO.push({ i: book.i, t: book.t, a: book.a, u: book.u, c: book.c, src: book.src, lang: book.lang, sec: secT || '', at: Date.now() });
    store('enc.audio', AUDIO); paintBadge();
  }
  function paintBadge() {
    var b = $('#audioBadge');
    if (!b) return;
    if (AUDIO.length) { b.hidden = false; b.textContent = ar(AUDIO.length); } else { b.hidden = true; }
  }

  /* ---------- اسمع الملخص: صوت عربي من الجهاز ---------- */
  var SPK = { btn: null };
  function arVoice() {
    try {
      var vs = window.speechSynthesis.getVoices() || [];
      for (var i = 0; i < vs.length; i++) { if (/^ar/i.test(vs[i].lang || '')) return vs[i]; }
    } catch (e) { }
    return null;
  }
  function spkReset(btn) {
    if (!btn) return;
    btn.textContent = '🔊 اسمع الملخص'; btn.dataset.on = '';
    if (SPK.btn === btn) SPK.btn = null;
  }
  function speakToggle(btn) {
    try {
      if (!('speechSynthesis' in window)) { toast('المتصفح ده ما بيدعمش القراءة الصوتية'); return; }
      var txt = btn.getAttribute('data-txt') || '';
      if (btn.dataset.on === '1') {
        if (window.speechSynthesis.paused) { window.speechSynthesis.resume(); btn.textContent = '⏸ وقّف الملخص'; return; }
        window.speechSynthesis.pause(); btn.textContent = '▶ كمّل الملخص'; return;
      }
      window.speechSynthesis.cancel();
      if (SPK.btn && SPK.btn !== btn) spkReset(SPK.btn);
      if (!txt) { toast('مفيش ملخص للكتاب ده'); return; }
      btn.dataset.on = '1'; btn.textContent = '⏸ وقّف الملخص'; SPK.btn = btn;
      var u = new SpeechSynthesisUtterance(txt);
      u.lang = 'ar-EG'; u.rate = 1; u.pitch = 1;
      var v = arVoice(); if (v) u.voice = v;
      u.onend = function () { spkReset(btn); };
      u.onerror = function () { spkReset(btn); };
      btn.dataset.on = '1'; btn.textContent = '⏸ وقّف الملخص'; SPK.btn = btn;
      window.speechSynthesis.speak(u);
    } catch (e) { toast('تعذّر تشغيل الصوت'); }
  }

  /* ---------- رسم الكارت ---------- */
  function cover(b) {
    if (!b.c || String(b.c).indexOf('/') < 0) return '';
    return '<img loading="lazy" decoding="async" src="' + esc(b.c) + '" alt="غلاف ' + esc(b.t) + '">';
  }
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.tagName === 'IMG' && t.closest && t.closest('.cov')) {
      var cov = t.closest('.cov');
      cov.innerHTML = '<span class="ph">' + esc(cov.getAttribute('data-ph') || '؟') + '</span>';
    }
  }, true);

  function coverBox(b) {
    var ph = esc((b.t || '؟').trim().charAt(0));
    if (b.lang === 'en') {
      return '<div class="cov tile"><span class="tl">' + esc((b.t || '').split(' ').slice(0, 3).join(' ')) + '</span><small>' + esc(b.src || '') + '</small></div>';
    }
    var cv = cover(b);
    if (!cv) cv = '<span class="ph">' + ph + '</span>';
    return '<div class="cov" data-ph="' + ph + '">' + cv + '</div>';
  }
  function bookCard(b, secT) {
    var added = inAudio(b.i);
    var tags = [];
    if (b.y) tags.push('<span class="tag">' + ar(b.y) + '</span>');
    if (b.w) tags.push('<span class="tag">' + num(b.w) + ' كلمة</span>');
    if (b.s) tags.push('<span class="tag">' + kb(b.s) + '</span>');
    tags.push(b.lang === 'en' ? '<span class="tag warn">إنجليزي</span>' : '<span class="tag acc">عربي</span>');
    if (b.src) tags.push('<span class="tag">' + esc(b.src) + '</span>');
    return '<article class="book" data-book="' + esc(b.i) + '" data-open="' + esc(b.i) + '" style="cursor:pointer">' +
      coverBox(b) +
      '<div class="bd">' +
        '<h3 class="bt">' + esc(b.t) + '</h3>' +
        ((b.ot || b.tr) ? '<p class="borig">' + (b.ot ? 'الأصل: ' + esc(b.ot) + (b.oy ? ' (' + esc(String(b.oy)) + ')' : '') : '') + (b.oa ? ' · ' + esc(b.oa) : '') + (b.tr ? ' · ترجمة: ' + esc(b.tr) + (b.ty ? ' (' + esc(String(b.ty)) + ')' : '') : '') + '</p>' : '') +
        (b.a ? '<p class="ba">' + esc(b.a) + '</p>' : '') +
        '<div class="bm">' + tags.join('') + '</div>' +
        (b.syn ? '<p class="syn">' + esc(b.syn) + '</p><button class="more" data-more="1">المزيد</button>' : '') +
        '<div class="acts">' +
          (inAudio(b.i) ? '<button class="btn primary small" data-play="' + esc(b.i) + '">▶ اسمع ملخص الكتاب</button>' : '') +
          '<button class="btn ghost small" data-speak="' + esc(b.i) + '" data-txt="' + esc((b.syn || b.d || ((b.t || '') + (b.a ? ' — ' + b.a : ''))).slice(0, 900)) + '">🔊 اسمع الملخص</button>' +
          '<button class="btn primary" data-add="' + esc(b.i) + '"' + (added ? ' data-added="1"' : '') + '>' +
            (added ? '✓ في المكتبة الصوتية' : 'اعمل الكتاب الصوتي') +
          '</button>' +
          (b.wv ? '<a class="btn ghost small" href="' + esc(b.wv) + '" target="_blank" rel="noopener">نسخة ويب</a>' : '') +
          (b.u ? '<a class="btn ghost small" href="' + esc(b.u) + '" target="_blank" rel="noopener">📄 حمّل PDF</a>' : '') +
        '</div>' +
      '</div></article>';
  }

  /* ---------- الشاشات ---------- */
  var view = $('#view');
  function setTabs(which) {
    [].forEach.call(document.querySelectorAll('.tab'), function (t) {
      t.classList.toggle('on', t.dataset.nav === which);
    });
  }

  function renderHome() {
    setTabs('guide');
    loadTree().then(function (t) {
      var secs = t.sections.filter(function (s) { return s.n > 0; });
      var soon = t.sections.filter(function (s) { return !s.n; });
      var h = '<h2 class="h">الأقسام <span class="cnt">' + ar(t.total) + ' كتاب</span></h2><div class="secs">';
      secs.forEach(function (s) {
        h += '<button class="sec" data-sec="' + esc(s.id) + '"><span class="ico">' + ico(s.ico) + '</span>' +
          '<span class="st"><b>' + esc(s.t) + '</b><small>' + ar(s.n) + ' كتاب · ' + ar((s.subs || []).length) + ' فرع</small></span>' +
          '</span>' + CHEV + '</button>';
      });
      h += '</div>';
      if (soon.length) {
        h += '<p class="note soft">جاهز دلوقتي: ' + esc(secs.map(function (s) { return s.t; }).join(' · ')) +
          '. باقي الأقسام (' + esc(soon.map(function (s) { return s.t; }).join(' · ')) + ') بعد ما توافق على الشكل.</p>';
      }
      h += '<p class="note">كل الكتب هنا مجانية وقانونية من ناشرها: مؤسسة هنداوي (صفحات) وOpenStax. مفيش كتاب مقرصن، والتحميل من رابط المصدر الأصلي.</p>';
      view.innerHTML = h;
      view.scrollIntoView({ block: 'start' });
      window.scrollTo(0, 0);
    });
  }

  function findNode(nodes, id) {
    for (var i = 0; i < nodes.length; i++) {
      if (nodes[i].id === id) return nodes[i];
      if (nodes[i].kids) { var f = findNode(nodes[i].kids, id); if (f) return f; }
    }
    return null;
  }
  function pathTo(nodes, id, trail) {
    trail = trail || [];
    for (var i = 0; i < nodes.length; i++) {
      var t2 = trail.concat([nodes[i]]);
      if (nodes[i].id === id) return t2;
      if (nodes[i].kids) { var f = pathTo(nodes[i].kids, id, t2); if (f) return f; }
    }
    return null;
  }

  function renderSection(secId, nodeId) {
    setTabs('guide');
    Promise.all([loadTree(), loadSection(secId)]).then(function (res) {
      var sec = res[0].sections.filter(function (s) { return s.id === secId; })[0];
      var data = res[1];
      if (!sec || !data) { renderHome(); return; }
      var nodes = data.kids || [];
      var trail = nodeId ? pathTo(nodes, nodeId) : [];
      var node = nodeId ? findNode(nodes, nodeId) : null;
      var h = '<div class="crumb"><button data-home="1">الأقسام</button><span class="sep">›</span>' +
        '<button data-sec="' + esc(secId) + '">' + esc(sec.t) + '</button>';
      (trail || []).forEach(function (n) {
        h += '<span class="sep">›</span><button data-sec="' + esc(secId) + '" data-node="' + esc(n.id) + '">' + esc(n.t) + '</button>';
      });
      h += '</div>';

      if (!node) {
        h += '<h2 class="h">' + ico(sec.ico) + ' ' + esc(sec.t) + ' <span class="cnt">' + ar(sec.n) + ' كتاب</span></h2>';
        h += '<div class="secs">';
        nodes.forEach(function (n) {
          h += '<button class="sec" data-sec="' + esc(secId) + '" data-node="' + esc(n.id) + '"><span class="ico">' + ico(n.ico) + '</span>' +
            '<span class="st"><b>' + esc(n.t) + '</b><small>' + ar(n.n) + ' كتاب</small></span></span>' + CHEV + '</button>';
        });
        h += '</div>';
        view.innerHTML = h; window.scrollTo(0, 0); return;
      }

      if (node.kids && node.kids.length) {
        h += '<h2 class="h">' + ico(node.ico) + ' ' + esc(node.t) + ' <span class="cnt">' + ar(node.n) + ' كتاب</span></h2><div class="secs">';
        node.kids.forEach(function (n) {
          h += '<button class="sec" data-sec="' + esc(secId) + '" data-node="' + esc(n.id) + '"><span class="ico">' + ico(n.ico) + '</span>' +
            '<span class="st"><b>' + esc(n.t) + '</b><small>' + ar(n.n) + ' كتاب</small></span></span>' + CHEV + '</button>';
        });
        h += '</div>';
        view.innerHTML = h; window.scrollTo(0, 0); return;
      }

      // أوراق الكتب
      var books = sortBooks(node.g || []);
      h += '<h2 class="h">' + ico(node.ico) + ' ' + esc(node.t) + ' <span class="cnt">' + ar(books.length) + ' كتاب</span></h2>';
      h += '<div class="chips">' + SORTS.map(function (s) {
        return '<button class="chip' + (SORT === s[0] ? ' on' : '') + '" data-sort="' + s[0] + '">' + s[1] + '</button>';
      }).join('') + '</div>';
      h += '<div id="books">' + books.map(function (b) { return bookCard(b, sec.t); }).join('') + '</div>';
      if (node.note) h += '<p class="note soft">' + esc(node.note) + '</p>';
      view.innerHTML = h; window.scrollTo(0, 0);
    });
  }

  /* ---------- البحث ---------- */
  var qEl = $('#q'), qT = null;
  if (qEl) qEl.addEventListener('input', function () {
    var q = qEl.value.trim();
    clearTimeout(qT);
    if (q.length < 2) { if (!location.hash || location.hash === '#/' || location.hash === '') renderHome(); else route(); return; }
    qT = setTimeout(function () { doSearch(q); }, 220);
  });
  function allBooks() {
    return loadTree().then(function (t) {
      return Promise.all(t.sections.filter(function (s) { return s.n > 0; }).map(function (s) { return loadSection(s.id); }))
        .then(function (sections) {
          var out = [];
          sections.forEach(function (sec) {
            (function walk(nodes, secT) {
              (nodes || []).forEach(function (n) {
                if (n.g) n.g.forEach(function (b) { out.push({ b: b, sec: secT, cat: n.t }); });
                if (n.kids) walk(n.kids, secT);
              });
            })(sec.kids, sec.t);
          });
          return out;
        });
    });
  }
  function doSearch(q) {
    setTabs('guide');
    allBooks().then(function (list) {
      var qq = q.toLowerCase();
      var hits = list.filter(function (x) {
        return (x.b.t || '').toLowerCase().indexOf(qq) >= 0 || (x.b.a || '').toLowerCase().indexOf(qq) >= 0 || (x.b.syn || '').toLowerCase().indexOf(qq) >= 0;
      });
      var h = '<div class="crumb"><button data-home="1">الأقسام</button><span class="sep">›</span><span>بحث: ' + esc(q) + '</span></div>';
      h += '<h2 class="h">النتائج <span class="cnt">' + ar(hits.length) + ' كتاب</span></h2>';
      h += hits.length ? hits.map(function (x) { return bookCard(x.b, x.sec); }).join('') : '<p class="empty">مفيش كتاب بالاسم ده. جرّب كلمة تانية.</p>';
      view.innerHTML = h; window.scrollTo(0, 0);
    });
  }

  /* ---------- المكتبة الصوتية ---------- */
  function renderAudio() {
    setTabs('audio');
    paintBadge();
    var h = '<h2 class="h">المكتبة الصوتية <span class="cnt">' + ar(AUDIO.length) + ' كتاب</span></h2>';
    if (!AUDIO.length) {
      h += '<p class="empty">لسه فاضية. من «دليل الكتب» دوس على «🎧 اعمل الكتاب الصوتي» جنب أي كتاب، وهيتحوّل هنا بنفس تصنيفه.</p>';
    } else {
      var bySec = {};
      AUDIO.forEach(function (b) { (bySec[b.sec || 'كتب مختارة'] = bySec[b.sec || 'كتب مختارة'] || []).push(b); });
      Object.keys(bySec).forEach(function (secT) {
        h += '<h3 class="h">' + esc(secT) + ' <span class="cnt">' + ar(bySec[secT].length) + '</span></h3>';
        bySec[secT].forEach(function (b) {
          h += '<article class="book" data-audio="' + esc(b.i) + '">' +
            coverBox(b) +
            '<div class="bd"><h3 class="bt">' + esc(b.t) + '</h3>' +
            '<p class="ba">' + esc(b.a || '') + '</p>' +
            '<div class="bm">' + (b.c ? '<span class="tag">' + ar(b.c) + ' مقطع</span>' : '') + (b.dur ? '<span class="tag">' + ar(Math.round(b.dur / 60)) + ' دقيقة</span>' : '') +
            '<span class="tag warn" data-state="' + esc(b.i) + '">قيد التجهيز</span>' +
            (b.lang === 'en' ? '<span class="tag">إنجليزي</span>' : '') + '</div>' +
            '<div class="acts">' +
              '<button class="btn ghost small" data-play="' + esc(b.i) + '">افتح المشغّل</button>' +
              (b.u ? '<a class="btn ghost small" href="' + esc(b.u) + '" target="_blank" rel="noopener">PDF الأصلي</a>' : '') +
              '<button class="btn ghost small" data-del="' + esc(b.i) + '">شيل</button>' +
            '</div></div></article>';
        });
      });
      h += '<p class="note soft">الصوت بيتولّد برّه على دفعات لكل كتاب لوحده. الكتاب اللي لسه مش متولّد مكتوب عليه «قيد التجهيز»، وأول ما ملفاته توصل بيفتح المشغّل صفحة بصفحة.</p>';
    }
    view.innerHTML = h; window.scrollTo(0, 0);
    AUDIO.forEach(function (b) { probeAudio(b.i); });
  }

  var SUMIDS = ["h73592460", "h84057509", "h53174061", "h53040907", "h72073684", "o372f6652c9", "h71716470", "oa30b8a53bf", "h68096209", "h41740246", "h20618509", "h39792838", "oa9052fed30", "oecfaa6f286", "ofba6dd2184", "h39571313", "h38069095", "h68050471", "h19595390", "h85948029", "h42941753", "h61839359", "h59583793", "h71759246", "h92504085"];
  function adir(id) {
    if (SUMIDS.indexOf(id) > -1) return 'audio/books/' + id + '/';
    var a = AUDIO.filter(function (x) { return x.i === id; })[0];
    if (a && a.sec === 'ملخصات مسموعة') return 'audio/books/' + id + '/';
    return 'audio/' + id + '/';
  }

  function isSumBook(id) { return adir(id).indexOf('audio/books/') === 0; }
  function saveLabel() { return isSumBook(P.id) ? 'نزّل الملخص أوفلاين' : 'نزّل الشرح كله أوفلاين'; }

  function probeAudio(id) {
    fetch(adir(id) + 'index.json', { method: 'GET', cache: 'no-store' }).then(function (r) {
      var el = document.querySelector('[data-state="' + id + '"]');
      if (!el) return;
      if (r.ok) { el.textContent = 'جاهز ✓'; el.className = 'tag acc'; }
    }).catch(function () { });
  }

  /* ---------- المشغّل ---------- */
  var P = { pages: [], i: 0, id: '', meta: null, speed: 1, auto: false, clips: null, part: null };
  var au = $('#au') || document.createElement('audio');
  var SPEEDS = [1, 1.25, 1.5, 2];
  var CAN_OGG = (function () { try { var t = document.createElement('audio'); return !!(t.canPlayType && t.canPlayType('audio/ogg; codecs=opus')); } catch (e) { return false; } })();
  try { var sv = parseFloat(store('enc.speed')); if (SPEEDS.indexOf(sv) > -1) P.speed = sv; } catch (e) { }

  function applySpeed() { try { au.defaultPlaybackRate = P.speed; au.playbackRate = P.speed; } catch (e) { } }
  function savePos() {
    if (!P.id) return;
    store('enc.pos.' + P.id, { p: P.i, t: au.currentTime || 0 });
  }

  function renderPlayer(id) {
    setTabs('audio');
    var book = AUDIO.filter(function (b) { return b.i === id; })[0] || { i: id, t: 'كتاب', a: '' };
    P.id = id; P.i = 0; P.auto = false; P.part = null;
    view.innerHTML = '<div class="player">' +
      '<div class="phead"><button class="btn ghost small" data-audioback="1">→ المكتبة الصوتية</button></div>' +
      '<h2 class="h">' + esc(book.t) + '</h2>' +
      '<p class="ba">' + esc(book.a || '') + '</p>' +
      '<div id="pbody"><p class="empty">بنجيب الصفحات…</p></div></div>';
    window.scrollTo(0, 0);
    fetch(adir(id) + 'index.json', { cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('no');
      return r.json();
    }).then(function (m) {
      P.meta = m; P.pages = m.pages || [];
      if (m && m.t && (!book.t || book.t === 'كتاب')) {
        book.t = m.t;
        var h2 = document.querySelector('#view h2'); if (h2) h2.textContent = m.t;
      }
      var pos = store('enc.pos.' + id);
      if (pos && typeof pos.p === 'number' && pos.p < P.pages.length) P.i = pos.p;
      paintPlayer(book, m);
    }).catch(function () {
      $('#pbody').innerHTML =
        '<p class="pending">قيد التجهيز</p>' +
        '<p class="note soft">الكتاب ده اتسجل في المكتبة الصوتية، والصوت بتاعه لسه بيتولّد. أول ما صفحاته وملفاته الصوتية تتحط في <code dir="ltr">audio/' + esc(id) + '/</code> المشغّل بيفتح هنا تلقائيًا بنفس نظام بصائر: صفحة صفحة، سرعة، وآخر موضع.</p>' +
        (book.u ? '<p><a class="btn primary" href="' + esc(book.u) + '" target="_blank" rel="noopener">⬇ PDF الأصلي</a></p>' : '');
    });
  }

  function paintPlayer(book, m) {
    var body = $('#pbody');
    body.innerHTML =
      '<div class="frame"><img id="pimg" alt="" width="800" height="1131" decoding="async"></div>' +
      '<p class="note soft" id="noimg" hidden>الكتاب ده مش فيه صور صفحات في المكتبة — اسمع الشرح من الأزرار تحت.</p>' +
      '<div class="pager"><button id="prev" type="button">الصفحة السابقة</button>' +
        '<span class="count" id="count"></span>' +
        '<button id="next" type="button">الصفحة التالية</button></div>' +
      '<div class="jump"><input id="jumpn" type="number" inputmode="numeric" min="1" placeholder="رقم الصفحة" aria-label="رقم الصفحة">' +
        '<button id="jump" type="button">روح لصفحة</button></div>' +
      '<div class="clips" id="clips"></div>' +
      '<div class="speed" id="speed"><span class="slab">' + (isSumBook(P.id) ? 'سرعة الملخص' : 'سرعة الشرح') + '</span>' +
        SPEEDS.map(function (s) { return '<button type="button" data-sp="' + s + '">' + s + '×</button>'; }).join('') + '</div>' +
      '<div class="bar"><span id="prog"></span></div>' +
      '<div class="meta" id="pmeta"></div>' +
      '<p class="ptext" id="ptext"></p>' +
      '<div id="pexp"></div>' +
      '<button class="save" id="save" type="button">' + saveLabel() + '</button>' +
      '<p class="meta" id="savenote"></p>' +
      '<p class="foot">' + esc(book.u ? 'المصدر: ' + (book.src || '') : '') + '</p>';

    var isSum = isSumBook(P.id);
    if (isSum) {
      ['.pager', '.jump'].forEach(function (sel) {
        var el = document.querySelector('#pbody ' + sel);
        if (el && el.parentNode) el.parentNode.removeChild(el);
      });
    }
    var img = $('#pimg'), countEl = $('#count'), clipsEl = $('#clips'), textEl = $('#ptext'), expEl = $('#pexp'),
      metaEl = $('#pmeta'), prog = $('#prog'), jumpn = $('#jumpn'), noteEl = $('#savenote');

    function page() { return P.pages[P.i] || {}; }
    function srcFor(p, part) {
      if (!p) return '';
      if (part && p.c && p.c[part]) return adir(P.id) + p.c[part];
      if (p.o && CAN_OGG) return adir(P.id) + p.o;
      if (p.a) return adir(P.id) + p.a;
      return '';
    }
    function paintClips() {
      var p = page();
      if (p.c) {
        var L = { first: 'أول الصفحة', mid: 'نص الصفحة', last: 'آخر الصفحة' };
        clipsEl.innerHTML = ['first', 'mid', 'last'].map(function (k) {
          return '<button class="clip" type="button" data-pos="' + k + '"><span class="ic">▶</span><span>' + L[k] + '</span></button>';
        }).join('');
      } else if (p.a) {
        clipsEl.innerHTML = '<button class="clip" type="button" data-pos="" style="grid-column:1/-1"><span class="ic">▶</span><span>' + (isSum ? 'اسمع الملخص' : 'اسمع شرح الصفحة') + '</span></button>';
      } else {
        clipsEl.innerHTML = '<p class="pending" style="grid-column:1/-1">الصوت بيتجهز</p>';
      }
    }
    function paint() {
      img = $('#pimg') || img; countEl = $('#count') || countEl; clipsEl = $('#clips') || clipsEl;
      textEl = $('#ptext') || textEl; expEl = $('#pexp') || expEl; metaEl = $('#pmeta') || metaEl;
      prog = $('#prog') || prog; jumpn = $('#jumpn') || jumpn; noteEl = $('#savenote') || noteEl;
      var p = page();
      if (p.img) { img.src = adir(P.id) + p.img; img.alt = 'صفحة ' + ar(P.i + 1); if (img.parentNode) img.parentNode.style.display = ''; }
      else { img.removeAttribute('src'); if (img.parentNode) img.parentNode.style.display = 'none'; }
      var noimgEl = $('#noimg'); if (noimgEl) noimgEl.hidden = !!(p.img || p.text);
      if (countEl) countEl.textContent = ar(P.i + 1) + ' / ' + ar(P.pages.length);
      if ($('#prev')) $('#prev').disabled = P.i <= 0;
      if ($('#next')) $('#next').disabled = P.i >= P.pages.length - 1;
      if (jumpn) { jumpn.max = P.pages.length; jumpn.placeholder = 'رقم الصفحة (١–' + ar(P.pages.length) + ')'; }
      textEl.textContent = p.text || '';
      textEl.hidden = !p.text;
      expEl.innerHTML = p.ex ? '<div class="pexp"><b>الشرح بالمصري</b>' + esc(p.ex) + '</div>' : '';
      metaEl.textContent = (p.dur ? (isSum ? 'مدة الملخص ' : 'مدة الشرح ') + ar(Math.round(p.dur)) + ' ثانية' : '');
      paintClips();
      prog.style.width = '0%';
      [].forEach.call(document.querySelectorAll('#speed button'), function (b) {
        b.classList.toggle('on', parseFloat(b.dataset.sp) === P.speed);
      });
    }
    function go(n, play) {
      if (n < 0 || n >= P.pages.length) return;
      au.pause(); P.i = n; P.part = null; paint(); savePos();
      if (play) start();
    }
    function start(part) {
      var p = page();
      if (part !== undefined) P.part = part || null;
      var u = srcFor(p, P.part || undefined);
      if (!u) { toast('الصوت لسه بيتجهز'); return; }
      if (au.getAttribute('src') !== u) au.src = u;
      P.adv = false;
      applySpeed();
      au.play().catch(function () { });
      P.auto = true;
      [].forEach.call(($('#clips') || clipsEl).querySelectorAll('.clip'), function (b) {
        b.classList.toggle('on', b.dataset.pos === (P.part || ''));
      });
    }
    P.clipClick = function (b) {
      if (!b) return;
      if (b.classList.contains('on')) { au.pause(); b.classList.remove('on'); return; }
      start(b.dataset.pos || undefined);
    };
    $('#speed').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      P.speed = parseFloat(b.dataset.sp); store('enc.speed', P.speed); applySpeed();
      [].forEach.call(document.querySelectorAll('#speed button'), function (x) { x.classList.toggle('on', parseFloat(x.dataset.sp) === P.speed); });
    });
    if ($('#prev')) $('#prev').addEventListener('click', function () { go(P.i - 1, false); });
    if ($('#next')) $('#next').addEventListener('click', function () { go(P.i + 1, false); });
    if ($('#jump')) $('#jump').addEventListener('click', function () {
      var n = parseInt(jumpn.value, 10);
      if (n >= 1 && n <= P.pages.length) go(n - 1, false); else toast('اكتب رقم صفحة من ١ لـ ' + ar(P.pages.length));
    });
    au.addEventListener('timeupdate', function () {
      if (au.duration) prog.style.width = Math.min(100, (au.currentTime / au.duration) * 100) + '%';
      savePos();
    });
    au.addEventListener('loadedmetadata', applySpeed);
    function advance() {
      if (P.adv) return;
      P.adv = true;
      [].forEach.call(($('#clips') || clipsEl).querySelectorAll('.clip'), function (b) { b.classList.remove('on'); });
      if (!P.auto) { P.adv = false; return; }
      var p = page();
      if (p.c) {
        var order = ['first', 'mid', 'last'];
        var idx = order.indexOf(P.part || 'first');
        if (idx > -1 && idx < order.length - 1) { P.part = order[idx + 1]; paint(); start(P.part); return; }
      }
      if (P.i < P.pages.length - 1) {
        P.i++; paint(); P.part = (page().c ? 'first' : null); start(P.part);
      } else { P.auto = false; }
    }
    au.addEventListener('ended', advance);
    au.addEventListener('timeupdate', function () {
      if (!P.auto || au.paused) return;
      if (!au.duration || !isFinite(au.duration)) return;
      if (au.currentTime >= au.duration - 0.35) advance();
    });
    var saveAbort = null;
    $('#save').addEventListener('click', function () {
      var btn = this;
      if (saveAbort) { saveAbort.abort(); return; }
      if (!('caches' in window)) { noteEl.textContent = 'المتصفح ده مش بيدعم الحفظ أوفلاين.'; return; }
      var ctrl = new AbortController(); saveAbort = ctrl;
      var stored = [];
      btn.textContent = '⏹ إلغاء الحفظ';
      noteEl.textContent = 'بنجهّز الحفظ…';
      caches.open('enc-audio').then(function (c) {
        var urls = [adir(P.id) + 'index.json'];
        P.pages.forEach(function (p) {
          if (p.img) urls.push(adir(P.id) + p.img);
          if (p.a) urls.push(adir(P.id) + p.a);
          if (p.o) urls.push(adir(P.id) + p.o);
          if (p.c) Object.keys(p.c).forEach(function (k) { urls.push(adir(P.id) + p.c[k]); });
        });
        var i = 0;
        function step() {
          if (ctrl.signal.aborted) return Promise.reject(new Error('cancel'));
          if (i >= urls.length) return Promise.resolve();
          var u = urls[i++];
          return fetch(u, { signal: ctrl.signal }).then(function (r) {
            if (!r.ok) throw new Error('HTTP ' + r.status);
            return c.put(u, r.clone());
          }).then(function () {
            stored.push(u);
            noteEl.textContent = 'اتحفظ ' + ar(stored.length) + ' من ' + ar(urls.length);
            return step();
          });
        }
        return step();
      }).then(function () {
        saveAbort = null; btn.textContent = saveLabel();
        noteEl.textContent = 'خلص: الكتاب محفوظ أوفلاين على الجهاز.';
      }).catch(function () {
        var aborted = ctrl.signal.aborted;
        saveAbort = null; btn.textContent = saveLabel();
        noteEl.textContent = aborted ? ('اتلغى الحفظ — اتمسح اللي نزل (' + ar(stored.length) + ' ملف)') : 'فشل الحفظ — جرّب تاني';
        if (aborted) { caches.open('enc-audio').then(function (c) { return Promise.all(stored.map(function (u) { return c.delete(u); })); }).catch(function () { }); }
      });
    });

    paint();
    if (P.pages.length && P.pages[P.i] && P.pages[P.i].a) start();
  }


  /* ---------- صفحة الكتاب ---------- */
  function renderBook(id) {
    setTabs('guide');
    var b = findBook(id);
    if (!b) {
      view.innerHTML = '<p class="empty">بنجهّز الكتاب…</p>'; window.scrollTo(0, 0);
      loadAllSections().then(function () {
        if (findBook(id)) { renderBook(id); return; }
        $('#view').innerHTML = '<p class="empty">مش لاقي الكتاب ده. <a href="#/">ارجع للدليل</a> وجرّب تاني.</p>';
      }).catch(function () {
        $('#view').innerHTML = '<p class="empty">مش لاقي الكتاب ده. <a href="#/">ارجع للدليل</a> وجرّب تاني.</p>';
      });
      return;
    }
    var rows = [];
    if (b.ot) rows.push(['العنوان الأصلي', b.ot + (b.oy ? ' (' + b.oy + ')' : '')]);
    if (b.oa) rows.push(['المؤلف الأصلي', b.oa]);
    if (b.tr) rows.push(['المترجم', b.tr + (b.ty ? ' (' + b.ty + ')' : '')]);
    if (b.a && b.a !== b.oa) rows.push(['المؤلف', b.a]);
    if (b.y) rows.push(['سنة النشر', String(b.y)]);
    if (b.pg) rows.push(['عدد الصفحات', ar(b.pg)]);
    if (b.isbn) rows.push(['ISBN', b.isbn]);
    if (b.src) rows.push(['المصدر', b.src]);
    if (b.s) rows.push(['حجم الملف', kb(b.s)]);
    var txt = b.syn || b.d || '';
    var h = '<div class="phead"><button class="btn ghost small" data-back="1">→ رجوع</button></div>' +
      '<article class="book bkfull" data-book="' + esc(b.i) + '">' + coverBox(b) +
      '<div class="bd"><h2 class="bt">' + esc(b.t) + '</h2>' +
      (b.ot || b.tr ? '<p class="borig">' + (b.ot ? 'الأصل: ' + esc(b.ot) + (b.oy ? ' (' + esc(String(b.oy)) + ')' : '') : '') + (b.oa ? ' · ' + esc(b.oa) : '') + (b.tr ? ' · ترجمة: ' + esc(b.tr) + (b.ty ? ' (' + esc(String(b.ty)) + ')' : '') : '') + '</p>' : '') +
      '<table class="bmeta">' + rows.map(function (r) { return '<tr><th>' + esc(r[0]) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>' +
      (txt ? '<p class="syn open">' + esc(txt) + '</p>' : '') +
      '<div class="tri">' +
        (FULL[b.i]
          ? '<button class="tbtn on" type="button" data-full="' + esc(b.i) + '"><b>🎧 اسمع الكتاب كامل</b><span>صور الصفحات + صوت، بيمشي لوحده</span></button>'
          : '<button class="tbtn off" type="button" disabled><b>🎧 اسمع الكتاب كامل</b><span>لسه — القراءة الكاملة مش جاهزة</span></button>') +
        (inAudio(b.i)
          ? '<button class="tbtn on" type="button" data-play="' + esc(b.i) + '"><b>🔊 ملخص صوتي</b><span>مسجل بجودة عالية</span></button>'
          : '<button class="tbtn on" type="button" data-speak="' + esc(b.i) + '" data-txt="' + esc((txt || b.t).slice(0, 900)) + '"><b>🔊 ملخص صوتي</b><span>بصوت الجهاز</span></button>') +
        (txt || inAudio(b.i)
          ? '<button class="tbtn on" type="button" data-wsum="' + esc(b.i) + '"><b>📄 ملخص مكتوب</b><span id="wsumTag">اقرأ</span></button>'
          : '<button class="tbtn off" type="button" disabled><b>📄 ملخص مكتوب</b><span>مفيش ملخص لسه</span></button>') +
      '</div>' +
      '<div class="wsum" id="wsum" hidden></div>' +
      '<div class="acts">' +
        (b.u ? '<a class="btn primary" href="' + esc(b.u) + '" target="_blank" rel="noopener">📄 حمّل PDF</a>' : '') +
        '<button class="btn ghost small" data-add="' + esc(b.i) + '"' + (inAudio(b.i) ? ' data-added="1"' : '') + '>' + (inAudio(b.i) ? '✓ في المكتبة الصوتية' : 'اعمل الكتاب الصوتي') + '</button>' +
      '</div></div></article>';
    try { SYNMAP[b.i] = txt || ''; } catch (e) { }
    view.innerHTML = h;
    window.scrollTo(0, 0);
  }

  /* ---------- التوجيه ---------- */
  function route() {
    var h = location.hash.replace(/^#\/?/, '');
    var parts = h.split('/').filter(Boolean);
    if (!parts.length) { renderHome(); return; }
    if (parts[0] === 's' && parts[1]) {
      var node = parts.length > 2 ? parts[parts.length - 1] : null;
      renderSection(parts[1], node);
      return;
    }
    if (parts[0] === 'b' && parts[1]) { renderBook(parts[1]); return; }
    if (parts[0] === 'audio') { renderAudio(); return; }
    if (parts[0] === 'play' && parts[1]) { renderPlayer(parts[1]); return; }
    renderHome();
  }
  addEventListener('hashchange', route);

  /* ---------- الأحداث العامة ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var _fu = t.closest ? t.closest('[data-full]') : null;
    if (_fu) { location.hash = '#/play/' + _fu.dataset.full; return; }
    var _ws = t.closest ? t.closest('[data-wsum]') : null;
    if (_ws) { openWsum(_ws.dataset.wsum); return; }
    var _cl = t.closest ? t.closest('.clip') : null;
    if (_cl && P.clipClick) { P.clipClick(_cl); return; }
    var _sp = t.closest ? t.closest('[data-speak]') : null;
    if (_sp) { speakToggle(_sp); return; }
    var _bk = t.closest ? t.closest('[data-back]') : null;
    if (_bk) { if (history.length > 1) history.back(); else location.hash = '#/'; return; }
    var _op = (t.closest && !t.closest('button') && !t.closest('a')) ? t.closest('[data-open]') : null;
    if (_op) { location.hash = '#/b/' + _op.dataset.open; return; }
    var home = t.closest('[data-home]');
    if (home) { location.hash = '#/'; return; }
    var sec = t.closest('[data-sec]');
    if (sec) {
      var s = sec.dataset.sec, n = sec.dataset.node;
      location.hash = '#/s/' + s + (n ? '/' + n : '');
      return;
    }
    var srt = t.closest('[data-sort]');
    if (srt) { SORT = srt.dataset.sort; store('enc.sort', SORT); route(); return; }
    var more = t.closest('[data-more]');
    if (more) {
      var syn = more.parentNode.querySelector('.syn');
      syn.classList.toggle('open');
      more.textContent = syn.classList.contains('open') ? 'أقل' : 'المزيد';
      return;
    }
    var add = t.closest('[data-add]');
    if (add) {
      var card = add.closest('.book');
      var id = add.dataset.add;
      var secTitle = (document.querySelector('.crumb [data-sec]') || {}).textContent || '';
      var book = findBook(id);
      if (!book) return;
      if (inAudio(id)) { toast('الكتاب ده موجود بالفعل في المكتبة الصوتية'); return; }
      addAudio(book, secTitle.trim());
      add.dataset.added = '1';
      add.textContent = '✓ في المكتبة الصوتية';
      toast('اتسجل في المكتبة الصوتية ✓');
      return;
    }
    var play = t.closest('[data-play]');
    if (play) { location.hash = '#/play/' + play.dataset.play; return; }
    var del = t.closest('[data-del]');
    if (del) {
      var did = del.dataset.del;
      try { var _g = store('enc.audio.del') || []; if (_g.indexOf(did) < 0) { _g.push(did); store('enc.audio.del', _g); } } catch (e) { }
      AUDIO = AUDIO.filter(function (b) { return b.i !== did; });
      store('enc.audio', AUDIO); paintBadge(); renderAudio();
      toast('اتشال من المكتبة الصوتية');
      return;
    }
    var ab = t.closest('[data-audioback]');
    if (ab) { location.hash = '#/audio'; return; }
    var tab = t.closest('.tab');
    if (tab) {
      if (tab.dataset.nav === 'audio') location.hash = '#/audio';
      else location.hash = '#/';
    }
  });

  function findBook(id) {
    var found = null;
    Object.keys(CACHE).forEach(function (k) {
      (function walk(nodes) {
        (nodes || []).forEach(function (n) {
          if (n.g) n.g.forEach(function (b) { if (b.i === id) found = b; });
          if (n.kids) walk(n.kids);
        });
      })(CACHE[k].kids);
    });
    if (found) return found;
    var a = AUDIO.filter(function (b) { return b.i === id; })[0];
    return a ? { i: a.i, t: a.t, a: a.a, u: a.u, c: a.c, src: a.src, lang: a.lang } : null;
  }

  try { seedAudio(); } catch (e) { }
  try { paintBadge(); route(); } catch (e) {
    try {
      console.error(e);
      var vv = $('#view');
      if (vv && !vv.innerHTML) vv.innerHTML = '<div class="empty">تعذّر تحميل المحتوى. حدِّث الصفحة.</div>';
    } catch (e2) { }
  }
})();
