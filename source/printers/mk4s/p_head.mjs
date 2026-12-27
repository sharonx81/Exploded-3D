import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,grid,path,CrossSection,T,RX,RY,RZ,mat,place,THREE } from '../../engine/lib.mjs';
import { P,S,ctx } from '../../engine/reg.mjs';
import { motor,bearing,fan,blower,pcb,loc } from '../../engine/std.mjs';
import { PI,I,sg,nuts,pin,lm8,spr,zips,strokes,letK,AX_X,AX_Z } from '../../shared/i3.mjs';
import { word } from '../../shared/letters.mjs';
import { YL,ZR,NZ } from './dims.mjs';
const cx=8, gx=11, Y=(v)=>YL+v, Z=(v)=>ZR+v, gy=74, yU=45;
const o=(x)=>({asm:'head',basis:'doc',src:['x','up'],...x});
// ---------------- carriage, on the three bearings
ctx(o({step:10,src:['x']}));
P('h-bearing','מסב לינארי LM8UU','LM8UU linear bearing',{d:[0,0,-1],k:6,spec:'LM8UU'},lm8(),[mat(T(cx,Y(yU),ZR),AX_X),mat(T(cx-13.2,YL,ZR),AX_X),mat(T(cx+13.2,YL,ZR),AX_X)]);
const chB=U(cyl('x',YL,ZR,7.55,cx-25.4,cx+25.4,32),cyl('x',Y(yU),ZR,7.55,cx-12.2,cx+12.2,32),cyl('x',YL,ZR,4.6,-99,99,24),cyl('x',Y(yU),ZR,4.6,-99,99,24));
const beltGap=box(-99,99,Y(12),Y(34),ZR-20,ZR+4.4);
const hs=[[cx-19,46],[cx+19,46],[cx,9]]; // three spacers that carry the heatsink
P('x-carriage','עגלת X','X carriage',{d:[0,0,0],k:0},[[rbox(cx-26,cx+26,Y(-12),Y(52.6),ZR+.1,Z(13),4,.8,'z').subtract(U(chB,beltGap,...hs.map(([x,y])=>cyl('z',x,Y(y),2.9,ZR-9,ZR+99,6)),box(cx-9,cx+9,Y(17),Y(31),Z(8),Z(20)))),'pblack']]);
P('x-carriage-clip','תופסן מסבים','X carriage clip',{d:[0,0,-1],k:10},[[U(rbox(cx-26,cx+26,Y(-12),Y(9.5),Z(-10.5),ZR-.1,3,.8,'z'),rbox(cx-17,cx+17,Y(36),Y(54),Z(-10.5),ZR-.1,3,.8,'z'),box(cx-6,cx+6,Y(9),Y(37),Z(-10.4),Z(-6))).subtract(chB),'pblack']]);
S('x-carriage-clip-screw','בורג תופסן מסבים','X carriage clip screw','M3*10',[[cx-21,-9.6],[cx+21,-9.6],[cx-14.4,51.2],[cx+14.4,51.2]].map(([x,y])=>[[x,Y(y),Z(-10.5)],[0,0,-1]]),{parent:'x-carriage-clip',specBasis:'doc'});
nuts('x-carriage-nut','M3nS','עגלת X','X carriage',[[cx-21,-9.6],[cx+21,-9.6],[cx-14.4,51.2],[cx+14.4,51.2]].map(([x,y])=>[[x,Y(y),Z(2.4)],[0,0,1]]).concat([[cx-22,38],[cx+22,38],[cx-14,9],[cx+14,9]].map(([x,y])=>[[x,Y(y),Z(6)],[0,0,1]])),{d:[0,0,1],k:3,parent:'x-carriage'});
P('hex-spacer','עמודון משושה','Hex spacer with thread',{d:[0,0,1],k:5,spec:'M3'},[[ext('z',CrossSection.circle(2.85,6),ZR+3,Z(25.9)).subtract(cyl('z',0,0,1.4,-99,99,10)),'steel']],hs.map(([x,y])=>T(x,Y(y),0)));
S('hex-spacer-screw','בורג עמודון','Hex spacer screw','M3*10',hs.map(([x,y])=>[[x,Y(y),Z(3)],[0,0,-1]]),{parent:'hex-spacer'});
P('x-clip-pad','רפידת מסב X','Bearing pad',{d:[0,0,-1],k:9,basis:'doc'},[[box(-9,9,-4,4,Z(-8.8),Z(-7.6)),'rubber']],[T(cx,Y(yU),0),T(cx,YL,0)]);
// ---------------- Nextruder: motor behind, planetary gear in front
ctx(o({step:12}));
motor('e-motor','מנוע האקסטרודר','Nextruder stepper motor',{d:[0,0,-1],k:20},mat(T(gx,Y(gy),Z(26)),RX(PI/2)),{len:24,shaft:14});
const plate=ext('z',CrossSection.union([rect(gx-24,gx+22,Y(gy-21),Y(gy+23),3),rect(-15,30,Y(16),Y(gy-15),2)]),Z(26),Z(30)).subtract(U(cyl('z',gx,Y(gy),11.2,-99,99,32),...hs.map(([x,y])=>cyl('z',x,Y(y),1.65,-99,99,10)),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('z',gx+a*15.5,Y(gy)+b*15.5,1.65,-99,99,10))));
const fins=U(box(-9,9,Y(16),Y(50),Z(28),Z(41)),...[...Array(8)].map((_,i)=>box(-15,29,Y(17+i*4.3),Y(18.6+i*4.3),Z(29.9),Z(42))));
P('heatsink','גוף קירור אלומיניום','Aluminium heatsink',{d:[0,0,1],k:22},[[plate.add(fins).subtract(cyl('y',0,NZ,3.55,0,999,24)),'anod']]);
P('main-plate','לוח ראשי','Main plate',{d:[0,0,1],k:26},[[ext('z',rect(gx-22,gx+21,Y(gy-20),Y(gy+21),3),Z(30.1),Z(31.4)).subtract(U(cyl('z',gx,Y(gy),12.3,-99,99,36),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('z',gx+a*15.5,Y(gy)+b*15.5,1.65,-99,99,10)))),'steel']]);
P('pg-sun','גלגל שמש','Planetary gear, sun gear',{d:[0,0,1],k:27,basis:'est'},[[gear('z',gx,Y(gy),4.2,10,Z(31),Z(39.6),2.55,1.1),'steel']]);
P('pg-hob','גלגל הזנה של ה-Nextruder','Planetary carrier with the drive gear',{d:[0,0,1],k:28},[[U(gear('z',gx,Y(gy),10.6,40,Z(31.6),Z(37.6),5.4,.5),tube('z',gx,Y(gy),9.4,5.4,Z(37.5),Z(39.2),32),...[0,1,2].map(i=>cyl('z',gx+7.6*Math.cos(i*2.0944),Y(gy)+7.6*Math.sin(i*2.0944),1.45,Z(37),Z(47),12))),'steel']]);
P('pg-planet','גלגל לוויין','Planet gear',{d:[0,0,1],k:29,basis:'doc'},[[gear('z',0,0,5.4,14,Z(39.8),Z(46.6),1.5,1),'steel']],[0,1,2].map(i=>T(gx+7.6*Math.cos(i*2.0944),Y(gy)+7.6*Math.sin(i*2.0944),0)));
P('pg-ring','טבעת הילוכים','PG-ring gear',{d:[0,0,1],k:30},[[ext('z',rect(gx-21,gx+20,Y(gy-20),Y(gy+20),3),Z(39),Z(47)).subtract(U(gear('z',gx,Y(gy),14.2,36,-99,99,0,1.1),box(gx-26,gx-14.5,Y(gy+12),Y(gy+30),-99,99),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('z',gx+a*15.5,Y(gy)+b*15.5,1.65,-99,99,10)))),'gold']]);
P('pg-spacer','דיסקית ריווח 5x10x0.1','Shim washer 5 x 10 x 0.1',{d:[0,0,1],k:27.5,spec:'5x10x0.1 mm'},[[tube('z',gx,Y(gy),5,2.6,Z(47.1),Z(47.35),24),'steel']]);
// front cover with the name in plain letters
const caseB=rbox(gx-23,gx+22,Y(gy-22),Y(gy+22),Z(37.7),Z(52),3,1.2,'z').subtract(U(ext('z',rect(gx-21.2,gx+20.2,Y(gy-20.2),Y(gy+20.2),3),Z(30),Z(47.6)),box(gx+19,gx+30,Y(gy-11),Y(gy+13),Z(39.4),Z(46.6)),box(gx-30,gx-15,Y(gy-9),Y(gy+30),Z(30),Z(47)),ext('z',rect(gx-17,gx+17,Y(gy-13),Y(gy+13),1.5),Z(51.4),Z(60))));
P('pg-case','כיסוי ההילוכים','PG-case',{d:[0,0,1],k:34},[[caseB,'pblack']]);
P('pg-label','מדבקת חזית','Front label',{d:[0,0,1],k:36,basis:'photo'},[[ext('z',rect(gx-16.8,gx+16.8,Y(gy-12.8),Y(gy+12.8),1.4),Z(51.42),Z(51.7)),'black'],[ext('z',CrossSection.union([word('M',6.4,1.2),letK(6.4,1.2).translate([6.6,0]),word('4S',6.4,1.2).translate([12,0])]).translate([gx-10.6,Y(gy-8)]),Z(51.68),Z(51.9)),'porange']]);
S('pg-case-screw','בורג כיסוי ההילוכים','PG-case screw','M3*25',[[1,1],[1,-1],[-1,-1]].map(([a,b])=>[[gx+a*18.4,Y(gy)+b*18.6,Z(52)],[0,0,1]]),{parent:'pg-case'});
S('heatsink-screw','בורג גוף קירור','Heatsink to motor screw','M3*12',[[1,1],[1,-1],[-1,-1]].map(([a,b])=>[[gx+a*15.5,Y(gy)+b*15.5,Z(31.4)],[0,0,1]]),{parent:'main-plate'});
S('heatsink-mount','בורג גוף קירור לעגלה','Heatsink to spacer screw','M3*10',[hs[2]].map(([x,y])=>[[x+0,Y(y),Z(30)],[0,0,1]]),{parent:'heatsink'});
// idler: two halves, two bearings, spring loaded swivels
ctx(o({step:12}));
const ix=-10.6, iy=gy, lev=(z0,z1)=>ext('z',CrossSection.union([stad([ix-1.5,Y(iy-22)],[ix-1.5,Y(iy+17)],4.4,18),rect(ix-9,ix+1,Y(iy+12),Y(iy+21),1.5)]),z0,z1).subtract(U(cyl('z',ix,Y(iy+4.4),1.5,-99,99,12),cyl('z',ix,Y(iy-7),1.5,-99,99,12),cyl('z',ix-1.5,Y(iy-20),1.6,-99,99,12),cyl('x',Y(iy+16.6),Z(35),1.7,-99,99,10)));
P('idler-lever-a','מנוף לחץ א','Idler-lever-a',{d:[-1,0,.0],k:40},[[lev(Z(30.2),Z(32.4)),'pblack']]);
P('idler-lever-b','מנוף לחץ ב','Idler-lever-b',{d:[-1,0,.0],k:42},[[lev(Z(36.8),Z(39)),'pblack']]);
P('idler-bearing','מסב 693 2RS','693 2RS bearing',{d:[-1,0,0],k:41,spec:'693 2RS'},bearing(4,1.5,4),[mat(T(ix,Y(iy+4.4),Z(32.6)),RX(PI/2)),mat(T(ix,Y(iy-7),Z(32.6)),RX(PI/2))]);
pin('idler-pin','פין מנוף לחץ','Idler pin, 2.9 x 8.5',1.45,8.5,{d:[0,0,1],k:43,spec:'2.9x8.5 mm'},[mat(T(ix,Y(iy+4.4),Z(34.6)),RX(PI/2)),mat(T(ix,Y(iy-7),Z(34.6)),RX(PI/2))]);
S('idler-lever-screw','בורג מנוף לחץ','Idler lever screw','M3*6',[[[ix-6,Y(iy+15),Z(39)],[0,0,1]]],{parent:'idler-lever-b'});
P('idler-shim','דיסקית מנוף','Lever spacer, 13.2 x 3.8 x 0.35',{d:[-1,0,0],k:39,spec:'13.2x3.8x0.35 mm'},[[tube('z',ix-1.5,Y(iy-20),6.6,1.9,Z(39.2),Z(39.55),24),'steel']]);
// tension screws run across the top
const ty=gy+18.6; const swv=(m)=>U(rbox(-2.2,2.2,Y(ty-4),Y(ty+4),Z(29.4),Z(41),1.4,.4)).subtract(U(cyl('x',Y(ty),Z(31.8),1.7,-99,99,10),cyl('x',Y(ty),Z(38.4),1.7,-99,99,10)));
P('idler-swivel','מחזיק קפיץ מסתובב','Idler swivel',{d:[-1,0,0],k:46},[[swv(),'black']],[T(ix-13,0,0),T(ix+16.5,0,0)]);
P('idler-nut','אום לחץ','Idler nut',{d:[-1,0,0],k:47},[[box(ix-18.8,ix-15.4,Y(ty-3.6),Y(ty+3.6),Z(29.4),Z(41)).subtract(U(cyl('x',Y(ty),Z(31.8),1.6,-99,99,10),cyl('x',Y(ty),Z(38.4),1.6,-99,99,10))),'steel']]);
S('idler-tension-screw','בורג לחץ הזנה','Idler tension screw','M3*30',[31.8,38.4].map(z=>[[ix+22.5,Y(ty),Z(z)],[1,0,0]]),{parent:'idler-swivel'});
P('idler-spring','קפיץ 15x5','Tension spring, 15 x 5 mm',{d:[0,1,0],k:45,spec:'15x5 mm'},spr(2.3,.38,13.6,7),[31.8,38.4].map(z=>mat(T(ix+1.7,Y(ty),Z(z)),AX_X)));
// ---------------- hotend
ctx(o({step:12}));
P('nozzle-tube','נחיר Nextruder','High-flow Nextruder nozzle with heatbreak',{d:[0,-1,0],k:52,basis:'doc'},[[U(cyl('y',0,NZ,3.5,Y(14),Y(48),20,.4),cyl('y',0,NZ,1.9,Y(4),Y(14.2),16),cyl('y',0,NZ,3.4,Y(-15.6),Y(4.1),20),cyl('y',0,NZ,4.6,Y(-17.4),Y(-15),6),cone('y',0,NZ,.7,2.9,Y(-20),Y(-17.3),16)).subtract(cyl('y',0,NZ,1.05,Y(-18),Y(60),12)),'gold']]);
P('heater-block','גוף חימום','Heater block',{d:[0,-1,0],k:53,basis:'doc'},[[rbox(-9,11,Y(-14.6),Y(-3),NZ-8,NZ+8,2,.5).subtract(U(cyl('y',0,NZ,3.45,0,999,20),cyl('x',Y(-8.6),NZ-4.6+0,1.55,2,20,12))),'alu']]);
P('heater-sock','שרוול סיליקון','Silicone sock',{d:[0,-1,0],k:55,basis:'photo'},[[rbox(-10.4,12.4,Y(-15.8),Y(-3.6),NZ-9.4,NZ+9.4,3,.5).subtract(U(box(-9.02,11.02,Y(-14.62),Y(5),NZ-8.02,NZ+8.02),cyl('y',0,NZ,4.8,0,999,20))),'smokeblack']]);
P('hotend-therm','חיישן חום','Hotend thermistor',{d:[1,0,0],k:54},[[U(cyl('x',Y(-8.6),NZ-4.6,1.5,3,10.6,12),path([[11,Y(-8.6),NZ-4.6],[16,Y(-6),NZ-9],[20,Y(8),Z(22)],[22,Y(30),Z(20)]],.8)),'wire']]);
S('hotend-thumb','בורג פרפר לראש החם','Hotend thumb screw','M3*10',[22,36].map(y=>[[9.6,Y(y),NZ],[1,0,0]]),{parent:'heatsink',head:'pan',m:'zinc',specBasis:'est'});
P('hotend-ntc','חיישן חום לגוף הקירור','Heatsink thermistor',{d:[0,0,1],k:23.5},[[cyl('z',18,Y(28),1.4,Z(33),Z(41),10),'black']]);
S('ntc-grub','בורג עצירה לחיישן','Thermistor set screw','M3*4',[[[18,Y(30.6),Z(38)],[0,1,0]]],{head:'grub',parent:'heatsink'});
S('ext-set-screw','בורג ניתוק','Set screw','M3*25',[[[gx+18.6,Y(gy+18.6),Z(37)],[0,0,1]]],{head:'grub',parent:'pg-ring'});
// ---------------- cooling
ctx(o({step:13}));
fan('hotend-fan','מאוורר הראש החם','Hotend fan, 40 mm',{d:[-1,0,0],k:60},mat(T(-20,Y(31),Z(35)),RZ(PI/2)),{size:40,th:10,m:'black'});
P('fan-holder','מחזיק מאוורר','Fan holder',{d:[-1,0,0],k:58},[[box(-19.8,-16,Y(11.4),Y(50.6),Z(15.4),Z(54.6)).subtract(U(cyl('x',Y(31),Z(35),18,-99,99,40),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('x',Y(31)+a*16.4,Z(35)+b*16.4,1.65,-99,99,10)))),'pblack']]);
S('hotend-fan-screw','בורג מאוורר','Hotend fan screw','M3*18',[[1,1],[-1,-1]].map(([a,b])=>[[-30,Y(31)+a*16.4,Z(35)+b*16.4],[-1,0,0]]),{parent:'hotend-fan'});
// blower: tilted 45 degrees, drawn in its own frame and turned
const k=Math.SQRT1_2, FM=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-k,-k),new THREE.Vector3(0,-k,k),new THREE.Vector3(-1,0,0)).setPosition(-2,Y(28),Z(74));
const fd=(d)=>new THREE.Vector3(...d).transformDirection(FM).toArray();
blower('blower','מפוח הקירור','Print fan turbine',{d:fd([0,1,0]),k:70},FM,{R:25,th:18,w:24,out:7,m:'black',blades:24});
const shell=(a)=>cs([[-31,-24],[-24,-31],[24,-31],[33,-24],[33,31],[-24,31],[-31,24]].map(([x,z])=>[x*(1-a),z*(1-a)]));
P('fan-case','גוף המפוח','Fan case',{d:fd([0,-1,0]),k:68},[[ext('y',shell(0),-6,19.6).subtract(U(ext('y',shell(.06),-3.6,30),box(20,40,-3,17,-27,-1))),'pblack']],[FM]);
P('fan-cover','כיסוי המפוח','Fan cover',{d:fd([0,1,0]),k:76},[[cham('y',shell(0),19.7,24,0,2).subtract(U(cyl('y',0,0,16.5,0,99,40),cyl('y',0,0,20,0,21.6,40))),'pblack']],[FM]);
S('fan-cover-screw','בורג כיסוי המפוח','Fan cover screw','M3*5',[[-26.4,-20],[-26.4,20],[25,25.6],[-8,28.2],[28.4,4]].map(([x,z])=>[[x,23.0,z],[0,1,0]]).map(([p,d])=>loc(FM,[[p,d]])[0]),{parent:'fan-cover',head:'pan'});
S('blower-screw','בורג מפוח','Fan turbine screw','M3*8',loc(FM,[[[-19.6,19.4,-19.6],[0,1,0]],[[-19.6,19.4,19.6],[0,1,0]]]),{parent:'blower',basis:'doc',specBasis:'est'});
nuts('fan-case-nut','M3nS','גוף המפוח','Fan case',loc(FM,[[[-26.4,15,-20],[0,1,0]],[[-26.4,15,20],[0,1,0]],[[25,15,25.6],[0,1,0]],[[-8,15,28.2],[0,1,0]],[[28.4,15,4],[0,1,0]]]),{parent:'fan-case',d:fd([0,1,0]),k:69});
// duct that blows from all round the nozzle
const ring=tube('y',0,NZ+1,21,13.6,Y(-15.5),Y(-8),40);
const duct=U(ring,H(loc(FM,[[[33,-3,-26],[1,0,0]],[[33,16,-26],[1,0,0]],[[33,-3,0],[1,0,0]],[[33,16,0],[1,0,0]]]).map(([p])=>box(p[0]-1.4,p[0]+1.4,p[1]-1.4,p[1]+1.4,p[2]-1.4,p[2]+1.4)).concat([box(-12,12,Y(-15),Y(-8.4),NZ+17,NZ+20)])));
const ductIn=U(tube('y',0,NZ+1,19.8,14.6,Y(-14.2),Y(-9.2),36),H(loc(FM,[[[34.6,-1.6,-24.5],[1,0,0]],[[34.6,14.6,-24.5],[1,0,0]],[[34.6,-1.6,-1.5],[1,0,0]],[[34.6,14.6,-1.5],[1,0,0]]]).map(([p])=>box(p[0]-1,p[0]+1,p[1]-1.2,p[1]+1.2,p[2]-1.2,p[2]+1.2)).concat([box(-10.6,10.6,Y(-13.8),Y(-9.4),NZ+14.6,NZ+17.4)])),...[...Array(16)].map((_,i)=>box(12,16,Y(-14),Y(-12),-1,1).rotate([0,i*22.5,0]).translate([0,0,NZ+1])));
P('fan-shroud','תעלת אוויר היקפית','360 degree fan shroud',{d:[0,-1,.35],k:78},[[duct.subtract(ductIn),'pblack']]);
P('fan-door','ציר פתיחה של המפוח','Fan door',{d:[1,0,.25],k:66},[[U(...[-24,36].map(x=>H(cyl('x',Y(46),Z(49),4,x-2,x+2,20),cyl('x',Y(40),Z(66),3.4,x-2,x+2,16))),box(-26,38,Y(37.4),Y(41.8),Z(63.4),Z(66.6))).subtract(cyl('x',Y(46),Z(49),1.6,-99,99,10)),'pblack']]);
S('fan-door-screw','בורג ציר המפוח','Fan door hinge screw','M3*30',[[[38,Y(46),Z(49)],[1,0,0]]],{parent:'fan-door'});
// ---------------- LoveBoard behind the motor
ctx(o({step:13,src:['x']}));
const LB=mat(T(gx,Y(gy+4),Z(-3)),RX(PI/2));
P('loveboard','לוח LoveBoard','LoveBoard',{d:[0,0,-1],k:24},pcb(44,46,{chips:[[2,4,7,7,1.2],[-10,-6,4,5,1],[10,-9,4,4,1]],conns:[[-14,14,9,5,6],[0,15,12,5,6],[14,14,8,5,6],[-15,-15,10,5,6],[8,-16,14,6,7]],caps:[[-4,-7,2.4,4]],fill:14}),[mat(LB,RX(PI))]);
P('loveboard-cover','כיסוי LoveBoard','LoveBoard cover',{d:[0,0,-1],k:28},[[rbox(gx-25,gx+25,Y(gy-18),Y(gy+31),Z(-10.4),Z(1.6),4,1.4,'z').subtract(U(rbox(gx-23,gx+23,Y(gy-17.4),Y(gy+29),Z(-8.8),Z(12),3,0,'z'),cyl('y',gx,Z(-3.4),4.4,Y(gy+20),Y(gy+40),24))),'pblack']]);
P('loveboard-cover-r','כיסוי צד ימין','LoveBoard cover, right',{d:[1,0,0],k:30},[[rbox(gx+22.6,gx+27,Y(gy-24),Y(gy+24),Z(8),Z(36),3,.8,'x').subtract(box(gx+20,gx+25,Y(gy-22),Y(gy+22),Z(9.6),Z(34.6))),'pblack']]);
S('loveboard-screw','בורג LoveBoard','LoveBoard screw','M3*6',[[[gx-19,Y(gy+23.6),Z(-4.62)],[0,0,-1]]],{parent:'loveboard'});
S('loveboard-cover-screw','בורג כיסוי LoveBoard','LoveBoard cover screw','M3*10',[[[gx+27,Y(gy),Z(24)],[1,0,0]]],{parent:'loveboard-cover-r'});
const CB=[gx,Y(gy+33),Z(-3.4)];
P('x-carriage-back','גב העגלה','X carriage back',{d:[0,0,-1],k:32},[[rbox(cx-15,cx+15,Y(11),Y(34.6),Z(-14),Z(-10.52),3,1,'z').add(rbox(cx-8,cx+8,Y(34),Y(52),Z(-14),Z(-10.52),2,1,'z')).subtract(cyl('z',cx,Y(23),6,-99,99,24)),'pblack']]);
S('x-carriage-back-screw','בורג גב העגלה','X carriage back screw','M3*18',[[cx-11,31],[cx+11,31]].map(([x,y])=>[[x,Y(y),Z(-14)],[0,0,-1]]),{parent:'x-carriage-back'});
S('x-carriage-back-screw2','בורג גב העגלה, קצר','X carriage back screw, short','M3*10',[[[cx,Y(14),Z(-14)],[0,0,-1]]],{parent:'x-carriage-back'});
P('ext-cable-holder','מחזיק כבל ראש','Extruder cable holder',{d:[0,1,0],k:34},[[tube('y',CB[0],CB[2],8,4.6,Y(gy+31.2),Y(gy+43),24).add(box(CB[0]-10,CB[0]+10,Y(gy+31.2),Y(gy+34),Z(-10),Z(3))).subtract(cyl('y',CB[0],CB[2],4.6,0,999,20)),'pblack']]);
S('ext-cable-screw','בורג מחזיק כבל ראש','Extruder cable holder screw','M3*40',[[[CB[0]+8.4,Y(gy+34),Z(0)],[0,1,0]]],{parent:'ext-cable-holder'});
zips('head-zip','אזיקון כבל ראש','Zip tie, head cable',8.1,{d:[0,1,0],k:36},[T(CB[0],Y(gy+38),CB[2])]);
// filament path of the MMU version: PTFE holder on top of the extruder
ctx(o({step:15,src:['mount','mmu']}));
P('ext-ptfe-holder','מחזיק צינור עליון','Extruder PTFE holder',{d:[0,1,0],k:80},[[U(rbox(-6.4,2.6+4,Y(gy+22.3),Y(gy+31),NZ-6,NZ+6,1.6,.6)).subtract(cyl('y',0,NZ,2.6,0,999,16)),'pblack']]);
P('m5-fitting-low','מחבר מהיר M5-4','M5-4 push fitting',{d:[0,1,0],k:82,spec:'M5-4'},[[U(cyl('y',0,NZ,4,Y(gy+31.1),Y(gy+35),6),tube('y',0,NZ,3.9,2.1,Y(gy+35),Y(gy+40),18)).subtract(cyl('y',0,NZ,2.05,0,999,14)),'steel']]);
export const EXT_IN=[0,Y(gy+36),NZ], CABLE_OUT=[CB[0],Y(gy+43),CB[2]];
