import { word } from './letters.mjs';
// H2 body: panels, top frame with AP board, screen, door, glass cover, buffer.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,tube,U,H,gear,path,spring,grid,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { pcb,pcbScrews,slots,loc,cable,idler } from '../engine/std.mjs';
import { R,HX,ZF,ZB,BZ,at } from './h2util.mjs';
const PI=Math.PI;
export default function shell(o={}){
const nm=o.name||'H2D', LB0=word(nm.toUpperCase(),9.4,1.5), LB=LB0.translate([194-LB0.width,588.3]); LB.width=LB0.width;
// ---------- side panels
asm('shell','מעטפת ודלת');
ctx({asm:'shell',step:16,src:['side','idler']});
const oS=rect(-HX,HX,ZB+2,ZF-2,38,28), iS=rect(-HX+2.6,HX-2.6,ZB+4.6,ZF-4.6,35.4,28);
const pan=()=>{ let p=ext('y',oS.subtract(iS).intersect(CrossSection.union([rect(-260,-206,-270,270)])),34,612).subtract(ext('x',rect(-176,128,346,566,20),-260,-200));
  p=p.add(U(...[90,190,290].flatMap(y=>[box(-243.5,-240.5,y-1,y+1,-200,200)]),...[-120,0,120].map(z=>box(-243.5,-240.5,60,330,z-1,z+1)),ext('x',rect(-181,133,341,571,24).subtract(rect(-176,128,346,566,20)),-243.6,-240)));
  return p; };
P('panel-left','פאנל צד שמאלי','Left side panel',{d:[-1,0,0],k:2},[pan(),'body']); P('panel-right','פאנל צד ימני','Right side panel',{d:[1,0,0],k:2},[pan().mirror([1,0,0]),'body']);
const win=[ext('x',rect(-179,131,343.2,568.8,22),-1.5,1.5),'smoke'];
P('side-window','חלון צד','Side panel glass window',{d:[-1,0,0],k:6},[win],[T(-242,0,0)]); P('side-window-r','חלון צד ימני','Side panel glass window (right)',{d:[1,0,0],k:6},[win],[T(242,0,0)]);
for(const [k,he,s] of [['l','שמאלי',-1],['r','ימני',1]]){
  S('panel-top-screw-'+k,'בורג עליון של פאנל '+he,'Side panel upper screw','BT3*8',[-150,150].map(z=>[[s*230,592,z],[-s,0,0]]),{d:[-s,0,0],k:1,parent:null});
  S('panel-bar-screw-'+k,'בורג קורת הצד לפאנל '+he,'Side panel crossbeam screw','BT3*8',[[[s*237.5,300,40],[-s,0,0]]],{d:[-s,0,0],k:1,parent:null,head:'pan'});
  S('panel-pillar-screw-'+k,'בורג עמוד לפאנל '+he,'Side panel pillar screw','ST3*3',[180,420].map(y=>[[s*205.5,y,240],[-s,0,0]]),{d:[-s,0,0],k:1,parent:null,head:'pan'});
  P('door-seal-'+k,'פס סיליקון '+he,'Silicone strip',{d:[0,0,1],k:4,src:['hinge']},[rbox(s*200-3.4,s*200+3.4,46,482,241,246.5,1.4,.4),'rubber']); }
// ---------- front door
ctx({asm:'shell',step:17,src:['door','hinge']});
const dS=rect(-206,206,43,487,9);
P('door-glass','דלת זכוכית קדמית','Front glass door',{d:[0,0,1],k:10},[ext('z',dS.subtract(CrossSection.union([[-197,474],[-182,474],[-197,56],[-182,56]].map(([x,y])=>circ(x,y,2.6,14)))),248,251.6),'smoke']);
P('door-frame','מסגרת מודפסת של הדלת','Door printed border',{d:[0,0,1],k:12,basis:'photo'},[ext('z',dS.subtract(rect(-188,188,60,470,6)),251.62,252),'black']);
S('door-screw','בורג דלת','Front door screw','M3*3',[[-197,474],[-182,474],[-197,56],[-182,56]].map(([x,y])=>[[x,y,253],[0,0,1]]),{parent:'door-glass',head:'pan',note:'ראש ברוחב 10 מ״מ'});
P('hinge-leaf','כנף ציר הדלת','Door hinge',{d:[0,0,1],k:6},[U(rbox(-206,-174,-7,7,244.6,247.9,1.4,.3,'z'),cyl('y',-206.4,246.4,2.6,-9,9,14)).subtract(cyl('y',-206.4,246.4,1.25,-20,20,10)),'zinc'],[T(0,474,0),T(0,56,0)]);
P('hinge-pin','פין ציר','Hinge pin',{d:[0,1,0],k:8,basis:'est'},[cyl('y',-206.4,246.4,1.2,-10,10,10),'steel'],[T(0,474,0),T(0,56,0)]);
P('hinge-base','בסיס ציר הדלת','Hinge base',{d:[0,0,1],k:5,basis:'photo'},[rbox(-226,-209.4,-8,8,240,244.5,1.4,.3,'z').add(box(-211,-206.6,-8,-3,242,247)).subtract(cyl('y',-206.4,246.4,1.3,-20,20,10)),'steel'],[T(0,474,0),T(0,56,0)]);
S('hinge-screw','בורג ציר','Hinge screw','M3*6',[474,56].flatMap(y=>[-222,-215].map((x,i)=>[[x,y+(i?4:-4),244.5],[0,0,1]])),{parent:'hinge-base',head:'pan',specBasis:'est'});
P('door-magnet','מגנט דלת','Door magnet',{d:[0,0,1],k:8,src:['hinge']},[rbox(184,194,-9,9,244,247.8,1,.3,'z'),'magnet'],[T(0,455,0),T(0,75,0)]);
P('door-handle','ידית הדלת','Front door handle',{d:[0,0,1],k:16},[H(box(192,202,232,308,252,253),rbox(194,200,238,302,255,257,1,.4,'z')),'black']);
// ---------- top frame
asm('top','מסגרת עליונה ומסך');
ctx({asm:'top',step:12,src:['idler','ap']});
const tO=rect(-242.4,242.4,ZB+5,ZF-5,34,28), tI=rect(-197,197,-206,186,14,20);
let tf=ext('y',tO.subtract(tI),611,616).add(ext('y',tI.offset(2,'Round',2,20).subtract(tI),548,611.2)).add(ext('y',tO.subtract(rect(-239.8,239.8,ZB+7.6,ZF-7.6,31.4,28)),584,611.2)).add(ext('y',tO.offset(-3,'Round',2,20).subtract(tI),544,547.5));
tf=tf.subtract(U(rbox(-160,160,600,630,196,232,2,0),box(-198,198,530,620,ZF-8,ZF+3),box(-250,-196,552,606,-196,60),box(-186,-160,554,608,-260,-203),box(-130,-32,548,612,-214.6,-200),slots('z',0,575,1,60,8,1,-260,-200)));
tf=tf.add(U(...[-1,1].flatMap(s=>[-1,1].map(t=>tube('y',s*216,t*222,12,8.6,547,611.1,20))),...[...Array(9)].map((_,i)=>box(-160+i*40-.8,-160+i*40+.8,547,611.1,-246,-208)),...[...Array(7)].map((_,i)=>box(199,239.9,547,611.1,-180+i*60-.8,-180+i*60+.8))));
P('top-frame','מסגרת עליונה','Enclosure top frame',{d:[0,0,0],k:0},[tf,'black']);
S('top-frame-screw','בורג המסגרת העליונה','Enclosure top frame screw','M3*10',[[-1,1],[1,1],[-1,-1],[1,-1]].flatMap(([s,t])=>[[[s*216,544,t*222+7],[0,-1,0]],[[s*216+s*8,544,t*222-4],[0,-1,0]]]),{d:[0,-1,0],k:2,parent:'top-frame',note:'שני ברגים בכל עמוד'});
P('top-foam','ספוג איטום עליון','Upper frame foam',{d:[0,1,0],k:3,src:['hall']},[ext('y',tO.offset(-4,'Round',2,24).subtract(CrossSection.union([tI.offset(3,'Round',2,16),rect(-162,162,188,260)])),616.05,617.6),'foam']);
P('top-magnet','מגנט המכסה','Cover magnet',{d:[0,1,0],k:2,basis:'est'},[rbox(-5,5,610.8,615.9,-10,10,1,.2),'magnet'],at([[-220,0,-120],[220,0,-120],[-220,0,120],[220,0,120]]));
P('hall-glass','חיישן הול למכסה','Glass cover Hall sensor',{d:[0,-1,0],k:4,src:['hall']},pcb(16,8,{chips:[[0,0,3,2]],conns:[[-5,0,4,5,4]]}),[T(150,604,-214),T(-150,604,-214)]);
S('hall-glass-screw','בורג חיישן המכסה','Glass Hall sensor screw','BT2*5',[[156,605.6,-214],[-144,605.6,-214]].map(p=>[p,[0,1,0]]),{parent:'hall-glass',head:'pan',m:'zinc'});
// automatic top vent
ctx({asm:'top',step:12,src:['vent','servo']});
P('top-vent','פתח אוורור אוטומטי','Automatic top vent',{d:[0,1,.2],k:8},[rbox(-159,159,612.2,616.6,197,231,2,.6).add(U(...[-150,-50,50,150].map(x=>box(x-3,x+3,604,612.4,226,229))))
  ,'black']);
P('vent-rod','מוט נדנוד לפתח','Vent swing rod',{d:[0,1,.2],k:6},[path([[118,590,206],[118,600,210],[118,609,214]],1.4,{n:8}),'zinc']);
P('vent-motor','מנוע פתח האוורור','Top vent motor',{d:[0,-1,.2],k:5,basis:'doc',src:['mc']},[[rbox(100,132,574,588,198,216,1.6,.5),'black'],[cyl('y',118,206,3,588.02,592,14),'white']]);
// AP board on the left beam
ctx({asm:'top',step:13,src:['ap']});
const AP=mat(T(-236,578,-60),RZ(-PI/2)); // lies on the left wall, components towards the chamber
const aph=[[-19,-55],[19,-55],[-19,55],[19,55]];
P('ap-board','לוח AP','AP board',{d:[1,0,0],k:6},pcb(48,120,{chips:[[-6,-10,14,14],[8,18,10,12],[-12,24,8,10]],conns:[[0,-48,20,5,6],[12,48,12,5,6],[-14,48,10,5,6],[16,-20,5,16,6],[-19,4,5,12,6]],holes:aph,fill:26}),[AP]);
P('ap-heatsink','גוף קירור של לוח AP','AP board heat sink',{d:[1,0,0],k:9,basis:'photo',src:['idler']},[U(box(-14,14,3.4,6,8,40),...[...Array(8)].map((_,i)=>box(-14+i*3.7,-12.4+i*3.7,6,15,8,40))),'black'],[AP]);
S('ap-board-screw','בורג לוח AP','AP board screw','BT3*5',loc(AP,aph.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'ap-board',head:'pan'});
P('ap-cover','מכסה לוח AP','AP board cover',{d:[1,0,0],k:14},[rbox(-200.8,-198.6,552,606,-150,34,4,.3,'x').add(U(box(-214,-200,602.5,605,-150,34),box(-212,-200,553,555,-150,34),...[-120,-60,0].map(z=>box(-201,-199,560,598,z-1,z+1)))),'black']);
S('ap-cover-screw','בורג מכסה לוח AP','AP board cover screw','BT2.6*8',[[[-198.6,579,26],[1,0,0]]],{parent:'ap-cover'});
P('wifi-antenna','אנטנת Wi-Fi','Wi-Fi antenna',{d:[1,0,0],k:5,src:['ap']},[[box(-238.6,-237.4,562,596,40,86),'pcb'],[path([[-236,580,42],[-232,584,20],[-230,590,-2]],.8,{n:6}),'black']]);
P('usb-board','לוח USB','USB port board',{d:[0,-1,0],k:5,src:['usb']},[[box(-228,-204,600,601.6,206,228),'pcb'],[rbox(-224,-209,601.7,610,214,228,.8,.3).subtract(box(-222,-211,603,612,216,226)),'zinc']]);
S('usb-board-screw','בורג לוח USB','USB port board screw','BT2*5',[[[-225,600,209],[0,-1,0]],[[-207,600,209],[0,-1,0]]],{parent:'usb-board',head:'pan',m:'zinc'});
P('start-button','כפתור הפעלה/השהיה','Start/Pause button',{d:[0,1,0],k:6,src:['btn']},[[cham('y',circ(214,218,10,36),613,618.4,0,1),'dark'],[box(203,226,598,599.6,208,229),'pcb'],[tube('y',214,218,7,5.6,599.7,612.9,20),'white']]);
S('start-button-screw','בורג כפתור ההפעלה','Start/Pause button screw','BT2*5',[[[205.5,598,218],[0,-1,0]],[[222.5,598,218],[0,-1,0]]],{parent:'start-button',head:'pan',m:'zinc'});
// LEDs
ctx({asm:'top',step:13,src:['led']});
P('chamber-led','תאורת תא','Top chamber LED',{d:[0,-1,0],k:4},[[box(-3.6,3.6,549.4,550.4,-150,110),'pcb'],[U(...[...Array(14)].map((_,i)=>box(-1.6,1.6,548.2,549.38,-141+i*18,-138+i*18))),'yellow']],[T(-203.4,-7.2,0),T(203.4,-7.2,0)]);
P('chamber-led-cover','מכסה התאורה','Top chamber LED cover',{d:[0,-1,0],k:7},[ext('z',CrossSection.hull([rect(-4.4,4.4,536.6,540.7)]).subtract(rect(-3.2,3.2,538,546)),-154,114),'clear'],[T(-203.4,0,0),T(203.4,0,0)]);
P('live-camera','מצלמת תא','Live view camera',{d:[1,-.4,0],k:16,src:['cam']},[[rbox(-201,-184,494,512,176,196,3,.8),'black'],[cyl('z',-192,503,4.2,172,176.2,20),'glass']]);
S('live-camera-screw','בורג מצלמת התא','Live view camera screw','M3*6',[[[-196,512,190],[0,1,0]],[[-188,512,190],[0,1,0]]],{parent:'live-camera'});
// front cover, screen
ctx({asm:'top',step:14,src:['cover','screen']});
let fc=ext('z',rect(-206,206,491,611,5),248,252).add(ext('z',rect(-206,206,491,611,5).subtract(rect(-203,203,494,608,3)),240,248.1)).subtract(U(ext('z',rect(-196,-74,506,582,3),246,251)));
const ST=(t,x,y,h,z)=>{ const F={H:[[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],'2':[[0,1,1,1],[1,1,1,.5],[1,.5,0,.5],[0,.5,0,0],[0,0,1,0]],D:[[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]],S:[[1,1,0,1],[0,1,0,.5],[0,.5,1,.5],[1,.5,1,0],[1,0,0,0]],C:[[1,1,0,1],[0,1,0,0],[0,0,1,0]],'3':[[0,1,1,1],[1,1,1,0],[1,0,0,0],[0,.5,1,.5]],P:[[0,0,0,1],[0,1,1,1],[1,1,1,.5],[1,.5,0,.5]],R:[[0,0,0,1],[0,1,1,1],[1,1,1,.5],[1,.5,0,.5],[.4,.5,1,0]],O:[[0,0,0,1],[0,1,1,1],[1,1,1,0],[1,0,0,0]],' ':[]}; const L=[]; let cx=x; for(const c of t){ for(const [a,b,d,e] of F[c]||[]) L.push(stad([cx+a*h*.85,y+b*h],[cx+d*h*.85,y+e*h],h*.085,8)); cx+=c===' '?h*.6:h*1.2; } return ext('z',CrossSection.union(L),z,z+.25); };
P('front-cover','מכסה קדמי','Front cover',{d:[0,0,1],k:10},[[fc,'black'],[U(ext('z',LB,252.01,252.2),box(194-LB.width-26,194-LB.width-8,594.4,597.4,252.01,252.2),box(194-LB.width-26,194-LB.width-13,588.6,591.6,252.01,252.2)),'label']]);
S('front-cover-screw','בורג המכסה הקדמי','Front cover screw','BT2*12',[[[0,611,244],[0,1,0]]],{parent:'front-cover',head:'pan'});
P('screen-glass','מסך מגע 5 אינץ׳','5-inch touchscreen',{d:[0,0,1],k:16,src:['screen','intro']},[[rbox(-200,-70,508,586,254.4,256.6,4,.5,'z'),'glass'],[box(-192,-78,514,580,256.61,256.75),'chip']]);
P('screen-back','גוף אחורי של המסך','Screen back housing',{d:[0,0,1],k:13,src:['screen']},[rbox(-200,-70,508,586,252.3,254.35,4,.3,'z'),'black']);
P('screen-hinge','ציר המסך','Screen hinge',{d:[0,0,1],k:12,src:['screen']},[rbox(-160,-110,574,581,248.6,252.2,1.2,.3,'z').add(cyl('x',581,250.4,1.6,-164,-106,12)),'zinc']);
S('screen-screw','בורג ציר המסך','Screen screw','M2.5*4',[[-152,577.5,252.2],[-118,577.5,252.2]].map(p=>[p,[0,0,1]]),{parent:'screen-hinge',head:'flat'});
P('screen-cable','כבל המסך','Screen FPC and connector',{d:[0,0,-1],k:8,src:['screen']},[[path([[-140,560,245],[-150,570,238],[-190,574,232],[-226,572,180],[-229,572,60],[-230,574,6]],1.6,{n:6}),'black'],[rbox(-224,-206,565,579,225,236,2,.4),'chip']]);
// glass cover plate
ctx({asm:'top',step:18,src:['ap','intro']});
const gS=rect(-214,214,-226,190,16,24);
P('glass-cover','מכסה זכוכית עליון','Top glass cover plate',{d:[0,1,0],k:20},[ext('y',gS,619.4,623.4),'smoke']);
P('glass-cover-frame','מסגרת מכסה הזכוכית','Glass cover frame',{d:[0,1,0],k:24,basis:'photo'},[U(ext('y',gS.subtract(rect(-186,186,-198,166,10,20)),623.42,624),ext('y',gS.offset(2,'Round',2,24).subtract(gS.offset(-.05,'Round',2,24)),618.2,624)),'black']);
P('glass-cover-pad','רפידת מכסה','Glass cover pad',{d:[0,1,0],k:18,basis:'est'},[cyl('y',0,0,5,617.65,619.35,18),'rubber'],at([[-200,0,-206],[200,0,-206],[-200,0,170],[200,0,170]]));
// ---------- filament path: buffer, coupler, chain
asm('feed','הזנת פילמנט וכבלים');
ctx({asm:'feed',step:14,src:['buf','intro']});
const one=o.oneChannel, ch=one?[578]:[594,566], bx0=-128,bx1=-36;
const bfS=rect(bx0,bx1,one?562:550,one?594:610,4);
let bf=ext('z',bfS,-208,-186.4).subtract(ext('z',bfS.offset(-2,'Round',2,16),-209,-188.4)); for(const y of ch) bf=bf.subtract(ext('z',rect(-112,-50,y-8,y+8,6),-200,-180)).add(ext('z',rect(-114,-48,y-10,y+10,7).subtract(rect(-112,-50,y-8,y+8,6)),-206,-186.4)).subtract(cyl('x',y,-196,2.3,-140,-20,12));
P('buffer-body','גוף חוצץ הפילמנט','Filament buffer housing',{d:[0,0,0],k:0},[bf,'dark']);
S('buffer-screw','בורג החוצץ','Filament buffer screw','BT3*8',[[bx0+5,bfS.bounds().min[1]+5],[bx1-5,bfS.bounds().min[1]+5],[bx0+5,bfS.bounds().max[1]-5],[bx1-5,bfS.bounds().max[1]-5]].map(([x,y])=>[[x,y,-186.4],[0,0,1]]),{parent:'buffer-body',d:[0,0,1],k:20});
P('buffer-slider','מחליק החוצץ','Buffer slider',{d:[0,0,1],k:6},[rbox(-104,-74,-6.4,6.4,-202,-189,2,.6,'x').subtract(cyl('x',0,-196,2.1,-110,-60,12)).subtract(U(...[0,1,2,3].map(i=>box(-100+i*6,-98+i*6,-3.4,3.4,-190,-188)))),'orange'],ch.map(y=>T(0,y,0)));
P('buffer-spring','קפיץ חוצץ','Buffer spring',{d:[0,0,1],k:5},[spring('x',0,-196,4.6,.45,-73.6,-56,5),'zinc'],ch.flatMap(y=>[T(0,y,0)]));
P('buffer-spring-b','קפיץ זיהוי הסתבכות','Tangle spring',{d:[0,0,1],k:5},[spring('x',0,-196,4.6,.45,-111,-104.4,3),'zinc'],ch.map(y=>T(0,y,0)));
P('buffer-magnet','מגנט המחליק','Slider magnet',{d:[0,0,-1],k:7},[rbox(-92,-86,-5,5,-205.4,-202.2,.6,.2),'magnet'],ch.map(y=>T(0,y,0)));
P('buffer-board','לוח החוצץ','Buffer connection board',{d:[0,0,-1],k:10},pcb(one?46:60,one?26:46,{chips:[[-12,6,5,5],[12,-6,5,5]],conns:[[16,8,12,8,8]],caps:[[-14,-7,5,8]],fill:10}).map(([g,m])=>[g.rotate([-90,0,0]).translate([-82,one?578:580,-208.4]),m]));
P('ptfe-coupler','מחבר פנאומטי','Pneumatic connector',{d:[1,0,0],k:8,src:['coup','chain']},[[tube('x',0,0,4.2,2.1,0,6,18),'black'],[tube('x',0,0,3.1,2.1,6.02,9,18),'orange']],ch.map(y=>T(bx1,y,-196)));
P('feed-coupler','מחבר צינורות אחורי','PTFE tube coupler',{d:[0,0,-1],k:14,src:['coup']},[[rbox(-184,-162,one?568:556,604,-251,-238,3,.6,'z').subtract(U(...ch.map(y=>cyl('z',-173,y,4.3,-260,-230,16)))),'black']]);
P('feed-coupler-ring','טבעת שחרור','Coupler release ring',{d:[0,0,-1],k:16,src:['coup']},[tube('z',0,0,4.1,2.1,-255,-245,18),'orange'],ch.map(y=>T(-173,y,0)));
S('feed-coupler-screw','בורג מחבר הצינורות','PTFE coupler screw','BT3*5',[[[-173,one?590:580,-251],[0,0,-1]]],{parent:'feed-coupler',head:'pan'});
P('tube-in','צינור PTFE כניסה','PTFE tube (rear to buffer)',{d:[0,1,0],k:12},[path([[-173,0,-238],[-172,0,-226],[-158,0,-204],[-140,0,-196],[-129,0,-196]],2,{n:10}),'ptfe'],ch.map(y=>T(0,y,0)));
// cable chain from the buffer to the toolhead
const hx=o.chainTo||[0,574,-30]; const CH=[[-22,580,-197],[16,580,-193],[72,580,-172],[104,579,-130],[108,579,-86],[88,578,-52],[52,578,-36],[hx[0]+14,578,hx[2]-2]];
const crv=new THREE.CatmullRomCurve3(CH.map(p=>new THREE.Vector3(...p)),false,'centripetal'), nL=30, Ms=[...Array(nL)].map((_,i)=>{ const u=(i+.5)/nL,p=crv.getPointAt(u),t=crv.getTangentAt(u); return mat(new THREE.Matrix4().makeTranslation(p.x,p.y,p.z),new THREE.Matrix4().makeRotationY(-Math.atan2(t.z,t.x))); });
const pitch=crv.getLength()/nL;
P('cable-chain','חוליה בשרשרת הכבלים','Cable chain link',{d:[0,1,0],k:20,src:['chain']},[U(box(-pitch/2+.2,pitch/2-.2,-5,5,-7,-5.6),box(-pitch/2+.2,pitch/2-.2,-5,5,5.6,7),box(-pitch/2+2,pitch/2-3,-5,-3.8,-6,6),box(-pitch/2+2,pitch/2-3,3.8,5,-6,6)),'black'],Ms);
P('chain-clip','תפס צינורות לשרשרת','Chain tube organizer',{d:[0,1,0],k:24,src:['chain']},[U(rbox(-3,3,5.1,7,-9,9,1,.2),tube('x',10,-4,3.2,2.1,-3,3,14),tube('x',10,4,3.2,2.1,-3,3,14)),'black'],[Ms[10],Ms[20]]);
P('chain-bracket','תושבת השרשרת','Cable chain bracket',{d:[0,0,-1],k:18,src:['chain']},[rbox(-35.8,-20,572.6,587.4,-206,-187,2,.5).subtract(box(-33,-18,575,585,-204,-189.4)),'black']);
const cp=(dy,dz,r,m)=>[path([...Array(12)].map((_,i)=>{const p=crv.getPointAt(i/11);return [p.x,p.y+dy,p.z+dz];}),r,{n:8}),m];
P('usb-c-cable','כבל USB-C לראש','USB-C cable',{d:[0,1,0],k:22,src:['chain','ap']},cp(-1.6,2,1.7,'black')); P('mc-th-cable','כבל MC-TH','MC-TH cable',{d:[0,1,0],k:22,src:['chain','mc']},cp(1.6,-2,1.7,'braid'));
o.tubes?.({ch,bx1});
// spool holder on the back
ctx({asm:'feed',step:18,src:['rear']});
P('spool-bracket','תושבת מחזיק גליל','External spool bracket base',{d:[0,0,-1],k:24},[rbox(-208,-190,342,388,-259,-254.6,3,.6,'z').add(box(-205,-193,348,382,-262,-258)).subtract(box(-202,-196,352,384,-264,-256)),'black']);
S('spool-bracket-screw','בורג תושבת הגליל','Spool bracket screw','ST3*12',[[-199,374,-262],[-199,356,-262]].map(p=>[p,[0,0,-1]]).map(([p],i)=>[[-199,i?344.6:385.6,-259],[0,0,-1]]),{parent:'spool-bracket',note:'באחד המדריכים M3x12'});
}
