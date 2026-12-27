import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,cone,tube,U,H,gear,path,CrossSection,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S as S0,ctx,parts } from '../../engine/reg.mjs';
import { motor,bearing,fan,blower,loc } from '../../engine/std.mjs';
import { PI,I,sg,nuts,lm8,spr,zips,AX_X,AX_Z } from '../../shared/i3.mjs';
import { washer } from '../../shared/mk2.mjs';
import { hotendV6 } from '../../shared/i3parts.mjs';
import { YL,ZR,NZ } from './dims.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), Y=(v)=>YL+v, Z=(v)=>ZR+v, yU=45, B='porange';
ctx({asm:'head',step:8,src:['man','git'],basis:'doc'});
P('h-bearing','מסב לינארי LM8UU','LM8UU linear bearing',{d:[0,0,-1],k:6,spec:'LM8UU',geo:'doc'},lm8(),[mat(T(-13,Y(yU),ZR),AX_X),mat(T(13,Y(yU),ZR),AX_X),mat(T(0,YL,ZR),AX_X)]);
const chan=U(cyl('x',Y(yU),ZR,7.55,-25.3,25.3,32),cyl('x',YL,ZR,7.55,-12.2,12.2,32),cyl('x',YL,ZR,4.8,-99,99,24),cyl('x',Y(yU),ZR,4.8,-99,99,24));
const zs=(x,y)=>tube('x',Y(y),ZR,9.3,7.4,x-1.5,x+1.5,28), zx=[-18,-6,6,18], EAR=[13.5,-15.5];
P('x-carriage','עגלת X','X-carriage',{d:[0,0,0],k:0,geo:'doc'},[[U(ext('z',CrossSection.union([cs([[-29,Y(30)],[29,Y(30)],[29,Y(52)],[24,Y(57)],[-24,Y(57)],[-29,Y(52)]]),cs([[-16.5,Y(-6)],[-11,Y(-12)],[16.5,Y(-12)],[16.5,Y(31)],[-16.5,Y(31)]])]),Z(5),Z(12)),ext('z',CrossSection.circle(5,6).rotate(30).translate([EAR[0],Y(EAR[1])]),Z(0),Z(12)),
   box(-29,29,Y(33.6),Y(56),Z(.2),Z(5.1)),box(-16.5,16.5,Y(-11),Y(9.6),Z(.2),Z(5.1)),box(-16.5,16.5,Y(20),Y(36),Z(-4),Z(5.1)),box(-6.7,-2,Y(20),Y(29),Z(-10),Z(-3.9)))
   .subtract(U(chan,...zx.map(x=>zs(x,yU)),...[-6,6].map(x=>zs(x,0)),box(-99,99,Y(29.3),Y(30.9),Z(-9),Z(5.6)),box(-1.8,1.8,Y(19),Y(29.4),Z(-3.8),Z(5)),...[...Array(17)].map((_,i)=>box(-16.6+i*2,-15.5+i*2,Y(28.5),Y(29.4),Z(-9),Z(5.6))),...sg.map(s=>cyl('z',s*12,Y(24.5),1.65,-99,99,12)),cyl('z',EAR[0],Y(EAR[1]),1.65,-99,99,12),cyl('x',Y(25),Z(-6),1.6,-9,0,12))),B]]);
P('carriage-zip','אזיקון מסב','Zip tie, X bearing',{d:[0,0,-1],k:12},[[tube('x',0,0,9,7.7,-1.2,1.2,28).add(box(-2,2,3.6,9,-10.4,-6.6)),'black']],[...zx.map(x=>T(x,Y(yU),ZR)),...[-6,6].map(x=>T(x,YL,ZR))]);
S('carriage-screw','בורג מכבש לעגלה','Extruder to X-carriage screw','M3*40',sg.map(s=>[[s*12,Y(24.5),Z(39)],[0,0,1]]),{parent:'extruder-front'});
nuts('carriage-nut','M3n','עגלת X','X-carriage',sg.map(s=>[[s*12,Y(24.5),Z(.8)],[0,0,-1]]),{parent:'x-carriage',d:[0,0,-1],k:7});
// ---- two mirrored halves of 15 mm each
ctx({asm:'head',step:10,src:['man','git'],basis:'doc'});
const mx=-3.5, my=52, bx=9.4, bore=(r,a,b)=>cyl('y',0,NZ,r,a,b,20);
const hot=U(cyl('y',0,NZ,11.55,Y(-30),Y(18),40),cyl('y',0,NZ,8.13,Y(17.4),Y(21.2),28),cyl('y',0,NZ,6.13,Y(11),Y(30),24),cyl('y',0,NZ,8.13,Y(26.8),Y(31.2),28),cyl('y',0,NZ,3.75,Y(31),Y(35),20),cyl('y',0,NZ,2.1,Y(34),Y(54),16),cone('y',0,NZ,1.1,1.9,Y(72),Y(73.2),16),cyl('y',0,NZ,1.1,Y(50),Y(74),12),
  ...[-2.5,0,2.5].map(d=>cyl('x',Y(3+d),NZ,11.4,-30,0,40)));
const grill=[-2.5,0,2.5].map(d=>cyl('x',Y(3+d),NZ,11.4,0,30,40)).reduce((a,b)=>a.add(b)).subtract(U(...[0,1,2,3,4].map(i=>box(12,18,Y(-7+i*5),Y(-5.6+i*5),0,99).transform([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1])),...[-6,-.5,5].map(z=>box(13.6,16.4,Y(-12),Y(18),NZ+z,NZ+z+1))));
const mh=[[-1,1],[-1,-1],[1,-1]];
const sec=CrossSection.union([rect(-17.5,17.5,Y(-13),Y(31)),cs([[-24.5,Y(31)],[17.5,Y(31)],[17.5,Y(40.6)],[2.4,Y(40.6)],[2.4,Y(73)],[-21.6,Y(73)],[-24.5,Y(70)]]),cs([[-27.5,Y(19)],[-17,Y(19)],[-17,Y(33)],[-24.5,Y(33)],[-27.5,Y(28)]])]);
const cut=U(hot,grill,cyl('x',Y(my),NZ,10,-30,mx,40),cone('x',Y(my),NZ,13.5,10,-25,-20,40),cyl('z',mx,Y(my),11.4,Z(-9),Z(17),36),cyl('z',mx,Y(my),11.4,Z(37),Z(43),36),cyl('z',mx,Y(my),4.6,Z(-9),Z(43),24),cyl('z',mx+13,Y(my),8.6,Z(-9),Z(43),36),
  ...mh.map(([a,b])=>cyl('z',mx+a*15.5,Y(my)+b*15.5,1.65,-99,99,10)),...mh.map(([a,b])=>cyl('z',mx+a*15.5,Y(my)+b*15.5,3.1,Z(11),Z(16.5),16)),...sg.map(s=>cyl('z',s*12,Y(24.5),1.65,-99,99,12)),...sg.map(s=>cyl('z',s*12,Y(24.5),3.1,Z(39),Z(43),16)),
  cyl('z',-19.5,Y(21),2.2,-99,99,12),box(-29,-17.6,Y(17),Y(21),NZ-9,NZ+9),...sg.map(s=>cyl('x',Y(69),NZ+s*8.5,1.65,-99,99,12)),box(-17.7,-13,Y(-9.5),Y(-8),0,1),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('x',Y(3)+a*12,NZ+b*12,1.45,-30,-9.5,10)));
P('extruder-back','גוף המכבש, חצי אחורי','Extruder-body, carriage side',{d:[0,0,1],k:10,geo:'doc'},[[ext('z',sec,Z(12.1),NZ-.03).subtract(cut),B]]);
P('extruder-front','גוף המכבש, חצי קדמי','Extruder-body, motor side',{d:[0,0,1],k:26,geo:'doc'},[[ext('z',sec,NZ+.03,Z(42)).subtract(cut),B]]);
motor('e-motor','מנוע המכבש','Extruder motor',{d:[0,0,1],k:40},mat(T(mx,Y(my),Z(42.05)),RX(-PI/2),RY(PI)),{len:38,shaft:24});
S('e-motor-screw','בורג מנוע המכבש','Extruder motor screw','M3*30',mh.map(([a,b])=>[[mx+a*15.5,Y(my)+b*15.5,Z(16.5)],[0,0,-1]]),{parent:'extruder-back'});
P('hob','גלגל הזנה מחורץ','Hobbed pulley',{d:[0,0,-1],k:42,basis:'photo'},[[U(tube('z',mx,Y(my),4.4,2.52,Z(20.6),NZ-1.8,28),gear('z',mx,Y(my),3.4,24,NZ-1.8,NZ+1.8,2.52,.4),tube('z',mx,Y(my),4.4,2.52,NZ+1.8,Z(31.6),28)),'gold']]);
S('hob-grub','בורג עצירה לגלגל ההזנה','Hobbed pulley set screw','M3*4',[[[mx-4.4,Y(my),Z(30)],[-1,0,0]]],{head:'grub',parent:'hob',specBasis:'est'});
hotendV6(T(0,Y(-34),NZ),{src:['man','blog'],step:9,k:50,sock:false,wires:[[[9.5,10.6,-9.4],[4,9.4,-16],[-10,9,-26],[-20,9,-38],[-26,20,-50],[-26,40,-56],[-20,52,-58]],[[-8,11,-4.6],[-12,9.4,-9],[-17,8.4,-26],[-25,8.4,-38],[-31,20,-50],[-30,40,-56],[-22,55,-58]]]});
for(const p of parts) if(p.id==='he-sink'){ p.name=p.name; p.he&&(p.he='גוף קירור E3D V6 Lite'); }
P('extruder-idler','זרוע לחץ','Extruder-idler',{d:[1,0,0],k:30,geo:'doc'},[[ext('x',cs([[Z(15.9),Y(41)],[Z(38.1),Y(41)],[Z(38.1),Y(73)],[NZ+5,Y(73.5)],[NZ+5,Y(86)],[NZ+3,Y(90)],[NZ-3,Y(90)],[NZ-5,Y(86)],[NZ-5,Y(73.5)],[Z(15.9),Y(73)]]),8.2,18.2).add(ext('x',cs([[Z(17.2),Y(41.2)],[Z(36.8),Y(41.2)],[Z(36.8),Y(40.8)],[Z(17.2),Y(40.8)]]),8.2,18.2)).subtract(U(cyl('z',bx,Y(my),8.6,NZ-4,NZ+4,32),cyl('z',bx,Y(my),2.55,NZ-9,NZ+9,18),box(0,bx,Y(my-2.5),Y(my+2.5),NZ-9,NZ+9),box(8,19,Y(my-3.6),Y(my+3.6),NZ-3.4,NZ+3.4),...sg.map(s=>ext('x',stad([NZ+s*8.5,Y(67.6)],[NZ+s*8.5,Y(70.4)],1.8,12),0,30)))),B]]);
P('idler-bearing','מסב 625','625 bearing',{d:[-1,0,0],k:29,spec:'625'},bearing(8,2.55,5),[mat(T(bx,Y(my),NZ-2.5),RX(PI/2))]);
P('idler-shaft','ציר 5x16','Shaft, 5 x 16 mm',{d:[-1,0,0],k:28,spec:'5x16 mm'},[[cyl('z',bx,Y(my),2.5,NZ-8,NZ+8,18,.3),'steel']]);
P('idler-washer','דסקית M5','M5 washer',{d:[-1,0,0],k:27,spec:'M5w'},[[tube('z',bx,Y(my),4.8,2.6,-.5,.5,22),'zinc']],[T(0,0,NZ-3.2),T(0,0,NZ+3.2)]);
S('idler-tension','בורג לחץ הזנה','Extruder idler screw','M3*40',sg.map(s=>[[31.6,Y(69),NZ+s*8.5],[1,0,0]]),{parent:'extruder-idler'});
P('idler-spring','קפיץ לחץ','Extruder spring',{d:[1,0,0],k:36},spr(2.7,.55,11.6,7),sg.map(s=>mat(T(24.8,Y(69),NZ+s*8.5),AX_X)));
P('idler-washer-m3','דסקית M3','M3 washer, idler screw',{d:[1,0,0],k:37,spec:'M3w'},[[tube('x',0,0,3.5,1.6,-.25,.25,20),'zinc']],sg.flatMap(s=>[18.5,31.2].map(x=>T(x,Y(69),NZ+s*8.5))));
nuts('idler-nut','M3n','גוף המכבש','Extruder-body',sg.map(s=>[[-4,Y(69),NZ+s*8.5],[1,0,0]]),{parent:'extruder-back',d:[0,1,0],k:11});
// ---- fans
ctx({asm:'head',step:11,src:['man','git'],basis:'doc'});
fan('hotend-fan','מאוורר הראש החם','Extruder fan, 30 mm',{d:[-1,0,0],k:70},mat(T(-17.6,Y(3),NZ),RZ(PI/2)),{size:30,th:10,m:'black',mr:'dark'});
S('hotend-fan-screw','בורג מאוורר הראש החם','Extruder fan screw','M3*18',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[-27.6,Y(3)+a*12.2,NZ+b*12.2],[-1,0,0]]),{parent:'hotend-fan'});
// turbine behind the carriage, blowing under it
const A=new THREE.Vector3(.6,-.8,0), FX=-47, FY=9, zf=Z(-17.2), FM=new THREE.Matrix4().makeBasis(A,new THREE.Vector3(0,0,-1),new THREE.Vector3(.8,.6,0)).setPosition(FX,Y(FY),zf);
blower('print-fan','מאוורר קירור ההדפסה','Print fan, 5015 turbine',{d:[0,0,-1],k:80},FM,{R:25,th:13.6,w:20,out:3,m:'black'});
const E1=[-19.25,21.25],E2=[19.25,-21.25], ear=(x,z)=>ext('y',CrossSection.hull([circ(x,z,3.6,18),circ(x*.55,z*.55,6,14)]).subtract(circ(0,0,24.9,48)).subtract(circ(x,z,1.75,12)),.2,13.4);
{ const f=parts.find(p=>p.id==='print-fan'); f.bodies[0][0]=f.bodies[0][0].add(U(ear(...E1),ear(...E2))); }
const wp=(x,z)=>[FX+.6*x+.8*z,Y(FY)-.8*x+.6*z], e1=wp(...E1), e2=wp(...E2), oa=wp(28.2,4.4), ob=wp(28.2,25.6);
const zb=Z(-13), plate=CrossSection.union([CrossSection.hull([circ(...e1,4.4,20),circ(-14,Y(25),5,16)]),CrossSection.hull([circ(...e1,4.4,20),circ(e1[0]-13,e1[1]-4,3.4,16)]),CrossSection.hull([circ(...oa,3,14),circ(...wp(27,-8),3,14)]),CrossSection.hull([circ(...wp(27,-8),3,14),circ(...e2,4.4,20)]),CrossSection.hull([circ(...ob,3,14),circ(-14,Y(25),4,14)]),CrossSection.hull([circ(...oa,2.6,14),circ(...ob,2.6,14)])]);
const bl=(x,y,z,r)=>box(x-r,x+r,y-r,y+r,z-r,z+r), sc=(p,z,r)=>bl(p[0],p[1],z,r);
const mid=[[-17,Y(-29)],[4,Y(-19.5)]], end=[[-9,Y(-28.6)],[9,Y(-21.6)]];
const dO=U(H(...[oa,ob].flatMap(p=>[Z(-29.6),Z(-15)].map(z=>sc(p,z,1.6))),...[[mid[0][0],mid[0][1]],[mid[1][0],mid[1][1]],[mid[0][0]+3,mid[1][1]],[mid[1][0],mid[0][1]]].flatMap(p=>[Z(-29.6),Z(-15)].map(z=>sc(p,z,1.6)))),H(box(-17,4,Y(-30.4),Y(-18.6),Z(-31.2),Z(-13.4)),box(-10,10,Y(-29.4),Y(-21.8),Z(4),Z(7))));
const dI=U(H(...[oa,ob].flatMap(p=>[Z(-28.6),Z(-16)].map(z=>sc([p[0]-.6,p[1]+1],z,1))),...[[-15,Y(-28)],[3,Y(-20.4)],[3,Y(-28)]].flatMap(p=>[Z(-28.6),Z(-16)].map(z=>sc(p,z,.8)))),H(box(-15.6,2.6,Y(-29.2),Y(-19.8),Z(-29.8),Z(-14.6)),box(-8.8,8.8,Y(-28.4),Y(-22.8),Z(4),Z(8))));
P('fan-mount','תושבת המאוורר','Fan mount',{d:[0,-.35,-1],k:74,geo:'doc'},[[U(ext('z',plate,zb-3.2,zb),dO,box(-12.4,-7.2,Y(20.6),Y(29.4),zb-1,Z(-2)),H(box(EAR[0]-4.4,EAR[0]+4.4,Y(-20),Y(-11),Z(-8),Z(-.1)),box(2,5,Y(-25),Y(-19),Z(-14),Z(-10)))).subtract(U(dI,...[e1,e2].map(p=>cyl('z',p[0],p[1],1.65,-99,Z(-3),12)),cyl('x',Y(25),Z(-6),1.6,-20,0,12),cyl('z',EAR[0],Y(EAR[1]),1.65,-99,99,12),chan)),B]]);
S('fan-mount-screw','בורג תושבת המאוורר, תחתון','Fan mount screw, bottom','M3*18',[[[EAR[0],Y(EAR[1]),Z(-8)],[0,0,-1]]],{parent:'fan-mount'});
nuts('fan-mount-nut','M3n','תושבת המאוורר, תחתון','Fan mount, bottom',[[[EAR[0],Y(EAR[1]),Z(8)],[0,0,1]]],{parent:'x-carriage',d:[0,0,1],k:4});
S('fan-mount-screw-t','בורג תושבת המאוורר, עליון','Fan mount screw, top','M3*12',[[[-2,Y(25),Z(-6)],[1,0,0]]],{parent:'x-carriage'});
nuts('fan-mount-nut-t','M3nN','תושבת המאוורר, עליון','Fan mount, top',[[[-13.8,Y(25),Z(-6)],[-1,0,0]]],{parent:'fan-mount',d:[-1,0,0],k:75});
S('print-fan-screw','בורג מאוורר ההדפסה','Print fan screw','M3*20',[e1,e2].map(p=>[[p[0],p[1],zf-13.4],[0,0,-1]]),{parent:'print-fan'});
nuts('print-fan-nut','M3n','תושבת המאוורר','Fan mount',[e1,e2].map(p=>[[p[0],p[1],zb+1.3],[0,0,1]]),{parent:'fan-mount',d:[0,0,1],k:73});
export const HD={in:[0,Y(74),NZ],cable:[-30,e1[1]+8.4,zb-9]};
