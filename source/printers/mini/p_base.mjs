import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,tube,U,H,gear,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S as S0,ctx } from '../../engine/reg.mjs';
import { motor,bearing } from '../../engine/std.mjs';
import { strokes,ext3030,nuts,rodAt,lm8,AX_X,AX_Z,sg } from '../../shared/i3.mjs';
import { PI,y,RODX,EXL,EXR,EH,PLATE,CZ,CX } from './dims.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), B='pblack';
ctx({asm:'base',step:1,src:['kit','git'],basis:'doc'});
// ---- two 262 mm extrusions between two printed plates
P('ext-y','פרופיל 30x30, 262 מ"מ','3030 extrusion, 262 mm',{d:[0,0,0],k:0,geo:'doc',spec:'262 mm'},[[ext3030(262),'blackox']],[T(EXL,y(20),-EH),T(EXR,y(20),-EH)]);
const M5=[[-11.6,11.6],[11.6,-11.6]]; // each plate holds an extrusion with two screws
const MINI=CrossSection.union([[0,[[0,0],[0,1],[.5,.35],[1,1],[1,0]]],[17,[[0,0],[0,1]]],[23.5,[[0,0],[0,1],[1,0],[1,1]]],[40.5,[[0,0],[0,1]]]].map(([u,L])=>strokes([L],17,2.6).translate([u,0])));
const hexes=(x0,x1,y0,y1,z0,z1)=>{ const L=[]; let r=0; for(let v=y0;v<=y1;v+=7.4,r++) for(let u=x0+(r%2?4.3:0);u<=x1;u+=8.6) L.push(CrossSection.circle(3.5,6).rotate(30).translate([u,v])); return ext('z',CrossSection.union(L),z0,z1); };
const fo=cs([[-68,3.5],[-56.7,3.5],[103,3.5],[105.3,6],[105.3,36],[103,38],[69.3,38],[65.8,49],[54.7,49],[50.3,43.5],[-48.7,43.5],[-53.7,49],[-66.7,49],[-70.2,42],[-70.2,16],[-57,3.5]].slice(1).map(([a,b])=>[a,y(b)]));
const rods=U(sg.map(s=>U(cyl('z',s*RODX,y(44),4.05,-EH-8.6,EH+8.6,24),box(s*RODX-.4,s*RODX+.4,y(32),y(44),-EH-8.6,EH+8.6))));
const m5h=(list,z0,z1)=>U(list.map(([x,b])=>cyl('z',x,y(b),2.8,z0,z1,14)));
const FM5=[EXL,EXR].flatMap(x=>[[x-11.6,31.6],[x+11.6,8.4]]), RM5=[EXL,EXR].flatMap(x=>[[x+11.6,31.6],[x-11.6,8.4]]);
const tower=(x0,x1,w)=>H(box(x0,x1,y(5),y(46),EH-1,EH),box(x0,x1,y(11),y(44),EH-w,EH-w+1));
P('plate-front','לוחית קדמית','Y-plate-front',{d:[0,0,1],k:4,geo:'doc'},[[U(ext('z',fo,EH,EH+12),tower(16.4,22.7,21),tower(-21.8,-14.1,21),
  H(box(22,74,y(16.5),y(24),EH-1,EH),box(22,30,y(16.5),y(24),EH-14,EH)),H(box(-31,-21,y(16.5),y(24),EH-1,EH),box(-24,-21,y(16.5),y(24),EH-14,EH)),
  box(97,105.3,y(3.5),y(36),EH-30,EH)).subtract(U(rods,m5h(FM5,EH-5,EH+20),hexes(-62,98,y(9),y(40),EH+11.2,EH+13).subtract(U(box(6,66,y(12),y(34),EH,EH+20),...FM5.map(([x,b])=>cyl('z',x,y(b),7,EH,EH+20,18)),...[9,39].map(b=>cyl('z',1.15,y(b),6,EH,EH+20,18)))),ext('z',MINI.translate([11,y(14.5)]),EH+11.2,EH+13),cyl('x',y(20),EH-10,8,101,120,28),cyl('x',y(20),EH-10,1.7,0,120,12),...[9,39].map(b=>cyl('z',1.15,y(b),1.8,EH-5,EH+20,14)))),B]]);
const ro=cs([[98.3,6],[96,3.5],[-54,3.5],[-70.3,19],[-70.3,42],[-66.5,49],[-54,49],[-49,43.3],[53,43.3],[55,49],[66,49],[68,43],[98.3,43]].map(([a,b])=>[a,y(b)]));
const Zm=-EH-12+33.1, Ym=y(27.2);  // Y motor axis
const mt=U(box(-5,9,y(4),y(45),-EH,-EH+9),H(box(-5,9,y(3.6),y(15),-EH,-EH+1),box(-5,9,y(4.5),y(16),-EH+41,-EH+42.8))).subtract(U(cyl('x',Ym,Zm,12,-9,20,36),...[[1,1],[-1,-1],[-1,1]].map(([a,b])=>cyl('x',Ym+(a>0?1:-1)*15.5,Zm+(a>0?-1:b)*15.5,1.7,-20,20,12))));
P('plate-rear','לוחית אחורית','Y-plate-rear',{d:[0,0,-1],k:4,geo:'doc'},[[U(ext('z',ro,-EH-12,-EH),mt,H(box(50,75,y(16.5),y(24),-EH,-EH+1),box(50,58,y(16.5),y(24),-EH,-EH+16)),H(box(-33,-5,y(16.5),y(24),-EH,-EH+1),box(-16,-5,y(16.5),y(24),-EH,-EH+12))).subtract(U(rods,m5h(RM5,-EH-20,-EH+5),hexes(-60,90,y(9),y(40),-EH-13,-EH-11.2))),B]]);
S('plate-front-screw','בורג לוחית קדמית','Front plate screw','M5*20',FM5.map(([x,b])=>[[x,y(b),EH+12],[0,0,1]]),{parent:'plate-front',head:'pan'});
S('plate-rear-screw','בורג לוחית אחורית','Rear plate screw','M5*20',RM5.map(([x,b])=>[[x,y(b),-EH-12],[0,0,-1]]),{parent:'plate-rear',head:'pan'});
rodAt('y-rod','מוט ציר Y','Y smooth rod, 8 x 279 mm',4,279,{d:[0,1,0],k:6,spec:'8x279 mm',geo:'doc'},sg.map(s=>mat(T(s*RODX,y(44),0),AX_Z)));
// ---- belt idler
const iz=EH-16;
P('y-idler-body','גוף גלגלת Y','Y-belt-idler',{d:[0,1,0],k:12,geo:'doc'},[[H(box(-11,13.2,y(3.6),y(43.4),EH-2.4,EH-2),box(-13.6,15.9,y(16),y(38),EH-2.4,EH-2),box(-10,12.2,y(12),y(35),EH-24.4,EH-24)).subtract(U(box(-4,6.2,y(9),y(45),EH-40,EH-7),cyl('x',y(27),iz,1.6,-40,40,12),...[9,39].map(b=>cyl('z',1.15,y(b),1.7,EH-60,EH,12)))),B]]);
P('y-idler-pulley','גלגלת עם מסב 623','Pulley with 623 bearing, Y axis',{d:[0,1,0],k:14,spec:'623 2Z'},[[tube('x',0,0,7.6,5.05,-4.4,4.4,30).subtract(tube('x',0,0,9,6.3,-3.4,3.4,30)),'alu']],[T(1.15,y(27),iz)]);
P('y-idler-bearing','מסב 623, גלגלת Y','623 bearing, Y idler',{d:[1,0,0],k:14.5,spec:'623 2Z'},bearing(5,1.5,4),[mat(T(3.15,y(27),iz),RZ(PI/2))]);
S('y-idler-axle','בורג ציר גלגלת Y','Y idler axle screw','M3*20',[[[12,y(27),iz],[1,0,0]]],{parent:'y-idler-body'});
nuts('y-idler-nut','M3nN','ציר גלגלת Y','Y idler axle',[[[-8.6,y(27),iz],[-1,0,0]]],{parent:'y-idler-body',d:[-1,0,0],k:13});
S('y-tension-screw','בורג מתיחת רצועה Y','Y belt tension screw','M3*20',[9,39].map(b=>[[1.15,y(b),EH+12],[0,0,1]]),{parent:'plate-front'});
nuts('y-tension-nut','M3nS','מתיחת רצועה Y','Y belt tension',[9,39].map(b=>[[1.15,y(b),EH-6],[0,0,1]]),{parent:'y-idler-body',d:[0,0,-1],k:13});
// ---- motor and belt
motor('y-motor','מנוע ציר Y','Y axis motor',{d:[1,0,0],k:30},mat(T(9.05,Ym,Zm),RX(PI),RZ(PI/2)),{len:40,shaft:20});
S('y-motor-screw','בורג מנוע Y','Y motor screw','M3*12',[[15.5,-15.5],[-15.5,-15.5],[-15.5,15.5]].map(([a,b])=>[[0,Ym+a,Zm+b],[-1,0,0]]),{parent:'plate-rear'});
P('y-pulley','גלגל שיניים GT2-16','GT2-16 pulley, Y axis',{d:[-1,0,0],k:34},[[U(gear('x',Ym,Zm,5.1,16,-2.6,4.8,2.55,.7),tube('x',Ym,Zm,6.8,2.55,4.7,5.8,24),tube('x',Ym,Zm,6.8,2.55,-9,-2.5,24)),'alu']]);
S('y-pulley-grub','בורג עצירה לגלגל Y','Y pulley set screw','M3*4',[[[-6,Ym+6.8,Zm],[0,1,0]],[[-6,Ym,Zm+6.8],[0,0,1]]],{head:'grub',parent:'y-pulley',specBasis:'est'});
const yb=(q)=>cs(q.map(([z,b])=>[z,b]));
const loop=CrossSection.hull([circ(Zm,Ym,6.6,28),circ(iz,y(27),7.7,28)]).subtract(CrossSection.hull([circ(Zm,Ym,5.2,28),circ(iz,y(27),6.35,28)])).subtract(rect(-6,6,y(30),y(40)));
P('y-belt','רצועת שיניים Y','GT2 belt, Y axis, 496 mm',{d:[0,-1,0],k:10,spec:'496 mm'},[[ext('x',loop,-1.9,4.1),'rubber']]);
P('y-belt-holder','מחזיק רצועה Y','Y-belt-holder',{d:[0,-1,0],k:16,geo:'doc'},[[U(ext('y',cs([[-6.5,-24.5],[6.5,-24.5],[6.5,24.5],[-6.5,24.5]]),PLATE-8.6,PLATE-.05),H(box(-5.5,6.5,PLATE-9,PLATE-8,-20,20),box(-5.5,6.5,PLATE-20,PLATE-19,-9,9))).subtract(U(box(-2.1,9,PLATE-17.4,PLATE-15.8,-30,30),cyl('x',PLATE-12.4,0,2.6,-20,20,20),...sg.map(s=>cyl('y',0,s*20,1.7,0,99,12)))),B]]);
S('y-belt-holder-screw','בורג מחזיק רצועה','Y-belt-holder screw','M3*12',sg.map(s=>[[0,PLATE-8.6,s*20],[0,-1,0]]),{parent:'y-belt-holder'});
// ---- feet and slot nuts
const pad=(m)=>[[cham('y',CrossSection.hull([rect(-9.5,9.5,-6,6),circ(0,0,9.5,32),stad([0,-3],[0,3],9.5,28)]),0,8,1.2,0),m]];
P('foot','רגלית ספוג','Anti-slip foam pad',{d:[0,-1,0],k:20,spec:'19x25x8 mm',geo:'doc'},pad('foam'),[EXL,EXR].flatMap(x=>[T(x,y(-3.5),104),T(x,y(-3.5),-104)]));
P('foot-tape','מדבקת הרגלית','Foam pad adhesive',{d:[0,-1,0],k:19,basis:'doc'},[[ext('y',stad([0,-3],[0,3],9.5,28),8.02,8.48),'white']],[EXL,EXR].flatMap(x=>[T(x,y(-3.5),104),T(x,y(-3.5),-104)]));
nuts('slot-nut','M3nE','חיבור עמוד Z','Z column joint',[[[EXR+13.4,y(20),CZ+17],[1,0,0]],[[EXR+13.4,y(20),CZ-19],[1,0,0]],[[EXR,y(33.4),CZ],[0,1,0],PI/2]],{d:[1,0,0],k:3});
// ================= bed
ctx({asm:'bed',step:2,src:['kit','git'],basis:'doc'});
const q=(L)=>L.map(([a,b])=>[a-90,90-b]);
const arm=[[0,8],[0,4],[4,0],[8,0],[38,30],[55,30],[79,6],[101,6],[127,32],[140,32],[172,0],[176,0],[180,4],[180,8],[145,43],[145,55],[175,85],[175,95],[145,125],[145,137],[180,172],[180,176],[176,180],[172,180],[140,148],[127,148],[101,174],[79,174],[55,150],[38,150],[8,180],[4,180],[0,176],[0,172],[22,150],[22,140],[15,133],[15,103],[5,93],[5,87],[15,77],[15,47],[22,40],[22,30]];
const BE=[[30,118.25],[30,61.75],[150,90]], HO=[[5,175],[90,170],[175,175],[10,90],[90,90],[170,90],[5,5],[90,10],[175,5]];
const win=[[[50,130],[84,164],[96,164],[130,130],[130,125],[125,120],[55,120],[50,125]],[[50,50],[84,16],[96,16],[130,50],[130,55],[125,60],[55,60],[50,55]],[[35,95],[52,112],[73,112],[80,105],[80,75],[73,68],[52,68],[35,85]],[[100,105],[107,112],[118,112],[135,95],[135,85],[118,68],[107,68],[100,75]]];
const pt=(a,b,r)=>circ(a-90,90-b,r,14);
const sec=cs(q(arm)).subtract(CrossSection.union([...win.map(w=>cs(q(w))),...HO.map(([a,b])=>pt(a,b,1.6)),pt(90,110,1.55),pt(90,70,1.55),...BE.flatMap(([a,b])=>[rect(a-95,a-85,90-b-13.25,90-b+13.25),rect(a-98.5,a-81.5,90-b-13.25,90-b-7.2,2.9),rect(a-98.5,a-81.5,90-b+7.2,90-b+13.25,2.9),pt(a-10,b,1.6),pt(a+10,b,1.6)])]));
P('y-carriage','עגלת ציר Y','Y carriage plate',{d:[0,0,0],k:0,geo:'doc'},[[ext('y',sec,PLATE,PLATE+5),'blackox']]);
P('y-bearing','מסב לינארי LM8UU','LM8UU linear bearing',{d:[0,-1,0],k:4,spec:'LM8UU',geo:'doc'},lm8(),BE.map(([a,b])=>mat(T(a-90,y(44),90-b),AX_Z)));
P('y-clip','תופסן מסב','Bearing clip',{d:[0,-1,0],k:8,geo:'doc'},[[U(tube('z',0,0,8.15,7.55,-7.5,7.5,32).subtract(box(-9,9,2.2,9,-9,9)),...sg.map(s=>U(box(Math.min(s*7.5,s*8.1),Math.max(s*7.5,s*8.1),2,5.5,-7.5,7.5),box(Math.min(s*7.5,s*15.5),Math.max(s*7.5,s*15.5),4.95,5.55,-7.5,7.5)))).subtract(U(sg.map(s=>cyl('y',s*10.4,0,1.7,-9,9,12)))),'steel']],BE.map(([a,b])=>T(a-90,y(44),90-b)));
S('y-clip-screw','בורג תופסן מסב','Bearing clip screw','M3*10',BE.flatMap(([a,b])=>sg.map(s=>[[a-90+s*10,PLATE-.65,90-b],[0,-1,0]])),{parent:'y-clip',head:'pan'});
nuts('y-clip-nut','M3nN','תופסן מסב','Bearing clip',BE.flatMap(([a,b])=>sg.map(s=>[[a-90+s*10,PLATE+6.4,90-b],[0,1,0]])),{d:[0,1,0],k:2});
const y0=PLATE+11;
P('bed-spacer','עמודון משושה M3x6','Hex spacer, M3x6',{d:[0,1,0],k:4,geo:'doc',spec:'M3x6'},[[ext('y',CrossSection.circle(3.2,6),0,5.96).subtract(cyl('y',0,0,1.5,-1,9,10)),'gold']],HO.map(([a,b])=>T(a-90,PLATE+5.02,90-b)));
S('bed-spacer-screw','בורג עמודון','Hex spacer screw','M3*8',HO.map(([a,b])=>[[a-90,PLATE,90-b],[0,-1,0]]),{parent:'y-carriage',head:'pan'});
const hb=CrossSection.union([rect(-95,95,-98,98,3),rect(46,84,-108,-90,2)]);
P('heatbed','משטח חימום','Heatbed',{d:[0,1,0],k:8,basis:'photo'},[[ext('y',hb.subtract(CrossSection.union(HO.map(([a,b])=>pt(a,b,1.7)))),y0,y0+2),'black'],[U(...[-45,0,45].flatMap(v=>[box(-90,90,y0+2.01,y0+2.1,v-.25,v+.25),box(v-.25,v+.25,y0+2.01,y0+2.1,-90,90)]),box(-90,90,y0+2.01,y0+2.1,-90.3,-89.7),box(-90,90,y0+2.01,y0+2.1,89.7,90.3),box(-90.3,-89.7,y0+2.01,y0+2.1,-90,90),box(89.7,90.3,y0+2.01,y0+2.1,-90,90)).subtract(U(HO.map(([a,b])=>cyl('y',a-90,90-b,3.6,0,999,14)))),'white']]);
S('bed-screw','בורג משטח חימום, Torx','Heatbed screw, Torx','M3*4',HO.map(([a,b])=>[[a-90,y0+2,90-b],[0,1,0]]),{parent:'heatbed',head:'flat',m:'zinc'});
const mg=[]; for(let i=0;i<5;i++) for(let j=0;j<4;j++) mg.push([-68+i*34,-66+j*44]);
P('bed-magnet','מגנט משטח','Heatbed magnet',{d:[0,-1,0],k:6,basis:'est'},[[cyl('y',0,0,5,-2,-.03,16),'magnet']],mg.map(([a,b])=>T(a,y0,b)));
P('bed-pin','פין יישור ללוח','Sheet locating pin',{d:[0,1,0],k:12,basis:'photo'},[[cyl('y',0,0,1.5,0,2.4,12,.3),'steel']],sg.map(s=>T(s*41.25,y0+2.02,-94.6)));
const sh=CrossSection.union([rect(-95,95,-100,92,4),rect(-95,-50,80,100,4),rect(50,95,80,100,4),rect(-50,50,80,96,3)]).subtract(CrossSection.union([...sg.map(s=>circ(s*41.25,-99,4.4,18)),rect(48,72,-104,-92.4,3)]));
P('sheet','לוח הדפסה מפלדת קפיץ, PEI','Spring steel print sheet, PEI',{d:[0,1,0],k:22,geo:'doc'},[[ext('y',sh,y0+2.15,y0+2.7),'steel'],[ext('y',sh,y0+2.71,y0+2.95),'graphite'],[U(...[-45,0,45].flatMap(v=>[box(-90,90,y0+2.96,y0+3.02,v-.22,v+.22),box(v-.22,v+.22,y0+2.96,y0+3.02,-89,90)]),box(-90,90,y0+2.96,y0+3.02,-89.2,-88.8),box(-90,90,y0+2.96,y0+3.02,89.8,90.2),box(-90.2,-89.8,y0+2.96,y0+3.02,-89,90),box(89.8,90.2,y0+2.96,y0+3.02,-89,90)),'gold']]);
// terminals under a two part cover on the rear right corner
const cx=65, cz=-106;
P('bed-cover-top','כיסוי כבל עליון','Heatbed-cable-cover-top',{d:[0,1,0],k:16,geo:'doc'},[[H(ext('y',cs([[cx-17.6,cz+14],[cx+17.6,cz+14],[cx+17.6,cz-4],[cx+11,cz-18.8],[cx-11,cz-18.8],[cx-17.6,cz-4]]),y0+2.05,y0+9),ext('y',cs([[cx-14,cz+11],[cx+14,cz+11],[cx+14,cz-3],[cx+9,cz-16],[cx-9,cz-16],[cx-14,cz-3]]),y0+9,y0+11.6)).subtract(U(...sg.map(s=>cyl('y',cx+s*9,cz+6,5.6,0,y0+8,24)),cyl('y',cx,cz-2,1.7,0,999,12),box(cx-6,cx+6,0,y0+5,cz-30,cz+4),box(cx-14,cx+14,0,y0+6.4,cz-13,cz+8),box(cx-20,cx+20,0,y0+3.2,-101,cz+20))),B]]);
P('bed-cover-bottom','כיסוי כבל תחתון','Heatbed-cable-cover-bottom',{d:[0,-1,0],k:10,geo:'doc'},[[ext('y',cs([[cx-17.6,cz+12],[cx+17.6,cz+12],[cx+17.6,cz-4],[cx+11,cz-18.8],[cx-11,cz-18.8],[cx-17.6,cz-4]]),y0-8.5,y0-.05).subtract(U(cyl('y',cx,cz-2,1.7,0,999,12),box(cx-4,cx+4,y0-4,y0+5,cz-30,cz-8),box(cx-14,cx+14,y0-3.6,y0,cz-1,cz+10))),B]]);
S('bed-cover-screw','בורג כיסוי כבל המשטח','Heatbed cable cover screw','M3*12',[[[cx,y0+11.6,cz-2],[0,1,0]]].map(([p,o])=>[[p[0],y0+6,p[2]],o]),{parent:'bed-cover-top'});
nuts('bed-cover-nut','M3nN','כיסוי כבל המשטח','Heatbed cable cover',[[[cx,y0-7,cz-2],[0,1,0]]],{parent:'bed-cover-bottom',d:[0,-1,0],k:12});
P('bed-lug','נעל כבל למשטח','Heatbed cable terminal',{d:[0,1,0],k:10,basis:'doc'},[[U(cyl('y',0,0,4,0,.9,18),box(-2,2,0,.9,-13,-2)).subtract(cyl('y',0,0,1.6,-1,2,10)),'copper'],[cyl('z',0,1.2,2.1,-17,-9.5,12),'red']],sg.map(s=>T(cx+s*9,y0+2.05,cz+6)));
S('bed-lug-screw','בורג נעל כבל','Heatbed cable screw','M3*8',sg.map(s=>[[cx+s*9,y0+3,cz+6],[0,1,0]]),{parent:'bed-lug',head:'pan'});
nuts('bed-lug-nut','M3nN','נעל כבל המשטח','Heatbed cable',sg.map(s=>[[cx+s*9,y0-1.5,cz+6],[0,-1,0]]),{parent:'heatbed',d:[0,-1,0],k:7});
export const BEDC=[cx,y0-1,cz-19], YMC=[50,Ym,Zm+21], YTOP=y0+3;
