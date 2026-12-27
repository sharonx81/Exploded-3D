// Toolhead of the X1/P1 family: carriage, housings, boards, extruder, hotend, front housing with the part fan
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,sph,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,canMotor,bearing,fan,blower,pcb,loc,cable,slots } from '../../engine/std.mjs';
import { ZG,RT,RB } from './xy.mjs';
const PI=Math.PI, bx=(x0,x1,y0,y1,z0,z1)=>box(x0,x1,y0,y1,ZG+z0,ZG+z1), rb=(x0,x1,y0,y1,z0,z1,...r)=>rbox(x0,x1,y0,y1,ZG+z0,ZG+z1,...r);
export const NZ=ZG+39, NY=296;
export function head(o={}){
  const st=o.store||{}; const lidar=!!o.lidar, shell=o.headMat||'body';
  asm('head','ראש ההדפסה'); ctx({asm:'head',step:9,src:['gloss','xy']});
  let car=rb(-29,29,334,403,-9,14,4,1,'z').subtract(U(cyl('x',RT,ZG,5.8,-40,40,24),cyl('x',RB,ZG,5.8,-40,40,24),bx(-32,32,353.2,386.2,4,11.4),bx(-32,32,353.2,386.2,-2,1.5),rb(-20,20,358,380,-12,-5,2,0,'z'),bx(-12,12,382,386,-12,20)));
  P('carriage','עגלת הראש','Toolhead carriage',{d:[0,0,0],k:0,basis:'photo',src:['xy']},[car,'black']);
  P('rod-bushing','תותב החלקה למוט הפחמן','Carbon rod bushing',{d:[1,0,0],k:2,basis:'photo'},[[tube('x',0,0,5.75,5.05,0,16,22),'dark']],[RT,RB].flatMap(y=>[T(-28,y,ZG),T(12,y,ZG)]));
  P('belt-clamp','תפס רצועות','Belt clamp',{d:[0,0,1],k:3,basis:'photo'},[[rb(-7,7,353.8,386.2,4.2,11.2,1.5,.3,'z').subtract(U(bx(-8,8,377.7,385.1,6.8,9.4),bx(-8,8,354.4,361.8,6.8,9.4))),'dark']],[T(-20,0,0),T(20,0,0)]);
  // extruder connection board and TH board
  ctx({asm:'head',step:11,src:['thb']});
  P('conn-board','לוח חיבור האקסטרודר','Extruder connection board',{d:[.4,0,1],k:5,store:st.conn},pcb(26,30,{conns:[[-6,-9,9,6,5],[-6,0,9,6,5],[-6,9,9,6,5]],chips:[[7,-6,6,6,1.2],[7,6,5,5,1.2]],holes:[[9,-12],[9,12]],fill:8}),[mat(T(14,386,ZG+14.4),RX(PI/2),RY(0))]);
  S('conn-board-screw','בורג לוח החיבור','Connection board screw','BT2*5',loc(mat(T(14,386,ZG+14.4),RX(PI/2)),[[[9,1.6,-12],[0,1,0]],[[9,1.6,12],[0,1,0]]]),{parent:'conn-board',specBasis:'est'});
  const MT=mat(T(0,368,ZG-9.6),RX(-PI/2));
  P('th-board','לוח ראש ההדפסה','TH board',{d:[0,0,-1],k:4,store:st.th},pcb(50,60,{blacks:[[-14,-24,16,6,6]],conns:[[14,-24,10,6,5],[18,22,8,6,5]],chips:[[0,2,10,10,1.4],[-14,10,7,7,1.4],[14,4,5,5,1.2]],caps:[[-16,-8,3.2,6]],holes:[[-21,-16],[21,-12],[0,26]],fill:26}),[MT]);
  S('th-board-screw','בורג לוח הראש','TH board screw','BT2*5',loc(MT,[[-21,-16],[21,-12],[0,26]].map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'th-board',specBasis:'est'});
  P('th-fpc','כבל שטוח בין הלוחות','TH board FPC cable',{d:[0,1,0],k:6},[path([[14,396,ZG-12],[15,403,ZG-10],[15.4,405.4,ZG+2],[15,403,ZG+14],[14,396,ZG+16.6]],1.1,{n:6}).add(path([[18,396,ZG-12],[19,403,ZG-10],[19.4,405.4,ZG+2],[19,403,ZG+14],[18,396,ZG+16.6]],1.1,{n:6})),'gold']);
  // ================= extruder
  asm('ext','אקסטרודר והוטאנד'); ctx({asm:'ext',step:10,src:['extr','gloss'],store:st.ext});
  const gy=356, gz=ZG+36;
  const eb=rb(-22,18,336,383,18,50,3,.8,'z');
  P('ext-rear','גוף האקסטרודר','Extruder body',{d:[0,0,-1],k:4},[eb.intersect(bx(-40,40,300,400,0,33)).subtract(U(rb(-19.6,15.6,338.4,380.6,21,60,2,0,'z'),cyl('y',-4,NZ,2.2,320,400,14),cyl('z',5,gy,4.1,ZG+10,ZG+60,16))),'black']);
  P('ext-front','מכסה האקסטרודר','Extruder cover',{d:[0,0,1],k:14,basis:'photo'},[eb.intersect(bx(-40,40,300,400,33.05,60)).subtract(U(rb(-19.6,15.6,338.4,380.6,20,47.6,2,0,'z'),cyl('y',-4,NZ,2.2,320,400,14),rb(-18,-8,362,376,46,52,2,0,'z'))),'black']);
  P('ext-gear-drive','גלגל הנעה משונן',(o.hardGear?'Hardened steel':'Steel')+' drive gear',{d:[0,0,1],k:8,src:['gloss'],store:st.gear},[[U(gear('z',5,gy,5.6,17,gz-3,gz+4,2.5),tube('z',5,gy,4.7,2.5,gz+3.9,gz+9,18)),'steel']]);
  P('ext-gear-idle','גלגל לחיצה משונן',(o.hardGear?'Hardened steel':'Steel')+' idler gear',{d:[0,0,1],k:9,src:['gloss'],store:st.gear},[[gear('z',-13,gy,5.6,17,gz-3,gz+4,1.6),'steel']]);
  P('ext-gear-big','גלגל שיניים מפחית','Reduction gear',{d:[0,0,1],k:7,basis:'est'},[[gear('z',5,gy,11.8,44,ZG+22.5,ZG+27.6,2.5,1),'white']]);
  P('ext-shaft','ציר ההנעה','Drive shaft',{d:[0,0,1],k:10,basis:'est'},[cyl('z',5,gy,2.45,ZG+18.4,ZG+47,16,.3),'steel']);
  P('ext-idler-shaft','ציר גלגל הלחיצה','Idler shaft',{d:[0,0,1],k:11,basis:'est'},[cyl('z',-13,gy,1.55,ZG+24,ZG+46,12,.3),'steel']);
  P('ext-bearing','מסב האקסטרודר','Extruder bearing',{d:[0,0,1],k:12,basis:'est'},bearing(4,2.5,2.4),[mat(T(5,gy,ZG+18.6),RX(PI/2)),mat(T(5,gy,ZG+44.8),RX(PI/2))]);
  P('ext-lever','זרוע לחיצה','Idler lever',{d:[-1,0,0],k:9,basis:'est'},[[rb(-19.2,-15.8,343,378,24,46,1.2,.3,'x').subtract(cyl('z',-13,gy,6.2,ZG+20,ZG+60,18)),'dark']]);
  P('ext-lever-spring','קפיץ הלחיצה','Idler spring',{d:[0,1,0],k:10,basis:'est'},[[spring('x',373,gz,2.6,.5,-15.6,-6.8,5),'zinc']]);
  S('ext-case-screw','בורג מארז האקסטרודר','Extruder case screw','M2*12',[[-19,341],[-19,379.4],[15.4,379.4],[15.4,341]].map(([x,y])=>[[x,y,ZG+50],[0,0,1]]),{parent:'ext-front',basis:'photo',specBasis:'est',qtyBasis:'est'});
  S('ext-mount-screw','בורג חיבור האקסטרודר','Extruder mounting screw','M3*35',[[-25,392],[24,384],[-24,342]].map(([x,y])=>[[x,y,ZG+20],[0,0,1]]).map(([p,q])=>[p,q]),{parent:'ext-front',specBasis:'est',note:'שלושה ברגים לפי המדריך, בלי מידה'});
  P('ext-ear','אוזן חיבור','Extruder mounting ear',{d:[0,0,1],k:5,basis:'photo'},[[rb(-4,4,-4,4,14.2,20,2,.3,'z').subtract(cyl('z',0,0,1.7,0,60,12)),'black']],[T(-25,392,0),T(24,350,0),T(-24,342,0)]);
  P('filament-sensor','חיישן פילמנט','Extruder filament sensor (hall)',{d:[0,1,0],k:16,src:['extr'],store:st.sensor},[[rb(-14,6,383.1,389,30,47,2,.4).subtract(cyl('y',-4,NZ,2.2,370,400,14)),'dark'],[bx(-13,-6,389.05,390.4,32,38),'pcb']]);
  P('ptfe-coupler','מחבר פנאומטי','Pneumatic connector',{d:[0,1,0],k:18,src:['housing']},[[tube('y',-4,NZ,4.6,2.2,389.05,396,20),'dark'],[tube('y',-4,NZ,5.4,2.2,396.05,398.4,24),'blue']]);
  P('ext-tube','צינור מעבר פנימי','Inner guide tube',{d:[0,-1,0],k:6,basis:'est'},[[tube('y',-4,NZ,2.1,1,362.5,383,12).add(tube('y',-4,NZ,2.1,1,332,349.5,12)),'ptfe']]);
  // extruder motor sits behind the plate on the right, shaft forward
  canMotor('ext-motor','מנוע האקסטרודר','Extruder motor',{asm:'ext',step:10,src:['gloss'],d:[1,0,0],k:3,store:st.emotor},mat(T(18.6+.9,gy-8.2,ZG+33.8),RZ(PI/2)),{r:0.01+10,len:12,shaft:0,sr:1.5});
  P('ext-pinion','גלגל מנוע','Motor pinion',{d:[0,0,1],k:6,basis:'est'},[gear('z',5,gy-15.2,3.4,12,ZG+22.6,ZG+27.5,1,.8),'steel']);
  // cutter
  ctx({asm:'ext',step:12,src:['housing','gloss']});
  P('cutter-lever','ידית חותך הפילמנט','Filament cutter lever',{d:[-1,0,0],k:20,store:st.lever},[[U(H(rb(-37,-33.6,322,330,22,34,2,.4,'x'),rb(-37,-33.6,352,360,28,40,2,.4,'x')),rb(-37,-26,354,359,30,38,1.2,.3,'y'),rb(-37,-31.5,318,324,20,34,2,.4,'x')),'white']]);
  P('cutter-blade','להב החותך','Filament cutting blade',{d:[-1,0,0],k:22,store:st.blade},[[bx(-26,-7,350.4,351.2,34,43).add(cyl('x',351,ZG+37,1.6,-30,-26,10)),'steel']]);
  P('cutter-spring','קפיץ החותך','Cutter lever spring',{d:[-1,0,0],k:21,basis:'photo'},[[spring('x',345,ZG+33,2.6,.45,-33.4,-23,5),'zinc']]);
  S('cutter-screw','בורג ידית החותך','Cutter lever screw','M3*10',[[[-37,326,ZG+28],[-1,0,0]]],{parent:'cutter-lever',specBasis:'est'});
  // ================= hotend
  ctx({asm:'ext',step:10,src:['hot','gloss'],store:st.hotend});
  const fins=U([...Array(8)].map((_,i)=>bx(-14,8,314.4+i*2.3,315.6+i*2.3,30,48)));
  P('heatsink','גוף קירור של ההוטאנד','Hotend heatsink',{d:[0,-1,0],k:20},[[U(fins,bx(-14,8,332.6,335.6,28,49),cyl('y',-4,NZ,4.4,312,333,18)).subtract(U(cyl('y',-4,NZ,2.15,300,350,14))),'alu']]);
  S('hotend-screw','בורג ההוטאנד','Hotend assembly screw','M3*8',[[[-12,332.6,ZG+44],[0,-1,0]],[[6,332.6,ZG+44],[0,-1,0]]],{parent:'heatsink',specBasis:'est',d:[0,-1,0]});
  P('heatbreak','צינור מעבר חום','Heat break tube',{d:[0,-1,0],k:22,src:['intro']},[[tube('y',-4,NZ,2.1,1,309,331.8,14),'steel']]);
  P('heat-block','גוש חימום ונחיר','Heat block with nozzle',{d:[0,-1,0],k:24,src:['intro']},[[U(rb(-10,2,301.4,310,33,45,1.2,.4),cone('y',-4,NZ,.9,3.6,NY,300,18),cyl('y',-4,NZ,3.8,299.9,301.5,18)).subtract(U(cyl('y',-4,NZ,1,290,308.9,10),cyl('y',-4,NZ,2.15,308.9,312,12))),o.nozzle||'steel']]);
  P('heater','גוף חימום קרמי','Ceramic heater',{d:[0,0,1],k:26},[[bx(-9,1,302.4,309,45.1,47),'ceramic']]);
  P('thermistor','חיישן טמפרטורה','Thermistor',{d:[1,0,0],k:27,basis:'photo'},[[cyl('x',305.4,ZG+39,1.3,2.05,5,12),'copper']]);
  P('heater-clip','תפס קפיצי של המחמם','Heater clip',{d:[0,0,1],k:28,basis:'photo'},[[bx(-10.6,2.6,303.4,308,47.05,47.8),'zinc']]);
  P('sock','גרב סיליקון','Hotend silicone sock',{d:[0,-1,0],k:30,store:st.sock},[[rb(-13.4,7.4,298.4,308.6,30.4,50.4,2.4,1).subtract(U(rb(-11,5,300.4,312,32,48.6,1.4,0),cyl('y',-4,NZ,4,290,302,18))),'black']]);
  P('hotend-wires','חוטי המחמם והחיישן','Heater and thermistor wires',{d:[1,0,0],k:25},[[path([[5,305,ZG+39],[13,310,ZG+42],[19,326,ZG+50],[23,350,ZG+44],[21,372,ZG+24]],.9,{n:6}).add(path([[1.5,306,ZG+46],[11,312,ZG+48],[21,330,ZG+46],[25,352,ZG+40],[23.4,372,ZG+24]],.9,{n:6})),'ptfe']]);
  fan('hotend-fan','מאוורר ההוטאנד','Hotend fan',{asm:'ext',step:10,src:['hot'],d:[0,0,1],k:32},mat(T(-3,323,ZG+49.6),RX(PI/2)),{size:25,th:8,spec:'BT2*8',store:st.hfan});
  // ================= housings
  ctx({asm:'head',step:12,src:['housing','xy']});
  const cap=(z0,z1,r0,r1)=>soft('z',rect(-33.6,33.6,337,409.4,7,28),ZG+z0,ZG+z1,r0,r1);
  P('rear-housing','כיסוי אחורי של הראש','Toolhead rear housing',{d:[0,0,-1],k:12,store:st.rearh},[[cap(-33,-3,5,0).subtract(U(cap(-30.8,0,3.4,0).intersect(bx(-31.6,31.6,339,407.4,-40,10)),cyl('x',RT,ZG,9,-40,40,20),cyl('x',RB,ZG,9,-40,40,20),bx(-40,40,354,384,-22,10),cyl('y',10,ZG-16,5.4,400,420,20),slots('z',0,350,4,22,1.8,4.4,ZG-40,ZG-28))),shell]]);
  P('middle-housing','כיסוי אמצעי של הראש','Toolhead middle housing',{d:[0,0,1],k:16,store:st.midh},[[ext('z',rect(-33.6,33.6,337,409.4,7,28).subtract(rect(-31.6,31.6,339,407.4,5.4,28)),ZG+14.2,ZG+52).subtract(U(cyl('y',-4,NZ,6,400,420,20),bx(-40,-30,330,362,14,60),bx(-20,20,330,341,20,60))),shell]]);
  const sc=[]; for(const s of [-1,1]) for(const y of [345,401]) sc.push([[s*33.6,y,ZG-8],[s,0,0]],[[s*33.6,y,ZG+20],[s,0,0]]);
  S('housing-screw','בורג בית הראש','Toolhead housing screw','BT2*5',sc,{parent:'middle-housing',src:['housing','kit'],m:'zinc',head:'flat',note:'8 ברגים, 4 בכל צד'});
  P('cable-boot','שרוול גומי לכבל','Cable rubber boot',{d:[0,1,0],k:18,src:['chain']},[[tube('y',10,ZG-16,5.3,3.1,406,420,18).add(tube('y',10,ZG-16,7,3.1,409.5,412,20)),'rubber']]);
  // front housing: shell, part fan, duct
  ctx({asm:'head',step:13,src:['gloss','housing'],store:st.front});
  const fy=374, fh=soft('z',rect(-33.6,33.6,337,409.4,9,30),ZG+52.2,ZG+79,0,6);
  P('front-housing','כיסוי קדמי של הראש','Front housing',{d:[0,0,1],k:30},[[fh.subtract(U(soft('z',rect(-31.6,31.6,339,407.4,7,30),ZG+50,ZG+76.8,0,4.4),cyl('z',0,fy+4,18.6,ZG+60,ZG+90,44),rb(-22,22,341,349,74,84,2,0,'z'))),shell]]);
  P('front-ring','טבעת פתח המאוורר','Fan intake ring',{d:[0,0,1],k:34,basis:'photo'},[[tube('z',0,fy+4,18.5,15.4,ZG+75,ZG+79.8,44).add(U([0,60,120].map(a=>box(-16,16,-.7,.7,ZG+76,ZG+77.6).rotate([0,0,a]).translate([0,fy+4,0])))),'dark']]);
  P('front-badge','תווית אזהרה','Warning label',{d:[0,0,1],k:33,basis:'photo'},[[bx(-20,20,342.4,347.8,76.9,77.3),'dark']]);
  blower('part-fan','מאוורר קירור החלק','Part cooling fan',{asm:'head',step:13,src:['gloss'],d:[0,0,1],k:20},mat(T(0,fy+4,ZG+55),RX(PI/2),RY(PI/2)),{R:26,th:17,w:20,out:2,store:st.pfan});
  P('part-duct','תעלת אוויר לחלק','Part cooling air duct',{d:[0,-1,0],k:26,basis:'doc'},[[H(rb(-24,24,337.4,349,59,74,2,.5),rb(-16,16,306,310,59,67,2,.5)).subtract(H(rb(-22.4,22.4,336,352,60.6,72.4,1,0),rb(-14.4,14.4,300,308,60.4,65.6,1,0))),'black']]);
  P('front-magnet','מגנט הכיסוי הקדמי','Front housing magnet',{d:[0,0,-1],k:22,basis:'photo'},[[cyl('z',0,0,2.6,ZG+52.3,ZG+55,16),'zinc']],[[-27,403],[27,403],[-28,345],[28,345]].map(([x,y])=>T(x,y,0)));
  P('front-fan-wire','כבל המאוורר הקדמי','Front fan cable',{d:[1,0,0],k:24},[[path([[20,362,ZG+57],[29,360,ZG+48],[29.4,372,ZG+34],[26,384,ZG+22]],1.1,{n:6}),'black']]);
  if(lidar){ ctx({asm:'head',step:13,src:o.lidarSrc||[],store:st.lidar});
    P('lidar','מיקרו לידאר: מעטפת','Micro lidar housing',{d:[1,0,0],k:40},[[rb(36,52,306,352,22,48,3,.8,'x').subtract(rb(37.6,54,308,350,24,46,2,0,'x')).add(rb(33.8,36,330,352,26,44,1,.2,'x')),'black']]);
    P('lidar-cover','מכסה הלידאר','Micro lidar cover',{d:[1,0,0],k:46,basis:'photo'},[[rb(52.1,54,306,352,22,48,3,.6,'x'),'dark']]);
    P('lidar-board','לוח הלידאר','Micro lidar board',{d:[1,0,0],k:42,basis:'photo'},pcb(20,38,{chips:[[0,6,8,8,1.2],[-4,-6,5,5,1.2]],conns:[[4,15,8,4,3]],fill:8}),[mat(T(38,329,ZG+35),RZ(-PI/2),RY(0),RX(0),RY(PI/2),RY(-PI/2))]);
    P('lidar-lens','עדשת הלידאר','Micro lidar lens',{d:[0,-1,0],k:44,basis:'photo'},[[cyl('y',0,0,4,306.2,314,20,.4),'black'],[cyl('y',0,0,2.8,305.6,306.1,16),'glass']],[T(44,0,ZG+30)]);
    P('lidar-laser','מקרן לייזר','Laser line projector',{d:[0,-1,0],k:44,basis:'photo'},[[cyl('y',0,0,3,306.2,318,16,.3),'gold'],[cyl('y',0,0,1.8,305.7,306.1,12),'red']],[T(43,0,ZG+40),T(48,0,ZG+40.6)]);
    S('lidar-screw','בורג הלידאר','Micro lidar screw','M2*6',[[[36,348,ZG+30],[1,0,0]],[[36,348,ZG+40],[1,0,0]]],{parent:'lidar-board',specBasis:'est',qtyBasis:'est',d:[1,0,0]}); }
}
