// Nextruder of the CORE One: planetary extruder, heatsink, hotend, LoveBoard, print fan, swing arm
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,sph,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,bearing,fan,blower,pcb,loc } from '../../engine/std.mjs';
import { sqNut,nyloc,hexNut,pancake,word } from './g.mjs';
const PI=Math.PI;
export function head(G,o={}){ const {ZG,NY,py}=G, SR=o.src||{}, s=[SR.nx||'nx'], h=(z)=>ZG+z, xP=7, yP=py+22, yF=py-22, yB=py-12;
  const B=(x0,x1,y0,y1,z0,z1)=>box(x0,x1,y0,y1,h(z0),h(z1)), R=(x0,x1,y0,y1,z0,z1,...q)=>rbox(x0,x1,y0,y1,h(z0),h(z1),...q);
  asm('head','אקסטרודר Nextruder'); ctx({asm:'head',step:10,src:s});
  const crn=[[-1,1],[1,1],[1,-1],[-1,-1]].map(([a,b])=>[xP+a*17.4,yP+b*17.4]);
  // heatsink: gearbox plate above, finned block with spiral slots below
  let hs=U(R(xP-21,xP+21,yP-21,yP+21,-10,8,3,.6,'z'),R(xP-21,xP+21,yF-20.5,yP-18,-10,6,2,.6,'z'),R(-17,-9,yP+12,yP+26,-8,8,1.5,.4,'z'));
  hs=hs.subtract(U(cyl('z',xP,yP,10.6,h(-20),h(20),32),cyl('y',0,h(0),2.1,0,yP+40,16),...crn.map(([x,y])=>cyl('z',x,y,1.4,h(-20),h(20),10)),
    ...[0,60,120,180,240,300].map(q=>U(...[8.5,12.5,16.5].map((r,i)=>{ const L=[]; for(let j=0;j<=5;j++){ const t=(q+i*16+j*8)*PI/180; L.push([xP+r*Math.cos(t),yF+r*Math.sin(t)]); } return ext('z',CrossSection.union(L.slice(1).map((p,j)=>stad(L[j],p,1.05,8))),h(-3),h(7)); }))),
    cyl('y',0,h(0),4.05,0,yF-8,20),B(-30,xP-15,yP-8,yP+9,-1,20)));
  P('heatsink','גוף קירור מאלומיניום','Heatsink',{d:[0,0,0],k:0},[hs,'blackox']);
  pancake('e-motor','מנוע האקסטרודר','Extruder motor',{asm:'head',step:10,src:s,d:[0,0,-1],k:10},mat(T(xP,yP,h(-10.05)),RX(PI/2)),{len:21.9,shaft:20});
  P('e-shim','דסקית 5x10x0.1','Spacer 5x10x0.1',{d:[0,0,1],k:4},[tube('z',xP,yP,5,2.6,h(-7.9),h(-7.6),18),'zinc']);
  P('main-plate','לוחית ראשית','Main plate',{d:[0,0,1],k:8},[R(xP-21,xP+21,yP-21,yP+21,8.02,12,3,.3,'z').subtract(U(cyl('z',xP,yP,12.2,h(0),h(20),32),...crn.map(([x,y])=>cyl('z',x,y,1.7,h(0),h(20),10)),B(xP-30,xP-15.6,yP-9,yP+9,0,20))),'pblack']);
  const ring=ext('z',rect(xP-21,xP+21,yP-21,yP+21,3),h(12.02),h(24)).subtract(U(gear('z',xP,yP,17.2,50,h(11),h(25),0,1.1),...crn.map(([x,y])=>cyl('z',x,y,1.7,h(0),h(30),10))));
  P('pg-ring','טבעת הגיר הפלנטרי','PG ring',{d:[0,0,1],k:14},[ring,'gold']);
  P('pg-carrier','נושא הגלגלים הפלנטריים','Planet carrier with drive gear',{d:[0,0,1],k:10},[[U(tube('z',xP,yP,11.6,3,h(9),h(13.4),32),cyl('z',xP,yP+9.2,2,h(13),h(23),12),cyl('z',xP,yP-9.2,2,h(13),h(23),12)),'steel'],[gear('z',xP,yP,5.6,20,h(-5.5),h(8.98),2.7,.7),'steel']]);
  P('pg-planet','גלגל פלנטרי','Planet gear',{d:[0,0,1],k:12},[gear('z',0,0,7.4,22,h(13.45),h(22.4),2.05,1),'steel'],[T(xP,yP+9.2,0),T(xP,yP-9.2,0)]);
  P('pg-sun','גלגל שמש על ציר המנוע','Sun gear',{d:[0,0,1],k:13,basis:'est'},[gear('z',xP,yP,2.95,9,h(10),h(22),2.52,.35),'zinc']);
  P('pg-bearing','מסב תיבת ההילוכים','Gearbox bearing',{d:[0,0,1],k:16,basis:'photo'},bearing(7,3,3.6),[mat(T(xP,yP,h(24.2)),RX(PI/2))]);
  const FC=soft('z',rect(xP-21,xP+21,yP-21,yP+21,3,16),h(24.02),h(36),0,2.4).subtract(U(cyl('z',xP,yP,17,h(23),h(33.6),32),cyl('z',crn[3][0],crn[3][1],3.1,h(20),h(40),14)));
  P('front-case','מכסה קדמי של האקסטרודר','Front case',{d:[0,0,1],k:20},[[FC,'pblack'],...(o.badge||badge)(xP,yP,h(36))]);
  S('front-case-screw','בורג המכסה הקדמי','Front case screw','M3*25',crn.slice(0,3).map(([x,y])=>[[x,y,h(34.4)],[0,0,1]]),{parent:'front-case',m:'zinc'});
  S('idler-set-screw','בורג ציר של זרוע הלחיצה','Idler pivot set screw','M3*25',[[[crn[3][0],crn[3][1],h(25)],[0,0,1]]],{parent:'pg-ring',head:'grub',m:'zinc'});
  // idler lever, left
  const lev=(z0,z1)=>ext('z',CrossSection.hull([circ(crn[3][0],crn[3][1],4.4,16),circ(-13.5,yP-6,5.4,16)]).add(CrossSection.hull([circ(-13.5,yP-6,5.4,16),circ(-13,yP+8,5.2,16)])).add(CrossSection.hull([circ(-13,yP+8,5.2,16),circ(-28,yP+19,3.4,14)])).subtract(circ(crn[3][0],crn[3][1],2,12)),h(z0),h(z1));
  const brg=[[-9.2,yP-5.4],[-9.2,yP+4.4]];
  P('idler-a','זרוע לחיצה, חלק א','Idler lever A',{d:[-1,0,0],k:22},[lev(-6,-2.6).add(U(brg.map(([x,y])=>cyl('z',x,y,2.4,h(-2.7),h(-1.9),12)))).subtract(U(brg.map(([x,y])=>cyl('z',x,y,1.48,h(-5),h(0),12)))),'pblack']);
  P('idler-b','זרוע לחיצה, חלק ב','Idler lever B',{d:[-1,0,.5],k:26},[lev(3.2,7.4).add(ext('z',CrossSection.hull([circ(-15,yP-8,2.6,12),circ(-15.6,yP+9,2.6,12)]),h(-2.58),h(3.3))).subtract(U(brg.map(([x,y])=>cyl('z',x,y,4.3,h(-3),h(3.19),18)),...brg.map(([x,y])=>cyl('z',x,y,1.48,h(2),h(6),12)))),'pblack']);
  P('idler-bearing','מסב 693 2RS','Bearing 693 2RS',{d:[-1,0,0],k:24},bearing(4,1.5,4),brg.map(([x,y])=>mat(T(x,y,h(-1.8)),RX(PI/2))));
  P('idler-pin','פין 2.9x8.5','Pin 2.9x8.5',{d:[-1,0,0],k:25},[cyl('z',0,0,1.45,h(-4.4),h(4.1),12,.2),'steel'],brg.map(([x,y])=>T(x,y,0)));
  S('idler-screw','בורג זרוע הלחיצה','Idler lever screw','M3*6',[[[-20.6,yP+13.4,h(7.4)],[0,0,1]]],{parent:'idler-b',m:'zinc'});
  P('idler-tube','צינורית מרווח 13.2x3.8','Tubular spacer 13.2x3.8x0.35',{d:[0,0,1],k:27},[tube('z',crn[3][0],crn[3][1],1.95,1.58,h(-5.9),h(7.3),14),'zinc']);
  // tension: swivel, nut, two screws with springs through the ear of the heatsink
  const ys=yP+20.5, zt=[-4.6,4.6];
  P('idler-swivel','זרוע סובבת','Idler swivel',{d:[-1,.4,0],k:30},[H(cyl('z',-33,ys,3.6,h(-1.6),h(1.6),16),cyl('z',-24,ys+8,3.2,h(-1.6),h(1.6),16)).add(H(cyl('z',-24,ys+8,3.2,h(-1.6),h(1.6),16),cyl('z',-22,ys+11,2.6,h(-1.6),h(1.6),14))),'pblack'],[T(0,0,-9.6),T(0,0,9.6)]);
  P('idler-nut','אום המתיחה','Idler nut',{d:[-1,0,0],k:29},[R(-37,-29,ys-4,ys+4,-7.9,7.9,1.2,.3,'x').subtract(cyl('z',-33,ys,1.7,h(-20),h(20),12)),'pblack']);
  P('swivel-spacer','מרווח 6x3.1x8 בזרוע הסובבת','Spacer 6x3.1x8, swivel',{d:[-1,.4,0],k:31},[tube('z',-24,ys+8,3,1.55,h(-4),h(4),14),'zinc']);
  S('swivel-screw','בורג הזרוע הסובבת','Idler swivel screw','M3*20',[[[-33,ys,h(11.2)],[0,0,1]],[[-24,ys+8,h(11.2)],[0,0,1]]],{parent:'idler-swivel',head:'pan'});
  P('swivel-nut','אום M3nN של הזרוע הסובבת','M3nN nut, swivel',{d:[0,0,-1],k:33},nyloc(),[mat(T(-33,ys,h(-11.25)),RX(-PI/2)),mat(T(-24,ys+8,h(-11.25)),RX(-PI/2))]);
  S('idler-tension-screw','בורג מתיחת זרוע הלחיצה','Idler tension screw','M3*30',zt.map(z=>[[-1,ys,h(z)],[1,0,0]]),{parent:'idler-nut',m:'zinc'});
  P('idler-spring','קפיץ 15x5','Spring 15x5',{d:[1,0,0],k:34},[spring('x',0,0,2.1,.45,-29,-17.2,6),'zinc'],zt.map(z=>T(0,ys,h(z))));
  P('hs-ntc','חיישן טמפרטורה של גוף הקירור','NTC thermistor',{d:[1,0,0],k:35},[[cyl('x',yF+16,h(-5),1.4,xP+12,xP+22,10,.3),'steel'],[path([[xP+22,yF+16,h(-5)],[xP+27,yF+20,h(-10)],[xP+25,yP+6,h(-28)],[xP+16,yP+22,h(-34)]],.8,{n:6}),'black']]);
  S('hs-ntc-grub','בורג נעילת חיישן הטמפרטורה','NTC grub screw','M3*4',[[[xP+17,yF+16,h(-10)],[0,0,-1]]],{parent:'hs-ntc',head:'grub'});
  if(o.fsensor!==false){ P('fs-ball','כדור פלדה של חיישן הפילמנט','Filament sensor ball',{d:[0,1,0],k:36,basis:'photo'},[sph(-3.6,yP+17,h(0),2.4,14),'steel']); P('fs-board','חיישן פילמנט בראש','Tool-head filament sensor',{d:[0,0,-1],k:37,basis:'photo'},pcb(9,14,{chips:[[0,2,4,3,1.2]],conns:[[0,-4,6,3,3]]}),[mat(T(-13,yP+19,h(-8.1)),RX(-PI/2))]); }
  P('nx-spacer','עמודון משושה 24 מ״מ','Nextruder hex spacer',{d:[0,0,-1],k:12},[ext('z',CrossSection.circle(3.4,6).subtract(circ(0,0,1.3,10)),h(-33.98),h(-10.05)),'black'],[[xP-17,yF-15],[xP+17,yF-15],[xP+17,yF+16-7]].map(([x,y])=>T(x,y,0)));
  S('nx-mount-screw','בורג חיבור ה-Nextruder','Nextruder mounting screw','M3*10',[[xP-17,yF-15],[xP+17,yF-15],[xP+17,yF+9]].map(([x,y])=>[[x,y,h(-2.4)],[0,0,1]]),{parent:'heatsink',m:'zinc'});
  P('fitting','מחבר M5-4','Fitting M5-4',{d:[0,1,0],k:38},[[tube('y',0,h(0),2.5,1.1,yP+18,yP+21.05,16).add(ext('y',CrossSection.circle(4.6,6).translate([0,h(0)]).subtract(circ(0,h(0),2.1,14)),yP+21.05,yP+26)),'zinc'],[tube('y',0,h(0),4,2.1,yP+26.02,yP+30,18),'black']]);
  // ---- hot end, fans
  asm('hot','הוטאנד, מאווררים ולוח הראש'); ctx({asm:'hot',step:11,src:s});
  P('hotend-tube','נחיר Prusa עם צינור','Prusa nozzle with tube',{d:[0,0,0],k:0},[[tube('y',0,h(0),3.98,1,NY+17,yF-8.2,20).add(tube('y',0,h(0),2.6,1,NY+11,NY+17.1,18)),'steel'],[U(cone('y',0,h(0),.8,3.4,NY,NY+3.4,20),cyl('y',0,h(0),3.6,NY+3.3,NY+12,20)).subtract(cyl('y',0,h(0),.95,NY+1.4,NY+20,10)),'gold']]);
  P('heat-block','גוש חימום','Heater block',{d:[1,0,0],k:6},[U(R(-8,12,NY+4.6,NY+13.6,-8,8,1.4,.4)).subtract(cyl('y',0,h(0),3.62,0,NY+30,20)),'alu']);
  P('hot-ntc','חיישן טמפרטורת הנחיר','Hotend thermistor',{d:[1,0,0],k:8},[cyl('x',NY+9,h(-4.6),1.4,4,17,10,.2),'steel']);
  P('hot-heater','גוף חימום 40 ואט','Hotend heater',{d:[1,0,0],k:8},[cyl('x',NY+9,h(4),2.6,3.9,20,14,.3),'zinc']);
  P('sock','גרב סיליקון','Silicone sock',{d:[0,-1,0],k:12},[R(-10,14,NY+2.6,NY+14.2,-10,10,2.4,1).subtract(U(R(-8.05,12.05,NY+4.5,NY+20,-8.05,8.05,1.4,0),cyl('y',0,h(0),3.7,0,NY+9,18),B(4,30,NY+5.5,NY+20,-7,7.4))),'black']);
  P('hot-cable','כבלי ההוטאנד','Hotend cables',{d:[1,0,0],k:14,basis:'photo'},[U(path([[17,NY+9,h(-4.6)],[25,NY+11,h(-6)],[32,yF-6,h(-14)],[32,yP,h(-30)],[24,yP+24,h(-38)]],.9,{n:6}),path([[20,NY+9,h(4)],[27,NY+12,h(1)],[34,yF-4,h(-11)],[34,yP,h(-30)],[26,yP+25,h(-38)]],1,{n:6})),'braid']);
  P('thumb-screw','בורג כנף של ההוטאנד','Hotend thumb screw',{d:[-1,0,0],k:16,kind:'part'},[U(cyl('x',0,h(0),1.5,-14,-4.02,12),cham('x',circ(h(0),0,5.4,20),-20,-14,.5)),'black'],[T(0,yF-16,0),T(0,yF-4.6,0)]);
  fan('hotend-fan','מאוורר ההוטאנד','Hotend fan',{asm:'hot',step:11,src:s,d:[0,0,1],k:20},mat(T(xP,yF,h(8.1)),RX(PI/2)),{size:40,th:10,blades:7});
  S('hotend-fan-screw','בורג מאוורר ההוטאנד','Hotend fan screw','M3*18',[[xP-16.4,yF+16.4],[xP-16.4,yF-16.4]].map(([x,y])=>[[x,y,h(18.1)],[0,0,1]]),{parent:'hotend-fan',m:'zinc'});
  P('hot-clip','תפס כבלים','Hotend cable clip',{d:[1,0,0],k:18},[R(27.2,31,yF+6,yF+24,-40,-26,1.5,.3,'z').add(R(30.9,37,yF+10,yF+13,-38,-26,.8,.2)).add(R(30.9,37,yF+18,yF+21,-38,-26,.8,.2)),'pblack']);
  S('hot-clip-screw','בורג תפס הכבלים','Cable clip screw','M3*4',[[[31,yF+8.4,h(-34)],[1,0,0]],[[31,yF+15.5,h(-34)],[1,0,0]]],{parent:'hot-clip',head:'pan'});
  // print fan lies under the beam and blows through a C-shaped mouth round the nozzle
  if(!o.noShroud){ const yb=NY+8, zc=-54, bM=mat(T(4,yb,h(zc)),RY(-PI/2));
    blower('print-fan','מאוורר קירור ההדפסה','Print fan',{asm:'hot',step:11,src:s,d:[0,0,-1],k:22},bM,{R:21,th:15,w:17,out:3,blades:18});
    const C=CrossSection.circle(24,36).intersect(rect(-30,30,-30,17)).translate([2,h(0)]);
    let sh=ext('y',C,NY+3.4,NY+11).subtract(U(ext('y',CrossSection.circle(22,36).intersect(rect(-30,30,-28,15.4)).translate([2,h(0)]).subtract(circ(2,h(0),16.4,30)),NY+5,NY+9.4),cyl('y',2,h(0),14.6,0,NY+30,30),box(-9,13,NY,NY+20,h(8),h(30)),tube('y',2,h(0),16.6,14.4,NY+5.4,NY+8,30)));
    sh=sh.add(H(box(-20,3,NY+6,NY+22,h(-31.6),h(-29.6)),box(-16,14,NY+4,NY+10.6,h(-23),h(-21))).subtract(H(box(-18.4,1.4,NY+7.6,NY+20.4,h(-33),h(-29)),box(-14,12,NY+5.4,NY+9,h(-24),h(-19)))));
    sh=sh.add(U(box(-20,28,yb+16.5,yb+18.4,h(-52),h(-29.6)),box(12,26,NY+8,yb+18.4,h(-31.6),h(-29.6)),box(-14,14,yb+18.3,yB-22+7,h(-33.9),h(-30.5)))).subtract(U(cyl('z',-9,yB-18,1.7,h(-50),h(-20),10),cyl('z',9,yB-18,1.7,h(-50),h(-20),10)));
    P('fan-shroud','תעלת האוויר סביב הנחיר','Fan shroud',{d:[0,-1,.2],k:26},[sh,'pblack']);
    S('shroud-screw','בורג תעלת האוויר','Fan shroud screw','M3*10',[[[-9,yB-18,h(-30.5)],[0,0,1]],[[9,yB-18,h(-30.5)],[0,0,1]]],{parent:'fan-shroud',m:'zinc'});
    S('print-fan-screw','בורג מאוורר ההדפסה','Print fan screw','M3*25',[[[24,yb+18.4,h(-38)],[0,1,0]]],{parent:'fan-shroud',m:'zinc'});
    P('shroud-nut','אום M3nS בתעלת האוויר','M3nS nut, fan shroud',{d:[0,0,-1],k:27},sqNut(),[mat(T(-9,yB-18,h(-36)),RX(PI/2)),mat(T(9,yB-18,h(-36)),RX(PI/2)),T(24,yb-4,h(-38))]); }
  // LoveBoard behind the extruder motor, above the belts
  const lb=yP+37, lz=-46, BM=mat(T(-10,lb,h(lz)),RX(-PI/2),RY(PI));
  P('loveboard','לוח הראש LoveBoard','LoveBoard',{d:[0,0,-1],k:30},pcb(46,44,{conns:[[-17,-12,8,6,5],[-17,-3,8,6,5],[-17,6,8,6,5],[-17,15,8,6,5],[2,14,18,9,6],[18,-8,6,10,5]],chips:[[0,-4,9,9,1.4],[-6,-14,5,5,1.2],[8,-14,5,5,1.2]],caps:[[12,3,3,7]],holes:[[18,16]],fill:26}),[BM]);
  const bk=(z0,z1,i)=>rect(-36+i,16-i,lb-25+i,lb+25-i,5-i);
  P('love-mount','תושבת LoveBoard','LoveBoard mount',{d:[0,.4,1],k:28},[ext('z',rect(-36,16,lb-25,lb+25,5).subtract(rect(-26,6,lb-15,lb+15,4)),h(lz+.05),h(lz+3.4)).add(U(R(-10,14,lb-25,lb-12.6,lz+3,-33,2,.3,'z'),R(-14,14,yP+21.6,yP+26,-33.5,-9,2,.4,'y'),B(-14,-10,yP+21.6,lb-13,-46+3,-20))).subtract(U(cyl('y',0,h(0),5,0,900,16),cyl('y',8,h(-16),1.7,0,900,10))),'pblack']);
  S('loveboard-screw','בורג הלוח לתושבת','LoveBoard screw','M3*8',loc(BM,[[[18,1.6,16],[0,1,0]]]),{parent:'loveboard',head:'pan'});
  P('love-cover','מכסה LoveBoard','Printhead cover',{d:[0,0,-1],k:34},[soft('z',rect(-36,16,lb-25,lb+25,5,18),h(lz-15),h(lz),3,0).subtract(U(ext('z',rect(-34.2,14.2,lb-23.2,lb+23.2,4),h(lz-13.2),h(lz+2)),cyl('y',-2,h(lz-7),5.2,lb+20,lb+40,20),...[0,1,2,3,4].map(i=>box(-24+i*7,-21+i*7,lb-14,lb+6,h(lz-17),h(lz-12))))),'pblack']);
  S('love-cover-screw','בורג מכסה LoveBoard','Printhead cover screw','M3*10',[[[-32,lb+21,h(lz-15)],[0,0,-1]],[[12,lb+21,h(lz-15)],[0,0,-1]]],{parent:'love-cover',m:'zinc'});
  P('love-nut','אום M3nS בתושבת הלוח','M3nS nut, LoveBoard mount',{d:[0,0,1],k:29},sqNut(),[[-32,lb+21],[12,lb+21]].map(([x,y])=>mat(T(x,y,h(lz+.8)),RX(PI/2))).concat([[-32,lb-21],[8,lb-21]].map(([x,y])=>mat(T(x,y,h(lz+.8)),RX(PI/2)))));
  S('love-mount-screw','בורג תושבת הלוח ל-Nextruder','LoveBoard mount screw','M3*10',[[[8,yP+26,h(-14)],[0,1,0]],[[-32,lb-21,h(lz-15)],[0,0,-1]]],{parent:'love-mount',m:'zinc'});
  const flex=o.flex; P('love-side-l','מכסה צד שמאלי של הראש','Print head cover, left',{d:[-1,.2,0],k:36},[R(-17.4,-15.6,yP+30,lb+20,-42,-20,2,.4,'x').add(R(-17.4,-6,lb+8,lb+20,-42,-39,1.5,.3,'y')),'pblack']);
  P('love-side-r','מכסה צד ימני של הראש','Print head cover, right',{d:[1,.2,0],k:36},[R(16.2,18,yP-6,lb+10,-60,-33,2,.4,'x').add(R(8,18,lb+8,lb+10,-42,-33,.8,.2,'y')).add(o.lever?H(R(16.2,18,lb+8,lb+12,-56,-42,.8,.2,'x'),R(16.2,18,G.H-25,G.H-22,-52,-46,.8,.2,'x')):R(16.2,18,lb,lb+4,-50,-45,.8,.2,'x')),'pblack']);
  S('love-side-screw','בורג מכסי הצד','Print head side cover screw','M3*6',[[[18,lb-8,h(-52)],[1,0,0]],[[18,lb+4,h(-40)],[1,0,0]]],{parent:'love-side-r',m:'zinc'});
  S('love-side-screw-l','בורג המכסה השמאלי','Left cover screw','M3*10',[[[-17.4,lb+14,h(-41)],[-1,0,0]]],{parent:'love-side-l',m:'zinc'});
  // main cable and swing arm
  const ax=G.X-62, ay=G.H-62, az=G.zb+3.2; ctx({asm:'hot',step:11,src:s});
  P('swing-base','תושבת הזרוע הנעה','Swing arm bracket',{d:[1,.6,0],k:50},[rbox(ax-9,ax+9,ay-16,ay+16,az,az+4,2,.4,'z').add(U(cyl('y',ax,az+14,8,ay-8,ay-3,24),cyl('y',ax,az+14,8,ay+3,ay+8,24),box(ax-7,ax+7,ay-8,ay-3,az+2,az+14),box(ax-7,ax+7,ay+3,ay+8,az+2,az+14))),'pblack']);
  S('swing-screw','בורג הזרוע הנעה','Swing arm screw','M3*8',[[[ax,ay-12,az+4],[0,0,1]],[[ax,ay+12,az+4],[0,0,1]]],{parent:'swing-base',head:'pan'});
  const p1=[ax-6,ay,az+14], p2=[60,ay-6,G.zb+138], p3=[-2,lb+27,h(lz-7)];
  const arm=(a,b,w)=>{ const L=Math.hypot(b[0]-a[0],b[2]-a[2]); return [L,Math.atan2(-(b[2]-a[2]),b[0]-a[0])]; }; const [L1,q1]=arm([ax,ay,az+14],p2);
  P('swing-arm','הזרוע הנעה','Swing arm',{d:[1,.7,0],k:52},[U(ext('y',stad([0,0],[L1,0],5,16).subtract(U3([circ(0,0,1.8,12),circ(L1,0,1.8,12),...[...Array(Math.floor(L1/16)-1)].map((_,i)=>circ(14+i*16,0,3.4,6))])),-2.8,2.8)),'pblack'],[mat(T(ax,ay,az+14),RY(q1))]);
  P('swing-pin','ציר הזרוע','Swing arm pivot',{d:[0,1,0],k:54,basis:'est'},[cyl('y',ax,az+14,1.6,ay-8,ay+9,12).add(cyl('y',ax,az+14,3.4,ay+8.02,ay+10,14)),'zinc']);
  const cab=[[-2,lb+20,h(lz-7)],[-2,lb+34,h(lz-8)],[14,lb+40,h(lz-20)],[p2[0],ay-14,p2[2]],[ax-34,ay-13,az+34],[ax-24,ay-24,az+23],[ax-24,ay-38,az+23],[X0(G),G.pocketY+66,G.zb+14],[X0(G),G.pocketY+62,G.zb+4]];
  P('main-cable','הכבל הראשי של הראש','Extruder main cable',{d:[0,1,-.3],k:58},[path(cab,4.3,{n:10}),'braid']);
  P('head-ptfe','צינור PTFE לאקסטרודר','PTFE tube 710 mm',{d:[0,1,.3],k:60},[path(o.ptfe||[[0,yP+27,h(0)],[0,yP+52,h(-1)],[10,lb+42,h(-18)],[p2[0]-4,ay+6,p2[2]+4],[ax-30,ay+8,az+62],[G.X-34,ay-12,G.zb+118],[G.X-14,py+44,-54],[G.X-12,py+4,-9],[G.X-12,py-6,-6]],2,{n:8}),'ptfe']);
  P('velcro','רצועת סקוץ׳','Velcro cable tie',{d:[0,1,0],k:62},[tube('x',0,0,8.4,7.2,-3.5,3.5,16),'black'],[.12,.31,.5,.69,.88].map(t=>mat(T(ax+(p2[0]-ax)*t,ay-7,az+14+(p2[2]-az-14)*t),RY(q1))));
  P('main-clip','תפס הכבל הראשי','Main cable clip',{d:[1,.4,0],k:64},[rbox(ax-33,ax-15,ay-36,ay-24,az+14,az+32,3,.5,'y').subtract(cyl('y',ax-24,az+23,4.6,0,900,18)),'pblack']);
  S('main-clip-screw','בורג תפס הכבל','Main cable clip screw','M3*10',[[[ax-33,ay-30,az+18],[-1,0,0]]],{parent:'main-clip',m:'zinc'});
}
export const badge=(x,y,z,n='ONE')=>{ const a=word('CORE',6.4,1.5),b=word(n,6.4,1.5); return [[ext('z',a,z-.3,z+.25).translate([x-a.width/2,y+1.6,0]),'porange'],[ext('z',b,z-.3,z+.25).translate([x-b.width/2,y-8,0]),'label']]; };
const X0=(G)=>G.X-58, U3=(L)=>CrossSection.union(L);
