/* محاكي Leica TS11 — المحرك والشاشات */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var CFG=window.SIM_CONFIG||{voice:true,version:'1'};
var SPEEDS=[0.75,1,1.25,1.5];
var LESSONS=window.LESSONS||[];
var LS_SPD='ts11.spd', LS_POS='ts11.pos';

/* ===== سرعة العرض ===== */
var speed=1;
try{var sv=parseFloat(localStorage.getItem(LS_SPD));if(SPEEDS.indexOf(sv)>=0)speed=sv}catch(e){}
function setSpeed(v,silent){
  if(SPEEDS.indexOf(v)<0)v=1;
  speed=v;
  try{localStorage.setItem(LS_SPD,String(v))}catch(e){}
  try{A.playbackRate=speed}catch(e){}
  var bs=document.querySelectorAll('#spdbox button');
  for(var i=0;i<bs.length;i++)bs[i].className=(parseFloat(bs[i].getAttribute('data-spd'))===v?'on':'');
  if(!silent)setStatus('السرعة '+v+'× — بتتطبق على الصوت والخطوات، وبتفضل محفوظة.');
}
window.setSpeed=setSpeed;

/* ===== عناصر الشاشة ===== */
function sbar(t,right){
  return '<div class="sbar"><b>'+t+'</b><span class="sp">'+(right||'🔋 87% &nbsp; 14:32')+'</span></div>';
}
function row(label,id,val,arrow){
  return '<div class="row"><label>'+label+'</label><div class="v" data-id="'+id+'">'+(val||'')+'</div>'+
    (arrow?'<span class="arw" data-id="'+arrow+'">◀</span>':'')+'</div>';
}
function tiles(list){
  return '<div class="tiles">'+list.map(function(x){
    return '<div class="tile" data-id="'+x[2]+'"><span class="ic">'+x[0]+'</span>'+x[1]+'</div>';
  }).join('')+'</div>';
}
function list(items){
  return '<div class="lst">'+items.map(function(x){
    return '<div data-id="'+x[1]+'"'+(x[2]?' class="sel"':'')+'>'+x[0]+'</div>';
  }).join('')+'</div>';
}
function meas(html){return '<div class="meas" data-id="meas">'+html+'</div>'}

/* ===== الشاشات ===== */
function scr(s){
  var k=['','','','','',''];
  var h='';
  switch(s.scr){
    case 'off':
      return {h:'<div style="height:100%;background:#eef3f9;display:flex;align-items:center;justify-content:center;color:#4d6579;font-size:13px;letter-spacing:3px">LEICA TS11 &nbsp;·&nbsp; OFF</div>',k:k};
    case 'boot':
      return {h:'<div style="height:100%;background:#ffffff;color:#16232f;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px"><div style="font-size:22px;font-weight:bold;letter-spacing:4px">LEICA</div><div style="font-size:12px;color:#4d6579">Viva TS11 · starting up…</div><div style="width:180px;height:8px;background:#dde6f0;border-radius:4px;overflow:hidden"><i style="display:block;width:70%;height:100%;background:#39a0ff"></i></div></div>',k:k};
    case 'main':
      h=sbar('Main Menu')+'<div class="sbody">'+tiles([
        ['🚀','Go to Work!','m-gtw'],['🗂','Jobs & Data','m-jd'],['🧰','Instrument','m-inst'],
        ['👤','User','m-user'],['🛠','Tools','m-tools'],['📶','Status','m-stat']])+'</div>';
      k=['','','','','','Fn'];
      break;
    case 'gtw':
      h=sbar('Go to Work!')+'<div class="sbody">'+tiles([
        ['🎯','Setup','g-setup'],['📐','Survey','g-survey'],['🚩','Stakeout','g-stake'],
        ['∑','COGO','g-cogo'],['🧮','Programs','g-prog'],['📏','Measure','g-meas']])+'</div>';
      k=['','','','','','Quit'];
      break;
    case 'inst':
      h=sbar('Instrument')+'<div class="sbody">'+list([
        ['Settings','i-set'],['EDM Settings','i-edm'],['Level &amp; Plummet','i-lp'],
        ['Check &amp; Adjust','i-chk'],['Target Offset','i-tof']])+'</div>';
      k=['','','','','','Quit'];
      break;
    case 'lp':
      h=sbar('Level &amp; Plummet')+'<div class="sbody">'+
        '<div class="bub'+(s.bub===0?' ok':'')+'" data-id="lp-bub"><i style="left:'+(s.bx||50)+'%;top:'+(s.by||50)+'%"></i></div>'+
        meas('Tilt &nbsp;'+(s.tilt||'0°00\'02"')+'<br>Laser plummet &nbsp;'+(s.laser?'ON':'OFF'))+'</div>';
      k=['','','Laser','','','OK'];
      break;
    case 'jd':
      h=sbar('Jobs &amp; Data')+'<div class="sbody">'+list([
        ['Job','j-job'],['Points','j-pts'],['Import Data','j-imp'],['Export Data','j-exp'],
        ['Coordinate System','j-cs'],['Delete','j-del']])+'</div>';
      k=['','','','','','Quit'];
      break;
    case 'jobnew':
      h=sbar('New Job')+'<div class="sbody">'+
        row('Name','j-name',s.jname,'j-name-a')+
        row('Operator','j-op',s.jop)+
        row('Description','j-desc',s.jdesc)+
        row('Coordinate System','j-cs',s.jcs,'j-cs-a')+
        row('Units','j-units',s.units||'Metre / Degree / 3 dec')+'</div>';
      k=['Store','','','','','Quit'];
      break;
    case 'points':
      h=sbar('Points — '+(s.job||'BERM_0312'))+'<div class="sbody">'+list([
        ['CP1 &nbsp; E 1000.000 &nbsp; N 2000.000 &nbsp; H 100.000','p-cp1'],
        ['CP2 &nbsp; E 1000.000 &nbsp; N 2060.000 &nbsp; H 100.150','p-cp2'],
        ['P1 &nbsp;&nbsp; E 1042.318 &nbsp; N 2018.775 &nbsp; H 100.210','p-p1'],
        ['B1 &nbsp;&nbsp; E 1000.000 &nbsp; N 2012.000 &nbsp; H 101.000','p-b1'],
        ['B2 &nbsp;&nbsp; E 1000.000 &nbsp; N 2024.000 &nbsp; H 101.000','p-b2'],
        ['B3 &nbsp;&nbsp; E 1000.000 &nbsp; N 2036.000 &nbsp; H 101.000','p-b3']])+'</div>';
      k=['','','','','','Quit'];
      break;
    case 'setup1':
      h=sbar('Total Station Setup')+'<div class="sbody">'+
        row('Method','f-method',s.method||'Known backsight','f-method-a')+
        row('Job','f-job',s.job||'BERM_0312','f-job-a')+
        row('Station Point ID','f-sid',s.sid,'f-sid-a')+
        row('Instrument height','f-ih',s.ih&&s.ih+' m')+'</div>';
      k=['Next','','','','','Quit'];
      break;
    case 'setup2':
      h=sbar('Set Station Orientation')+'<div class="sbody">'+
        row('Backsight Point ID','f-bid',s.bid,'f-bid-a')+
        row('Reflector height','f-ph',s.ph&&s.ph+' m')+
        (s.meas?meas('Hz &nbsp;&nbsp;&nbsp;0°00\'00"<br>Δ Dist &nbsp;'+(s.dd||'0.003')+' m<br>Δ Height '+(s.dh||'0.002')+' m'):'')+'</div>';
      k=['Dist','','','Set','','Quit'];
      break;
    case 'survey':
      h=sbar('Survey — '+(s.job||'BERM_0312'))+'<div class="sbody">'+
        row('Point ID','sv-pid',s.pid,'sv-pid-a')+
        row('Code','sv-code',s.code)+
        row('Reflector height','sv-rh',s.rh||'1.800 m')+
        row('EDM mode','sv-edm',s.edm||'Prism')+
        (s.meas?meas('Hz '+(s.hz||'128°14\'30"')+' &nbsp; V '+(s.va||'90°41\'10"')+'<br>Dist '+(s.dist||'42.318')+' m<br>E '+(s.e||'1042.318')+' &nbsp; N '+(s.n||'2018.775')+'<br>H '+(s.hh||'100.210')+' m'):'')+'</div>';
      k=['Dist','','','','Store','Quit'];
      break;
    case 'stake0':
      h=sbar('Stakeout — '+(s.job||'BERM_0312'))+'<div class="sbody">'+
        row('Point ID','st-pid',s.pt,'st-pid-a')+
        row('Reflector height','st-rh',s.rh||'1.800 m')+
        row('Stakeout mode','st-mode',s.mode||'ΔHz / ΔDist')+'</div>';
      k=['Dist','','','','Store','Quit'];
      break;
    case 'stakelist':
      h=sbar('Stakeout — select point')+'<div class="sbody">'+
        row('Point ID','st-pid',s.pt,'st-pid-a')+
        list([['B1 &nbsp; E 1000.000 &nbsp; N 2012.000','st-l1'],
              ['B2 &nbsp; E 1000.000 &nbsp; N 2024.000','st-l2'],
              ['B3 &nbsp; E 1000.000 &nbsp; N 2036.000','st-l3']])+'</div>';
      k=['','','','','','Quit'];
      break;
    case 'stake':
      h=sbar('Stakeout — '+(s.pt||'B1'))+'<div class="sbody">'+
        row('Point ID','st-pid',s.pt,'st-pid-a')+
        row('Reflector height','st-rh',s.rh||'1.800 m')+
        (s.dn>0?meas('⇦ &nbsp;Go right &nbsp;'+(s.dr||'1.820')+' m<br>⇧ &nbsp;Go back &nbsp;&nbsp;'+(s.db||'0.950')+' m<br>⬇ &nbsp;Fill / Cut &nbsp;'+(s.dv||'0.120')+' m'):'')+'</div>';
      k=['Dist','','','','Store','Quit'];
      break;
    case 'res1': case 'res2': case 'res3':
      var tgt=(s.scr==='res1'?1:s.scr==='res2'?2:3);
      h=sbar('Resection — Target '+tgt+' of 3')+'<div class="sbody">'+
        row('Point ID','rs-pid',s.rpt,'rs-pid-a')+
        row('Reflector height','rs-rh',s.rh||'1.800 m')+
        (s.meas?meas('Hz '+(s.hz||'20°10\'05"')+'<br>Dist '+(s.dist||'38.115')+' m'):'')+'</div>';
      k=['Dist','','','Next','','Quit'];
      break;
    case 'resres':
      h=sbar('Resection Result')+'<div class="sbody">'+
        meas('Station &nbsp;'+(s.sname||'S1')+'<br>E '+(s.se||'1018.442')+' &nbsp; N '+(s.sn||'1995.110')+'<br>H '+(s.sh||'99.870')+' m<br><br>σ E '+(s.se_||'0.003')+' &nbsp; σ N 0.003<br>σ H 0.004 m &nbsp; ✓')+'</div>';
      k=['','','','Set','','Quit'];
      break;
    case 'edm':
      h=sbar('EDM Settings')+'<div class="sbody">'+
        row('EDM mode','ed-mode',s.emode||'Prism','ed-mode-a')+
        row('Prism type','ed-prism',s.etype||'Leica Circular Prism','ed-prism-a')+
        row('Prism constant','ed-const',(s.econst||'0.0')+' mm')+
        row('Averaging','ed-avg',s.eavg||'1')+'</div>';
      k=['','','','','','OK'];
      break;
    case 'export':
      h=sbar('Export Data')+'<div class="sbody">'+
        row('Job','ex-job',s.job||'BERM_0312','ex-job-a')+
        row('Format','ex-fmt',s.fmt||'CSV: P,E,N,H,Code','ex-fmt-a')+
        row('Device','ex-dev',s.dev||'USB Memory Stick','ex-dev-a')+
        row('File name','ex-file',s.file)+'</div>';
      k=['Export','','','','','Quit'];
      break;
    case 'import':
      h=sbar('Import Data')+'<div class="sbody">'+
        row('File','im-file',s.ifile,'im-file-a')+
        row('Format','im-fmt',s.ifmt||'CSV: P,E,N,H','im-fmt-a')+
        row('Into job','im-job',s.job||'BERM_0312','im-job-a')+'</div>';
      k=['Import','','','','','Quit'];
      break;
    default:
      h=sbar('Main Menu')+'<div class="sbody"></div>';
  }
  if(s.pop){
    h+='<div class="pop">'+s.pop[0]+'<br><span class="ok" data-id="'+(s.pop[2]||'f-ok')+'">'+(s.pop[1]||'OK')+'</span></div>';
  }
  return {h:h,k:k};
}

/* ===== المشهد الأرضي ===== */
var PR={cp2:[96,96],p1:[214,424],p2:[300,336],p3:[356,244],b1:[250,372],b2:[330,250],b3:[400,140],d1:[250,372],d2:[330,250],d3:[400,140]};
function svgWrap(inner){return '<svg viewBox="0 0 520 600" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">'+inner+'</svg>'}
function ground(){return '<rect width="520" height="600" fill="#c8d5b4"/><g stroke="#bccaa7" stroke-width="1">'+
  Array.from({length:9},function(_,i){return '<line x1="'+(i*65)+'" y1="0" x2="'+(i*65)+'" y2="600"/>'}).join('')+
  Array.from({length:11},function(_,i){return '<line x1="0" y1="'+(i*60)+'" x2="520" y2="'+(i*60)+'"/>'}).join('')+'</g>'}

function planTripod(s){
  var o='<rect width="520" height="600" fill="#dfe7d2"/>';
  o+='<rect x="0" y="470" width="520" height="130" fill="#c3a97e"/>';
  o+='<line x1="0" y1="470" x2="520" y2="470" stroke="#9a8256" stroke-width="3"/>';
  o+='<circle cx="260" cy="510" r="11" fill="#c0392b" stroke="#fff" stroke-width="2" data-id="pl-pt"/>';
  o+='<text x="278" y="516" font-size="14" font-weight="bold" fill="#5a4a30">Station point</text>';
  o+='<polygon points="260,150 150,486 370,486" fill="none" stroke="#3c4650" stroke-width="5" stroke-linejoin="round" data-id="pl-tripod"/>';
  o+='<line x1="260" y1="150" x2="260" y2="500" stroke="#3c4650" stroke-width="4"/>';
  o+='<rect x="218" y="96" width="84" height="62" rx="9" fill="#e7b416" stroke="#3c4650" stroke-width="2"/>';
  o+='<rect x="232" y="70" width="56" height="28" rx="6" fill="#2f383f"/>';
  o+='<circle cx="260" cy="84" r="9" fill="#6ec1ff" stroke="#111"/>';
  if(s.laser)o+='<line x1="260" y1="158" x2="260" y2="504" stroke="#e03a2f" stroke-width="2" stroke-dasharray="6 5" data-id="pl-laser"/>';
  var bx=[80,68,56][Math.min(s.b||0,2)]||50, by=[26,42,46][Math.min(s.b||0,2)]||50;
  o+='<g data-id="lp-bub2"><circle cx="420" cy="110" r="46" fill="#f6fbf3" stroke="#3c4650" stroke-width="3"/>'+
     '<circle cx="420" cy="110" r="8" fill="none" stroke="#8a9a80"/>'+
     '<circle cx="'+(420+(s.b===0?0:(s.b===1?8:s.b===2?15:22)))+'" cy="'+(110+(s.b===0?0:(s.b===1?10:s.b===2?18:26)))+'" r="8" fill="'+(s.b===0?'#35b45f':'#e8a020')+'" stroke="#2d3a25"/></g>';
  o+='<text x="368" y="176" font-size="13" fill="#3c4650">Circular bubble</text>';
  o+='<text x="16" y="30" font-size="13" fill="#4a5a3c">Side view — instrument on the point</text>';
  return svgWrap(o);
}
function planSite(s){
  var o=ground();
  o+='<polygon points="238,392 322,270 396,158 412,166 338,278 254,400" fill="#b08a5c" opacity=".85" stroke="#7a5a34" stroke-width="2" data-id="pl-berm"/>';
  o+='<line x1="246" y1="396" x2="404" y2="162" stroke="#7a5a34" stroke-width="2" stroke-dasharray="6 5"/>';
  var pts=[['B1',250,372],['B2',330,250],['B3',400,140]];
  pts.forEach(function(p){
    o+='<circle cx="'+p[1]+'" cy="'+p[2]+'" r="5" fill="#fff" stroke="#6b4a2a" stroke-width="2"/>'+
       '<text x="'+(p[1]+10)+'" y="'+(p[2]+5)+'" font-size="14" font-weight="bold" fill="#4a3318">'+p[0]+'</text>'+
       '<rect data-id="pl-'+p[0]+'" x="'+(p[1]-22)+'" y="'+(p[2]-22)+'" width="44" height="44" fill="none"/>';
    if((s.stakes||[]).indexOf(p[0])>=0)o+='<path d="M'+p[1]+' '+p[2]+' v-26 l16 7 l-16 7" fill="#ff7a00" stroke="#a33"/><circle cx="'+p[1]+'" cy="'+p[2]+'" r="6" fill="#ff7a00"/>';
  });
  var pp=s.pr&&PR[s.pr]?PR[s.pr]:null;
  if(pp){
    if(s.sight)o+='<line x1="96" y1="480" x2="'+pp[0]+'" y2="'+pp[1]+'" stroke="#d11" stroke-width="2" stroke-dasharray="7 5"/>';
    o+='<g><circle cx="'+(pp[0]-14)+'" cy="'+(pp[1]+6)+'" r="9" fill="#e91" stroke="#3a2a12" stroke-width="2"/>'+
       '<rect x="'+(pp[0]-16)+'" y="'+(pp[1]-28)+'" width="4" height="26" fill="#333"/>'+
       '<polygon points="'+(pp[0]-14)+','+(pp[1]-44)+' '+(pp[0]-3)+','+(pp[1]-28)+' '+(pp[0]-25)+','+(pp[1]-28)+'" fill="#d33"/></g>';
  }
  o+='<g data-id="pl-cp1"><polygon points="96,462 112,494 80,494" fill="#222"/><text x="116" y="500" font-size="14" font-weight="bold" fill="#222">CP1 ▲ TS11</text></g>';
  o+='<circle cx="96" cy="96" r="7" fill="#1a66bd" stroke="#fff" stroke-width="2"/><text x="110" y="92" font-size="14" font-weight="bold" fill="#1b3a5a">CP2 (known)</text><rect data-id="pl-cp2" x="70" y="70" width="52" height="52" fill="none"/>';
  if(s.sight&&s.pr==='cp2')o+='<line x1="96" y1="480" x2="96" y2="100" stroke="#d11" stroke-width="2" stroke-dasharray="7 5"/>';
  o+='<text x="14" y="580" font-size="13" fill="#3f4a34">Top view — earth berm axis B1-B3 · instrument at CP1</text>';
  return svgWrap(o);
}
function planResect(s){
  var o=ground();
  var kp=[['CP1',96,110],['CP2',410,150],['CP3',352,440]], n=s.n||0;
  kp.forEach(function(p,i){
    if(i<n)o+='<line x1="240" y1="300" x2="'+p[1]+'" y2="'+p[2]+'" stroke="#d11" stroke-width="2" stroke-dasharray="7 5"/>';
    o+='<circle cx="'+p[1]+'" cy="'+p[2]+'" r="9" fill="#1a66bd" stroke="#fff" stroke-width="2"/>'+
       '<text x="'+(p[1]+12)+'" y="'+(p[2]+5)+'" font-size="14" font-weight="bold" fill="#1b3a5a">'+p[0]+' (known)</text>';
  });
  o+='<polygon points="240,282 258,312 222,312" fill="'+(s.done?'#2e9e4f':'#222')+'" data-id="pl-rs"/>';
  o+='<text x="262" y="306" font-size="14" font-weight="bold" fill="#222">'+(s.done?'S1 (computed)':'Instrument (unknown)')+'</text>';
  o+='<text x="14" y="580" font-size="13" fill="#3f4a34">Free station — sight to 3 known points</text>';
  return svgWrap(o);
}
function planUsb(s){
  var o='<rect width="520" height="600" fill="#dfe7f2"/>';
  var u=s.u||0;
  o+='<rect x="40" y="230" width="150" height="170" rx="14" fill="#e7b416" stroke="#3c4650" stroke-width="3" data-id="pl-usb"/>'+
     '<rect x="60" y="250" width="110" height="80" rx="4" fill="#eef2f6" stroke="#3c4650"/>'+
     '<text x="72" y="300" font-size="16" font-weight="bold" fill="#243342">TS11</text>'+
     '<text x="66" y="380" font-size="13" fill="#3c4650">Export</text>';
  var usbX=(u===1||u===2)?196:270;
  o+='<g data-id="pl-usb2"><rect x="'+usbX+'" y="286" width="64" height="34" rx="4" fill="#3c4650"/>'+
     '<rect x="'+(usbX+64)+'" y="296" width="14" height="14" fill="#8a949c"/>'+
     '<text x="'+(usbX+8)+'" y="309" font-size="12" fill="#fff">USB</text></g>';
  o+='<rect x="360" y="240" width="140" height="110" rx="8" fill="#cdd6e0" stroke="#3c4650" stroke-width="3"/>'+
     '<rect x="352" y="350" width="156" height="16" rx="4" fill="#8a949c"/>'+
     '<text x="404" y="302" font-size="17" font-weight="bold" fill="#243342">PC</text>';
  o+='<path d="M'+(usbX+80)+' 300 C 330 240 350 240 372 280" fill="none" stroke="#1a66bd" stroke-width="3" stroke-dasharray="8 6"/>';
  o+='<text x="40" y="450" font-size="13" fill="#243342">Job → CSV: P,E,N,H,Code</text>';
  o+='<text x="40" y="472" font-size="13" fill="#243342">34 points · 1 file</text>';
  if(u>=2)o+='<text x="'+(usbX-6)+'" y="346" font-size="12" fill="#1d7a3c">berm_0312.csv</text>';
  if(u>=3)o+='<text x="352" y="420" font-size="14" fill="#1d7a3c" font-weight="bold">✓ file on the PC</text>';
  o+='<text x="14" y="560" font-size="13" fill="#3f4a34">Data transfer: instrument → USB stick → PC</text>';
  return svgWrap(o);
}
function planPrism(s){
  var o='<rect width="520" height="600" fill="#dfe7d2"/>';
  o+='<rect x="0" y="470" width="520" height="130" fill="#c3a97e"/><line x1="0" y1="470" x2="520" y2="470" stroke="#9a8256" stroke-width="3"/>';
  o+='<circle cx="330" cy="290" r="54" fill="#fff" stroke="#3c4650" stroke-width="4" data-id="pl-prism"/>'+
     '<circle cx="330" cy="290" r="38" fill="#9ccbe8" stroke="#3c4650" stroke-width="2"/>'+
     '<circle cx="330" cy="290" r="10" fill="#1a66bd"/>'+
     '<rect x="323" y="344" width="14" height="130" fill="#3c4650"/>'+
     '<text x="352" y="250" font-size="14" font-weight="bold" fill="#243342">Prism on pole</text>'+
     '<text x="352" y="270" font-size="13" fill="#4a5a3c">h = 1.800 m</text>';
  o+='<polygon points="70,462 86,494 54,494" fill="#222"/><text x="92" y="500" font-size="14" font-weight="bold" fill="#222">TS11</text>';
  o+='<line x1="70" y1="462" x2="322" y2="300" stroke="#e03a2f" stroke-width="2" stroke-dasharray="7 5" data-id="pl-beam"/>';
  o+='<text x="150" y="360" font-size="13" fill="#8a2a20">EDM beam</text>';
  o+='<text x="14" y="560" font-size="13" fill="#3f4a34">Prism type + constant decide the distance</text>';
  return svgWrap(o);
}
function planFile(s){
  var o='<rect width="520" height="600" fill="#dfe7f2"/>';
  o+='<rect x="130" y="110" width="260" height="330" rx="12" fill="#fff" stroke="#3c4650" stroke-width="3" data-id="pl-file"/>'+
     '<text x="158" y="160" font-size="20" font-weight="bold" fill="#243342">Job</text>'+
     '<line x1="152" y1="180" x2="368" y2="180" stroke="#b9c6d2"/>'+
     '<text x="158" y="212" font-size="13" fill="#243342">Name &nbsp; BERM_0312</text>'+
     '<text x="158" y="240" font-size="13" fill="#243342">Operator &nbsp; Islam</text>'+
     '<text x="158" y="268" font-size="13" fill="#243342">Coord. system &nbsp; UTM 36N</text>'+
     '<line x1="152" y1="292" x2="368" y2="292" stroke="#b9c6d2"/>'+
     '<text x="158" y="322" font-size="13" fill="#243342">P1 &nbsp; E N H</text>'+
     '<text x="158" y="348" font-size="13" fill="#243342">P2 &nbsp; E N H</text>'+
     '<text x="158" y="374" font-size="13" fill="#243342">P3 &nbsp; E N H</text>'+
     '<text x="14" y="560" font-size="13" fill="#3f4a34">Every measurement is stored inside a Job</text>';
  return svgWrap(o);
}
function planHtml(s){
  switch(s.pl){
    case 'tripod': return planTripod(s);
    case 'resect': return planResect(s);
    case 'usb': return planUsb(s);
    case 'prism': return planPrism(s);
    case 'file': return planFile(s);
    default: return planSite(s);
  }
}

/* ===== الرسم الكامل ===== */
var FN=['F1','F2','F3','F4','F5','F6'];
function render(s){
  var stg=$('stage');
  if(!stg)return;
  var keep=['cur','ring','rip'].map(function(i){return $(i)}).filter(Boolean);
  var r=scr(s);
  stg.innerHTML='<div id="field"><div id="dev">'+
    '<div class="body"></div><div class="tel"></div>'+
    '<div class="bezel"><div class="screen">'+r.h+'</div></div>'+
    '<div class="soft">'+FN.map(function(f,i){
      return '<div data-id="f'+(i+1)+'">'+f+(r.k[i]?' · '+r.k[i]:'')+'</div>';
    }).join('')+'</div>'+
    '<div class="kp"><div class="pad">'+
      ['7','8','9','⌫','4','5','6','ESC','1','2','3','▲','0','.','+/-','▼'].map(function(x){
        return '<div class="k'+(x==='ESC'?' wide':'')+'">'+x+'</div>';
      }).join('')+'</div>'+
      '<div class="nav"><div class="k pw" data-id="pwr">⏻</div><div class="k trg" data-id="trg">TRIG</div>'+
      '<div class="k">◀</div><div class="k">▶</div><div class="k wide">ENTER</div></div>'+
    '</div></div>'+
    '<div id="plan">'+planHtml(s)+'</div></div>';
  var mini=$('planmini');if(mini)mini.innerHTML=planHtml(s);
  keep.forEach(function(k){stg.appendChild(k)});
}

/* ===== المحرك ===== */
var T=null,S=[],INIT={},I=0,playing=false,busy=false,gen=0,activeIndex=0,RESUME=-1;
var A=new Audio();A.preload='auto';
var muted=!(CFG.voice!==false);
var clipP=Promise.resolve(false);
var BLOBS={};
function cfgVoice(){return CFG.voice!==false}

function clipUrl(n){
  var pfx=(T&&T.audio)||'T1';
  return 'audio/'+pfx+'-'+String(n+1).padStart(2,'0')+'.mp3';
}
function getBlob(n){
  var u=clipUrl(n);
  if(!BLOBS[u])BLOBS[u]=fetch(u).then(function(r){if(!r.ok)throw 0;return r.blob()})
    .then(function(b){return URL.createObjectURL(b)})
    .catch(function(){delete BLOBS[u];return null});
  return BLOBS[u];
}
function prefetch(n){if(!muted){try{getBlob(n+1);getBlob(n+2)}catch(e){}}}
function stopClip(){A.onended=A.onerror=A.onplaying=A.onwaiting=null;try{A.pause()}catch(e){}}
function updatePlayer(){var b=$('bplay');if(b)b.textContent=playing?'⏸ إيقاف مؤقت':'▶ كمّل'}
function setStatus(t){var s=$('playerStatus');if(s)s.textContent=t}
function gate(reason){
  playing=false;stopClip();updatePlayer();
  var r=$('autoReason');if(r)r.textContent=reason;
  var g=$('autoGate');if(g)g.classList.remove('hidden');
  setStatus('الشرح ظاهر، والتشغيل واقف لحد ما تدوس الزرار.');
}
function playClip(n){
  stopClip();
  if(muted||!cfgVoice())return Promise.resolve(false);
  return getBlob(n).then(function(url){
    return new Promise(function(res){
      var done=false;
      function finish(ok){if(done)return;done=true;A.onended=A.onerror=null;res(ok)}
      A.onended=function(){finish(true)};
      A.onerror=function(){setStatus('المقطع ده ما اتحملش، هنكمل بالنص.');finish(false)};
      A.onplaying=function(){var g=$('autoGate');if(g)g.classList.add('hidden')};
      if(!url){finish(false);return}
      A.src=url;
      try{A.playbackRate=speed}catch(e){}
      var p=A.play();
      if(p&&p.catch)p.catch(function(e){
        if(e&&e.name==='AbortError')return;
        if(e&&e.name==='NotAllowedError'){gate('المتصفح منع الصوت التلقائي. دوس ابدأ مرة واحدة، وبعدها الصوت والخطوات يكملوا لوحدهم.');finish(false);}
        else finish(false);
      });
      prefetch(n);
    });
  });
}
function sleep(ms){
  var token=gen,left=ms/speed;
  return new Promise(function(res){
    function tick(){
      if(token!==gen)return res();
      if(left<=0)return res();
      setTimeout(function(){if(playing)left-=80;tick()},80);
    }
    tick();
  });
}
function stateAt(n){
  var st=Object.assign({scr:'main',pl:'site'},INIT||{});
  for(var i=0;i<n;i++){
    var p=S[i].s;if(p)Object.assign(st,p);
  }
  return st;
}
function ensureCur(){
  var stg=$('stage');
  if(!$('cur'))stg.insertAdjacentHTML('beforeend','<div id="ring"></div><div id="rip"></div><div id="cur"><svg width="22" height="22" viewBox="0 0 22 22"><path d="M2 2 L2 17 L6 13 L9 20 L12 19 L9 12 L15 12 Z" fill="#fff" stroke="#000" stroke-width="1.2"/></svg></div>');
}
function scaleStage(){
  var sb=$('sb');if(!sb)return 1;
  var w=sb.clientWidth,h=sb.clientHeight;
  var narrow=w<720;
  var BW=narrow?600:1100,BH=620;
  var box=$('simbox');if(box){if(narrow)box.classList.add('narrow');else box.classList.remove('narrow')}
  var g=$('stage');g.style.width=BW+'px';g.style.height=BH+'px';
  var k=Math.min(w/BW,h/BH);
  g.style.transform='scale('+k+')';
  g.style.left=Math.max(0,(w-BW*k)/2)+'px';g.style.top=Math.max(0,(h-BH*k)/2)+'px';
  return k;
}
function pos(id){
  var el=document.querySelector('#stage [data-id="'+id+'"]');if(!el)return null;
  var k=scaleStage(),a=el.getBoundingClientRect(),b=$('stage').getBoundingClientRect();
  return {x:(a.left-b.left)/k,y:(a.top-b.top)/k,w:a.width/k,h:a.height/k};
}
function showText(n){
  var st=S[Math.min(n,S.length-1)];
  $('say').innerHTML='<small>خطوة '+Math.min(n+1,S.length)+' من '+S.length+'</small>'+st.say;
  $('pb').style.width=(n/S.length*100)+'%';
  $('bprev').disabled=n<=0;
}
function ringTo(id){
  var p=pos(id),r=$('ring');
  if(!p){r.style.opacity=0;return null}
  r.style.opacity=1;r.style.left=(p.x-4)+'px';r.style.top=(p.y-4)+'px';
  r.style.width=(p.w+8)+'px';r.style.height=(p.h+8)+'px';
  return p;
}
function playStep(n){
  var my=++gen;busy=true;clipP=playClip(n);
  var stp=S[n];
  render(stateAt(n));ensureCur();showText(n);
  if(stp.hl&&!pos(stp.hl)){render(stateAt(n+1));ensureCur()}
  var p=ringTo(stp.hl);
  if(p){var c=$('cur');c.style.left=(p.x+Math.min(p.w*0.5,60))+'px';c.style.top=(p.y+p.h*0.55)+'px'}
  return sleep(1500).then(function(){
    if(my!==gen)return;
    var rp=$('rip');
    if(p){rp.style.left=(p.x+Math.min(p.w*0.5,60))+'px';rp.style.top=(p.y+p.h*0.55)+'px';rp.classList.remove('go');void rp.offsetWidth;rp.classList.add('go')}
    return sleep(320);
  }).then(function(){
    if(my!==gen)return;
    if(stp.type){
      var key=stp.type[0],txt=stp.type[1],base=stateAt(n);
      var seq=[];
      for(var i=1;i<=txt.length;i++)seq.push(txt.slice(0,i));
      return seq.reduce(function(pr,val){
        return pr.then(function(){
          if(my!==gen)return;
          var b=Object.assign({},base);b[key]=val;render(b);ensureCur();ringTo(stp.hl);
          return sleep(55);
        });
      },Promise.resolve());
    }
  }).then(function(){
    if(my!==gen)return;
    render(stateAt(n+1));ensureCur();
    if(stp.after)return sleep(stp.after).then(function(){if(my!==gen)return;render(stateAt(n+1));ensureCur()});
  }).then(function(){
    if(my!==gen)return;
    $('ring').style.opacity=0;
    return clipP;
  }).then(function(){
    if(my!==gen)return;
    if(muted||!cfgVoice())return sleep(1500+stp.say.replace(/<[^>]+>/g,'').length*45);
    return sleep(320);
  }).then(function(){
    if(my!==gen)return;
    I=n+1;$('pb').style.width=(I/S.length*100)+'%';busy=false;
  });
}
function runFrom(n){
  stopClip();gen++;busy=false;I=n;activeIndex=n;playing=true;updatePlayer();
  setStatus('شغال تلقائي — الخطوة اللي بعدها تبدأ لما الصوت يخلص.');
  var loop=function(){
    if(!playing||I>=S.length){
      if(I>=S.length)setPlayEnd();
      return Promise.resolve();
    }
    activeIndex=I;savePos();
    var pr=playStep(I);var token=gen;
    return pr.then(function(){
      if(token!==gen)return;
      var wait=function(){
        if(token!==gen)return Promise.resolve();
        if(playing)return loop();
        return new Promise(function(r){setTimeout(function(){wait().then(r)},150)});
      };
      return wait();
    });
  };
  loop();
}
function setPlayEnd(){
  playing=false;updatePlayer();setStatus('انتهت المهمة ✅');
  $('say').innerHTML='<small>انتهت المهمة ✅</small>خلصنا الدرس. دوس «من الأول» لو عايز تعيد العرض.';
}
function toggle(){
  if(playing){playing=false;stopClip();updatePlayer();setStatus('متوقف مؤقتًا. دوس كمّل لما تكون جاهز.')}
  else resumePlayback();
}
function resumePlayback(){
  playing=true;updatePlayer();
  var g=$('autoGate');if(g)g.classList.add('hidden');
  if(!busy){runFrom(activeIndex);return}
  var p=A.play();if(p&&p.catch)p.catch(function(){});
}
function replayCurrent(){runFrom(activeIndex)}
function previewStep(n){
  stopClip();gen++;busy=false;playing=false;
  I=Math.max(0,Math.min(n,S.length-1));activeIndex=I;
  render(stateAt(I));ensureCur();showText(I);
  if(S[I].hl&&!pos(S[I].hl)){render(stateAt(I+1));ensureCur()}
  var pp=ringTo(S[I].hl);
  if(pp){var c=$('cur');c.style.left=(pp.x+Math.min(pp.w*0.5,60))+'px';c.style.top=(pp.y+pp.h*0.55)+'px'}
  var g=$('autoGate');if(g)g.classList.add('hidden');
  updatePlayer();setStatus('دوس كمّل لتشغيل الخطوة دي تلقائي.');
}
function nextManual(){previewStep(activeIndex+1)}
function prev(){previewStep(activeIndex-1)}
function restart(){RESUME=-1;try{localStorage.removeItem(LS_POS)}catch(e){}runFrom(0)}
function toggleMute(){
  muted=!muted;
  var b=$('bmute');if(b)b.textContent=muted?'🔇 صوت':'🔊 صوت';
  if(muted){stopClip();playing=true;updatePlayer();setStatus('الصوت مكتوم، والخطوات بتتنقل لوحدها.');if(!busy)runFrom(activeIndex)}
  else replayCurrent();
}
function savePos(){
  try{localStorage.setItem(LS_POS,JSON.stringify({app:'ts11',lesson:T.id,step:activeIndex,ts:Date.now()}))}catch(e){}
}
function showHome(){
  stopClip();gen++;busy=false;playing=false;
  $('home').classList.remove('hidden');$('task').classList.add('hidden');$('simbox').classList.add('hidden');
  history.replaceState(null,'',location.pathname);
}
function openLesson(id){
  RESUME=-1;stopClip();gen++;busy=false;playing=false;
  var t=null;
  for(var i=0;i<LESSONS.length;i++)if(LESSONS[i].id===id)t=LESSONS[i];
  if(!t)t=LESSONS[0];
  T=t;S=t.steps;INIT=t.init||{};
  $('home').classList.add('hidden');$('task').classList.remove('hidden');
  $('tt').textContent=t.title;
  $('tdesc').innerHTML=t.desc||'';
  var tips=$('tips');if(tips)tips.innerHTML=(t.tips||[]).map(function(x){return '<li>'+x+'</li>'}).join('');
  location.hash='#'+t.id;window.scrollTo(0,0);
  try{
    var sp=JSON.parse(localStorage.getItem(LS_POS)||'null');
    if(sp&&sp.app==='ts11'&&sp.lesson===t.id&&sp.step>0&&sp.step<S.length)RESUME=sp.step;
  }catch(e){}
  if(window.__preview){$('simbox').classList.remove('hidden');scaleStage();}
  else startSim();
}
function closeSim(){
  stopClip();gen++;playing=false;busy=false;
  $('simbox').classList.add('hidden');
  var t=$('task');if(t)t.classList.remove('hidden');
  window.scrollTo(0,0);
}
function startSim(){
  stopClip();gen++;busy=false;
  $('simbox').classList.remove('hidden');
  var g=$('autoGate');if(g)g.classList.add('hidden');
  scaleStage();
  runFrom(RESUME>0?RESUME:0);
  if(RESUME>0)setStatus('بنكمل من آخر نقطة وقفت عندها (خطوة '+(RESUME+1)+' من '+S.length+'). دوس «من الأول» لو عايز تبدأ من البداية.');
  setTimeout(scaleStage,60);
}

/* ===== الواجهة ===== */
window.showHome=showHome;window.openLesson=openLesson;window.startSim=startSim;
window.closeSim=closeSim;window.toggle=toggle;window.prev=prev;window.nextManual=nextManual;
window.restart=restart;window.replayCurrent=replayCurrent;window.toggleMute=toggleMute;
window.resumePlayback=resumePlayback;

function buildHome(){
  var box=$('tlist');if(!box)return;
  box.innerHTML=LESSONS.map(function(t,i){
    return '<div class="card t" onclick="openLesson(\''+t.id+'\')"><div class="num">'+(i+1)+'</div>'+
      '<div><b>'+t.title+'</b><small>'+(t.sub||'')+'</small></div></div>';
  }).join('');
}
function boot(){
  if(new URLSearchParams(location.search).has('nofx')){
    var st=document.createElement('style');
    st.textContent='*{transition:none!important;animation:none!important}';
    document.head.appendChild(st);
  }
  buildHome();
  setSpeed(speed,true);
  var b=$('bmute');if(b)b.textContent=muted?'🔇 صوت':'🔊 صوت';
  window.addEventListener('resize',scaleStage);
  window.addEventListener('orientationchange',function(){setTimeout(scaleStage,200)});
  if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){
    navigator.serviceWorker.register('sw.js').catch(function(){});
  }
  var qs=new URLSearchParams(location.search);
  var id=location.hash.length>1?location.hash.slice(1):'';
  if(qs.has('s'))window.__preview=true;
  if(id&&qs.get('sim')!=='0')openLesson(id);
  if(qs.has('s')){scaleStage();previewStep(+qs.get('s'))}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);else boot();
})();

/* ===== زرار تثبيت التطبيق (PWA) ===== */
(function(){
  var el=null;
  function btn(){return el||(el=document.getElementById('pwa-install'))}
  function hide(){var x=btn();if(x)x.classList.add('hidden')}
  function show(){var x=btn();if(x)x.classList.remove('hidden')}
  try{
    if((window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||window.navigator.standalone)hide();
  }catch(e){}
  window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__deferredInstall=e;show()});
  window.addEventListener('appinstalled',function(){window.__deferredInstall=null;hide()});
  window.installApp=function(){
    var e=window.__deferredInstall;
    if(!e)return;
    try{e.prompt()}catch(x){}
    if(e.userChoice&&e.userChoice.then)e.userChoice.then(function(){window.__deferredInstall=null;hide()});
    else{window.__deferredInstall=null;hide()}
  };
})();
