// CORE One: CoreXY plate, rods, X beam with rail, printed motor mounts and tensioners, two belts
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat,place,THREE } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,linBearing,idler,rail,carriage,pcb } from '../../engine/std.mjs';
import { both,mx,sqNut,run,strap } from './g.mjs';
const PI=Math.PI, X2=(a,p,q)=>[Math.min(a*p,a*q),Math.max(a*p,a*q)];
export function xyGeo(G){ const {py,xR,zb,zf,zx}=G, r=6.6, xs=xR+.1, xi=xs-r, xo=xs+r, zM=zb+38, zS=zM+24, zq=zS-r, zT=zq-r, xM=xi-5.1, xT=xM-5.1-r, zt=zf-32, yL=py+9, yU=py+21; return {r,xs,xi,xo,zM,zS,zq,zT,xM,xT,zt,yL,yU,cA:[xi-r,zx-r],cB:[xi-r,zx+r]}; }
export function xy(G,o={}){ const {X,zb,zf,py,xR,zR,zx,ZG,t}=G, SR=o.src||{}, s=[SR.xy||'xy'], g=xyGeo(G), {xs,xi,zM,zS,zT,xM,xT,zt,yL,yU}=g, m2=(f)=>[f(-1),f(1)];
  const yr=py-16, zr0=zb+34, zr1=zr0+(o.yRod||325), Xi=X-3; const yB=py-12, bz=[zx-29,zx-9]; // rod height, X beam centre and depth
  asm('xy','מערכת CoreXY'); ctx({asm:'xy',step:7,src:s});
  // plate: a ring with bent-up edges; the rear has a tongue pointing forward
  const xin=xR-24, zin0=zb+76, zin1=zf-34; const ring=rect(-Xi,Xi,zb+4,zf-7).subtract(cs([[-xin,zin1],[xin,zin1],[xin,zin0+30],[xin-32,zin0],[34,zin0],[14,zin0+22],[-14,zin0+22],[-34,zin0],[-xin+32,zin0],[-xin,zin0+30]]))
    .subtract(CrossSection.union([circ(-xM,zM,13,24),circ(xM,zM,13,24),stad([-12,zin0+4],[12,zin0+4],5),...[-1,1].flatMap(a=>[stad([a*(Xi-9),-40],[a*(Xi-9),30],4),rect(...X2(a,xin-2,xin+9),zb+20,zb+30)]),...[-1,1].flatMap(a=>[cs([[a*(Xi+1),zb+3],[a*(Xi-24),zb+3],[a*(Xi+1),zb+27]]),cs([[a*(Xi+1),zf-6],[a*(Xi-26),zf-6],[a*(Xi+1),zf-32]])])]));
  P('xy-plate','לוח CoreXY','CoreXY plate',{d:[0,0,0],k:0},[ext('y',o.openFront?ring.subtract(rect(-xin-1,xin+1,zf-60,zf)):ring,py,py+t).add(U(...[-1,1].map(a=>box(...X2(a,Xi-t,Xi),py,py+13,zb+36,zf-36)),...(o.openFront?[]:[box(-Xi+32,Xi-32,py,py+13,zf-8.5,zf-7)]))),'powder']);
  P('y-rod','מוט חלק Y בקוטר 10','Smooth rod 325 x 10',{d:[0,-1,0],k:10},[cyl('z',0,yr,5,zr0,zr1,28,.6),'steel'],[T(-xR,0,0),T(xR,0,0)]);
  const zr=o.zRod||330; P('z-rod','מוט חלק Z בקוטר 8','Smooth rod 330 x 8',{d:[0,-1,0],k:12},[cyl('y',0,zR,4,py-4-zr,py-4,24,.6),'steel'],[T(-xR,0,0),T(xR,0,0)]);
  const fh=(a)=>U(rbox(...X2(a,xR-11,xR+11),py-30,py-.05,zr1-15,zR+11,2,.5,'y'),box(...X2(a,xR-24,xR+15),py-6,py-.05,zr1-13,zR+9)).subtract(U(cyl('z',a*xR,yr,5.05,0,zr1+.4,28),cyl('y',a*xR,zR,4.06,0,py-3.4,24),box(...X2(a,xR-.8,xR+.8),py-40,yr,zr1-16,zr1-1),box(...X2(a,xR-12,xR+.1),py-40,py-8,zR-.7,zR+.7)));
  P('rod-holder-l','תופס מוטות שמאלי','Rod holder, left',{d:[-1,-.4,.2],k:16},[fh(-1),'anod']); P('rod-holder-r','תופס מוטות ימני','Rod holder, right',{d:[1,-.4,.2],k:16},[fh(1),'anod']);
  P('rod-holder-rear','תופס מוט אחורי','Rod holder, rear',{d:[0,-1,-.4],k:16},[U(rbox(-11,11,py-28,py-.05,zr0-1,zr0+13,2,.4,'y'),box(-20,20,py-6,py-.05,zr0-1,zr0+13)).subtract(U(cyl('z',0,yr,5.05,zr0-.2,zr0+30,28),box(-.8,.8,py-40,yr,zr0-4,zr0+30))),'anod'],[T(-xR,0,0),T(xR,0,0)]);
  S('rod-clamp-front','בורג הידוק בתופס הקדמי','Front rod holder clamp screw','M3*10',both([[[xR+11,yr-9,zr1-8],[1,0,0]],[[xR-6,yr-4,zR+11],[0,0,1]]]),{parent:'rod-holder-l',m:'zinc'});
  S('rod-clamp-rear','בורג הידוק בתופס האחורי','Rear rod holder clamp screw','M3*10',both([[[xR+11,yr-8.4,zr0+6],[1,0,0]]]),{parent:'rod-holder-rear',m:'zinc'});
  S('rod-holder-front-screw','בורג תופס קדמי ללוח','Front rod holder screw','M3*6',both([[[xR-18,py-6,zr1-5],[0,-1,0]],[[xR-18,py-6,zR+2],[0,-1,0]]]),{parent:'rod-holder-l',m:'zinc'});
  S('rod-holder-rear-screw','בורג תופס אחורי ללוח','Rear rod holder screw','M3*6',both([[[xR-16,py-6,zr0+6],[0,-1,0]],[[xR+16,py-6,zr0+6],[0,-1,0]]]),{parent:'rod-holder-rear',m:'zinc'});
  // moving sides: bent sheet with hexagonal holes, flanged bearing, printed carriage with two idlers
  const zpl=bz[0], cy=py+26; const lh=(a)=>{ const pl=CrossSection.union([rect(...X2(a,xR-46,xR+16),yB-12,yr+16,3),rect(...X2(a,xR-24,xR+10),yr+10,cy-4,3)]).subtract(CrossSection.union([circ(a*xR,yr,10.2,28),...[[-40,3],[-29,3],[-34.5,-7],[-34.5,13]].map(([p,q])=>CrossSection.circle(4.2,6).translate([a*(xR+p),yB+q-1]))])); return ext('z',pl,zpl-1.6,zpl-.05).add(box(...X2(a,xR-46,xR-20),yB-13.5,yB-12,zpl-24,zpl-.05).subtract(ext('y',stad([a*(xR-40),zpl-14],[a*(xR-26),zpl-14],2.4),0,py+9))); };
  P('linear-holder-l','מחזיק לינארי שמאלי','Linear holder, left',{d:[-1,0,0],k:20},[lh(-1),'powder']); P('linear-holder-r','מחזיק לינארי ימני','Linear holder, right',{d:[1,0,0],k:20},[lh(1),'powder']);
  P('lm10-flange','בית מסב LM10LUU','LM10LUU bearing housing',{d:[0,0,1],k:24},[[ext('z',rect(-13,13,yr-13,yr+13,3).subtract(circ(0,yr,9.55,28)),zpl+.02,zpl+6).add(tube('z',0,yr,11,9.55,zpl+5.9,zpl+34,28)),'black']],[T(-xR,0,0),T(xR,0,0)]);
  P('lm10','מסב לינארי LM10LUU','LM10LUU linear bearing',{d:[0,0,1],k:26},linBearing(9.5,5,55),[mat(T(-xR,yr,zpl+8),RX(PI/2)),mat(T(xR,yr,zpl+8),RX(PI/2))]);
  S('lm10-screw','בורג מסב למחזיק','Linear bearing screw','M3*8',[-1,1].flatMap(a=>[[-9.6,-9.6],[9.6,-9.6],[-9.6,9.6],[9.6,9.6]].map(([p,q])=>[[a*xR+p,yr+q,zpl+6],[0,0,1]])),{parent:'lm10-flange',head:'pan'});
  const cc=(a)=>{ const xc=a*g.cA[0]; return rbox(...X2(a,g.cA[0]-9.5,xR+12),py+5.4,py+31.5,zpl+.02,zx+16,2.5,.6,'y').subtract(U(rbox(...X2(a,g.cA[0]-16,xi+1.6),yL-1.2,yL+7.4,zpl+14,zx+20,1,0,'y'),rbox(...X2(a,g.cA[0]-16,xi+1.6),yU-1.2,yU+7.4,zpl+14,zx+20,1,0,'y'),...[yL,yU].flatMap(y=>[box(...X2(a,xi-1.4,xi+1.4),y-1.2,y+7.4,zpl-9,zx+30),box(...X2(a,g.xo-1.6,g.xo+1.6),y-1.2,y+7.4,zpl-9,zx+30)]))); };
  P('xy-carriage-l','עגלת XY מודפסת, שמאל','XY carriage, left',{d:[-1,.6,0],k:28},[cc(-1),'pblack']); P('xy-carriage-r','עגלת XY מודפסת, ימין','XY carriage, right',{d:[1,.6,0],k:28},[cc(1),'pblack']);
  S('xy-carriage-screw','בורג עגלת XY למחזיק','XY carriage screw','M3*18',both([[[xR-20,py+19,zpl-1.6],[0,0,-1]],[[xR+4,py+16.6,zpl-1.6],[0,0,-1]],[[xR-8,py+19,zpl-1.6],[0,0,-1]]]),{parent:'xy-carriage-l',m:'zinc'});
  // idlers: right side (a=1) turns the lower belt behind the X line and the upper belt in front of it; the left side the other way round
  const pu=idler(6,1.55,8); const spots=[]; const add=(x,y,z)=>spots.push([x,y,z]);
  for(const a of [-1,1]){ const own=a>0?yL:yU, oth=a>0?yU:yL; add(a*g.cA[0],own-1,g.cA[1]); add(a*g.cB[0],oth-1,g.cB[1]); add(a*xs,oth-1,zt); add(a*xs,own-1,zS); add(a*xs,oth-1,zS); add(a*xT,own-1,zT); }
  P('gt2-idler','גלגלת GT2-20','GT2-20 idler pulley',{d:[0,1,0],k:40},pu,spots.filter((_,i)=>i%6<2).map(p=>T(...p)));
  S('carriage-idler-screw','בורג ציר גלגלת בעגלה','Carriage idler screw','M3*18',[-1,1].flatMap(a=>{ const lowOwn=a>0; return [[[a*g.cA[0],lowOwn?py+5.4:py+31.5,g.cA[1]],[0,lowOwn?-1:1,0]],[[a*g.cB[0],lowOwn?py+31.5:py+5.4,g.cB[1]],[0,lowOwn?1:-1,0]]]; }),{parent:'xy-carriage-l',m:'zinc'});
  // ---- X beam, rail, holder of the print head
  ctx({asm:'xy',step:8,src:s}); const bl=xR-20;
  P('x-beam','קורת המסילה הלינארית','Linear rail beam',{d:[0,0,-.8],k:30},[box(-bl,bl,yB-10,yB+10,bz[0]+.02,bz[1]).subtract(U(box(-bl-1,bl+1,yB-7.5,yB+7.5,bz[0]+2.4,bz[1]-3))),'powder']);
  S('x-beam-screw','בורג הקורה למחזיקים','Rail beam screw','M3*8',both([[[bl-6,yB-6,zpl-1.6],[0,0,-1]],[[bl-6,yB+6,zpl-1.6],[0,0,-1]],[[bl-18,yB,zpl-1.6],[0,0,-1]]]),{parent:'linear-holder-l',head:'pan'});
  const RL=mat(T(0,yB,bz[1]),new THREE.Matrix4().makeBasis(vec(0,1,0),vec(0,0,1),vec(1,0,0))); // rail: local Z -> X, local Y -> Z
  const rl=o.railL||bl-4, nh=o.railN||10; const hs=[...Array(nh)].map((_,i)=>(-(nh-1)/2+i)*25);
  rail('x-rail','מסילה לינארית MGN12','Linear rail',{asm:'xy',step:8,src:s,d:[0,0,1],k:34},RL,{a0:-rl,a1:rl,pitch:9999,spec:'M3*6',screwBasis:'doc'}); 
  S.last().at=(o.railUsed||[0,2,4,5,7,9]).map(i=>place([hs[i],yB,bz[1]+4.2],[0,0,1])); // six of the ten holes are used
  P('x-rail-hole','קדח פנוי במסילה','Free rail hole plug',{d:[0,0,1],k:35,basis:'est'},[[cyl('z',0,yB,2.9,bz[1]+7,bz[1]+7.96,14),'dark']],hs.filter((_,i)=>!(o.railUsed||[0,2,4,5,7,9]).includes(i)).filter(x=>Math.abs(x)>26).map(x=>T(x,0,0)));
  carriage('x-carriage','עגלת המסילה','Linear rail carriage',{asm:'xy',step:8,src:s,d:[0,0,1],k:36},RL,{z:0,w:27,l:45,hx:10,hz:10});
  if(!o.noHolder) holder(G,o,g,yB,bz[1]+13);
  // ---- printed motor mounts, rear corners
  const mm=(a)=>{ const own=a>0?yL:yU, oth=a>0?yU:yL; let b=U(rbox(...X2(a,xM-21,xM+21),py+t+.02,py+38,zM-20,zM+21,3,.6),rbox(...X2(a,xT-8,xs+8),py+t+.02,py+31,zM+4,zS+8,3,.6));
    const rm=[cyl('y',a*xM,zM,11.4,py,py+60,32)]; for(const y of [yL,yU]) rm.push(rbox(...X2(a,xT-10,xs+30),y-1.3,y+7.5,zT-7.6,zS+20,1,0)); rm.push(rbox(...X2(a,xM-9,xM+9),yL-1.3,yU+7.5,zM-9,zS,1,0));
    for(const y of [own]) rm.push(box(...X2(a,0,xT+4),y-1.3,y+7.5,zT,zS+9)); rm.push(box(...X2(a,0,xs),oth-1.3,oth+7.5,zS-9,zS-4)); return b.subtract(U(rm)); };
  P('motor-mount-l','תושבת מנוע XY שמאלית','XY motor mount, left',{d:[-1,0,-.6],k:44},[mm(-1),'pblack']); P('motor-mount-r','תושבת מנוע XY ימנית','XY motor mount, right',{d:[1,0,-.6],k:44},[mm(1),'pblack']);
  P('gt2-idler-rear','גלגלת GT2-20 בתושבת המנוע','GT2-20 idler, motor mount',{d:[0,0,1],k:46},pu,spots.filter((_,i)=>i%6>2).map(p=>T(...p)));
  P('mount-spacer','מרווח 3.2/6x2','Spacer 3.2/6x2',{d:[0,0,1],k:47},[tube('y',0,0,3,1.6,yL+7.05,yU-1.05,14),'zinc'],[T(-xs,0,zS),T(xs,0,zS)]);
  S('mount-idler-long','בורג ציר גלגלות כפולות','Double idler screw','M3*30',m2(a=>[[a*xs,py+31,zS],[0,1,0]]),{parent:'motor-mount-l',m:'zinc'});
  S('mount-idler-short','בורג ציר גלגלת יחידה','Single idler screw','M3*18',m2(a=>[[a*xT,a>0?py+t+.02+26:py+31,zT],[0,1,0]]),{parent:'motor-mount-l',m:'zinc'});
  S('mount-plate-screw','בורג תושבת המנוע ללוח','Motor mount to plate screw','M3*6',m2(a=>[[a*(xT-3),py,zM-4],[0,-1,0]]),{parent:'motor-mount-l',m:'zinc'});
  P('mount-nut','אום M3nS בתושבת הימנית','M3nS nut, right mount',{d:[1,0,0],k:48},sqNut(),[mat(T(xM+17,py+34,zM+8),RZ(PI/2))]);
  // ---- belt tensioners, front corners
  const tb=(a)=>{ const oth=a>0?yU:yL; return U(rbox(...X2(a,xs-15,xs+16),py+t+.02,py+13+ (a>0?14:2),zt-14,zf-9,3,.6),rbox(...X2(a,xs-14,xs+14),py+t+.02,py+46,zf-24,zf-9,3,1)).subtract(U(rbox(...X2(a,xs-10,xs+10),oth-3.4,oth+9.6,zt-30,zf-20,1,0),box(...X2(a,xs-10,xs+10),oth+9,py+60,zt-30,zf-24.5),cyl('z',a*xs,oth+3,1.7,zt,zf,12))); };
  P('tensioner-l','מותחן רצועה שמאלי','Belt tensioner, left',{d:[-1,.3,1],k:50},[tb(-1),'pblack']); P('tensioner-r','מותחן רצועה ימני','Belt tensioner, right',{d:[1,.3,1],k:50},[tb(1),'pblack']);
  const fork=(y)=>rbox(-8,8,y-3,y+9.2,zt-8,zt+13,2,.4,'y').subtract(U(box(-9,9,y-1.2,y+7.4,zt-20,zt+7.6)));
  P('tensioner-fork','מזלג גלגלת המותחן','Belt tensioner pulley fork',{d:[0,0,-1],k:52},[fork(0),'pblack'],m2(a=>T(a*xs,a>0?yU:yL,0)));
  P('gt2-idler-front','גלגלת GT2-20 במותחן','GT2-20 idler, tensioner',{d:[0,0,-1],k:54},pu,spots.filter((_,i)=>i%6===2).map(p=>T(...p)));
  S('tensioner-idler-screw','בורג ציר גלגלת המותחן','Tensioner idler screw','M3*18',m2(a=>[[a*xs,(a>0?yU:yL)+9.2,zt],[0,1,0]]),{parent:'tensioner-fork',m:'zinc'});
  S('tension-screw','בורג מתיחת הרצועה','Belt tensioning screw','M3*30',m2(a=>[[a*xs,(a>0?yU:yL)+3,zf-9],[0,0,1]]),{parent:'tensioner-l',m:'zinc'});
  P('tension-nut','אום M3nS במזלג המותחן','M3nS nut, tensioner fork',{d:[0,1,0],k:53},sqNut(),m2(a=>mat(T(a*xs,(a>0?yU:yL)+3,zt+8.6),RX(PI/2))));
  S('tensioner-l-screw','בורג מותחן שמאלי ללוח','Left tensioner screw','M3*30',[[[-xs-11,py,zf-15],[0,-1,0]],[[-xs+10,py,zf-15],[0,-1,0]]],{parent:'tensioner-l',m:'zinc'});
  S('tensioner-l-screw-short','בורג קצר במותחן השמאלי','Left tensioner short screw','M3*18',[[[-xs-12,py,zt-9],[0,-1,0]]],{parent:'tensioner-l',m:'zinc'});
  S('tensioner-r-screw','בורג מותחן ימני ללוח','Right tensioner screw','M3*30',[[[xs+11,py,zf-15],[0,-1,0]],[[xs-10,py,zf-15],[0,-1,0]],[[xs+12.6,py,zt-9],[0,-1,0]]],{parent:'tensioner-r',m:'zinc'});
  // door sensor on the left tensioner
  ctx({asm:'xy',step:9,src:s});
  P('door-sensor','חיישן דלת','Door sensor',{d:[-1,.5,0],k:60},[[rbox(-xs+16,-xs+22.6,py+24,py+44,zf-22,zf-10,.8,.2),'black'],[box(-xs+17,-xs+21,py+28,py+42,zf-9.9,zf-9.2).add(cyl('x',py+40,zf-8.6,1.6,-xs+17,-xs+21,10)),'zinc']]);
  S('door-sensor-screw','בורג חיישן הדלת','Door sensor screw','M2.5*10',[[[-xs+22.6,py+29,zf-17],[1,0,0]],[[-xs+22.6,py+39,zf-17],[1,0,0]]],{parent:'door-sensor',m:'zinc'});
  S('door-sensor-adj','בורג כיוון של חיישן הדלת','Door sensor adjusting screw','M3*12',[[[-xs-4,py+41,zf-9],[0,0,1]]],{parent:'tensioner-l',m:'zinc'});
  // rear bed stop
  const zs=zin0+10; P('bed-stop','מעצור מיטה אחורי','Bed stop, rear',{d:[0,-1,0],k:58},[ext('y',CrossSection.hull([circ(-18,zin0-2,7,16),circ(18,zin0-2,7,16),circ(0,zs+7,7,16)]),py-22,py-.05).subtract(U(cyl('y',0,G.zS,5.4,0,py-6,20),ext('y',stad([-12,zin0+4],[12,zin0+4],5),py-8,py+1))),'pblack']);
  S('bed-stop-screw','בורג מעצור המיטה','Bed stop screw','M3*8',[[[-18,py+t,zin0-2],[0,1,0]],[[18,py+t,zin0-2],[0,1,0]],[[0,py+t,zs+8],[0,1,0]]],{parent:'xy-plate',head:'pan'});
  P('bed-stop-nut','אום M3nS במעצור','M3nS nut, bed stop',{d:[0,-1,0],k:57},sqNut(),[T(-18,py-6.4,zin0-2),T(18,py-6.4,zin0-2),mat(T(0,py-14,zin0-5),RX(PI/2))]);
  S('bed-stop-back-screw','בורג המעצור לפנל האחורי','Bed stop to back panel','M3*8',[[[0,py-14,G.pz-1.3],[0,0,-1]]].filter(()=>py-14<G.pocketY),{parent:'bed-stop',head:'pan'});
  // ---- motors and belts
  const My=py+38.05; 
  for(const a of [-1,1]) motor('xy-motor-'+(a<0?'l':'r'),a<0?'מנוע X (0.9°)':'מנוע Y (0.9°)',a<0?'X-axis motor':'Y-axis motor',{asm:'xy',step:9,src:s,d:[0,1,0],k:62},mat(T(a*xM,My,zM),RX(PI)),{len:40,shaft:My-py-3,pd:[0,-1,0],pulley:[My-(a>0?yL:yU)-7.2,My-(a>0?yL:yU)+1.2,4.9],basisMain:'doc'});
  S('xy-motor-screw','בורג מנוע XY','XY motor screw','M3*35',[-1,1].flatMap(a=>[[1,1],[-1,1],[1,-1],[-1,-1]].map(([p,q])=>[[a*xM+p*15.5,py,zM+q*15.5],[0,-1,0]])),{parent:'motor-mount-l',m:'zinc'});
  S('pulley-grub','בורג נעילה של גלגל השיניים','Pulley grub screw','M3*3',[-1,1].flatMap(a=>{ const y=(a>0?yL-2.2:yU+8.4); return [[[a*xM+5.4,y,zM],[1,0,0]],[[a*xM,y,zM+5.4],[0,0,1]]]; }),{parent:'xy-motor-l-pulley',head:'grub',specBasis:'est'});
  const eb=(a)=>[{p:[a*13,zx]},{c:[a*g.cA[0],g.cA[1]],r:g.r,s:-a},{c:[a*xM,zM],r:5.1,s:-a},{c:[a*xT,zT],r:g.r,s:a},{c:[-a*xs,zS],r:g.r,s:-a},{c:[-a*xs,zt],r:g.r,s:-a},{c:[-a*g.cB[0],g.cB[1]],r:g.r,s:a},{p:[-a*13,zx]}];
  const bn=o.belt||'GT2'; P('belt-y','רצועת Y (תחתונה) '+bn,'Y belt, lower, '+bn,{d:[0,-1,0],k:70},[ext('y',strap(run(eb(1))),yL,yL+6),'rubber']);
  P('belt-x','רצועת X (עליונה) '+bn,'X belt, upper, '+bn,{d:[0,1,0],k:71},[ext('y',strap(run(eb(-1))),yU,yU+6),'rubber']);
  // light strut across the front, bowden guide
  if(!o.noStrut){ P('xy-strut','קורת התאורה','CoreXY strut',{d:[0,-1,.5],k:64},[box(-X+42,X-42,py-20,py-18.6,zf-22,zf-8).add(box(-X+42,X-42,py-20,py-.05,zf-9.4,zf-8)).add(box(-X+42,X-42,py-1.5,py-.05,zf-22,zf-8)),'powder']);
    P('white-led','פס לד לבן','White LED strip',{d:[0,-1,0],k:66},[[box(-X+50,X-60,py-20.9,py-20.02,zf-20,zf-11),'label'],[U([...Array(16)].map((_,i)=>box(-X+64+i*19.5,-X+68+i*19.5,py-22,py-20.92,zf-17.5,zf-13.5))),'cream']]);
    S('strut-screw','בורג קורת התאורה','CoreXY strut screw','M3*4',[[[-X+54,py+t,zf-15],[0,1,0]],[[X-54,py+t,zf-15],[0,1,0]]].map(([p])=>[[p[0],py-1.5,zf-15],[0,-1,0]]),{parent:'xy-strut',head:'pan'}); }
  if(!o.noBowden){ P('bowden-guide','מוביל צינור הפילמנט','Bowden guide',{d:[1,.6,0],k:68},[rbox(xM+4,xM+26,My+.6-14,My+16,zM+21.2,zM+31,2,.5,'z').subtract(U(cyl('y',xM+19,zM+26,2.2,0,900,14),box(xM+2,xM+12,My+2,My+30,zM+20,zM+40))),'pblack']);
    S('bowden-guide-screw','בורג מוביל הצינור','Bowden guide screw','M3*10',[[[xM+9,My-7,zM+31],[0,0,1]]],{parent:'bowden-guide',m:'zinc'}); }
  return {...g,yB,zc:bz[1]+13,RL};
}
const vec=(x,y,z)=>new THREE.Vector3(x,y,z);
// milled plate on the X carriage: belt pockets, carries the print head
export function holder(G,o,g,yB,z0){ const s=[(o.src||{}).xy||'xy'], {yL,yU}=g, zx=G.zx;
  ctx({asm:'xy',step:8,src:s});
  const pl=cs([[-15,yB-22],[15,yB-22],[18,yB-8],[18,yB+8],[27,yL-2],[27,yU+8],[20,yU+11],[-20,yU+11],[-27,yU+8],[-27,yL-2],[-18,yB+8],[-18,yB-8]]);
  let h=ext('z',pl,z0+.02,z0+6).add(box(-27,27,yL-2.2,yU+8,zx-7,z0+.1));
  const teeth=(y)=>U(box(-28,28,y-.4,y+6.4,zx-.75,zx+.75),box(-4,4,y-.4,y+6.4,zx-9,zx+2),...[-1,1].flatMap(a=>[...Array(7)].map((_,i)=>cyl('y',a*(7+i*2.6),zx-.8,.7,y-.4,y+6.4,8))));
  h=h.subtract(U(teeth(yL),teeth(yU),cyl('z',0,yB,o.plate?13:5,0-99,99,o.plate?28:20),cyl('z',-11,yU+3,3,z0-3,z0+9,14),cyl('z',11,yU+3,3,z0-3,z0+9,14)));
  const pn=o.plate||['nextruder-holder','מחזיק ה-Nextruder','Nextruder holder','anod']; P(pn[0],pn[1],pn[2],{d:[0,0,1],k:42},[h,pn[3]]);
  S(pn[0]+'-screw','בורג המחזיק לעגלת המסילה',pn[2]+' screw','M3*10',[[-10,-10],[10,-10],[-10,10],[10,10]].map(([x,y])=>[[x,yB+y,z0+6],[0,0,1]]),{parent:pn[0],m:'zinc'});
}
