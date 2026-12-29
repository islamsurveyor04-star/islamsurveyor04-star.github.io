/* إعدادات المحاكي */
window.CFG={
  /* مكان الصوت: نفس مكان باقي المحاكيات في المكتبة */
  audioBase:'audio/',
  /* لو الملف مش موجود (فتح مباشر من الفولدر) بيشتغل من غير صوت */
  fallbackAudio:true
};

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
