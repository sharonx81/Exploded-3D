import { cs,rect,circ,ext,box,rbox,cyl,tube,U,H,gear,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S as S0,ctx } from '../../engine/reg.mjs';
import { motor,bearing } from '../../engine/std.mjs';
import { nuts,spr,AX_X,AX_Z,sg } from '../../shared/i3.mjs';
import { PI,y,CX,CB } from './dims.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), B='pblack';
ctx({asm:'ext',step:6,src:['kit','git'],basis:'doc'});
// plan coordinates of the Extruder-rear drawing (a to the machine's left, b up); depth c from the back of the carriage
const EX=CX+1.95, EY=CB+28.1, Zb=CB*0-51.1, X=(a)=>EX-(a-123), Y=(b)=>EY+(b-103), Z=(c)=>Zb-c;
const sec=(L)=>cs(L.map(([a,b])=>[X(a),Y(b)])), cz=(a,b,r,c0,c1,n=20)=>cyl('z',X(a),Y(b),r,Z(c1),Z(c0),n), plate=(L,c0,c1)=>ext('z',sec(L),Z(c1),Z(c0));
const SP=[123,119.5], MO=[123,103], PV=[133,131.1], BR=[136.6,115.2];      // spur, motor, idler pivot, pressure bearing
const F0=[96.5,86], f=(t)=>[F0[0]+t,F0[1]+t];                               // filament line, 45 degrees up to the machine's left
const zf=9.4, lineCut=(r)=>H(...[f(-20),f(80)].map(([a,b])=>box(X(a)-r,X(a)+r,Y(b)-r,Y(b)+r,Z(zf)-r,Z(zf)+r)));
const long=[[108,83.1],[106.5,125.1],[145,120.1]], join=[[137,86.1],[103,118.1],[133,131.1]], mh=[[101.1,103],[144.9,103]];
const FA=f(46.5), k=Math.SQRT1_2, FM=mat(T(X(FA[0]),Y(FA[1]),Z(zf)),RZ(PI/4)), thr=cyl('y',0,0,4,-9.2,12,20).transform([...FM.elements]);
const holes=U([...long,...join].map(([a,b])=>cz(a,b,1.7,-5,40,12)));
const back=[[98.5,78],[102,74],[144,74],[151.5,81],[151.5,127],[147,131],[141,131],[137,135.5],[130,135.5],[125,131],[102,131],[98.5,127]];
const idlCut=U(plate([[128.5,136],[139,120],[134,110],[141.2,100],[141.2,72],[155,72],[155,124],[146,124.5]],5,40),H(cz(...PV,6.4,5,40),cz(...BR,9,5,40)));
P('extruder-rear','גוף המכבש, אחורי','Extruder-rear',{d:[0,0,1],k:6,geo:'doc'},[[U(plate(back,0,4.95),plate([[98.5,81],[103,74],[136,74],[136,82],[141,86],[141,95],[128,101],[122,122],[98.5,122]],4.9,17),plate([[136.5,126],[150,127.5],[139.5,138.5],[133,137],[128,131]],4.9,17)).subtract(U(holes,thr,lineCut(1.3),cz(...SP,8.05,-1,5.1,32),cz(...SP,12.6,5.05,40,40),cz(...MO,8.4,5.05,40,30),cz(...MO,4,-1,9,24),H(cz(...PV,6.6,5,16.9),cz(...BR,9.2,5,40)),cyl('x',Y(80.6),Z(10.6),3.1,X(125.4),X(95),20),cyl('x',Y(80.6),Z(10.6),1.7,X(140),X(120),14))),B]]);
P('extruder-front','גוף המכבש, קדמי','Extruder-front',{d:[0,0,-1],k:14,geo:'doc'},[[plate([[98.5,83],[104,78],[107,73.5],[113,73.5],[117,77],[147,77],[151.5,81],[151.5,123],[147,128],[141,131],[137,135.5],[130,135.5],[125,131],[102,131],[98.5,127]],17.05,31).subtract(U(holes,mh.map(([a,b])=>cz(a,b,1.7,0,40,12)),cz(...SP,12.8,17,24,40),cz(...SP,8.05,17,28.1,32),cz(...MO,8.4,17,28,30),cz(...MO,11.3,27,40,36),...mh.map(([a,b])=>cz(a,b,3.3,17,20,18)),plate([[143.4,115.5],[152,115.5],[152,132],[142,132],[142,126.6]],19.8,40))),B]]);
P('spur','גלגל הזנה ושיניים, 48 שיניים','Filament spur, 48 teeth',{d:[0,0,1],k:10,geo:'doc'},[[U(gear('z',X(SP[0]),Y(SP[1]),12.4,48,Z(22.7),Z(17.2),2.4,1),tube('z',X(SP[0]),Y(SP[1]),6.4,2.4,Z(17.3),Z(14.4),28),cyl('z',X(SP[0]),Y(SP[1]),2.5,Z(31),Z(1),16,.4),tube('z',X(SP[0]),Y(SP[1]),4,2.4,Z(14.5),Z(5.2),24).subtract(tube('z',X(SP[0]),Y(SP[1]),6,3.3,Z(zf)-1,Z(zf)+1,24))),'steel']]);
P('spur-bearing','מסב 625, גלגל הזנה','625 bearing, filament spur',{d:[0,0,1],k:11,spec:'625 2Z'},bearing(8,2.5,5),[mat(T(X(SP[0]),Y(SP[1]),Z(5)),AX_Z),mat(T(X(SP[0]),Y(SP[1]),Z(28)),AX_Z)]);
motor('e-motor','מנוע המכבש','Extruder motor',{d:[0,0,-1],k:30},mat(T(EX,EY,Z(31.05)),RZ(PI/4),RX(PI/2)),{len:40,shaft:22});
P('pinion','גלגל שיניים למנוע, 18 שיניים','Motor pinion, 18 teeth',{d:[0,0,1],k:26,geo:'doc'},[[U(gear('z',EX,EY,4.6,18,Z(23),Z(17),2.55,1),tube('z',EX,EY,4.4,2.55,Z(17.1),Z(11),24)),'steel']]);
S('pinion-grub','בורג עצירה לגלגל המנוע','Pinion set screw','M3*4',[[[EX+4.4,EY,Z(13.6)],[1,0,0]]],{head:'grub',parent:'pinion',specBasis:'est'});
// idler with the pressure bearing
const pB=[X(BR[0]),Y(BR[1])], pP=[X(PV[0]),Y(PV[1])], ang=0;
P('extruder-idler','זרוע לחץ','Extruder-idler',{d:[-1,0,0],k:18,geo:'doc'},[[ext('z',CrossSection.union([CrossSection.hull([circ(...pP,5,24),circ(X(143),Y(118),4,20),circ(X(140),Y(113.5),3.6,20)]),sec([[141.6,120],[147,120],[151.3,112],[151.3,76],[143,76],[142.4,100],[141.6,108]])]),Z(16.8),Z(5.2)).subtract(U(thr,cz(...PV,1.7,0,40,12),cz(...BR,8.6,8.2,13.4,32),cz(...BR,2.55,0,40,16),cyl('x',Y(80.6),Z(10.6),1.8,X(160),X(130),14))),B]]);
P('idler-bearing','מסב 625, זרוע לחץ','625 bearing, idler',{d:[-1,0,0],k:20,spec:'625 2Z'},bearing(8,2.5,5),[mat(T(...pB,Z(13.3)),AX_Z)]);
P('idler-shaft','ציר זרוע לחץ 5x12','Idler shaft, 5 x 12 mm',{d:[0,0,1],k:21,geo:'doc',spec:'5x12 mm'},[[cyl('z',...pB,2.5,Z(16.9),Z(5),16,.3),'steel']]);
S('idler-tension','בורג לחץ הזנה','Idler tension screw','M3*40',[[[X(108),Y(80.6),Z(10.6)],[1,0,0]]],{parent:'extruder-rear'});
P('idler-spring','קפיץ לחץ 5x15','Idler spring, 5 x 15 mm',{d:[1,0,0],k:22,spec:'5x15 mm'},spr(2.4,.45,13,7),[mat(T(X(117.4),Y(80.6),Z(10.6)),AX_X)]);
nuts('idler-nut','M3nS','זרוע לחץ','Extruder-idler',[[[X(147.6),Y(80.6),Z(10.6)],[1,0,0]]],{parent:'extruder-idler',d:[0,-1,0],k:19});
S('ext-body-screw','בורג גוף המכבש','Extruder body screw','M3*25',join.map(([a,b])=>[[X(a),Y(b),Z(-.0)+.02-0],[0,0,1]]).map(([p])=>[[p[0],p[1],Z(31)],[0,0,-1]]),{parent:'extruder-front'});
nuts('ext-nut','M3n','גוף המכבש','Extruder',join.map(([a,b])=>[[X(a),Y(b),Z(2.4)],[0,0,1]]),{parent:'extruder-rear',d:[0,0,1],k:5});
S('e-motor-screw','בורג מנוע המכבש','Extruder motor screw','M3*12',mh.map(([a,b])=>[[X(a),Y(b),Z(24.4)],[0,0,1]]),{parent:'extruder-front'});
S('ext-mount-screw','בורג מכבש לגררה','Extruder to carriage screw','M3*40',long.slice(0,2).map(([a,b])=>[[X(a),Y(b),Z(31)],[0,0,-1]]),{parent:'extruder-front',specBasis:'est'});
P('inspection-door','דלת ביקורת','Inspection-door',{d:[.5,.5,-.4],k:16,geo:'doc'},[[U(plate([[146,116],[153,116],[153,131],[143,136],[141,133.5],[148,129]],20,31),plate([[144,117],[148,117],[148,126],[144,126]],28,33)).subtract(U(cz(145,120.1,1.75,0,50,14))),B]]);
S('door-screw','בורג דלת הביקורת','Inspection door screw','M3*25',[[[X(145),Y(120.1),Z(33)],[0,0,-1]]],{parent:'inspection-door'});
// PTFE fitting: thread, olive, swivel nut
// axis +Y points up and to the machine's left
export const fitting=(id,he,en,o,M,m='gold')=>{ P(id,'מחבר צינור, '+he,'PTFE fitting, '+en,{...o,geo:'doc'},[[U(cyl('y',0,0,3.95,-9,.1,20),ext('y',CrossSection.circle(5.75,6),0,5),cyl('y',0,0,3.95,4.9,11.6,20)).subtract(cyl('y',0,0,2.05,-20,20,16)),m]],[M]);
  P(id+'-olive','טבעת אטימה, '+he,'Fitting olive, '+en,{...o,k:o.k+1,geo:'doc'},[[tube('y',0,0,3.1,2.05,11.7,16.8,20),m]],[M]);
  P(id+'-nut','אום מחבר, '+he,'Swivel nut, '+en,{...o,k:o.k+2,geo:'doc'},[[ext('y',CrossSection.circle(5.75,6),6.4,21.8).subtract(U(cyl('y',0,0,4,0,11.65,20),cyl('y',0,0,3.2,11.6,18,20),cyl('y',0,0,2.05,0,30,16))),m]],[M]); };
fitting('fit-e','מכבש','extruder',{d:[-k,k,0],k:24},FM);
export const FE={out:[X(FA[0])-k*22,Y(FA[1])+k*22,Z(zf)],dir:[-k,k,0],inn:[X(99),Y(88.5),Z(zf)]};
export const ECAB=[EX+10,EY-30,Z(55)];
