/*lib-gate*/(function(){try{if(/[?&]lib=1(&|$)/.test(location.search))sessionStorage.setItem('oaLib','1');window.__oaFromLib=window.__oaFromLib||sessionStorage.getItem('oaLib')==='1'}catch(e){window.__oaFromLib=!!window.__oaFromLib}})();
/*swRetry*/document.addEventListener('error',function(e){try{var el=e.target;
 if(el&&el.tagName==='AUDIO'&&el.error&&el.error.code===4&&navigator.serviceWorker&&navigator.serviceWorker.ready){
   navigator.serviceWorker.ready.then(function(){setTimeout(function(){try{var s=el.getAttribute('src')||el.src;el.src=s;el.load();}catch(x){}},300);});
 }}catch(x){}},true);
(function(){/*nudgeHeader*/try{var p=location.pathname;
 if(/\/offline\/apps\/(arcpro-sim-ar|ts11-sim-ar|pygis-sim-ar)\//.test(p)){
   function fix(){var h=document.querySelector('header')||document.getElementById('top');
     if(h&&!h.dataset.nudged){h.dataset.nudged='1';h.style.marginTop='50px';}}
   if(document.body)fix();else document.addEventListener('DOMContentLoaded',fix);
 }}catch(e){}})();
(function(){
  function addBack(){
    try{
      if(!window.__oaFromLib||document.getElementById('libBack'))return;
      var a=document.createElement('a');
      a.id='libBack';a.href='/';a.textContent='\ud83c\udfe0 \u0627\u0644\u0645\u0643\u062a\u0628\u0629';
      a.setAttribute('aria-label','\u0631\u062c\u0648\u0639 \u0644\u0644\u0645\u0643\u062a\u0628\u0629');
      a.style.cssText='position:fixed;top:8px;right:8px;z-index:2147483600;display:inline-flex;align-items:center;gap:6px;background:#0f766e;color:#fff;font:800 13px/1 Tahoma,Arial,sans-serif;padding:8px 11px;border-radius:12px;box-shadow:0 3px 10px rgba(0,0,0,.3);text-decoration:none;direction:rtl;border:2px solid rgba(255,255,255,.55);opacity:.97';
      document.body.appendChild(a);
    }catch(e){}
  }
  if(document.body)addBack();else document.addEventListener('DOMContentLoaded',addBack);
})();
(function(){try{if(window.__oaFromLib&&'serviceWorker' in navigator&&location.pathname.indexOf('/offline/apps/')===0){ServiceWorkerContainer.prototype.register.call(navigator.serviceWorker,'../../sw.js',{scope:'../../'});}}catch(e){}})();
(function(){
  var KEY='oa-rate';
  function getRate(){try{var v=parseFloat(localStorage.getItem(KEY));if(v>=0.5&&v<=2)return v}catch(e){}return 1}
  var rate=getRate();
  function apply(el){try{el.playbackRate=rate;el.defaultPlaybackRate=rate}catch(e){}}
  var A=window.Audio;
  if(A){
    var W=function(){
      var a=new (Function.prototype.bind.apply(A,[null].concat([].slice.call(arguments))))();
      apply(a);
      a.addEventListener('loadedmetadata',function(){apply(a)});
      a.addEventListener('play',function(){apply(a)});
      last=a;
      return a;
    };
    W.prototype=A.prototype;
    window.Audio=W;
  }
  var proto=window.HTMLMediaElement&&HTMLMediaElement.prototype;
  if(proto&&proto.play){
    var op=proto.play;
    proto.play=function(){apply(this);last=this;return op.apply(this,arguments)};
  }
  var last=null;
  function media(){var els=[].slice.call(document.querySelectorAll('audio,video')).filter(function(e){return e.currentSrc||e.src});return els}
  document.addEventListener('loadedmetadata',function(e){if(e.target&&e.target.playbackRate!==undefined)apply(e.target)},true);
  document.addEventListener('play',function(e){if(e.target&&e.target.playbackRate!==undefined)apply(e.target)},true);

  /*speed-sync*/var _st=window.setTimeout;
function clipPlaying(){try{return !!(last&&!last.paused&&!last.ended)}catch(e){return false}}
window.setTimeout=function(fn,ms){
  try{if(rate!==1&&typeof ms==='number'&&ms>20&&clipPlaying())ms=Math.max(10,ms/rate)}catch(e){}
  return _st(fn,ms);
};
function oneSpeed(){
  try{var sel=document.getElementById('spd');if(sel){sel.value='1';sel.style.display='none'}}catch(e){}
  try{var box=document.getElementById('spdbox');if(box)box.style.display='none'}catch(e){}
  try{if(typeof window.setSpeed==='function')window.setSpeed(1)}catch(e){}
  try{if(typeof window.speed==='number')window.speed=1}catch(e){}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',oneSpeed);else oneSpeed();
_st(oneSpeed,800);_st(oneSpeed,2500);
/*unified-exit*/(function(){
 function fn(){try{if(typeof window.closeSim==='function')return 'closeSim';if(typeof window.showHome==='function')return 'showHome';if(typeof window.exitSim==='function')return 'exitSim';if(typeof window.backHome==='function')return 'backHome'}catch(e){}return null}
 function add(){
  try{
   var name=fn();
   if(!window.__oaFromLib||document.getElementById('oaExit'))return;
   var b=document.createElement('button');b.id='oaExit';b.type='button';b.textContent='\u2715 \u062e\u0631\u0648\u062c';
   b.setAttribute('aria-label','\u062e\u0631\u0648\u062c \u0645\u0646 \u0627\u0644\u0639\u0631\u0636');
   b.style.cssText='position:fixed;top:8px;left:8px;z-index:2147483600;display:inline-flex;align-items:center;gap:6px;background:#7a2c2c;color:#fff;font:800 13px/1 Tahoma,Arial,sans-serif;padding:8px 11px;border-radius:12px;border:2px solid rgba(255,255,255,.55);box-shadow:0 3px 10px rgba(0,0,0,.3);cursor:pointer;direction:rtl';
   b.onclick=function(){try{if(name&&typeof window[name]==='function')window[name]();else location.href=location.pathname;}catch(e){try{location.href=location.pathname}catch(x){}}};
   document.body.appendChild(b);
   [].slice.call(document.querySelectorAll('button')).forEach(function(x){
     if(x.id==='oaExit')return;
     var t=(x.textContent||'').trim();
     if(t.length<14&&/\u062e\u0631\u0648\u062c/.test(t)&&/\u2715|\u00d7|x/i.test(t))x.style.display='none';
   });
  }catch(e){}
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',add);else add();
 setTimeout(add,900);setTimeout(add,2600);
})();
/* speed bar: one thin line, one speed chip + go-to-step */
  var RATES=[0.75,1,1.25,1.5,2];
  function rl(r){return r===1?'\u0661\u00d7':(r===0.75?'\u0660.\u0667\u0665\u00d7':(r===1.25?'\u0661.\u0662\u0665\u00d7':(r===1.5?'\u0661.\u0665\u00d7':'\u0662\u00d7')))}
  function bar(){
    if(document.getElementById('oaRateBar'))return;
    var box=document.createElement('div');box.id='oaRateBar';
    box.style.cssText='position:fixed;left:0;right:0;bottom:0;box-sizing:border-box;z-index:99990;display:flex;flex-wrap:wrap;row-gap:4px;gap:6px;justify-content:center;align-items:center;background:#fff;border-top:2px solid #1d8a78;padding:4px 6px calc(4px + env(safe-area-inset-bottom));direction:rtl;font-family:inherit;overflow:hidden;height:auto';
    var cs='flex:none;min-height:34px;height:34px;border-radius:9px;border:2px solid #1d8a78;background:#fff;color:#0f4f45;font-size:14px;line-height:1;font-weight:900;padding:0 10px;margin:0;box-sizing:border-box;white-space:nowrap';
    var sp=document.createElement('button');sp.type='button';sp.id='oaSpeed';sp.style.cssText=cs+';background:#dff2ec;color:#0b3d33';
    sp.onclick=function(){
      var i=RATES.indexOf(rate);rate=RATES[(i+1)%RATES.length];
      try{localStorage.setItem(KEY,String(rate))}catch(e){}
      paint();
      var els=media();for(var k=0;k<els.length;k++)apply(els[k]);
      if(last)apply(last);
    };
    box.appendChild(sp);
    var g=document.createElement('div');g.id='oaGo';g.style.cssText='display:none;align-items:center;gap:5px;flex:none';
    var pv=document.createElement('button');pv.type='button';pv.id='oaPrev';pv.textContent='\u25b6';pv.setAttribute('aria-label','\u0627\u0644\u062e\u0637\u0648\u0629 \u0627\u0644\u0633\u0627\u0628\u0642\u0629');pv.style.cssText=cs+';padding:0 8px';
    var nx=document.createElement('button');nx.type='button';nx.id='oaNext';nx.textContent='\u25c0';nx.setAttribute('aria-label','\u0627\u0644\u062e\u0637\u0648\u0629 \u0627\u0644\u062a\u0627\u0644\u064a\u0629');nx.style.cssText=cs+';padding:0 8px';
    var l1=document.createElement('span');l1.textContent='\u062e\u0637\u0648\u0629';l1.style.cssText='font-size:13px;font-weight:800;color:#0f4f45;white-space:nowrap';
    var inp=document.createElement('input');inp.id='oaStepIn';inp.type='text';inp.inputMode='numeric';inp.setAttribute('aria-label','\u0631\u0642\u0645 \u0627\u0644\u062e\u0637\u0648\u0629');inp.style.cssText='flex:none;width:46px;height:34px;box-sizing:border-box;text-align:center;border:2px solid #1d8a78;border-radius:9px;font-size:15px;font-weight:900;color:#0f4f45;background:#fff;padding:0;margin:0';
    var l2=document.createElement('span');l2.id='oaStepOf';l2.style.cssText='font-size:13px;font-weight:800;color:#0f4f45;white-space:nowrap';
    var gb=document.createElement('button');gb.type='button';gb.id='oaGoBtn';gb.textContent='\u0627\u0630\u0647\u0628';gb.style.cssText=cs;
    g.appendChild(pv);g.appendChild(l1);g.appendChild(inp);g.appendChild(l2);g.appendChild(gb);g.appendChild(nx);
    box.appendChild(g);
    function paint(){sp.textContent='\u0627\u0644\u0633\u0631\u0639\u0629 '+rl(rate)}
    box._paint=paint;
    document.body.appendChild(box);
    paint();
    function pad(){try{var h=Math.round(box.getBoundingClientRect().height);document.documentElement.style.setProperty('--oabar',h+'px');document.body.style.paddingBottom=(h+10)+'px';if(!document.getElementById('oaLayout')){var st=document.createElement('style');st.id='oaLayout';st.textContent='#simbox{bottom:var(--oabar,0px)!important}#wrap{height:calc(100vh - var(--oabar,0px))!important}';document.head.appendChild(st)}}catch(e){}}
    setTimeout(pad,60);setInterval(pad,1500);window.addEventListener('resize',pad);box._pad=pad;pad();
    window.addEventListener('storage',function(e){if(e.key===KEY){rate=getRate();paint();}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bar);else bar();

  /* autoplay after first user gesture */
  var armed=true;
  function gesture(){
    if(!armed)return;armed=false;
    var els=media();
    var el=last||els[els.length-1];
    if(el&&el.paused){apply(el);var p=el.play();if(p&&p.catch)p.catch(function(){});}
  }
  ['pointerdown','touchstart','click','keydown'].forEach(function(ev){
    document.addEventListener(ev,function(){setTimeout(gesture,60)},{once:true,passive:true});
  });
})();

/* go-to-step control inside the bar */
(function(){
  var AR=['\u0660','\u0661','\u0662','\u0663','\u0664','\u0665','\u0666','\u0667','\u0668','\u0669'];
  function ar(n){return String(n).split('').map(function(c){return AR[+c]||c}).join('')}
  function toNum(s){return parseInt(String(s).replace(/[\u0660-\u0669]/g,function(d){return AR.indexOf(d)}).replace(/[^0-9]/g,''),10)}
  function br(){return window.__oaSteps||null}
  function parseText(){
    var els=[document.getElementById('stepno')],say=document.getElementById('say');
    if(say){var sm=say.querySelector('small');if(sm)els.push(sm)}
    for(var k=0;k<els.length;k++){var e=els[k];if(!e||!e.textContent)continue;
      var m=e.textContent.match(/\u062e\u0637\u0648\u0629\s*([0-9\u0660-\u0669]+)\s*\u0645\u0646\s*([0-9\u0660-\u0669]+)/);
      if(m){var a=toNum(m[1]),b=toNum(m[2]);if(b>1)return {cur:a-1,total:b}}}
    return null;
  }
  function state(){var b=br();if(b&&b.total>1)return {cur:b.cur,total:b.total};return parseText()}
  function jump(n){var f=br();var s=state();if(!f||!f.go||!s)return;n=Math.max(1,Math.min(s.total,n));try{f.go(n-1)}catch(e){}}
  var wired=false;
  function tick(){
    var box=document.getElementById('oaRateBar'),g=document.getElementById('oaGo');if(!box||!g)return;
    var s=state();var old=document.getElementById('oaSteps');if(old)old.remove();
    if(!s||s.total<2){if(g.style.display!=='none'){g.style.display='none';if(box._pad)box._pad()}return}
    if(g.style.display==='none'){g.style.display='flex';if(box._pad)box._pad()}
    var inp=document.getElementById('oaStepIn');
    if(!wired){wired=true;
      document.getElementById('oaPrev').onclick=function(){var t=state();if(t)jump(t.cur)};
      document.getElementById('oaNext').onclick=function(){var t=state();if(t)jump(t.cur+2)};
      var go=function(){var n=toNum(inp.value);if(n>0)jump(n);inp.blur()};
      document.getElementById('oaGoBtn').onclick=go;
      inp.onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();go()}};
      inp.onfocus=function(){try{inp.select()}catch(e){}};
    }
    if(document.activeElement!==inp)inp.value=ar(s.cur+1);
    document.getElementById('oaStepOf').textContent='\u0645\u0646 '+ar(s.total);
  }
  setInterval(tick,400);
})();

/* keep installed devices on the newest player */
(function(){
  if(!window.__oaFromLib||!('serviceWorker' in navigator))return;
  try{
    navigator.serviceWorker.addEventListener('controllerchange',function(){
      try{if(sessionStorage.getItem('oaReloaded')==='1')return;sessionStorage.setItem('oaReloaded','1');location.reload()}catch(e){}
    });
    navigator.serviceWorker.register('/offline/sw.js',{scope:'/offline/',updateViaCache:'none'}).then(function(r){
      try{r.update()}catch(e){}
    }).catch(function(){});
  }catch(e){}
})();
