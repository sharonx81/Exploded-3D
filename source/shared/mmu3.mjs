// Original Prusa MMU3: five-filament unit, plus the cassette buffer of the CORE One kit.
// mmu3(M,{asm:['mmu','idl'],step:[a,b],src:['key'],tubes:false}) - M places the local frame; local: +X right, +Y up, +Z front, origin under the middle of the pulley body.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,sph,CrossSection,T,RX,RY,RZ,mat,place,THREE } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { motor,bearing,pcb,leadScrew } from '../engine/std.mjs';
import { word } from './core1/g.mjs';
const PI=Math.PI, V=(v)=>new THREE.Vector3(...v);
export const pitch=14, slots5=[-2,-1,0,1,2].map(i=>i*pitch);
const nutS=()=>[[ext('y',rect(-2.75,2.75,-2.75,2.75).subtract(circ(0,0,1.55,10)),0,1.8),'zinc']], nutH=()=>[[ext('y',CrossSection.circle(3.15,6).subtract(circ(0,0,1.55,10)),0,2.4),'zinc']];
export const collet=()=>[[tube('y',0,0,3.7,2.1,0,2.4,16).add(tube('y',0,0,2.9,2.1,-6,.1,16)).subtract(box(-.4,.4,-7,-2,-5,5)),'black']];
export function mmu3(M,o={}){ const [a1,a2]=o.asm||['mmu','idl'], [s1,s2]=o.step||[1,2], src=o.src||['mkit'], pm=o.mat||'pblack';
  const D=(d)=>V(d).transformDirection(M).toArray(), w=(L)=>L.map(([p,q,s])=>[V(p).applyMatrix4(M).toArray(),D(q),s||0]);
  const Q=(id,he,en,d,k,b,at=[T(0,0,0)],e={})=>P('mmu-'+id,he,en,{d:D(d),k,...e},b,at.map(m=>mat(M,m))), Z=(id,he,en,sp,L,e={})=>S('mmu-'+id,he,en,sp,w(L),{m:'zinc',...e,...(e.parent?{parent:'mmu-'+e.parent}:{})});
  if(!o.noAsm){ asm(a1,'MMU3: גלגלות ובורר'); asm(a2,'MMU3: idler ובקרה'); }
  ctx({asm:a1,step:s1,src});
  const py=26, zs=50, ye=20, ze=-46; // pulley axis height, selector axis z, hinge
  // ---- pulley body
  let b=U(rbox(-66,66,0,6,-54,72,3,.6),rbox(-66,-58,0,52,20,72,3,.5,'x'),rbox(58,66,0,54,20,72,3,.5,'x'),rbox(-66,66,5.9,30,-16,20,2,.6),rbox(-66,66,5.9,17,-40,-15.9,2,.6),rbox(-66,-58,5.9,30,-22,24,2,.3,'x'),rbox(58,66,5.9,47,-22,24,2,.3,'x'),...[-1,1].map(a=>H(rbox(Math.min(a*46,a*57),Math.max(a*46,a*57),4,10,-52,-36,1,0),cyl('x',ye,ze,11,Math.min(a*46,a*57),Math.max(a*46,a*57),28))));
  b=b.subtract(U(cyl('x',py,0,6.4,-57,59,24),box(-57,57,py,40,-6.4,6.4),cyl('x',py,0,11.4,57,70,28),cyl('x',py,zs,11.4,57,70,28),cyl('x',py,0,8.05,-62.2,-57,24),cyl('x',py,zs+15,2.55,-70,70,14),cyl('x',py,zs-15,2.55,-70,70,14),
    ...slots5.map(x=>cyl('z',x,py+5.6,1.3,-60,30,10)),...slots5.map(x=>box(x-5,x+5,16,40,8,11)),...[-42,-21,0,21,42].flatMap(x=>[-28,-6].map(z=>box(x-7,x+7,-1,1.2,z-7,z+7))),...[-42,-21,0,21,42].map(x=>box(x-7,x+7,-1,1.2,16,30)),...[-1,1].map(a=>cyl('x',ye,ze,8.05,Math.min(a*52,a*70),Math.max(a*52,a*70),26)),...[-1,1].map(a=>cyl('x',ye,ze,2.55,Math.min(a*40,a*70),Math.max(a*40,a*70),14))));
  Q('pulley-body','גוף הגלגלות','Pulley body',[0,0,0],0,[b,pm]);
  const b625=bearing(8,2.5,5), RXx=RZ(-PI/2);
  Q('pb-bearing','מסב 625 בגוף הגלגלות','Bearing 625, pulley body',[-1,0,0],10,b625,[mat(T(-62,py,0),RXx),mat(T(-57,ye,ze),RXx),mat(T(52,ye,ze),RXx)]);
  Q('ptfe-front','צינור PTFE 19 מ״מ','PTFE tube 19 mm',[0,0,1],12,[tube('z',0,py+5.6,2,1.05,6.6,25.3,10),'ptfe'],slots5.map(x=>T(x,0,0)));
  Q('ptfe-holder','מחזיק צינורות PTFE קדמי','Front PTFE holder',[0,0,1],14,[rbox(-40,40,24,38,20.05,25,2,.5,'z').subtract(U(slots5.map(x=>cyl('z',x,py+5.6,2.05,0,40,12)))),pm]);
  Z('ptfe-holder-screw','בורג מחזיק הצינורות','Front PTFE holder screw','M3*10',[-21,-7,7,21].map(x=>[[x,27.6,25],[0,0,1]]),{parent:'ptfe-holder'});
  Q('ptfe-holder-nut','אום M3nS של מחזיק הצינורות','M3nS nut, PTFE holder',[0,1,0],13,nutS(),[-21,-7,7,21].map(x=>mat(T(x,27.6,17),RX(PI/2))));
  Q('collet-holder','מחזיק קולטים','Collet holder',[0,.4,-1],16,[rbox(-40,40,17.05,38,-32,-16.05,2,.6).subtract(U(slots5.map(x=>cyl('z',x,py+5.6,2.95,-60,-20,14)))),pm]);
  Q('collet','קולט שחור','Collet',[0,0,-1],20,collet(),slots5.map(x=>mat(T(x,py+5.6,-32),RX(-PI/2))));
  Z('collet-holder-screw','בורג מחזיק הקולטים','Collet holder screw','M3*10',[-21,21].map(x=>[[x,25.4,-24],[0,1,0]]),{parent:'collet-holder',access:14});
  Q('collet-nut','אום M3n של מחזיק הקולטים','M3n nut, collet holder',[0,-1,0],15,nutH(),[-21,21].map(x=>T(x,11,-24)));
  const G2=(id,he,en,M1,ex)=>motor('mmu-'+id,he,en,{asm:ex.a||a1,step:ex.s||s1,src,d:D(ex.d),k:ex.k},mat(M,M1),{len:ex.len||34,shaft:ex.sh});
  G2('pulley-motor','מנוע הגלגלות','Pulley motor',mat(T(66.05,py,0),RZ(PI/2)),{d:[1,0,0],k:22,sh:127});
  Q('pulley','גלגלת אחיזה','Pulley',[0,1,0],24,[U(gear('x',py,0,4.6,16,-3.8,1.4,2.52,.5),tube('x',py,0,5,2.52,1.38,5.6,18)),'steel'],slots5.map(x=>T(x,0,0)));
  Z('pulley-grub','בורג נעילת גלגלת','Pulley grub screw','M3*3',slots5.map(x=>[[x+3.6,py+5,0],[0,1,0]]),{parent:'pulley',head:'grub',specBasis:'est'});
  Z('pulley-motor-screw','בורג מנוע הגלגלות','Pulley motor screw','M3*10',[[15.5,15.5],[-15.5,15.5],[-15.5,-15.5]].map(([y,z])=>[[58,py+y,z],[-1,0,0]]),{parent:'pulley-body'});
  // ---- selector on two rods and a trapezoid screw
  G2('selector-motor','מנוע הבורר','Selector motor',mat(T(66.05,py,zs),RZ(PI/2)),{d:[1,0,.4],k:26,sh:3});
  Q('selector-screw','מוט הברגה של הבורר','Selector lead screw',[1,0,0],27,[leadScrew(4,3.1,118,{p:4}),'steel'],[mat(T(66.05,py,zs),RZ(PI/2))],{basis:'photo'});
  Z('selector-motor-screw','בורג מנוע הבורר','Selector motor screw','M3*10',[[15.5,-15.5],[15.5,15.5],[-15.5,15.5]].map(([y,z])=>[[58,py+y,zs+z],[-1,0,0]]),{parent:'pulley-body'});
  Q('selector-rod','מוט חלק 5x120','Shaft 5x120',[-1,0,0],28,[cyl('x',py,0,2.5,-60,60,16,.3),'steel'],[T(0,0,zs+15),T(0,0,zs-15)]);
  Q('rod-nut','אום M3nS בגוף הגלגלות','M3nS nut, pulley body',[0,1,0],11,nutS(),[T(62,48,35),T(62,48,65),T(62,43,16),T(-20,24,12)]);
  const sx=-28; let sel=U(rbox(sx-13,sx+13,8,46,zs-21,zs+19,2,.6,'x'),rbox(sx-9,sx+9,44,62,zs-19,zs-3,2,.5,'y')).subtract(U(cyl('x',py,zs,5.2,-99,99,24),cyl('x',py,zs+15,3.05,-99,99,16),cyl('x',py,zs-15,3.05,-99,99,16),cyl('z',sx,py+5.6,1.5,0,99,12),cyl('y',sx,zs-11,4.05,34,70,20),cyl('y',sx,zs-11,3.4,py+3,36,16),box(sx-20,sx-9,py+2,py+12,zs-15,zs-6)));
  Q('selector','הבורר','Selector',[0,0,1],40,[sel,pm]);
  Q('selector-magnet','מגנט 10x6x2 בבורר','Magnet 10x6x2, selector',[0,-1,0],41,[box(sx-3,sx+3,py-1.4,py+.6,zs-16,zs-6),'zinc']); Q('selector-ball','כדור פלדה מגנטי','Magnetic steel ball',[0,1,0],42,[sph(sx,py+6.4,zs-11,3.2,14),'steel']);
  Q('trap-nut','אום טרפזית של הבורר','Trapeze nut',[1,0,0],43,[U(tube('x',py,zs,11,4.05,sx+13.05,sx+17,28),tube('x',py,zs,5.1,4.05,sx-6,sx+13.1,20),tube('x',py,zs,5.1,4.05,sx+16.9,sx+22,20)),'dark']);
  Z('trap-nut-screw','בורג האום הטרפזית','Trapeze nut screw','M3*10',[[8,0],[-8,0]].map(([y,z])=>[[sx+17,py+y,zs+z],[1,0,0]]),{parent:'trap-nut'});
  Q('selector-bushing','תותב ברונזה 5x6x25','Bushing tube 5x6x25',[-1,0,0],44,[tube('x',py,0,3,2.52,sx-12.5,sx+12.5,18),'gold'],[T(0,0,zs+15),T(0,0,zs-15)]);
  Q('selector-plate','לוחית קדמית של הבורר','Selector front plate',[0,0,1],46,[[rbox(sx-11,sx+11,16,46,zs+19.05,zs+23,1.6,.4,'z').subtract(cyl('z',sx,py+5.6,3.6,0,99,18)),pm],[tube('z',sx,py+5.6,3.55,1.1,zs+18,zs+23.6,18),'gold']]);
  Z('selector-plate-screw','בורג הלוחית הקדמית','Front plate screw','M3*10',[[sx,42.6],[sx,19.6]].map(([x,y])=>[[x,y,zs+23],[0,0,1]]),{parent:'selector-plate'});
  Q('finda','חיישן SuperFINDA','SuperFINDA sensor',[0,1,0],48,[[cyl('y',sx,zs-11,3.95,36.2,74,20,.3),'zinc'],[cyl('y',sx,zs-11,2.6,74.02,80,14,.6),'black']]);
  Z('finda-screw','בורג החיישן','SuperFINDA screw','M3*10',[[[sx+9,55,zs-11],[1,0,0]]],{parent:'finda'});
  Q('blade','להב הבורר','Selector blade',[0,0,-1],50,[cs([[0,0],[9,3],[9,13],[0,10]]).extrude(.5),'steel'],[T(sx+.1,py-1,zs-21.6),mat(T(sx-.1,py-1,zs-21.1),RY(PI))]);
  Q('blade-holder','מחזיק להבים','Blade holder',[0,0,-1],52,[rbox(sx-11,sx+11,py-3,py+15,zs-24.6,zs-21.65,1.4,.3,'z').subtract(cyl('z',sx,py+5.6,1.5,0,99,10)),pm]);
  Z('blade-holder-screw','בורג מחזיק הלהבים','Blade holder screw','M3*10',[[[sx+6,py+12,zs-24.6],[0,0,-1]]],{parent:'blade-holder'});
  Q('selector-nut','אום M3nS בבורר','M3nS nut, selector',[-1,0,0],45,nutS(),[mat(T(sx,42.6,zs+13),RX(PI/2)),mat(T(sx,19.6,zs+13),RX(PI/2)),mat(T(sx+5,55,zs-11),RZ(PI/2)),mat(T(sx+6,py+12,zs-18),RX(PI/2)),mat(T(sx+8,py+8,zs),RZ(PI/2))]);
  Q('label-plate','לוחית ממוספרת','Label plate',[0,0,1],56,[[rbox(-66,66,-1,16,72.05,75,2,.4,'z').subtract(U(cyl('z',-60,8,1.7,0,99,10),cyl('z',60,8,1.7,0,99,10))),pm],[U(...slots5.map((x,i)=>ext('z',word(String(i+1),4.4,.9),74.9,75.3).translate([x-1.4,9,0])),ext('z',word('MMU3',5,1.1),74.9,75.3).translate([-9,1.6,0])),'label']]);
  Z('label-screw','בורג הלוחית הממוספרת','Label plate screw','M3*8',[-60,60].map(x=>[[x,8,75],[0,0,1]]),{parent:'label-plate'});
  Q('fitting','מחבר M5-4','Fitting M5-4',[0,0,1],58,[[tube('z',sx,py+5.6,2.4,1.1,zs+20,zs+24,14).add(ext('z',CrossSection.circle(4.6,6).translate([sx,py+5.6]).subtract(circ(sx,py+5.6,2.1,12)),zs+23.7,zs+30)),'zinc'],[tube('z',sx,py+5.6,4,2.1,zs+30.02,zs+33.6,16),'black']]);
  // ================= idler body on its hinge, closed
  ctx({asm:a2,step:s2,src}); const yi=py+22, wall=6;
  let ib=U(rbox(-66,66,yi-3,yi+17,-22,22,3,.8),...[-1,1].map(a=>H(rbox(Math.min(a*58.2,a*66),Math.max(a*58.2,a*66),yi-3,yi+8,-22,-8,2,.3,'x'),cyl('x',ye,ze,9,Math.min(a*58.2,a*66),Math.max(a*58.2,a*66),26))),rbox(-60,-48,yi+2,yi+17,18,30,2,.4),rbox(48,60,yi+2,yi+17,18,30,2,.4));
  ib=ib.subtract(U(cyl('x',yi,0,14.2,-57.9,58,40),box(-57.9,58,yi-9,yi,-14.2,14.2),cyl('x',yi,0,11.6,-70,-57,28),cyl('x',yi,0,2.55,50,70,14),cyl('y',-54,25,1.8,0,99,12),cyl('y',54,25,1.8,0,99,12),cyl('y',-54,25,3.1,yi+7,99,16),cyl('y',54,25,3.1,yi+7,99,16),...[-1,1].map(a=>cyl('x',ye,ze,2.55,Math.min(a*50,a*70),Math.max(a*50,a*70),14))));
  Q('idler-body','גוף ה-idler','Idler body',[0,0,0],0,[ib,pm]);
  let dr=cyl('x',yi,0,11,-45,46,40,.6); const ang=[-60,-30,0,30,60].map(q=>q*PI/180), bp=slots5.map((x,i)=>[x,yi-Math.cos(ang[i])*7.6,Math.sin(ang[i])*7.6]);
  dr=dr.subtract(U(...bp.map(([x,y,z])=>cyl('x',y,z,8.4,x-2.9,x+2.9,26)),cyl('x',yi,0,8.05,41,50,26),cyl('x',yi,0,6.1,-46,-33,24)));
  Q('idler','תוף ה-idler','Idler drum',[0,-1,0],10,[dr,pm]);
  Q('idler-bearing','מסב 625 בתוף','Bearing 625, idler',[0,-1,0],14,b625,bp.map(([x,y,z])=>mat(T(x-2.5,y,z),RXx)).concat([mat(T(41,yi,0),RXx)]));
  Q('idler-shaft','ציר 5x16','Shaft 5x16',[1,0,0],15,[cyl('x',0,0,2.48,-8,8,14,.3),'steel'],[...bp.map(p=>T(...p)),T(52,yi,0),T(-58,ye,ze),T(58,ye,ze)]);
  Q('coupler','מצמד מתכת 5 מ״מ','Coupler 5 mm',[-1,0,0],12,[tube('x',yi,0,6,2.52,-51,-33.1,24).add(tube('x',yi,0,10,5.9,-49,-45.05,28)),'steel']);
  Z('coupler-screw','בורג המצמד','Coupler screw','M3*10',[45,135,225,315].map(q=>[[-49,yi+8*Math.cos(q*PI/180),8*Math.sin(q*PI/180)],[-1,0,0]]),{parent:'coupler'});
  Z('coupler-grub','בורג נעילת המצמד','Coupler grub screw','M4*5',[[[-38,yi+6,0],[0,1,0]],[[-38,yi-6,0],[0,-1,0]]],{parent:'coupler',head:'grub',m:'blackox'});
  G2('idler-motor','מנוע ה-idler','Idler motor',mat(T(-66.05,yi,0),RZ(-PI/2)),{a:a2,s:s2,d:[-1,0,0],k:22,sh:20});
  Z('idler-motor-screw','בורג מנוע ה-idler','Idler motor screw','M3*10',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([p,q])=>[[-58,yi+p*15.5,q*15.5],[1,0,0]]),{parent:'idler-body'});
  Z('idler-shaft-screw','בורג נעילת הציר','Shaft lock screw','M3*10',[[[62,yi+17,4],[0,1,0]],[[62,yi+8,-15],[0,1,0]],[[-62,yi+8,-15],[0,1,0]]],{parent:'idler-body',access:12});
  Q('stopper','מעצור סיליקון','Silicone stopper',[0,1,0],16,[cyl('y',30,-12,2.6,yi+8,yi+16.6,14,.5),'rubber']);
  Q('idler-nut','אום M3nS בגוף ה-idler','M3nS nut, idler body',[0,1,0],17,nutS(),[mat(T(60,yi+4,17),RZ(PI/2)),T(0,yi+13,18)]);
  Q('tension-spring','קפיץ 15x5','Spring 15x5',[0,1,0],24,[spring('y',0,0,2.4,.45,yi+.2,yi+7,5),'zinc'],[T(-54,0,25),T(54,0,25)]);
  Z('tension-screw','בורג מתיחת ה-idler','Idler tension screw','M3*30',[-54,54].map(x=>[[x,yi+12,25],[0,1,0]]),{parent:'idler-body',access:6});
  // electronics on top
  const y3=yi+17.05, ec=cs([[-62,-24],[62,-24],[62,10],[50,24],[-50,24],[-62,10]]);
  Q('ele-cover','מכסה האלקטרוניקה','Electronics cover',[0,1,0],40,[cham('y',ec,y3,y3+21,0,2.4).subtract(U(ext('y',ec.offset(-2.2),y3-1,y3+18.6),...[-1,0,1].map(i=>cyl('z',-6+i*13,y3+10,2.6,18,30,14)),...[...Array(5)].map((_,i)=>cyl('z',18+i*7,y3+10,1.6,18,30,10)),box(-56,56,y3+3,y3+17,-26,-20),...[...Array(6)].map((_,i)=>ext('y',stad([22+i*5,-10],[28+i*5,6],1.2,8),y3+15,y3+30)))),pm]);
  const hb=[[-46,-14],[2,14],[46,-14]];
  Q('board','לוח הבקרה של MMU3','MMU control board',[0,-1,0],42,pcb(108,38,{blacks:[[-44,-14,14,7,8],[-27,-14,14,7,8],[-10,-14,14,7,8],[7,-14,14,7,8],[24,-14,14,7,8]],chips:[[14,4,9,9,1.4],[-34,2,6,6,1.2],[-18,2,6,6,1.2],[-2,2,6,6,1.2]],caps:[[-42,6,3.4,7],[-26,12,3.4,7]],tall:[[40,6,8,6,3]],holes:hb.map(([x,z])=>[-x,z]),fill:24}),[mat(T(0,y3+17,0),RZ(PI))]);
  Z('board-screw','בורג לוח הבקרה','Control board screw','M3*6',hb.map(([x,z])=>[[x,y3+15.3,z],[0,-1,0]]),{parent:'board'});
  Q('board-nut','אום M3n של לוח הבקרה','M3n nut, control board',[0,1,0],44,nutH(),hb.map(([x,z])=>T(x,y3+18.7,z)));
  Q('pd-board','לוח PD','PD board add-on',[0,-.3,-1],46,pcb(26,20,{conns:[[-6,-5,12,6,5]],chips:[[5,4,6,6,1.4]],fill:5}),[T(42,y3+2,-15)]);
  Q('pd-cover','מכסה לוח PD','PD board cover',[0,-.3,-1],48,[rbox(28,57,y3+.1,y3+1.9,-27,-4,2,.2).add(box(28,29.6,y3+.1,y3+9,-27,-6)).add(box(55.4,57,y3+.1,y3+9,-27,-6)),pm]);
  Z('ele-screw','בורג מכסה האלקטרוניקה','Electronics cover screw','M3*18',[-57,57].map(x=>[[x,y3+21,-18],[0,1,0]]),{parent:'ele-cover'});
  Q('led','נורית חיווי','Indicator LED',[0,0,1],45,[cyl('z',0,y3+10,1.5,20.5,24.4,10),'uigreen'],[...Array(5)].map((_,i)=>T(18+i*7,0,0)),{basis:'photo'}); Q('button','כפתור','Push button',[0,0,1],45,[cyl('z',0,y3+10,2.4,20,25.2,14,.3),'dark'],[-19,-6,7].map(x=>T(x,0,0)),{basis:'photo'});
  Q('cables','כבלי המנועים והחיישן','Motor and sensor cables',[0,.3,-1],60,[U(path([[sx,79.5,zs-11],[sx-4,y3+44,zs-6],[10,y3+34,30],[74,y3+14,22],[76,y3+4,-24],[40,y3+8,-34],[24,y3+9,-20]],1.7,{n:8}),path([[90,py+24,zs-2],[84,y3+6,20],[80,y3,-20],[44,y3+4,-34],[9,y3+9,-20]],1.4,{n:6}),path([[92,py+22,-3],[90,y3-4,-16],[78,y3-4,-30],[30,y3+2,-34],[-8,y3+9,-20]],1.4,{n:6}),path([[-92,yi+22,-3],[-90,y3+16,-20],[-70,y3+4,-34],[-50,y3+6,-32],[-44,y3+9,-20]],1.4,{n:6})),'braid']);
  Q('ziptie','אזיקון של יחידת MMU3','Zip tie, MMU3',[0,.3,-1],62,[tube('x',0,0,4.6,3.6,-1.3,1.3,12).add(box(-2,2,3.4,6.8,-2,2)),'black'],[T(66,y3+4,-28),T(30,y3+4,-34),T(-58,y3+5,-33),T(76,y3+9,-2)],{basis:'doc'});
  Q('sticker','מדבקת בטיחות','Safety sticker',[1,0,0],64,[box(100.06,100.3,py-8,py+8,-10,10),'yellow']);
  return {out:[sx,py+5.6,zs+33],back:slots5.map(x=>[x,py+5.6,-31]),cable:[24,y3+9,-26],top:y3+21};
}
// cassette buffer of the CORE One kit. Local: plates normal to X (position 1 at -X, against the printer), width along Z, top +Y, origin at the top middle of the segmenter
export function buffer(M,o={}){ const a1=o.asm||'buf', src=o.src||['mkit'], pm='pblack', D=(d)=>V(d).transformDirection(M).toArray(), w=(L)=>L.map(([p,q,s])=>[V(p).applyMatrix4(M).toArray(),D(q),s||0]);
  const Q=(id,he,en,d,k,b,at=[T(0,0,0)],e={})=>P('buf-'+id,he,en,{d:D(d),k,...e},b,at.map(m=>mat(M,m))), Z=(id,he,en,sp,L,e={})=>S('buf-'+id,he,en,sp,w(L),{m:'zinc',...e,...(e.parent?{parent:'buf-'+e.parent}:{})});
  if(!o.noAsm) asm(a1,'מאגר החוטים'); ctx({asm:a1,step:o.step||3,src}); const gp=15.5, X=[0,1,2,3,4,5].map(i=>(i-2.5)*gp), C=[0,1,2,3,4].map(i=>(i-2)*gp), yb=-196;
  const pl=cs([[-88,-6],[88,-6],[88,-44],[104,-60],[104,-100],[86,-118],[86,-160],[52,yb],[-52,yb],[-86,-160],[-86,-118],[-104,-100],[-104,-60],[-88,-44]]);
  Q('plate','לוחית מאגר','Buffer plate',[-1,0,0],10,[ext('x',pl,-.75,.75),'smokeblack'],X.map(x=>T(x,0,0)));
  Q('segmenter','מחלק','Segmenter',[0,0,0],0,[rbox(X[0]-6,X[5]+6,-14,0,-94,94,4,1).subtract(U(rbox(X[0]-1,X[5]+1,-20,9,-64,64,3,0),...X.map(x=>box(x-.8,x+.8,-20,-5.8,-90,90)))),pm]);
  Z('segmenter-screw','בורג המחלק','Segmenter screw','M3*30',[[-1,-84],[-1,84],[1,-84],[1,84]].map(([a,z])=>[[a*(X[5]+6),-9,z],[a,0,0]]),{parent:'segmenter'});
  Q('segmenter-nut','אום M3nS במחלק','M3nS nut, segmenter',[0,1,0],4,nutS(),[-84,84].flatMap(z=>[-6,6].map(x=>mat(T(x,-9,z),RZ(PI/2)))));
  Q('plate-holder','מחזיק לוחיות','Plate holder',[0,-1,0],14,[rbox(X[0]-3,X[5]+3,-6,6,-7,7,2,.6,'x').subtract(U(X.map(x=>box(x-.8,x+.8,-2,9,-9,9)))),pm],[[-52,yb,PI/9],[52,yb,-PI/9],[-86,-150,PI/2.4],[86,-150,-PI/2.4]].map(([z,y,q])=>mat(T(0,y,z),RX(-q))));
  const arm=(a)=>U(rbox(X[0]-3,X[5]+3,-92,-68,Math.min(a*100,a*108),Math.max(a*100,a*108),1.5,.4,'z'),H(rbox(X[0]-3,X[0]+3,-92,-68,Math.min(a*100,a*108),Math.max(a*100,a*108),1,0,'z'),rbox(X[0]-26,X[0]-22,-112,-48,Math.min(a*116,a*124),Math.max(a*116,a*124),1,0,'z')),rbox(X[0]-28,X[0]-22,-116,-44,Math.min(a*102,a*126),Math.max(a*102,a*126),1.5,.4,'x')).subtract(U(X.map(x=>box(x-.8,x+.8,-99,-60,Math.min(a*90,a*105),Math.max(a*90,a*105))),...[-103,-91.5,-80,-68.5,-57].map(y=>box(X[0]-40,X[0]-10,y+1.6,y+9,Math.min(a*111,a*120),Math.max(a*111,a*120)))));
  Q('holder-l','מחזיק עם מגנטים, שמאל','Plate holder L',[-.2,0,1],16,[arm(1),pm]); Q('holder-r','מחזיק עם מגנטים, ימין','Plate holder R',[-.2,0,-1],16,[arm(-1),pm]);
  Q('magnet','מגנט 20x6x2','Magnet 20x6x2',[-1,0,0],18,[rbox(X[0]-30.05,X[0]-28.05,-3,3,-10,10,.4,0,'x'),'zinc'],[-1,1].flatMap(a=>[-109,-97.5,-86,-74,-62.5,-51].map(y=>T(0,y,a*114))));
  // five cassettes: two halves, a wheel on a bearing, two collets
  const yc=-30, R=54; const half=(s)=>{ const g=CrossSection.union([circ(0,yc,R,56),rect(-30,30,yc+20,34,8)]).add(CrossSection.union([-1,1].map(a=>cs([[a*50,yc+14],[a*70,yc+36],[a*74,24],[a*66,28],[a*60,yc+42],[a*42,yc+30]])))).subtract(CrossSection.union([...[0,1,2,3,4,5].map(i=>cs([[12,-5],[43,-19],[43,19],[12,5]]).rotate(i*60+30).translate([0,yc])),circ(0,yc,1.5,10)]));
    let q=ext('x',g,s<0?-5.6:.02,s<0?-.02:5.6).subtract(U(ext('x',circ(0,yc,47,48).subtract(circ(0,yc,5,16)),-3.6,3.6),...[-1,1].map(a=>path([[0,40,a*16],[0,14,a*24],[0,-8,a*36],[0,yc-2,a*46]],1.7,{n:8})),...[-1,1].map(a=>cyl('y',0,a*16,3,28,40,14)))); return q; };
  Q('half-a','חצי קלטת, צד א','Buffer segment A',[-1,1,0],30,[half(-1),pm],C.map(x=>T(x,0,0))); Q('half-b','חצי קלטת, צד ב','Buffer segment B',[1,1,0],30,[half(1),pm],C.map(x=>T(x,0,0)));
  Q('wheel','גלגל הקלטת','Buffer wheel',[0,1,0],32,[ext('x',circ(0,yc,46,48).subtract(CrossSection.union([circ(0,yc,4.05,20),...[0,1,2,3,4,5].map(i=>cs([[10,-3],[40,-18],[40,18],[10,3]]).rotate(i*60).translate([0,yc]))])),-2.6,2.6),'dark'],C.map(x=>T(x,0,0)));
  Q('wheel-bearing','מסב 693 בקלטת','Bearing 693 2RS',[0,1,0],33,bearing(4,1.5,4),C.map(x=>mat(T(x-2,yc,0),RZ(-PI/2)))); Q('wheel-shaft','ציר 2.9x8.5','Shaft 2.9x8.5',[0,1,0],34,[cyl('x',yc,0,1.45,-4.2,4.2,12,.2),'steel'],C.map(x=>T(x,0,0)));
  const sp=[[24,-24],[24,24],[yc-51,0],[yc+20,50.4]]; Z('cassette-screw','בורג קלטת','Cassette screw','M3*6',C.flatMap(x=>sp.map(([y,z])=>[[x+5.6,y,z],[1,0,0]]).concat([[[x-5.6,yc+20,-50.4],[-1,0,0]]])),{parent:'half-b'});
  Q('cassette-nut','אום M3n בקלטת','M3n nut, cassette',[-1,1,0],31,nutH(),C.flatMap(x=>sp.slice(0,3).map(([y,z])=>mat(T(x-3.4,y,z),RZ(-PI/2)))));
  Q('collet','קולט בקלטת','Collet, cassette',[0,1,0],36,collet(),C.flatMap(x=>[-16,16].map(z=>T(x,34,z))));
  return {inp:C.map(x=>[x,36,-16]),out:C.map(x=>[x,36,16])};
}
