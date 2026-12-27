import { cs,rect,circ,ext,box,rbox,cyl,tube,U,H,gear,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S as S0,ctx } from '../../engine/reg.mjs';
import { motor,bearing } from '../../engine/std.mjs';
import { nuts,rodAt,lm8,lm10l,AX_X,AX_Z,sg } from '../../shared/i3.mjs';
import { PI,y,CX,CZ,ZL,ZR,CB,XRZ,XLO,XHI,XM } from './dims.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), O='porange';
const Zc=(ys)=>XRZ-(ys-103.5), X=(xs)=>CX+xs-125;
ctx({asm:'arm',step:5,src:['kit','git'],basis:'doc'});
// ---- Z carriage: front half carries the X rods and the X motor, rear half closes on the two Z bearings
const zb=U(cyl('y',ZL,CZ,9.55,0,999,40),cyl('y',ZR,CZ,9.55,0,999,40),cyl('y',CX,CZ,5,0,999,28),cyl('y',CX,CZ,7.2,0,CB+11,28));
const xr=U(cyl('x',XLO,XRZ,4.04,-999,999,24),cyl('x',XHI,XRZ,4.04,-999,999,24));
const m30=[[-8.5,3],[8.5,3],[-8.5,53],[8.5,53]], dia=[[-21.92,0],[21.92,0]];
const m30h=U(m30.map(([a,b])=>cyl('z',CX+a,CB+b,1.7,-99,0,12)));
const fr=U(ext('y',cs([[X(97),Zc(119.4)],[X(152.4),Zc(119.4)],[X(153.6),Zc(111)],[X(153.6),Zc(93.5)],[X(152.6),Zc(92.5)],[X(97.4),Zc(92.5)],[X(96.4),Zc(93.5)],[X(96.4),Zc(115)]]),CB,CB+56),
  ext('z',cs([[CX-28.5,XM+2],[CX-28.5,XM-2],[CX-2,CB+.4],[CX+2,CB+.4],[CX+28.5,XM-2],[CX+28.5,XM+2],[CX+2,CB+55.6],[CX-2,CB+55.6]]),Zc(93),Zc(90.5)));
P('z-carriage-front','גררת Z, חלק קדמי','Z-carriage-front',{d:[0,0,0],k:0,geo:'doc'},[[fr.subtract(U(zb,xr,m30h,cyl('z',CX,XM,11.3,Zc(95),99,40),cyl('z',CX,XM,8.4,Zc(108),99,32),box(0,CX+4,XM-8.6,XM+8.6,Zc(107),Zc(99.5)),...dia.map(([a,b])=>cyl('z',CX+a,XM+b,1.65,-99,99,12)),...[[-19,4.2],[19,4.2],[-19,50.5],[19,50.5]].map(([a,b])=>cyl('z',CX+a,CB+b,1.65,Zc(104),99,12)))),O]]);
const rr=ext('y',cs([[CX-26.5,CZ+.05],[CX+26.5,CZ+.05],[CX+26.5,CZ-10],[CX+22.5,CZ-14],[CX-22.5,CZ-14],[CX-26.5,CZ-10]].map(([a,b])=>[a,b-.1])),CB,CB+56);
P('z-carriage-rear','גררת Z, חלק אחורי','Z-carriage-rear',{d:[0,0,-1],k:14,geo:'doc'},[[rr.subtract(U(zb,m30h,cyl('z',CX+2,CB+44,7.1,-99,CZ-9.9,28),...[[16.95,8],[18.45,50],[-20.05,45]].map(([a,b])=>cyl('z',CX+a,CB+b,1.7,-99,0,12)))),O]]);
S('z-carriage-screw','בורג גררת Z','Z-carriage screw','M3*30',m30.map(([a,b])=>[[CX+a,CB+b,CZ-14],[0,0,-1]]),{parent:'z-carriage-rear'});
nuts('z-carriage-nut','M3nS','גררת Z','Z-carriage',m30.map(([a,b])=>[[CX+a,CB+b,CZ+10],[0,0,1]]),{parent:'z-carriage-front',d:[0,1,0],k:2});
nuts('z-carriage-nut2','M3n','תפיסת מוטות X','X rod clamp',[[-19,4.2],[19,4.2],[-19,50.5],[19,50.5]].map(([a,b])=>[[CX+a,CB+b,Zc(97)],[0,0,1]]),{parent:'z-carriage-front',d:[0,0,-1],k:3});
S('x-rod-lock','בורג תפיסת מוט X','X rod locking screw','M3*12',[[-19,4.2],[19,4.2],[-19,50.5],[19,50.5]].map(([a,b])=>[[CX+a,CB+b,Zc(92.5)+.02],[0,0,1]]),{parent:'z-carriage-front'});
P('z-bearing','מסב לינארי ארוך LM10LUU','LM10LUU linear bearing',{d:[0,1,0],k:20,spec:'LM10LUU',geo:'doc'},lm10l(),[T(ZL,CB+28,CZ),T(ZR,CB+28,CZ)]);
P('trapez-nut','אום טרפזי','Trapezoidal nut',{d:[0,-1,0],k:18},[[U(cyl('y',0,0,6.9,-3.6,10.6,28),cyl('y',0,0,11,-3.6,-.1,32)).subtract(U(cyl('y',0,0,4.05,-20,20,16),...sg.map(s=>cyl('y',s*8.6,0,1.65,-20,20,10)))),'black']],[mat(T(CX,CB,CZ),RY(PI/2))]);
S('trapez-screw','בורג אום טרפזי','Trapezoidal nut screw','M3*20',sg.map(s=>[[CX,CB-3.6,CZ+s*8.6],[0,-1,0]]),{parent:'trapez-nut'});
// ---- X motor, turned by 45 degrees, in front
motor('x-motor','מנוע ציר X','X axis motor',{d:[0,0,1],k:30},mat(T(CX,XM,Zc(90.45)),RZ(-PI*3/4),RX(-PI/2)),{len:40,shaft:21});
S('x-motor-screw','בורג מנוע X','X motor screw','M3*12',dia.map(([a,b])=>[[CX+a,XM+b,Zc(98)],[0,0,-1]]),{parent:'z-carriage-front'});
P('x-pulley','גלגל שיניים GT2-16','GT2-16 pulley, X axis',{d:[0,0,-1],k:34},[[U(gear('z',CX,XM,5.1,16,XRZ-3.4,XRZ+3.4,2.55,.7),tube('z',CX,XM,6.8,2.55,XRZ-4.4,XRZ-3.3,24),tube('z',CX,XM,6.8,2.55,XRZ+3.3,XRZ+9.4,24)),'alu']]);
S('x-pulley-grub','בורג עצירה לגלגל X','X pulley set screw','M3*4',[[[CX,XM+6.8,XRZ+6.4],[0,1,0]],[[CX+6.8,XM,XRZ+6.4],[1,0,0]]],{head:'grub',parent:'x-pulley',specBasis:'est'});
// ---- arm
rodAt('x-rod','מוט ציר X','X smooth rod, 8 x 279 mm',4,279,{d:[0,1,0],k:6,spec:'8x279 mm',geo:'doc'},[mat(T(20.3,XLO,XRZ),AX_X),mat(T(20.3,XHI,XRZ),AX_X)]);
const ex0=-131.6, ex1=-103.1, ixx=-119.6;
P('x-end','קצה הזרוע','X-end',{d:[-1,0,0],k:20,geo:'doc'},[[U(rbox(ex0,ex1,XM-23.9,XM+23.9,XRZ-10,XRZ+8,1.6,.6,'x'),cyl('z',ixx,XM,6.4,XRZ-11,XRZ+11,28,1)).subtract(U(cyl('x',XLO,XRZ,4.04,-119.3,0,24),cyl('x',XHI,XRZ,4.04,-119.3,0,24),...[XLO,XHI].map(v=>U(cyl('x',v,XRZ,1.7,-200,0,12),cyl('x',v,XRZ,3.3,-200,ex0+5.2,18))),box(ex0+3,0,XM-8.4,XM+8.4,XRZ-5.2,XRZ+5.2),cyl('z',ixx,XM,1.7,-99,99,14),...sg.map(s=>cyl('z',ex1-5,XM+s*11,1.7,-99,99,12)))),O]]);
P('x-idler-pulley','גלגלת עם מסב 623','Pulley with 623 bearing, X axis',{d:[0,1,0],k:22,spec:'623 2Z'},[[tube('z',0,0,7.6,5.05,-4.4,4.4,30).subtract(tube('z',0,0,9,6.3,-3.4,3.4,30)),'alu']],[T(ixx,XM,XRZ)]);
P('x-idler-bearing','מסב 623, גלגלת X','623 bearing, X idler',{d:[0,0,1],k:22.5,spec:'623 2Z'},bearing(5,1.5,4),[mat(T(ixx,XM,XRZ-2),AX_Z)]);
S('x-idler-screw','בורג ציר גלגלת X','X idler screw','M3*20',[[[ixx,XM,XRZ+9],[0,0,1]]],{parent:'x-end'});
nuts('x-idler-nut','M3nN','גלגלת X','X idler',[[[ixx,XM,XRZ-9.4],[0,0,-1]]],{parent:'x-end',d:[0,0,-1],k:21});
S('x-end-lock','בורג נעילת קצה הזרוע','X-end locking screw','M3*12',sg.map(s=>[[ex1-5,XM+s*11,XRZ+8],[0,0,1]]),{parent:'x-end'});
nuts('x-end-nut','M3nS','קצה הזרוע','X-end',sg.map(s=>[[ex1-5,XM+s*10.1,XRZ-1],[0,0,1]]),{parent:'x-end',d:[0,0,-1],k:21});
S('x-end-tension','בורג מתיחת רצועה X','X belt tension screw','M3*12',[XLO,XHI].map(v=>[[ex0+5.2,v,XRZ],[-1,0,0]]),{parent:'x-end'});
const loop=CrossSection.hull([circ(CX,XM,6.6,28),circ(ixx,XM,7.7,28)]).subtract(CrossSection.hull([circ(CX,XM,5.2,28),circ(ixx,XM,6.35,28)]));
P('x-belt','רצועת שיניים X','GT2 belt, X axis, 561 mm',{d:[0,-1,0],k:8,spec:'561 mm'},[[ext('z',loop,XRZ-3,XRZ+3),'rubber']]);
