// P3C toolhead: two grey side shells around an open channel that takes a PrintTool; FlexFeed and ToolLock mechanisms, fans, boards, cable chain.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { canMotor,bearing,blower,fan,pcb,loc,slots } from '../../engine/std.mjs';
import { box,rbox,PI,RU,RL,BA,BB,GZ,I } from './c.mjs';
asm('head','ראש ההדפסה');
ctx({asm:'head',step:7,src:['xaxis','manual']});
const RZX=(y)=>RY(0);
const rods=U(cyl('x',RU,GZ,6.65,-60,60,24),cyl('x',RL,GZ,6.65,-60,60,24)), belts=U(box(-40,40,BA-4.6,BA+4.6,GZ-3,GZ+3),box(-40,40,BB-4.6,BB+4.6,GZ-3,GZ+3));
const cut=U(rods,belts,cyl('z',9,427,8,-60,60,24),box(-11,-3,418,436,-60,60)), pock=U(cyl('z',-20,430,7.9,-12.6,0,24),cyl('z',21.4,428,7.3,-12.6,0,24));
P('carriage-front','חצי קדמי של גררת הראש','Toolhead carriage, front half',{d:[0,0,0],k:0,basis:'photo'},[[rbox(-28,28,386,468,GZ+.02,-3,3,.5,'z').subtract(U(cut,pock,box(19.6,30,383.6,404.4,-4.7,-2))),'black']]);
P('carriage-rear','חצי אחורי של גררת הראש','Toolhead carriage, rear half',{d:[0,0,-1],k:10,basis:'photo'},[[rbox(-28,28,386,468,-25,GZ-.02,3,.5,'z').subtract(cut).add(U(...[[-24,464],[24,464],[-24,390],[24,390]].map(([a,y])=>cyl('z',a,y,3.2,-29,-24.9,14)))),'black']]);
S('carriage-screw','בורג גררת הראש','Toolhead carriage screw','BT3*8',[[-24.4,443],[24.4,441],[-24.4,413],[24.4,411],[-24.4,389.5],[24.4,389.5]].map(([a,y])=>[[a,y,-3],[0,0,1]]),{parent:'carriage-front',basis:'est'});
P('belt-clamp','תפס רצועה','Belt clamp',{d:[1,0,0],k:6,basis:'photo'},[[box(-4,4,-4.4,4.4,-2.6,2.6).subtract(U(...[-2.6,0,2.6].map(x=>box(x-.6,x+.6,-5,5,.3,3)))),'dark']],[BA,BB].flatMap(y=>[T(-23,y,GZ),T(23,y,GZ)]));
S('belt-clamp-screw','בורג תפס הרצועה','Belt clamp screw','BT2*5',[BA,BB].flatMap(y=>[-1,1].map(s=>[[s*21,y,-25],[0,0,-1]])),{parent:'carriage-rear',basis:'est'});
// ---- extruder servo and gear train behind the channel
canMotor('ext-motor','מנוע סרוו 2521 של האקסטרודר','2521 extruder servo motor',{asm:'head',step:7,src:['manual'],d:[0,0,-1],k:14,basis:'doc'},mat(T(9,427,-26.4),RX(PI/2)),{r:12.4,len:19,shaft:26.8,sr:1.5,pinion:[24,27,4,14],m:'blackox'});
S('ext-motor-screw','בורג מנוע האקסטרודר','Extruder motor screw','M2*5',[[18,434],[0,420],[18,420]].map(([a,y])=>[[a,y,-3],[0,0,1]]),{parent:'carriage-front',basis:'est'});
P('gear-plate','לוחית ממסרת','Gear plate',{d:[0,0,1],k:8,basis:'est'},[[rbox(-13,14.3,414,447.6,.7,1.8,3,.1,'z').subtract(U(cyl('z',9,427,5,0,9,18),cyl('z',8.4,440,2.6,0,9,14),cyl('z',-8.4,440,2.6,0,9,14))),'steel']]);
P('drive-gear-big','גלגל שיניים של ההנעה','Drive reduction gear',{d:[0,0,1],k:7,basis:'est'},[[gear('z',8.4,440,9,34,-2.2,.4,1.52,.8),'orange']]);
P('drive-gear','גלגל הנעה מפלדה','Drive gear',{d:[0,0,1],k:12,basis:'doc'},[[U(gear('z',8.4,440,6.3,26,4.4,11.6,1.52,.7),tube('z',8.4,440,3.4,1.52,11.5,13,16)),'steel']]);
P('drive-shaft','ציר ההנעה','Drive shaft',{d:[0,0,1],k:11,basis:'est'},[[cyl('z',8.4,440,1.5,-2.4,15,12,.2),'steel']]);
P('driven-gear','גלגל נגדי עם חיישן תנועה','Driven gear with motion sensor',{d:[0,0,1],k:12,basis:'doc'},[[U(gear('z',-8.4,440,6.3,26,4.4,11.6,1.52,.7),tube('z',-8.4,440,3.4,1.52,11.5,13,16)),'steel'],[tube('z',-8.4,440,4.2,1.52,13.02,14.6,18),'magnet']]);
P('driven-shaft','ציר הגלגל הנגדי','Driven gear shaft',{d:[0,0,1],k:11,basis:'est'},[[cyl('z',-8.4,440,1.5,3.7,17.6,12,.2),'steel']]);
P('gear-bearing','מסב גלגל ההזנה','Feed gear bearing',{d:[0,0,1],k:13,basis:'est'},bearing(3.6,1.52,2).map(([g,m])=>[g.rotate([90,0,0]),m]),[T(8.4,440,15.3),T(-8.4,440,18)].map((m,i)=>i?T(-8.4,440,17.2):m));
P('flex-arm','זרוע לחיצה של FlexFeed','FlexFeed idler arm',{d:[-1,0,0],k:16,basis:'doc'},[[ext('z',CrossSection.hull([circ(-8.6,440,5.4,20),circ(-19,452,4.4,20)]).add(stad([-19,452],[-19.6,470],3.4,14)),14.7,16.6).subtract(U(cyl('z',-8.4,440,1.55,0,40,12),cyl('z',-19,452,1.6,0,40,12))),'zinc']]);
P('flex-arm-pin','ציר הזרוע','Idler arm pin',{d:[0,0,1],k:18,basis:'photo'},[[cyl('z',-19,452,1.55,4,16.65,12,.2),'steel']]);
P('flex-spring','קפיץ הזרוע','Idler arm spring',{d:[-1,0,0],k:18,basis:'est'},[[spring('x',466,14.2,2,.35,-25.4,-23.1,4),'zinc']]);
canMotor('flex-motor','מנוע 2012 של FlexFeed','FlexFeed 2012 motor',{asm:'head',step:7,src:['manual'],d:[-1,0,0],k:20,basis:'doc'},mat(T(-20,430,2),RX(PI/2)),{r:7.6,len:12,shaft:6,sr:1,pinion:[1.4,5,2.6,10],m:'zinc'});
P('flex-cam','גלגל אקסצנטרי של FlexFeed','FlexFeed cam gear',{d:[0,0,1],k:17,basis:'est'},[[U(gear('z',-21.4,442.4,6.6,26,3.6,6.4,1.05,.7),cyl('z',-21.4,445.4,3,6.3,10,16)).subtract(cyl('z',-19,452,1.7,0,30,12)),'orange']]);
// ---- ToolLock
canMotor('lock-motor','מנוע 2012 של ToolLock','ToolLock 2012 motor',{asm:'head',step:7,src:['manual'],d:[1,0,0],k:20,basis:'doc'},mat(T(21.4,428,2),RX(PI/2)),{r:7,len:12,shaft:8,sr:1,pinion:[1.4,6,2.6,10],m:'zinc'});
P('lock-gear','גלגל נעילה','ToolLock gear',{d:[1,0,0],k:22,basis:'est'},[[gear('z',21.4,416.6,7.4,28,3.7,6.8,1.3,.7),'cream']]);
P('lock-pin','ציר גלגל הנעילה','ToolLock gear pin',{d:[1,0,0],k:24,basis:'est'},[[cyl('z',21.4,416.6,1.25,3.6,9,10,.2),'steel']]);
P('lock-plate','לוחית קפיץ של ToolLock','ToolLock spring plate',{d:[0,0,1],k:21,src:['manual'],basis:'doc'},[[U(box(14.2,17.6,404,434,7.4,8),box(-17.6,-14.2,404,428,7.4,8),box(-17.6,17.6,404,408,-.45,.15),box(14.2,17.6,404,408,-.45,8),box(-17.6,-14.2,404,408,-.45,8)),'steel']]);
S('lock-plate-screw','בורג לוחית הנעילה','ToolLock plate screw','M2*4',[-1,1].map(s=>[[s*8,406,.15],[0,0,1]]),{parent:'lock-plate',basis:'est'});
const seat=(s)=>U(rbox(s*11.8,s*19,376,403,-2.9,15,1.6,.4,'z'),cone('y',s*15.4,16.4,1.4,2.9,378,386,16),cyl('y',s*15.4,16.4,2.9,386,402,16));
P('tool-seat','מושב הכלי עם מזלגות מתכת','Tool holder slot with metal forks',{d:[0,0,1],k:14,src:['manual'],basis:'doc'},[[U(seat(1),seat(-1),rbox(-19,19,376,403,-2.9,-.6,1.6,.3,'z')).subtract(U(rbox(-9,9,390,400,-9,9,2,0,'z'))),'black'],[U(...[-1,1].flatMap(s=>[cone('y',s*15.4,16.4,1.2,3,370,377.9,16),cyl('y',s*15.4,16.4,2.1,403.02,411,14)])),'steel']]);
S('tool-seat-screw','בורג מושב הכלי','Tool holder screw','BT2*8',[-1,1].flatMap(s=>[380,399].map(y=>[[s*15.4,y,15],[0,0,1]])).filter((q,i)=>i%2),{parent:'tool-seat',basis:'est'});
// ---- sensors and cutter
ctx({asm:'head',step:8,src:['manual']});
P('dock-align','חיישן יישור לתחנת העגינה','Dock alignment sensor',{d:[0,0,1],k:26,basis:'doc'},[[rbox(-10,-2,470.4,478,9,12,.6,.1,'z'),'pcb'],[rbox(-8.4,-3.6,472,476.4,12.02,14.4,.4,.1,'z'),'black']]);
P('tool-reader','קורא הזיהוי של הכלי','Tool reader coil board',{d:[0,0,1],k:15,basis:'doc'},[[rbox(-10,10,456,466,-2.8,-1.8,1,.1,'z'),'pcb'],[tube('z',0,461,4,2.6,-1.78,-1.4,20),'copper']]);
P('clump-sensor','חיישן גוש פילמנט','Nozzle clumping sensor',{d:[0,-1,0],k:18,basis:'doc'},[[rbox(-9,9,370.4,375.9,-8,-4,1,.2,'z'),'pcb'],[box(-4,4,371.4,374.6,-3.98,-2.6),'chip']]);
P('eddy-sensor','חיישן זרמי מערבולת','Eddy current sensor',{d:[0,-1,0],k:30,basis:'doc'},[[rbox(-9,9,345.4,347.2,-17,.8,2,.1),'pcb'],[U(tube('y',0,-8,7,5.6,345,345.38,24),tube('y',0,-8,4.6,3.4,345,345.38,20)),'copper']]);
P('cut-arm','זרוע דחיפה של החותך','Cutter push arm',{d:[-1,0,0],k:28,basis:'doc'},[[ext('z',CrossSection.hull([circ(-25,414,3,16),circ(-25,398,3,16)]).add(CrossSection.hull([circ(-25,414,3,16),circ(-34,408,2.4,16)])),8.4,13).subtract(cyl('z',-25,414,1.25,0,30,12)),'orange']]);
P('cut-arm-pin','ציר זרוע החותך','Cutter arm pin',{d:[0,0,1],k:30,basis:'est'},[[cyl('z',-25,414,1.2,4,14,10,.2),'steel']]);
P('cut-spring','קפיץ זרוע החותך','Cutter arm spring',{d:[-1,0,0],k:27,basis:'est'},[[spring('x',400,10.7,1.8,.35,-22,-19.3,3),'zinc']]);
// ---- cooling
fan('hotend-fan','מאוורר קירור לכלי','Hotend cooling fan',{asm:'head',step:8,src:['manual'],d:[1,0,0],k:34,basis:'doc'},mat(T(20.2,394,5.4),RZ(-PI/2)),{size:19.6,th:8,blades:7,spec:null});
blower('part-fan','מאוורר 5015 לקירור הדגם','5015 part cooling blower',{asm:'head',step:8,src:['manual'],d:[0,-1,0],k:34,basis:'doc'},mat(T(-3,352.4,-42),RY(-PI/2)),{R:24,th:14,w:22,out:4,blades:20});
const bs=(i)=>CrossSection.hull([circ(-19,-52,16-i,28),circ(19,-52,16-i,28),circ(-28,-2,6-i,18),circ(28,-2,6-i,18)]);
P('part-duct','בסיס ותעלת אוויר לנחיר','Fan base and nozzle duct',{d:[0,-1,0],k:40,basis:'photo'},[[ext('y',bs(0),349,369.6).subtract(U(ext('y',bs(2),351,372),box(-12,12,340,372,-1,20),ext('y',rect(-9,9,-13,3,2),340,372),grid('y',-14,8,7,-52,-32,6,1.7,340,360))).add(U(...[-1,1].map(s=>HU(box(s*12.2,s*20,351,362,-6,2),box(s*12.2,s*15,346,350,-2,2)).subtract(HU(box(s*12.8,s*19,352,361,-9,1),box(s*12,s*14,346,349,-1,1)))))),'black'],[rbox(-14,14,348.7,348.98,-62,-54,1,.1),'label']]);
S('part-duct-screw','בורג בסיס המאוורר','Fan base screw','BT2*8',[[-27,349,-3],[27,349,-3],[-30,349,-54],[30,349,-54]].map(p=>[p,[0,-1,0]]),{parent:'part-duct',basis:'est'});
// ---- boards at the back and in the channel
const TH=mat(T(0,436,-49),RX(-PI/2)), thH=[[-24,-24],[24,-24],[-24,24],[24,24]];
P('th-frame','תושבת הלוחות','Board bracket',{d:[0,0,-1],k:24,basis:'est'},[[U(...thH.flatMap(([x,z])=>[tube('z',x,436-z,3,1.2,-48.98,-29.02,12)]),box(-26,-22,414,458,-32,-29.02),box(22,26,414,458,-32,-29.02)).subtract(U(...[[-24,464],[24,464]].map(([x,y])=>cyl('z',x,y,1.4,-40,-20,10)))),'black']]);
P('th-board','לוח TH','TH board',{d:[0,0,-1],k:30,basis:'doc'},pcb(54,56,{chips:[[0,4,12,12,1.4],[-14,-6,7,7],[12,-10,6,8],[14,10,5,5]],conns:[[-8,-22,14,5,4],[10,-22,10,5,4],[-23,6,4,12,4],[23,6,4,14,4]],blacks:[[0,22,18,6,4]],holes:thH,fill:34}),[TH]);
S('th-screw','בורג לוח TH','TH board screw','BT2*5',loc(TH,thH.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'th-board',basis:'est'});
P('th-cover','מכסה אחורי של הראש','Toolhead rear cover',{d:[0,0,-1],k:42,basis:'photo'},[[soft('z',rect(-31,31,372,480,7,20),-60,-46.6,3,.1).subtract(U(soft('z',rect(-29,29,374,478,6,16),-58,-40,2.4,.1),slots('z',0,392,9,14,2.4,5,-70,-40,true),box(-10,12,470,500,-57.9,-40))),'anod']]);
S('th-cover-screw','בורג המכסה האחורי','Rear cover screw','BT2*8',[[-27,474],[27,474],[-27,377],[27,377]].map(([x,y])=>[[x,y,-60],[0,0,-1]]),{parent:'th-cover',basis:'est'});
P('if-board','לוח ממשק בתעלת הכלי','Interface board',{d:[0,0,1],k:24,basis:'doc'},[...pcb(18,9,{chips:[[-4,0,4,4]],conns:[[5,0,7,5,4]]})],[mat(T(3,474,4),RX(PI/2))]);
S('if-screw','בורג לוח הממשק','Interface board screw','BT2*5',[[-4.4,471.4,5.6],[10.4,471.4,5.6]].map(p=>[p,[0,0,1]]),{parent:'if-board',basis:'est'});
P('th-fpc','כבל שטוח בין הלוחות','Flex cable between boards',{d:[0,1,0],k:26,basis:'est'},[[U(box(13,19,469.4,469.8,-46,3.6),box(13,19,463,469.8,-46.4,-46),box(10,19,469.4,472,3.6,4)),'copper']]);
// ---- shells
const sec=(i)=>cs([[13+i*.55,18.6-i],[26,18.6-i],[31-i,10],[31-i,-46.2],[13+i*.55,-46.2]]);
const shell=(s)=>{ const f=(p)=>s>0?p:p.mirror([1,0]); let g=cham('y',f(sec(0)),370.2,481,1.4).subtract(ext('y',f(sec(1.8)),372,479.2)); g=g.subtract(U(rods,belts,box(s*12,s*13.9,360,490,-60,2),box(s*12,s*16,409,456,-6,18),box(s*12,s*20,366,412,-60,24).subtract(box(s*18.99,s*20,366,412,15.2,24)),s>0?cyl('x',394,5.4,9.2,24,40,32):U(rbox(-40,-24,402,418,6,15,1.4,0,'x'),slots('x',440,-22,5,18,2.6,6,-40,-26)),rbox(s*26,s*40,416,438,GZ-9,GZ+9,2,0,'x')));
  return g; };
P('shell-left','מעטפת שמאלית','Toolhead shell, left',{d:[-1,0,0],k:44,basis:'photo'},[[shell(-1),'anod']]); P('shell-right','מעטפת ימנית','Toolhead shell, right',{d:[1,0,0],k:44,basis:'photo'},[[shell(1),'anod']]);
S('shell-screw','בורג המעטפת','Toolhead shell screw','BT2*8',[-1,1].flatMap(s=>[[475,-2],[475,-40],[385,-38],[377,8]].map(([y,z])=>[[s*31,y,z],[s,0,0]])),{parent:'shell-right',basis:'photo',specBasis:'est',qtyBasis:'est'});
P('head-top','מכסה עליון עם מוביל הצינור','Top cover with tube guide',{d:[0,1,0],k:46,basis:'photo'},[[rbox(-31,31,481.02,484.6,-46,18.6,5,.8).subtract(U(HU(cyl('y',0,8,5.6,470,490,20),box(-5.6,5.6,470,490,10,30)),box(-10,12,470,490,-60,-24))),'anod']]);
S('head-top-screw','בורג המכסה העליון','Top cover screw','BT2*8',[[-26,-10],[26,-10],[-26,12],[26,12]].map(([x,z])=>[[x,484.6,z],[0,1,0]]),{parent:'head-top',basis:'est'});
// ---- cable chain and USB-C toolhead cable
ctx({asm:'head',step:8,src:['xaxis']});
const CY=500, Cv=new THREE.CatmullRomCurve3([[-96,-186],[-30,-188],[70,-186],[122,-162],[134,-118],[104,-78],[52,-58],[1,-44]].map(([x,z])=>new THREE.Vector3(x,CY,z)),false,'centripetal'), n=36, L=[];
for(let i=0;i<n;i++){ const p=Cv.getPointAt((i+.5)/n), t=Cv.getTangentAt((i+.5)/n); L.push(mat(T(p.x,p.y,p.z),RY(-Math.atan2(t.z,t.x)))); }
P('chain-link','חוליה בשרשרת הכבלים','Cable chain link',{d:[0,1,0],k:60,basis:'photo'},[[U(box(-5.2,5.2,-5.6,-4.2,-6.4,6.4),box(-4,2.4,4.2,5.6,-6.4,6.4),box(-6.2,4.6,-5.6,5.6,-6.4,-5),box(-6.2,4.6,-5.6,5.6,5,6.4)),'black']],L);
P('chain-end','קצה השרשרת במסגרת האחורית','Cable chain anchor',{d:[0,1,0],k:58,basis:'photo'},[[rbox(-122,-102,492,508,-195.6,-178,2,.4).subtract(box(-130,-90,494.6,505,-193,-180)),'black']]);
S('chain-end-screw','בורג עוגן השרשרת','Chain anchor screw','BT3*6',[[-118,508,-187],[-106,508,-187]].map(p=>[p,[0,1,0]]),{parent:'chain-end',basis:'est'});
P('th-cable','כבל USB-C לראש ההדפסה','USB-C toolhead cable',{d:[0,1,0],k:56,src:['xaxis'],basis:'doc'},[[path([[-150,CY,-184],[-122,CY,-185]].concat(Cv.getPoints(26).map(p=>[p.x,CY-1,p.z])).concat([[1,CY-10,-42],[1,480,-43.4]]),2.4,{n:7,seg:46}),'black'],[box(-5,7,472,480,-46,-41.4),'orange']]);
P('ferrite','טבעת פריט על הכבל','Ferrite ring',{d:[0,1,0],k:62,basis:'doc'},[[tube('x',500,-184,8,2.6,-150,-128,20),'black']]);
P('usbc-block','גוש הידוק לתקע USB-C','USB-C retaining block',{d:[0,1,0],k:52,basis:'doc'},[[rbox(-9,11,481.4,493,-46,-28,2,.4).subtract(U(cyl('y',1,-43.4,2.7,470,500,14),box(-20,20,470,500,-60,-43.4).intersect(box(-1.7,3.7,470,500,-60,-43)))),'black']]);
S('usbc-screw','בורג גוש ה-USB-C','USB-C block screw','BT2*8',[[[7,493,-33],[0,1,0]]],{parent:'usbc-block',basis:'doc',specBasis:'est'});
