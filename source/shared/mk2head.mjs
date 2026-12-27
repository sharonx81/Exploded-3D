// Extruder of the MK2 generation: three-bearing carriage, direct drive with one hobbed pulley and a 625 pressure bearing, motor in front.
import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,cone,tube,U,H,gear,path,CrossSection,T,RX,RY,RZ,mat,THREE } from '../engine/lib.mjs';
import { P,S as S0,ctx,parts } from '../engine/reg.mjs';
import { motor,bearing,fan,blower,loc } from '../engine/std.mjs';
import { PI,I,sg,nuts,lm8,spr,zips,AX_X,AX_Z } from './i3.mjs';
import { hotendV6 } from './i3parts.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o});
export const headMk2=({YL,ZR,st=10,srcC=['man'],src=['man'],m='porange'})=>{ const Y=(v)=>YL+v, Z=(v)=>ZR+v, NZ=ZR+27, yU=45, B=m;
ctx({asm:'head',step:st,src:srcC,basis:'doc'});
P('h-bearing','מסב לינארי LM8UU','LM8UU linear bearing',{d:[0,0,-1],k:6,spec:'LM8UU',geo:'doc'},lm8(),[mat(T(-13,Y(yU),ZR),AX_X),mat(T(13,Y(yU),ZR),AX_X),mat(T(0,YL,ZR),AX_X)]);
const chan=U(cyl('x',Y(yU),ZR,7.55,-25.3,25.3,32),cyl('x',YL,ZR,7.55,-12.2,12.2,32),cyl('x',YL,ZR,4.8,-99,99,24),cyl('x',Y(yU),ZR,4.8,-99,99,24));
const zs=(x,y)=>tube('x',Y(y),ZR,9.3,7.4,x-1.5,x+1.5,28);
P('x-carriage','עגלת X','X-carriage',{d:[0,0,0],k:0,geo:'doc'},[[U(ext('z',CrossSection.union([rect(-26,26,Y(16),Y(57),1.5),cs([[-15,Y(-12)],[-11,Y(-17)],[11,Y(-17)],[15,Y(-12)],[15,Y(20)],[-15,Y(20)]]),cs([[-26,Y(50)],[2,Y(50)],[2,Y(73)],[-20,Y(73)],[-26,Y(66)]])]),Z(5),Z(12)),
   box(-26,26,Y(34.6),Y(56.4),Z(.2),Z(5.1)),box(-14.6,14.6,Y(-11),Y(9.6),Z(.2),Z(5.1)),box(-20,20,Y(9.8),Y(21.4),Z(-4),Z(5.1)),ext('x',cs([[Z(5.1),Y(-17)],[Z(-8),Y(-17)],[Z(-13),Y(-12)],[Z(-13),Y(-8)],[Z(-8.4),Y(-8)],[Z(0),Y(-9.4)],[Z(5.1),Y(-9.4)]]),-9,9))
   .subtract(U(chan,...[-20,-6,6,20].map(x=>zs(x,yU)),...[-7,7].map(x=>zs(x,0)),box(-99,-9,Y(14.6),Y(17.6),Z(-9),Z(3.2)),box(9,99,Y(14.6),Y(17.6),Z(-9),Z(3.2)),...sg.map(s=>cyl('z',s*12,Y(24.5),1.65,-99,99,12)),cyl('z',-20,Y(67),1.65,-99,99,12))),B]]);
P('carriage-zip','אזיקון 100 מ"מ','Zip tie, 100 mm',{d:[0,0,-1],k:12},[[tube('x',0,0,9,7.7,-1.2,1.2,28).add(box(-2,2,-3.2,2.4,-12,-8.2)),'black']],[...[-20,-6,6,20].map(x=>T(x,Y(yU),ZR)),...[-7,7].map(x=>T(x,YL,ZR))]);
S('carriage-screw','בורג עגלה למכבש, ארוך','X-carriage to extruder screw, long','M3*40',[[[12,Y(24.5),Z(42)],[0,0,1]]],{parent:'extruder-cover'});
S('carriage-screw-s','בורג עגלה למכבש','X-carriage to extruder screw','M3*18',[[[-12,Y(24.5),Z(20.4)],[0,0,1]]],{parent:'extruder-body'});
nuts('carriage-nut','M3nN','עגלת X','X-carriage',sg.map(s=>[[s*12,Y(24.5),Z(3.6)],[0,0,-1]]),{parent:'x-carriage',d:[0,0,-1],k:7});
// ---- body and cover, split along the filament
ctx({asm:'head',step:st+2,src,basis:'doc'});
const mx=-4, my=52, bx=8.9, bore=(r,a,b)=>cyl('y',0,NZ,r,a,b,20);
const hot=U(cyl('y',0,NZ,11.7,Y(-26),Y(17.4),36),cyl('y',0,NZ,8.1,Y(17),Y(25),28),cyl('y',0,NZ,6.1,Y(24),Y(30),24),cyl('y',0,NZ,8.1,Y(29.6),Y(34.2),28),bore(2.1,0,999));
const vents=U(...[-14,-4].map(y=>box(-30,-13,Y(y+6-7),Y(y+13-7),Z(17),Z(37))),...[0,1,2].map(i=>box(10,30,Y(-12+i*9),Y(-6+i*9),Z(17),Z(37))));
const Mh=[[1,1],[1,-1],[-1,-1],[-1,1]];
const gearC=U(cyl('z',mx,Y(my),6.2,Z(15),Z(43),32),cyl('z',bx,Y(my),8.6,Z(18),Z(36),32));
P('extruder-body','גוף המכבש','Extruder-body',{d:[0,0,1],k:10,geo:'doc'},[[U(ext('z',rect(-17.5,17.5,Y(-13),Y(31)),Z(12.1),NZ-.05),ext('z',cs([[-25.5,Y(31)],[17.5,Y(31)],[17.5,Y(40)],[17.5,Y(73)],[-22,Y(73)],[-25.5,Y(70)]]),Z(12.1),Z(42)),ext('z',cs([[-28,Y(19)],[-24.5,Y(17)],[-17,Y(20)],[-17,Y(32)],[-28,Y(32)]]),Z(12.1),NZ-.05),box(16,31,Y(-24),Y(-4),Z(12.1),Z(21)),H(box(16,17.6,Y(-12),Y(-3),Z(12.1),Z(21)),box(16,31,Y(-14),Y(-5),Z(12.1),Z(21))))
  .subtract(U(hot,vents,gearC,box(3.4,40,Y(31.05),Y(74),Z(15.8),Z(43)),cyl('z',mx,Y(my),11.4,Z(39.8),Z(43),36),cyl('y',24,Z(16.6),4.06,0,999,24),box(23.2,40,Y(-40),Y(0),Z(16.1),Z(17.1)),cyl('x',Y(-9),Z(16.6),1.6,20,40,12).subtract(box(20,24,0,999,-99,99)),
    ...Mh.map(([a,b])=>cyl('z',mx+a*15.5,Y(my)+b*15.5,1.65,-99,99,10)),...sg.map(s=>cyl('z',s*12,Y(24.5),1.65,-99,99,12)),cyl('z',-12,Y(24.5),3.1,Z(20.4),99,16),cyl('z',-23.6,Y(26.5),1.65,-99,99,12),...sg.map(s=>cyl('x',Y(69),NZ+s*8.5,1.65,-99,99,12)))),B]]);
P('extruder-cover','כיסוי המכבש','Extruder-cover',{d:[0,0,1],k:26,geo:'doc'},[[U(ext('z',rect(-17.5,17.5,Y(-24),Y(30.8)),NZ+.05,Z(42)),ext('z',cs([[-28,Y(20)],[-24,Y(17)],[-17,Y(20)],[-17,Y(30.8)],[-28,Y(30.8)]]),NZ+.05,Z(42)),ext('z',CrossSection.hull([circ(30.5,Y(-14),5.4,6),rect(15,17,Y(-13),Y(-5))]),Z(34),Z(42)),ext('z',CrossSection.hull([circ(12.5,Y(-25),4.6,6),rect(8,17,Y(-23),Y(-20))]),Z(34),Z(42)))
  .subtract(U(hot,vents,box(-10,15.9,Y(-27),Y(-13.4),Z(10),Z(36.4)),...sg.map(s=>cyl('z',s*12,Y(24.5),1.65,-99,99,12)),cyl('z',-23.6,Y(26.5),1.65,-99,99,12),cyl('z',30.5,Y(-14),1.65,-99,99,12),cyl('z',12.5,Y(-25),1.65,-99,99,12))),B]]);
S('cover-screw-long','בורג ארוך של הכיסוי','Extruder-cover long screw','M3*40',[[[-23.6,Y(26.5),Z(42)],[0,0,1]]],{parent:'extruder-cover'});
nuts('cover-nut','M3n','גוף המכבש','Extruder-body',[[[-23.6,Y(26.5),Z(3.6+9.8)],[0,0,-1]]],{parent:'extruder-body',d:[0,0,-1],k:9});
nuts('cover-nut2','M3n','כיסוי המכבש','Extruder-cover',[[[-12,Y(24.5),Z(30)],[0,0,-1]],[[30.5,Y(-14),Z(37)],[0,0,-1]],[[12.5,Y(-25),Z(37)],[0,0,-1]]],{parent:'extruder-cover',d:[0,0,-1],k:25});
// motor in front, hobbed pulley on its shaft
motor('e-motor','מנוע המכבש','Extruder motor',{d:[0,0,1],k:40},mat(T(mx,Y(my),Z(42.05)),RX(-PI/2)),{len:38,shaft:24});
parts.filter(p=>p.id==='e-motor-rear').forEach(p=>p.bodies=p.bodies.map(([g,q])=>[g,q==='alu'?'pblack':q]));
S('e-motor-screw','בורג מנוע המכבש','Extruder motor screw','M3*30',[[mx-15.5,Y(my+15.5),Z(12.1)],[mx-15.5,Y(my-15.5),Z(12.1)]].map(p=>[p,[0,0,-1]]),{parent:'extruder-body'});
P('hob','גלגל הזנה מחורץ','Hobbed pulley',{d:[0,0,-1],k:42},[[U(tube('z',mx,Y(my),4.4,2.52,Z(20.6),NZ-1.8,28),gear('z',mx,Y(my),3.9,26,NZ-1.8,NZ+1.8,2.52,.5),tube('z',mx,Y(my),4.4,2.52,NZ+1.8,Z(31.6),28)),'steel']]);
S('hob-grub','בורג עצירה לגלגל ההזנה','Hobbed pulley set screw','M3*4',[[[mx-4.4,Y(my),Z(22.6)],[-1,0,0]]],{head:'grub',parent:'hob',specBasis:'est'});
hotendV6(T(0,Y(-31),NZ),{src,step:st+1,k:50,sock:false,wires:[[[9.5,10.6,-9.4],[9.5,10.8,-15],[7,11,-36],[3,20,-46],[-8,50,-47],[-17,80,-44],[-18,94,-36]],[[-8,11,-4.6],[-11.6,10.8,-9],[-12,10.6,-30],[-12,18,-46],[-16,50,-48],[-21,80,-45],[-21,94,-36]]]});
// idler plate on the right with the 625 bearing
P('extruder-idler','זרוע לחץ','Extruder-idler',{d:[1,0,0],k:30,geo:'doc'},[[ext('x',cs([[Z(15.9),Y(35)],[Z(38.5),Y(35)],[Z(38.5),Y(73)],[NZ+5.2,Y(73.5)],[NZ+5.2,Y(87)],[NZ+3,Y(91)],[NZ-3,Y(91)],[NZ-5.2,Y(87)],[NZ-5.2,Y(73.5)],[Z(15.9),Y(73)]]),8,18).add(cyl('z',14,Y(35.6),4.4,Z(15.9),Z(38.5),20)).subtract(U(cyl('z',bx,Y(my),8.6,NZ-4,NZ+4,32),cyl('z',bx,Y(my),2.55,NZ-9,NZ+9,18),box(0,bx,Y(my-2.5),Y(my+2.5),NZ-9,NZ+9),cyl('z',14,Y(35.6),1.65,-99,99,12),...sg.map(s=>ext('x',stad([NZ+s*8.5,Y(67.6)],[NZ+s*8.5,Y(70.4)],1.8,12),0,30)),cyl('x',Y(86),NZ,3.4,15,20,20))),B]]);
P('idler-bearing','מסב 625','625 bearing',{d:[-1,0,0],k:29,spec:'625'},bearing(8,2.55,5),[mat(T(bx,Y(my),NZ-2.5),RX(PI/2))]);
P('idler-shaft','ציר 5x16','Shaft, 5 x 16 mm',{d:[-1,0,0],k:28,spec:'5x16 mm'},[[cyl('z',bx,Y(my),2.5,NZ-8,NZ+8,18,.3),'steel']]);
P('idler-washer','דסקית M5','M5 washer',{d:[-1,0,0],k:27,spec:'M5w'},[[tube('z',bx,Y(my),4.8,2.6,-.5,.5,22),'zinc']],[T(0,0,NZ-3.2),T(0,0,NZ+3.2)]);
S('idler-pivot','בורג ציר לזרוע הלחץ','Extruder-idler pivot screw','M3*40',[[[14,Y(35.6),Z(42)],[0,0,1]]],{parent:'extruder-idler'});
nuts('idler-pivot-nut','M3n','ציר זרוע הלחץ','Extruder-idler pivot',[[[14,Y(35.6),Z(13.4)],[0,0,-1]]],{parent:'extruder-body',d:[0,0,-1],k:9.4});
S('idler-tension','בורג לחץ הזנה','Extruder-idler tension screw','M3*40',sg.map(s=>[[29.4,Y(69),NZ+s*8.5],[1,0,0]]),{parent:'extruder-idler'});
P('idler-spring','קפיץ לחץ','Extruder-idler spring',{d:[1,0,0],k:36},spr(2.7,.55,9.6,6),sg.map(s=>mat(T(23.4,Y(69),NZ+s*8.5),AX_X)));
P('idler-washer-m3','דסקית M3','M3 washer',{d:[1,0,0],k:37,spec:'M3w'},[[tube('x',0,0,3.5,1.6,-.25,.25,20),'zinc']],sg.flatMap(s=>[18.3,28.9].map(x=>T(x,Y(69),NZ+s*8.5))));
nuts('idler-nut','M3nS','גוף המכבש','Extruder-body',sg.map(s=>[[-10,Y(69),NZ+s*8.5],[1,0,0]]),{parent:'extruder-body',d:[0,1,0],k:11});
nuts('idler-nut2','M3nS','זרוע לחץ','Extruder-idler',[[[11,Y(41),NZ-9],[1,0,0]],[[11,Y(41),NZ+9],[1,0,0]]],{parent:'extruder-idler',d:[-1,0,0],k:26});
// ---- fans, nozzle duct, probe
ctx({asm:'head',step:st+3,src,basis:'doc'});
fan('hotend-fan','מאוורר הראש החם','Left hotend fan, 30 mm',{d:[-1,0,0],k:70},mat(T(-17.6,Y(1.5),NZ),RZ(PI/2)),{size:30,th:10,m:'black',mr:'dark'});
S('hotend-fan-screw','בורג מאוורר הראש החם','Hotend fan screw','M3*18',Mh.map(([a,b])=>[[-27.6,Y(1.5)+a*12.2,NZ+b*12.2],[-1,0,0]]),{parent:'hotend-fan'});
const FM=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(-1,0,0)).setPosition(9.25,Y(5.25),Z(42.1));
blower('print-fan','מאוורר קירור ההדפסה','Front print fan, 5015 blower',{d:[0,0,1],k:80},FM,{R:25,th:13.6,w:20,out:2,m:'black'});
{ const ear=(x,z)=>ext('y',CrossSection.hull([circ(x,z,3.6,18),circ(x*.55,z*.55,6,14)]).subtract(circ(0,0,24.9,48)).subtract(circ(x,z,1.75,12)),.2,13.4); const f=parts.find(p=>p.id==='print-fan'); f.bodies[0][0]=f.bodies[0][0].add(U(ear(-19.25,21.25),ear(19.25,-21.25))); }
S('print-fan-screw','בורג מאוורר ההדפסה','Front print fan screw','M3*20',[[[-12,Y(24.5),Z(57.2)],[0,0,1]],[[30.5,Y(-14),Z(57.2)],[0,0,1]]],{parent:'print-fan'});
const dO=H(box(-20.6,8.6,Y(-31),Y(-23.4),Z(43),Z(56)),box(-11,8.6,Y(-30.6),Y(-25.4),Z(37.4),Z(42))), dI=H(box(-19,7,Y(-29.6),Y(-22),Z(43.4),Z(54.4)),box(-9.4,7,Y(-29.6),Y(-26.6),Z(36),Z(42)));
P('fan-nozzle','נחיר אוויר','Fan-nozzle',{d:[0,-1,.5],k:84,geo:'doc'},[[U(dO.subtract(dI),ext('z',CrossSection.hull([circ(12.5,Y(-25),4.4,6),rect(7,8.6,Y(-30.4),Y(-22))]),Z(43),Z(56))).subtract(cyl('z',12.5,Y(-25),1.65,-99,199,12)),B]]);
S('fan-nozzle-screw','בורג נחיר האוויר','Fan-nozzle screw','M3*20',[[[12.5,Y(-25),Z(56)],[0,0,1]]],{parent:'fan-nozzle'});
P('pinda','חיישן P.I.N.D.A.','P.I.N.D.A. probe',{d:[0,-1,0],k:90},[[cyl('y',24,Z(16.6),4,Y(-29.6),Y(6),24,.3),'steel'],[cyl('y',24,Z(16.6),3.6,Y(-30.2),Y(-29.62),20),'blue'],[cyl('y',24,Z(16.6),2,Y(6.02),Y(15),14,.4),'black']]);
S('pinda-screw','בורג החיישן','P.I.N.D.A. probe screw','M3*10',[[[31,Y(-9),Z(16.6)],[1,0,0]]],{parent:'pinda'});
// ---- cable holder: two arms behind the carriage that squeeze the bundle
ctx({asm:'head',step:st+4,src,basis:'doc'});
const arm=(s)=>ext('z',cs([[-20+s*1.2,Y(58.6)],[-20+s*12,Y(58.6)],[-20+s*12.4,Y(70)],[-20+s*8.6,Y(93)],[-20+s*4,Y(92)],[-20+s*6.4,Y(74)],[-20+s*2.6,Y(72)]].map(p=>s>0?p:p).slice()),Z(-3),Z(4.9));

[-1,1].forEach((s,i)=>P('cable-holder-'+'lr'[i],'מחזיק כבלים, חצי '+(i+1),'Cable-holder, half '+(i+1),{d:[s*.6,0,-1],k:20,geo:'doc'},[[ (s>0?arm(1):arm(1).translate([20,0,0]).mirror([1,0,0]).translate([-20,0,0])).subtract(cyl('x',Y(63.4),Z(1),1.65,-99,99,12)),B]]));
S('cable-holder-screw','בורג מחזיק הכבלים','Cable-holder screw','M3*40',[[[-7.9,Y(63.4),Z(1)],[1,0,0]]],{parent:'cable-holder-r'});
nuts('cable-holder-nut','M3n','מחזיק הכבלים','Cable-holder',[[[-33.4,Y(63.4),Z(1)],[1,0,0]]],{parent:'cable-holder-l',d:[-1,0,0],k:22});
zips('cable-holder-zip','אזיקון מחזיק הכבלים','Zip tie, cable holder',8.2,{d:[0,0,-1],k:24},[78,86].map(y=>mat(T(-20,Y(y),Z(-5)),I)));
return {in:[0,Y(74),NZ],cable:[-20,Y(86),Z(-6.5)]}; };
