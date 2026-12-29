(function(){
var LI=0,L=window.LESSONS[0],i=-1,auto=false,timer=null,st={};
var $=function(x){return document.getElementById(x)};
var audio=new Audio();
// survey points: jittered grid so the TIN is a valid triangulation
var cols=6,rows=4,pts=[];
for(var r=0;r<rows;r++)for(var c=0;c<cols;c++){
 var x=110+c*115+((r*7+c*13)%22)-11,y=110+r*95+((r*11+c*5)%20)-10;
 var z=(100+ (c*0.55) + (r*0.35) + Math.sin(c*1.3+r)*0.9).toFixed(2);
 pts.push({n:pts.length+1,x:x,y:y,z:+z});
}
function showReal(){ var cvc=$('canvas'), orr=$('ov-r'); if(orr)orr.remove();
 if(st.real){var rd=document.createElement('div');rd.id='ov-r';rd.className='real';
  var rc=(window.REALCAP&&window.REALCAP[st.real])||['',''];
  rd.innerHTML='<img src="img/'+st.real+'.png" alt=""><div class="cap">'+rc[0]+'<br><span>'+rc[1]+'</span></div>';
  cvc.appendChild(rd);}
}
function qtoSvg(){
 var s='<rect width="800" height="520" fill="#12161c"/>';
 // trench cross-section on the left
 var gx=40,gw=330,top=110,bot=400,cx=205,half=110;
 s+='<text x="50" y="100" fill="#c8d6e5" font-size="12">Trench section (P-1)</text>';
 s+='<line x1="'+gx+'" y1="'+top+'" x2="'+(gx+gw)+'" y2="'+top+'" stroke="#7fd68a" stroke-width="3"/>';
 s+='<text x="'+(gx+gw-96)+'" y="'+(top-8)+'" fill="#7fd68a" font-size="10">Ground</text>';
 // soil hatch
 s+='<rect x="'+gx+'" y="'+top+'" width="'+gw+'" height="'+(bot-top)+'" fill="#2a2318" opacity=".6"/>';
 s+='<rect x="'+(cx-half)+'" y="'+(top+8)+'" width="'+(half*2)+'" height="'+(bot-top-8)+'" fill="#12161c"/>';
 s+='<line x1="'+(cx-half)+'" y1="'+(top+8)+'" x2="'+(cx-half)+'" y2="'+bot+'" stroke="#c9a227" stroke-width="2"/>';
 s+='<line x1="'+(cx+half)+'" y1="'+(top+8)+'" x2="'+(cx+half)+'" y2="'+bot+'" stroke="#c9a227" stroke-width="2"/>';
 s+='<line x1="'+(cx-half)+'" y1="'+bot+'" x2="'+(cx+half)+'" y2="'+bot+'" stroke="#c9a227" stroke-width="2"/>';
 // pipe
 s+='<circle cx="'+cx+'" cy="340" r="26" fill="#1e2229" stroke="#4fc3ff" stroke-width="5"/>';
 s+='<text x="'+(cx-34)+'" y="336" fill="#bfe0ff" font-size="10">DN 300</text>';
 if(st.qto>=5){
  s+='<rect x="'+(cx-half)+'" y="366" width="'+(half*2)+'" height="20" fill="#c9a227" opacity=".45"/>';
  s+='<text x="'+(cx+half+6)+'" y="380" fill="#ffe9a0" font-size="10">Bedding 0.15 m</text>';
 }
 if(st.qto>=2){
  s+='<line x1="'+(cx-half)+'" y1="'+(top+26)+'" x2="'+(cx+half)+'" y2="'+(top+26)+'" stroke="#fff" stroke-width="1" stroke-dasharray="4 3"/>';
  s+='<text x="'+(cx-28)+'" y="'+(top+22)+'" fill="#fff" font-size="11">1.50 m</text>';
  s+='<text x="'+(cx-half-4)+'" y="'+(top+60)+'" fill="#9fb3c8" font-size="9" transform="rotate(-90 '+(cx-half-4)+','+(top+60)+')">working space 0.60</text>';
 }
 if(st.qto>=3){
  s+='<line x1="'+(cx+half+18)+'" y1="'+top+'" x2="'+(cx+half+18)+'" y2="'+bot+'" stroke="#fff" stroke-width="1" stroke-dasharray="4 3"/>';
  s+='<text x="'+(cx+half+22)+'" y="'+((top+bot)/2)+'" fill="#fff" font-size="11">1.62 m</text>';
  s+='<text x="'+(cx+half+22)+'" y="'+((top+bot)/2+14)+'" fill="#9fb3c8" font-size="9">avg depth</text>';
 }
 // table on the right
 if(st.qto>=4){
  var rows=[['Pipe','Length','Width','Avg depth','Excavation'],
   ['P-1','55.00','1.50','1.62','133.65'],['P-2','55.00','1.50','1.46','120.45'],
   ['P-3','55.00','1.50','1.30','107.25'],['Total','165.00','','','361.35']];
  var tx=400,ty=120,rh=20;
  s+='<text x="'+(tx+4)+'" y="'+(ty-14)+'" fill="#c8d6e5" font-size="12">QTO - Trench excavation (m3)</text>';
  rows.forEach(function(r,ri){
   var y=ty+ri*rh;
   s+='<rect x="'+tx+'" y="'+(y-13)+'" width="360" height="'+rh+'" fill="'+(ri===0?'#1f2a36':ri===4?'#2a2118':'#0d1218')+'" stroke="#3a4a5c"/>';
   var xs=[tx+8,tx+90,tx+160,tx+225,tx+295];
   r.forEach(function(c,ci){s+='<text x="'+xs[ci]+'" y="'+y+'" fill="'+(ri===0?'#8fa6bb':ri===4?'#ffcf7a':'#dbe6f0')+'" font-size="10">'+c+'</text>';});
  });
 }
 if(st.qto>=6){
  s+='<text x="404" y="360" fill="#dbe6f0" font-size="10">Pay items: 1 excavation 361.35 m3 | 2 bedding 37.13 m3</text>';
  s+='<text x="404" y="378" fill="#dbe6f0" font-size="10">Pipe: DN300 concrete 165.00 m | Manholes: 4 No.</text>';
  s+='<text x="404" y="396" fill="#7fd68a" font-size="10">Exported: QTO_Network1.csv (Excel ready)</text>';
 }
 return s;
}
function profileSvg(){
 var X=[120,310,500,690],ST=[0,55,110,165],RIM=[103.50,102.90,102.30,101.70],INV=[101.80,101.36,100.92,100.48];
 var ey=function(z){return 410-(z-100)*74};
 var s='<rect width="800" height="520" fill="#12161c"/>';
 s+='<g stroke="#26303c">';
 for(var e=100;e<=104;e+=0.5){var y=ey(e);s+='<line x1="96" y1="'+y+'" x2="770" y2="'+y+'"/>';}
 for(var i=0;i<4;i++)s+='<line x1="'+X[i]+'" y1="95" x2="'+X[i]+'" y2="418"/>';
 s+='</g>';
 for(e=100;e<=104;e+=1){s+='<text x="58" y="'+(ey(e)+4)+'" fill="#8fa6bb" font-size="11">'+e.toFixed(1)+'</text>';}
 s+='<text x="16" y="110" fill="#c8d6e5" font-size="11">Elev.</text>';
 for(i=0;i<4;i++)s+='<text x="'+(X[i]-14)+'" y="432" fill="#8fa6bb" font-size="11">0+'+String(ST[i]).padStart(3,"0")+'</text>';
 if(st.prof>=2){
  var g='';for(i=0;i<3;i++){for(var k=0;k<=20;k++){var t=k/20,xx=X[i]+(X[i+1]-X[i])*t,zz=RIM[i]+(RIM[i+1]-RIM[i])*t+Math.sin(t*Math.PI)*0.18;g+=xx.toFixed(1)+','+ey(zz).toFixed(1)+' ';}}
  s+='<polyline points="'+g+'" fill="none" stroke="#7fd68a" stroke-width="2.5"/>';
  s+='<text x="'+(X[1]+26)+'" y="'+(ey(103.05))+'" fill="#7fd68a" font-size="11">Existing Ground</text>';
 }
 if(st.prof>=3){
  for(i=0;i<3;i++)s+='<line x1="'+X[i]+'" y1="'+ey(INV[i])+'" x2="'+X[i+1]+'" y2="'+ey(INV[i+1])+'" stroke="#4fc3ff" stroke-width="6"/>';
  for(i=0;i<4;i++){
   s+='<rect x="'+(X[i]-12)+'" y="'+ey(RIM[i])+'" width="24" height="'+(ey(INV[i])-ey(RIM[i]))+'" fill="#2a3642" stroke="#9fb3c8" stroke-width="2"/>';
   s+='<text x="'+(X[i]-20)+'" y="'+(ey(RIM[i])-6)+'" fill="#e8ecf2" font-size="11">MH-'+(i+1)+'</text>';
   s+='<text x="'+(X[i]+16)+'" y="'+(ey(INV[i])+4)+'" fill="#9fe0a0" font-size="10">'+INV[i].toFixed(2)+'</text>';
   s+='<text x="'+(X[i]-58)+'" y="'+(ey(RIM[i])+4)+'" fill="#ffd0b0" font-size="10">'+RIM[i].toFixed(2)+'</text>';
  }
  for(i=0;i<3;i++)s+='<text x="'+((X[i]+X[i+1])/2-30)+'" y="'+(ey((INV[i]+INV[i+1])/2)+22)+'" fill="#bfe0ff" font-size="10">P-'+(i+1)+' 0.80%</text>';
 }
 if(st.prof>=4){
  var rows=[['Station','0+000','0+055','0+110','0+165'],['Ground elev.','103.50','102.90','102.30','101.70'],
   ['Pipe invert','101.80','101.36','100.92','100.48'],['Slope','0.80 %','0.80 %','0.80 %','-'],
   ['Cover','1.40','1.24','1.08','0.92']];
  var bx=96,by=440,bw=674,rh=13,cx=[bx+118,bx+255,bx+392,bx+529];
  s+='<rect x="'+bx+'" y="'+by+'" width="'+bw+'" height="'+(rows.length*rh+8)+'" fill="#0b1016" stroke="#3a4a5c"/>';
  rows.forEach(function(r,ri){var y=by+13+ri*rh;
   s+='<text x="'+(bx+8)+'" y="'+y+'" fill="#8fa6bb" font-size="10">'+r[0]+'</text>';
   for(var ci=1;ci<5;ci++)s+='<text x="'+cx[ci-1]+'" y="'+y+'" fill="#dbe6f0" font-size="10">'+r[ci]+'</text>';});
 }
 return s;
}
function zcol(z){var t=(z-99)/6;t=Math.max(0,Math.min(1,t));var v=Math.round(60+t*170);return 'rgb('+(v-30)+','+v+','+(v-10)+')'}
function draw(){
 if(st.qto){$('svg').innerHTML=qtoSvg();showReal();return;}
 if(st.prof){$('svg').innerHTML=profileSvg();showReal();return;}
 pts[14].z=st.p15?101.5:100.91;var T=[];
 var s='<rect width="800" height="520" fill="#1e2229"/>';
 s+='<g stroke="#2a313c" stroke-width="1">';for(var g=0;g<=800;g+=50)s+='<line x1="'+g+'" y1="0" x2="'+g+'" y2="520"/>';for(g=0;g<=520;g+=50)s+='<line x1="0" y1="'+g+'" x2="800" y2="'+g+'"/>';s+='</g>';
 if(st.tin){
  for(var r=0;r<rows-1;r++)for(var c=0;c<cols-1;c++){
   var a=pts[r*cols+c],b=pts[r*cols+c+1],d=pts[(r+1)*cols+c],e=pts[(r+1)*cols+c+1];
   if(st.boundary&&r===0&&c>=2&&c<=4)continue;
   [[a,b,d],[b,e,d]].forEach(function(t){var zz=(t[0].z+t[1].z+t[2].z)/3;
    T.push(t);var fz=st.band?(Math.floor((zz-100)/0.85)*0.85+100.4):zz;s+='<polygon points="'+t.map(function(p){return p.x+','+p.y}).join(' ')+'" fill="'+((st.shade||st.band)?zcol(fz):'none')+'" fill-opacity="'+(st.noTri?1:.85)+'" stroke="'+(st.noTri?((st.shade||st.band)?zcol(fz):'none'):'#3fd0ff')+'" stroke-width="1"/>';});
  }
 }
 if(st.cont){var mn=st.fine?0.25:0.5,mj=st.fine?1:2,lv=[];for(var q=Math.ceil(100.01/mn)*mn;q<104.2;q+=mn)lv.push(+q.toFixed(2));
  var lab='';
  lv.forEach(function(L){var major=Math.abs(L/mj-Math.round(L/mj))<1e-6;
   T.forEach(function(t){var seg=[];for(var k=0;k<3;k++){var A=t[k],B=t[(k+1)%3];if((A.z-L)*(B.z-L)<0){var f=(L-A.z)/(B.z-A.z);seg.push([A.x+f*(B.x-A.x),A.y+f*(B.y-A.y)]);}}
    if(seg.length===2){s+='<line x1="'+seg[0][0].toFixed(1)+'" y1="'+seg[0][1].toFixed(1)+'" x2="'+seg[1][0].toFixed(1)+'" y2="'+seg[1][1].toFixed(1)+'" stroke="'+(major?'#ffb454':'#c98a3a')+'" stroke-width="'+(major?2.4:1)+'"/>';
     if(major&&st.labels&&!lab.includes('|'+L+'|')){lab+='|'+L+'|';s+='<text x="'+((seg[0][0]+seg[1][0])/2)+'" y="'+((seg[0][1]+seg[1][1])/2)+'" fill="#fff" font-size="11" stroke="#1e2229" stroke-width="3" paint-order="stroke">'+L.toFixed(2)+'</text>';}}});});}
 if(st.band){var cl=['#','#','#','#','#'];for(var bq=0;bq<5;bq++){s+='<rect x="'+(20+bq*52)+'" y="486" width="48" height="14" fill="'+zcol(100.4+bq*0.85)+'"/><text x="'+(20+bq*52)+'" y="512" fill="#ccd" font-size="9">'+(100+bq*0.85).toFixed(1)+'+</text>';}}
 if(st.points){pts.forEach(function(p){
  s+='<g><line x1="'+(p.x-5)+'" y1="'+p.y+'" x2="'+(p.x+5)+'" y2="'+p.y+'" stroke="#ffe14d"/><line x1="'+p.x+'" y1="'+(p.y-5)+'" x2="'+p.x+'" y2="'+(p.y+5)+'" stroke="#ffe14d"/>'+
  '<text x="'+(p.x+7)+'" y="'+(p.y-4)+'" fill="#ffe14d" font-size="10">'+p.n+'</text><text x="'+(p.x+7)+'" y="'+(p.y+9)+'" fill="#9fe0a0" font-size="9">'+p.z.toFixed(2)+'</text></g>';});}
 if(st.bline||st.bdraw){var bi=[12,13,14,15,16,17];s+='<polyline points="'+bi.map(function(k){return pts[k].x+','+pts[k].y}).join(' ')+'" fill="none" stroke="#ff5a36" stroke-width="3"/>';}
 if(st.bnd){var bd=[0,1,2,8,9,10,11,17,23,22,21,20,19,18,12,6];s+='<polygon points="'+bd.map(function(k){return pts[k].x+','+pts[k].y}).join(' ')+'" fill="none" stroke="#ff4fd8" stroke-width="3" stroke-dasharray="8 4"/>';}
 if(st.net){var N=[[620,350],[512,352],[404,350],[296,354]];
  for(var pi=0;pi<st.net-1&&pi<3;pi++){var bad=st.badpipe&&pi===2;s+='<line x1="'+N[pi][0]+'" y1="'+N[pi][1]+'" x2="'+N[pi+1][0]+'" y2="'+N[pi+1][1]+'" stroke="'+(bad?'#ff3b3b':'#4dff88')+'" stroke-width="'+(st.diam?9:5)+'"/>';
   if(st.net>=4)s+='<text x="'+((N[pi][0]+N[pi+1][0])/2-8)+'" y="'+((N[pi][1]+N[pi+1][1])/2-10)+'" fill="'+(bad?'#ff8a8a':'#b9ffd0')+'" font-size="11">P-'+(pi+1)+(bad?' !':'')+'</text>';}
  for(var si=0;si<st.net&&si<4;si++){s+='<circle cx="'+N[si][0]+'" cy="'+N[si][1]+'" r="'+(st.sel===si+1?13:9)+'" fill="'+(st.sel===si+1?'#ffe14d':'#fff')+'" stroke="#1a8f4a" stroke-width="3"/>';if(!st.labels)s+='<text x="'+(N[si][0]-14)+'" y="'+(N[si][1]+26)+'" fill="#fff" font-size="11">MH-'+(si+1)+'</text>';}
  if(st.labels){for(var li=0;li<st.net-1&&li<3;li++){var mx=(N[li][0]+N[li+1][0])/2,my=(N[li][1]+N[li+1][1])/2;
    s+='<text x="'+(mx-26)+'" y="'+(my-24)+'" fill="#dfffe9" font-size="10">P-'+(li+1)+' '+((st.diam&&li<2)?400:300)+'mm</text>';}
   for(var lj=0;lj<st.net&&lj<4;lj++)s+='<text x="'+(N[lj][0]-26)+'" y="'+(N[lj][1]+30)+'" fill="#ffe9a0" font-size="10">MH-'+(lj+1)+' '+(101.80-lj*0.44).toFixed(2)+'</text>';}
  if(st.props){var px=598,py=56,pw=196,ph=170;
   s+='<rect x="'+px+'" y="'+py+'" width="'+pw+'" height="'+ph+'" fill="#eef1f5" stroke="#8a97a6"/><rect x="'+px+'" y="'+py+'" width="'+pw+'" height="20" fill="#1f4e79"/><text x="'+(px+8)+'" y="'+(py+14)+'" fill="#fff" font-size="11">Properties</text>';
   var rows=st.sel===1?[['Object','Structure - (1)'],['Network','Network 1'],['Style','Concrete Manhole 1200'],['Rim elevation',st.rimEdit?'103.90':'103.50'],['Sump elevation','0.00'],['Invert out','101.80'],['Cover',st.rimEdit?'1.80':'1.40']]:
     [['Object','Pipe - (1)'],['Network','Network 1'],['Style','Concrete Pipe'],['Diameter',st.diam?'400 mm':'300 mm'],['Length','55.00 m'],['Slope','0.80 %']];
   rows.forEach(function(r,ri){var y=py+34+ri*17;s+='<text x="'+(px+8)+'" y="'+y+'" fill="#5a6b7d" font-size="10">'+r[0]+'</text><text x="'+(px+112)+'" y="'+y+'" fill="#111" font-size="10">'+r[1]+'</text>';});}
  if(st.table){var tx=40,ty=430;
   s+='<rect x="'+tx+'" y="'+ty+'" width="330" height="76" fill="#0d1218" stroke="#3a4a5c"/>';
   s+='<text x="'+(tx+6)+'" y="'+(ty+13)+'" fill="#8fa6bb" font-size="10">Pipe | Dia | Length | Slope | Invert in/out</text>';
   for(var ti=0;ti<3;ti++){s+='<text x="'+(tx+6)+'" y="'+(ty+29+ti*15)+'" fill="#dbe6f0" font-size="10">P-'+(ti+1)+' | '+((st.diam&&ti<2)?400:300)+' | 55.00 | 0.80% | '+(101.80-ti*0.44).toFixed(2)+'/'+(101.36-ti*0.44).toFixed(2)+'</text>';}}
  if(st.net>=4&&!st.labels&&!st.points)s+='<text x="470" y="318" fill="#9fd" font-size="10">flow →  (right to left)</text>';}
 if(st.pn){var M=[[160,252],[300,248],[440,255],[540,300]];
  for(var pj=0;pj<st.pn-1&&pj<3;pj++){s+='<line x1="'+M[pj][0]+'" y1="'+M[pj][1]+'" x2="'+M[pj+1][0]+'" y2="'+M[pj+1][1]+'" stroke="#3aa0ff" stroke-width="6"/>';}
  for(var pk=0;pk<st.pn&&pk<4;pk++){s+='<rect x="'+(M[pk][0]-5)+'" y="'+(M[pk][1]-5)+'" width="10" height="10" fill="#fff" stroke="#3aa0ff" stroke-width="2"/>';}
  if(st.pn>=3)s+='<text x="'+(M[2][0]-20)+'" y="'+(M[2][1]-12)+'" fill="#bfe0ff" font-size="11">Bend 22.5°</text>';
  if(st.pbranch){s+='<line x1="300" y1="248" x2="300" y2="330" stroke="#3aa0ff" stroke-width="5"/><text x="306" y="290" fill="#bfe0ff" font-size="11">Tee + branch</text>';}
  if(st.pvalve){s+='<polygon points="226,244 242,244 226,258 242,258" fill="#ffd54a" stroke="#222"/><text x="214" y="236" fill="#ffe9a0" font-size="11">Gate valve</text>';}
  if(st.phyd){s+='<circle cx="300" cy="334" r="8" fill="#ff4d4d" stroke="#fff" stroke-width="2"/><text x="312" y="338" fill="#ffb0b0" font-size="11">Hydrant</text>';}
  if(st.pn>=4)s+='<text x="600" y="248" fill="#ffd0b0" font-size="10">crosses road →</text>';}
 if(st.vol){var vx0=300,vy0=252,vcw=88,vch=83;
  for(var vr=0;vr<3;vr++)for(var vc=0;vc<5;vc++){var vv=Math.sin(vr*1.7+vc*0.9);
   s+='<rect x="'+(vx0+vc*vcw)+'" y="'+(vy0+vr*vch)+'" width="'+vcw+'" height="'+vch+'" fill="'+(vv>0?'#c8493a':'#3f6fbf')+'" opacity="0.55"/>';}
  s+='<rect x="306" y="430" width="176" height="56" fill="#0d1218" opacity="0.85" stroke="#3a4a5c"/><rect x="314" y="438" width="14" height="14" fill="#c8493a"/><text x="334" y="450" fill="#ffc9c0" font-size="11">Cut (حفر)</text><rect x="314" y="462" width="14" height="14" fill="#3f6fbf"/><text x="334" y="474" fill="#c0d6ff" font-size="11">Fill (ردم)</text>';
  s+='<text x="'+(vx0+4)+'" y="'+(vy0-8)+'" fill="#dfe8f2" font-size="11">Volume 1 - elevation difference</text>';}
 if(st.parcels){var px0=300,py0=252,pw=480,ph=248;
  var cells=st.parcels<2?[[0,0,pw,ph]]:st.parcels<3?[[0,0,pw/2,ph],[pw/2,0,pw/2,ph]]:
   st.parcels<4?[[0,0,pw/2,ph/2],[pw/2,0,pw/2,ph/2],[0,ph/2,pw,ph/2]]:
   [[0,0,pw/2,ph/2],[pw/2,0,pw/2,ph/2],[0,ph/2,pw/2,ph/2],[pw/2,ph/2,pw/2,ph/2]];
  var parea=['2,150.00','2,150.00','1,980.00','1,870.00'];
  cells.forEach(function(c,i){var x=px0+c[0],y=py0+c[1],w=c[2],h=c[3];
   s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#1d3a2a" stroke="#4dff88" stroke-width="2"/>';
   s+='<text x="'+(x+10)+'" y="'+(y+22)+'" fill="#eaffef" font-size="12">Parcel '+(12+i)+'</text>';
   s+='<text x="'+(x+10)+'" y="'+(y+40)+'" fill="#9fe0a0" font-size="11">'+parea[i]+' sq.m</text>';});
  if(st.psplit){s+='<line x1="'+(px0+120)+'" y1="'+py0+'" x2="'+(px0+120)+'" y2="'+(py0+ph/2)+'" stroke="#ffe14d" stroke-width="3" stroke-dasharray="8 5"/><text x="'+(px0+128)+'" y="'+(py0+18)+'" fill="#ffe9a0" font-size="10">new split line</text>';}
  s+='<text x="'+px0+'" y="'+(py0-8)+'" fill="#dfe8f2" font-size="11">Site 1 - Parcels</text>';}
 $('svg').innerHTML=s;
 showReal();
}
function tree(){
 var h='<div class="n">▸ Drawing1</div><div class="n" id="tree-points">▸ Points'+(st.treePoints?' ('+pts.length+')':'')+'</div>';
 h+='<div class="n" id="tree-surfaces">▾ Surfaces'+((st.surfEmpty||st.tin)?'<div class="n" id="tree-surf">▾ Existing Ground [TIN]'+((st.defOpen||st.tin||st.surfEmpty)?'<div class="n" id="tree-def">▾ Definition<div class="n">Point Groups'+(st.tin?': _All Points':'')+'</div><div class="n" id="tree-bound">Boundaries'+(st.boundary?' (1)':'')+'</div><div class="n" id="tree-break">Breaklines'+(st.bline?' (1)':'')+'</div><div class="n" id="tree-edits">Edits'+(st.p15?' (1)':'')+'</div></div>':'')+'</div>':'')+'</div>';
 h+='<div class="n" id="tree-pn">'+(st.treePN?'▾ Pressure Networks<div class="n">▾ Water 1<div class="n">Pipes (4)</div><div class="n">Fittings (3)</div><div class="n">Appurtenances (1)</div></div>':'▸ Pressure Networks')+'</div><div class="n">▸ Alignments</div><div class="n">▸ Sites</div><div class="n" id="tree-pnet">'+(st.treeNet?'▾ Pipe Networks<div class="n">▾ Network 1<div class="n" id="tree-struct">Structures (4)</div><div class="n" id="tree-pipes">Pipes (3)</div></div>':'▸ Pipe Networks')+'</div>';
 $('tree').innerHTML=h;
}
function overlays(){
 ['m','d'].forEach(function(k){var o=$('ov-'+k);if(o)o.remove()});
 var c=$('canvas');
 if(st.menu){var m=document.createElement('div');m.id='ov-m';m.className='menu';
  if(st.menu==='points'){m.style.left='-200px';m.style.top='0';m.style.position='fixed';m.innerHTML='<div>Create Points...</div><div id="menu-import">Import Points...</div><div>Point Groups...</div>';
   var b=$('btn-points').getBoundingClientRect();m.style.left=b.left+'px';m.style.top=(b.bottom+2)+'px';}
  else if(st.menu==='surf'){var t3=$('tree-surf').getBoundingClientRect();m.style.position='fixed';m.style.left=(t3.left+40)+'px';m.style.top=t3.bottom+'px';m.innerHTML='<div id="menu-props">Surface Properties...</div><div>Edit Surface Style...</div><div>Zoom to</div>';}
  else if(st.menu==='pnet'){var t4=$('btn-pipe').getBoundingClientRect();m.style.position='fixed';m.style.left=t4.left+'px';m.style.top=(t4.bottom+2)+'px';m.innerHTML='<div id="menu-lay">Create Pipe Network by Layout</div><div>Create Pipe Network from Object</div><div>Network Parts List...</div>';}
  else if(st.menu==='pnetp'){var t5=$('btn-pipe').getBoundingClientRect();m.style.position='fixed';m.style.left=t5.left+'px';m.style.top=(t5.bottom+2)+'px';m.innerHTML='<div>Create Pipe Network by Layout</div><div id="menu-lay">Create Pressure Network by Layout</div><div>Pressure Network Parts List...</div>';}
  else if(st.menu==='pv'){var t6=$('btn-pv').getBoundingClientRect();m.style.position='fixed';m.style.left=t6.left+'px';m.style.top=(t6.bottom+2)+'px';m.innerHTML='<div id="menu-pv">Create Profile View...</div><div>Create Network Profile View...</div>';}
  else if(st.menu==='pvnet'){var t7=$('tree-pnet').getBoundingClientRect();m.style.position='fixed';m.style.left=(t7.left+40)+'px';m.style.top=t7.bottom+'px';m.innerHTML='<div id="menu-pvnet">Create Network Profile View...</div><div>Edit Network...</div><div>Properties...</div>';}
  else if(st.menu==='qto'){var t8=$('tree-pnet').getBoundingClientRect();m.style.position='fixed';m.style.left=(t8.left+40)+'px';m.style.top=t8.bottom+'px';m.innerHTML='<div id="menu-qto">Compute Materials...</div><div>QTO Takeoff...</div><div>Export...</div>';}
  else if(st.menu==='struct2'){var t9=$('canvas').getBoundingClientRect();m.style.position='fixed';m.style.left=(t9.left+300)+'px';m.style.top=(t9.top+180)+'px';m.innerHTML='<div id="menu-swap">Swap Part...</div><div>Properties...</div><div>Merge Network...</div><div>Split Network</div>';}
  else if(st.menu==='bound'||st.menu==='break'||st.menu==='edits'){var an={bound:'tree-bound',break:'tree-break',edits:'tree-edits'}[st.menu];var t2=$(an).getBoundingClientRect();m.style.position='fixed';m.style.left=(t2.left+40)+'px';m.style.top=t2.bottom+'px';
   m.innerHTML=st.menu==='bound'?'<div id="menu-add">Add...</div><div>Properties...</div>':st.menu==='break'?'<div id="menu-add">Add...</div><div>Properties...</div>':'<div id="menu-add">Modify Point</div><div>Raise/Lower Surface</div><div>Add Line</div><div>Delete Line</div>';}
  else{var t=$('tree-surfaces').getBoundingClientRect();m.style.position='fixed';m.style.left=(t.left+40)+'px';m.style.top=(t.bottom)+'px';m.innerHTML='<div id="menu-cs">Create Surface...</div><div>Create Surface from DEM...</div>';}
  document.body.appendChild(m);}
 if(st.dlg){var d=document.createElement('div');d.id='ov-d';d.className='dlg';var h='';if(st.dlg==='layout'||st.dlg==='lay2'){d.style.top='6%';d.style.left='20%';d.style.width='520px'}
  if(st.dlg==='import'){h='<div class="tb">Import Points</div><div class="bd"><div>Specify point file format:</div><div class="row" id="dlg-format">PNEZD (comma delimited)</div><div>Selected Files:</div><div class="row" id="dlg-file">'+(st.file?'C:\\Survey\\minya_water_pts.csv':'&nbsp;')+'</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='pnet'){h='<div class="tb">Create Pipe Network</div><div class="bd"><div class="row" id="dlg-pn">Network name: Network 1</div><div class="row">Network parts list: Metric Pipes and Structures</div><div class="row">Surface name: Existing Ground</div><div class="row">Alignment name: &lt;none&gt;</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='layout'){h='<div class="tb">Network Layout Tools</div><div class="bd"><div class="row" id="dlg-lay">Structure: Concrete Manhole 1200 dia</div><div class="row">Pipe: Concrete Pipe 300 mm</div><div class="row">Draw: Pipes and Structures</div></div>';}
  else if(st.dlg==='struct'){h='<div class="tb">Network 1 - Structures</div><div class="bd"><div class="row" id="dlg-tab" style="font-size:11px;line-height:1.7">Name | Rim elev. | Sump | Invert out<br>MH-1 | 103.50 | 0.00 | 101.80<br>MH-2 | 102.90 | 0.00 | 101.36<br>MH-3 | 102.30 | 0.00 | 100.92<br>MH-4 | 101.70 | 0.00 | 100.48</div><div class="ok" id="dlg-ok">Close</div></div>';}
  else if(st.dlg==='pipe'){h='<div class="tb">Network 1 - Pipes</div><div class="bd"><div class="row" id="dlg-tab" style="font-size:11px;line-height:1.7">Name | Diameter | Length | Slope<br>P-1 | 300 mm | 55.00 m | 0.80 %<br>P-2 | 300 mm | 55.00 m | 0.80 %<br>P-3 | 300 mm | 55.00 m | '+(st.badpipe?'0.20 % (below minimum)':'0.80 %')+'</div><div class="ok" id="dlg-ok">Close</div></div>';}
  else if(st.dlg==='rules'){h='<div class="tb">Pipe Rule Set</div><div class="bd"><div class="row" id="dlg-rule">☑ Minimum Cover: 0.90 m</div><div class="row">☑ Minimum Slope: 0.50 %</div><div class="row">☑ Maximum Slope: 10.00 %</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='pn2'){h='<div class="tb">Create Pressure Network</div><div class="bd"><div class="row" id="dlg-pn">Network name: Water 1</div><div class="row">Parts list: Metric Pressure Pipes</div><div class="row">Surface name: Existing Ground</div><div class="row">Alignment name: &lt;none&gt;</div><div class="row">Depth of cover: 1.20 m</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='lay2'){h='<div class="tb">Pressure Network Layout Tools</div><div class="bd"><div class="row" id="dlg-lay">Pipe: Ductile Iron 200 mm PN16</div><div class="row">Fittings: Bend, Tee, Gate Valve (automatic)</div><div class="row">Appurtenance: Fire Hydrant</div></div>';}
  else if(st.dlg==='ptab'){h='<div class="tb">Water 1 - Parts</div><div class="bd"><div class="row" id="dlg-tab" style="font-size:11px;line-height:1.7">Pipe | Dia. | Length | Cover<br>PP-1 | 200 mm | 70.00 m | 1.20 m<br>PP-2 | 200 mm | 70.00 m | 1.20 m<br>PP-3 | 200 mm | 55.00 m | 1.20 m<br>PP-4 (branch) | 200 mm | 41.00 m | 1.20 m<br>Fittings: 1 bend 22.5°, 1 tee, 1 gate valve<br>Appurtenances: 1 fire hydrant</div><div class="ok" id="dlg-ok">Close</div></div>';}
  else if(st.dlg==='pvgen'){h='<div class="tb">Create Profile View - General</div><div class="bd"><div class="row" id="dlg-pvname">Profile view name: Network 1 Profile</div><div class="row">Select alignment: &lt;none&gt;</div><div class="row" id="dlg-pvparts">Network parts to display: Pipes and Structures</div><div class="row">Profile view style: Standard</div><div class="row">Profile view band set: &lt;none&gt;</div><div class="ok" id="dlg-ok">Create Profile View</div></div>';}
  else if(st.dlg==='pvband'){h='<div class="tb">Profile View Properties - Bands</div><div class="bd"><div>Band set:</div><div class="row">Standard</div><div>Band list:</div><div class="row" id="dlg-bandlist" style="font-size:11px;line-height:1.7">'+(st.prof>=4?'1. Station<br>2. Ground elevation<br>3. Pipe invert<br>4. Pipe slope<br>5. Cover':'&lt;empty&gt;')+'</div><div class="ok" id="dlg-ok">Add Bands...</div></div>';}
  else if(st.dlg==='bandadd'){h='<div class="tb">Add Bands</div><div class="bd"><div>Select band type:</div><div class="row" id="dlg-bandtype" style="font-size:11px;line-height:1.7">Station<br>Elevation<br>Pipe Invert<br>Pipe Slope<br>Cover</div><div class="ok" id="dlg-ok">Add</div></div>';}
  else if(st.dlg==='qtoman'){h='<div class="tb">QTO Manager</div><div class="bd"><div>Pay item list: Minya Water - Standard</div><div class="row" id="dlg-payitem" style="font-size:11px;line-height:1.7">1. Excavation for pipes - m3<br>2. Sand bedding - m3<br>3. Backfill - m3<br>4. Pipe DN300 - m<br>5. Manhole - No.</div><div class="row">Associate to: Network 1 parts</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='qtorun'){h='<div class="tb">Takeoff Report</div><div class="bd"><div class="row" id="dlg-qtoopt">Report: Pipe network takeoff</div><div class="row">Output: CSV / Excel (*.csv)</div><div class="row">File: QTO_Network1.csv</div><div class="ok" id="dlg-ok">Run Report</div></div>';}
  else if(st.dlg==='swap'){h='<div class="tb">Swap Part</div><div class="bd"><div>Part type: Structure</div><div class="row" id="dlg-swap">Concrete Manhole 1500 dia</div><div>Replace with:</div><div class="row">Concrete Manhole 1200 dia (current)</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='export'){h='<div class="tb">Table Export</div><div class="bd"><div class="row" id="dlg-exp">Table: Pipes - Network 1</div><div class="row">Output: Excel (.xlsx) / CSV</div><div class="row">File: Pipes_Network1.csv</div><div class="ok" id="dlg-ok">Export</div></div>';}
  else if(st.dlg==='csv'){h='<div class="tb">minya_water_pts.csv</div><div class="bd"><div class="row" id="dlg-csv" style="font-family:monospace;font-size:11px;line-height:1.55">P,N,E,Z,D<br>1,3082015.00,540220.00,103.50,MH1<br>2,3081960.00,540220.00,102.90,MH2<br>3,3081905.00,540220.00,102.30,MH3<br>4,3081850.00,540220.00,101.70,MH4<br>5,3082030.00,540245.00,103.62,GRD<br>6,3082000.00,540250.00,103.35,GRD<br>... 18 rows more ...<br>13,3081918.00,540238.00,13.50,GRD<br>24,3081845.00,540255.00,101.55,GRD</div><div class="ok" id="dlg-ok">Close</div></div>';}
  else if(st.dlg==='netpts'){h='<div class="tb">Create Pipe Network from Objects</div><div class="bd"><div class="row" id="dlg-np">Network name: Network 1</div><div class="row">Create from: Points - point group MH-EXISTING</div><div class="row">Parts list: Metric Pipes and Structures</div><div class="row">Structure: Concrete Manhole 1200 dia</div><div class="row">Rim elevation: from point elevation Z</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='stats'){h='<div class="tb">Surface Properties - Existing Ground</div><div class="bd"><div>Statistics tab</div><div class="row" id="dlg-stats" style="font-size:11px;line-height:1.7">2D surface area: 12,740.00 sq.m<br>3D surface area: 12,880.40 sq.m<br>Minimum elevation: 100.35 m<br>Maximum elevation: 103.62 m<br>Number of triangles: 41<br>Number of points: 24</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='volsurf'){h='<div class="tb">Create TIN Volume Surface</div><div class="bd"><div class="row" id="dlg-vol">Name: Volume 1</div><div class="row">Base surface: Existing Ground</div><div class="row">Comparison surface: Design Ground</div><div class="row">Surface style: Elevation Banding (2D)</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='parcels'){h='<div class="tb">Create Parcels - From Objects</div><div class="bd"><div class="row" id="dlg-parcel">Site: Site 1</div><div class="row">Parcel style: Single Family</div><div class="row">Area label style: Square Metres</div><div class="row">Minimum area: 100.00 sq.m</div><div class="row">Automatic mode: ON</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='psplit'){h='<div class="tb">Parcel Layout Tools - Site 1</div><div class="bd"><div class="row" id="dlg-psplit">Draw: Fixed line - by two points</div><div class="row">Split parcel: Parcel 12</div><div class="row">New area: 1,870.00 sq.m</div><div class="row">Remaining area: 280.00 sq.m</div><div class="ok" id="dlg-ok">Close</div></div>';}
  else if(st.dlg==='props'){h='<div class="tb">Surface Properties - Existing Ground</div><div class="bd"><div>Information tab</div><div>Surface style:</div><div class="row" id="dlg-style">'+(st.fine?'Contours 0.25m and 1m (Background)':st.cont?'Contours 0.5m and 2m (Background)':'Contours and Triangles')+'</div><div>Render material: ByLayer</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='cintv'){h='<div class="tb">Surface Style - Contours tab</div><div class="bd"><div>Contour Intervals</div><div class="row" id="dlg-minor">Minor interval: '+(st.fine?'0.25':'0.5')+'</div><div class="row" id="dlg-major">Major interval: '+(st.fine?'1.00':'2.00')+'</div><div class="row">Contour smoothing: ☑ Add vertices</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='band'){h='<div class="tb">Surface Style - Elevations analysis</div><div class="bd"><div class="row" id="dlg-ranges">Number of ranges: 5</div><div class="row">Scheme: Land (green to brown)</div><div class="row">Range by: Equal interval</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='bound'){h='<div class="tb">Add Boundaries</div><div class="bd"><div>Name:</div><div class="row">Canal Edge</div><div>Type:</div><div class="row" id="dlg-btype">Outer</div><div class="row">☐ Non-destructive breakline</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='break'){h='<div class="tb">Add Breaklines</div><div class="bd"><div>Description:</div><div class="row">Road Edge</div><div>Type:</div><div class="row" id="dlg-btype">Standard</div><div>Mid-ordinate distance: 0.10</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else if(st.dlg==='modpt'){h='<div class="tb">Modify Point (command line)</div><div class="bd"><div>Select point: 15</div><div>Current elevation: 100.91</div><div>Specify new elevation:</div><div class="row" id="dlg-newz">'+(st.newz?'101.50':'&nbsp;')+'</div><div class="ok" id="dlg-ok">Enter</div></div>';}
  else if(st.dlg==='stats'){h='<div class="tb">Surface Properties - Existing Ground</div><div class="bd"><div class="row" id="dlg-stats">Statistics: Number of points 24 | Number of triangles '+(st.boundary?'24':'30')+' | Min. elevation 100.00 | Max. elevation 104.17</div><div class="ok" id="dlg-ok">OK</div></div>';}
  else{h='<div class="tb">Create Surface</div><div class="bd"><div>Type:</div><div class="row" id="dlg-surf">TIN surface</div><div>Name:</div><div class="row">Existing Ground</div><div class="ok" id="dlg-ok2">OK</div></div>';}
  d.innerHTML=h;document.body.appendChild(d);}
}
function clearHl(){document.querySelectorAll('.hl').forEach(function(e){e.classList.remove('hl')})}
function load(li){LI=li;L=window.LESSONS[li];st=Object.assign({},L.init||{});i=-1;go(0)}
function go(n){
 if(n<0||n>=L.steps.length)return;
 i=n;var s=L.steps[n];
 for(var k in s.set){ if(s.set[k]===null)delete st[k]; else st[k]=s.set[k]; }
 if(s.set.dlg===null)delete st.dlg;
 draw();tree();overlays();clearHl();
 var map={app:'screen',ribbon:'ribbon',toolspace:'toolspace',tin:'canvas'};
 var el=$(s.focus)||$(map[s.focus]);
 if(s.focus==='dlg-ok'&&!el)el=$('dlg-ok2');
 if(el){el.classList.add('hl');var sc=$('screen').getBoundingClientRect(),r=el.getBoundingClientRect();
  $('cursor').style.left=(r.left-sc.left+Math.min(30,r.width/2))+'px';$('cursor').style.top=(r.top-sc.top+Math.min(20,r.height/2))+'px';}
 $('stepno').textContent='خطوة '+(n+1)+' من '+L.steps.length;
 $('task').textContent=L.task;$('narr').textContent=s.t;
 $('src').innerHTML='المصدر: <a href="'+L.source.url+'" target="_blank" rel="noopener">'+L.source.name+'</a>';
 stopAudio();
 if(window.VOICE){var f='audio/'+L.id+'-'+String(n+1).padStart(2,'0')+'.mp3';
  audio.src=f;audio.onended=function(){if(auto)timer=setTimeout(function(){go(i+1)},900)};
  audio.onerror=function(){if(auto)timer=setTimeout(function(){go(i+1)},Math.max(3500,s.t.length*70))};
  audio.play().catch(function(){});}
 else if(auto){timer=setTimeout(function(){go(i+1)},Math.max(4000,s.t.length*70));}
}
function stopAudio(){clearTimeout(timer);try{audio.pause()}catch(e){}}
$('next').onclick=function(){go(i+1)};window.LESSONS.forEach(function(l,k){var b=document.createElement('button');b.className='g';b.textContent='الدرس '+(k+1);b.onclick=function(){load(k)};$('lessons').appendChild(b)});
$('prev').onclick=function(){go(i-1)};
$('play').onclick=function(){auto=!auto;$('play').textContent=auto?'إيقاف':'تشغيل تلقائي';if(auto)go(Math.max(i,0)===i&&i>=0?i:0);else stopAudio();};
window.addEventListener('resize',function(){if(i>=0)go(i)});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(function(){});
var q=(location.hash.match(/step=(\d+)/)||[])[1],lq=(location.hash.match(/L=(\d+)/)||[])[1];
if(lq){LI=+lq-1;L=window.LESSONS[LI];st=Object.assign({},L.init||{})}
if(q){for(var j=0;j<=+q;j++)go(j)}else go(0);
})();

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
