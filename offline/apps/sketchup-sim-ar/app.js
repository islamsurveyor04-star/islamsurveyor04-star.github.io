/* محاكي سكتش أب بالعربي — محرك ثلاثي الأبعاد بسيط */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ctx = cv.getContext('2d');
  var LESSONS = window.SKP_LESSONS || [];
  var AUDIO_BASE = '../../audio/sketchup-sim-ar/';
  var VOICE = (window.SKP_VOICE !== false);

  var S = {
    boxes: [], measures: [], uid: 0,
    yaw: -0.62, pitch: 0.55, scale: 90, cx: 0, cy: 0,
    mouse: null, mat: '#c46a4a'
  };
  var player = { li: 0, si: 0, playing: false, speed: 1, timer: null };
  var tool = { name: '', pts: [], stage: 0, sel: null };
  var practice = false;
  var audio = new Audio(); audio.preload = 'auto';
  function audioIndicator(on) { try { var b = document.getElementById('replay'); if (b) { b.classList.toggle('playing', !!on); b.textContent = on ? '🔊 بيشرح' : '🔊'; } } catch (e) { } }
  audio.addEventListener('play', function () { audioIndicator(true); });
  audio.addEventListener('playing', function () { audioIndicator(true); });
  audio.addEventListener('ended', function () { audioIndicator(false); });
  audio.addEventListener('pause', function () { audioIndicator(false); });
  audio.addEventListener('error', function () { audioIndicator(false); });
  var W = 0, H = 0, DPR = 1;

  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  function nid(p) { S.uid++; return (p || 'm') + S.uid; }

  /* ---------- إسقاط ---------- */
  function proj(x, y, z) {
    var cy = Math.cos(S.yaw), sy = Math.sin(S.yaw);
    var xr = x * cy - y * sy, yr = x * sy + y * cy;
    var cp = Math.cos(S.pitch), sp = Math.sin(S.pitch);
    return {
      x: S.cx + xr * S.scale,
      y: S.cy + (yr * sp - z * cp) * S.scale,
      d: yr * cp + z * sp
    };
  }
  function unproj(px, py) { // على مستوى الأرض z=0
    var xr = (px - S.cx) / S.scale, ys = (py - S.cy) / S.scale;
    var yr = ys / Math.max(0.18, Math.sin(S.pitch));
    var cy = Math.cos(S.yaw), sy = Math.sin(S.yaw);
    return [xr * cy + yr * sy, -xr * sy + yr * cy];
  }
  function shade(hex, f) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.min(255, Math.round(r * f)));
    g = Math.max(0, Math.min(255, Math.round(g * f)));
    b = Math.max(0, Math.min(255, Math.round(b * f)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }
  function boxFaces(b) {
    var x1 = b.x, y1 = b.y, x2 = b.x + b.w, y2 = b.y + b.d, z1 = b.z0 || 0, z2 = z1 + b.h;
    var P = function (x, y, z) { return proj(x, y, z); };
    return [
      { pts: [P(x1, y1, z2), P(x2, y1, z2), P(x2, y2, z2), P(x1, y2, z2)], f: 1.12, name: 'top' },
      { pts: [P(x1, y1, z1), P(x2, y1, z1), P(x2, y2, z1), P(x1, y2, z1)], f: 0.55, name: 'bottom' },
      { pts: [P(x1, y1, z1), P(x2, y1, z1), P(x2, y1, z2), P(x1, y1, z2)], f: 0.92, name: 'front' },
      { pts: [P(x1, y2, z1), P(x2, y2, z1), P(x2, y2, z2), P(x1, y2, z2)], f: 0.72, name: 'back' },
      { pts: [P(x1, y1, z1), P(x1, y2, z1), P(x1, y2, z2), P(x1, y1, z2)], f: 0.82, name: 'left' },
      { pts: [P(x2, y1, z1), P(x2, y2, z1), P(x2, y2, z2), P(x2, y1, z2)], f: 0.64, name: 'right' }
    ];
  }
  function faceAt(px, py) { // يرجع أعلى وجه تحت الماوس (الأعلى ارتفاعًا)
    var best = null, bd = 1e9;
    var sorted = S.boxes.slice().sort(function (a, b) { return ((b.z0 || 0) + b.h) - ((a.z0 || 0) + a.h); });
    sorted.forEach(function (b) {
      if (best) return;
      var fs = boxFaces(b);
      var top = fs[0], sum = 0;
      var inside = pointInPoly(px, py, top.pts);
      var cxp = 0, cyp = 0;
      top.pts.forEach(function (p) { cxp += p.x / 4; cyp += p.y / 4; });
      var d = Math.hypot(px - cxp, py - cyp);
      if (inside && d < bd) { bd = d; best = { box: b, face: 'top' }; }
    });
    if (best) return best;
    sorted.forEach(function (b) {
      var fs = boxFaces(b);
      fs.forEach(function (f) {
        if (pointInPoly(px, py, f.pts)) {
          var cxp = 0, cyp = 0;
          f.pts.forEach(function (p) { cxp += p.x / 4; cyp += p.y / 4; });
          var d = Math.hypot(px - cxp, py - cyp);
          if (d < bd) { bd = d; best = { box: b, face: f.name }; }
        }
      });
    });
    return best;
  }
  function pointInPoly(px, py, pts) {
    var inside = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i].x, yi = pts[i].y, xj = pts[j].x, yj = pts[j].y;
      if (((yi > py) !== (yj > py)) && (px < (xj - xi) * (py - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }

  /* ---------- الرسم ---------- */
  function resize() {
    var r = cv.parentNode.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(320, r.width); H = Math.max(220, r.height);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    S.cx = W / 2; S.cy = H / 2 + H * 0.12;
  }
  function fit() {
    var maxx = 6, maxy = 4, maxz = 3;
    S.boxes.forEach(function (b) {
      maxx = Math.max(maxx, b.x + b.w); maxy = Math.max(maxy, b.y + b.d); maxz = Math.max(maxz, (b.z0 || 0) + b.h);
    });
    var span = Math.max(maxx, maxy, maxz) * 1.9;
    S.scale = Math.max(18, Math.min((W / (span * 1.6)), (H / (span * 1.35))));
    S.cx = W / 2 - (maxx / 2) * S.scale * 0.5;
    S.cy = H / 2 + (maxy / 2) * S.scale * 0.35 + maxz * S.scale * 0.1;
  }
  function drawGrid() {
    var ext = 9;
    ctx.lineWidth = 1;
    for (var i = 0; i <= ext; i++) {
      var a = proj(i, 0, 0), b = proj(i, ext, 0);
      ctx.strokeStyle = 'rgba(90,120,140,.18)';
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      var c = proj(0, i, 0), d = proj(ext, i, 0);
      ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(d.x, d.y); ctx.stroke();
    }
    // محاور
    var O = proj(0, 0, 0);
    var ax = proj(2.2, 0, 0), ay = proj(0, 2.2, 0), az = proj(0, 0, 2.2);
    [[ax, '#d94a3d'], [ay, '#3fa34d'], [az, '#2f6fd0']].forEach(function (p) {
      ctx.strokeStyle = p[1]; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(O.x, O.y); ctx.lineTo(p[0].x, p[0].y); ctx.stroke();
    });
  }
  function drawScene() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#e7eef3'; ctx.fillRect(0, 0, W, H);
    drawGrid();
    var faces = [];
    S.boxes.forEach(function (b) {
      var fs = boxFaces(b);
      fs.forEach(function (f) {
        var d = (f.pts[0].d + f.pts[1].d + f.pts[2].d + f.pts[3].d) / 4;
        faces.push({ pts: f.pts, d: d, f: f.f, color: b.color, sel: (tool.sel === b.id) });
      });
    });
    faces.sort(function (a, b) { return b.d - a.d; });
    faces.forEach(function (fa) {
      ctx.beginPath();
      ctx.moveTo(fa.pts[0].x, fa.pts[0].y);
      for (var i = 1; i < fa.pts.length; i++) ctx.lineTo(fa.pts[i].x, fa.pts[i].y);
      ctx.closePath();
      ctx.fillStyle = shade(fa.color, fa.f);
      ctx.fill();
      ctx.strokeStyle = fa.sel ? '#e8912d' : 'rgba(40,60,80,.55)';
      ctx.lineWidth = fa.sel ? 3 : 1.2;
      ctx.stroke();
    });
    S.measures.forEach(function (m) {
      var a = proj(m.a[0], m.a[1], m.a[2]), b = proj(m.b[0], m.b[1], m.b[2]);
      ctx.strokeStyle = '#1b2b38'; ctx.lineWidth = 2; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
      [[a], [b]].forEach(function (q) {
        ctx.beginPath(); ctx.arc(q[0].x, q[0].y, 4, 0, 6.2832); ctx.fillStyle = '#1b2b38'; ctx.fill();
      });
      var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      ctx.font = '900 16px Tahoma, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var tw = ctx.measureText(m.label).width;
      ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fillRect(mx - tw / 2 - 8, my - 14, tw + 16, 28);
      ctx.strokeStyle = '#e8912d'; ctx.lineWidth = 2; ctx.strokeRect(mx - tw / 2 - 8, my - 14, tw + 16, 28);
      ctx.fillStyle = '#8a4b00'; ctx.fillText(m.label, mx, my);
    });
    // معاينة الرسم
    if (tool.name === 'RECTANGLE' && tool.pts.length && S.mouse) {
      var p1 = tool.pts[0], p2 = S.mouse;
      var z = [proj(p1[0], p1[1], 0), proj(p2[0], p1[1], 0), proj(p2[0], p2[1], 0), proj(p1[0], p2[1], 0)];
      ctx.beginPath(); ctx.moveTo(z[0].x, z[0].y);
      for (var k = 1; k < 4; k++) ctx.lineTo(z[k].x, z[k].y);
      ctx.closePath();
      ctx.strokeStyle = '#e8912d'; ctx.lineWidth = 2.5; ctx.stroke();
      ctx.fillStyle = 'rgba(232,145,45,.18)'; ctx.fill();
    }
    if (tool.name === 'MEASURE' && tool.pts.length && S.mouse) {
      var a2 = proj(tool.pts[0][0], tool.pts[0][1], 0), b2 = proj(S.mouse[0], S.mouse[1], 0);
      ctx.strokeStyle = '#1b2b38'; ctx.lineWidth = 2; ctx.setLineDash([6, 5]);
      ctx.beginPath(); ctx.moveTo(a2.x, a2.y); ctx.lineTo(b2.x, b2.y); ctx.stroke(); ctx.setLineDash([]);
      var dd = Math.hypot(S.mouse[0] - tool.pts[0][0], S.mouse[1] - tool.pts[0][1]);
      ctx.font = '900 15px Tahoma, sans-serif'; ctx.fillStyle = '#1b2b38';
      ctx.textAlign = 'center'; ctx.fillText(dd.toFixed(2) + ' م', (a2.x + b2.x) / 2, (a2.y + b2.y) / 2 - 10);
    }
    requestAnimationFrame(drawScene);
  }

  /* ---------- الأوامر ---------- */
  function addBox(o) {
    var b = { id: o.id || nid('b'), x: o.x, y: o.y, w: o.w, d: o.d, z0: o.z0 || 0, h: o.h || 0.02, color: o.color || '#d9c9a8' };
    S.boxes.push(b); return b;
  }
  function pushBox(id, h, animate) {
    var b = null;
    S.boxes.forEach(function (x) { if (x.id === id) b = x; });
    if (!b) return;
    if (animate) { b.h0 = b.h; b.hT = h; b.t0 = performance.now(); }
    else b.h = h;
  }
  function tickAnim() {
    var now = performance.now();
    S.boxes.forEach(function (b) {
      if (b.hT == null) return;
      var p = Math.min(1, (now - b.t0) / 720);
      var e = 1 - Math.pow(1 - p, 3);
      b.h = b.h0 + (b.hT - b.h0) * e;
      if (p >= 1) { b.h = b.hT; b.hT = null; }
    });
    requestAnimationFrame(tickAnim);
  }
  function applyOp(op, instant) {
    if (!op) return;
    switch (op.op) {
      case 'tool': setActive(op.v); break;
      case 'prompt': $('prompt').textContent = op.v; break;
      case 'box': addBox(op); break;
      case 'push': pushBox(op.id, op.h, !instant); break;
      case 'paint': S.boxes.forEach(function (b) { if (b.id === op.id) b.color = op.color; }); break;
      case 'orbit': S.yaw = op.yaw; S.pitch = op.pitch; break;
      case 'measure': S.measures.push({ a: op.a, b: op.b, label: op.label }); break;
    }
  }
  function reset() { S.boxes = []; S.measures = []; S.uid = 0; S.yaw = -0.62; S.pitch = 0.55; }
  function currentLesson() { return LESSONS[player.li] || { steps: [] }; }
  function clipId() { return currentLesson().id + '-' + String(player.si + 1).padStart(2, '0'); }

  function go(n) {
    var L = currentLesson();
    if (!L.steps || !L.steps.length) return;
    n = Math.max(0, Math.min(L.steps.length - 1, n));
    stopTimer();
    player.si = n;
    reset();
    (L.base || []).forEach(function (o) { applyOp(o, true); });
    for (var i = 0; i < n; i++) (L.steps[i].act || []).forEach(function (o) { applyOp(o, true); });
    S.boxes.forEach(function (b) { b.hT = null; });
    S.measures = [];
    (L.steps[n].act || []).forEach(applyOp);
    fit();
    var st = L.steps[n];
    $('steptext').textContent = st.t;
    $('stepnum').textContent = 'خطوة ' + ar(n + 1) + ' من ' + ar(L.steps.length);
    $('lessonbadge').textContent = L.title.split(':')[0];
    $('jump').value = n + 1;
    $('progbar').style.width = ((n + 1) / L.steps.length * 100) + '%';
    setFocus(st.focus);
    if (player.playing) playAudio();
    updateLessons();
  }
  function setFocus(f) {
    document.querySelectorAll('.tbtn').forEach(function (b) { b.classList.remove('hot', 'active'); });
    var m = { 'btn-rect': 'btn-rect', 'btn-push': 'btn-push', 'btn-orbit': 'btn-orbit', 'btn-tape': 'btn-tape', 'btn-paint': 'btn-paint', 'btn-select': 'btn-select' };
    if (m[f]) $(m[f]).classList.add('hot');
  }
  function setActive(cmd) {
    document.querySelectorAll('.tbtn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-cmd') === cmd); });
  }
  function stopTimer() { if (player.timer) { clearTimeout(player.timer); player.timer = null; } }
  function playAudio() {
    stopTimer();
    var txt = (currentLesson().steps[player.si].t || '');
    if (!VOICE) { scheduleNext(Math.max(4200, txt.length * 85)); return; }
    try { audio.pause(); } catch (e) { }
    audio.src = AUDIO_BASE + clipId() + '.mp3';
    audio.playbackRate = player.speed;
    audio.onended = function () { if (player.playing) scheduleNext(700); };
    audio.onerror = function () { if (player.playing) scheduleNext(Math.max(4500, txt.length * 95)); };
    var pr = audio.play();
    if (pr && pr.catch) pr.catch(function () { if (player.playing) scheduleNext(Math.max(4500, txt.length * 95)); });
  }
  function scheduleNext(ms) {
    stopTimer();
    player.timer = setTimeout(function () { if (player.playing) nextStep(); }, Math.max(900, ms / player.speed));
  }
  function nextStep() {
    var L = currentLesson();
    if (player.si + 1 < L.steps.length) go(player.si + 1);
    else { player.playing = false; $('play').textContent = '▶'; }
  }
  function togglePlay() {
    player.playing = !player.playing;
    $('play').textContent = player.playing ? '⏸' : '▶';
    if (player.playing) playAudio(); else { stopTimer(); try { audio.pause(); } catch (e) { } }
  }

  /* ---------- واجهة ---------- */
  function renderLessons() {
    var box = $('lessons'); box.innerHTML = '';
    LESSONS.forEach(function (L, i) {
      var b = document.createElement('button');
      b.className = 'lsn' + (i === player.li ? ' on' : ''); b.type = 'button'; b.textContent = L.title;
      b.onclick = function () {
        player.li = i; $('ltitle').textContent = L.title; $('ltask').textContent = L.task;
        renderLessons(); go(0);
      };
      box.appendChild(b);
    });
  }
  function updateLessons() {
    document.querySelectorAll('#lessons .lsn').forEach(function (b, i) { b.classList.toggle('on', i === player.li); });
  }
  function setMode(p) {
    practice = p;
    $('btn-mode').classList.toggle('on', p);
    $('btn-mode').textContent = p ? 'رجّع الشرح' : 'جرّب بنفسك';
    $('practicehint').hidden = !p;
    $('stepbox').style.opacity = p ? .45 : 1;
    if (!p) { tool = { name: '', pts: [], stage: 0, sel: null }; setActive(''); }
    $('prompt').textContent = p ? 'اختار أداة وابدأ' : '—';
  }
  function startTool(cmd) {
    if (!practice) return;
    if (tool.name === cmd) { tool = { name: '', pts: [], stage: 0, sel: null }; setActive(''); return; }
    tool = { name: cmd, pts: [], stage: 0, sel: null };
    setActive(cmd);
    var msgs = { RECTANGLE: 'دوس على نقطة على الأرض', PUSHPULL: 'دوس على المجسم', MEASURE: 'دوس على نقطة', PAINT: 'دوس على المجسم بعد ما تختار اللون', ERASE: 'دوس على المجسم', ORBIT: 'اسحب بالماوس للف', SELECT: 'دوس على مجسم' };
    $('prompt').textContent = msgs[cmd] || '—';
    $('toolhud').textContent = cmd;
  }
  function canvasXY(ev) {
    var r = cv.getBoundingClientRect();
    var cx = ev.touches ? ev.touches[0].clientX : ev.clientX;
    var cyy = ev.touches ? ev.touches[0].clientY : ev.clientY;
    return [cx - r.left, cyy - r.top];
  }
  function onClick(ev) {
    if (!practice) return;
    var p = canvasXY(ev);
    var g = unproj(p[0], p[1]);
    g = [Math.round(g[0] * 4) / 4, Math.round(g[1] * 4) / 4];
    var hit = faceAt(p[0], p[1]);
    switch (tool.name) {
      case 'RECTANGLE':
        tool.pts.push(g);
        if (tool.pts.length === 2) {
          var a = tool.pts[0], b = tool.pts[1];
          addBox({ x: Math.min(a[0], b[0]), y: Math.min(a[1], b[1]), w: Math.abs(b[0] - a[0]) || .25, d: Math.abs(b[1] - a[1]) || .25, h: 0.02, color: '#d9c9a8' });
          tool.pts = []; $('prompt').textContent = 'المستطيل اتّرسم — دلوقتي جرّب الدفع لأعلى';
        }
        break;
      case 'PUSHPULL':
        if (tool.stage === 0) { if (hit) { tool.sel = hit.box.id; tool.stage = 1; tool.pts = [p]; $('prompt').textContent = 'اسحب لفوق ودوس تاني لتحديد الارتفاع'; } }
        else {
          var dy = (tool.pts[0][1] - p[1]) / S.scale * 2.2;
          var b2 = null; S.boxes.forEach(function (b) { if (b.id === tool.sel) b2 = b; });
          if (b2) pushBox(b2.id, Math.max(0.1, Math.min(9, (b2.h || 0) + dy)), true);
          tool.stage = 0; tool.sel = null; $('prompt').textContent = 'الارتفاع اتغير';
        }
        break;
      case 'PAINT':
        if (hit) { hit.box.color = S.mat; $('prompt').textContent = 'اتلوّن'; }
        break;
      case 'ERASE':
        if (hit) { S.boxes = S.boxes.filter(function (b) { return b.id !== hit.box.id; }); $('prompt').textContent = 'اتمسح'; }
        break;
      case 'MEASURE':
        tool.pts.push(g);
        if (tool.pts.length === 2) {
          var d = Math.hypot(tool.pts[1][0] - tool.pts[0][0], tool.pts[1][1] - tool.pts[0][1]);
          S.measures.push({ a: [tool.pts[0][0], tool.pts[0][1], 0], b: [tool.pts[1][0], tool.pts[1][1], 0], label: d.toFixed(2) + ' م' });
          $('measurehud').textContent = d.toFixed(2) + ' م';
          tool.pts = [];
        }
        break;
      case 'SELECT':
        tool.sel = hit ? hit.box.id : null; break;
    }
  }
  function bind() {
    $('play').onclick = togglePlay;
    $('next').onclick = function () { player.playing = false; $('play').textContent = '▶'; go(player.si + 1); };
    $('prev').onclick = function () { player.playing = false; $('play').textContent = '▶'; go(player.si - 1); };
    $('replay').onclick = playAudio;
    $('jump').onchange = function () { var v = parseInt(this.value, 10); if (!isNaN(v)) go(v - 1); };
    $('speed').onclick = function () {
      var arr = [1, 1.25, 1.5, 2, 0.75], i = arr.indexOf(player.speed);
      player.speed = arr[(i + 1) % arr.length]; this.textContent = '×' + player.speed; audio.playbackRate = player.speed;
    };
    $('btn-mode').onclick = function () { setMode(!practice); };
    document.querySelectorAll('.tbtn').forEach(function (b) { b.onclick = function () { startTool(b.getAttribute('data-cmd')); }; });
    document.querySelectorAll('.mat').forEach(function (m) {
      m.onclick = function () {
        document.querySelectorAll('.mat').forEach(function (x) { x.classList.remove('sel'); });
        m.classList.add('sel'); S.mat = m.getAttribute('data-color');
      };
    });
    cv.addEventListener('mousemove', function (ev) {
      var p = canvasXY(ev);
      S.mouse = unproj(p[0], p[1]);
      if (practice && tool.name === 'ORBIT' && ev.buttons === 1) {
        S.yaw += (ev.movementX || 0) * 0.008;
        S.pitch = Math.max(0.12, Math.min(1.2, S.pitch - (ev.movementY || 0) * 0.004));
      }
    });
    cv.addEventListener('mouseleave', function () { S.mouse = null; });
    cv.addEventListener('click', onClick);
    cv.addEventListener('touchstart', function (ev) { onClick(ev); }, { passive: true });
    cv.addEventListener('wheel', function (ev) { ev.preventDefault(); S.scale = Math.max(14, Math.min(260, S.scale * (ev.deltaY > 0 ? 0.92 : 1.08))); }, { passive: false });
    document.addEventListener('keydown', function (e) {
      if (e.target && e.target.tagName === 'INPUT') return;
      if (e.key === 'Escape') { tool = { name: '', pts: [], stage: 0, sel: null }; setActive(''); }
      if (e.key === 'ArrowLeft') { player.playing = false; $('play').textContent = '▶'; go(player.si + 1); }
      if (e.key === 'ArrowRight') { player.playing = false; $('play').textContent = '▶'; go(player.si - 1); }
      if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    });
    window.addEventListener('resize', resize);
  }
  function init() {
    resize(); fit();
    if (!LESSONS.length) return;
    $('ltitle').textContent = LESSONS[0].title;
    $('ltask').textContent = LESSONS[0].task;
    renderLessons(); bind(); go(0);
    player.playing = true; $('play').textContent = '⏸'; playAudio();
    requestAnimationFrame(drawScene); requestAnimationFrame(tickAnim);
  }
  window.__skp = {
    state: S, go: go, mode: setMode, tool: function () { return tool; },
    boxes: function () { return S.boxes.map(function (b) { return { id: b.id, w: b.w, d: b.d, h: Math.round(b.h * 100) / 100, color: b.color, z0: b.z0 }; }); },
    xy: function (x, y, z) { var p = proj(x, y, z || 0); return [p.x, p.y]; },
    lessons: function () { return LESSONS; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
