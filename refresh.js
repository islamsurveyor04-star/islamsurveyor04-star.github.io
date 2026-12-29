(function () {
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var m = document.querySelector('meta[name="build"]');
  var BUILD = m ? m.content : '';
  var btn = document.getElementById('refbtn');
  var when = document.getElementById('refwhen');
  var dot = document.getElementById('refdot');

  function showWhen() {
    if (!when) return;
    var t = 0;
    try { t = +localStorage.getItem('lib-last-refresh') || 0; } catch (e) {}
    if (!t) { when.textContent = 'لسه محدّثتش'; return; }
    var d = new Date(t);
    when.textContent = 'آخر تحديث ' + ar(pad(d.getHours())) + ':' + ar(pad(d.getMinutes()));
  }

  function hard() {
    if (btn) { btn.disabled = true; if (btn.classList) btn.classList.add('busy'); }
    try { localStorage.setItem('lib-last-refresh', String(Date.now())); } catch (e) {}
    var jobs = [];
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.getRegistrations) {
        jobs.push(navigator.serviceWorker.getRegistrations().then(function (rs) {
          return Promise.all(rs.map(function (r) { return r.unregister(); }));
        }).catch(function () {}));
      }
    } catch (e) {}
    try {
      if (window.caches && caches.keys) {
        jobs.push(caches.keys().then(function (ks) {
          return Promise.all(ks.map(function (k) { return caches.delete(k); }));
        }).catch(function () {}));
      }
    } catch (e) {}
    var go = function () { location.replace(location.pathname + '?_r=' + Date.now()); };
    if (jobs.length) { Promise.all(jobs).then(go, go); } else { go(); }
  }

  function check() {
    if (!dot || !BUILD) return;
    fetch('/version.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).then(function (d) {
      if (d && d.v && d.v !== BUILD) {
        dot.hidden = false;
        dot.setAttribute('title', 'فيه تحديث جديد على السيرفر');
        if (when && !when.textContent) when.textContent = 'فيه تحديث جديد';
      }
    }).catch(function () {});
  }

  if (btn) btn.addEventListener('click', hard);
  showWhen();
  check();
  setInterval(check, 300000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) check(); });
})();
