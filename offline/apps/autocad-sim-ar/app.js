/* محاكي أوتوكاد بالعربي — المحرك */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ctx = cv.getContext('2d');
  var LESSONS = window.CAD_LESSONS || [];
  var AUDIO_BASE = '../../audio/autocad-sim-ar/';
  var VOICE = (window.CAD_VOICE !== false);

  /* ---------------- الحالة ---------------- */
  var S = {
    ents: [], layers: { '0': { color: '#e8eef3', on: true } }, cur: '0',
    blocks: {}, uid: 0, view: { s: 1, ox: 0, oy: 0 }, mouse: null, hover: null
  };
  var player = { li: 0, si: 0, playing: false, speed: 1, timer: null, auto: true };
  var tool = { name: '', pts: [], sel: [], stage: 0 };
  var audio = new Audio(); audio.preload = 'auto';
  function audioIndicator(on) { try { var b = document.getElementById('replay'); if (b) { b.classList.toggle('playing', !!on); b.textContent = on ? '🔊 بيشرح' : '🔊'; } } catch (e) { } }
  audio.addEventListener('play', function () { audioIndicator(true); });
  audio.addEventListener('playing', function () { audioIndicator(true); });
  audio.addEventListener('ended', function () { audioIndicator(false); });
  audio.addEventListener('pause', function () { audioIndicator(false); });
  audio.addEventListener('error', function () { audioIndicator(false); });
  var W = 0, H = 0, DPR = 1;

  function nid(p) { S.uid++; return (p || 'e') + S.uid; }
  function byId(id) { for (var i = 0; i < S.ents.length; i++) if (S.ents[i].id === id) return S.ents[i]; return null; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  function fmt(v) { return (Math.round(v) / 1000).toFixed(2); }

  /* ---------------- هندسة ---------------- */
  function inter(p1, p2, p3, p4) {
    var d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
    if (Math.abs(d) < 1e-9) return null;
    var t = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
    var u = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
    if (t < -0.001 || t > 1.001 || u < -0.001 || u > 1.001) return null;
    return [p1[0] + t * (p2[0] - p1[0]), p1[1] + t * (p2[1] - p1[1])];
  }
  function segsOf(e) {
    if (!e) return [];
    if (e.type === 'line') return [[e.a, e.b]];
    if (e.type === 'rect' || e.type === 'hatch') {
      var a = e.a, b = e.b;
      return [[[a[0], a[1]], [b[0], a[1]]], [[b[0], a[1]], [b[0], b[1]]], [[b[0], b[1]], [a[0], b[1]]], [[a[0], b[1]], [a[0], a[1]]]];
    }
    if (e.type === 'rrect') {
      var A = e.a, B = e.b;
      var x1 = Math.min(A[0], B[0]), x2 = Math.max(A[0], B[0]), y1 = Math.min(A[1], B[1]), y2 = Math.max(A[1], B[1]);
      var R = Math.min(e.r || 300, (x2 - x1) / 2, (y2 - y1) / 2);
      var sg = [];
      sg.push([[x1 + R, y1], [x2 - R, y1]]);
      sg.push([[x2, y1 + R], [x2, y2 - R]]);
      sg.push([[x2 - R, y2], [x1 + R, y2]]);
      sg.push([[x1, y2 - R], [x1, y1 + R]]);
      var cor = [[x2 - R, y1 + R, -90], [x2 - R, y2 - R, 0], [x1 + R, y2 - R, 90], [x1 + R, y1 + R, 180]];
      for (var ci = 0; ci < cor.length; ci++) {
        var cx = cor[ci][0], cy = cor[ci][1], st = cor[ci][2], pv = null;
        for (var k = 0; k <= 6; k++) {
          var an = (st + 90 * k / 6) * Math.PI / 180;
          var pt = [cx + R * Math.cos(an), cy + R * Math.sin(an)];
          if (pv) sg.push([pv, pt]);
          pv = pt;
        }
      }
      return sg;
    }
    if (e.type === 'text') {
      var h = e.h || 300, w = Math.max(h, String(e.s || '').length * h * 0.55);
      var q = [[e.p[0] - w, e.p[1] - h], [e.p[0], e.p[1] - h], [e.p[0], e.p[1] + h * 0.25], [e.p[0] - w, e.p[1] + h * 0.25]];
      return [[q[0], q[1]], [q[1], q[2]], [q[2], q[3]], [q[3], q[0]]];
    }
    return [];
  }
  function dist2seg(p, a, b) {
    var vx = b[0] - a[0], vy = b[1] - a[1], wx = p[0] - a[0], wy = p[1] - a[1];
    var L2 = vx * vx + vy * vy; if (!L2) return Math.hypot(wx, wy);
    var t = Math.max(0, Math.min(1, (wx * vx + wy * vy) / L2));
    return Math.hypot(p[0] - (a[0] + t * vx), p[1] - (a[1] + t * vy));
  }
  function pickClosed(p) {
    for (var i = S.ents.length - 1; i >= 0; i--) {
      var e = S.ents[i];
      if (e.type !== 'rect' && e.type !== 'rrect') continue;
      var x1 = Math.min(e.a[0], e.b[0]), x2 = Math.max(e.a[0], e.b[0]);
      var y1 = Math.min(e.a[1], e.b[1]), y2 = Math.max(e.a[1], e.b[1]);
      if (p[0] >= x1 && p[0] <= x2 && p[1] >= y1 && p[1] <= y2) return e;
    }
    return null;
  }
  function hitTest(p) {
    var best = null, bd = 1e9;
    for (var i = S.ents.length - 1; i >= 0; i--) {
      var e = S.ents[i];
      if (e.type === 'circle') {
        var d = Math.abs(Math.hypot(p[0] - e.c[0], p[1] - e.c[1]) - e.r);
        if (d < bd) { bd = d; best = e; }
      } else if (e.type === 'dim' || e.type === 'block') {
        continue;
      } else {
        segsOf(e).forEach(function (sg) {
          var d = dist2seg(p, sg[0], sg[1]);
          if (d < bd) { bd = d; best = e; }
        });
      }
    }
    return bd < 220 ? best : null; // ٢٢٠ مم حول الخط
  }

  /* ---------------- الرسم ---------------- */
  function resize() {
    var r = cv.parentNode.getBoundingClientRect();
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = Math.max(320, r.width); H = Math.max(220, r.height);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    cv.style.width = W + 'px'; cv.style.height = H + 'px';
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (S.fit) fitView();
  }
  function bbox() {
    var x1 = 1e9, y1 = 1e9, x2 = -1e9, y2 = -1e9, any = false;
    function add(x, y) { any = true; if (x < x1) x1 = x; if (y < y1) y1 = y; if (x > x2) x2 = x; if (y > y2) y2 = y; }
    S.ents.forEach(function (e) {
      if (e.type === 'line') { add(e.a[0], e.a[1]); add(e.b[0], e.b[1]); }
      else if (e.type === 'rect') { add(e.a[0], e.a[1]); add(e.b[0], e.b[1]); }
      else if (e.type === 'circle') { add(e.c[0] - e.r, e.c[1] - e.r); add(e.c[0] + e.r, e.c[1] + e.r); }
      else if (e.type === 'dim') { add(e.a[0], e.a[1]); add(e.b[0], e.b[1]); }
      else if (e.type === 'block') { add(e.at[0] - 800, e.at[1] - 800); add(e.at[0] + 800, e.at[1] + 800); }
    });
    if (!any) { x1 = -500; y1 = -500; x2 = 5000; y2 = 4200; }
    return [x1, y1, x2, y2];
  }
  function fitView() {
    var b = bbox(), bw = Math.max(400, b[2] - b[0]), bh = Math.max(400, b[3] - b[1]);
    var pad = 90;
    var s = Math.min((W - pad * 2) / bw, (H - pad * 2) / bh);
    S.view.s = s;
    S.view.ox = (W - bw * s) / 2 - b[0] * s;
    S.view.oy = (H - bh * s) / 2 + b[3] * s;
    S.fit = false;
  }
  function X(x) { return x * S.view.s + S.view.ox; }
  function Y(y) { return S.view.oy - y * S.view.s; }
  function MX(px) { return (px - S.view.ox) / S.view.s; }
  function MY(py) { return (S.view.oy - py) / S.view.s; }

  function drawGrid() {
    var step = 1000;
    while (step * S.view.s < 42) step *= 2;
    var x0 = MX(0), x1 = MX(W), y0 = MY(H), y1 = MY(0);
    ctx.lineWidth = 1;
    for (var gx = Math.floor(x0 / step) * step; gx <= x1; gx += step) {
      ctx.strokeStyle = Math.abs(gx) < 1 ? 'rgba(120,190,255,.42)' : 'rgba(255,255,255,.06)';
      ctx.beginPath(); ctx.moveTo(X(gx), 0); ctx.lineTo(X(gx), H); ctx.stroke();
    }
    for (var gy = Math.floor(y0 / step) * step; gy <= y1; gy += step) {
      ctx.strokeStyle = Math.abs(gy) < 1 ? 'rgba(120,255,170,.36)' : 'rgba(255,255,255,.06)';
      ctx.beginPath(); ctx.moveTo(0, Y(gy)); ctx.lineTo(W, Y(gy)); ctx.stroke();
    }
  }
  function prog(e, now) {
    if (!e.anim) return 1;
    var p = (now - e.anim) / 620;
    return p >= 1 ? 1 : (p < 0 ? 0 : p);
  }
  function drawEnt(e, now) {
    var p = prog(e, now);
    var col = (S.layers[e.layer] && S.layers[e.layer].color) || '#e8eef3';
    var sel = tool.sel.indexOf(e.id) > -1;
    if (sel) col = '#7bd1ff';
    ctx.strokeStyle = col; ctx.fillStyle = col;
    ctx.lineWidth = e.type === 'dim' ? 1.4 : 2.2;
    ctx.lineCap = 'round';
    if (e.type === 'line') {
      var ax = X(e.a[0]), ay = Y(e.a[1]), bx = X(e.b[0]), by = Y(e.b[1]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + (bx - ax) * p, ay + (by - ay) * p); ctx.stroke();
    } else if (e.type === 'rect') {
      var x1 = X(e.a[0]), y1 = Y(e.b[1]), x2 = X(e.b[0]), y2 = Y(e.a[1]);
      var per = 2 * (Math.abs(x2 - x1) + Math.abs(y2 - y1)), seg = per * p;
      var pts = [[x1, y1], [x2, y1], [x2, y2], [x1, y2], [x1, y1]], acc = 0;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) {
        var l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        if (acc + l <= seg) { ctx.lineTo(pts[i][0], pts[i][1]); acc += l; }
        else { var t = (seg - acc) / l; ctx.lineTo(pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t); break; }
      }
      ctx.stroke();
    } else if (e.type === 'circle') {
      ctx.beginPath();
      ctx.arc(X(e.c[0]), Y(e.c[1]), Math.max(1, e.r * S.view.s), 0, Math.PI * 2 * p);
      ctx.stroke();
    } else if (e.type === 'hatch') {
      var hx1 = Math.min(X(e.a[0]), X(e.b[0])), hx2 = Math.max(X(e.a[0]), X(e.b[0]));
      var hy1 = Math.min(Y(e.a[1]), Y(e.b[1])), hy2 = Math.max(Y(e.a[1]), Y(e.b[1]));
      ctx.save(); ctx.beginPath(); ctx.rect(hx1, hy1, hx2 - hx1, hy2 - hy1); ctx.clip();
      ctx.strokeStyle = col; ctx.globalAlpha = 0.75; ctx.lineWidth = 1.1;
      var step = Math.max(6, 140 * S.view.s), diag = (hx2 - hx1) + (hy2 - hy1);
      for (var hx = hx1 - (hy2 - hy1); hx < hx2; hx += step) {
        ctx.beginPath(); ctx.moveTo(hx, hy2); ctx.lineTo(hx + (hy2 - hy1), hy1); ctx.stroke();
      }
      ctx.restore();
    } else if (e.type === 'text') {
      var fs = Math.max(9, (e.h || 300) * S.view.s);
      ctx.save(); ctx.fillStyle = col; ctx.globalAlpha = p;
      ctx.font = '700 ' + fs.toFixed(1) + 'px Tahoma,Arial,sans-serif';
      ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
      ctx.fillText(e.s || '', X(e.p[0]), Y(e.p[1]));
      ctx.restore();
    } else if (e.type === 'rrect') {
      var rx1 = X(e.a[0]), ry1 = Y(e.b[1]), rw = (e.b[0] - e.a[0]) * S.view.s, rh = (e.b[1] - e.a[1]) * S.view.s;
      var rr = Math.min(Math.max(2, e.r * S.view.s), Math.min(Math.abs(rw), Math.abs(rh)) / 2);
      ctx.beginPath();
      ctx.moveTo(rx1 + rr, ry1);
      ctx.lineTo(rx1 + rw - rr, ry1); ctx.quadraticCurveTo(rx1 + rw, ry1, rx1 + rw, ry1 + rr);
      ctx.lineTo(rx1 + rw, ry1 + rh - rr); ctx.quadraticCurveTo(rx1 + rw, ry1 + rh, rx1 + rw - rr, ry1 + rh);
      ctx.lineTo(rx1 + rr, ry1 + rh); ctx.quadraticCurveTo(rx1, ry1 + rh, rx1, ry1 + rh - rr);
      ctx.lineTo(rx1, ry1 + rr); ctx.quadraticCurveTo(rx1, ry1, rx1 + rr, ry1);
      ctx.stroke();
    } else if (e.type === 'dim') {
      drawDim(e, col, p);
    } else if (e.type === 'block') {
      ctx.save(); ctx.translate(X(e.at[0]), Y(e.at[1]));
      ctx.strokeStyle = col; ctx.lineWidth = 2.2;
      (e.ents || []).forEach(function (ch) {
        if (ch.type === 'line') { ctx.beginPath(); ctx.moveTo(X(ch.a[0]), Y(ch.a[1])); ctx.lineTo(X(ch.b[0]), Y(ch.b[1])); ctx.stroke(); }
        if (ch.type === 'rect') { ctx.strokeRect(X(ch.a[0]), Y(ch.b[1]), (ch.b[0] - ch.a[0]) * S.view.s, (ch.b[1] - ch.a[1]) * S.view.s); }
        if (ch.type === 'circle') { ctx.beginPath(); ctx.arc(X(ch.c[0]), Y(ch.c[1]), ch.r * S.view.s, 0, 6.2832); ctx.stroke(); }
      });
      ctx.restore();
    }
    if (sel) {
      ctx.setLineDash([6, 5]); ctx.strokeStyle = 'rgba(123,209,255,.55)'; ctx.lineWidth = 1.5;
      var bb = entBox(e); ctx.strokeRect(X(bb[0]), Y(bb[3]), (bb[2] - bb[0]) * S.view.s, (bb[3] - bb[1]) * S.view.s);
      ctx.setLineDash([]);
    }
  }
  function entBox(e) {
    if (e.type === 'line') return [Math.min(e.a[0], e.b[0]), Math.min(e.a[1], e.b[1]), Math.max(e.a[0], e.b[0]), Math.max(e.a[1], e.b[1])];
    if (e.type === 'rect') return [Math.min(e.a[0], e.b[0]), Math.min(e.a[1], e.b[1]), Math.max(e.a[0], e.b[0]), Math.max(e.a[1], e.b[1])];
    if (e.type === 'circle') return [e.c[0] - e.r, e.c[1] - e.r, e.c[0] + e.r, e.c[1] + e.r];
    if (e.type === 'text') return [e.p[0] - (e.s || '').length * (e.h || 300) * 0.55, e.p[1] - (e.h || 300), e.p[0], e.p[1] + (e.h || 300) * 0.25];
    if (e.type === 'hatch' || e.type === 'rrect') return [Math.min(e.a[0], e.b[0]), Math.min(e.a[1], e.b[1]), Math.max(e.a[0], e.b[0]), Math.max(e.a[1], e.b[1])];
    return [e.a[0], e.a[1], e.b[0], e.b[1]];
  }
  function drawDim(e, col, p) {
    var a = e.a, b = e.b, off = e.off || -400;
    var dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
    var nx = -dy / L, ny = dx / L; // عمودي
    var sgn = off < 0 ? -1 : 1;
    var o = Math.abs(off);
    var a1 = [a[0] + nx * o * sgn, a[1] + ny * o * sgn];
    var b1 = [b[0] + nx * o * sgn, b[1] + ny * o * sgn];
    ctx.strokeStyle = col; ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(X(a[0]), Y(a[1])); ctx.lineTo(X(a1[0]), Y(a1[1]));
    ctx.moveTo(X(b[0]), Y(b[1])); ctx.lineTo(X(b1[0]), Y(b1[1]));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(X(a1[0]), Y(a1[1]));
    ctx.lineTo(X(a1[0] + (b1[0] - a1[0]) * p), Y(a1[1] + (b1[1] - a1[1]) * p));
    ctx.stroke();
    // علامات الأطراف
    [[a1, b1], [b1, a1]].forEach(function (pair) {
      var q = pair[0], r = pair[1];
      var ux = (r[0] - q[0]) / L, uy = (r[1] - q[1]) / L;
      ctx.beginPath();
      ctx.moveTo(X(q[0] - ux * 90 + nx * 60), Y(q[1] - uy * 90 + ny * 60));
      ctx.lineTo(X(q[0] + ux * 60), Y(q[1] + uy * 60));
      ctx.lineTo(X(q[0] - ux * 90 - nx * 60), Y(q[1] - uy * 90 - ny * 60));
      ctx.stroke();
    });
    var mx = X((a1[0] + b1[0]) / 2), my = Y((a1[1] + b1[1]) / 2);
    var label = (e.label || fmt(L)) + ' م';
    ctx.font = '700 ' + Math.max(12, Math.min(20, 12 + S.view.s * 900)) + 'px Tahoma, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var tw = ctx.measureText(label).width;
    ctx.fillStyle = 'rgba(16,22,27,.85)';
    ctx.fillRect(mx - tw / 2 - 5, my - 12, tw + 10, 24);
    ctx.fillStyle = '#ffd257';
    ctx.fillText(label, mx, my);
  }
  function drawCross() {
    if (!S.mouse) return;
    var snap = snapPoint(S.mouse);
    var sx = X(snap[0]), sy = Y(snap[1]);
    ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, H); ctx.moveTo(0, sy); ctx.lineTo(W, sy); ctx.stroke();
    ctx.strokeStyle = '#9be7ff'; ctx.lineWidth = 1.6;
    ctx.strokeRect(sx - 8, sy - 8, 16, 16);
    if (tool.pts.length) {
      var last = tool.pts[tool.pts.length - 1];
      ctx.setLineDash([7, 6]); ctx.strokeStyle = 'rgba(155,231,255,.85)';
      ctx.beginPath(); ctx.moveTo(X(last[0]), Y(last[1])); ctx.lineTo(sx, sy); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  function drawPreview() {
    var pts = tool.pts;
    if (!pts.length || !S.mouse) return;
    var m = snapPoint(S.mouse);
    ctx.strokeStyle = 'rgba(255,210,87,.9)'; ctx.lineWidth = 2;
    if (tool.name === 'LINE' && pts.length === 1) { ctx.beginPath(); ctx.moveTo(X(pts[0][0]), Y(pts[0][1])); ctx.lineTo(X(m[0]), Y(m[1])); ctx.stroke(); }
    if (tool.name === 'RECTANG' && pts.length === 1) { ctx.strokeRect(X(Math.min(pts[0][0], m[0])), Y(Math.max(pts[0][1], m[1])), Math.abs(m[0] - pts[0][0]) * S.view.s, Math.abs(m[1] - pts[0][1]) * S.view.s); }
    if (tool.name === 'CIRCLE' && pts.length === 1) { ctx.beginPath(); ctx.arc(X(pts[0][0]), Y(pts[0][1]), Math.hypot(m[0] - pts[0][0], m[1] - pts[0][1]) * S.view.s, 0, 6.2832); ctx.stroke(); }
  }
  function loop() {
    var now = performance.now();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#22272d'; ctx.fillRect(0, 0, W, H);
    drawGrid();
    S.ents.forEach(function (e) { if (!S.layers[e.layer] || S.layers[e.layer].on !== false) drawEnt(e, now); });
    drawPreview(); drawCross();
    requestAnimationFrame(loop);
  }

  /* ---------------- الأوامر ---------------- */
  function add(e) { e.id = e.id || nid(); e.anim = performance.now(); S.ents.push(e); S.fit = false; return e; }
  function snapPoint(p) {
    // التقاط لنقاط النهايات القريبة
    var best = null, bd = 12 / S.view.s;
    S.ents.forEach(function (e) {
      segsOf(e).forEach(function (sg) {
        [sg[0], sg[1]].forEach(function (q) {
          var d = Math.hypot(q[0] - p[0], q[1] - p[1]);
          if (d < bd) { bd = d; best = q; }
        });
      });
    });
    if (best) return [best[0], best[1]];
    var g = 50;
    return [Math.round(p[0] / g) * g, Math.round(p[1] / g) * g];
  }

  function doOffset(op) {
    var src = byId(op.src);
    if (!src) return;
    var d = op.d, dir = op.dir || -1;
    if (src.type === 'rect') {
      var a = src.a, b = src.b;
      var x1 = Math.min(a[0], b[0]), x2 = Math.max(a[0], b[0]);
      var y1 = Math.min(a[1], b[1]), y2 = Math.max(a[1], b[1]);
      var k = dir < 0 ? d : -d;
      var ix1 = x1 + k, iy1 = y1 + k, ix2 = x2 - k, iy2 = y2 - k;
      var ids = [];
      ids.push(add({ type: 'line', a: [ix1 - d, iy1], b: [ix2 + d, iy1], layer: src.layer, tag: 'off' }).id);
      ids.push(add({ type: 'line', a: [ix2, iy1 - d], b: [ix2, iy2 + d], layer: src.layer, tag: 'off' }).id);
      ids.push(add({ type: 'line', a: [ix2 + d, iy2], b: [ix1 - d, iy2], layer: src.layer, tag: 'off' }).id);
      ids.push(add({ type: 'line', a: [ix1, iy2 + d], b: [ix1, iy1 - d], layer: src.layer, tag: 'off' }).id);
      S.lastOffset = ids;
      if (op.id) { var first = byId(ids[0]); if (first) { first.id = op.id; S.lastOffset[0] = op.id; } }
    } else if (src.type === 'line') {
      var dx = src.b[0] - src.a[0], dy = src.b[1] - src.a[1], L = Math.hypot(dx, dy) || 1;
      var nx = -dy / L * d * (dir < 0 ? 1 : -1), ny = dx / L * d * (dir < 0 ? 1 : -1);
      add({ type: 'line', id: op.id, a: [src.a[0] + nx, src.a[1] + ny], b: [src.b[0] + nx, src.b[1] + ny], layer: src.layer });
    }
  }
  function trimCorners(ids) {
    var list = ids.map(byId).filter(function (e) { return e && e.type === 'line'; });
    list.forEach(function (e) {
      var ts = [];
      list.forEach(function (o) {
        if (o === e) return;
        var p = inter(e.a, e.b, o.a, o.b);
        if (p) {
          var L = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]) || 1;
          ts.push(Math.hypot(p[0] - e.a[0], p[1] - e.a[1]) / L);
        }
      });
      ts = ts.filter(function (t) { return t > 0.001 && t < 0.999; }).sort(function (x, y) { return x - y; });
      if (ts.length >= 2) {
        var pair = null;
        for (var i = 0; i < ts.length - 1; i++) if (ts[i] <= 0.5 && ts[i + 1] >= 0.5) { pair = [ts[i], ts[i + 1]]; break; }
        if (!pair) pair = [ts[0], ts[1]];
        var A = e.a, B = e.b;
        e.a = [A[0] + (B[0] - A[0]) * pair[0], A[1] + (B[1] - A[1]) * pair[0]];
        e.b = [A[0] + (B[0] - A[0]) * pair[1], A[1] + (B[1] - A[1]) * pair[1]];
        e.anim = performance.now();
      }
    });
  }
  function doTrim(id, at) {
    var e = byId(id);
    if (!e || e.type !== 'line' || !at) return;
    var L = Math.hypot(e.b[0] - e.a[0], e.b[1] - e.a[1]) || 1;
    var cands = [];
    S.ents.forEach(function (o) {
      if (o === e) return;
      segsOf(o).forEach(function (sg) {
        var p = inter(e.a, e.b, sg[0], sg[1]);
        if (!p) return;
        var t = Math.hypot(p[0] - e.a[0], p[1] - e.a[1]) / L;
        if (t > 0.03 && t < 0.97) cands.push({ p: p, d: Math.hypot(p[0] - at[0], p[1] - at[1]) });
      });
    });
    if (!cands.length) return;
    cands.sort(function (x, y) { return x.d - y.d; });
    var cut = cands[0].p;
    if (Math.hypot(at[0] - e.a[0], at[1] - e.a[1]) < Math.hypot(at[0] - e.b[0], at[1] - e.b[1])) e.a = cut;
    else e.b = cut;
    e.anim = performance.now();
  }
  function doCopy(op) {
    op.src.forEach(function (id) {
      var e = byId(id); if (!e) return;
      var c = JSON.parse(JSON.stringify(e));
      c.id = nid('c'); c.anim = performance.now();
      if (c.type === 'line' || c.type === 'rect' || c.type === 'dim') { c.a = [c.a[0] + op.d[0], c.a[1] + op.d[1]]; c.b = [c.b[0] + op.d[0], c.b[1] + op.d[1]]; }
      if (c.type === 'circle') { c.c = [c.c[0] + op.d[0], c.c[1] + op.d[1]]; }
      if (c.type === 'block') { c.at = [c.at[0] + op.d[0], c.at[1] + op.d[1]]; }
      S.ents.push(c);
    });
  }
  function doMove(op) {
    op.src.forEach(function (id) {
      var e = byId(id); if (!e) return;
      if (e.type === 'line' || e.type === 'rect' || e.type === 'dim') { e.a = [e.a[0] + op.d[0], e.a[1] + op.d[1]]; e.b = [e.b[0] + op.d[0], e.b[1] + op.d[1]]; }
      if (e.type === 'circle') e.c = [e.c[0] + op.d[0], e.c[1] + op.d[1]];
      if (e.type === 'block') e.at = [e.at[0] + op.d[0], e.at[1] + op.d[1]];
      e.anim = performance.now();
    });
  }
  function doErase(id) { S.ents = S.ents.filter(function (e) { return e.id !== id; }); }
  function makeBlock(name, src) {
    var kids = [];
    src.forEach(function (id) {
      var e = byId(id); if (!e) return;
      var c = JSON.parse(JSON.stringify(e));
      if (c.type === 'line' || c.type === 'rect') { c.a = [c.a[0] - 600, c.a[1]]; c.b = [c.b[0] - 600, c.b[1]]; }
      kids.push(c);
    });
    S.blocks[name] = kids;
    src.forEach(doErase);
    add({ type: 'block', name: name, at: [600, 0], ents: kids, layer: S.cur });
  }
  function insertBlock(name, at, id) {
    var kids = S.blocks[name];
    if (!kids) return;
    add({ type: 'block', id: id, name: name, at: at, ents: JSON.parse(JSON.stringify(kids)), layer: S.cur });
  }

  function reflect(p, a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
    var t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2;
    var px = a[0] + t * dx, py = a[1] + t * dy;
    return [2 * px - p[0], 2 * py - p[1]];
  }
  function mirrorEnt(e, ax) {
    var c = JSON.parse(JSON.stringify(e));
    delete c.id; c.anim = performance.now();
    if (c.type === 'line') { c.a = reflect(e.a, ax[0], ax[1]); c.b = reflect(e.b, ax[0], ax[1]); }
    else if (c.type === 'rect' || c.type === 'hatch' || c.type === 'rrect') { c.a = reflect(e.a, ax[0], ax[1]); c.b = reflect(e.b, ax[0], ax[1]); }
    else if (c.type === 'circle') { c.c = reflect(e.c, ax[0], ax[1]); }
    else if (c.type === 'text') { c.p = reflect(e.p, ax[0], ax[1]); }
    else return null;
    return c;
  }
  function doMirror(ids, ax) {
    if (!ids.length || ax.length < 2) return 0;
    var n = 0;
    ids.forEach(function (id) { var e = byId(id); if (!e) return; var c = mirrorEnt(e, ax); if (c) { add(c); n++; } });
    return n;
  }
  function doArray(id, rows, cols, dx, dy) {
    var e = byId(id); if (!e) return 0;
    var n = 0;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      if (!r && !c) continue;
      var cp = JSON.parse(JSON.stringify(e)); delete cp.id; cp.anim = performance.now();
      var off = [c * dx, -r * dy];
      if (cp.type === 'line') { cp.a = [e.a[0] + off[0], e.a[1] + off[1]]; cp.b = [e.b[0] + off[0], e.b[1] + off[1]]; }
      else if (cp.type === 'circle') { cp.c = [e.c[0] + off[0], e.c[1] + off[1]]; }
      else if (cp.type === 'text') { cp.p = [e.p[0] + off[0], e.p[1] + off[1]]; }
      else { cp.a = [e.a[0] + off[0], e.a[1] + off[1]]; cp.b = [e.b[0] + off[0], e.b[1] + off[1]]; }
      add(cp); n++;
    }
    return n;
  }
  function filletRect(e, r) {
    if (!e || e.type !== 'rect') return false;
    e.type = 'rrect'; e.r = r || 300; e.anim = performance.now(); return true;
  }
  /* ---------- تصدير DXF (يفتح في أوتوكاد) ---------- */
  function dxfLines(e) {
    var out = [];
    function L(a, b, lay) { out.push('0\nLINE\n8\n' + (lay || '0') + '\n10\n' + a[0] + '\n20\n' + a[1] + '\n30\n0\n11\n' + b[0] + '\n21\n' + b[1] + '\n31\n0'); }
    function ARC(c, r, a1, a2, lay) { out.push('0\nARC\n8\n' + (lay || '0') + '\n10\n' + c[0] + '\n20\n' + c[1] + '\n30\n0\n40\n' + r + '\n50\n' + a1 + '\n51\n' + a2); }
    if (e.type === 'line') L(e.a, e.b, e.layer);
    else if (e.type === 'rrect') {
      var A = e.a, B = e.b;
      var x1 = Math.min(A[0], B[0]), x2 = Math.max(A[0], B[0]), y1 = Math.min(A[1], B[1]), y2 = Math.max(A[1], B[1]);
      var R = Math.min(e.r || 300, (x2 - x1) / 2, (y2 - y1) / 2);
      L([x1 + R, y1], [x2 - R, y1], e.layer); L([x2, y1 + R], [x2, y2 - R], e.layer);
      L([x2 - R, y2], [x1 + R, y2], e.layer); L([x1, y2 - R], [x1, y1 + R], e.layer);
      ARC([x2 - R, y1 + R], R, 270, 360, e.layer); ARC([x2 - R, y2 - R], R, 0, 90, e.layer);
      ARC([x1 + R, y2 - R], R, 90, 180, e.layer); ARC([x1 + R, y1 + R], R, 180, 270, e.layer);
    }
    else if (e.type === 'rect' || e.type === 'hatch') {
      var p1 = [e.a[0], e.a[1]], p2 = [e.b[0], e.a[1]], p3 = [e.b[0], e.b[1]], p4 = [e.a[0], e.b[1]];
      L(p1, p2, e.layer); L(p2, p3, e.layer); L(p3, p4, e.layer); L(p4, p1, e.layer);
    } else if (e.type === 'circle') {
      out.push('0\nCIRCLE\n8\n' + (e.layer || '0') + '\n10\n' + e.c[0] + '\n20\n' + e.c[1] + '\n30\n0\n40\n' + e.r);
    } else if (e.type === 'text') {
      out.push('0\nTEXT\n8\n' + (e.layer || '0') + '\n10\n' + e.p[0] + '\n20\n' + e.p[1] + '\n30\n0\n40\n' + (e.h || 300) + '\n1\n' + String(e.s || '').replace(/\n/g, ' '));
    } else if (e.type === 'block') {
      (e.ents || []).forEach(function (ch) { dxfLines(ch).forEach(function (l) { out.push(l); }); });
    }
    return out;
  }
  function exportDXF() {
    var body = S.ents.map(dxfLines).reduce(function (a, b) { return a.concat(b); }, []).join('\n');
    var dxf = '0\nSECTION\n2\nHEADER\n9\n$ACADVER\n1\nAC1021\n9\n$DWGCODEPAGE\n3\nANSI_1252\n9\n$INSUNITS\n70\n4\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n' + body + '\n0\nENDSEC\n0\nEOF\n';
    try {
      var blob = new Blob([dxf], { type: 'application/dxf' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'drawing.dxf';
      document.body.appendChild(a); a.click();
      setTimeout(function () { a.remove(); }, 500);
      $('prompt').textContent = 'DXFOUT: اتحفظ ملف drawing.dxf — يفتح في أوتوكاد';
    } catch (err) { $('prompt').textContent = 'مش قادر أعمل ملف DXF'; }
  }
  function applyOp(op, animate) {
    if (!op) return;
    switch (op.op) {
      case 'tool': setActive(op.v); break;
      case 'prompt': $('prompt').textContent = op.v; break;
      case 'line': add({ type: 'line', id: op.id, a: op.a, b: op.b, layer: op.layer || S.cur }); break;
      case 'rect': add({ type: 'rect', id: op.id, a: op.a, b: op.b, layer: op.layer || S.cur }); break;
      case 'circle': add({ type: 'circle', id: op.id, c: op.c, r: op.r, layer: op.layer || S.cur }); break;
      case 'dim': add({ type: 'dim', id: op.id, a: op.a, b: op.b, off: op.off, label: op.label, layer: op.layer || S.cur }); break;
      case 'offset': doOffset(op); break;
      case 'trimall': trimCorners(op.ids || S.lastOffset || []); break;
      case 'trim': doTrim(op.id, op.at); break;
      case 'copy': doCopy(op); break;
      case 'move': doMove(op); break;
      case 'erase': doErase(op.id); break;
      case 'layer': S.layers[op.name] = { color: op.color, on: true }; S.cur = op.name; refreshLayers(); break;
      case 'assign': op.src.forEach(function (id) { var e = byId(id); if (e) { e.layer = op.name; e.anim = performance.now(); } }); break;
      case 'block': makeBlock(op.name, op.src); break;
      case 'insert': insertBlock(op.block, op.at, op.id); break;
      case 'hatch': add({ type: 'hatch', id: op.id, a: op.a, b: op.b, layer: op.layer || S.cur }); break;
      case 'text': add({ type: 'text', id: op.id, p: op.p, s: op.s, h: op.h || 300, layer: op.layer || S.cur }); break;
      case 'rrect': add({ type: 'rrect', id: op.id, a: op.a, b: op.b, r: op.r || 300, layer: op.layer || S.cur }); break;
      case 'mirror': doMirror(op.ids || [], op.ax || []); break;
      case 'array': doArray(op.id, op.rows || 2, op.cols || 3, op.dx || 900, op.dy || 900); break;
      case 'fillet': filletRect(byId(op.id), op.r || 300); break;
      case 'dialog': showDialog(op.v); break;
      case 'zoomfit': fitView(); break;
    }
  }

  /* ---------------- الشرح والتشغيل ---------------- */
  function currentLesson() { return LESSONS[player.li] || { steps: [] }; }
  function clipId() { return currentLesson().id + '-' + String(player.si + 1).padStart(2, '0'); }

  function resetScene() {
    S.ents = []; S.blocks = {}; S.uid = 0;
    S.layers = { '0': { color: '#e8eef3', on: true } }; S.cur = '0';
    refreshLayers();
  }
  function buildTo(stepIndex) {
    resetScene();
    var L = currentLesson();
    (L.base || []).forEach(function (op) { applyOp(op, false); });
    for (var i = 0; i < stepIndex; i++) (L.steps[i].act || []).forEach(function (op) { applyOp(op, false); });
    S.ents.forEach(function (e) { e.anim = 0; });
  }
  function go(n, fromUser) {
    var L = currentLesson();
    if (!L.steps || !L.steps.length) return;
    n = Math.max(0, Math.min(L.steps.length - 1, n));
    stopTimer();
    player.si = n;
    buildTo(n);
    var st = L.steps[n];
    (st.act || []).forEach(function (op) { applyOp(op, true); });
    $('steptext').textContent = st.t;
    $('stepnum').textContent = 'خطوة ' + ar(n + 1) + ' من ' + ar(L.steps.length);
    $('lessonbadge').textContent = L.title.split(':')[0];
    $('jump').value = n + 1;
    $('progbar').style.width = ((n + 1) / L.steps.length * 100) + '%';
    setFocus(st.focus);
    fitView();
    if (player.playing) playAudio();
    updateLessonButtons();
  }
  function setFocus(f) {
    document.querySelectorAll('.rbtn').forEach(function (b) { b.classList.remove('hot', 'active'); });
    var map = {
      'btn-line': 'btn-line', 'btn-rect': 'btn-rect', 'btn-circle': 'btn-circle', 'btn-offset': 'btn-offset',
      'btn-trim': 'btn-trim', 'btn-copy': 'btn-copy', 'btn-move': 'btn-move', 'btn-erase': 'btn-erase',
      'btn-dim': 'btn-dim', 'btn-block': 'btn-block', 'btn-insert': 'btn-insert', 'btn-save': 'btn-save',
      'btn-plot': 'btn-plot', 'btn-layer': 'btn-layer', 'btn-text': 'btn-text', 'btn-hatch': 'btn-hatch',
      'btn-fillet': 'btn-fillet', 'btn-mirror': 'btn-mirror', 'btn-array': 'btn-array'
    };
    if (map[f]) { var el = $(map[f]); el.classList.add('hot'); }
    if (f === 'ribbon-modify') { var r = $('ribbon-modify'); r.style.boxShadow = '0 0 0 3px rgba(255,179,0,.5)'; setTimeout(function () { r.style.boxShadow = ''; }, 1800); }
    if (f === 'layers') { var l = $('layers'); l.style.boxShadow = '0 0 0 3px rgba(255,179,0,.5)'; setTimeout(function () { l.style.boxShadow = ''; }, 1800); }
  }
  function setActive(cmd) {
    document.querySelectorAll('.rbtn').forEach(function (b) { b.classList.toggle('active', b.getAttribute('data-cmd') === cmd); });
  }
  function stopTimer() { if (player.timer) { clearTimeout(player.timer); player.timer = null; } }
  function nextStep() {
    var L = currentLesson();
    if (player.si + 1 < L.steps.length) go(player.si + 1);
    else { player.playing = false; $('play').textContent = '▶'; }
  }
  function playAudio() {
    stopTimer();
    if (!VOICE) { scheduleNext(Math.max(4200, (currentLesson().steps[player.si].t || '').length * 85)); return; }
    try { audio.pause(); } catch (e) { }
    audio.src = AUDIO_BASE + clipId() + '.mp3';
    audio.playbackRate = player.speed;
    audio.onended = function () { if (player.playing) scheduleNext(700); };
    audio.onerror = function () { if (player.playing) scheduleNext(Math.max(4500, (currentLesson().steps[player.si].t || '').length * 95)); };
    var pr = audio.play();
    if (pr && pr.catch) pr.catch(function () { if (player.playing) scheduleNext(Math.max(4500, (currentLesson().steps[player.si].t || '').length * 95)); });
  }
  function scheduleNext(ms) {
    stopTimer();
    player.timer = setTimeout(function () { if (player.playing) nextStep(); }, Math.max(900, ms / player.speed));
  }
  function togglePlay() {
    player.playing = !player.playing;
    $('play').textContent = player.playing ? '⏸' : '▶';
    if (player.playing) playAudio(); else { stopTimer(); try { audio.pause(); } catch (e) { } }
  }

  /* ---------------- واجهة الدروس ---------------- */
  function renderLessons() {
    var box = $('lessons'); box.innerHTML = '';
    LESSONS.forEach(function (L, i) {
      var b = document.createElement('button');
      b.className = 'lsn' + (i === player.li ? ' on' : '');
      b.type = 'button';
      b.textContent = L.title;
      b.onclick = function () { player.li = i; player.si = 0; $('ltitle').textContent = L.title; $('ltask').textContent = L.task; renderLessons(); go(0, true); };
      box.appendChild(b);
    });
  }
  function updateLessonButtons() {
    document.querySelectorAll('#lessons .lsn').forEach(function (b, i) { b.classList.toggle('on', i === player.li); });
  }
  function refreshLayers() {
    var sel = $('layersel'); sel.innerHTML = '';
    Object.keys(S.layers).forEach(function (k) {
      var o = document.createElement('option'); o.value = k; o.textContent = k; if (k === S.cur) o.selected = true; sel.appendChild(o);
    });
    $('layerstat').textContent = 'Layer: ' + S.cur;
  }
  function showDialog(kind) {
    var d = $('dialog');
    if (!kind) { d.hidden = true; return; }
    if (kind === 'save') {
      $('dlgtitle').textContent = 'حفظ الرسمة — Save Drawing';
      $('dlgtext').textContent = 'اسم الملف: Drawing1.dwg\nالمكان: C:\\Users\\Islam\\Desktop\\شغل المساحة\n\nاتحفظت ✓ (في المحاكي بنشوف الشكل بس، مفيش ملف بيتحفظ فعلاً)';
    } else {
      $('dlgtitle').textContent = 'الطباعة — Plot';
      $('dlgtext').textContent = 'الطابعة: DWG To PDF.pc3\nمقاس الورق: A3\nالمقياس: 1:100\nالرسمة كلها على الورقة: ✓\n\nدوس Plot والورقة تطلع.';
    }
    d.hidden = false;
  }

  /* ---------------- وضع التجربة ---------------- */
  var CMDMAP = { L: 'LINE', LINE: 'LINE', C: 'CIRCLE', CIRCLE: 'CIRCLE', REC: 'RECTANG', RECTANG: 'RECTANG', RECTANGLE: 'RECTANG', O: 'OFFSET', OFFSET: 'OFFSET', TR: 'TRIM', TRIM: 'TRIM', CO: 'COPY', COPY: 'COPY', M: 'MOVE', MOVE: 'MOVE', E: 'ERASE', ERASE: 'ERASE', DIM: 'DIMLINEAR', DLI: 'DIMLINEAR', H: 'HATCH', HATCH: 'HATCH', BH: 'HATCH', T: 'TEXT', TEXT: 'TEXT', DT: 'TEXT', MT: 'TEXT', F: 'FILLET', FILLET: 'FILLET', MI: 'MIRROR', MIRROR: 'MIRROR', AR: 'ARRAY', ARRAY: 'ARRAY' };
  function startTool(cmd) {
    if (!practice) return;
    if (tool.name === cmd) { tool = { name: '', pts: [], sel: [], stage: 0 }; setActive(''); $('prompt').textContent = 'Command:'; return; }
    tool = { name: cmd, pts: [], sel: [], stage: 0 };
    setActive(cmd);
    var msgs = {
      LINE: 'Specify first point:', RECTANG: 'Specify first corner:', CIRCLE: 'Specify center point:',
      OFFSET: 'Select object to offset (مسافة ٢٠٠):', TRIM: 'Select object to trim:', COPY: 'Select object:',
      MOVE: 'Select object:', ERASE: 'Select object:', DIMLINEAR: 'Specify first extension line origin:',
      TEXT: 'Specify start point of text:', HATCH: 'Select the closed area (المستطيل):',
      FILLET: 'Select the rectangle to round (المستطيل):', MIRROR: 'Select object to mirror:',
      ARRAY: 'Select object to array:'
    };
    $('prompt').textContent = msgs[cmd] || 'Command:';
  }
  function canvasPoint(ev) {
    var r = cv.getBoundingClientRect();
    var px = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
    var py = (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top;
    return snapPoint([MX(px), MY(py)]);
  }
  function onClick(ev) {
    if (!practice) return;
    var p = canvasPoint(ev);
    $('coords').textContent = Math.round(p[0]) + ',' + Math.round(p[1]);
    if (!tool.name) { var h = hitTest(p); tool.sel = h ? [h.id] : []; return; }
    switch (tool.name) {
      case 'LINE':
        tool.pts.push(p);
        if (tool.pts.length === 2) { add({ type: 'line', a: tool.pts[0], b: tool.pts[1], layer: S.cur }); tool.pts = [tool.pts[1]]; $('prompt').textContent = 'Specify next point:'; }
        break;
      case 'RECTANG':
        tool.pts.push(p);
        if (tool.pts.length === 2) { add({ type: 'rect', a: tool.pts[0], b: tool.pts[1], layer: S.cur }); tool.pts = []; $('prompt').textContent = 'Specify first corner:'; }
        break;
      case 'CIRCLE':
        tool.pts.push(p);
        if (tool.pts.length === 2) {
          var r = Math.hypot(tool.pts[1][0] - tool.pts[0][0], tool.pts[1][1] - tool.pts[0][1]);
          add({ type: 'circle', c: tool.pts[0], r: r, layer: S.cur }); tool.pts = []; $('prompt').textContent = 'Specify center point:';
        }
        break;
      case 'DIMLINEAR':
        tool.pts.push(p);
        if (tool.pts.length === 2) {
          var L = Math.hypot(tool.pts[1][0] - tool.pts[0][0], tool.pts[1][1] - tool.pts[0][1]);
          add({ type: 'dim', a: tool.pts[0], b: tool.pts[1], off: -420, label: fmt(L), layer: S.cur });
          tool.pts = []; $('prompt').textContent = 'Specify first extension line origin:';
        }
        break;
      case 'OFFSET':
        if (!tool.sel.length) { var e = hitTest(p); if (e) { tool.sel = [e.id]; $('prompt').textContent = 'Specify point on side to offset:'; } }
        else {
          var src = byId(tool.sel[0]);
          if (src) {
            if (src.type === 'rect') {
              var cx = (src.a[0] + src.b[0]) / 2, cy = (src.a[1] + src.b[1]) / 2;
              var inside = Math.abs(p[0] - cx) < Math.abs(src.b[0] - src.a[0]) / 2 && Math.abs(p[1] - cy) < Math.abs(src.b[1] - src.a[1]) / 2;
              doOffset({ src: src.id, d: 200, dir: inside ? -1 : 1 });
            } else if (src.type === 'line') {
              var dx = src.b[0] - src.a[0], dy = src.b[1] - src.a[1];
              var side = (p[0] - src.a[0]) * (-dy) + (p[1] - src.a[1]) * dx;
              doOffset({ src: src.id, d: 200, dir: side > 0 ? -1 : 1 });
            }
          }
          tool.sel = []; $('prompt').textContent = 'Select object to offset:';
        }
        break;
      case 'TRIM':
        var t = hitTest(p); if (t) doTrim(t.id, p);
        $('prompt').textContent = 'Select object to trim:';
        break;
      case 'COPY':
      case 'MOVE':
        if (tool.stage === 0) { var s = hitTest(p); if (s) { tool.sel = [s.id]; tool.stage = 1; tool.pts = []; $('prompt').textContent = 'Specify base point:'; } }
        else if (tool.stage === 1) { tool.pts = [p]; tool.stage = 2; $('prompt').textContent = 'Specify second point:'; }
        else {
          var d = [p[0] - tool.pts[0][0], p[1] - tool.pts[0][1]];
          if (tool.name === 'COPY') doCopy({ src: tool.sel, d: d }); else doMove({ src: tool.sel, d: d });
          tool = { name: tool.name, pts: [], sel: [], stage: 0 }; $('prompt').textContent = 'Select object:';
        }
        break;
      case 'ERASE':
        var z = hitTest(p); if (z) doErase(z.id);
        break;
      case 'TEXT':
        tool.pts.push(p);
        if (tool.pts.length === 1) {
          var txt = window.prompt('اكتب النص اللي عايز ترسمه:', 'أوضة ٤.٢٠ × ٣.٦٠');
          if (txt) { add({ type: 'text', p: tool.pts[0], s: txt, h: 300, layer: S.cur }); $('prompt').textContent = 'Specify start point of text:'; }
          tool.pts = [];
        }
        break;
      case 'HATCH':
        var hh = pickClosed(p);
        if (hh) {
          var dup = false;
          for (var hi = 0; hi < S.ents.length; hi++) {
            var he = S.ents[hi];
            if (he.type === 'hatch' && he.a[0] === hh.a[0] && he.a[1] === hh.a[1] && he.b[0] === hh.b[0] && he.b[1] === hh.b[1]) dup = true;
          }
          if (dup) { $('prompt').textContent = 'Hatch: المساحة دي معمول لها Hatch خلاص'; }
          else {
            add({ type: 'hatch', a: hh.a, b: hh.b, layer: S.cur });
            $('prompt').textContent = 'Hatch: اتعمل — دوس جوه مستطيل تاني أو Esc';
          }
        } else {
          $('prompt').textContent = 'Hatch: دوس جوه مستطيل مقفول';
        }
        break;
      case 'FILLET':
        var fr = hitTest(p);
        if (fr && fr.type === 'rect') {
          filletRect(fr, 300);
          $('prompt').textContent = 'Fillet: الأركان بقت دائرية نصف قطر ٣٠٠';
        } else { $('prompt').textContent = 'Fillet: اختار مستطيل'; }
        break;
      case 'MIRROR':
        if (tool.stage === 0) {
          var me = hitTest(p);
          if (me) { tool.sel = [me.id]; tool.stage = 1; $('prompt').textContent = 'Specify first point of mirror line:'; }
        } else if (tool.stage === 1) { tool.pts = [p]; tool.stage = 2; $('prompt').textContent = 'Specify second point of mirror line:'; }
        else {
          var nn = doMirror(tool.sel, [tool.pts[0], p]);
          $('prompt').textContent = 'Mirror: اتعمل ' + nn + ' نسخة';
          tool = { name: 'MIRROR', pts: [], sel: [], stage: 0 };
        }
        break;
      case 'ARRAY':
        var ae = hitTest(p);
        if (ae) {
          var rs = parseInt(window.prompt('عدد الصفوف؟', '2'), 10) || 1;
          var cs = parseInt(window.prompt('عدد الأعمدة؟', '3'), 10) || 1;
          var cnt = doArray(ae.id, rs, cs, 900, 900);
          $('prompt').textContent = 'Array: اتعمل ' + cnt + ' نسخة (' + rs + '×' + cs + ')';
        } else { $('prompt').textContent = 'Array: اختار عنصر الأول'; }
        break;
    }
  }

  /* ---------------- التهيئة ---------------- */
  var practice = false;
  function setMode(p) {
    practice = p;
    $('btn-mode').classList.toggle('on', p);
    $('btn-mode').textContent = p ? 'رجّع الشرح' : 'جرّب بنفسك';
    $('practicehint').hidden = !p;
    $('stepbox').style.opacity = p ? .45 : 1;
    if (!p) { tool = { name: '', pts: [], sel: [], stage: 0 }; setActive(''); }
    $('prompt').textContent = p ? 'Command: اكتب أمر أو دوس على زرار' : 'Command:';
  }
  function bind() {
    $('play').onclick = togglePlay;
    $('next').onclick = function () { player.playing = false; $('play').textContent = '▶'; go(player.si + 1); };
    $('prev').onclick = function () { player.playing = false; $('play').textContent = '▶'; go(player.si - 1); };
    $('replay').onclick = function () { playAudio(); };
    $('jump').onchange = function () { var v = parseInt(this.value, 10); if (!isNaN(v)) go(v - 1, true); };
    $('speed').onclick = function () {
      var arr = [1, 1.25, 1.5, 2, 0.75], i = arr.indexOf(player.speed);
      player.speed = arr[(i + 1) % arr.length];
      this.textContent = '×' + player.speed;
      audio.playbackRate = player.speed;
    };
    $('btn-mode').onclick = function () { setMode(!practice); };
    $('dlgok').onclick = function () { showDialog(''); };
    $('layersel').onchange = function () { S.cur = this.value; refreshLayers(); };
    document.querySelectorAll('.rbtn').forEach(function (b) {
      b.onclick = function () {
        var cmd = b.getAttribute('data-cmd');
        if (!practice) {
          var hint = { SAVE: 'save', PLOT: 'plot', BLOCK: '', INSERT: '', LAYER: '' };
          if (cmd === 'SAVE' || cmd === 'PLOT') { showDialog(hint[cmd]); return; }
          if (cmd === 'LAYER') { var nm = prompt('اسم الطبقة الجديدة؟', 'الحوائط'); if (nm) { S.layers[nm] = { color: '#ffd24d', on: true }; S.cur = nm; refreshLayers(); } return; }
          return;
        }
        if (cmd === 'SAVE') { showDialog('save'); return; }
        if (cmd === 'PLOT') { showDialog('plot'); return; }
        if (cmd === 'LAYER') { var n2 = prompt('اسم الطبقة الجديدة؟', 'الحوائط'); if (n2) { S.layers[n2] = { color: '#ffd24d', on: true }; S.cur = n2; refreshLayers(); } return; }
        if (cmd === 'BLOCK') { if (tool.sel.length) { makeBlock('BAB', tool.sel); tool.sel = []; } else { $('prompt').textContent = 'اختار عنصر الأول (دوس عليه) وبعدها زرار Block'; } return; }
        if (cmd === 'INSERT') { if (S.blocks['BAB']) { insertBlock('BAB', [3000, -100]); } else { $('prompt').textContent = 'مفيش بلوك محفوظ — اعمل بلوك الأول'; } return; }
        startTool(cmd);
      };
    });
    var dxfb = $('btn-dxf');
    if (dxfb) dxfb.addEventListener('click', function (e) { e.stopPropagation(); exportDXF(); });
    $('cmdin').addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var v = (this.value || '').trim().toUpperCase();
      this.value = '';
      if (!practice) return;
      if (v === 'DXFOUT' || v === 'EXPORT') { exportDXF(); return; }
      if (CMD_MAP_HAS(v)) startTool(CMD_MAP_GET(v)); else $('prompt').textContent = 'Command: "' + v + '" مش معروف في المحاكي';
    });
    cv.addEventListener('mousemove', function (ev) { var r = cv.getBoundingClientRect(); S.mouse = [MX(ev.clientX - r.left), MY(ev.clientY - r.top)]; });
    cv.addEventListener('mouseleave', function () { S.mouse = null; });
    cv.addEventListener('click', onClick);
    cv.addEventListener('touchstart', function (ev) { S.mouse = null; onClick(ev); }, { passive: true });
    document.addEventListener('keydown', function (e) {
      if (e.target && e.target.tagName === 'INPUT') return;
      if (e.key === 'Escape') { tool = { name: '', pts: [], sel: [], stage: 0 }; setActive(''); $('prompt').textContent = 'Command:'; }
      if (e.key === 'ArrowLeft') { player.playing = false; $('play').textContent = '▶'; go(player.si + 1); }
      if (e.key === 'ArrowRight') { player.playing = false; $('play').textContent = '▶'; go(player.si - 1); }
      if (e.key === ' ') { e.preventDefault(); togglePlay(); }
    });
    window.addEventListener('resize', function () { resize(); });
    document.addEventListener('click', function once() { if (player.playing) { try { var q = audio.play(); if (q && q.catch) q.catch(function () { }); } catch (e) { } } document.removeEventListener('click', once); });
  }
  function CMD_MAP_HAS(v) { return !!CMDMAP[v]; }
  function CMD_MAP_GET(v) { return CMDMAP[v]; }

  function init() {
    resize(); fitView();
    if (!LESSONS.length) return;
    $('ltitle').textContent = LESSONS[0].title;
    $('ltask').textContent = LESSONS[0].task;
    renderLessons(); refreshLayers(); bind();
    go(0);
    player.playing = true; $('play').textContent = '⏸';
    playAudio();
    requestAnimationFrame(loop);
  }
  window.__cad = {
    state: S, go: go, mode: function (v) { setMode(v); }, tool: function () { return tool; },
    ents: function () { return S.ents.map(function (e) { return { id: e.id, type: e.type, layer: e.layer, a: e.a, b: e.b, c: e.c, r: e.r }; }); },
    xy: function (p) { return [X(p[0]), Y(p[1])]; },
    lessons: function () { return LESSONS; }, si: function () { return player.si; }, li: function () { return player.li; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
