(function () {
  'use strict';
  var BOOKS = window.BOOKS || [];
  var app = document.getElementById('app');
  var au = document.getElementById('au');
  var mini = document.getElementById('mini');
  var K = { pos: 'ba.pos.v1', done: 'ba.done.v1', speed: 'ba.speed.v1', theme: 'ba.theme.v1' };

  function rd(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function wr(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  var pos = rd(K.pos, {}) || {};
  var done = rd(K.done, {}) || {};
  var speed = rd(K.speed, 1) || 1;
  var SPEEDS = [1, 1.25, 1.5, 1.75, 2];
  var byId = {};
  BOOKS.forEach(function (b) { b.chapters.forEach(function (c) { byId[c.id] = { c: c, b: b }; }); });

  var cur = null;
  var wantPlay = false;

  function fmt(t) { t = Math.max(0, Math.floor(t || 0)); var m = Math.floor(t / 60), s = t % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]; }); }
  function bookDone(b) { var n = 0; b.chapters.forEach(function (c) { if (done[c.id]) n++; }); return n; }
  function bookSecs(b) { var s = 0; b.chapters.forEach(function (c) { s += (c.realDur || c.est || 0); }); return s; }
  function bookById(id) { for (var i = 0; i < BOOKS.length; i++) if (BOOKS[i].id === id) return BOOKS[i]; return null; }
  function $id(x) { return document.getElementById(x); }

  function setTheme(t) { /* المظهر فاتح دايماً — مفيش وضع غامق */
    document.body.setAttribute('data-theme', 'light');
    document.body.style.colorScheme = 'only light';
    var btn = $id('theme');
    if (btn) { btn.hidden = true; btn.setAttribute('aria-hidden', 'true'); }
  }
  setTheme('light');

  function head(back, title) {
    $id('back').setAttribute('href', back);
    $id('ttl').textContent = title;
  }

  function notice(msg) {
    var n = $id('notice');
    if (n) { n.textContent = msg; n.hidden = false; }
  }

  function play() {
    var p = au.play();
    if (p && p.catch) p.catch(function () {
      notice('المتصفح رفض التشغيل التلقائي. دوس على زرار التشغيل.');
    });
  }

  function open(entry, autoplay) {
    var c = entry.c;
    if (cur && cur.c.id === c.id) { cur = entry; if (autoplay) play(); return; }
    cur = entry;
    var start = pos[c.id] || 0;
    var onmeta = function () {
      au.removeEventListener('loadedmetadata', onmeta);
      var d = au.duration;
      if (d && isFinite(d)) {
        c.realDur = Math.round(d);
        var el = $id('tdur'); if (el) el.textContent = fmt(d);
      }
      if (start > 1 && (!d || start < d - 1)) au.currentTime = start;
      if (autoplay) play();
    };
    au.addEventListener('loadedmetadata', onmeta);
    au.src = c.src.indexOf('audio/') === 0 ? '../../audio/bookaudio/' + c.src.slice(6) : c.src;
    au.load();
    syncMini();
  }

  function saveNow() {
    if (cur && au.currentTime) { pos[cur.c.id] = au.currentTime; wr(K.pos, pos); }
  }

  function syncMini() {
    var onPlayer = location.hash.indexOf('#/p/') === 0;
    if (cur && !onPlayer) {
      mini.hidden = false;
      $id('mtitle').textContent = cur.c.title;
      $id('mopen').setAttribute('href', '#/p/' + cur.c.id);
      $id('mplay').textContent = au.paused ? '▶' : '❚❚';
    } else {
      mini.hidden = true;
    }
  }

  function renderShelf() {
    head('../../../index.html', 'كتب مسموعة');
    var h = '<p class="lead">أربع كتب، كل كتاب عشرة فصول مسموعة بالعامية، مربوطة بواقعك: الورشة، الديون، الانضباط، والوقت. اختار كتاب وابدأ من أي فصل، والتطبيق بيفتكر وقفت فين.</p><div class="shelf">';
    BOOKS.forEach(function (b) {
      var d = bookDone(b), p = Math.round(d / b.chapters.length * 100);
      h += '<a class="card" href="#/b/' + b.id + '" style="--h:' + b.hue + '">'
        + '<span class="cover">' + b.emoji + '</span>'
        + '<span class="cbody"><span class="ctitle">' + esc(b.title) + '</span>'
        + '<span class="csub">' + esc(b.sub) + '</span>'
        + '<span class="cmeta"><span class="pill">' + b.chapters.length + ' فصول</span>'
        + '<span class="pill">' + Math.round(bookSecs(b) / 60) + ' دقيقة</span>'
        + '<span class="pill">' + (p ? p + '%' : 'لسه') + '</span></span>'
        + '<span class="pbar"><i style="width:' + p + '%"></i></span></span></a>';
    });
    app.innerHTML = h + '</div>';
    syncMini();
  }

  function renderBook(b) {
    head('#/', b.title);
    var d = bookDone(b), total = b.chapters.length;
    var resume = null;
    b.chapters.forEach(function (c) { if (!resume && pos[c.id] > 3 && !done[c.id]) resume = c; });
    if (!resume) b.chapters.forEach(function (c) { if (!resume && !done[c.id]) resume = c; });
    if (!resume) resume = b.chapters[0];
    var started = b.chapters.some(function (c) { return pos[c.id] > 3; });

    var h = '<div class="bhero" style="--h:' + b.hue + '"><span class="cover">' + b.emoji + '</span>'
      + '<div class="cbody"><div class="ctitle">' + esc(b.title) + '</div>'
      + '<div class="csub">' + esc(b.author) + '</div>'
      + '<div class="cmeta"><span class="pill">' + total + ' فصول</span>'
      + '<span class="pill">' + Math.round(bookSecs(b) / 60) + ' دقيقة</span>'
      + '<span class="pill">' + d + '/' + total + ' خلصت</span></div></div></div>';

    h += '<a class="btn" data-play="1" href="#/p/' + resume.id + '">▶ '
      + (started ? 'كمّل من حيث ما وقفت · الفصل ' + resume.n : 'ابدأ من الفصل الأول') + '</a>';
    h += '<div class="sec">الفصول</div><div class="chs">';
    b.chapters.forEach(function (c) {
      var p = pos[c.id] || 0, d2 = c.realDur || c.est || 0;
      var pc = d2 ? Math.min(100, Math.round(p / d2 * 100)) : 0;
      h += '<a class="ch' + (done[c.id] ? ' done' : '') + '" data-play="1" href="#/p/' + c.id + '">'
        + '<span class="num">' + (done[c.id] ? '✓' : c.n) + '</span>'
        + '<span class="t"><span class="tt">' + esc(c.title) + '</span>'
        + '<span class="td">' + fmt(d2) + (pc ? ' · وقفت عند ' + fmt(p) : '') + '</span>'
        + (pc ? '<span class="chbar"><i style="width:' + pc + '%"></i></span>' : '')
        + '</span><span class="go">‹</span></a>';
    });
    app.innerHTML = h + '</div>';
    syncMini();
  }

  function renderPlayer(entry) {
    var b = entry.b, c = entry.c;
    head('#/b/' + b.id, b.title);
    var i = b.chapters.indexOf(c);
    var prev = b.chapters[i - 1], next = b.chapters[i + 1];
    var d = c.realDur || c.est || 0;
    var h = '<div class="pl" style="--h:' + b.hue + '">'
      + '<span class="cover plcover">' + b.emoji + '</span>'
      + '<div class="plbook">' + esc(b.title) + ' · الفصل ' + c.n + ' من ' + b.chapters.length + '</div>'
      + '<div class="pltitle">' + esc(c.title) + '</div>'
      + '<div class="times"><span id="tcur">' + fmt(pos[c.id] || 0) + '</span><span id="tdur">' + fmt(d) + '</span></div>'
      + '<input id="seek" type="range" min="0" max="1000" value="0" aria-label="موضع التشغيل">'
      + '<div class="controls">'
      + '<button class="rbtn" id="b15" type="button" aria-label="ارجع ١٥ ثانية"><span dir="ltr">-15</span></button>'
      + '<button class="bigplay" id="play" type="button" aria-label="تشغيل">▶</button>'
      + '<button class="rbtn" id="f15" type="button" aria-label="قدم ١٥ ثانية"><span dir="ltr">+15</span></button>'
      + '</div>'
      + '<div class="rowbtns">'
      + '<button class="btn ghost" id="prev" type="button"' + (prev ? '' : ' disabled') + '>الفصل السابق</button>'
      + '<button class="btn ghost" id="next" type="button"' + (next ? '' : ' disabled') + '>الفصل التالي</button>'
      + '</div>'
      + '<div class="rowbtns">'
      + '<button class="btn ghost" id="txtbtn" type="button">اقرا النص</button>'
      + '</div>'
      + '<div id="notice" class="notice" hidden></div>'
      + '<div id="txtbox" class="txtbox" hidden>' + esc(c.text) + '</div>'
      + '</div>';
    app.innerHTML = h;

    open(entry, wantPlay);
    wantPlay = false;

    $id('play').addEventListener('click', function () { if (au.paused) play(); else au.pause(); });
    $id('b15').addEventListener('click', function () { au.currentTime = Math.max(0, au.currentTime - 15); });
    $id('f15').addEventListener('click', function () { au.currentTime = Math.min(au.duration || 1e9, au.currentTime + 15); });
    if (prev) $id('prev').addEventListener('click', function () { wantPlay = true; location.hash = '#/p/' + prev.id; });
    if (next) $id('next').addEventListener('click', function () { wantPlay = true; location.hash = '#/p/' + next.id; });
    $id('txtbtn').addEventListener('click', function () {
      var box = $id('txtbox');
      box.hidden = !box.hidden;
      this.textContent = box.hidden ? 'اقرا النص' : 'اقفل النص';
    });
    $id('seek').addEventListener('input', function () {
      var dur = au.duration;
      if (dur && isFinite(dur)) au.currentTime = (this.value / 1000) * dur;
    });
    syncMini();
    paint();
  }

  function paint() {
    if (!cur) return;
    var t = au.currentTime || 0, dur = au.duration;
    if (!dur || !isFinite(dur)) dur = cur.c.realDur || cur.c.est || 0;
    var pc = dur ? Math.min(100, t / dur * 100) : 0;
    var el = $id('tcur'); if (el) el.textContent = fmt(t);
    var el2 = $id('tdur'); if (el2 && dur) el2.textContent = fmt(dur);
    var sk = $id('seek');
    if (sk && document.activeElement !== sk) sk.value = Math.round(pc * 10);
    var pl = $id('play'); if (pl) pl.textContent = au.paused ? '▶' : '❚❚';
    var mp = $id('mplay'); if (mp) mp.textContent = au.paused ? '▶' : '❚❚';
    var mf = $id('mfill'); if (mf) mf.style.width = pc + '%';
  }

  function render() {
    var h = location.hash.replace(/^#\/?/, '');
    var p = h.split('/');
    if (p[0] === 'b' && bookById(p[1])) return renderBook(bookById(p[1]));
    if (p[0] === 'p' && byId[p[1]]) return renderPlayer(byId[p[1]]);
    return renderShelf();
  }

  au.addEventListener('timeupdate', function () {
    if (!cur) return;
    paint();
    if (Math.abs(au.currentTime - (cur._saved || 0)) > 2) {
      cur._saved = au.currentTime;
      pos[cur.c.id] = au.currentTime;
      wr(K.pos, pos);
    }
  });
  au.addEventListener('play', paint);
  au.addEventListener('pause', function () { paint(); saveNow(); });
  au.addEventListener('error', function () {
    notice('الصوت مش متحمّل على الجهاز. شغّل النت، أو نزّل البرنامج تاني من الهب عشان الصوت ينزل معاه.');
  });
  au.addEventListener('ended', function () {
    if (!cur) return;
    done[cur.c.id] = 1; wr(K.done, done);
    pos[cur.c.id] = 0; wr(K.pos, pos);
    var i = cur.b.chapters.indexOf(cur.c), nx = cur.b.chapters[i + 1];
    if (nx) { wantPlay = true; location.hash = '#/p/' + nx.id; }
    else { saveNow(); location.hash = '#/b/' + cur.b.id; }
  });

  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-play]') : null;
    if (a) wantPlay = true;
  });
  $id('mplay').addEventListener('click', function () { if (au.paused) play(); else au.pause(); });
  (function(){ var tb = $id('theme'); if (tb) { tb.hidden = true; tb.addEventListener('click', function (e) { e.preventDefault(); setTheme('light'); }); } })();
  window.addEventListener('hashchange', render);
  window.addEventListener('pagehide', saveNow);
  document.addEventListener('visibilitychange', function () { if (document.hidden) saveNow(); });

  render();
  function curBook() { var p = location.hash.replace(/^#\/?/, '').split('/'); if (p[0] === 'b' && bookById(p[1])) return bookById(p[1]); if (p[0] === 'p' && byId[p[1]]) return byId[p[1]].b; return null; }
  window.__oaSteps = {
    get total() { var b = curBook(); return b ? b.chapters.length : 0; },
    get cur() { var b = curBook(); if (!b) return 0; var p = location.hash.replace(/^#\/?/, '').split('/'); if (p[0] === 'p' && byId[p[1]]) return Math.max(0, b.chapters.indexOf(byId[p[1]].c)); return 0; },
    go: function (n) { var b = curBook(); if (!b) return; n = Math.max(0, Math.min(n, b.chapters.length - 1)); wantPlay = true; location.hash = '#/p/' + b.chapters[n].id; }
  };
})();
