/* محاكي ArcGIS Pro — الصورة الحقيقية هي الخلفية، والتظليل والزرار على الأدوات الحقيقية */
(function(){
'use strict';
var AR='٠١٢٣٤٥٦٧٨٩';
function num(n){return String(n).replace(/[0-9]/g,function(d){return AR[+d]})}
function pad2(n){return (n<10?'0':'')+n}
var $=function(id){return document.getElementById(id)};
var LS=window.LESSONS||[],SHOTS=window.SHOTS||{},CFG=window.CFG||{};
var TEST=location.search.indexOf('test')>=0;
function tlog(m){if(!TEST)return;var p=document.getElementById('tlog');if(!p){p=document.createElement('pre');p.id='tlog';p.style.cssText='position:fixed;left:0;top:0;z-index:9999999;background:#000;color:#0f0;font:10px monospace;margin:0;padding:2px;max-width:60%';document.body.appendChild(p)}p.textContent+=Math.round(performance.now())+' '+m+'\n'}
var BASE=CFG.audioBase||'audio/';
var li=0,si=0,auto=false,timer=null;
var RATES=[1,1.25,1.5],spd=0,gestureArmed=false;
var audio=null;
function ensureAudio(){if(!audio){audio=new Audio();audio.preload='auto'}return audio}
function rateTxt(){var r=RATES[spd];return r===1?'\u0661\u00d7':(r===1.25?'\u0661.\u0662\u0665\u00d7':'\u0661.\u0665\u00d7')}
function hideBadge(){var d=document.getElementById('abadge');if(d)d.hidden=true}
function badge(msg,act){
  var d=document.getElementById('abadge');
  if(!d){
    d=document.createElement('div');d.id='abadge';
    d.style.cssText='position:fixed;left:8px;right:8px;top:8px;z-index:2147483000;display:flex;align-items:center;gap:8px;background:#fff3cd;border:2px solid #e0a800;color:#5c4200;border-radius:12px;padding:8px 10px;font:800 13.5px/1.35 Tahoma,Arial;direction:rtl;box-shadow:0 4px 14px rgba(0,0,0,.18)';
    document.body.appendChild(d);
  }
  d.innerHTML='';
  var s=document.createElement('span');s.textContent=msg;s.style.cssText='flex:1 1 auto';
  d.appendChild(s);
  if(act){
    var bt=document.createElement('button');bt.type='button';bt.textContent='\u25b6 \u0627\u0633\u0645\u0639';
    bt.style.cssText='flex:none;min-height:40px;padding:0 12px;border-radius:10px;border:0;background:#0f766e;color:#fff;font:800 15px/1 Tahoma,Arial';
    bt.onclick=function(){hideBadge();act()};
    d.appendChild(bt);
  }
  d.hidden=false;
}
function onBlocked(){
  badge('\u0627\u0644\u0645\u062a\u0635\u0641\u062d \u0645\u0646\u0639 \u0627\u0644\u0635\u0648\u062a \u0645\u0646 \u063a\u064a\u0631 \u0644\u0645\u0633\u0629 \u2014 \u062f\u0648\u0633 \u00ab\u0627\u0633\u0645\u0639\u00bb \u0645\u0631\u0629 \u0648\u0627\u062d\u062f\u0629',function(){playClip(cur())});
  if(gestureArmed)return;gestureArmed=true;
  document.addEventListener('pointerdown',function(){gestureArmed=false;if(auto)playClip(cur())},{once:true,passive:true});
}
var frame=$('frame'),shot=$('shot'),spot=$('spot'),arrow=$('arrow'),lbl=$('lbl'),zoom=$('zoom'),
    zoomin=$('zoomin'),strip=$('strip'),grid=$('grid');

function lesson(){return LS[li]}
function cur(){return lesson().steps[si]}
function clearTimer(){if(timer){clearTimeout(timer);timer=null}}
function stopAudio(){clearTimer();hideBadge();try{if(audio){audio.onended=null;audio.onerror=null;audio.pause()}}catch(e){}}

function fit(){
  var nw=shot.naturalWidth,nh=shot.naturalHeight;
  if(!nw||!nh)return;
  var st=$('stage'),pad=12;
  var mob=window.matchMedia&&window.matchMedia('(max-width:900px)').matches;
  var aw=st.clientWidth-pad*2;
  var ah=mob?Math.max(200,window.innerHeight*0.5):(st.clientHeight-pad*2);
  if(aw<40||ah<40)return;
  var k=Math.min(aw/nw,ah/nh,2.6);
  if(!isFinite(k)||k<=0)return;
  frame.style.width=Math.round(nw*k)+'px';
  frame.style.height=Math.round(nh*k)+'px';
  if(mob){st.style.height=(frame.offsetHeight+pad*2)+'px';}else{st.style.height='';}
}

function setImg(src,cb){
  if(shot.getAttribute('src')===src){fit();cb&&cb();return}
  shot.onload=function(){shot.onload=null;fit();cb&&cb()};
  shot.onerror=function(){shot.onload=null;cb&&cb()};
  shot.setAttribute('src',src);
}

function place(s){
  var f=s.f||[0,0,100,100];
  var fw=frame.clientWidth||1, fh=frame.clientHeight||1;
  var bx=f[0]/100*fw, by=f[1]/100*fh, bw=f[2]/100*fw, bh=f[3]/100*fh;
  spot.hidden=false;
  spot.style.left=f[0]+'%';spot.style.top=f[1]+'%';
  spot.style.width=f[2]+'%';spot.style.height=f[3]+'%';
  if(s.lbl){
    lbl.hidden=false;lbl.textContent=s.ar?(s.ar+' \u00b7 '+s.lbl):s.lbl;
    var lh=lbl.offsetHeight||34, lw=lbl.offsetWidth||170;
    var above=(by-lh-20)>2;
    var ltop=above?(by-lh-18):Math.min(fh-lh-2, by+bh+16);
    lbl.style.top=Math.max(0,ltop)+'px';
    var lx=Math.max(lw/2+4,Math.min(fw-lw/2-4, bx+bw/2));
    lbl.style.left=lx+'px';
    arrow.hidden=false;
    arrow.className=above?'down':'up';
    arrow.style.left=Math.max(12,Math.min(fw-12,bx+bw/2))+'px';
    arrow.style.top=above?(by-20)+'px':(by+bh+2)+'px';
  }else{lbl.hidden=true;arrow.hidden=true}
}

function updateZoom(s){
  var want=s.z||(s.f&&s.f[2]<=14);
  if(!want){zoom.hidden=true;return}
  var nw=shot.naturalWidth,nh=shot.naturalHeight;
  if(!nw||!nh){zoom.hidden=true;return}
  zoom.hidden=false;
  var ZW=Math.max(150,Math.min(240,Math.round(window.innerWidth*0.16)));
  zoomin.style.width=ZW+'px';
  var f=s.f,pad=0.18;
  var x=Math.max(0,f[0]-f[2]*pad),y=Math.max(0,f[1]-f[3]*pad);
  var w=Math.min(100-x,f[2]*(1+2*pad)),h=Math.min(100-y,f[3]*(1+2*pad));
  var full=ZW*100/w,fullH=full*nh/nw;
  var boxH=Math.round(ZW*h/w);
  zoomin.style.height=Math.max(70,Math.min(Math.round(window.innerHeight*0.32),boxH))+'px';
  zoomin.style.backgroundImage='url("'+shot.getAttribute('src')+'")';
  zoomin.style.backgroundSize=full+'px '+fullH+'px';
  zoomin.style.backgroundPosition=(-x/100*full)+'px '+(-y/100*fullH)+'px';
}

function drawGrid(){
  if(location.search.indexOf('grid')<0){grid.hidden=true;return}
  var w=shot.clientWidth,h=shot.clientHeight;
  if(!w||!h){grid.hidden=true;return}
  grid.hidden=false;
  grid.style.left=shot.offsetLeft+'px';grid.style.top=shot.offsetTop+'px';
  grid.style.width=w+'px';grid.style.height=h+'px';
  var c=document.createElement('canvas');c.width=w;c.height=h;
  var g=c.getContext('2d');
  g.strokeStyle='rgba(0,190,255,.8)';g.lineWidth=1;g.fillStyle='#c00';g.font='11px monospace';
  for(var p=0;p<=100;p+=5){
    var x=w*p/100;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.stroke();
    var y=h*p/100;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke();
  }
  for(p=0;p<=100;p+=10){
    g.fillText(p,Math.min(w-16,w*p/100+2),11);
    g.fillText(p,2,Math.min(h-2,h*p/100+12));
  }
  grid.innerHTML='';grid.appendChild(c);
}

function buildStrip(){
  var l=lesson();strip.innerHTML='';
  for(var k=0;k<l.steps.length;k++){
    var b=document.createElement('button');
    b.type='button';b.textContent=num(k+1);
    b.setAttribute('aria-label','خطوة '+num(k+1));
    b.onclick=(function(kk){return function(){go(kk)}})(k);
    strip.appendChild(b);
  }
}
function paintStrip(){
  var bs=strip.children;
  for(var k=0;k<bs.length;k++)bs[k].className=(k===si?'on':'');
  var on=bs[si];
  if(on&&on.scrollIntoView){try{on.scrollIntoView({block:'nearest',inline:'center'})}catch(e){}}
}

function later(ms){if(timer)return;timer=setTimeout(function(){timer=null;go(si+1)},ms)}

function playClip(s){
  var a=ensureAudio();
  var src=BASE+lesson().id+'-'+pad2(si+1)+'.mp3';
  try{a.src=src;a.playbackRate=RATES[spd]}catch(e){}
  tlog('go '+(si+1)+' src='+src);
  a.onended=function(){tlog('ended '+lesson().id+' step'+(si+1));hideBadge();if(auto)later(900)};
  a.onerror=function(){
    tlog('ERROR '+lesson().id+' step'+(si+1));
    badge('\u0627\u0644\u0635\u0648\u062a \u0645\u0634 \u0634\u063a\u0627\u0644 \u0639\u0644\u0649 \u0627\u0644\u062e\u0637\u0648\u0629 \u062f\u064a \u2014 \u062f\u0648\u0633 \u00ab\u0627\u0633\u0645\u0639\u00bb \u062a\u062d\u0627\u0648\u0644 \u062a\u0627\u0646\u064a',function(){playClip(cur())});
    if(auto)later(Math.max(4000,s.t.length*70));
  };
  var p=null;
  try{p=a.play()}catch(e){if(auto)onBlocked()}
  if(p&&p.then){
    p.then(function(){hideBadge();try{a.playbackRate=RATES[spd]}catch(e){}})
     .catch(function(e){
       if(e&&e.name==='NotAllowedError'){if(auto)onBlocked();return}
       if(auto){badge('\u0627\u0644\u0635\u0648\u062a \u0645\u0634 \u0634\u063a\u0627\u0644 \u2014 \u062f\u0648\u0633 \u00ab\u0627\u0633\u0645\u0639\u00bb \u062a\u062d\u0627\u0648\u0644 \u062a\u0627\u0646\u064a',function(){playClip(cur())})}
       if(auto)later(Math.max(4000,s.t.length*70));
     });
  }
}

function go(n){
  var l=lesson();
  if(n<0||n>=l.steps.length)return;
  si=n;var s=l.steps[si];
  stopAudio();
  place(s);
  $('stepno').textContent='خطوة '+num(si+1)+' من '+num(l.steps.length);
  $('narr').textContent=s.t;
  $('prev').disabled=(si===0);
  $('next').disabled=(si===l.steps.length-1);
  paintStrip();
  setImg(s.img,function(){updateZoom(s);drawGrid()});
  var sh=SHOTS[s.img]||{};
  $('src').innerHTML=sh.url?('المصدر: <a href="'+sh.url+'" target="_blank" rel="noopener">'+sh.name+'</a>'):'';
  try{history.replaceState(null,'','#L='+(li+1)+'&step='+(si+1))}catch(e){}
  playClip(s);
}

function load(n){
  li=Math.max(0,Math.min(LS.length-1,n));
  auto=false;$('play').textContent='تشغيل تلقائي';
  var l=lesson();
  $('ttl').textContent=l.title;
  buildStrip();
  var bs=$('lessons').children;
  for(var k=0;k<bs.length;k++)bs[k].className=(k===li?'on':'');
  go(0);
}

function init(){
  var REPORT=(/[?&]report=([^&]+)/.exec(location.search)||[])[1];
  if(TEST&&REPORT){
    var RU=decodeURIComponent(REPORT);
    setInterval(function(){try{fetch(RU,{method:'POST',body:(document.getElementById('tlog')||{}).textContent||''})}catch(e){}},1500);
  }
  var JUMP=(/[?&]jump=(\d+)/.exec(location.search)||[])[1];
  if(TEST&&JUMP){setTimeout(function(){var b=document.getElementById('strip').children[+JUMP-1];if(b){b.click();tlog('clicked strip '+(+JUMP))}else tlog('no strip btn')},16000)}

  var box=$('lessons');
  for(var k=0;k<LS.length;k++){
    var b=document.createElement('button');
    b.type='button';b.textContent='الدرس '+num(k+1);
    b.onclick=(function(kk){return function(){load(kk)}})(k);
    box.appendChild(b);
  }
  try{var sv=parseFloat(localStorage.getItem('arcRate'));var svI=RATES.indexOf(sv);if(svI>=0)spd=svI;else{var sh=parseFloat(localStorage.getItem('oa-rate'));var shI=RATES.indexOf(sh);if(shI>=0){spd=shI;localStorage.setItem('arcRate',String(RATES[spd]))}}}catch(e){}
  var av=ensureAudio();if(av&&!av.__rateHook){av.__rateHook=1;av.addEventListener('playing',function(){try{av.playbackRate=RATES[spd]}catch(e){}})}
  var spb=document.createElement('button');spb.type='button';spb.id='spdbtn';
  spb.style.cssText='flex:1;min-height:46px;font:800 16px/1 Tahoma,Arial;border-radius:12px;border:2px solid #0f766e;background:#fff;color:#0b3d33;padding:8px;cursor:pointer';
  function paintSpd(){spb.textContent='\u0633\u0631\u0639\u0629 '+rateTxt()}
  spb.onclick=function(){
    spd=(spd+1)%RATES.length;
    try{localStorage.setItem('arcRate',String(RATES[spd]))}catch(e){}
    try{localStorage.setItem('oa-rate',String(RATES[spd]))}catch(e){}
    if(audio){try{audio.playbackRate=RATES[spd]}catch(e){}}
    paintSpd();
  };
  paintSpd();
  var c2=document.createElement('div');c2.id='ctrl2';
  c2.style.cssText='display:flex;gap:8px;margin-top:8px';
  c2.appendChild(spb);
  $('ctrl').parentNode.insertBefore(c2,$('ctrl').nextSibling);
  $('next').onclick=function(){go(si+1)};
  $('prev').onclick=function(){go(si-1)};
  $('play').onclick=function(){
    auto=!auto;
    $('play').textContent=auto?'إيقاف':'تشغيل تلقائي';
    if(auto)playClip(cur());else stopAudio();
  };
  document.addEventListener('keydown',function(e){
    if(e.key==='ArrowRight'){go(si+1)}
    else if(e.key==='ArrowLeft'){go(si-1)}
  });
  window.addEventListener('resize',function(){fit();updateZoom(cur());drawGrid()});

  var mL=/L=(\d+)/.exec(location.hash),mS=/step=(\d+)/.exec(location.hash);
  if(TEST&&/auto/.test(location.search)){setTimeout(function(){auto=true;$('play').textContent='إيقاف'},100)}
  if(TEST&&/pre=2/.test(location.search)){try{localStorage.setItem('oa-rate','2');tlog('localStorage oa-rate=2 set')}catch(e){tlog('ls failed')}}
  if(TEST&&/rate=2/.test(location.search)){setTimeout(function(){var b=document.querySelector('#oaRateBar button[data-rate="2"]');if(b){b.click();tlog('rate2 set')}else tlog('rate2 chip missing')},1600)}
  load(mL?+mL[1]-1:0);
  if(mS)go(+mS[1]-1);

  /* لو المشغل المشترك مش موجود (فتح من الفولدر مباشرة) نشغل النسخة المطابقة الموجودة هنا */
  setTimeout(function(){
    var bar=document.getElementById('oaRateBar');
    if(!bar){
      var sc=document.createElement('script');
      sc.src='player.js';
      sc.onload=function(){setTimeout(mark,300)};
      document.body.appendChild(sc);
    }else{mark()}
    function mark(){
      if(document.getElementById('oaRateBar'))document.body.classList.add('has-player');
      updateZoom(cur());drawGrid();
    }
  },700);
}


window.__oaSteps={get total(){return lesson().steps.length},get cur(){return si},go:function(n){go(Math.max(0,Math.min(n,lesson().steps.length-1)))}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
