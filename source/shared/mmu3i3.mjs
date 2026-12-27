// MMU3 unit in its own coordinates: x along the five channels, -y toward the selector (the filament leaves there), +z up to the idler.
// M puts it on a machine. Sizes of the older MMU2S drawings (GPL) were read as a guide; shapes are drawn anew.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,grid,path,CrossSection,T,RX,RY,RZ,mat,place,THREE,sph } from '../engine/lib.mjs';
import { P,S,ctx } from '../engine/reg.mjs';
import { motor,bearing,leadScrew,pcb,loc } from '../engine/std.mjs';
import { PI,nuts,NUT,pin,spr,zipGeom,AX_X,sg,strokes } from './i3.mjs';
import { word } from './letters.mjs';
export const CH=[0,1,2,3,4].map(i=>3+14*i), ZF_=4.7; // channel centres, filament height
export const mmu3=(M,{src=['mmu'],step=15,sel=2,m='pblack',accent='porange',frame=true,fsrc=['mount']}={})=>{
  ctx({asm:'mmu',step,src,basis:'doc'}); const at=[M], L=(l)=>loc(M,l), sx=CH[sel];
  const Mx=(x,y,z)=>mat(M,T(x,y,z));
  // ---- pulley body
  const wall=(a,b)=>ext('x',cs([[-69,-20],[-64,-25],[21,-25],[41,-4],[41,4],[36,8],[21,8],[21,21],[-65,21],[-69,17]].map(([y,z])=>[z,y])),a,b);
  const body=U(wall(84,96),wall(-27,-16),box(-17,85,-68,40,-25,-20.5),box(-17,85,-14,36,-21,2.2)).subtract(U(cyl('x',0,24,17.4,-11.6,74,44),cyl('x',0,24,11.6,-30,-11,32),cyl('x',0,-.5,6.4,-10,84,30),cyl('x',0,-.5,8.05,-30,-22,30),cyl('x',0,-.5,2.7,-99,99,14),cyl('x',0,-.5,11.2,92,99,30),cyl('x',-48,-3,8.05,-30,-22,30),cyl('x',-48,-3,5,-99,99,20),cyl('x',-48,-3,11.2,92,99,30),
    ...[16,-19].map(z=>cyl('x',-48,z,2.55,-99,99,14)),...CH.map(x=>cyl('y',x,ZF_-1.6,2.1,-30,60,14)),cyl('x',30,0,2.55,-99,99,14),box(-10,80,-60,-20,-30,-19),...sg.map(s=>box(34.5+s*61.5-6,34.5+s*61.5+6,-40,-16,8,30)).slice(0,0)));
  P('mmu-body','גוף הגלגלים','MMU3 pulley body',{d:[0,0,0],k:0},[[body,m]],at);
  P('mmu-625','מסב 625','625 bearing',{d:[-1,0,0],k:6,spec:'625'},bearing(8,2.5,5),[mat(Mx(-27,0,-.5),RZ(-PI/2)),mat(Mx(-27,-48,-3),RZ(-PI/2))]);
  P('mmu-pulley','גלגל הזנה לערוץ','Filament pulley',{d:[0,0,1],k:10},[[U(gear('x',0,0,4.2,22,-3.4,3.4,2.55,.6),tube('x',0,0,5,2.55,3.3,6.4,20),tube('x',0,0,4.4,2.55,-4.4,-3.3,20)),'steel']],CH.map(x=>Mx(x,0,-.5)));
  S('mmu-pulley-grub','בורג עצירה לגלגל הזנה','Pulley set screw','M3*4',L(CH.map(x=>[[x+4.9,0,4.4],[0,0,1]])),{head:'grub',parent:'mmu-pulley',specBasis:'est'});
  motor('mmu-motor-p','מנוע גלגלי ההזנה','Pulley motor',{d:[1,0,0],k:30},mat(Mx(96,0,-.5),RZ(PI/2)),{len:38,shaft:122});
  motor('mmu-motor-s','מנוע הבורר','Selector motor',{d:[1,0,0],k:30},mat(Mx(96,-48,-3),RZ(PI/2)),{len:38,shaft:2});
  const mh=(y,z)=>[[1,1],[1,-1],[-1,-1]].map(([a,b])=>[[84,y+a*15.5,z+b*15.5],[-1,0,0]]);
  S('mmu-motor-p-screw','בורג מנוע הזנה','Pulley motor screw','M3*10',L(mh(0,-.5).map(([p,o])=>[[88,p[1],p[2]],o])),{parent:'mmu-motor-p-front'});
  S('mmu-motor-s-screw','בורג מנוע בורר','Selector motor screw','M3*10',L(mh(-48,-3).map(([p,o])=>[[88,p[1],p[2]],o])),{parent:'mmu-motor-s-front'});
  P('mmu-lead','בורג הנעה של הבורר','Selector lead screw',{d:[-1,0,0],k:28},[[leadScrew(4,-21.4,95,{p:4,e0:9,re:2.5}),'steel']],[mat(Mx(0,-48,-3),RZ(-PI/2))]);
  P('mmu-rod','מוט הבורר','Selector rod, 5 x 120 mm',{d:[-1,0,0],k:26,spec:'5x120 mm'},[[cyl('x',0,0,2.5,-26,94,18,.4),'steel']],[16,-19].map(z=>Mx(0,-48,z)));
  nuts('mmu-rod-nut','M3nS','מוט הבורר','Selector rod',L([16,-19].map(z=>[[-21.6,-54,z],[0,1,0]])),{parent:'mmu-body',d:[0,-1,0],k:4});
  // short tubes and their clamp in front of the pulleys, quick connectors behind
  P('mmu-ptfe-front','מחזיק צינורות קדמי','Front PTFE holder',{d:[0,-.4,1],k:12},[[ext('x',cs([[-28,-6],[-14.1,-6],[-14.1,9],[-19,16],[-28,12]].map(([y,z])=>[z,y])),-11,73).subtract(U(...CH.map(x=>cyl('y',x,ZF_,2.05,-40,0,14)))),m]],at);
  S('mmu-ptfe-front-screw','בורג מחזיק צינורות','Front PTFE holder screw','M3*10',L([-4,17,38,66].map(x=>[[x,-23.6,14-.05],[0,0,1]])),{parent:'mmu-ptfe-front'});
  nuts('mmu-ptfe-front-nut','M3nS','מחזיק צינורות','Front PTFE holder',L([-4,17,38,66].map(x=>[[x,-23.6,-3.2],[0,0,1]])),{parent:'mmu-ptfe-front',d:[0,-1,0],k:13});
  P('mmu-tube-19','צינור PTFE קצר','PTFE tube, 19 mm',{d:[0,-1,0],k:14,spec:'19 mm'},[[tube('y',0,0,2,1.1,-29,-10,14),'ptfe']],CH.map(x=>Mx(x,0,ZF_)));
  P('mmu-collet-holder','מחזיק מחברים אחורי','Rear collet holder',{d:[0,1,0],k:16},[[rbox(-10,74,41.1,48,-7,12,2,.8,'y').subtract(U(...CH.map(x=>cyl('y',x,ZF_,3.6,30,60,18)))),m]],at);
  S('mmu-collet-screw','בורג מחזיק מחברים','Collet holder screw','M3*10',L([10,54].map(x=>[[x,48,-3.4],[0,1,0]])),{parent:'mmu-collet-holder'});
  nuts('mmu-collet-nut','M3n','מחזיק מחברים','Collet holder',L([10,54].map(x=>[[x,33.5,-3.4],[0,1,0]])),{parent:'mmu-body',d:[0,0,1],k:3});
  P('mmu-collet','טבעת נעילה לצינור','Collet for PTFE tube',{d:[0,1,0],k:18},[[U(tube('y',0,0,3.55,2.1,43,51,18),tube('y',0,0,4.8,2.1,51,52.4,20)),'black']],CH.map(x=>Mx(x,0,ZF_)));
  // ---- selector, parked at one channel
  const X=(v)=>sx+v; const selB=U(rbox(-12,16,-61,-28.4,-22,23.5,2,.8,'x'),H(box(-12,16,-58,-32,-22,-21),box(-12,4,-55,-38,-26,-25))).subtract(U(cyl('x',-48,-3,5.4,-99,99,24),cyl('x',-48,-3,6.6,-13,1,28),cyl('x',-48,16,3.05,-99,99,16),cyl('x',-48,-19,2.7,-99,99,16),cyl('y',0,ZF_,1.6,-99,0,14),cyl('z',0,-40.2,4.05,8,99,24)));
  P('mmu-selector','הבורר','Selector body',{d:[0,-1,.0],k:40},[[selB,m]],[Mx(sx,0,0)]);
  P('mmu-sel-nut','אום טרפזי לבורר','Selector trapezoidal nut',{d:[-1,0,0],k:41},[[U(cyl('x',-48,-3,6.5,-12,0,24),cyl('x',-48,-3,11,-15.6,-12.02,28)).subtract(U(cyl('x',-48,-3,4.05,-99,99,16),...sg.map(s=>cyl('x',-48+8*s,-3,1.6,-99,99,10)))),'gold']],[Mx(sx,0,0)]);
  S('mmu-sel-nut-screw','בורג אום הבורר','Selector nut screw','M3*10',L(sg.map(s=>[[X(-15.6),-48+8*s,-3],[-1,0,0]])),{parent:'mmu-sel-nut'});
  P('mmu-bush','תותב מוט','Bushing, 5 x 6 x 25',{d:[1,0,0],k:42,spec:'5x6x25 mm'},[[tube('x',0,0,3,2.52,-10,15,18),'gold']],[Mx(sx,-48,16)]);
  P('mmu-sel-plate','לוח קדמי לבורר','Selector front plate',{d:[0,-1,0],k:44},[[rbox(-7.5,7.5,-65.5,-61.05,-12,22,1.6,.8,'y').subtract(cyl('y',0,ZF_,2.5,-99,0,16)),accent]],[Mx(sx,0,0)]);
  S('mmu-sel-plate-screw','בורג לוח קדמי','Selector front plate screw','M3*10',L([-7,17].map(z=>[[X(0),-65.5,z],[0,-1,0]])),{parent:'mmu-sel-plate'});
  nuts('mmu-sel-plate-nut','M3nS','לוח קדמי','Selector front plate',L([-7,17].map(z=>[[X(0),-58.6,z],[0,1,0]])),{parent:'mmu-selector',d:[1,0,0],k:43});
  P('mmu-fitting','מחבר מהיר M5-4','M5-4 push fitting',{d:[0,-1,0],k:48,spec:'M5-4'},[[U(cyl('y',0,ZF_,2.45,-65.4,-61.2,12),cyl('y',0,ZF_,4,-69.5,-65.55,6),tube('y',0,ZF_,3.9,2.1,-75,-69.5,18)).subtract(cyl('y',0,ZF_,2.05,-99,-66,14)),'steel']],[Mx(sx,0,0)]);
  P('mmu-finda','חיישן SuperFINDA','SuperFINDA sensor',{d:[0,0,1],k:46},[[U(cyl('z',0,-40.2,3.95,9.6,47,24,.3),cyl('z',0,-40.2,3.2,46.9,52,20,.6)),'steel'],[cyl('z',0,-40.2,2.4,51.9,57,14,.5),'black']],[Mx(sx,0,0)]);
  P('mmu-ball','כדור פלדה','Steel ball under the sensor',{d:[0,0,-1],k:47},[[sph(0,-40.2,ZF_+3.2,3.1,18),'zinc']],[Mx(sx,0,0)]);
  S('mmu-finda-screw','בורג חיישן','SuperFINDA screw','M3*10',L([[[X(16),-37,18],[1,0,0]]]),{parent:'mmu-selector'});
  nuts('mmu-finda-nut','M3nS','חיישן SuperFINDA','SuperFINDA',L([[[X(8.4),-37,18],[1,0,0]]]),{parent:'mmu-selector',d:[0,0,1],k:45});
  P('mmu-blade','להב חיתוך','Cutting blade',{d:[0,1,0],k:49},[[ext('y',cs([[-9,-6],[3,-6],[6,2],[-6,2]]),-28.2,-27.7),'steel']],[Mx(sx,0,0)]);
  P('mmu-blade-holder','מחזיק להב','Blade holder',{d:[1,0,0],k:50},[[rbox(16.1,20.4,-40,-28.6,-16,6,1.2,.4,'x'),m]],[Mx(sx,0,0)]);
  S('mmu-blade-screw','בורג מחזיק להב','Blade holder screw','M3*10',L([[[X(20.4),-34,-10],[1,0,0]]]),{parent:'mmu-blade-holder'});
  P('mmu-magnet','מגנט 10x6x2','Magnet, 10 x 6 x 2',{d:[0,0,-1],k:51,spec:'10x6x2 mm'},[[box(-5,5,-37,-31,-24.6,-22.6),'magnet']],[Mx(sx,0,0)]);
  // ---- idler: drum with five bearings, its body and motor
  const dz=24, ang=(i)=>(i-sel)*45*PI/180; const dr=(i)=>[12*Math.sin(ang(i)),-12*Math.cos(ang(i))];
  const drum=U(cyl('x',0,dz,17,-11,73,44,.6),cyl('x',0,dz,9.5,-19,-10.9,30)).subtract(U(cyl('x',0,dz,2.6,-99,99,14),...CH.flatMap((x,i)=>{ const [a,b]=dr(i); return [cyl('x',a,dz+b,8.8,x-3.4,x+3.4,24),cyl('x',a,dz+b,2.52,x-8,x+8,14)]; }),cyl('x',0,dz,8.1,66,99,26)));
  P('mmu-idler','תוף הלחץ','Idler drum',{d:[0,0,1],k:60,step:step},[[drum,accent]],at);
  P('mmu-idler-bearing','מסב לחץ 625','Idler bearing 625',{d:[0,0,1],k:62,spec:'625'},bearing(8,2.5,5),CH.map((x,i)=>mat(Mx(x-2.5,dr(i)[0],dz+dr(i)[1]),RZ(-PI/2))));
  P('mmu-idler-shaft','ציר מסב 5x16','Idler shaft, 5 x 16',{d:[0,0,1],k:61,spec:'5x16sh'},[[cyl('x',0,0,2.5,-7.9,7.9,16,.3),'steel']],CH.map((x,i)=>Mx(x,dr(i)[0],dz+dr(i)[1])));
  P('mmu-idler-center','מסב מרכזי לתוף','Idler end bearing 625',{d:[1,0,0],k:63,spec:'625'},bearing(8,2.5,5),[mat(Mx(67.6,0,dz),RZ(-PI/2))]);
  P('mmu-idler-cshaft','ציר מרכזי','Idler end shaft, 5 x 16',{d:[1,0,0],k:64,spec:'5x16sh'},[[cyl('x',0,dz,2.5,67.4,83.4,16,.3),'steel']],at);
  P('mmu-coupler','מצמד 5 מ"מ','Shaft coupler, 5 mm',{d:[-1,0,0],k:65},[[tube('x',0,dz,11,2.55,-22.6,-19.1,32).subtract(U(...[0,1,2,3].map(i=>cyl('x',7.8*Math.cos(i*PI/2),dz+7.8*Math.sin(i*PI/2),1.6,-99,0,10)))),'alu']],at);
  S('mmu-coupler-screw','בורג מצמד','Coupler screw','M3*10',L([0,1,2,3].map(i=>[[-22.6,7.8*Math.cos(i*PI/2),dz+7.8*Math.sin(i*PI/2)],[-1,0,0]])),{parent:'mmu-coupler'});
  S('mmu-coupler-grub','בורג עצירה למצמד','Coupler set screw','M4*5',L([[[-14.6,0,dz+9.4],[0,0,1]],[[-14.6,9.4,dz],[0,1,0]]]),{head:'grub',parent:'mmu-idler'});
  const ibs=cs([[-35.6,47],[-35.6,24.2],[-18,24.2],[-18,8.3],[18,8.3],[21,9],[36,34],[24,47]].map(([y,z])=>[z,y])), ibi=cs([[-33,44.4],[-33,26.6],[-17.6,26.6],[-17.6,5],[17.6,5],[17.6,20],[30,34],[22,44.4]].map(([y,z])=>[z,y]));
  const ear=(a,b)=>H(cyl('x',30,0,7.4,a,b,26),box(a,b,8,30,14,26)).subtract(box(a-1,b+1,-20,60,30,60));
  const ib=U(ext('x',ibs,-27,96).subtract(ext('x',ibi,-23.2,84)),...[[-32.4,-27.1],[96.1,101.4]].map(([a,b])=>ear(a,b)),box(-32.4,-26,8,30,20,30),box(95,101.4,8,30,20,30)).subtract(U(cyl('x',0,dz,11.6,-30,-10.9,30),cyl('x',0,dz,2.6,80,99,14),cyl('x',30,0,2.55,-99,150,14),box(-20,82,-19,19,0,8.4)));
  P('mmu-idler-body','גוף תוף הלחץ','Idler body',{d:[0,0,1],k:68},[[ib,m]],at);
  motor('mmu-motor-i','מנוע תוף הלחץ','Idler motor',{d:[-1,0,0],k:72},mat(Mx(-27.1,0,dz),RZ(-PI/2)),{len:34,shaft:16});
  S('mmu-motor-i-screw','בורג מנוע הלחץ','Idler motor screw','M3*10',L([[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[-23.2,a*15.5,dz+b*15.5],[1,0,0]])),{parent:'mmu-motor-i-front'});
  P('mmu-hinge','ציר גוף הלחץ, 5x16','Hinge shaft, 5 x 16',{d:[0,0,1],k:69,local:false,spec:'5x16sh'},[[cyl('x',30,0,2.5,-8,8,16,.3),'steel']],[Mx(-24.4,0,0),Mx(93.4,0,0)]);
  S('mmu-hinge-screw','בורג ציר','Hinge screw','M3*10',L([[[-29.8,30,7.2],[0,0,1]],[[98.8,30,7.2],[0,0,1]]]),{parent:'mmu-idler-body'});
  S('mmu-idler-spring-screw','בורג קפיץ לחץ','Idler tension screw','M3*30',L([[-20,-29.4,46.8],[89,-29.4,46.8]].map(p=>[p,[0,0,1]])),{parent:'mmu-idler-body'});
  P('mmu-idler-spring','קפיץ 15x5','Idler spring, 15 x 5 mm',{d:[0,0,1],k:70,spec:'15x5 mm'},spr(2.4,.4,14,7),[[-20,-29.4,33.4],[89,-29.4,33.4]].map(([x,y,z])=>mat(Mx(x,y,z),RX(PI/2))));
  // ---- electronics on top of the idler body
  P('mmu-board','לוח הבקרה של ה-MMU3','MMU3 control board',{d:[0,0,1],k:80},pcb(100,42,{holes:[[-46,-17],[46,-17],[0,17]],chips:[[-24,2,8,8,1.2],[4,2,8,8,1.2],[24,2,6,6,1],[-8,-8,6,6,1]],conns:[[-32,-14,11,6,7],[-14,-15,11,6,7],[6,-15,11,6,7],[30,-15,16,7,8]],blacks:[[47,8,6,8,3]],caps:[[-36,8,3.4,8],[36,8,3.4,8]],fill:26}),[mat(Mx(34,-8,48.2),RX(PI/2))]);
  P('mmu-pdboard','לוח PD','PD-board',{d:[0,0,1],k:81},pcb(8.6,20,{conns:[[0,-4,6,8,6]],chips:[[0,5,4,4,1]]}),[mat(Mx(-28+7,-8,48.2),RX(PI/2))]);
  S('mmu-board-screw','בורג לוח ה-MMU3','MMU3 board screw','M3*6',L([[-46,-17],[46,-17],[0,17]].map(([x,z])=>[[34+x,-8-z,49.8],[0,0,1]])),{parent:'mmu-board',head:'pan'});
  nuts('mmu-board-nut','M3n','לוח ה-MMU3','MMU3 board',L([[-46,-17],[46,-17],[0,17]].map(([x,z])=>[[34+x,-8-z,45.8],[0,0,1]])),{parent:'mmu-idler-body',d:[0,0,-1],k:67});
  const cov=ext('x',cs([[-35.6,47.1],[-35.6,56],[-30,62],[28,62],[35,55],[35,47.1]].map(([y,z])=>[z,y])),-27,96).subtract(U(ext('x',cs([[-33.6,40],[-33.6,55.4],[-29.2,60],[27.2,60],[33,54.2],[33,40]].map(([y,z])=>[z,y])),-25,94),...[...Array(7)].map((_,i)=>box(4+i*8,8+i*8,-14,16,55,70)),box(92,99,-12,-2,49,55)));
  P('mmu-cover','כיסוי האלקטרוניקה','Electronics cover',{d:[0,0,1],k:90},[[cov,m]],at);
  S('mmu-cover-screw','בורג כיסוי האלקטרוניקה','Electronics cover screw','M3*18',L([-16,86].map(x=>[[x,20,62],[0,0,1]])),{parent:'mmu-cover'});
  nuts('mmu-cover-nut','M3nS','כיסוי האלקטרוניקה','Electronics cover',L([-16,86].map(x=>[[x,20,45.9],[0,0,1]])),{parent:'mmu-idler-body',d:[0,0,-1],k:66});
  // label plate in front
  P('mmu-label','לוחית מספרי הערוצים','Label plate',{d:[0,-1,0],k:96},[[rbox(-27,96,-75.4,-72.6,-22,24,2,.6,'y').subtract(box(-10,80,-90,-60,-3,14)),m],[ext('y',CrossSection.union(['1','2','3','4','5'].map((c,i)=>word(c,6,1.1).translate([CH[i]-2,-13]))),-75.9,-75.41),'white']],at);
  S('mmu-label-screw','בורג לוחית','Label plate screw','M3*10',L([-21,90].map(x=>[[x,-75.4,-9],[0,-1,0]])),{parent:'mmu-label'});
  P('mmu-zip','אזיקון כבלים','Zip tie',{d:[1,0,0],k:97},[[zipGeom(3),'black']],[mat(Mx(104,-24,30),RX(.6)),mat(Mx(108,10,28),RX(.6)),mat(Mx(-34,16,46),RZ(PI/2)),mat(Mx(30,37,52),RX(0))]);
  return {tubeOut:new THREE.Vector3(sx,-75,ZF_).applyMatrix4(M).toArray(),tubesIn:CH.map(x=>new THREE.Vector3(x,53,ZF_).applyMatrix4(M).toArray()),findaCable:new THREE.Vector3(sx,-40.2,57).applyMatrix4(M).toArray(),pt:(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(M).toArray()};
};
