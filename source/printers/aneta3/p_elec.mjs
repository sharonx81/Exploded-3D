import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,cone,tube,U,path,grid,CrossSection,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S,asm,ctx,parts } from '../../engine/reg.mjs';
import { pcb,pcbScrews,psu,loc } from '../../engine/std.mjs';
import { W,D,H,t,DK,XC,XH,ZC,PI,nut,wrap,toY } from './c.mjs';
import { XF,ZF,GX } from './p_head.mjs';
const iW=W-t, iD=D-t, DB=DK-t;
// ---------------- electronics under the deck
asm('elec','אלקטרוניקה וספק כוח');
ctx({asm:'elec',step:11,src:['pev','imho']});
const BM=mat(T(95,DB-14,66),RX(PI)), bh=[[-46,-41],[46,-41],[-46,41],[46,41]]; // board hangs from the deck; local z = -world z
P('main-board','לוח האם Anet V1.0','Anet V1.0 mainboard',{d:[0,-1,0],k:6,basis:'doc'},pcb(100,90,{m:'red',holes:bh,chips:[[14,-6,12,12,1.4],[27,10,8,10,1.6],[-28,4,6,8,1.5],[30,-14,7,4,1.4],[-2,20,10,6,1.6]],
  conns:[[-46,-18,6,20,7],[-46,12,6,28,7],[-26,-41,16,6,7],[2,-41,14,6,7],[20,34,20,8,8],[-4,34,20,8,8]],blacks:[[4,-22,6,8,3]],caps:[[-30,-22,3.2,8],[-38,-30,3.2,8],[-18,24,4,9],[-30,24,4,9]],fill:34}),[BM]);
const DR=[[36,-26],[36,-8],[16,-26],[-6,-6],[-20,-18]];
P('driver','שבב הנעת מנוע','Stepper driver chip',{d:[0,-1,0],k:8,parent:'main-board',basis:'est'},[box(-3.5,3.5,0,1,-3.5,3.5),'chip'],DR.map(([x,z])=>mat(BM,T(x,1.62,z))));
P('driver-sink','צלעות קירור לבנות','White driver heat sink',{d:[0,-1,0],k:10,parent:'main-board',basis:'photo'},[U(box(-4.5,4.5,0,1.6,-4.5,4.5),...[-3.8,-1.3,1.3,3.8].map(x=>box(x-.5,x+.5,1.5,5.4,-4.5,4.5))),'white'],DR.map(([x,z])=>mat(BM,T(x,2.65,z))));
P('usb-port','שקע USB','USB socket',{d:[1,0,0],k:9,parent:'main-board',src:['man','pev'],basis:'doc'},[box(-8,8,0,11,-6,6).subtract(box(-4,9,1.4,9.6,-4.2,4.2)).add(box(-4.1,6.5,4,7,-2.6,2.6)),'zinc'],[mat(BM,T(44,1.65,23))]);
P('sd-slot','חריץ כרטיס זיכרון','SD card slot',{d:[1,0,0],k:9,parent:'main-board',src:['man','pev'],basis:'doc'},[box(-7.5,7.5,0,2,-7.5,7.5).subtract(box(-6,9,.5,1.5,-6,6)),'zinc'],[mat(BM,T(43,1.65,4))]);
P('power-terminal','מהדק מתח','Power terminal',{d:[0,-1,0],k:9,parent:'main-board',basis:'photo'},[[box(-11,11,0,10,-5,5).subtract(U(...[-7.5,-2.5,2.5,7.5].map(x=>cyl('y',x,0,1.8,5,12,12)))),'green'],[U(...[-7.5,-2.5,2.5,7.5].map(x=>cyl('y',x,0,1.75,5,8.6,12))),'zinc']],[mat(BM,T(-40.5,1.65,31),RY(PI/2))]);
P('board-spacer','מרווח לוח האם','Board spacer',{d:[0,-1,0],k:3,basis:'est'},[tube('y',0,0,3,1.55,0,13.9,14),'white'],bh.map(([x,z])=>mat(BM,T(x,-13.95,z))));
pcbScrews('board-screw','בורג לוח האם','Mainboard screw','M3*20',{parent:'main-board',head:'pan',m:'zinc',basis:'photo',specBasis:'est'},BM,bh);
psu('psu','ספק כוח','Power supply',{d:[0,-1,0],k:12,basis:'doc'},mat(T(-91,DB-.05,17),RX(PI)),{w:102,d:170,h:40});
{ const c=parts.find(p=>p.id==='psu-cover'), h=[]; for(let i=0;i<15;i++) for(let j=0;j<26;j++) h.push(circ(-45+i*6.2+(j%2)*3.1,-80+j*5.45,2.25,6)); c.bodies=[[ext('y',rect(-51,51,-85,71).subtract(CrossSection.union(h)),40.02,41.2),'zinc']]; } // the real cover is a dense honeycomb
P('psu-switch','בורר מתח 110/220','Voltage selector',{d:[-1,0,0],k:14,parent:'psu',basis:'doc'},[[box(-142.4,-141.6,37,47,-29,-10).subtract(box(-150,-130,39.5,44.5,-25,-14)),'black'],[box(-143.4,-141.4,40,44,-24,-19),'red']]);
P('psu-label','מדבקת מתח','Voltage label',{d:[-1,0,0],k:16,parent:'psu',basis:'photo'},[ext('x',rect(-34,-5,48,57,1),-142.25,-142.02),'yellow']);
S('psu-terminal-screw','בורג מהדק','Terminal screw','M3*6',[...Array(7)].map((_,i)=>[[-91-40.8+(i+.5)*81.6/7,DB-.05-15,-59.5],[0,-1,0]]),{parent:'psu-terminal',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
S('psu-screw','בורג ספק הכוח','Power supply screw','M4*10',[[-60,-40],[-120,-40],[-60,75],[-120,75]].map(([x,z])=>[[x,DK,z],[0,1,0]]),{parent:'psu',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
// inlet with switch, fuse and plug on the right wall
ctx({asm:'elec',step:11,src:['man','pev']});
const IY=37, IZ=-123;
P('inlet','שקע חשמל עם מתג','Mains inlet with switch',{d:[1,0,0],k:10},[U(ext('x',cs([[-25,-13],[-9,-23],[9,-23],[25,-13],[25,13],[9,23],[-9,23],[-25,13]].map(([z,y])=>[z+IZ,y+IY])).offset(-1.5,'Round',2,16).offset(1.5,'Round',2,16),W+.02,W+3),box(W-26,W+.1,IY-13.5,IY+13.5,IZ-23.5,IZ+23.5)).subtract(U(rbox(W-14,W+9,IY-10.5,IY+10.5,IZ-21,IZ+3.5,3,0,'x'),box(W-9,W+9,IY-11,IY+11,IZ+6.5,IZ+20.5),box(W-24.5,W-15,IY-12,IY+12,IZ-22,IZ+22))),'black']);
P('inlet-pin','פין השקע','Inlet pin',{d:[1,0,0],k:13,parent:'inlet',basis:'photo'},[box(W-15.5,W-2,-2,2,-.8,.8),'zinc'],[T(0,IY-3.5,IZ-15.5),T(0,IY-3.5,IZ-2),T(0,IY+3.5,IZ-8.7)]);
P('rocker','מתג הפעלה','Power switch rocker',{d:[1,0,0],k:14,parent:'inlet'},[ext('z',cs([[W-7,IY-10],[W+1,IY-10.4],[W+2.6,IY-2],[W+3.6,IY],[W+6,IY+10.2],[W-7,IY+10]]),IZ+7.2,IZ+19.8),'red']);
P('fuse','נתיך','Fuse',{d:[-1,0,0],k:12,parent:'inlet',basis:'est'},[[cyl('z',W-19,IY-7,2.5,IZ-7,IZ+7,14),'clear']]);
P('fuse-cap','כיפות הנתיך','Fuse caps',{d:[-1,0,0],k:13,parent:'fuse',basis:'est'},[U(cyl('z',W-19,IY-7,2.7,IZ-10,IZ-7.02,14),cyl('z',W-19,IY-7,2.7,IZ+7.02,IZ+10,14)),'zinc']);
S('inlet-screw','בורג השקע','Inlet screw','M3*12',[[[W+3,IY+18.5,IZ],[1,0,0]],[[W+3,IY-18.5,IZ],[1,0,0]]],{parent:'inlet',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
P('inlet-nut','אום השקע','Inlet nut',{d:[-1,0,0],k:9,parent:'inlet',basis:'est'},[nut(),'zinc'],[18.5,-18.5].map(y=>toY([W-t-1.3,IY+y,IZ],[1,0,0])));
P('inlet-tab','לשונית חיבור','Inlet tab',{d:[-1,0,0],k:8,parent:'inlet',basis:'photo'},[box(W-34,W-25.9,-3,3,-.4,.4),'gold'],[[-6,-16],[-6,-2],[6,-9],[-6,13],[6,13]].map(([y,z])=>T(0,IY+y,IZ+z)));

// ---------------- screen
asm('screen','מסך ובקרה');
ctx({asm:'screen',step:12,src:['man','pev']});
const pz=D-t-10;                                       // front face of the screen board
const SB=mat(T(-20.5,42,pz-1.6),RX(PI/2)), sh=[[-58.5,-27.5],[-58.5,27.5],[58.5,27.5],[58.5,-27.5]]; // local z = -world y
P('screen-board','לוח המסך','Screen board',{d:[0,0,-1],k:4,basis:'photo'},pcb(125,62,{holes:sh,chips:[[48,-6,6,4,1.2]],fill:8}),[SB]);
P('lcd','תצוגת LCD 12864','12864 LCD module',{d:[0,0,1],k:8},[[box(-75.9,8.5,9.5,68.5,pz+.05,pz+7.5).subtract(box(-71.5,2.5,13.5,62.5,pz+5.5,pz+9)),'black']]);
P('lcd-glass','זכוכית התצוגה','LCD glass',{d:[0,0,1],k:12,parent:'lcd'},[box(-71.4,2.4,13.6,62.4,pz+5.55,pz+7),'blue']);
{ const px=[], z0=pz+7.02,z1=pz+7.16, R=(x0,x1,y0,y1)=>px.push(box(x0,x1,y0,y1,z0,z1)); R(-67,-1.5,30,30.6); R(-67,-1.5,42.5,43.1); // a few lines of a status page, own drawing
  for(const [x,w] of [[-66,10],[-50,10],[-34,10],[-16,10]]){ R(x,x+w,57.4,58.2); R(x,x+w,49,49.8); R(x,x+.8,49,58.2); R(x+w-.8,x+w,49,58.2); R(x+1.5,x+w-1.5,45.2,46.8); }
  R(-66,-52,35.5,37.4); R(-48,-40,35.5,37.4); R(-34,-14,35.5,37.4); R(-66,-34,22.5,24.6); R(-30,-10,22.5,24.6); R(-66,-24,17.4,19);
  P('lcd-image','תמונת מסך','Screen picture',{d:[0,0,1],k:14,parent:'lcd-glass',basis:'photo',note:'ציור חופשי של מסך מצב'},[U(px),'label']); }
P('encoder','מקודד סיבובי','Rotary encoder',{d:[0,0,1],k:8,basis:'photo'},[[rbox(15,27,29.5,42.5,pz+.05,pz+7,.8,.3,'z'),'zinc'],[cyl('z',21,36,3.4,pz+7.01,pz+13,18).add(cyl('z',21,36,3,pz+13,D+8,16)),'alu']]);
P('knob','כפתור סיבובי','Control knob',{d:[0,0,1],k:16},[cham('z',circ(21,36,11,56),D+1.2,D+15,0,1).subtract(U(cyl('z',21,36,3.05,D-5,D+8.2,16),cyl('z',21,36,8.6,D-1,D+3.5,36))),'alu']);
S('knob-screw','בורג הכפתור','Knob set screw','M3*5',[[[21,47,D+6],[0,1,0]]],{parent:'knob',head:'grub',basis:'est'});
P('buzzer','זמזם','Buzzer',{d:[0,0,1],k:8,basis:'photo'},[[cyl('z',25,60.5,4.4,pz+.05,pz+11,24,.4).subtract(cyl('z',25,60.5,1.1,pz+7,pz+12,12)),'black']]);
P('reset','כפתור איפוס','Reset button',{d:[0,0,1],k:8,basis:'photo'},[[box(20.8,27.2,10.4,16.6,pz+.05,pz+3.6),'zinc'],[cyl('z',24,13.5,2.4,pz+3.61,D+1.6,16,.4),'black']]);
P('screen-spacer','מרווח המסך','Screen spacer',{d:[0,0,1],k:6,basis:'photo'},[tube('y',0,0,2.9,1.55,0,9.9,14),'white'],sh.map(([x,z])=>mat(SB,T(x,1.65,z))));
S('screen-screw','בורג המסך','Screen screw','M3*20',sh.map(([x,z])=>[[-20.5+x,42-z,D],[0,0,1]]),{parent:'screen-spacer',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
P('screen-nut','אום המסך','Screen nut',{d:[0,0,-1],k:3,basis:'est'},[nut(),'zinc'],sh.map(([x,z])=>mat(SB,T(x,-1.25,z))));
P('ribbon-socket','שקע כבל שטוח','Ribbon socket',{d:[0,0,-1],k:5,parent:'screen-board',basis:'photo'},[box(-10,10,0,8.5,-4.4,4.4).subtract(box(-8.6,8.6,1.5,9,-3,3)),'black'],[mat(SB,T(-14,-.05,8),RX(PI)),mat(SB,T(14,-.05,8),RX(PI))]);

// ---------------- cables
asm('cable','כבלים וצינור');
ctx({asm:'cable',step:15,src:['pev','man'],basis:'photo'});
const CX=XH+9;
const tie=(m,R=5.6)=>[tube('y',0,0,R,R-.8,-1.4,1.4,16).add(box(R-.5,R+2.9,-1.9,1.9,-2,2)).transform([...m.elements]),'white'];
P('loom-head','צמת הכבלים לראש','Head cable loom',{d:[0,0,0],k:0},wrap([[138,64,-131],[145,110,-131],[145,240,-124],[144,330,-108],[134,361.5,-96],[112,362,-92],[98,372,-90],[80,406,-78],[48,432,-55],[14,424,-35],[0,392,-27],[CX,360,ZC-31],[CX,344,ZC-34]],4.1).concat([tie(mat(T(145,180,-128),RY(2))),tie(mat(T(144.6,270,-120),RY(2),RX(.15))),tie(mat(T(48,432,-55),RZ(1.45)))]));
P('loom-under','צמת הכבלים התחתונה','Lower cable loom',{d:[0,-1,0],k:4},wrap([[52,32,58],[40,31,30],[42,30,0],[66,29,-40],[92,30,-80],[112,34,-98],[128,48,-131],[135,61,-131]],4.4).concat([tie(mat(T(46,30,-7),RX(PI/2),RY(1)),5.9),tie(mat(T(103,31.6,-91),RZ(-1.2)),5.9)]));
P('loom-xmotor','כבל מנוע X','X motor cable loom',{d:[1,0,0],k:6},wrap([[119,262,ZC+18],[122,250,ZC+8],[132,240,-20],[141,232,-60],[143,222,-100],[145,205,-122]],3));
P('loom-bed','כבל המשטח','Bed cable loom',{d:[1,0,0],k:5},wrap([[BXx(),153,-78],[26,151,-88],[60,150,-97],[96,140,-104],[126,120,-116],[142,96,-126]],3.2));
function BXx(){return XC+4;}
P('ptfe-tube','צינור PTFE','PTFE guide tube',{d:[-1,0,0],k:12,basis:'doc',src:['pev','imho']},[path([[105,291,-176],[105,330,-179],[103,380,-172],[90,424,-140],[60,448,-95],[25,446,-50],[2,418,-14],[XF+3,375,ZF-6],[XF,346,ZF],[XF,333,ZF]],2,{n:10,seg:60}).subtract(path([[105,289,-176],[105,330,-179]],1,{n:6})),'ptfe']);
// flat ribbon lying in a gentle curve: offset of a smoothed centre line, with a red edge wire
{ const strip=(p,w0,w1)=>{ const C=new THREE.CatmullRomCurve3(p.map(([x,z])=>new THREE.Vector3(x,0,z)),false,'centripetal'), a=[],b=[]; for(let i=0;i<=26;i++){ const q=C.getPointAt(i/26),k=C.getTangentAt(i/26); a.push([q.x-k.z*w0,q.z+k.x*w0]); b.unshift([q.x-k.z*w1,q.z+k.x*w1]); } return cs([...a,...b]); };
  const rib=(p,y)=>[[ext('y',strip(p,-5.2,6.4),y,y+1),'body'],[ext('y',strip(p,-6.4,-5.22),y,y+1),'red']];
  P('ribbon','כבל שטוח של המסך','Screen ribbon cable',{d:[0,-1,0],k:3},rib([[-32,139],[-30,122],[-8,104],[18,88],[40,97],[66,98],[80,99]],23));
  P('ribbon-2','כבל שטוח שני של המסך','Second screen ribbon cable',{d:[0,-1,0],k:4},rib([[-6,139],[-4,126],[14,112],[34,106],[58,110],[78,99]],20)); }
P('loom-under-2','צמת הכבלים לאורך ספק הכוח','Cable loom along the power supply',{d:[0,-1,0],k:5},wrap([[70,31,30],[50,26,24],[24,25,2],[-8,25,-36],[-14,25,-80],[14,24,-104],[56,25,-108],[92,30,-104]],3.6));
const red=[[[-70,24,-72],[-66,20,-92],[-20,20,-98],[50,22,-60],[60,20,16],[54.4,20.5,32.6]],[[-60,24,-72],[-52,18,-96],[-10,17,-102],[60,20,-66],[66,17,22],[54.4,20.5,37.6]]];
P('dc-red','חוט מתח אדום','Red DC wire',{d:[0,-1,0],k:6},[path(red[0],1.4,{n:7}),'red']);
P('dc-black','חוט מתח שחור','Black DC wire',{d:[0,-1,0],k:7},[path(red[1],1.4,{n:7}),'black']);
P('ac-wire','חוט מתח הרשת','Mains wire',{d:[0,-1,0],k:8},[[path([[-120,24,-72],[-112,16,-110],[-20,14,-150],[70,16,-150],[118,22,-131]],1.4,{n:7}),'red'],[path([[-110,24,-72],[-102,13,-106],[-10,11,-145],[74,13,-145],[118,22,-115]],1.4,{n:7}),'black']]);

P('crimp','סופית כחולה','Blue crimp terminal',{d:[0,-1,0],k:9},[U(cyl('y',0,0,2.4,0,8,12),box(-2.2,2.2,7.9,12,-.5,.5)),'blue'],[T(54.4,21,32.6),T(54.4,21,37.6)]);
P('board-plug','מחבר על לוח האם','Mainboard plug',{d:[0,-1,0],k:10,basis:'photo'},[[rbox(-6,6,0,7,-2.6,2.6,.6,.3),'cream'],[U(...[-3.75,-1.25,1.25,3.75].map(x=>cyl('y',x,0,.7,-5,.1,6))),'black']],[[69,107],[97,107],[115,31],[91,31]].map(([x,z])=>T(x,34,z)));
P('motor-plug','מחבר מנוע','Motor plug',{d:[0,-1,0],k:11},[[rbox(-7.5,7.5,-6,0,-2.8,2.8,.6,.3),'white'],[cyl('y',-4.5,0,.65,-13,-5.9,6),'red'],[cyl('y',-1.5,0,.65,-13,-5.9,6),'blue'],[cyl('y',1.5,0,.65,-13,-5.9,6),'green'],[cyl('y',4.5,0,.65,-13,-5.9,6),'black']],[T(118,263,ZC+20)]);

// ---------------- filament holder on the rear wall
asm('spool','מחזיק החוט');
ctx({asm:'spool',step:16,src:['pev','imho']});
const RX0=-20, RY0=211;
P('spool-rod','מוט הברגה','Threaded spool rod',{d:[0,0,0],k:0},[U(cyl('z',RX0,RY0,3.7,-236,-155,14),...[...Array(26)].map((_,i)=>cone('z',RX0,RY0,3.7,4.05,-235+i*3.1,-233.6+i*3.1,14))),'steel']);
P('spool-nut','אום המוט','Rod nut',{d:[0,0,-1],k:4},[ext('y',CrossSection.circle(7.4,6).subtract(circ(0,0,4.05,18)),-3,3),'zinc'],[mat(T(RX0,RY0,-D-3.1),RX(PI/2)),mat(T(RX0,RY0,-iD+3.1),RX(PI/2)),mat(T(RX0,RY0,-229),RX(PI/2))]);
P('spool-cross','צלב מודפס','Printed cross',{d:[0,0,-1],k:12},[ext('z',uniC([stad([-30,-30],[30,30],6,16),stad([-30,30],[30,-30],6,16)]).subtract(circ(0,0,4.1,20)),-226,-219),'white'],[T(RX0,RY0,0)]);
function uniC(a){return CrossSection.union(a);}
{ const L=[]; for(let i=0;i<7;i++){ const R=44+((i*7)%5)*1.7, cy=RY0+4.4-R, z=-206+i*4.2, a=[]; for(let j=0;j<=36;j++){ const q=j/36*2*PI; a.push([RX0+R*Math.sin(q),cy+R*Math.cos(q)*1.0,z+1.6*Math.sin(q*2+i)]); } L.push(path(a,.9,{n:6,curve:false})); }
  P('filament-coil','סליל חוט לדוגמה','Sample filament coil',{d:[0,0,-1],k:8,basis:'doc',note:'סליל קטן של חוט הגיע בקופסה'},[U(L),'white']); }
P('filament-run','חוט הדפסה','Filament',{d:[0,1,0],k:16,basis:'photo'},[path([[24,168,-190],[60,215,-186],[96,262,-178],[105,291,-176],[105,300,-176.5]],.88,{n:6}),'white']);
P('tube-holder','תפס הצינור','Tube holder',{d:[0,0,-1],k:6},[rbox(85,125,293,301,-181,-D-.02,1.5,.5).subtract(U(cyl('y',105,-176,2.05,280,310,14))),'white']);
S('tube-holder-screw','בורג תפס הצינור','Tube holder screw','M3*12',[[[95,297,-iD],[0,0,1]],[[115,297,-iD],[0,0,1]]],{parent:'tube-holder',head:'pan',m:'zinc',basis:'est'});
