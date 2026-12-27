// X axis of the i3 with two 8 mm rods 45 mm apart: printed ends, motor, idler, trapezoidal nuts, belt (MK2 generation).
import { cs,rect,circ,ext,box,rbox,cyl,cone,tube,U,H,gear,CrossSection,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S as S0,ctx } from '../engine/reg.mjs';
import { motor,loc } from '../engine/std.mjs';
import { PI,I,ZA,XS,XR,ZF,sg,mirX,nuts,rodAt,lm8,h623,AX_X,AX_Z } from './i3.mjs';
export const xAxis=({XB,YL,ZR,st=9,srcX=['man'],srcZ=['man'],endstop=true,tzSpec='M3*12',m5=false,upper=false})=>{ // m5: M5 threaded rods as in the i3 of 2015
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o});
const yU=YL+45,H0=XB,H1=XB+58,ym=XB+28.5;
ctx({asm:'x',step:st,src:srcX,basis:'doc'});
// right hand X-end: block with the two X rods, bearing tube around the Z rod, nut cup around the lead screw
const base5=()=>U(box(153.5,190,H0,H1,ZR-8.5,ZR+8.5),cyl('y',XR,ZA,10.9,H0,H1,44),box(XR-9,XR+8,H0,H1,ZR+2,ZA),box(XS-7.5,XS+8,H0,H0+12,ZR+2,ZA+6.5)).subtract(U(cyl('y',XR,ZA,7.6,H0-1,H1+1,40),box(XR+1,XR+2.2,H0-1,H1+1,ZA+4,ZA+20),cyl('y',XS,ZA,2.7,H0-1,H1+1,16),box(XS-20,XS+4.2,H0+3.55,H0+8.05,ZA-4.15,ZA+4.15),box(150,XS+7,H0+12.1,H1+1,ZR+8.6,ZA+20),
  ...[YL,yU].map(y=>cyl('x',y,ZR,4.02,140,188,24)),ext('z',cs([[140,ym-11],[145,ym-13],[210,ym-13],[210,ym+13],[140,ym+13]]),ZR-5.6,ZR+5.6),...[YL,yU].map(y=>box(140,190,y-.5,y+.5,ZR-10,ZR-3.5))));
const base=()=>m5?base5():U(box(153.5,192.5,H0,H1,ZR-8.5,ZR+8.5),cyl('y',XR,ZA,12.5-1.6,H0,H1,44),box(XR-9,XR+9,H0,H1,ZR+2,ZA),cyl('y',XS,ZA,12.4,H0,H0+16,44)).subtract(U(cyl('y',XR,ZA,7.6,H0-1,H1+1,40),box(XR-1.2,XR+1.2,H0-1,H1+1,ZA+4,ZA+20),cyl('y',XS,ZA,6.7,H0-1,H0+15,30),cyl('y',XS,ZA,9.4,H0+15.9,H1+1,30),cyl('y',XS,ZA,11.15,H0+15.95,H0+20.2,40),box(150,XS+7,H0+16.1,H1+1,ZR+8.6,ZA+20),
  ...[YL,yU].map(y=>cyl('x',y,ZR,4.02,140,189,24)),ext('z',cs([[140,ym-13],[210,ym-13],[210,ym+13],[140,ym+13]]),ZR-5.6,ZR+5.6),...[YL,yU].map(y=>box(140,190,y-.5,y+.5,ZR-10,ZR-3.5))));
const ix=XR-7;
P('x-end-idler','קצה X, צד הגלגלת','X-end-idler',{d:[1,0,0],k:20,geo:'doc'},[[base().add(U(box(188.8,192.5,ym-13.2,ym+13.2,ZR-6,ZR+6),box(155,192.5,ym-8.2,ym+13.2,ZR+5.5,ZR+8.5))).subtract(cyl('z',ix,ym,1.55,-99,99,12)),'porange']]);
const mx=-(XR+33);
const arm=U(box(mx-20,-190,H1-13,H1,ZR-8.5,ZR+1).intersect(box(mx-20,-190,H1-13,H1-2,ZR-8.5,ZR+1)),box(-206,-190,H0+4,H1-2,ZR-8.5,ZR+6),H(box(-206,-190,H0+6,H0+8,ZR-8.5,ZR-3),box(mx+10,-190,H0+8,H0+18,ZR-8.5,ZR-3))).subtract(U(cyl('z',mx,ym,11.8,-99,99,36),box(mx,-180,ym-9,ym+9,ZR-5,ZR+30),...[[1,1],[-1,1],[1,-1]].map(([a,b])=>cyl('z',mx+a*15.5,ym+b*15.5,1.7,-99,99,10))));
P('x-end-motor','קצה X, צד המנוע','X-end-motor',{d:[-1,0,0],k:20,geo:'doc'},[[mirX(base()).add(arm),'porange']]);
P('z-bearing','מסב לינארי LM8UU בקצה X','LM8UU linear bearing in the X-end',{d:[0,1,0],k:22,spec:'LM8UU',geo:'doc'},lm8(),sg.flatMap(s=>[13,42].map(y=>T(s*XR,H0+y,ZA))));
ctx({asm:'x',step:st+1,src:srcZ,basis:'doc'});
if(m5) nuts('z-nut','M5n','ציר Z','Z axis',sg.map(s=>[[s*XS,H0+5.8,ZA],[0,1,0],s>0?0:0]),{d:[0,0,1],k:24}); else {
P('trapez-nut','אום טרפזי','Trapezoidal nut',{d:[0,1,0],k:28},[[U(cyl('y',0,0,6.4,-12,0,28),cyl('y',0,0,11,0,3.6,32)).subtract(U(cyl('y',0,0,4.05,-20,20,16),...sg.map(s=>cyl('y',8*s*.7071,8*s*.7071,1.65,-20,20,10)))),'black']],sg.map(s=>T(s*XS,H0+16.05,ZA)));
const tn=(s,q)=>[s*XS+8*q*.7071,ZA+8*q*.7071];
S('trapez-screw','בורג אום טרפזי','Trapezoidal nut screw',tzSpec,sg.flatMap(s=>sg.map(q=>{const [x,z]=tn(s,q);return [[x,H0+19.65,z],[0,1,0]];})),{parent:'trapez-nut'});
nuts('trapez-n','M3n','אום טרפזי','Trapezoidal nut',sg.flatMap(s=>sg.map(q=>{const [x,z]=tn(s,q);return [[x,H0+5,z],[0,1,0]];})),{d:[0,-1,0],k:19});
}
ctx({asm:'x',step:st,src:srcX,basis:'doc'});
rodAt('x-rod','מוט ציר X','X smooth rod, 8 x 370 mm',4,370,{d:[0,-1,0],k:10,spec:'8x370 mm',geo:'doc'},[mat(T(0,YL,ZR),AX_X),mat(T(0,yU,ZR),AX_X)]);
if(!m5){ S('x-tension-screw','בורג מתיחת מוט X','X rod tension screw','M3*10',[YL,yU].map(y=>[[192.6,y,ZR],[1,0,0]]),{parent:'x-end-idler'});
nuts('x-tension-nut','M3nS','מתיחת מוט X','X rod tension',[YL,yU].map(y=>[[190,y,ZR],[1,0,0]]),{parent:'x-end-idler',d:[0,0,-1],k:19}); }
if(m5){ P('x-endstop','מפסק גבול X','X endstop',{d:[0,-1,0],k:23,basis:'photo'},[[U(box(-150,-137,YL+4.4,YL+10.6,ZR-8,ZR+8),box(-137,-135.6,YL+5,YL+9.6,ZR-7,ZR+7)),'black']]);
  P('x-endstop-zip','אזיקון מפסק X','Zip tie, X endstop',{d:[0,-1,0],k:24},[[U(box(-1.2,1.2,YL-5.4,YL-4.2,ZR-9.4,ZR+9.4),box(-1.2,1.2,YL-5.4,YL+11.8,ZR+8.2,ZR+9.4),box(-1.2,1.2,YL-5.4,YL+11.8,ZR-9.4,ZR-8.2),box(-1.2,1.2,YL+10.7,YL+11.8,ZR-9.4,ZR+9.4)),'black']],[T(-147,0,0),T(-141,0,0)]); }
else if(endstop){ P('x-endstop','מפסק גבול X','X endstop',{d:[0,1,0],k:23,basis:'doc'},[[U(box(-200,-188,H1+.1,H1+6.2,ZR-8,ZR+8),box(-187.9,-186.4,H1+1,H1+5.4,ZR-7,ZR+7)),'black']]);
  S('x-endstop-screw','בורג מפסק X','X endstop screw','M2*12',sg.map(q=>[[-196,H1+6.2,ZR+q*4.75],[0,1,0]]),{parent:'x-endstop'}); }
h623('x-idler','ציר X','X axis',{d:[0,1,0],k:21},mat(T(ix,ym,ZR),AX_Z));
S('x-idler-screw','בורג גלגלת X','X idler screw','M3*18',[[[ix,ym,ZR+8.5],[0,0,1]]],{parent:'x-end-idler'});
nuts('x-idler-nut','M3nN','גלגלת X','X idler',[[[ix,ym,ZR-7.2],[0,0,-1]]],{parent:'x-end-idler',d:[0,0,-1],k:19});
motor('x-motor','מנוע ציר X','X axis motor',{d:[0,0,-1],k:40},mat(T(mx,ym,ZR-8.55),RX(PI/2)),{len:40,shaft:22});
S('x-motor-screw','בורג מנוע X','X motor screw','M3*18',[[1,1,3],[-1,1,1],[1,-1,3]].map(([a,b,z])=>[[mx+a*15.5,ym+b*15.5,ZR+(a>0?6:1)],[0,0,1]]),{parent:'x-end-motor'});
P('x-pulley','גלגל שיניים GT2-16','GT2-16 pulley, X axis',{d:[0,0,1],k:44},[[U(gear('z',mx,ym,5.1,16,ZR-3.6,ZR+3.6,2.55,.7),tube('z',mx,ym,6.8,2.55,ZR-4.6,ZR-3.6,24),tube('z',mx,ym,6.8,2.55,ZR+3.6,ZR+10,24)),'alu']]);
S('x-pulley-grub','בורג עצירה לגלגל X','X pulley set screw','M3*4',[[[mx,ym+6.8,ZR+6.8],[0,1,0]],[[mx+6.8,ym,ZR+6.8],[1,0,0]]],{head:'grub',parent:'x-pulley',specBasis:'est'});
ctx({asm:'x',step:st+2,src:srcZ,basis:'doc'});
const loop=CrossSection.hull([circ(mx,ym,6.6,28),circ(ix,ym,7.75,28)]).subtract(CrossSection.hull([circ(mx,ym,5.2,28),circ(ix,ym,6.35,28)])).subtract(upper?rect(-2,2,ym,ym+20):rect(-14,14,ym-20,ym));
P('x-belt','רצועת שיניים X','GT2 belt, X axis',{d:[0,0,-1],k:14},[[ext('z',loop,ZR-3,ZR+3),'rubber']]);
};
