import { cs,rect,circ,ext,cham,soft,rbox,cyl,cone,tube,H,path,spring,gear,sph,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { asm,ctx,P,S } from '../../engine/reg.mjs';
import { rail,carriage,bearing,fan,blower,pcb,loc } from '../../engine/std.mjs';
import { bx as box, Un as U, F,mir,PI,word,inst,curve,onCurve } from './util.mjs';
import { XY } from './xy.mjs';
const Yt=F.tipY;
// ---------------- X axis and the tool changer on its carriage
export const xaxis=(o={})=>{ asm('x','ציר X ומחליף הכלים'); const {zb,yA,yB,bw,xi2}=XY, bz=zb+28, by=557, xc=0, zt=F.liveZ+34.5, z1=62; const plus=o.plus;
  ctx({asm:'x',step:11,src:['core','tc']});
  const sec=rect(bz-10,bz+10,by-10,by+10,1.4).subtract(CrossSection.union([circ(bz,by,2.6,12),rect(bz-3,bz+3,by+5.4,by+12),rect(bz-5.4,bz+5.4,by+4.4,by+7.6),rect(bz-3,bz+3,by-12,by-5.4),rect(bz-5.4,bz+5.4,by-7.6,by-4.4),rect(bz-12,bz-6,by-3,by+3)]));
  P('x-beam','פרופיל ציר X','X axis extrusion',{k:0,d:[0,0,0],basis:'photo'},[[ext('x',sec,-229,229),'black']]);
  S('x-beam-screw','בורג פרופיל X','X extrusion screw','M5*16',mir(s=>[[s*229,by,bz],[s,0,0]]),{parent:'x-beam',basis:'est',m:'zinc'});
  const RM=mat(T(0,by,bz+10),RX(PI/2),RY(PI/2)); // rail along X, up = +Z
  rail('x-rail','מסילה לינארית X','X linear rail',{d:[0,0,1],k:20},RM,{a0:-205,a1:205,w:12,h:8,pitch:40,spec:'M3*8'});
  carriage('x-car','עגלת X','X carriage',{d:[0,0,1],k:24},RM,{z:0,w:27,l:45,h1:13});
  const fz=bz+23;
  P('x-plate','גוף עגלת X','X carriage body',{d:[0,0,1],k:28,basis:'photo'},[[U(rbox(-24,24,520,584,fz,fz+5,3,.6,'z'),rbox(-24,24,579,584,z1,fz+.1,2,.4),rbox(-24,24,494,584,z1,z1+5,3,.6,'z')).subtract(U(cyl('z',0,540,5,50,72,20),box(-14,14,590,600,0,1))),'black']]);
  S('x-plate-screw','בורג עגלת X','X carriage screw','M3*8',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[a*10,by+b*10,fz+5],[0,0,1]]),{parent:'x-plate',basis:'photo',specBasis:'est'});
  P('belt-clamp','תופסן רצועה','Belt clamp',{d:[0,0,1],k:26,step:13,src:['belt']},[[rbox(-7,7,540,574,67.2,73.9,1.6,.4).add(box(-7,7,544,570,73.8,76.6)).subtract(U(box(-8,8,yA-.2,yA+bw+.2,74.2,75.8),box(-8,8,yB-.2,yB+bw+.2,74.2,75.8))),'alu']],mir(s=>T(s*15,0,0)));
  S('belt-clamp-screw','בורג תופסן רצועה','Belt clamp screw','M3*12',mir(s=>[-4.2,4.2].flatMap(x=>[542.2,571.8].map(y=>[[s*15+x,y,73.9],[0,0,1]]))).flat(),{parent:'belt-clamp',step:13,src:['belt'],basis:'doc',specBasis:'doc',m:'zinc'});
  // tool changer: two locks, sliding bars, springs and pins
  ctx({asm:'x',step:12,src:['tc','up5']});
  const lock=(id,he,en,y,k)=>{ let g=rbox(-27,27,y-12.5,y+12.5,zt,z1-.02,2,.8,'z'); g=g.subtract(U(cyl('z',0,y,8.4,zt-1,z1+1,28),box(-8.4,8.4,y-13,y,zt-1,z1+1),box(-40,40,y-9,y+9,zt+7.4,zt+10.6),...mir(s=>cyl('z',s*19,y+5,1.7,zt-1,z1+1,12)),...mir(s=>cyl('z',s*12,y+6.6,2,zt-1,z1-4,12)))); P(id,he,en,{d:[0,0,-1],k},[[g,'black']]); };
  lock('tc-lock-up','נועל עליון','Tool changer upper lock',Yt+88,30); lock('tc-lock-low','נועל תחתון','Tool changer lower lock',Yt+38,30);
  const bar=(y)=>ext('z',rect(-36,36,y-8.8,y+8.8,3).subtract(CrossSection.union([stadS(-31,y,2.8),stadS(31,y,2.8),circ(4.6,y,6.2,24),rect(-6,3,y-3.7,y+3.7),...mir(s=>circ(s*19,y+5,1.75,10)),...mir(s=>circ(s*12,y+6.6,2,10))])),zt+7.5,zt+10.4);
  P('tc-bar','לשונית נעילה מחליקה','Sliding lock bar',{d:[-.35,0,-1],k:34,note:'הלשונית זזה כשהעגלה נצמדת לדופן, ותופסת את שני פיני ה-T של הראש'},[[bar(0),'steel']],[T(0,Yt+88,0),T(0,Yt+38,0)]);
  P('tc-spring','קפיץ 3x9','Spring 3x9',{d:[0,0,-1],k:36},[[spring('z',0,0,1.2,.3,0,9,7,5),'zinc']],[88,38].flatMap(y=>mir(s=>T(s*12,Yt+y+6.6,zt+5.4))));
  P('tc-pin','פין דחיפה','Tool changer push pin',{d:[0,0,-1],k:38},[[cyl('z',0,0,1.9,-.4,5.2,14,.4),'label']],[88,38].flatMap(y=>mir(s=>T(s*12,Yt+y+6.6,zt))));
  S('tc-lock-screw','בורג נועל','Tool changer lock screw','M3*12',[88,38].flatMap(y=>mir(s=>[[s*19,Yt+y+5,zt+6],[0,0,-1]])),{parent:'tc-lock-up',head:'flat',m:'zinc',basis:'doc',specBasis:'doc',qtyBasis:'doc'});
  let cov=rbox(-26,26,515,588,fz+5.1,fz+14,5,1.6,'z').subtract(rbox(-23.4,23.4,517.6,585.4,fz+4,fz+11.6,3,.2,'z'));
  P('x-cover','כיסוי עגלת X','X carriage cover',{d:[0,0,1],k:50,src:['tc']},[[cov,'pblack'],[ext('z',word('PRUSA',8.4).translate([-17.6,556]),fz+14.01,fz+14.4),'label'],[ext('z',word(plus?'XL+':'XL',10).translate([-17.6,540]),fz+14.01,fz+14.4),'porange']]);
};
const stadS=(u,v,r)=>CrossSection.hull([circ(u-2.4,v,r,14),circ(u+2.4,v,r,14)]);

// ---------------- one Nextruder. Local frame: nozzle tip at the origin, front plate towards +Z
const nextruder=(o)=>{ const plus=o.plus; const X0=10,Y0=82; // gearbox axis
  // plate that couples to the carriage and to the dock
  let bd=rbox(-33,33,20,108,26,32,3,.6,'z').subtract(U(cyl('z',-27,38,3.3,20,40,16),cyl('z',-27,88,3.3,20,40,16),cyl('z',27,38,3.2,20,40,16),cyl('z',27,88,3.2,20,40,16),box(-12,12,54,72,20,40)));
  P('tool-body','גוף מחליף הכלים','Tool changer body',{k:0,d:[0,0,0],src:['ext','plus']},[[bd,'anod']]);
  P('tool-pcb','לוח מגע ToolChanger','ToolChanger board',{d:[0,0,1],k:20,parent:'tool-body',basis:'photo'},[[ext('z',rect(-32,32,21,107,3).subtract(CrossSection.union([circ(-27,38,3.4,14),circ(-27,88,3.4,14),circ(27,38,3.4,14),circ(27,88,3.4,14),circ(0,38,5,20),circ(0,88,5,20)])),32.02,33.6),'glass'],[U(ext('z',word('PRUSA',6).translate([-14,96]),33.61,33.8),...[0,1,2,3,4,5].map(i=>cyl('z',-12.5+i*5,63,1.6,33.61,34,6)),...[0,1,2,3,4,5].map(i=>cyl('z',-12.5+i*5,57,1.6,33.61,34,6))),'gold']]);
  P('tool-tpin','פין T לנעילה','T lock pin',{d:[0,0,1],k:24,parent:'tool-body',basis:'photo'},[[U(cyl('z',0,0,3.5,26.2,46,18),cham('z',circ(0,0,5.8,24),46,49.4,.2,1),cyl('z',0,0,4.9,32.1,34,20)),'steel']],[T(0,38,0),T(0,88,0)]);
  P('tool-bushing','תותב מגע','Coupling bushing',{d:[0,0,1],k:22,parent:'tool-body',basis:'photo'},[[U(tube('z',0,0,3.25,1.9,26,34.4,18),tube('z',0,0,4.6,1.9,33.61,34.4,18)),'copper']],[T(27,38,0),T(27,88,0),T(-27,38,0),T(-27,88,0)]);
  P('tool-insert','תותב מתכת לעגינה','Dock insert',{d:[0,0,-1],k:12,parent:'tool-body',src:['ext']},[[cyl('z',0,0,2.6,14,26,16,.5),'steel']],[T(-27,54,0),T(-27,72,0)]);
  P('tool-magnet','מגנט עגינה','Dock magnet',{d:[0,0,-1],k:12,parent:'tool-body',basis:'photo'},[[cyl('z',0,0,3,23.6,25.98,16),'magnet']],[T(-27,63,0),T(-27,97,0)]);
  // aluminium main plate
  let mp=rbox(-18,30,24,108,21,25.98,2,.4,'z').subtract(U(cyl('z',X0,Y0,7.1,10,40,28),box(-8,8,30,52,10,40),cyl('z',-10,60,2,10,40,10)));
  P('ex-plate','לוחית אקסטרודר','Extruder main plate',{d:[0,0,-1],k:14},[[mp,'alu']]);
  S('ex-plate-screw','בורג לוחית אקסטרודר','Main plate screw','M3*8',[[-14,28],[24,28],[-14,104]].map(([x,y])=>[[x,y,21],[0,0,-1]]),{parent:'ex-plate',basis:'doc',specBasis:'doc'});
  // front case with the filament path and the hob gear
  let pg=U(rbox(-19,30,61,103,-6,20.98,4,.8,'z'),rbox(-9,9,100,109,-8,8,2,.6)).subtract(U(cyl('z',X0,Y0,11.6,-7,8,36),cyl('z',X0,Y0,8.05,7.9,15,28),cyl('z',X0,Y0,5,10,40,20),cyl('y',.1,0,1.2,50,120,12),box(-16.5,1.2,66,97,-7,8)));
  P('ex-case','מארז האקסטרודר','Extruder front case',{d:[0,0,-1],k:18},[[pg,'pblack']]);
  S('ex-case-screw','בורג מארז','Front case screw','M3*25',[[-16,64.4],[4,64.5],[26.6,82]].map(([x,y])=>[[x,y,-6],[0,0,-1]]),{parent:'ex-case',basis:'doc',specBasis:'doc'});
  P('ex-hob','גלגל הזנה','Hob gear',{d:[0,0,-1],k:22,src:['plus']},[[U(gear('z',X0,Y0,8.9,30,-4.4,4.4,0,.5),cyl('z',X0,Y0,4,4.3,13,20),cyl('z',X0,Y0,9.4,-5.8,-4.4,32)),'steel']]);
  P('ex-hob-bearing','מסב גלגל ההזנה','Hob bearing',{d:[0,0,-1],k:20,basis:'est'},bearing(8,4.05,5),[mat(T(X0,Y0,8),RX(PI/2))]);
  P('ex-planet','גלגל פלנטרי','Planet gear',{d:[0,0,-1],k:26,basis:'est',note:'יחס התמסורת והשיניים מצוירים בהערכה'},[[gear('z',0,0,6,12,-14.6,-6.4,1.6,.8),'steel']],[0,1,2].map(i=>{ const a=PI/2+i*2*PI/3; return T(X0+9.4*Math.cos(a),Y0+9.4*Math.sin(a),0); }));
  P('ex-planet-pin','ציר גלגל פלנטרי','Planet pin',{d:[0,0,-1],k:24,basis:'est'},[[cyl('z',0,0,1.55,-15.6,-5.85,12),'zinc']],[0,1,2].map(i=>{ const a=PI/2+i*2*PI/3; return T(X0+9.4*Math.cos(a),Y0+9.4*Math.sin(a),0); }));
  P('ex-sun','גלגל שמש','Sun gear',{d:[0,0,-1],k:27,basis:'est'},[[gear('z',X0,Y0,3.6,10,-15,-7,1.62,.7),'gold']]);
  P('ex-ring','טבעת התמסורת','Planetary ring gear',{d:[0,0,-1],k:28,src:['plus']},[[rbox(-10.5,30.5,61.5,102.5,-16.9,-6.05,3,.4,'z').subtract(gear('z',X0,Y0,16,30,-20,0,0,1.1)),'gunmetal']]);
  // pancake motor
  const M=mat(T(X0,Y0,-17),RX(PI/2)); // shaft towards +Z
  P('ex-motor','מנוע אקסטרודר','Extruder motor',{d:[0,0,-1],k:32,src:['ext','plus']},[[ext('z',rect(X0-21,X0+21,Y0-21,Y0+21,4),-20.4,-17).subtract(cyl('z',X0,Y0,5,-30,0,20)),'gold'],[tube('z',X0,Y0,20.6,17.4,-34.6,-20.42,40),'black']]);
  P('ex-stator','סטטור','Extruder motor stator',{d:[0,0,-1],k:34,parent:'ex-motor',basis:'est'},[[tube('z',X0,Y0,17.3,13.6,-33.8,-20.6,32),'gunmetal'],[U([...Array(8)].map((_,i)=>{ const a=i*PI/4; return box(-3,3,10.6,13.8,-33.4,-21).rotate([0,0,i*45]).translate([X0,Y0,0]); })),'copper']]);
  P('ex-rotor','רוטור וציר','Extruder motor rotor',{d:[0,0,-1],k:36,parent:'ex-motor',basis:'est'},[[gear('z',X0,Y0,10.2,25,-33.2,-21,1.6,.6),'steel'],[cyl('z',X0,Y0,1.58,-35.6,-7.2,12),'zinc']]);
  P('ex-motor-cap','מכסה מנוע','Extruder motor cap',{d:[0,0,-1],k:38,parent:'ex-motor',basis:'photo'},[[ext('z',rect(X0-21,X0+21,Y0-21,Y0+21,4),-37.6,-34.62).subtract(cyl('z',X0,Y0,3,-40,-36.4,16)),'gold']]);
  S('ex-motor-screw','בורג מנוע אקסטרודר','Extruder motor screw','M3*40',[[X0-15.5,Y0-15.5],[X0+15.5,Y0+15.5]].map(([x,y])=>[[x,y,-37.6],[0,0,-1]]),{parent:'ex-motor-cap',basis:'doc',specBasis:'doc'});
  S('ex-motor-screw20','בורג לוחית מנוע','Motor plate screw','M3*20',[[X0+15.5,Y0-15.5],[X0-15.5,Y0+15.5]].map(([x,y])=>[[x,y,-37.6],[0,0,-1]]),{parent:'ex-motor-cap',basis:'doc',specBasis:'doc'});
  // idler lever
  P('ex-idler','ידית לחיצה','Idler lever',{d:[0,0,-1],k:24,src:['plus']},[[H(cyl('z',-12.5,69,3.4,-5.6,7.6,18),cyl('z',-8.4,82,4.6,-5.6,7.6,18),cyl('z',-13,95,3,-5.6,7.6,18)).subtract(U(box(-14.6,1,75.6,88.4,-3.6,3.6),cyl('z',-7.1,82,1.55,-10,10,12),cyl('z',-12.5,69,1.55,-10,10,12))),'pblack']]);
  P('ex-idler-bearing','מסב לחיצה','Idler bearing',{d:[0,0,-1],k:23,basis:'est'},bearing(6,1.55,6.6),[mat(T(-7.1,82,-3.3),RX(PI/2),T(0,0,0))]);
  P('ex-idler-pin','ציר מסב לחיצה','Idler pin',{d:[0,0,-1],k:26,basis:'est'},[[cyl('z',-7.1,82,1.5,-5.5,7.5,12),'steel']]);
  P('ex-idler-spring','קפיץ לחיצה','Idler spring',{d:[-1,0,-.2],k:25,basis:'est'},[[spring('x',0,0,2.2,.4,-22.6,-15.6,5,5),'zinc']],[T(0,92.4,-1.4),T(0,92.4,4)]);
  // filament sensor and fitting
  P('ex-fs','לוח חיישן פילמנט','Filament sensor board',{d:[0,1,0],k:30,basis:'est'},[[box(-16,-9.1,101,109,-6,6),'pcb'],[box(-14,-11,109.05,110.4,-2,2),'chip']]);
  P('ex-fitting','מחבר צינור PTFE','PTFE fitting',{d:[0,1,0],k:40,basis:'photo'},[[U(tube('y',0,0,4.6,1.1,109.05,113,6),tube('y',0,0,4,2.05,112.9,117,20)),'gold'],[tube('y',0,0,3.4,2.1,117,119.6,18),'black']],[T(.1,0,0)]);
  P('ex-filament','קצה פילמנט בראש','Filament in the tool',{d:[0,1,0],k:42,basis:'est'},[[cyl('y',.1,0,.87,20,108.6,8),'porange']]);
  // heatsink, hotend, nozzle
  const fins=U([...Array(6)].map((_,i)=>box(-14,14,26.5+i*5.2,28.9+i*5.2,-13,14.5)));
  P('ex-heatsink','גוף קירור','Heatsink',{d:[0,-1,0],k:20,src:['ext']},[[U(cyl('y',0,0,6.4,26.5,60.9,22),fins,box(-14,14,57,60.9,-13,20.9)).subtract(U(cyl('y',0,0,3.02,20,48,16),cyl('y',0,0,1.3,40,70,12))),'alu']]);
  S('ex-heatsink-screw','בורג גוף קירור','Heatsink screw','M3*10',mir(s=>[[s*10.4,57,-9],[0,-1,0]]),{parent:'ex-heatsink',basis:'est'});
  S('ex-hotend-grub','בורג מקבע הוטאנד','Hotend set screw','M3*8',[[[0,42,14.4],[0,0,1]]],{parent:'ex-heatsink',head:'grub',basis:'doc',specBasis:'est'});
  P('ex-heatbreak','צינור הוטאנד','Hotend tube',{d:[0,-1,0],k:24,basis:'photo'},[[U(cyl('y',0,0,3,18.5,47,18),cyl('y',0,0,1.9,16,19,14)).subtract(cyl('y',0,0,1,0,60,10)),'zinc']]);
  P('ex-block','גוש חימום','Heater block',{d:[0,-1,0],k:28,basis:'photo'},[[rbox(-8,8,5.4,16,-7,15,1,.4).subtract(U(cyl('y',0,0,2.9,0,20,16),cyl('x',10.6,10.4,3.02,-20,20,18),cyl('x',12.4,2.6,1,-20,20,10).translate([0,0,0]).intersect(box(-1,-.5,0,1,0,1)))),'copper']]);
  P('ex-heater','גוף חימום 40W','Heater cartridge',{d:[1,0,0],k:27,basis:'photo'},[[cyl('x',10.6,10.4,3,-7,9,18),'zinc'],[path([[9,10.6,10.4],[14,12,8],[14.4,19,2],[13.6,25,-13.8]],1,{n:6}),'red']]);
  P('ex-nozzle',plus?'נחיר בזרימה גבוהה':'נחיר',plus?'High-flow nozzle':'Nozzle',{d:[0,-1,0],k:30,src:[plus?'blog':'ext']},[[U(cone('y',0,0,.8,3.2,0,3,14),cyl('y',0,0,4,3,6.4,6),cyl('y',0,0,2.85,6.3,15.6,14)).subtract(cyl('y',0,0,.25,-1,4,8)),plus?'copper':'gold']]);
  P('ex-sock','גרב סיליקון','Silicone sock',{d:[0,-1,0],k:34,src:['ext']},[[rbox(-9.4,9.4,3.6,15,-8.4,16.4,1.6,.5).subtract(U(box(-8.05,8.05,5.35,20,-7.05,15.05),cyl('y',0,0,4.4,0,9,18),box(5,12,8,13.4,7,14))),plus?'rubber':'uigrey']]);
  // hotend fan on the rear of the heatsink, print fan on the right
  fan('ex-hfan','מאוורר גוף הקירור','Heatsink fan',{d:[0,0,-1],k:30,src:['ext']},mat(T(-3,42,-13.4),RX(-PI/2)),{size:36,th:10,blades:7});
  P('ex-fan-shield','מגן מאוורר ההוטאנד','Hotend fan shield',{d:[0,0,-1],k:31,parent:'ex-hfan',src:['ext','up5']},[[ext('z',rect(-19,19,23,60.6,3).subtract(CrossSection.union([circ(0,42,16.4,30)])).add(CrossSection.union([rect(-1,1,25,59),rect(-17,17,41,43),circ(0,42,5,18)])),-25,-23.45).translate([-3,0,0]),'pblack']]);
  S('ex-fan-screw','בורג מגן המאוורר','Fan shield screw','M3*8',[[-17.8,27.2],[11.8,56.8]].map(([x,y])=>[[x,y,-25],[0,0,-1]]),{parent:'ex-fan-shield',head:'pan',basis:'doc',specBasis:'doc'});
  S('ex-fan-screw30','בורג ארוך למאוורר','Fan long screw','M3*30',[[[-17.8,56.8,-25],[0,0,-1]]],{parent:'ex-fan-shield',basis:'doc',specBasis:'doc'});
  if(!plus) blower('ex-pfan','מאוורר הדפסה','Print fan',{d:[0,-.6,-1],k:36,src:['ext']},mat(T(17,38,-2),RZ(-PI/2)),{R:19,th:13,w:15,out:3});
  else blower('ex-pfan','מאוורר הדפסה 360','Print fan, 360 cooling',{d:[0,-.6,-1],k:36,src:['plus','blog']},mat(T(17,38,-2),RZ(-PI/2)),{R:20,th:13.4,w:17,out:3});
  if(!plus) P('ex-shroud','פיית מאוורר','Fan shroud',{d:[0,-1,0],k:40,src:['ext']},[[H(box(16,31,13,16,3,18),box(12,24,3.4,8,-6,12)).subtract(H(box(17.4,29.6,14,17,4.4,16.6),box(10.5,22.6,4.8,6.8,-4.6,10.6))),'pblack']]);
  else { P('ex-shroud','תעלת אוויר היקפית 360','360 degree fan shroud',{d:[0,-1,0],k:40,src:['plus','blog'],note:'חידוש של XL+: אוויר מכל הכיוונים סביב הנחיר'},[[U(cham('y',CrossSection.hull([circ(0,3,20,40),rect(0,24,-10,14,3)]),2.4,9.6,.8),H(box(15.6,31.6,13,15.6,3,20),box(12,24,8,9.6,-4,16))).subtract(U(cyl('y',0,3,13.4,0,20,36),tube('y',0,3,18.4,14.6,3.6,8.2,36),...[...Array(14)].map((_,i)=>{const a=i*PI/7; return box(12,16,3.8,5.6,-1.2,1.2).rotate([0,i*360/14,0]).translate([0,0,3]);}),H(box(17,30.2,14,17,4.4,18.6),box(15,22,7,9,-2,12)))),'pblack']]);
    P('ex-fan-case','מארז מאוורר חדש','Fan case',{d:[0,-.3,-1],k:44,src:['plus']},[[rbox(15.6,32.4,20,58,-23,20,3,.8,'x').subtract(U(rbox(16.8,40,21.4,56.6,-21.6,18.6,2,.2,'x'),box(14,40,18,24,3,18.5))).subtract(cyl('x',38,-2,13,10,40,32)),'pblack']]);
    S('ex-fan-case-screw','בורג מארז המאוורר','Fan case screw','M3*14',[[-19.6,24],[-19.6,54],[16.6,54]].map(([z,y])=>[[32.4,y,z],[1,0,0]]).map(([p])=>[[p[0]-8,p[1],-23],[0,0,-1]]).filter((_,i)=>i<2),{parent:'ex-fan-case',basis:'doc',specBasis:'doc'}); }
  S('ex-pfan-screw','בורג מאוורר הדפסה','Print fan screw','M3*20',[[[24,56.4,-18],[0,0,-1]]],{parent:'ex-pfan',basis:'doc',specBasis:'doc'});
  // Dwarf board and its covers on the right
  const dw=mat(T(33.4,84,-9),RZ(-PI/2)); 
  P('dwarf-base','בסיס כיסוי Dwarf','Dwarf cover base',{d:[0,0,-1],k:46,src:['ext','plus']},[[rbox(31.3,33.2,58,112,-38,20,2,.2,'x').subtract(U(box(30,34,70,96,-30,8),...[[62,-34],[108,-34],[62,16],[108,16]].map(([y,z])=>cyl('x',y,z,1.6,30,40,10)))),'pblack']]);
  P('dwarf-board','לוח Dwarf','Dwarf board',{d:[0,0,-1],k:48,src:['ext','up5'],note:'לוח בקרה נפרד לכל ראש'},pcb(50,52,{chips:[[-4,2,9,9,1.2],[10,-12,6,6,1.2],[12,8,6,6,1.2]],conns:[[-20,-14,5,10,3.6],[-20,2,5,12,3.6],[-20,17,5,8,3.6],[18,-20,8,5,3.6]],holes:[[22,-23],[-22,-23]],fill:12}),[mat(T(33.4,85,-9),RZ(-PI/2))]);
  P('dwarf-door','דלת כיסוי Dwarf','Dwarf cover door',{d:[0,0,-1],k:52,src:['ext','plus']},[[rbox(35,41,58,112,-38,20,3,.8,'x').subtract(U(rbox(34,39.6,59.6,110.4,-36.4,18.4,2,.1,'x'),slots8())),'pblack']]);
  S('dwarf-screw','בורג כיסוי Dwarf','Dwarf cover screw','M3*8',[[37.6,63,-38],[37.6,107,-38]].map(p=>[p,[0,0,-1]]),{parent:'dwarf-door',basis:'doc',specBasis:'doc'});
  // cable connector on top
  P('tool-conn-cover','כיסוי מחבר הכבל','Main cable connector cover',{d:[0,1,0],k:46,src:['ext','up5']},[[H(box(-6,31,103.2,122,-37,-10),box(-2,27,122,134,-34,-13)).subtract(U(H(box(-4,29,102,120,-35,-12),box(-.4,25,119.9,132,-32,-15)),cyl('y',9,-23.5,8,120,140,20))),'pblack']]);
  P('tool-conn','מחבר כבל הראש','Main cable connector',{d:[0,1,0],k:44,basis:'photo'},[[rbox(-1,21,105,119,-31,-16,1,.4).subtract([...Array(4)].map((_,i)=>box(1+i*5,4.4+i*5,115,121,-28,-19)).reduce((a,b)=>a.add(b))),'black']]);
  S('tool-conn-screw','בורג מחבר הכבל','Cable connector screw','M3*10',mir(s=>[[12.5+s*15,110,-37],[0,0,-1]]),{parent:'tool-conn-cover',basis:'doc',specBasis:'doc'});
  if(plus) P('ex-hsink-elec','גוף קירור לדרייבר','Driver heatsink',{d:[0,0,-1],k:49,src:['blog'],note:'גופי קירור ומאווררים נוספים לאלקטרוניקה ב-XL+'},[[U(box(34.98,36.2,79,91,-7,3),...[0,1,2,3].map(i=>box(36.1,39.2,79.4+i*3.5,80.6+i*3.5,-7,3))),'alu']]);
};
const slots8=()=>U([...Array(7)].map((_,i)=>box(30,50,68+i*6,70.4+i*6,-24,6)));
export const tools=(o={})=>{ asm('tools',o.plus?'חמישה ראשי Nextruder, קירור 360':'חמישה ראשי Nextruder'); ctx({asm:'tools',step:14,src:['ext']});
  const Ms=F.dock.map((x,i)=>i===2?T(x,Yt,F.liveZ):T(x,Yt,F.dockZ)); inst(Ms,()=>nextruder(o)); };

// ---------------- docks
export const docks=(o={})=>{ asm('docks','תחנות עגינה'); ctx({asm:'docks',step:13,src:['ext','up5']}); const plus=o.plus;
  P('dock-rail','פרופיל תחנות העגינה','Dock profile',{k:0,d:[0,0,0],basis:'photo',note:'פרופיל אחורי עם חורי M3 לאורכו'},[[U(box(-236,236,430,460,-333,-330),box(-236,236,430,432.4,-333,-322)).subtract(U(...[...Array(29)].map((_,i)=>cyl('z',-224+i*16,454,1.45,-340,-320,10)))),'powder']]);
  P('dock-rail-end','זווית לפרופיל העגינה','Dock profile bracket',{d:[1,0,0],k:20,basis:'est',local:true},[[U(box(236.1,239.8,430,486,-16,16),box(236.1,262,483.4,485.9,-14,14)),'zinc']],[T(0,0,-316),mat(T(0,0,-316),RY(PI))]);
  inst(F.dock.map(x=>T(x,Yt,F.dockZ)),()=>{
    let r=U(rbox(-34,14,-37.4,-9,-29.9,2,3,.8),rbox(-33.4,-20.6,-10,37,-8,7.8,2,.6),rbox(-34,-8,-24,-8,-8,14,2,.6)).subtract(U(rbox(-6,11,-33,0,-26,-4,2,.3),box(-31,-10,-36,-28,-20,-2),box(-6,11,-40,0,-14,-6)));
    P('dock-router','מוביל כבלים לתחנה','XL dock cable router',{d:[0,0,1],k:20,note:plus?'גרסה חדשה של XL+':undefined},[[r,'pblack']]);
    S('dock-screw14','בורג אמצעי לתחנה','Dock middle screw','M3*14',[[[2.5,-16,-26],[0,0,1]]],{parent:'dock-router',basis:'doc',specBasis:'doc'});
    S('dock-screw12','בורג תחנה','Dock screw','M3*12',[[-27,-14],[-14,-14]].map(([x,y])=>[[x,y,-20.5],[0,0,1]]),{parent:'dock-router',head:'pan',basis:'doc',specBasis:'doc'});
    P('dock-bar','מתקן חניה לראש','Tool parking bar',{d:[0,1,.6],k:30,basis:'photo'},[[rbox(-33,-21,37.05,96,8,17,2,.6).add(rbox(-33,-21,20,37.1,8,14,1.5,.3)).subtract(U(cyl('z',-27,54,4,0,30,20),cyl('z',-27,72,4,0,30,20),cyl('z',-27,63,3.05,14.4,30,16),cyl('z',-27,88,2.95,0,30,16),cyl('z',-27,38,2.95,0,30,16))),'black']]);
    P('dock-bushing','תותב עגינה לבן','White dock bushing',{d:[0,0,1],k:34,parent:'dock-bar',basis:'photo'},[[tube('z',0,0,3.98,2.65,8.4,17.4,20),'label']],[T(-27,54,0),T(-27,72,0)]);
    P('dock-pin','פין עגינה','Dock pin',{d:[0,0,1],k:36,parent:'dock-bar',basis:'photo'},[[cyl('z',0,0,2.9,9,16.9,16),'steel'],[cyl('z',0,0,1.85,16.95,33,14,.8),'steel']],[T(-27,88,0),T(-27,38,0)]);
    P('dock-magnet','מגנט בתחנה','Dock magnet',{d:[0,0,1],k:38,parent:'dock-bar'},[[cyl('z',0,0,3,14.45,17.2,16),'magnet']],[T(-27,63,0)]);
    S('dock-bar-screw','בורג מתקן חניה','Parking bar screw','M3*8',[[-30,28],[-24,28]].map(([x,y])=>[[x,y,14],[0,0,1]]),{parent:'dock-bar',basis:'doc',specBasis:'doc'});
    P('dock-seal','אטם נחיר','Nozzle seal',{d:[0,1,0],k:26,note:'רצועת סיליקון שסוגרת את הנחיר בזמן חניה, אפורה או אדומה'},[[rbox(-9,10,-3.2,-.3,-7,9,2,.5),plus?'red':'uigrey']]);
    P('dock-seal-arm','זרוע האטם','Seal arm',{d:[0,1,0],k:25,basis:'photo'},[[rbox(-9,10,-5,-3.25,-7,9,2,.3).add(cyl('y',2,0,4,-5.8,-4.9,18)),'zinc']]);
    P('dock-seal-spring','קפיץ 15x5','Spring 15x5',{d:[0,1,0],k:24},[[spring('y',2,-12,2,.4,-22,-8.6,7,5),'zinc']]);
    S('dock-seal-screw','בורג אטם הנחיר','Nozzle seal screw','M3*30',[[[2,-5.8,-12],[0,1,0]]].map(([p,d])=>[[2,-7.4,-12],d]),{parent:'dock-seal-spring',basis:'doc',specBasis:'doc'});
    P('dock-nut','אום M3nN בתחנה','M3nN nut, dock',{d:[0,0,1],k:21},[[cyl('z',0,0,3.1,-7.9,-5.6,6).subtract(cyl('z',0,0,1.5,-10,0,10)),'zinc']],[T(-30,28,14.0),T(-24,28,14)].map(m=>m));
    P('dock-ziptie','אזיקון','Zip tie',{d:[0,-1,0],k:40},[[ext('y',rect(-4.6,4.6,-4.6,4.6,4),0,2.4).subtract(ext('y',rect(-3.8,3.8,-3.8,3.8,3.4),-1,4)).add(box(4.2,7.6,-.6,3,-2,2)),'black']],[T(2.5,-42,-20),T(2.5,-48,-20)]);
  });
};

// ---------------- cable bundles
export const bundles=(o={})=>{ asm('cables','צרורות הכבלים'); ctx({asm:'cables',step:15,src:['ext']});
  const q=o.plus?14:0, top=[12,134,-23.5]; // connector in tool frame
  const dock=(dx,dz)=>[[2.5+dx,-60,-20+dz],[2.5+dx,-24,-20+dz],[4+dx,20,-47+dz*.3],[8+dx,150,-50+dz+q],[10+dx,300,-44+dz+q],[11+dx,392,14+dz*.2],[13+dx,400,78],[14+dx,330,128-dz],[14+dx,240,100-dz],[12+dx,180,30-dz],[top[0]+dx,150,-18-dz*.6],[top[0]+dx*.6,126,-23.5]];
  const zz=F.liveZ-F.dockZ;
  const live=(dx,dz)=>[[2.5+dx,-60,-20+dz],[2.5+dx,-24,-20+dz],[4+dx,20,-47+dz*.3],[8+dx,150,-50+dz+q],[10+dx,270,-34+dz+q],[11+dx,345,40+dz*.2],[13+dx,372,130],[14+dx,352,215-dz],[14+dx,285,275-dz],[13+dx,205,293-dz],[top[0]+dx,160,zz-21-dz*.6],[top[0]+dx*.6,126,zz-23.5]];
  const mk=(f,sfx,he,Ms,k)=>{ const C=curve(f(0,0)); inst(Ms,()=>{
    P('bundle-main'+sfx,'כבל ראש ראשי'+he,'Tool main cable',{d:[0,0,0],k:0,basis:'doc'},[[path(f(-4.6,0),2.9,{n:7,seg:46}),'braid']]);
    P('bundle-aux'+sfx,'כבל ראש משני'+he,'Tool second cable',{d:[0,0,-1],k:k+4,basis:'doc'},[[path(f(1.4,0),2.5,{n:7,seg:46}),'braid']]);
    P('bundle-ptfe'+sfx,'צינור PTFE'+he,'PTFE tube',{d:[0,0,-1],k:k+8,basis:'doc'},[[path(f(6.4,0).slice(0,-3).concat(sfx?[[14,205,290],[2,150,zz-6],[.1,121,zz]]:[[12,205,60],[2,150,2],[.1,121,0]]),2,{n:7,seg:46}),'ptfe']]);
    P('bundle-clip'+sfx,'תפס כתום'+he,'Orange cable clip',{d:[0,1,0],k:k+12,basis:'doc'},[[ext('y',rect(-8.6,9.4,-4,4,3.6),-3,3).subtract(ext('y',rect(-7.7,8.5,-3.1,3.1,2.8),-5,5)).add(box(9.3,12.4,-3,3,-1.4,1.4)),'porange']],[.2,.36,.52,.68,.82].map(t=>onCurve(C,t)));
    P('bundle-plate'+sfx,'לוחית גמישה'+he,'Flexible plate',{d:[0,1,0],k:k+14,basis:'doc'},[[rbox(-2,27,130.1,160,-42.5,-40.4,2,.3,'z').add(box(-2,27,108,130.2,-42.5,-40.4)).subtract(U(cyl('z',4,116,2.2,-60,-20,12),cyl('z',21,116,2.2,-60,-20,12))),'black']],[T(0,0,sfx?zz:0)]);
    S('bundle-plate-screw'+sfx,'בורג לוחית גמישה'+he,'Flexible plate screw','M3*6',mir(s=>[[12.5+s*8.5,116,-42.5+(sfx?zz:0)],[0,0,-1]]),{parent:'bundle-plate'+sfx,head:'pan',basis:'doc',specBasis:'est'});
  }); };
  mk(dock,'','',F.dock.filter((x,i)=>i!==2).map(x=>T(x,Yt,F.dockZ)),40);
  mk(live,'-live',' (ראש פעיל)',[T(0,Yt,F.dockZ)],40);
};
