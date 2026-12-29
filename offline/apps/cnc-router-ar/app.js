/* محاكي CNC راوتر — المحرك */
(function () {
'use strict';
var D = window.DATA;
var app = document.getElementById('app');
var hTitle = document.getElementById('hTitle');
var hSub = document.getElementById('hSub');
var LS = 'cnc-sim-v1';

/* ---------- الحالة ---------- */
var S = {
  view: 'home',
  pos: { x: 0, y: 0, z: 0 },
  off: { x: 0, y: 0, z: 0 },
  homed: false, zeroXY: false, zeroZ: false,
  spindleOn: false, rpm: 12000, feed: 1200, step: 10,
  clamped: false, estop: false, status: 'idle',
  progId: null, line: 0, speed: 2, paused: false,
  cutPts: [], rapidPts: [],
  taskIdx: 0, doneTasks: {},
  drillIdx: 0, answers: {},
  doneProgs: {},
  safetyOpen: {}
};

function save() {
  try {
    localStorage.setItem(LS, JSON.stringify({
      view: S.view, pos: S.pos, off: S.off, homed: S.homed, zeroXY: S.zeroXY, zeroZ: S.zeroZ,
      spindleOn: S.spindleOn, rpm: S.rpm, step: S.step, clamped: S.clamped,
      progId: S.progId, line: S.line, speed: S.speed,
      taskIdx: S.taskIdx, doneTasks: S.doneTasks, drillIdx: S.drillIdx,
      answers: S.answers, doneProgs: S.doneProgs
    }));
  } catch (e) {}
}
function load() {
  try {
    var raw = localStorage.getItem(LS); if (!raw) return false;
    var o = JSON.parse(raw); if (!o || typeof o !== 'object') return false;
    ['pos', 'off'].forEach(function (k) { if (o[k] && typeof o[k].x === 'number') S[k] = o[k]; });
    ['homed', 'zeroXY', 'zeroZ', 'spindleOn', 'clamped'].forEach(function (k) { if (typeof o[k] === 'boolean') S[k] = o[k]; });
    ['rpm', 'step', 'line', 'speed', 'taskIdx', 'drillIdx'].forEach(function (k) { if (typeof o[k] === 'number') S[k] = o[k]; });
    if (typeof o.progId === 'string') S.progId = o.progId;
    if (o.doneTasks) S.doneTasks = o.doneTasks;
    if (o.answers) S.answers = o.answers;
    if (o.doneProgs) S.doneProgs = o.doneProgs;
    return true;
  } catch (e) { return false; }
}

/* ---------- أدوات ---------- */
function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function toast(msg, kind) {
  var t = el('div', 'toast' + (kind ? ' ' + kind : ''), esc(msg));
  document.body.appendChild(t);
  setTimeout(function () { t.style.opacity = '0'; t.style.transition = 'opacity .4s'; }, 2600);
  setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3100);
}
function fmt(n) { var v = Math.round(n * 10) / 10; return (v > 0 ? '+' : '') + v.toFixed(1); }
function getProg(id) { for (var i = 0; i < D.programs.length; i++) if (D.programs[i].id === id) return D.programs[i]; return null; }

/* ---------- الصوت ---------- */
var AUD = { available: true, muted: false, el: null, ended: true, waiters: [] };
try { AUD.muted = localStorage.getItem('cnc-mute') === '1'; } catch (e) {}
function audioEl() { if (!AUD.el) { AUD.el = new Audio(); AUD.el.preload = 'auto'; } return AUD.el; }
(function probeAudio() {
  try {
    var a = new Audio(); a.preload = 'auto';
    a.oncanplaythrough = function () { if (AUD.lastKey && AUD.ended) startSay(AUD.lastKey); };
    a.src = 'audio/sec-panel.m4a';
  } catch (e) {}
})();
try { window.__AUD = AUD; } catch (e) {}
function showGate() {
  if (document.getElementById('aGate')) return;
  var d = document.createElement('div');
  d.id = 'aGate';
  d.innerHTML = '<div class="gbox"><b>الصوت محتاج دوسة واحدة</b>' +
    '<p>المتصفح منع تشغيل الصوت لوحده عشان لسه مفيش دوسة على الصفحة. دوس «ابدأ» وهيكمل الشرح بالصوت عادي.</p>' +
    '<button class="btn" id="aGateBtn">▶ ابدأ</button></div>';
  document.body.appendChild(d);
  document.getElementById('aGateBtn').onclick = function () {
    if (d.parentNode) d.parentNode.removeChild(d);
    AUD.blocked = false;
    if (AUD.lastKey) startSay(AUD.lastKey);
  };
}
function stopAudio() { try { if (AUD.el) AUD.el.pause(); } catch (e) {} AUD.ended = true; flushAudio(); }
function flushAudio() { var w = AUD.waiters; AUD.waiters = []; w.forEach(function (f) { try { f(); } catch (e) {} }); }
function startSay(key) {
  AUD.lastKey = key;
  if (!AUD.available || AUD.muted || !key) { AUD.ended = true; return; }
  var a = audioEl();
  try { a.pause(); } catch (e) {}
  AUD.ended = false;
  a.onended = function () { AUD.ended = true; flushAudio(); };
  a.onerror = function () { AUD.ended = true; flushAudio(); };
  a.src = 'audio/' + key + '.m4a';
  try { a.playbackRate = Math.min(2, Math.max(1, S.speed / 2)); } catch (e) {}
  var p = a.play();
  if (p && p.catch) p.catch(function () { AUD.blocked = true; showGate(); AUD.ended = true; flushAudio(); });
}
function waitSay(fallbackMs, done) {
  if (!AUD.available || AUD.muted || AUD.ended) { setTimeout(done, fallbackMs); return; }
  var t = setTimeout(function () { try { AUD.el.pause(); } catch (e) {} done(); }, 22000);
  AUD.waiters.push(function () { clearTimeout(t); done(); });
}
function lineKey(P, i) { return P.id + '-' + (i + 1 < 10 ? '0' : '') + (i + 1); }
function toggleMute() {
  AUD.muted = !AUD.muted;
  try { localStorage.setItem('cnc-mute', AUD.muted ? '1' : '0'); } catch (e) {}
  if (AUD.muted && AUD.el) { try { AUD.el.pause(); } catch (e) {} AUD.ended = true; flushAudio(); }
  var b = document.getElementById('btnSound');
  if (b) b.textContent = AUD.muted ? '🔇' : '🔊';
}

/* ---------- رسم القطعة ---------- */
var SC = 1.1, OX = 40, OY = 174;
function sx(x) { return OX + x * SC; }
function sy(y) { return OY - y * SC; }

function boardSVG() {
  return '<div class="boardwrap"><svg id="board" viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg">' +
    '<defs><linearGradient id="wood" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#c99a63"/><stop offset=".5" stop-color="#bd8a52"/><stop offset="1" stop-color="#a9743f"/></linearGradient>' +
    '<pattern id="gr" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M11 0H0V11" fill="none" stroke="#00000022" stroke-width=".6"/></pattern></defs>' +
    '<rect x="40" y="20" width="220" height="154" fill="url(#wood)" stroke="#7a5230" stroke-width="1.4" rx="2"/>' +
    '<rect x="40" y="20" width="220" height="154" fill="url(#gr)"/>' +
    '<path id="pthRapid" fill="none" stroke="#3f6f96" stroke-width="1" stroke-dasharray="4 4" opacity=".85"/>' +
    '<path id="pthCut" fill="none" stroke="#5a2c08" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>' +
    '<g id="gZero"><circle cx="40" cy="174" r="4" fill="none" stroke="#b8860b" stroke-width="1.4"/>' +
    '<path d="M40 166v16M32 174h16" stroke="#b8860b" stroke-width=".9" opacity=".8"/></g>' +
    '<g id="gTool"><circle id="toolC" cx="40" cy="174" r="4.5" fill="none" stroke="#128a4c" stroke-width="1.6"/>' +
    '<path id="toolX" d="" stroke="#128a4c" stroke-width="1.2"/><path id="toolY" d="" stroke="#128a4c" stroke-width="1.2"/></g>' +
    '<text x="266" y="176" fill="#6d8ba6" font-size="9" font-family="Arial">X</text>' +
    '<text x="44" y="16" fill="#6d8ba6" font-size="9" font-family="Arial">Y</text>' +
    '</svg></div>';
}

function drawBoard() {
  var pc = document.getElementById('pthCut'), pr = document.getElementById('pthRapid');
  if (!pc) return;
  pc.setAttribute('d', pathD(S.cutPts));
  pr.setAttribute('d', pathD(S.rapidPts));
  var cx = sx(S.pos.x), cy = sy(S.pos.y);
  var tc = document.getElementById('toolC'), tx = document.getElementById('toolX'), ty = document.getElementById('toolY');
  var bit = 3, P = S.progId ? getProg(S.progId) : null;
  if (P && P.bit) bit = P.bit;
  tc.setAttribute('cx', cx); tc.setAttribute('cy', cy);
  tc.setAttribute('r', Math.max(3.2, bit * SC / 2));
  tx.setAttribute('d', 'M' + (cx - 9) + ' ' + cy + 'H' + (cx + 9));
  ty.setAttribute('d', 'M' + cx + ' ' + (cy - 9) + 'V' + (cy + 9));
}
function pathD(segs) {
  var d = '';
  for (var i = 0; i < segs.length; i++) {
    var s = segs[i]; if (!s.length) continue;
    d += 'M' + sx(s[0].x).toFixed(1) + ' ' + sy(s[0].y).toFixed(1);
    for (var k = 1; k < s.length; k++) d += 'L' + sx(s[k].x).toFixed(1) + ' ' + sy(s[k].y).toFixed(1);
  }
  return d;
}

/* ---------- شريط الحالة ---------- */
function statusHTML() {
  var st = S.estop ? 'al' : (S.status === 'run' && !S.paused ? 'run' : (S.status === 'run' ? 'pa' : ''));
  var stTxt = S.estop ? '⛔ إيقاف طارئ' : (S.status === 'run' ? (S.paused ? '⏸ متوقف مؤقتًا' : '▶ شغّال') : '● جاهز');
  return '<div class="stat">' +
    '<span class="s ' + st + '">' + stTxt + '</span>' +
    '<span class="s">' + (S.spindleOn ? '🌀 سبيندل ' + S.rpm : '⭕ سبيندل مقفول') + '</span>' +
    '<span class="s">' + (S.clamped ? '🔒 القطعة متثبتة' : '⚠️ القطعة مش متثبتة') + '</span>' +
    '<span class="s">' + (S.homed ? '🏠 متعمول هوم' : '❓ مش متعمول هوم') + '</span>' +
    '</div>';
}
function droHTML() {
  var cut = S.pos.z < 0;
  return '<div class="dro">' +
    '<div><span>X</span><b>' + fmt(S.pos.x) + '</b></div>' +
    '<div><span>Y</span><b>' + fmt(S.pos.y) + '</b></div>' +
    '<div' + (cut ? ' class="cut"' : '') + '><span>Z</span><b>' + fmt(S.pos.z) + '</b></div>' +
    '</div>';
}

/* ---------- الشاشة الرئيسية ---------- */
function viewHome() {
  S.view = 'home'; save();
  startSay('home');
  hTitle.textContent = '🪵 محاكي CNC راوتر';
  hSub.textContent = 'ورشة الخشب · اتعلم قبل ما تلمس الماكينة';
  var cards = D.sections.map(function (s) {
    return '<div class="card tap" data-sec="' + s.id + '"><div class="ic">' + s.icon + '</div>' +
      '<div><div class="tt">' + esc(s.title) + '</div><div class="mm">' + esc(s.sub) + '</div></div></div>';
  }).join('');
  var doneT = 0; D.panelTasks.forEach(function (t) { if (S.doneTasks[t.id]) doneT++; });
  var doneP = Object.keys(S.doneProgs).length;
  var ansN = Object.keys(S.answers).length;
  var resume = (S.progId && S.line > 0) ? '<div class="card"><h2>كمّل من آخر نقطة</h2><p class="mut">وقفت في برنامج ' +
    esc(getProg(S.progId).title) + ' عند السطر ' + (S.line + 1) + '.</p>' +
    '<button class="btn" data-act="resume">▶ كمّل من هنا</button></div>' : '';
  app.innerHTML = resume +
    '<div class="card"><h2>البرنامج ده بيعلّمك إيه؟</h2><p>ماكينة راوتر حقيقية على الشاشة: لوحة تحكم بنفس أزرار الماكينة، وبرامج G-code بتشتغل أمر أمر على قطعة خشب، وشرح لكل أمر. كل غلطة بتعملها هنا بتوريك نتيجتها من غير ما تخسر بنطة ولا قطعة.</p>' +
    '<div class="prog"><i style="width:' + Math.round((doneT + doneP + ansN) / (D.panelTasks.length + D.programs.length + D.drills.length) * 100) + '%"></i></div>' +
    '<p class="mut">خلصت ' + doneT + ' من ' + D.panelTasks.length + ' تمارين لوحة · ' + doneP + ' من ' + D.programs.length + ' برامج · ' + ansN + ' من ' + D.drills.length + ' سؤال</p></div>' +
    cards +
    '<div class="foot"><button class="btn g" data-act="reset">↺ ابدأ من الأول</button></div>';
  app.querySelectorAll('[data-sec]').forEach(function (b) {
    b.onclick = function () { openSection(b.getAttribute('data-sec')); };
  });
  var r = app.querySelector('[data-act=resume]'); if (r) r.onclick = function () { openProgram(S.progId, true); };
  app.querySelector('[data-act=reset]').onclick = hardReset;
}

function openSection(id) {
  if (id === 'panel') viewPanel();
  else if (id === 'gcode') viewGcodeList();
  else if (id === 'safety') viewSafety();
  else if (id === 'drills') viewDrills();
  else if (id === 'ref') viewRef();
  else if (id === 'calc') viewCalc();
}

/* ---------- لوحة التحكم ---------- */
function viewPanel() {
  S.view = 'panel'; S.cutPts = []; S.rapidPts = []; save();
  startSay('sec-panel');
  hTitle.textContent = '🎛️ لوحة التحكم';
  hSub.textContent = 'جرّب الماكينة بإيدك — من غير خوف';
  var t = D.panelTasks[S.taskIdx] || D.panelTasks[D.panelTasks.length - 1];
  app.innerHTML =
    '<div id="liveTop">' + statusHTML() + boardSVG() + droHTML() + '</div>' +
    '<div class="card"><h2>تحريك المحاور</h2>' +
    '<div class="steps" id="stepSel">' +
    [0.1, 1, 10, 100].map(function (v) { return '<button data-step="' + v + '" class="' + (S.step === v ? 'on' : '') + '">' + v + ' مم</button>'; }).join('') +
    '</div>' +
    '<div class="jog">' +
    '<div class="ph"></div><button data-jog="y,1">▲ Y+</button><div class="ph"></div>' +
    '<button data-jog="x,-1">◀ X−</button><div class="lbl">خطوة<br>' + S.step + ' مم</div><button data-jog="x,1">X+ ▶</button>' +
    '<div class="ph"></div><button data-jog="y,-1">▼ Y−</button><div class="ph"></div>' +
    '</div>' +
    '<div class="row2" style="margin:0"><button class="btn g" data-jog="z,1">Z+ طلوع</button><button class="btn g" data-jog="z,-1">Z− نزول</button></div></div>' +
    '<div class="card"><h2>السبيندل</h2>' +
    '<div class="row3">' +
    '<button class="btn g" data-rpm="-2000">− ٢٠٠٠</button>' +
    '<div style="text-align:center;padding:8px 0"><b class="big" id="rpmTxt">' + S.rpm + '</b><div class="mut" style="font-size:11px">لفة/دقيقة</div></div>' +
    '<button class="btn g" data-rpm="2000">+ ٢٠٠٠</button>' +
    '</div>' +
    '<div class="row2"><button class="btn" data-act="spindle">' + (S.spindleOn ? '⭕ وقّف السبيندل (M5)' : '🌀 شغّل السبيندل (M3)') + '</button>' +
    '<button class="btn g" data-act="clamp">' + (S.clamped ? '🔓 فك القطعة' : '🔒 ثبّت القطعة') + '</button></div></div>' +
    '<div class="card"><h2>الهوم وتصفير القطعة</h2>' +
    '<div class="row2"><button class="btn g" data-act="home">🏠 هوم</button><button class="btn g" data-act="zeroXY">📍 صفر X و Y</button></div>' +
    '<div class="row2"><button class="btn g" data-act="zeroZ">⬇️ صفر Z (على سطح القطعة)</button><button class="btn g" data-act="gozero">🎯 اذهب للصفر</button></div>' +
    '<p class="mut">الهوم بيقول للماكينة مكانها الحقيقي. صفر القطعة بيقولها القطعة فين. الاتنين مش بديل عن بعض.</p></div>' +
    '<div class="task"><div class="ttl">' + esc(t.title) + '</div><div class="mut" style="font-size:13px;margin-bottom:6px">' + esc(t.why) + '</div><div id="chkList">' + chkHTML(t) + '</div></div>' +
    '<button class="estop" data-act="estop">⛔ إيقاف طارئ (E-STOP)</button>' +
    '<div class="row2" style="margin-top:8px"><button class="btn g" data-act="resetAlarm">↺ إعادة ضبط</button><button class="btn g" data-act="nextTask">التمرين اللي بعده ➜</button></div>';

  app.querySelectorAll('[data-step]').forEach(function (b) {
    b.onclick = function () { S.step = parseFloat(b.getAttribute('data-step')); save(); viewPanel(); };
  });
  app.querySelectorAll('[data-jog]').forEach(function (b) {
    b.onclick = function () { var p = b.getAttribute('data-jog').split(','); jog(p[0], parseInt(p[1], 10)); };
  });
  app.querySelectorAll('[data-rpm]').forEach(function (b) {
    b.onclick = function () {
      S.rpm = Math.min(24000, Math.max(4000, S.rpm + parseInt(b.getAttribute('data-rpm'), 10)));
      save(); viewPanel();
    };
  });
  app.querySelector('[data-act=spindle]').onclick = function () {
    if (S.estop) return toast('فك الإيقاف الطارئ الأول', 'bad');
    S.spindleOn = !S.spindleOn; if (!S.spindleOn) toast('السبيندل وقف (M5)'); save(); viewPanel();
  };
  app.querySelector('[data-act=clamp]').onclick = function () { S.clamped = !S.clamped; save(); viewPanel(); };
  app.querySelector('[data-act=home]').onclick = doHome;
  app.querySelector('[data-act=zeroXY]').onclick = function () {
    if (!S.homed) return toast('اعمل هوم الأول — من غير هوم الصفر مش مضمون', 'bad');
    S.off.x += S.pos.x; S.off.y += S.pos.y; S.pos.x = 0; S.pos.y = 0; S.zeroXY = true;
    toast('تم: المكان ده بقى صفر X و Y', 'ok'); save(); viewPanel();
  };
  app.querySelector('[data-act=zeroZ]').onclick = function () {
    if (!S.homed) return toast('اعمل هوم الأول', 'bad');
    S.off.z += S.pos.z; S.pos.z = 0; S.zeroZ = true;
    toast('تم: سطح القطعة بقى Z = 0', 'ok'); save(); viewPanel();
  };
  app.querySelector('[data-act=gozero]').onclick = function () {
    if (S.estop) return toast('فك الإيقاف الطارئ الأول', 'bad');
    S.pos = { x: 0, y: 0, z: 5 }; drawBoard(); refreshLive(); toast('رحت لصفر القطعة');
  };
  app.querySelector('[data-act=estop]').onclick = estop;
  app.querySelector('[data-act=resetAlarm]').onclick = resetAlarm;
  app.querySelector('[data-act=nextTask]').onclick = function () {
    S.taskIdx = (S.taskIdx + 1) % D.panelTasks.length; save(); viewPanel();
  };
  drawBoard();
}

function chkHTML(t) {
  return t.checks.map(function (c) {
    var on = checkState(c.id);
    return '<div class="chk' + (on ? ' on' : '') + '"><span class="b">' + (on ? '✓' : '') + '</span><span>' + esc(c.t) + '</span></div>';
  }).join('');
}
function checkState(id) {
  if (id === 'clamp') return S.clamped;
  if (id === 'home' || id === 'home2') return S.homed;
  if (id === 'spindle') return S.spindleOn && S.rpm >= 10000;
  if (id === 'x20') return Math.abs(S.pos.x - 20) <= 1;
  if (id === 'y20') return Math.abs(S.pos.y - 20) <= 1;
  if (id === 'zdown') return S.pos.z <= -1.5 && S.pos.z >= -3.2 && S.spindleOn;
  if (id === 'zeroXY') return S.zeroXY;
  if (id === 'zeroZ') return S.zeroZ;
  return false;
}
function refreshLive() {
  var top = document.getElementById('liveTop');
  if (top) { top.innerHTML = statusHTML() + boardSVG() + droHTML(); drawBoard(); }
  var t = D.panelTasks[S.taskIdx];
  if (t && document.getElementById('chkList')) {
    var all = true;
    t.checks.forEach(function (c) { if (!checkState(c.id)) all = false; });
    document.getElementById('chkList').innerHTML = chkHTML(t);
    if (all && !S.doneTasks[t.id]) {
      S.doneTasks[t.id] = true; save();
      startSay('fb-done');
      toast('التمرين تم ✓', 'ok');
      setTimeout(function () { if (S.view === 'panel') viewPanel(); }, 900);
    }
  }
}

function jog(axis, dir) {
  if (S.estop) return toast('فك الإيقاف الطارئ الأول', 'bad');
  if (S.status === 'run') return toast('الماكينة شغالة — وقف البرنامج الأول', 'bad');
  S.pos[axis] += dir * S.step;
  var m = { x: S.pos.x + S.off.x, y: S.pos.y + S.off.y, z: S.pos.z + S.off.z };
  if (m.x < -5) m.x = -5; if (m.x > 205) m.x = 205;
  if (m.y < -5) m.y = -5; if (m.y > 145) m.y = 145;
  if (m.z < -25) m.z = -25; if (m.z > 80) m.z = 80;
  S.pos = { x: m.x - S.off.x, y: m.y - S.off.y, z: m.z - S.off.z };
  save(); refreshLive();
}
function doHome() {
  if (S.estop) return toast('فك الإيقاف الطارئ الأول', 'bad');
  if (S.status === 'run') return toast('وقف البرنامج الأول', 'bad');
  S.pos = { x: 0, y: 0, z: 0 }; S.off = { x: 0, y: 0, z: 0 };
  S.homed = true; S.zeroXY = false; S.zeroZ = false;
  toast('هوم تم — الماكينة عرفت مكانها', 'ok'); save();
  if (S.view === 'panel') viewPanel();
}
function estop() {
  S.estop = true; S.status = 'alarm'; S.spindleOn = false; stopAnim(); stopAudio();
  toast('إيقاف طارئ! الحركة والسبيندل وقفوا', 'bad');
  save(); if (S.view === 'panel') viewPanel(); else if (S.view === 'run') renderRun();
}
function resetAlarm() {
  S.estop = false; S.status = 'idle'; S.paused = false;
  toast('تم إعادة الضبط — اعمل هوم قبل أي شغل', 'ok');
  save(); if (S.view === 'panel') viewPanel(); else if (S.view === 'run') renderRun();
}

/* ---------- G-code ---------- */
function viewGcodeList() {
  S.view = 'gcode'; save();
  startSay('sec-gcode');
  hTitle.textContent = '📜 G-code خطوة بخطوة';
  hSub.textContent = 'شوف البرنامج بيشتغل على القطعة أمر أمر';
  app.innerHTML = D.programs.map(function (p) {
    var done = S.doneProgs[p.id] ? ' <span class="pill on">تم ✓</span>' : '';
    return '<div class="card tap" data-p="' + p.id + '"><div class="ic">📄</div><div><div class="tt">' + esc(p.title) + done +
      '</div><div class="mm">' + esc(p.sub) + ' · ' + p.lines.length + ' سطر</div></div></div>';
  }).join('') +
    '<div class="card"><p class="mut">كل برنامج بيشتغل لوحده أول ما تفتحه. تقدر توقف مؤقتًا، تعيد السطر، تزوّد السرعة، أو توقف خالص.</p></div>';
  app.querySelectorAll('[data-p]').forEach(function (b) {
    b.onclick = function () { openProgram(b.getAttribute('data-p'), false); };
  });
}

function openProgram(id, resume) {
  var P = getProg(id); if (!P) return;
  S.view = 'run'; S.progId = id; S.status = 'idle'; S.paused = false; S.estop = false;
  S.cutPts = []; S.rapidPts = [];
  if (!resume) { S.line = 0; S.pos = { x: 0, y: 0, z: 5 }; S.off = { x: 0, y: 0, z: 0 }; S.homed = true; }
  save(); renderRun();
  startSay(P.id + '-intro');
  setTimeout(function () { if (S.view === 'run') playRun(); }, 900);
}

function renderRun() {
  var P = getProg(S.progId); if (!P) return viewGcodeList();
  S.view = 'run';
  hTitle.textContent = '📜 ' + P.title;
  hSub.textContent = 'بيتشغّل تلقائي · وقف في أي وقت';
  var L = P.lines[Math.min(S.line, P.lines.length - 1)];
  app.innerHTML =
    '<div id="liveTop">' + statusHTML() + boardSVG() + droHTML() + '</div>' +
    '<div class="nowline" id="nowline">' + esc(L ? L.c : '') + '</div>' +
    '<div class="explain" id="exp">' + (L ? esc(L.x) : '') + '</div>' +
    '<div class="ctrl">' +
    '<button class="btn" data-act="pp">' + (S.paused ? '▶ كمّل' : '⏸ وقف مؤقت') + '</button>' +
    '<button class="btn g" data-act="replay">🔁 اسمع تاني</button>' +
    '<button class="btn g" data-act="speed">⏩ سرعة ' + S.speed + '×</button>' +
    '<button class="btn g" data-act="restart">↺ من الأول</button>' +
    '<button class="btn r" data-act="stop">■ إيقاف</button>' +
    (S.estop ? '<button class="btn o" data-act="resetAlarm">↺ إعادة ضبط</button>' : '') +
    '</div>' +
    '<div class="card"><div class="row2" style="margin:0">' +
    '<button class="btn g sm" data-act="clamp">' + (S.clamped ? '🔒 القطعة متثبتة' : '⚠️ ثبّت القطعة') + '</button>' +
    '<button class="btn g sm" data-act="spindle">' + (S.spindleOn ? '🌀 السبيندل شغال' : '⭕ شغّل السبيندل') + '</button>' +
    '</div></div>' +
    '<div class="card"><h2>البرنامج كله</h2><div id="glines">' + gcodeListHTML(P) + '</div></div>';

  app.querySelector('[data-act=pp]').onclick = function () { S.paused = !S.paused; save(); renderRun(); if (!S.paused) playRun(); };
  app.querySelector('[data-act=replay]').onclick = function () {
    var P = getProg(S.progId);
    startSay(lineKey(P, S.line));
  };
  app.querySelector('[data-act=speed]').onclick = function () { S.speed = S.speed >= 8 ? 1 : S.speed * 2; save(); renderRun(); };
  app.querySelector('[data-act=restart]').onclick = function () { openProgram(S.progId, false); };
  app.querySelector('[data-act=stop]').onclick = function () { stopAnim(); stopAudio(); S.status = 'idle'; S.paused = true; save(); renderRun(); toast('البرنامج وقف'); };
  var ra = app.querySelector('[data-act=resetAlarm]'); if (ra) ra.onclick = function () { resetAlarm(); renderRun(); };
  app.querySelector('[data-act=clamp]').onclick = function () { S.clamped = !S.clamped; save(); renderRun(); };
  app.querySelector('[data-act=spindle]').onclick = function () {
    S.spindleOn = !S.spindleOn; if (S.spindleOn && S.rpm < 4000) S.rpm = 12000; save(); renderRun();
  };
  drawBoard();
}
function gcodeListHTML(P) {
  return P.lines.map(function (l, i) {
    var cls = i === S.line ? 'cur' : (i < S.line ? 'done' : '');
    return '<div class="gline ' + cls + '"><span class="n">' + (i + 1) + '</span><span>' + esc(l.c) + '</span></div>';
  }).join('');
}
function setNow(i) {
  var P = getProg(S.progId); if (!P) return;
  var L = P.lines[i];
  var n = document.getElementById('nowline'), e = document.getElementById('exp'), g = document.getElementById('glines');
  if (n) n.textContent = L ? L.c : '';
  if (e) e.textContent = L ? L.x : '';
  if (g) g.innerHTML = gcodeListHTML(P);
}

/* ---------- مشغّل البرنامج ---------- */
var animRAF = null, animTimer = null;
function stopAnim() {
  if (animRAF) cancelAnimationFrame(animRAF), animRAF = null;
  if (animTimer) clearTimeout(animTimer), animTimer = null;
}
function parseWords(c) {
  var s = c.replace(/\([^)]*\)/g, '').replace(/;.*$/, '').toUpperCase();
  var out = {}, re = /([A-Z])\s*(-?\d*\.?\d+)/g, m;
  while ((m = re.exec(s))) out[m[1]] = parseFloat(m[2]);
  return out;
}
function arcPoints(st, en, i, j, cw) {
  var cx = st.x + (i || 0), cy = st.y + (j || 0);
  var r = Math.hypot(st.x - cx, st.y - cy) || 1;
  var a0 = Math.atan2(st.y - cy, st.x - cx);
  var same = Math.abs(en.x - st.x) < 0.001 && Math.abs(en.y - st.y) < 0.001;
  var a1 = Math.atan2(en.y - cy, en.x - cx);
  var sweep;
  if (same) sweep = cw ? -Math.PI * 2 : Math.PI * 2;
  else {
    sweep = a1 - a0;
    if (cw) { while (sweep >= 0) sweep -= Math.PI * 2; }
    else { while (sweep <= 0) sweep += Math.PI * 2; }
  }
  var n = Math.max(14, Math.round(Math.abs(sweep) * r / 1.6)), pts = [];
  for (var k = 1; k <= n; k++) {
    var a = a0 + sweep * k / n;
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), z: st.z });
  }
  return pts;
}

function playRun() {
  if (S.view !== 'run' || S.paused || S.estop) return;
  stopAnim();
  var P = getProg(S.progId); if (!P) return;
  if (S.line >= P.lines.length) return finishProg(P);
  var L = P.lines[S.line], w = parseWords(L.c);
  S.status = 'run';
  setNow(S.line);
  var top = document.getElementById('liveTop');
  if (top) { top.innerHTML = statusHTML() + boardSVG() + droHTML(); drawBoard(); }

  // أوامر مش حركة
  var isMotion = (w.G === 0 || w.G === 1 || w.G === 2 || w.G === 3) && (w.X !== undefined || w.Y !== undefined || w.Z !== undefined);
  if (w.G === 21) { /* mm */ }
  if (w.G === 90) { /* absolute */ }
  if (w.G === 54) { /* work coords */ }
  if (w.M === 3 || w.M === 4) { S.spindleOn = true; }
  if (w.M === 5) { S.spindleOn = false; }
  if (w.S !== undefined) S.rpm = w.S;
  if (w.F !== undefined) S.feed = w.F;
  if (w.M === 30 || w.M === 2) { S.spindleOn = false; }

  if (!isMotion) {
    drawBoard(); refreshRunTop();
    var wait = Math.min(2800, Math.max(900, L.x.length * 30)) / S.speed;
    startSay(lineKey(P, S.line));
    waitSay(wait, function () { S.line++; save(); playRun(); });
    return;
  }

  var st = { x: S.pos.x, y: S.pos.y, z: S.pos.z };
  var en = { x: S.pos.x, y: S.pos.y, z: S.pos.z };
  if (w.X !== undefined) en.x = w.X;
  if (w.Y !== undefined) en.y = w.Y;
  if (w.Z !== undefined) en.z = w.Z;

  var pts = [], rapid = (w.G === 0);
  if (w.G === 2 || w.G === 3) pts = arcPoints(st, en, w.I, w.J, w.G === 2);
  else pts = [en];

  var dist = 0, prev = st;
  pts.forEach(function (p) { dist += Math.hypot(p.x - prev.x, p.y - prev.y, p.z - prev.z); prev = p; });
  var feed = rapid ? 3000 : (S.feed || 1200);
  var dur = Math.max(180, Math.min(2400, dist * 60000 / feed / 6 / S.speed));

  // فحوصات أمان
  var cutting = en.z < -0.01 || (pts.length && pts[pts.length - 1].z < -0.01);
  if (cutting && !S.spindleOn) { return alarmRun('البنطة نزلت والسبيندل مقفول — البنطة اتكسرت. لازم M3 و S قبل أي قص.'); }
  if (cutting && !S.clamped) { return alarmRun('القطعة مش متثبتة — اتحركت مع البنطة والقص اتلخبط. ثبّت القطعة الأول.'); }
  if (cutting && en.z < -(P.bit * 1.8)) { toast('عمق القص أكبر من قطر البنطة — ده بيكسرها. المفروض ≤ ' + P.bit + ' مم في المرة', 'bad'); }
  if (en.z < -D.board.t) { return alarmRun('البنطة خرمت الطاولة — نزلت أعمق من سُمك الخشب (' + D.board.t + ' مم).'); }

  startSay(lineKey(P, S.line));
  var seg = [st], t0 = null;
  function frame(ts) {
    if (S.view !== 'run' || S.paused || S.estop) return;
    if (t0 === null) t0 = ts;
    var k = Math.min(1, (ts - t0) / dur);
    var idx = k * pts.length, i0 = Math.floor(idx), fr = idx - i0;
    var a = i0 === 0 ? st : pts[i0 - 1], b = pts[Math.min(i0, pts.length - 1)];
    var cur = { x: a.x + (b.x - a.x) * fr, y: a.y + (b.y - a.y) * fr, z: a.z + (b.z - a.z) * fr };
    S.pos = cur; seg.push(cur);
    var tmp = S.cutPts, tmp2 = S.rapidPts;
    if (rapid) { S.rapidPts = tmp2.concat([seg]); } else { S.cutPts = tmp.concat([seg]); }
    drawBoard();
    if (rapid) S.rapidPts = tmp2; else S.cutPts = tmp;
    if (k < 1) { animRAF = requestAnimationFrame(frame); return; }
    S.pos = { x: en.x, y: en.y, z: en.z };
    var full = [st].concat(pts);
    if (rapid) S.rapidPts.push(full); else S.cutPts.push(full);
    drawBoard(); refreshRunTop();
    S.line++; save();
    var wait = Math.min(2200, Math.max(400, L.x.length * 20)) / S.speed;
    waitSay(wait, function () { playRun(); });
  }
  animRAF = requestAnimationFrame(frame);
}

function refreshRunTop() {
  var top = document.getElementById('liveTop');
  if (top) { top.innerHTML = statusHTML() + boardSVG() + droHTML(); drawBoard(); }
}
function alarmRun(msg) {
  stopAnim(); stopAudio(); S.estop = true; S.status = 'alarm'; S.spindleOn = false; S.paused = true;
  save(); renderRun();
  try { window.__alarm = msg; } catch (e2) {}
  var e = document.getElementById('exp');
  if (e) e.innerHTML = '<b style="color:#b3261e">⛔ وقفنا:</b> ' + esc(msg) + '<br><br><b>الصح:</b> ثبّت القطعة، شغّل السبيندل، واتأكد من صفر Z، وبعدين اضغط «إعادة ضبط» وابدأ من الأول.';
  toast(msg, 'bad');
}
function finishProg(P) {
  S.status = 'idle'; S.spindleOn = false; S.paused = true;
  S.doneProgs[P.id] = true; save();
  startSay('fb-done');
  setNow(P.lines.length - 1);
  var e = document.getElementById('exp');
  if (e) e.innerHTML = '<b>البرنامج خلص ✓</b> البنطة رجعت فوق القطعة والسبيندل وقف. لو عايز تشغله تاني اضغط «من الأول».';
  refreshRunTop();
  toast('البرنامج خلص ✓', 'ok');
}

/* ---------- الأمان ---------- */
function viewSafety() {
  S.view = 'safety'; save();
  startSay('sec-safety');
  hTitle.textContent = '⚠️ الأمان والأخطاء الشائعة';
  hSub.textContent = 'كل غلطة ونتيجتها وإزاي تتجنبها';
  app.innerHTML = '<div class="card"><p>اضغط على أي بند يفتح: اللي بيحصل، العلامة اللي تشوفها، والصح.</p></div>' +
    D.safety.map(function (s, i) {
      var open = S.safetyOpen[i];
      return '<div class="sf" data-i="' + i + '"><div class="h">' + esc(s.h) + '</div>' + (open ? '<div class="bd">' + s.b + '</div>' : '') + '</div>';
    }).join('');
  app.querySelectorAll('[data-i]').forEach(function (b) {
    b.onclick = function () { var i = b.getAttribute('data-i'); S.safetyOpen[i] = !S.safetyOpen[i]; viewSafety(); };
  });
}

/* ---------- التمارين ---------- */
function viewDrills() {
  S.view = 'drills'; save();
  startSay('sec-drills');
  hTitle.textContent = '🎯 تمارين وسيناريوهات';
  hSub.textContent = 'مواقف من الورشة — وكل إجابة ليها تصحيح';
  var d = D.drills[S.drillIdx];
  if (!d) return viewDrillsDone();
  var a = S.answers[d.id];
  var opts = d.opts.map(function (o, i) {
    var cls = 'opt';
    if (a) { if (o.ok) cls += ' right'; else if (a.pick === i) cls += ' wrong'; }
    return '<button class="' + cls + '" data-o="' + i + '"' + (a ? ' disabled' : '') + '>' + esc(o.t) + '</button>';
  }).join('');
  var fb = '';
  if (a) {
    var picked = d.opts[a.pick];
    fb = '<div class="fb">' + (picked.ok ? '<b>✓ إجابة صح</b><br>' : '<span class="no">✕ مش دقيق</span><br>') + picked.fb.replace(/^(صح|غلط)\.\s*/, '') +
      (picked.ok ? '' : '<br><br><b>الإجابة الصح:</b> ' + esc(d.opts.filter(function (o) { return o.ok; })[0].t) + ' — ' + esc(d.opts.filter(function (o) { return o.ok; })[0].fb)) + '</div>';
  }
  var correct = 0; Object.keys(S.answers).forEach(function (k) { if (S.answers[k].ok) correct++; });
  app.innerHTML =
    '<div class="card"><div class="mut">سؤال ' + (S.drillIdx + 1) + ' من ' + D.drills.length + ' · صح ' + correct + '</div>' +
    '<div class="prog"><i style="width:' + Math.round(Object.keys(S.answers).length / D.drills.length * 100) + '%"></i></div></div>' +
    '<div class="card"><h2>' + esc(d.q) + '</h2>' + opts + fb + '</div>' +
    '<div class="row2"><button class="btn g" data-act="prev">◀ السابق</button><button class="btn" data-act="next">' +
    (a ? (S.drillIdx + 1 >= D.drills.length ? 'النتيجة ➜' : 'السؤال اللي بعده ➜') : 'تخطي') + '</button></div>';
  if (!a && S.spokenQ !== d.id) { S.spokenQ = d.id; setTimeout(function () { startSay('q-' + (S.drillIdx + 1)); }, 250); }
  app.querySelectorAll('[data-o]').forEach(function (b) {
    b.onclick = function () {
      var i = parseInt(b.getAttribute('data-o'), 10);
      S.answers[d.id] = { pick: i, ok: d.opts[i].ok };
      startSay(d.opts[i].ok ? 'fb-ok' : 'fb-no');
      save(); viewDrills();
    };
  });
  app.querySelector('[data-act=prev]').onclick = function () { if (S.drillIdx > 0) { S.drillIdx--; save(); viewDrills(); } };
  app.querySelector('[data-act=next]').onclick = function () {
    if (S.drillIdx + 1 >= D.drills.length) { S.drillIdx = D.drills.length; save(); viewDrills(); }
    else { S.drillIdx++; save(); viewDrills(); }
  };
}
function viewDrillsDone() {
  var correct = 0; Object.keys(S.answers).forEach(function (k) { if (S.answers[k].ok) correct++; });
  var pct = Math.round(correct / D.drills.length * 100);
  app.innerHTML = '<div class="card"><h2>النتيجة: ' + correct + ' من ' + D.drills.length + ' (' + pct + '%)</h2>' +
    '<p>' + (pct >= 80 ? 'ممتاز — تقدر تقف جانب الماكينة وتفهم اللي بيحصل.' : pct >= 50 ? 'كويس، بس راجع قسم الأمان تاني قبل ما تشتغل لوحدك.' : 'راجع قسم الأمان والأخطاء الأول، وبعدين ارجع للتمارين.') + '</p>' +
    '<button class="btn g" data-act="again">↺ أعد التمارين</button></div>';
  app.querySelector('[data-act=again]').onclick = function () { S.answers = {}; S.drillIdx = 0; save(); viewDrills(); };
}

/* ---------- المرجع ---------- */
function viewRef() {
  S.view = 'ref'; save();
  startSay('sec-ref');
  hTitle.textContent = '📖 مرجع الأوامر';
  hSub.textContent = 'G و M ومعناهم بالعامية';
  app.innerHTML = '<div class="card"><table class="tb"><tr><th>الأمر</th><th>معناه</th></tr>' +
    D.ref.map(function (r) { return '<tr><td class="c">' + esc(r.c) + '</td><td>' + esc(r.t) + '</td></tr>'; }).join('') +
    '</table></div>';
}

/* ---------- الحاسبة ---------- */
function viewCalc() {
  S.view = 'calc'; save();
  startSay('sec-calc');
  hTitle.textContent = '🧮 حاسبة سرعة القص';
  hSub.textContent = 'أرقام تبدأ بيها بدل التخمين';
  app.innerHTML = '<div class="card">' +
    '<label class="fl">الخامة</label><select id="cMat">' + D.materials.map(function (m) { return '<option value="' + m.id + '">' + esc(m.name) + '</option>'; }).join('') + '</select>' +
    '<label class="fl">قطر البنطة (مم)</label><select id="cBit"><option>3</option><option>4</option><option>6</option><option>8</option></select>' +
    '<label class="fl">عدد الأسنان (Flutes)</label><select id="cFl"><option value="1">1</option><option value="2">2</option></select>' +
    '<label class="fl">سرعة الدوران (لفة/دقيقة)</label><input type="number" id="cRpm" value="16000" step="500" min="4000" max="24000">' +
    '<div class="row2" style="margin-top:12px"><button class="btn" data-act="calc">احسب</button></div>' +
    '<div id="cOut" style="margin-top:12px"></div></div>' +
    '<div class="card"><p class="mut">القاعدة: التغذية = سرعة الدوران × عدد الأسنان × حمل الرقاقة. لو التغذية قليلة واللفات عالية = حرق. لو التغذية عالية واللفات قليلة = كسر. عمق القص في المرة الواحدة ما يزيدش عن قطر البنطة في الخشب الطري، ونص القطر في القاسي.</p></div>';
  app.querySelector('[data-act=calc]').onclick = doCalc;
  doCalc();
}
function doCalc() {
  var mid = document.getElementById('cMat').value;
  var bit = parseFloat(document.getElementById('cBit').value);
  var fl = parseFloat(document.getElementById('cFl').value);
  var rpm = parseFloat(document.getElementById('cRpm').value) || 16000;
  var m = D.materials.filter(function (x) { return x.id === mid; })[0];
  var feed = Math.round(rpm * fl * m.chipload / 10) * 10;
  var depth = (m.id === 'oak' || m.id === 'acrylic') ? bit * 0.5 : bit;
  var inRange = rpm >= m.rpm[0] && rpm <= m.rpm[1];
  document.getElementById('cOut').innerHTML =
    '<div class="dro" style="grid-template-columns:1fr 1fr"><div><span>سرعة التغذية F</span><b>' + feed + '</b><span style="font-size:11px">مم/دقيقة</span></div>' +
    '<div><span>عمق القص في المرة</span><b>' + depth.toFixed(1) + '</b><span style="font-size:11px">مم</span></div></div>' +
    '<p class="mut">' + (inRange ? '✓ اللفات في المدى المناسب لـ' + esc(m.name) + ' (' + m.rpm[0] + '–' + m.rpm[1] + ').' :
      '⚠️ اللفات بره المدى المناسب لـ' + esc(m.name) + ' (' + m.rpm[0] + '–' + m.rpm[1] + ').') +
    ' مثال برنامج: <span class="mono">S' + rpm + ' F' + feed + '</span> وكل مرة تنزل ' + depth.toFixed(1) + ' مم.</p>';
}

/* ---------- إعادة الضبط ---------- */
function hardReset() {
  try { localStorage.removeItem(LS); } catch (e) {}
  stopAnim();
  S = {
    view: 'home', pos: { x: 0, y: 0, z: 0 }, off: { x: 0, y: 0, z: 0 },
    homed: false, zeroXY: false, zeroZ: false, spindleOn: false, rpm: 12000, feed: 1200, step: 10,
    clamped: false, estop: false, status: 'idle', progId: null, line: 0, speed: 2, paused: false,
    cutPts: [], rapidPts: [], taskIdx: 0, doneTasks: {}, drillIdx: 0, answers: {}, doneProgs: {}, safetyOpen: {}
  };
  viewHome(); toast('بدأنا من الأول — كل حاجة اتمسحت', 'ok');
}

/* ---------- التشغيل ---------- */
var bs = document.getElementById('btnSound');
if (bs) { bs.textContent = AUD.muted ? '🔇' : '🔊'; bs.onclick = toggleMute; }
document.getElementById('btnHome').onclick = function () { stopAnim(); if (S.status === 'run') { S.status = 'idle'; S.paused = true; } viewHome(); };

var had = load();
var _p = S.progId ? getProg(S.progId) : null;
if (had && _p && S.line > 0 && S.line < _p.lines.length) {
  S.view = 'run';
  renderRun();
  setTimeout(function () { if (S.view === 'run') { S.paused = false; playRun(); toast('كمّلت من آخر نقطة'); } }, 1100);
} else {
  viewHome();
}
save();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
})();
