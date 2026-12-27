import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,belt,CrossSection,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx } from '../../engine/reg.mjs';
import { motor,loc } from '../../engine/std.mjs';
import { PI,I,ZA,XS,XR,ZF,sg,mirX,nuts,rodAt,pin,lm8,lm10l,AX_X,AX_Z } from '../../shared/i3.mjs';
import { XB,YL,ZR } from './dims.mjs';
const yU=YL+45, H0=XB, H1=XB+58, ym=XB+28.5, ZP=ZA+2;
ctx({asm:'x',step:9,src:['x'],basis:'doc'});
// ---- X-ends. Right hand one drawn, x from the machine's centre
const tunnel=ext('z',cs([[140,ym-13],[210,ym-13],[210,ym+13],[140,ym+13]]),ZR-7,ZR+7);
const base=()=>U(rbox(153.5,194,H0,H1,ZR-8.8,ZP-.05,3,.6),cyl('y',XS,ZA,12.4,H0,H0+16,40)).subtract(U(cyl('y',XR,ZA,9.55,H0-1,H1+1,40),cyl('y',XS,ZA,6.7,H0-1,H0+15,30),cyl('y',XS,ZA,8.5,H0+15.9,H1+1,30),box(153,XS+6.5,H0+16.1,H1+1,ZA-8,ZP+1),
  ...[YL,yU].map(y=>cyl('x',y,ZR,4.02,140,189,24)),tunnel,...[YL,yU].map(y=>box(140,190,y-.5,y+.5,ZR-10,ZR-3.5))));
const scr=[[XS+4,H0+5],[XS+4,H1-5],[XR+11.6,H0+5],[XR+11.6,H1-5]];
const nutPocket=U(scr.map(([x,y])=>cyl('z',x,y,3.2,ZR-9,ZR-5.5,6)));
const idl=base().subtract(U(nutPocket,cyl('z',XR-1,ym,1.5,ZR-20,ZR+20,12)));
P('x-end-idler','קצה X, צד הגלגלת','X-end, idler side',{d:[1,0,0],k:20},[[idl,'porange']]);
let mb=mirX(base().subtract(nutPocket)); const mx=-(XR+33);
const arm=U(box(mx-21,-192,ym+7,ym+25,ZR-8.8,ZR+8),H(box(mx-21,mx-12,ym+7,ym+25,ZR-8.8,ZR+2),box(mx-24,mx-20,ym+11,ym+21,ZR-8.8,ZR+2)),box(-206,-192,ym-24,ym+8,ZR-8.8,ZR+8),H(box(-206,-192,ym-20,ym-19,ZR-8.8,ZR-4),box(mx+10,-192,ym-25,ym-20,ZR-8.8,ZR-4))).subtract(U(cyl('z',mx,ym,12,ZR-20,ZR+20,36),box(mx,-180,ym-9,ym+9,ZR-5,ZR+20),...[[1,1],[-1,1],[1,-1]].map(([a,b])=>cyl('z',mx+a*15.5,ym+b*15.5,1.65,-99,99,10))));
P('x-end-motor','קצה X, צד המנוע','X-end, motor side',{d:[-1,0,0],k:20},[[mb.add(arm),'porange']]);
const clip=soft('z',rect(XS+0,XR+16,H0,H1,2),ZP,ZA+14.5,0,2).subtract(U(cyl('y',XR,ZA,9.55,0,999,40),cyl('y',XS,ZA,8.5,0,999,24)));
P('x-end-clip-r','תופסן מסב Z ימני','X-end clip, right',{d:[0,0,1],k:26},[[clip,'porange']]);
P('x-end-clip-l','תופסן מסב Z שמאלי','X-end clip, left',{d:[0,0,1],k:26},[[mirX(clip),'porange']]);
S('x-clip-screw-l','בורג תופסן, צד המנוע','X-end clip screw, motor side','M3*30',scr.map(([x,y])=>[[-x,y,ZA+14.5],[0,0,1]]),{parent:'x-end-clip-l'});
S('x-clip-screw-r1','בורג תופסן ארוך, צד הגלגלת','X-end clip screw, idler side, long','M3*30',scr.slice(0,2).map(([x,y])=>[[x,y,ZA+14.5],[0,0,1]]),{parent:'x-end-clip-r'});
S('x-clip-screw-r2','בורג תופסן קצר, צד הגלגלת','X-end clip screw, idler side, short','M3*18',scr.slice(2).map(([x,y])=>[[x,y,ZA+14.5],[0,0,1]]),{parent:'x-end-clip-r'});
nuts('x-clip-nut','M3n','תופסן מסב Z','X-end clip',[...scr.map(([x,y])=>[[-x,y,ZR-7.2],[0,0,1]]),...scr.slice(0,2).map(([x,y])=>[[x,y,ZR-7.2],[0,0,1]])],{d:[0,0,-1],k:24});
P('z-bearing','מסב לינארי LM10LUU','LM10LUU linear bearing',{d:[0,1,0],k:22,spec:'LM10LUU',src:['x']},lm10l(),sg.map(s=>T(s*XR,XB+29,ZA)));
P('z-bearing-pad','רפידת מסב Z','Bearing pad, 20 x 10 x 1',{d:[0,0,1],k:23,spec:'20x10x1 mm'},[[box(-5,5,-10,10,-.5,.5),'rubber']],sg.flatMap(s=>[-14,14].map(y=>T(s*XR,XB+29+y,ZA+10.05))));
P('trapez-nut','אום טרפזי','Trapezoidal nut',{d:[0,1,0],k:28,step:9},[[U(cyl('y',0,0,6.5,-12,0,28),cham('y',circ(0,0,11,32),0,3.6,0,.5)).subtract(U(cyl('y',0,0,4.05,-20,20,16),...sg.map(s=>cyl('y',8*s*.7071,8*s*.7071,1.65,-20,20,10)))),'black']],sg.map(s=>T(s*XS,H0+16.05,ZA)));
S('trapez-screw','בורג אום טרפזי','Trapezoidal nut screw','M3*10',sg.flatMap(s=>sg.map(q=>[[s*XS+8*q*.7071,H0+19.65,ZA+8*q*.7071],[0,1,0]])),{parent:'trapez-nut'});
// ---- rods, stops
rodAt('x-rod','מוט ציר X','X smooth rod, 8 x 370 mm',4,370,{d:[0,-1,0],k:10,spec:'8x370 mm'},[mat(T(0,YL,ZR),AX_X),mat(T(0,yU,ZR),AX_X)]);
S('x-rod-stop','בורג עצירה למוט X','X rod stop screw','M3*16',sg.flatMap(s=>[YL-0,yU].map(y=>[[s*194,y,ZR-1.5+1.5],[s,0,0]])),{parent:'x-rod'});
nuts('x-rod-nut','M3nS','מוט X','X rod',sg.flatMap(s=>[YL,yU].map(y=>[[s*190.4,y,ZR],[1,0,0]])),{parent:'x-rod',d:[0,0,-1],k:12});
// ---- motor, belt, idler
motor('x-motor','מנוע ציר X','X axis motor, 0.9 degree',{d:[0,0,-1],k:40,step:11},mat(T(mx,ym,ZR-8.85),RX(PI/2)),{len:40,shaft:22});
S('x-motor-screw','בורג מנוע X','X motor screw','M3*18',[[1,1],[-1,1]].map(([a,b])=>[[mx+a*15.5,ym+b*15.5,ZR+(a>0?8:2)],[0,0,1]]).concat([[[mx+15.5,ym-15.5,ZR+8],[0,0,1]]]),{parent:'x-end-motor',step:11});
S('x-tension-screw','בורג מתיחת רצועה X','X belt tension screw','M3*25',[[[mx-24,ym+16,ZR-3],[-1,0,0]]],{parent:'x-end-motor',step:11});
nuts('x-tension-nut','M3nS','מתיחת רצועה X','X belt tension',[[[mx-8,ym+16,ZR-3],[1,0,0]]],{parent:'x-end-motor',d:[0,1,0],k:22,step:11});
P('x-pulley','גלגל שיניים GT2-16','GT2-16 pulley, X axis',{d:[0,0,1],k:44,step:11},[[U(gear('z',mx,ym,5.1,16,ZR-3.6,ZR+3.6,2.55,.7),tube('z',mx,ym,6.8,2.55,ZR-4.6,ZR-3.6,24),tube('z',mx,ym,6.8,2.55,ZR+3.6,ZR+10,24)),'alu']]);
S('x-pulley-grub','בורג עצירה לגלגל X','X pulley set screw','M3*4',[[[mx,ym+6.8,ZR+6.8],[0,1,0]],[[mx+6.8,ym,ZR+6.8],[1,0,0]]],{head:'grub',parent:'x-pulley',specBasis:'est',step:11});
const ix=XR-1; const loop=CrossSection.hull([circ(mx,ym,6.6,28),circ(ix,ym,7.6,28)]).subtract(CrossSection.hull([circ(mx,ym,5.2,28),circ(ix,ym,6.2,28)])).subtract(rect(-6,22,ym+2,ym+20));
P('x-belt','רצועת שיניים X','GT2 belt, X axis',{d:[0,0,-1],k:14,step:11},[[ext('z',loop,ZR-3,ZR+3),'rubber']]);
P('x-idler','גלגלת רצועה X','GT2-20 idler, X axis',{d:[0,1,0],k:21,step:11},[[U(tube('z',ix,ym,6.15,3.2,ZR-3.6,ZR+3.6,28),tube('z',ix,ym,8.6,3.2,ZR-4.4,ZR-3.6,28),tube('z',ix,ym,8.6,3.2,ZR+3.6,ZR+4.4,28)),'alu'],[tube('z',ix,ym,3.18,1.46,ZR-4.2,ZR+4.2,18),'steel']]);
pin('x-idler-pin','ציר גלגלת X','X idler pin, 2.9 x 20',1.45,20,{d:[0,0,-1],k:21.5,spec:'2.9x20 mm',step:11},[mat(T(ix,ym,ZR),AX_Z)]);
