// CORE One: heatbed MK52, sheet carriage, bed mounts, status light
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { linBearing } from '../../engine/std.mjs';
import { both,mx,sqNut,hexNut,nyloc } from './g.mjs';
const PI=Math.PI;
export function bed(G,o={}){ const {X,zb,zf,bedW:w,bedD:d,bedZ:z0,bedY:Y,xR,xL,zR,zS}=G, SR=o.src||{}, s=[SR.bed||'bed'];
  asm('bed','מיטה מחוממת'); ctx({asm:'bed',step:5,src:s});
  const yc=Y-14, yk=yc-1.5, zl=zR-2; // top of the carriage sheet
  const plan=U2([rect(-w/2+14,w/2-14,z0-d/2+10,z0+d/2-8,10)]).subtract(U2([rect(-w/2+38,-20,z0-d/2+38,z0+d/2-36,8),rect(20,w/2-38,z0-d/2+38,z0+d/2-36,8)]))
    .add(U2([-1,1].map(a=>cs([[a*(w/2-52),z0+d/2-10],[a*(w/2-14),z0+d/2-46],[a*(xR-2),zl-24],[a*(xR-10),zl-4],[a*(xL-10),zl-4]]))))
    .add(cs([[-54,z0-d/2+12],[54,z0-d/2+12],[17,zS-14],[-17,zS-14]]))
    .subtract(U2([...[-1,1].flatMap(a=>[circ(a*xL,zl,11.5,24),circ(a*xR,zR,9.5,20)]),circ(0,zS,10,24),rect(62,78,z0-d/2+14,z0-d/2+22,1)]));
  P('bed-carriage','עגלת המיטה מפח','Heatbed carriage',{d:[0,0,0],k:0},[ext('y',plan,yk,yc).add(U(box(-w/2+20,w/2-20,yk-12,yk+.1,z0+d/2-9.5,z0+d/2-8),box(-21.4,-20,yk-9,yk+.1,z0-d/2+40,z0+d/2-38),box(20,21.4,yk-9,yk+.1,z0-d/2+40,z0+d/2-38))),'powder']);
  const J=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]].map(([a,b])=>[a*(w/2-26),z0+b*(d/2-24)+(b?0:0)]);
  if(!o.gen2){ P('expansion-joint','מפרק התפשטות','Expansion joint',{d:[0,1,0],k:6},[U(box(-7,7,yc,yc+1.4,-7,7),box(-7,7,yc+8.3,yc+9.7,-7,7),box(-7,-5.6,yc+1.3,yc+8.4,-7,7),box(5.6,7,yc+1.3,yc+8.4,-7,7)).subtract(U(cyl('y',0,0,1.6,yc-1,yc+2,10),cyl('y',0,0,1.4,yc+7,yc+11,10),box(-1.6,1.6,yc-1,yc+1.5,0,9))),'zinc'],J.map(([x,z])=>mat(T(x,0,z),RY(Math.atan2(x,z-z0)))));
    S('joint-screw','בורג מפרק לעגלה','Expansion joint screw','M3*4',J.map(([x,z])=>[[x,yc+1.4,z],[0,1,0]]),{parent:'expansion-joint',head:'pan',m:'zinc'});
    S('bed-screw','בורג המיטה המחוממת','Heatbed screw','M3*4',J.map(([x,z])=>[[x,Y-2.6,z],[0,1,0]]),{parent:'heatbed',head:'flat',m:'zinc'}); }
  else o.gen2({J,yc,Y,G,s});
  P('bed-spacer','מרווח מרכזי '+(o.gen2?'10 מ״מ':'6x3.1x8'),o.gen2?'Heatbed spacer 10 mm':'Spacer 6x3.1x8',{d:[0,1,0],k:6},[tube('y',0,z0,3,1.55,yc+.02,Y-4.32,14),'zinc']);
  S('bed-centre-screw','בורג מרכזי של המיטה','Centre heatbed screw',o.gen2?'M3*14':'M3*12',[[[0,Y-2.6,z0],[0,1,0]]],{parent:'heatbed',head:'flat',m:'zinc'});
  // heatbed: aluminium-backed PCB with magnets, removable steel sheet
  ctx({asm:'bed',step:6,src:s}); const bw=w,bd=d-14;
  const tab=rect(w/2-54,w/2-14,z0-bd/2-13,z0-bd/2+3,2);
  P('heatbed','מיטה מחוממת MK52','Heatbed MK52 24 V',{d:[0,1,0],k:12},[[ext('y',rect(-bw/2,bw/2,z0-bd/2,z0+bd/2,4).add(tab),Y-4.3,Y-2.6).subtract(cyl('y',0,z0,1.6,0,Y+9,10)),'black'],[U(...[...Array(5)].map((_,i)=>box(-bw/2+12,bw/2-12,Y-4.7,Y-4.31,z0-84+i*42-.8,z0-84+i*42+.8))),'copper']]);
  P('bed-grid','סימוני משטח ההדפסה','Print area marks',{d:[0,1,0],k:13,basis:'photo',noThumb:true},[U([...Array(5)].map((_,i)=>box(-bw/2+6,bw/2-6,Y-2.58,Y-2.3,z0-92+i*46-.4,z0-92+i*46+.4)).concat([...Array(5)].map((_,i)=>box(-100+i*50-.4,-100+i*50+.4,Y-2.57,Y-2.31,z0-bd/2+6,z0+bd/2-6)))),'label']);
  P('bed-magnet','מגנט המיטה','Heatbed magnet',{d:[0,-1,0],k:11,basis:'photo'},[rbox(-10,10,Y-7,Y-4.75,-3,3,.6,.2),'magnet'],[-1,0,1].flatMap(a=>[-1.5,-.5,.5,1.5].map(b=>T(a*62+31*(a||1)*0,0,z0+b*46+9))));
  P('steel-sheet','יריעת פלדה גמישה','Spring steel sheet',{d:[0,1,0],k:16,basis:'photo',src:[SR.prod||'prod']},[ext('y',rect(-w/2,w/2,z0-d/2+5,z0+d/2,4).subtract(U2([circ(-w/2+8,z0-d/2+5,4,14),circ(w/2-8,z0-d/2+5,4,14)])).add(rect(-30,30,z0+d/2-1,z0+d/2+7,3)),Y-2.2,Y-1.4),'pei']);
  P('bed-lug','נעל כבל המיטה','Heatbed cable lug',{d:[0,1,0],k:14},[tube('y',0,0,4.2,1.7,Y-2.55,Y-1.6,14).add(cyl('z',0,Y-2,1.8,-10,-3.4,10)),'copper'],[T(w/2-44,0,z0-bd/2-6),T(w/2-26,0,z0-bd/2-6)]);
  P('bed-lug-washer','דסקית M3w במיטה','M3w washer, heatbed',{d:[0,1,0],k:15},[tube('y',0,0,3.4,1.6,Y-1.58,Y-1.05,14),'zinc'],[T(w/2-44,0,z0-bd/2-6),T(w/2-26,0,z0-bd/2-6)]);
  S('bed-lug-screw','בורג נעל הכבל','Heatbed cable screw','M3*10',[[[w/2-44,Y-1.05,z0-bd/2-6],[0,1,0]],[[w/2-26,Y-1.05,z0-bd/2-6],[0,1,0]]],{parent:'heatbed',head:'pan'});
  P('bed-lug-nut','אום נעל הכבל M3nN','M3nN nut, heatbed cable',{d:[0,-1,0],k:15},nyloc(),[mat(T(w/2-44,Y-4.35,z0-bd/2-6),RX(PI)),mat(T(w/2-26,Y-4.35,z0-bd/2-6),RX(PI))]);
  const cx=w/2-35, cz=z0-bd/2-11, zc0=Math.max(cz-20,G.pz+2);
  P('cable-cover-bottom','כיסוי כבלי המיטה, תחתון','Bed cable cover, bottom',{d:[0,-1,-.6],k:20},[rbox(cx-17,cx+17,Y-15,Y-9.4,zc0,cz+14,3,.5).add(rbox(cx-10,cx+10,Y-15,Y-6,zc0,cz-6,2,.4)).subtract(U(cyl('z',cx,Y-4,5.2,cz-30,cz-2,20),rbox(cx-15,cx+15,Y-12.4,Y-3,cz-4,cz+16,2,0))),'pblack']);
  P('cable-cover-top','כיסוי כבלי המיטה, עליון','Bed cable cover, top',{d:[0,1,-.6],k:22},[rbox(cx-17,cx+17,Y-4.2,Y+4,zc0,cz+4,3,1).subtract(U(cyl('z',cx,Y-4,5.2,cz-30,cz-2,20),rbox(cx-14,cx+14,Y-5,Y+1.4,cz-6,cz+9,2,0))),'pblack']);
  S('cable-cover-top-screw','בורג כיסוי כבלי המיטה','Bed cable cover screw','M3*10',[[[cx-12,Y+4,cz-10],[0,1,0]],[[cx+12,Y+4,cz-10],[0,1,0]]],{parent:'cable-cover-top',m:'zinc'});
  S('cable-cover-bed-screw','בורג הכיסוי למיטה','Cable cover to heatbed screw','M3*10',[[[cx,Y-2.6,cz+10],[0,1,0]]],{parent:'cable-cover-bottom',head:'pan'});
  P('cable-cover-nut-bed','אום M3n של כיסוי המיטה','M3n nut, bed cable cover',{d:[0,-1,0],k:21},hexNut(),[T(cx-12,Y-14.4,cz-10),T(cx+12,Y-14.4,cz-10),T(cx,Y-14.4,cz+10)]);
  P('bed-ntc','חיישן טמפרטורת המיטה','Heatbed thermistor',{d:[0,-1,0],k:18,basis:'photo'},[[cyl('y',10,z0,3,Y-6.6,Y-4.75,14),'pcb'],[path([[10,Y-6,z0],[30,Y-7,z0-40],[cx-4,Y-7,cz+22],[cx-2,Y-7,cz]],.8,{n:6}),'wire']]);
  P('bed-sleeve','שרוול כבלי המיטה','Heatbed cable sleeve',{d:[0,.2,-1],k:30},[path([[cx,Y-4,cz-4],[cx,Y-9,G.pz+7],[cx-2,Y-50,G.pz+13],[cx-20,Y-104,G.pz+11],[cx-60,Y-96,G.pz+10],[20,G.base+62,G.pz+9],[-18,G.base+62,G.pz+2]],4.4,{n:10}),'braid']);
  // status light at the front of the carriage
  ctx({asm:'bed',step:5,src:s}); const lz=z0+d/2-7.9, lw=88;
  P('led-strip','פס לד RGB','RGB LED strip',{d:[0,0,1],k:8},[[box(-lw+5,lw-5,yk-9.5,yk-1.5,lz,lz+.6),'label'],[U([...Array(9)].map((_,i)=>box(-68+i*17-2.4,-68+i*17+2.4,yk-8,yk-3,lz+.61,lz+2))),'cream']]);
  P('led-diffuser','מפזר אור','LED strip diffuser',{d:[0,0,1],k:10},[box(-lw,lw,yk-11,yk-.2,lz+4.6,lz+6),'clear']);
  P('led-cover','כיסוי פס הלד','LED status cover',{d:[0,0,1],k:12},[box(-lw-6,lw+6,yk-13,yk+1,lz+6.02,lz+7.2),'smoke']);
  P('led-spacer','מרווח 3.2/6x5','Spacer 3.2/6x5',{d:[0,0,1],k:9},[tube('z',0,yk-6,3,1.6,lz,lz+5.98,14),'zinc'],[T(-lw-2,0,0),T(lw+2,0,0)]);
  S('led-screw','בורג כיסוי הלד','LED cover screw','M3*10',[[[-lw-2,yk-6,lz+7.2],[0,0,1]],[[lw+2,yk-6,lz+7.2],[0,0,1]]],{parent:'led-cover',head:'pan'});
  mounts(G,{yk,yc,zl,SR});
}
const U2=(L)=>CrossSection.union(L);
export function mounts(G,{yk,yc,zl,SR={},ties=true}){ const {xR,xL,zR,zS,bedZ:z0,bedW:w,bedY:Y}=G;
  // printed mounts at the forks: linear bearing on the smooth rod, trapezoid nut on the screw
  const mount=(a)=>U(ext('y',CrossSection.hull([circ(a*xR,zR,11.6,28),circ(a*(xR-8),zR,10,20)]),yk-25,yk-.05),ext('y',CrossSection.hull([circ(a*xL,zl,15,32),circ(a*(xR-6),zR,8,20)]),yk-9,yk-.05),rbox(Math.min(a*(xL-14),a*(xL+20)),Math.max(a*(xL-14),a*(xL+20)),yk-9,yk-.05,zl-26,zl-8,4,.4)).subtract(U(cyl('y',a*xR,zR,7.55,0,Y,28),cyl('y',a*xL,zl,7.4,0,Y,24),box(Math.min(a*(xR+4),a*(xR+20)),Math.max(a*(xR+4),a*(xR+20)),yk-30,yk+2,zR-1,zR+1)));
  P('bed-mount-l','תושבת מיטה שמאלית','Bed mount, left',{d:[-1,-.4,.4],k:14},[mount(-1),'pblack']); P('bed-mount-r','תושבת מיטה ימנית','Bed mount, right',{d:[1,-.4,.4],k:14},[mount(1),'pblack']);
  P('lm8uu','מסב לינארי LM8UU','LM8UU linear bearing',{d:[0,-1,0],k:17},linBearing(7.5,4,24),[T(-xR,yk-12.6,zR),T(xR,yk-12.6,zR)]);
  S('lm8-clamp-screw','בורג הידוק המסב','Bearing clamp screw','M3*10',both([[[xR+7.4,yk-14,zR+10.6],[0,0,1]]]),{parent:'bed-mount-l',m:'zinc'});
  P('lm8-clamp-nut','אום M3n של הידוק המסב','M3n nut, bearing clamp',{d:[0,0,-1],k:18},hexNut(),[mat(T(-xR-7.4,yk-14,zR+.0),RX(PI/2)),mat(T(xR+7.4,yk-14,zR+.0),RX(PI/2))]);
  S('bed-mount-screw','בורג תושבת לעגלה','Bed mount screw','M3*10',both([[[xL-7,yc,zl-19],[0,1,0]],[[xL+13,yc,zl-19],[0,1,0]]]),{parent:'bed-carriage',m:'zinc'});
  P('bed-mount-nut','אום M3nN בתושבת המיטה','M3nN nut, bed mount',{d:[0,-1,0],k:15},nyloc(),[-1,1].flatMap(a=>[[xL-7,zl-19],[xL+13,zl-19]].map(([x,z])=>T(a*x,yk-9,z))));
  P('trap-nut','אום טרפזית','Trapezoid nut',{d:[0,-1,0],k:20,src:[SR.xy||'xy']},[U(tube('y',0,0,11,4.05,yk-12.6,yk-9.05,28),tube('y',0,0,7.2,4.05,yk-20,yk-12.5,24),tube('y',0,0,7.2,4.05,yk-9.1,yk-2,24)).subtract(U(cyl('y',8.6,0,1.7,0,Y,10),cyl('y',-8.6,0,1.7,0,Y,10))),'dark'],[T(-xL,0,zl),T(xL,0,zl),T(0,0,zS)]);
  S('trap-screw','בורג אום טרפזית','Trapezoid nut screw','M3*18',[[-xL,zl],[xL,zl],[0,zS]].flatMap(([x,z])=>[[[x-8.6,yk-12.6,z],[0,-1,0]],[[x+8.6,yk-12.6,z],[0,-1,0]]]),{parent:'trap-nut',m:'zinc',src:[SR.xy||'xy']});
  P('trap-nut-nut','אום M3nN של האום הטרפזית','M3nN nut, trapezoid nut',{d:[0,1,0],k:16},nyloc(),[[-xL,zl],[xL,zl]].flatMap(([x,z])=>[T(x-8.6,yc+.02,z),T(x+8.6,yc+.02,z)]).concat([T(-8.6,yc+.02,zS),T(8.6,yc+.02,zS)]));
  P('bed-spacer-rear','מרווח אחורי','Bed spacer, rear',{d:[0,-1,-.5],k:14},[ext('y',circ(0,zS,14.5,32).subtract(U2([circ(0,zS,7.4,24),rect(-7.4,7.4,zS-20,zS)])),yk-9,yk-.05),'pblack']);
  if(ties) P('bed-ziptie','אזיקון בעגלת המיטה','Zip tie, bed carriage',{d:[1,0,0],k:24},[tube('z',0,0,3.2,2.4,-1.2,1.2,12).add(box(-1.6,1.6,-6,-3,-1.6,1.6)),'black'],[-60,0,60].map(q=>T(w/2-19,yk-4,z0+q)));
}
