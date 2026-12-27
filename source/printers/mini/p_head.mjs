import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,cone,tube,U,H,path,CrossSection,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S as S0,ctx } from '../../engine/reg.mjs';
import { fan,blower,loc } from '../../engine/std.mjs';
import { nuts,lm8,zips,AX_X,AX_Z,sg } from '../../shared/i3.mjs';
import { fitting } from './p_ext.mjs';
import { PI,y,CB,NX,HS,TIP,XRZ,XLO,XHI,XM } from './dims.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), B='pblack';
ctx({asm:'head',step:7,src:['kit','git'],basis:'doc'});
// ---- X carriage: section in (b up, c forward) of its drawing, rods at b 39.3 / 73.3, c 20
const Yb=(b)=>CB+10+(b-39.3), Zc=(c)=>XRZ+(c-20), sx=(L)=>cs(L.map(([b,c])=>[Zc(c),Yb(b)])), x0=NX-12.4, x1=NX+14.6;
P('x-bearing','מסב לינארי LM8UU','LM8UU linear bearing',{d:[0,0,1],k:4,spec:'LM8UU',geo:'doc'},lm8(),[mat(T(NX,XLO,XRZ),AX_X),mat(T(NX,XHI,XRZ),AX_X)]);
const main=[[20,29],[31,27],[33,24.4],[46,24.4],[46,28.6],[66,28.6],[68,24.4],[88,24.4],[88,9],[83,9],[81,0],[79,0],[76.4,10],[56,10],[42,9],[25.5,22]];
const lip=[[17.6,24.4],[19,25],[21.4,14],[24.4,2],[24.4,0],[20.6,0],[20.4,13]];
P('x-carriage','עגלת X','X-carriage',{d:[0,0,0],k:0,geo:'doc'},[[U(ext('x',sx(main),x0,x1),ext('x',sx(lip),x0,x1),...[x0,x1-1.6].map(a=>ext('x',sx([[18,24.6],[31,26],[42,9],[24.4,1],[20.5,1]]),a,a+1.6))).subtract(U(...[XLO,XHI].map(v=>U(cyl('x',v,XRZ,7.55,NX-12.05,NX+12.05,32),cyl('x',v,XRZ,4.7,-99,99,24),box(NX-12.05,NX+12.05,v-6.4,v+6.4,XRZ,Zc(30)))),box(-99,99,XM-8.6,XM-3.4,Zc(16.2),Zc(24)),box(-99,99,XM+3.4,XM+8.6,Zc(16.2),Zc(24)),box(NX-6.2,NX+6.2,HS-1,Yb(90),XRZ+3.9,99),...[HS+20.2,HS+50].map(v=>U(cyl('z',NX,v,1.7,-99,99,12),cyl('z',NX,v,3.4,-99,Zc(v>HS+40?12:13.5),18))),cyl('x',Yb(79.4),Zc(3.4),1.6,-99,99,12))),B]]);
nuts('x-carriage-nut','M3n','עגלת X','X-carriage',[[[NX+10,Yb(79.4),Zc(3.6)],[1,0,0]]],{parent:'x-carriage',d:[0,-1,0],k:2});
// ---- hotend: flat heatsink, 12 mm thick, clamped straight on the two bearings
const u=(a,v)=>[a,HS+v], hx0=NX-6, hx1=NX+6;
const hs=CrossSection.union([cs([[29,20],[29,3],[26,0],[-17,0],[-17,55],[-12,55],[-12,44],[-8,40],[9,40],[9,20]].map(p=>u(...p))),circ(9,HS+20,20,64).intersect(rect(9,40,HS+19,HS+41))]);
const arcs=CrossSection.union([5,9,13,17].map(r=>circ(9-(r>5?0:0),HS+20,r+1.25,48).subtract(circ(9,HS+20,r-1.25,48)).intersect(rect(4.5,40,HS,HS+41))).concat([5,9,13,17].flatMap(r=>sg.map(s=>stad(u(4.6,20+s*r),u(9,20+s*r),1.25,12))),[4.5,8.5,12.5,16.5,24.5,28.5,32.5].map(v=>stad(u(-10.4,v),u(-4.6,v),1.25,12))));
P('heatsink','גוף קירור הראש החם','Hotend heatsink',{d:[0,0,1],k:8,geo:'doc'},[[ext('x',hs.subtract(arcs),hx0,hx1).subtract(U(cyl('y',NX,0,2.76,0,HS+25,20),cyl('y',NX,0,2.1,0,999,16),cyl('y',NX,0,4,HS+27.3,999,20),...[7,41].map(v=>cyl('x',HS+v,XRZ,7.55,-99,99,32)),...[[25,4],[-7,36]].map(([a,v])=>cyl('x',HS+v,a,1.5,-99,NX+7,12)),...[20.2,50].map(v=>cyl('z',NX,HS+v,1.5,-30,-8,12)),...[3,11.5,20].map(v=>cyl('x',HS+v,0,1.5,NX,NX+9,10)))),'blackox']]);
S('hotend-screw','בורג הראש החם לעגלה','Hotend to X-carriage screw','M3*20',[[NX,HS+20.2,Zc(13.5)],[NX,HS+50,Zc(12)]].map(p=>[p,[0,0,-1]]),{parent:'x-carriage'});
S('heatbreak-grub','בורג עצירה לצוואר החום','Heatbreak set screw','M3*4',[3,11.5,20].map(v=>[[NX+6,HS+v,0],[1,0,0]]),{head:'grub',parent:'heatsink'});
const hy=(v)=>HS+v, dn={d:[0,-1,0]};
P('heatbreak','צוואר חום','Heatbreak',{...dn,k:20,geo:'doc'},[[U(cyl('y',NX,0,2.72,hy(-1.4),hy(24.5),20),cyl('y',NX,0,2.9,hy(-9.4),hy(-1.4),18)).subtract(U(cyl('y',NX,0,2.05,hy(-1),hy(30),16),cyl('y',NX,0,1.05,0,999,12))),'steel']]);
P('heaterblock','גוף חימום','Heater block',{...dn,k:22,geo:'doc'},[[cham('y',rect(NX-8,NX+8,-7.5,14.5),hy(-12.6),hy(-1.5),.3).subtract(U(cyl('y',NX,0,2.95,0,999,18),cyl('x',hy(-7),8.4,3.05,-99,99,20),cyl('x',hy(-5),-4.9,1.55,-99,99,12))),'alu']]);
P('nozzle','נחיר 0.4 מ"מ','Nozzle, 0.4 mm',{...dn,k:26,geo:'doc'},[[U(cyl('y',NX,0,2.9,hy(-12.5),hy(-9.5),18),ext('y',CrossSection.circle(4.04,6).translate([NX,0]),hy(-15.6),hy(-12.7)),cone('y',NX,0,.5,2.6,TIP,hy(-15.55),18)).subtract(U(cyl('y',NX,0,1,TIP+1.6,999,12),cyl('y',NX,0,.2,0,999,8))),'gold']]);
P('heater','גוף חימום קרמי','Heater cartridge',{d:[1,0,0],k:24,basis:'doc'},[[cyl('x',hy(-7),8.4,2.98,NX-8.6,NX+11.4,18),'steel'],[path([[NX+11.3,hy(-7),8.4],[NX+17,hy(-2),7],[NX+14,hy(14),2],[NX+11,hy(34),-2],[NX+8,hy(47),-8.4],[NX-6,hy(47.4),-10],[NX-12,hy(47),-7]],1.2,{n:7}),'red']]);
S('heater-grub','בורג תפיסת גוף החימום','Heater clamping screw','M3*4',[[[NX-4.6,hy(-7),14.5],[0,0,1]]],{head:'grub',parent:'heaterblock',specBasis:'est'});
P('thermistor','חיישן חום','Hotend thermistor',{d:[1,0,0],k:25,basis:'doc'},[[U(cyl('x',hy(-5),-4.9,1.5,NX-7,NX+9,12),path([[NX+9,hy(-5),-4.9],[NX+13,hy(0),-4],[NX+11,hy(14),-3],[NX+9,hy(34),-5],[NX+6,hy(48),-9.6],[NX-8,hy(46.4),-7.4],[NX-15,hy(46.8),-4]],.7,{n:6})),'wire']]);
P('hotend-ptfe','צינור PTFE פנימי','Hotend PTFE tube, 43.4 mm',{d:[0,1,0],k:22,spec:'43.4 mm'},[[tube('y',NX,0,1.99,1,hy(-.9),hy(42.5),14),'ptfe']]);
fitting('fit-h','ראש חם','hotend',{d:[0,1,0],k:24},T(NX,HS+40.05,0));
// ---- hotend fan with its printed spacer on the left
P('fan-spacer','מרווח מאוורר','Fan-spacer',{d:[-1,0,0],k:30,geo:'doc'},[[U(ext('x',rect(-12.2,30.2,HS-1.2,HS+41.2,2),NX-12.02,NX-6.05),...[0,1,2].map(i=>H(box(NX-12,NX-6.1,HS+40,HS+41,-10.5+i*6.6,-7.5+i*6.6),cyl('z',NX-9,HS+45,2.8,-10.5+i*6.6,-7.5+i*6.6,18)))).subtract(U(cyl('x',HS+20,9,19.3,-99,99,48),cyl('z',NX-9,HS+45,1.65,-30,30,12),...[[25,4],[-7,36]].map(([a,v])=>cyl('x',HS+v,a,1.65,-99,99,12)))),B]]);
fan('hotend-fan','מאוורר הראש החם','Hotend fan, 40 mm',{d:[-1,0,0],k:34},mat(T(NX-12.05,HS+20,9),RZ(PI/2)),{size:40,th:10,m:'black',mr:'dark',corner:.4});
S('hotend-fan-screw','בורג מאוורר הראש החם','Hotend fan screw','M3*20',[[25,4],[-7,36]].map(([a,v])=>[[NX-22.1,HS+v,a],[-1,0,0]]),{parent:'hotend-fan'});
const clip=[NX-14.2,HS+59,-4.8];
P('fan-spacer-clip','תופסן כבל הראש','Fan-spacer-clip',{d:[-.6,1,0],k:38,geo:'doc'},[[U(tube('y',clip[0],clip[2],7.9,5.9,HS+49,HS+59,32),...[-7.2,-.6].map(z=>H(cyl('z',NX-9,HS+45,2.8,z,z+3.1,18),box(clip[0]-1.8,clip[0]+3.8,HS+49,HS+51,z,z+3.1)))).subtract(U(cyl('z',NX-9,HS+45,1.65,-30,30,12),cyl('y',clip[0],clip[2],5.9,HS+48,HS+60,32))),B]]);
S('fan-spacer-clip-screw','בורג תופסן כבל','Fan-spacer-clip screw','M3*20',[[[NX-9,HS+45,6.1],[0,0,1]]],{parent:'fan-spacer-clip'});
// ---- print fan behind, blowing forward under the carriage
const FM=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,0,1),new THREE.Vector3(-1,0,0),new THREE.Vector3(0,-1,0)).setPosition(NX+8.6,Yb(47.6),Zc(-27.4));
blower('print-fan','מאוורר קירור ההדפסה','Print fan, 50 x 15 mm turbine',{d:[0,0,-1],k:44},FM,{R:25,th:15,w:20,out:3,m:'black'});
const ear=[Yb(79.4),Zc(-.2)];
P('print-fan-ear','אוזן המאוורר','Print fan mounting ear',{d:[0,0,-1],k:43,basis:'photo'},[[U(cyl('x',Yb(79.4),Zc(-4.6),3.6,NX-6,NX+8.6,18),H(cyl('x',Yb(79.4),Zc(-4.6),2.6,NX-6,NX+8.6,14),cyl('x',Yb(69),Zc(-12.6),2.6,NX-6,NX+8.6,14))).subtract(U(cyl('x',Yb(79.4),Zc(-4.6),1.7,-99,99,12),cyl('x',Yb(47.6),Zc(-27.4),25.05,-99,99,48))),'black']]);
S('print-fan-screw','בורג מאוורר ההדפסה','Print fan screw','M3*20',[[[NX-6,Yb(79.4),Zc(-4.6)],[-1,0,0]]],{parent:'print-fan'});
// ---- probe and its holder, under the hotend fan
const px=NX-29, pz=12, py=HS-1.4;
P('minda-holder','מחזיק חיישן המשטח','MINDA-holder',{d:[-1,-.6,0],k:50,geo:'doc'},[[U(rbox(NX-22,NX-12.4,py-8.6,py,-10,30,1.4,.4),H(box(NX-24,NX-20,py-8.6,py,6,18),cyl('y',px,pz,7.8,py-8.6,py,32)),cyl('y',px,pz,7,py-.1,py+3,32,.8),H(box(px-3,px+3,py-8.6,py,pz+6,pz+7),box(px-3.4,px+3.4,py-8.6,py-.4,pz+13,pz+14)),H(box(NX-16,NX-12.4,py-8.6,py-1,26,30),cyl('z',NX-17.2,HS+4,3.6,30.4,34,20))).subtract(U(cyl('y',px,pz,4.03,0,999,28),box(px-.8,px+.8,0,999,pz+3,pz+16),cyl('x',py-4.4,pz+11,1.65,-99,NX-22,12),cyl('z',NX-17.2,HS+4,1.7,0,99,12))),B]]);
S('minda-screw','בורג הידוק החיישן','Probe clamping screw','M3*12',[[[px+3.4,py-4.4,pz+11],[1,0,0]]],{parent:'minda-holder'});
nuts('minda-nut','M3nN','מחזיק חיישן','MINDA-holder',[[[px-4.8,py-4.4,pz+11],[-1,0,0]]],{parent:'minda-holder',d:[-1,0,0],k:50.5});
S('minda-holder-screw','בורג מחזיק החיישן','MINDA-holder screw','M3*20',[[[NX-17.2,HS+4,34],[0,0,1]]],{parent:'minda-holder'});
P('pinda','חיישן SuperPINDA','SuperPINDA sensor',{d:[-1,-1,0],k:56},[[cyl('y',px,pz,4,TIP+1.6,TIP+36,24,.3),'steel'],[cyl('y',px,pz,3.6,TIP+1,TIP+1.58,20),'porange'],[cyl('y',px,pz,2,TIP+36.02,TIP+43,14,.4),'black']]);
export const CLIP=clip, PT=[px,TIP+43,pz], FANB=[NX,Yb(47.6),Zc(-54)];
