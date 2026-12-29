/* ===== تمرين البيت بالدمبل — منطق التطبيق ===== */
(function () {
  'use strict';

  var LS = 'dumbbell.v1';
  var LEVELS = { 1: 'مبتدئ', 2: 'متوسط', 3: 'متقدم' };
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var WDAYS = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  var DEFAULTS = {
    v: 1,
    settings: { db: 'adjustable', step: 2.5, max: 40, targetMin: 40, defSets: 0, defRest: 0, sound: true, vibrate: true },
    weights: {},
    last: {},
    sessions: [],
    nextDay: 'push',
    prog: null
  };

  var state = load();
  var openAcc = {};
  var rest = { t: 0, total: 0, timer: null, label: '' };

  /* ===== تخزين على الجهاز ===== */
  function load() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(LS) || 'null'); } catch (e) { s = null; }
    if (!s || typeof s !== 'object') s = {};
    s.settings = Object.assign({}, DEFAULTS.settings, s.settings || {});
    s.weights = s.weights || {};
    s.last = s.last || {};
    s.sessions = Array.isArray(s.sessions) ? s.sessions : [];
    s.nextDay = s.nextDay || 'push';
    return s;
  }
  function save() {
    try { localStorage.setItem(LS, JSON.stringify(state)); } catch (e) { toast('مش قادر أحفظ على الجهاز'); }
  }

  /* ===== أدوات ===== */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function dayInfo(id) { return window.DAYS.filter(function (d) { return d.id === id; })[0] || window.DAYS[0]; }
  function dayList(id) { return window.EXERCISES.filter(function (e) { return e.day === id; }); }
  function nextDayOf(id) {
    var i = window.DAYS.findIndex(function (d) { return d.id === id; });
    return window.DAYS[(i + 1) % window.DAYS.length].id;
  }
  function todayKey() {
    var d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmtDate(key) {
    var p = String(key).split('-');
    if (p.length !== 3) return '';
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return d.getDate() + ' ' + MONTHS[d.getMonth()];
  }
  function fmtDateLong(key) {
    var p = String(key).split('-');
    if (p.length !== 3) return '';
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    return WDAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  }
  function repsNum(reps) {
    var m = String(reps).match(/\d+(\.\d+)?/g);
    if (!m) return 10;
    if (m.length > 1) return (parseFloat(m[0]) + parseFloat(m[1])) / 2;
    return parseFloat(m[0]);
  }
  function setsOf(ex) { return state.settings.defSets || ex.sets; }
  function restOf(ex) { return state.settings.defRest || ex.rest; }
  function weightOf(ex) {
    if (state.weights[ex.id] != null) return state.weights[ex.id];
    return state.settings.step * 2;
  }
  function estimate(ex) {
    var sets = setsOf(ex);
    return sets * (repsNum(ex.reps) * 3.5 + restOf(ex));
  }
  function dayMinutes(id) {
    var total = 300; // تسخين
    dayList(id).forEach(function (ex) { total += estimate(ex); });
    return Math.round(total / 60);
  }
  function ensureProg() {
    if (!state.prog || state.prog.day !== state.nextDay || state.prog.date !== todayKey()) {
      state.prog = { day: state.nextDay, date: todayKey(), sets: {}, done: {} };
    }
    state.prog.sets = state.prog.sets || {};
    state.prog.done = state.prog.done || {};
    return state.prog;
  }
  function toast(msg) {
    var t = $('#toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ===== أصوات المؤقت ===== */
  var audio = null;
  function beep(times, freq) {
    if (!state.settings.sound) return;
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === 'suspended') audio.resume();
      var t0 = audio.currentTime;
      for (var i = 0; i < (times || 1); i++) {
        var o = audio.createOscillator();
        var g = audio.createGain();
        o.type = 'sine';
        o.frequency.value = freq || 880;
        g.gain.setValueAtTime(0.0001, t0 + i * 0.28);
        g.gain.exponentialRampToValueAtTime(0.35, t0 + i * 0.28 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + i * 0.28 + 0.22);
        o.connect(g); g.connect(audio.destination);
        o.start(t0 + i * 0.28); o.stop(t0 + i * 0.28 + 0.24);
      }
    } catch (e) { /* الصوت مش متاح */ }
  }
  function buzz(ms) {
    if (state.settings.vibrate && navigator.vibrate) { try { navigator.vibrate(ms || 200); } catch (e) {} }
  }

  /* ===== شاشة النهاردة ===== */
  function renderToday() {
    var prog = ensureProg();
    var day = dayInfo(prog.day);
    var list = dayList(day.id);
    var doneCount = list.filter(function (ex) { return prog.done[ex.id]; }).length;
    var hasAct = list.some(function (ex) { return prog.done[ex.id] || (prog.sets[ex.id] || 0) > 0; });
    var mins = dayMinutes(day.id);
    var target = state.settings.targetMin;

    var html = '';
    html += '<section class="card day-head ' + day.id + '">';
    html += '<div class="row between" style="align-items:flex-start">';
    html += '<div><div class="muted">' + fmtDateLong(todayKey()) + '</div>';
    html += '<div class="day-name">' + day.name + '</div>';
    html += '<div class="muted">' + day.sub + '</div></div>';
    html += '<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end"><div class="badge">' + doneCount + ' / ' + list.length + '</div>' + (hasAct ? '<button type="button" class="btn btn-go btn-sm" data-act="finish">حفظ التمرينة</button>' : '') + '</div>';
    html += '</div>';
    html += '<div class="chips">' + day.muscles.map(function (m) { return '<span class="chip ' + day.id + '">' + m + '</span>'; }).join('') + '</div>';
    html += '<div class="day-switch">' + window.DAYS.map(function (d) {
      return '<button type="button" data-act="day" data-day="' + d.id + '" class="' + (d.id === day.id ? 'on' : '') + '">' + d.name.replace('يوم ', '') + '</button>';
    }).join('') + '</div>';
    html += '<p class="muted" style="margin:12px 0 0">' + day.warmup + '</p>';
    html += '</section>';

    html += '<section class="card">';
    html += '<div class="row between"><b style="font-size:17px">وقت التمرينة المتوقع</b><b style="font-size:17px;color:var(--blue-dark)">حوالي ' + mins + ' دقيقة</b></div>';
    html += '<div class="hint">هدفك في الإعدادات: ' + target + ' دقيقة — ' +
      (mins > target + 5 ? 'التمرينة أطول من هدفك، ممكن تشيل مجموعة من تمرين أو تقلل الراحة.' :
        mins < target - 8 ? 'عندك مساحة، ممكن تزوّد مجموعة في تمرين أو تزوّد الراحة.' : 'التمرينة قريبة من هدفك.') + '</div>';
    html += '</section>';

    html += '<div class="muted" style="margin:4px 4px 10px;font-weight:800">تمارين النهاردة</div>';
    html += list.map(function (ex, i) { return exCard(ex, i + 1, prog); }).join('');

    var allDone = doneCount === list.length;
    html += '<section class="card center">';
    if (allDone) {
      html += '<div style="font-size:34px;line-height:1">✅</div>';
      html += '<h2 style="margin:6px 0 4px">خلصت تمرينة النهاردة</h2>';
      html += '<p class="muted" style="margin:0 0 12px">سجّلها في السجل عشان تفتكر أوزانك المرة الجاية.</p>';
      html += '<button type="button" class="btn btn-go" data-act="finish">حفظ التمرينة في السجل</button>';
    } else {
      html += '<p class="muted" style="margin:0 0 10px">لما تخلص التمارين كلها، اضغط حفظ.</p>';
      html += '<button type="button" class="btn btn-ghost" data-act="finish">خلصت التمرينة كلها</button>';
    }
    html += '</section>';
    return html;
  }

  function exCard(ex, n, prog) {
    var done = !!prog.done[ex.id];
    var setsDone = prog.sets[ex.id] || 0;
    var total = setsOf(ex);
    if (setsDone > total) setsDone = total;
    var w = weightOf(ex);
    var last = state.last[ex.id];
    var howOpen = !!openAcc['how-' + ex.id];
    var altsOpen = !!openAcc['alts-' + ex.id];

    var h = '';
    h += '<article class="card ex' + (done ? ' done' : '') + '" id="ex-' + ex.id + '">';
    h += '<div class="ex-top"><div class="ex-num">' + (done ? '✓' : n) + '</div>';
    h += '<div class="ex-titles"><div class="ex-ar">' + ex.ar + '</div><div class="ex-en">' + ex.en + '</div></div></div>';

    h += '<div class="ex-meta">';
    h += '<span class="tag tag-strong">' + ex.muscle + '</span>';
    h += '<span class="tag">' + total + ' مجموعات × ' + ex.reps + '</span>';
    h += '<span class="tag">راحة ' + restOf(ex) + ' ث</span>';
    h += '<span class="tag tag-lvl-' + ex.level + '">' + LEVELS[ex.level] + '</span>';
    h += '</div>';

    h += '<div class="acc"><button type="button" class="acc-btn' + (howOpen ? ' open' : '') + '" data-act="acc" data-key="how-' + ex.id + '">طريقة الأداء <span class="car">▾</span></button>';
    if (howOpen) h += '<div class="acc-body"><p>' + ex.how + '</p></div>';
    h += '</div>';

    h += '<div class="acc"><button type="button" class="acc-btn' + (altsOpen ? ' open' : '') + '" data-act="acc" data-key="alts-' + ex.id + '">البدائل لو الوزن مش مناسب <span class="car">▾</span></button>';
    if (altsOpen) {
      h += '<div class="acc-body">';
      ex.alts.forEach(function (a) {
        var cls = a[0].indexOf('أخف') >= 0 ? 'a-easy' : a[0].indexOf('أصعب') >= 0 ? 'a-hard' : 'a-swap';
        h += '<div class="alt ' + cls + '"><b>' + a[0] + '</b><span>' + a[1] + '</span></div>';
      });
      h += '</div>';
    }
    h += '</div>';

    h += '<div class="weight"><div class="weight-label">الوزن اللي بتستخدمه (كجم لكل دمبل)</div>';
    h += '<div class="stepper"><button type="button" data-act="w-" data-id="' + ex.id + '" aria-label="قلل الوزن">−</button>';
    h += '<div class="val">' + fmtW(w) + '<small>كجم</small></div>';
    h += '<button type="button" data-act="w+" data-id="' + ex.id + '" aria-label="زوّد الوزن">+</button></div></div>';

    h += '<div class="sets"><div class="set-dots">';
    for (var i = 1; i <= total; i++) {
      var cls = i <= setsDone ? 'dot on' : (i === setsDone + 1 && !done ? 'dot now' : 'dot');
      h += '<div class="' + cls + '">' + i + '</div>';
    }
    h += '</div>';
    h += '<div class="btn-row two">';
    h += '<button type="button" class="btn btn-primary" data-act="set" data-id="' + ex.id + '"' + (setsDone >= total ? ' disabled' : '') + '>خلصت مجموعة</button>';
    h += '<button type="button" class="btn ' + (done ? 'btn-ghost' : 'btn-go') + '" data-act="exdone" data-id="' + ex.id + '">' + (done ? 'رجّع التمرين' : 'خلصت التمرينة') + '</button>';
    h += '</div></div>';

    if (last) {
      h += '<div class="last">آخر مرة: <b>' + fmtDate(last.date) + '</b> — <b>' + fmtW(last.weight) + ' كجم</b> × ' + (last.sets || 1) + ' مجموعات</div>';
    } else {
      h += '<div class="last">أول مرة ليك في التمرين ده — اختار وزن تقدر تخلص بيه التكرارات الأخيرة بصعوبة بسيطة.</div>';
    }
    h += '</article>';
    return h;
  }
  function fmtW(w) {
    var n = Math.round(w * 10) / 10;
    return (n % 1 === 0) ? String(n) : n.toFixed(1);
  }

  /* ===== مؤقت الراحة ===== */
  function startRest(seconds, label) {
    rest.total = seconds;
    rest.t = seconds;
    rest.label = label || '';
    var box = $('#rest');
    box.hidden = false;
    box.classList.remove('done');
    $('#restNext').textContent = rest.label;
    paintRest();
    clearInterval(rest.timer);
    rest.timer = setInterval(function () {
      rest.t--;
      if (rest.t <= 0) {
        rest.t = 0;
        paintRest();
        clearInterval(rest.timer);
        rest.timer = null;
        finishRest();
        return;
      }
      paintRest();
    }, 1000);
  }
  function paintRest() {
    var m = Math.floor(rest.t / 60), s = rest.t % 60;
    $('#restTime').textContent = pad(m) + ':' + pad(s);
    var pct = rest.total ? (rest.t / rest.total) * 100 : 0;
    $('#restFill').style.width = Math.max(0, Math.min(100, pct)) + '%';
  }
  function finishRest() {
    var box = $('#rest');
    box.classList.add('done');
    $('#restTime').textContent = 'خلصت';
    $('#restNext').textContent = 'الراحة خلصت — يلا نكمل التمرين';
    beep(3, 880);
    buzz([200, 120, 200]);
    clearTimeout(rest._auto);
    rest._auto = setTimeout(closeRest, 5000);
  }
  function closeRest() {
    clearInterval(rest.timer);
    rest.timer = null;
    clearTimeout(rest._auto);
    $('#rest').hidden = true;
  }

  /* ===== شاشة البرنامج ===== */
  function renderPlan() {
    var h = '<section class="card"><h2>البرنامج</h2><p class="muted" style="margin:8px 0 0">3 أيام في الأسبوع: دفع، سحب، رجل. يوم راحة بين كل تمرينين على الأقل. البرنامج مبني على الدمبل بس، والوزن والتكرارات تتظبط من الإعدادات.</p></section>';
    window.DAYS.forEach(function (d) {
      var list = dayList(d.id);
      h += '<section class="card plan-day">';
      h += '<div class="row between"><div><div class="day-name" style="font-size:22px">' + d.name + '</div><div class="muted">' + d.sub + '</div></div><div class="badge">' + dayMinutes(d.id) + ' د</div></div>';
      h += '<div style="margin-top:10px">';
      list.forEach(function (ex) {
        h += '<div class="plan-ex"><div><div class="n">' + ex.ar + '</div><div class="d">' + ex.muscle + ' • ' + LEVELS[ex.level] + ' • ' + ex.reps + ' تكرار</div></div><div class="d" style="white-space:nowrap">' + setsOf(ex) + ' مجموعات</div></div>';
      });
      h += '</div>';
      h += '<div class="btn-row"><button type="button" class="btn btn-primary" data-act="pick" data-day="' + d.id + '">افتح ' + d.name + ' في النهاردة</button></div>';
      h += '</section>';
    });
    return h;
  }

  /* ===== شاشة السجل ===== */
  function renderLog() {
    var h = '';
    var sessions = state.sessions.slice().reverse();
    h += '<section class="card"><h2>السجل</h2>';
    if (!sessions.length) {
      h += '<p class="muted" style="margin:8px 0 0">لسه مفيش تمرينات مسجلة. أول ما تخلص تمرينة وتضغط حفظ، هتلاقيها هنا مع الأوزان اللي استخدمتها.</p>';
    } else {
      h += '<p class="muted" style="margin:8px 0 0">' + sessions.length + ' تمرينة مسجلة — آخرها ' + fmtDateLong(sessions[0].date) + '.</p>';
    }
    h += '</section>';

    if (sessions.length) {
      h += '<section class="card">';
      sessions.forEach(function (s) {
        h += '<div class="log-item"><div><div class="d1">' + dayInfo(s.day).name + ' — ' + fmtDateLong(s.date) + '</div>';
        h += '<div class="d2">' + s.entries.length + ' تمارين • حوالي ' + s.mins + ' دقيقة</div></div>';
        h += '<div class="badge">' + (s.volume || 0) + ' كجم</div></div>';
      });
      h += '</section>';
    }

    var lastRows = window.EXERCISES.filter(function (ex) { return state.last[ex.id]; });
    h += '<section class="card"><h3>آخر مرة لكل تمرين</h3>';
    if (!lastRows.length) {
      h += '<p class="muted" style="margin:8px 0 0">مفيش أوزان مسجلة لحد الآن.</p>';
    } else {
      h += '<div style="margin-top:8px">';
      lastRows.forEach(function (ex) {
        var l = state.last[ex.id];
        h += '<div class="log-item"><div><div class="d1" style="font-size:16px">' + ex.ar + '</div><div class="d2">' + fmtDate(l.date) + ' • ' + (l.sets || 1) + ' مجموعات</div></div>';
        h += '<div class="badge">' + fmtW(l.weight) + ' كجم</div></div>';
      });
      h += '</div>';
    }
    h += '</section>';
    return h;
  }

  /* ===== الإعدادات ===== */
  function seg(key, opts, cur) {
    return '<div class="seg">' + opts.map(function (o) {
      return '<button type="button" class="' + (String(cur) === String(o[0]) ? 'on' : '') + '" data-act="setv" data-key="' + key + '" data-val="' + o[0] + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  function renderSettings() {
    var s = state.settings;
    var h = '<section class="card"><h2>الإعدادات</h2><p class="muted" style="margin:8px 0 0">كل حاجة بتتحفظ على جهازك بس، من غير حساب ولا نت.</p></section>';

    h += '<section class="card">';
    h += '<div class="field"><label>نوع الدمبل اللي عندك</label>' + seg('db', [['adjustable', 'قابل للتعديل'], ['fixed', 'أوزان ثابتة']], s.db) +
      '<div class="hint">' + (s.db === 'adjustable' ? 'بتزوّد وتقلل الأقراص، فبتقدر تظبط الوزن بأي خطوة تحبها.' : 'أوزان جاهزة، فاختار أقرب وزن متاح ليك وكمّل بالتكرار.') + '</div></div>';
    h += '<div class="field"><label>خطوة الوزن</label>' + seg('step', [[0.5, '0.5 كجم'], [1, '1 كجم'], [2, '2 كجم'], [2.5, '2.5 كجم']], s.step) + '</div>';
    h += '<div class="field"><label>أقصى وزن عندك (لكل دمبل)</label>' + seg('max', [[10, '10'], [20, '20'], [30, '30'], [40, '40'], [50, '50+']], s.max) + '</div>';
    h += '</section>';

    h += '<section class="card">';
    h += '<div class="field"><label>مدة التمرينة اللي بتفضّلها</label>' + seg('targetMin', [[30, '30 دقيقة'], [35, '35'], [40, '40'], [45, '45']], s.targetMin) + '</div>';
    h += '<div class="field"><label>عدد المجموعات</label>' + seg('defSets', [[0, 'حسب البرنامج'], [2, '2'], [3, '3'], [4, '4']], s.defSets) +
      '<div class="hint">«حسب البرنامج» يعني كل تمرين بعدد مجموعاته المكتوب (3 أو 4).</div></div>';
    h += '<div class="field"><label>مدة الراحة</label>' + seg('defRest', [[0, 'حسب البرنامج'], [45, '45 ث'], [60, '60 ث'], [75, '75 ث'], [90, '90 ث']], s.defRest) + '</div>';
    h += '</section>';

    h += '<section class="card">';
    h += '<div class="field"><label>صوت نهاية الراحة</label>' + seg('sound', [[true, 'شغال'], [false, 'مقفول']], s.sound) + '</div>';
    h += '<div class="field"><label>اهتزاز الموبايل</label>' + seg('vibrate', [[true, 'شغال'], [false, 'مقفول']], s.vibrate) + '</div>';
    h += '</section>';

    h += '<section class="card"><h3>بياناتك</h3>';
    h += '<p class="muted" style="margin:8px 0 12px">السجل والأوزان متحفظة على الجهاز ده بس. لو مسحتهم مش هيرجعوا.</p>';
    h += '<button type="button" class="btn btn-danger" data-act="clear">مسح كل البيانات</button>';
    h += '</section>';
    return h;
  }

  /* ===== الرسم ===== */
  var tab = 'today';
  function render() {
    var app = $('#app');
    if (tab === 'today') app.innerHTML = renderToday();
    else if (tab === 'plan') app.innerHTML = renderPlan();
    else if (tab === 'log') app.innerHTML = renderLog();
    else app.innerHTML = renderSettings();
    Array.prototype.forEach.call(document.querySelectorAll('#tabs .tab'), function (b) {
      b.classList.toggle('is-on', b.getAttribute('data-tab') === tab);
    });
  }

  /* ===== الحفظ في السجل ===== */
  function finishDay() {
    var prog = ensureProg();
    var list = dayList(prog.day);
    var entries = [];
    var volume = 0;
    list.forEach(function (ex) {
      var setsDone = prog.sets[ex.id] || 0;
      var done = !!prog.done[ex.id];
      if (!done && setsDone === 0) return;
      var sets = done ? setsOf(ex) : setsDone;
      var w = weightOf(ex);
      entries.push({ id: ex.id, ar: ex.ar, weight: w, sets: sets, reps: ex.reps });
      state.last[ex.id] = { date: todayKey(), weight: w, sets: sets };
      volume += w * 2 * sets * repsNum(ex.reps);
    });
    if (!entries.length) { toast('لسه مفيش مجموعات متسجلة النهاردة'); return; }
    state.sessions.push({ id: Date.now(), day: prog.day, date: todayKey(), entries: entries, volume: Math.round(volume), mins: dayMinutes(prog.day) });
    var finished = dayInfo(prog.day).name;
    state.nextDay = nextDayOf(prog.day);
    state.prog = null;
    save();
    render();
    toast('تم حفظ ' + finished + ' — الجاي: ' + dayInfo(state.nextDay).name);
  }

  /* ===== التفاعل ===== */
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-act]') : null;
    if (!b) return;
    var act = b.getAttribute('data-act');

    if (act === 'acc') {
      var k = b.getAttribute('data-key');
      openAcc[k] = !openAcc[k];
      render();
      return;
    }
    if (act === 'day') {
      var d = b.getAttribute('data-day');
      state.nextDay = d;
      state.prog = null;
      ensureProg();
      save();
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (act === 'w-' || act === 'w+') {
      var id = b.getAttribute('data-id');
      var ex = window.EXERCISES.filter(function (x) { return x.id === id; })[0];
      var step = state.settings.step;
      var cur = weightOf(ex) + (act === 'w+' ? step : -step);
      cur = Math.max(0, Math.min(state.settings.max, Math.round(cur * 100) / 100));
      state.weights[id] = cur;
      save();
      render();
      return;
    }
    if (act === 'set') {
      var sid = b.getAttribute('data-id');
      var sex = window.EXERCISES.filter(function (x) { return x.id === sid; })[0];
      var prog = ensureProg();
      var total = setsOf(sex);
      var n = (prog.sets[sid] || 0) + 1;
      if (n > total) n = total;
      prog.sets[sid] = n;
      save();
      render();
      beep(1, 660);
      buzz(60);
      if (n < total) {
        startRest(restOf(sex), sex.ar + ' — المجموعة ' + (n + 1) + ' من ' + total);
      } else {
        startRest(restOf(sex), sex.ar + ' — دي آخر مجموعة، تقدر تضغط «خلصت التمرينة»');
      }
      return;
    }
    if (act === 'exdone') {
      var eid = b.getAttribute('data-id');
      var eex = window.EXERCISES.filter(function (x) { return x.id === eid; })[0];
      var p2 = ensureProg();
      if (p2.done[eid]) {
        delete p2.done[eid];
        toast('رجّعت التمرين');
      } else {
        p2.done[eid] = true;
        p2.sets[eid] = setsOf(eex);
        state.last[eid] = { date: todayKey(), weight: weightOf(eex), sets: setsOf(eex) };
        closeRest();
        toast('تمام — ' + eex.ar + ' خلص');
        buzz(120);
      }
      save();
      render();
      return;
    }
    if (act === 'setv') {
      var sk = b.getAttribute('data-key');
      var sv = b.getAttribute('data-val');
      if (sv === 'true') sv = true; else if (sv === 'false') sv = false; else sv = parseFloat(sv);
      state.settings[sk] = sv;
      if (sk === 'db' && sv === 'fixed' && state.settings.step < 2) state.settings.step = 2.5;
      save();
      render();
      return;
    }
    if (act === 'finish') { finishDay(); return; }
    if (act === 'pick') {
      state.nextDay = b.getAttribute('data-day');
      state.prog = null;
      ensureProg();
      tab = 'today';
      save();
      render();
      window.scrollTo(0, 0);
      return;
    }
    if (act === 'clear') {
      if (b.getAttribute('data-confirm') === '1') {
        try { localStorage.removeItem(LS); } catch (err) {}
        state = load();
        openAcc = {};
        render();
        toast('تم مسح كل البيانات');
      } else {
        b.setAttribute('data-confirm', '1');
        b.textContent = 'متأكد؟ اضغط تاني عشان تمسح';
      }
      return;
    }
    if (act === 'setv') { return; }
  });

  /* ===== تركيب ===== */
  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('#tabs .tab'), function (b) {
      b.addEventListener('click', function () {
        tab = b.getAttribute('data-tab');
        render();
        window.scrollTo(0, 0);
      });
    });

    $('#restSkip').addEventListener('click', function () { closeRest(); });
    $('#restPlus').addEventListener('click', function () {
      rest.t += 15; rest.total = Math.max(rest.total, rest.t);
      $('#rest').classList.remove('done');
      paintRest();
    });
    $('#restMinus').addEventListener('click', function () {
      rest.t = Math.max(1, rest.t - 15);
      paintRest();
    });

    render();

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    }

    var deferred = null;
    var btn = $('#installBtn');
    window.addEventListener('beforeinstallprompt', function (ev) {
      ev.preventDefault();
      deferred = ev;
      btn.hidden = false;
    });
    btn.addEventListener('click', function () {
      if (!deferred) { toast('من قائمة المتصفح: «إضافة إلى الشاشة الرئيسية»'); return; }
      deferred.prompt();
      deferred = null;
      btn.hidden = true;
    });
    window.addEventListener('appinstalled', function () { btn.hidden = true; });

    document.addEventListener('touchstart', function unlock() {
      beep(0, 0);
      document.removeEventListener('touchstart', unlock);
    }, { once: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
