// CoreXY gantry: Y rods and blocks, X carbon rods, two crossed belts, motors at the rear corners
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,bearing,linBearing,idler } from '../../engine/std.mjs';
export const ZG=14, YR=369.75, RT=391, RB=348; const A0=377.4, B0=354.6; // belt bottoms, 7 mm wide
export function xy(o={}){
  asm('xy','מערכת CoreXY'); ctx({asm:'xy',step:7,src:['xy','gloss']});
  const mir=(L)=>L.map(([x,...r])=>[-x,...r]);
  P('y-rod','מוט לינארי Y','Y-axis linear rod',{d:[0,1,0],k:10},[cyl('z',0,YR,5,-172,172,24,.6),'steel'],[T(-164,0,0),T(164,0,0)]);
  const hold=(zs)=>rbox(-9,9,YR-12,YR+12,Math.min(zs*158,zs*176),Math.max(zs*158,zs*176),2,.5,'z').subtract(cyl('z',0,YR,5.05,zs>0?100:-173,zs>0?173:-100,20)).add(rbox(-9,9,YR+11.9,395.8,Math.min(zs*160,zs*176),Math.max(zs*160,zs*176),1.5,.3,'z'));
  P('y-rod-holder-front','תושבת קדמית למוט Y','Y rod holder (front)',{d:[0,0,1],k:14,basis:'photo'},[hold(1),'black'],[T(-164,0,0),T(164,0,0)]);
  P('y-rod-holder-rear','תושבת אחורית למוט Y','Y rod holder (rear)',{d:[0,0,-1],k:14,basis:'photo'},[hold(-1),'black'],[T(-164,0,0),T(164,0,0)]);
  S('y-rod-holder-screw','בורג תושבת מוט Y','Y rod holder screw','M3*10',[-1,1].flatMap(a=>[-1,1].map(b=>[[a*164,397.5,b*168],[0,1,0]])),{parent:'y-rod-holder-front',basis:'photo',specBasis:'est'});
  // Y blocks
  const block=(s)=>{ const X=(a,b)=>[Math.min(s*a,s*b),Math.max(s*a,s*b)]; let g=rbox(...X(134,176),338,403,ZG-34,ZG+34,5,1.2,'x').subtract(U(
      cyl('z',s*164,YR,9.6,ZG-40,ZG+40,28),rbox(...X(133,157),353.2,386.2,ZG-22,ZG+36,2,0,'x'),rbox(...X(133,157),353.2,386.2,ZG-36,ZG-10,2,0,'x'),
      ...[RT,RB].map(y=>cyl('x',y,ZG,5.05,...(s>0?[120,158]:[-158,-120]),24)),box(...X(157,177),340,352,ZG-24,ZG+24),box(...X(157,177),392,404,ZG-24,ZG+24)));
    return g; };
  P('y-block-left','עגלת Y שמאלית','Y-axis carriage (left)',{d:[-1,0,0],k:16},[block(-1),'black']);
  P('y-block-right','עגלת Y ימנית','Y-axis carriage (right)',{d:[1,0,0],k:16},[block(1),'black']);
  P('y-lm','מסב לינארי Y','Y-axis linear bearing',{d:[0,0,1],k:18},linBearing(9.5,5,29),[-1,1].flatMap(a=>[-17,17].map(z=>mat(T(a*164,YR,ZG+z),RX(Math.PI/2)))));
  P('y-lm-ring','טבעת מהדקת','Bearing retaining ring',{d:[0,0,1],k:20,basis:'photo'},[[tube('z',0,0,10.6,5.6,0,1.4,28),'zinc']],[-1,1].flatMap(a=>[T(a*164,YR,ZG+34.05),T(a*164,YR,ZG-35.45)]));
  P('x-rod','מוט פחמן X','X-axis carbon rod',{d:[0,0,1],k:12},[tube('x',0,0,5,3.4,-157,157,24),'black'],[T(0,RT,ZG),T(0,RB,ZG)]);
  P('x-rod-plug','פקק מוט פחמן','Carbon rod end plug',{d:[-1,0,0],k:13,basis:'est'},[[cyl('x',0,0,3.36,-157,-145,16,.3),'alu']],[T(0,RT,ZG),T(0,RB,ZG),mat(T(0,RT,ZG),RY(Math.PI)),mat(T(0,RB,ZG),RY(Math.PI))]);
  S('x-rod-screw','בורג מהדק מוט X','X rod clamp screw','M3*12',[-1,1].flatMap(a=>[-1,1].map(b=>[[a*146,403,ZG+b*12],[0,1,0]])),{parent:'y-block-left',basis:'photo',specBasis:'est',qtyBasis:'est'});
  // belts
  const zh=ZG+8; const pA=[[-150,zh],[150,zh],[150,-158.6],[-178,-158.6],[-178,172],[-150,172]];
  const band=(pts)=>{ let c=cs(pts).offset(-6,'Round',2,24).offset(12,'Round',2,24).offset(-6,'Round',2,24); return c.offset(.75).subtract(c.offset(-.75)); };
  ctx({asm:'xy',step:8,src:['xy'],store:o.store?.xybelt});
  P('belt-a','רצועת XY עליונה','XY timing belt (upper)',{d:[0,1,0],k:22},[ext('y',band(pA),A0,A0+7),'rubber']);
  P('belt-b','רצועת XY תחתונה','XY timing belt (lower)',{d:[0,-1,0],k:22},[ext('y',band(mir(pA)),B0,B0+7),'rubber']);
  // idlers (centre x,z, belt level); the A belt has them mirrored for B
  ctx({asm:'xy',step:7,src:['gloss','idl']});
  const idA=[[142.4,ZG+.6],[142.4,-151],[-170.4,-151],[-170.4,164.4],[-157.6,164.4]], sm=[[-142.4,zh+7.6]];
  const lv=[[A0-1,1],[B0-1,-1]];
  P('idler','גלגלת מסב','Idler pulley',{d:[0,1,0],k:24,src:['idl']},idler(6.8,1.55,9),lv.flatMap(([y,s])=>idA.map(([x,z])=>T(s*x,y,z))));
  P('idler-toothed','גלגלת משוננת X','X-axis toothed idler',{d:[0,1,0],k:24},idler(6.8,1.55,9,20),lv.flatMap(([y,s])=>sm.map(([x,z])=>T(s*x,y,z))));
  const shafts=[[-142.4,zh+7.6],[142.4,zh+7.6],[142.4,ZG+.6],[-142.4,ZG+.6],[-170.4,-151],[170.4,-151],[-170.4,164.4],[-157.6,164.4],[170.4,164.4],[157.6,164.4]];
  P('idler-shaft','ציר גלגלת','Idler shaft',{d:[0,1,0],k:26,src:['idl']},[cyl('y',0,0,1.5,350.6,389,14,.3),'steel'],shafts.map(([x,z])=>T(x,0,z)));
  P('idler-washer','דסקית גלגלת','Idler washer',{d:[0,1,0],k:25,src:['idl']},[tube('y',0,0,4,1.55,0,.5,16),'zinc'],lv.flatMap(([y,s])=>[...idA,...sm].flatMap(([x,z])=>[T(s*x,y+9.05,z)])));
  // front idler brackets on the pillars' legs
  const fb=(s)=>rbox(Math.min(s*150,s*178),Math.max(s*150,s*178),349,391,155,174,3,.6).subtract(U(rbox(Math.min(s*148,s*180),Math.max(s*148,s*180),352.6,388,150,176,1,0,'x'),cyl('y',s*170.4,164.4,1.55,340,395,12),cyl('y',s*157.6,164.4,1.55,340,395,12))).add(rbox(Math.min(s*174,s*178),Math.max(s*174,s*178),349,391,155,174,1,.2));
  P('front-idler-bracket-left','תושבת גלגלות קדמית שמאלית','Front idler bracket (left)',{d:[-1,0,.6],k:28,basis:'photo'},[fb(-1),'black']);
  P('front-idler-bracket-right','תושבת גלגלות קדמית ימנית','Front idler bracket (right)',{d:[1,0,.6],k:28,basis:'photo'},[fb(1),'black']);
  S('front-idler-screw','בורג תושבת קדמית','Front idler bracket screw','M3*8',[-1,1].flatMap(a=>[[[a*178,360,170],[a,0,0]],[[a*178,378,170],[a,0,0]]]),{parent:'front-idler-bracket-left',basis:'photo',specBasis:'est'});
  // rear tensioners
  ctx({asm:'xy',step:8,src:['idl','xy']});
  const tb=(s)=>rbox(Math.min(s*160,s*182),Math.max(s*160,s*182),347,392,-162,-141,3,.6).subtract(U(box(Math.min(s*155,s*179),Math.max(s*155,s*179),352.6,388.4,-164,-139),cyl('y',s*170.4,-151,1.55,340,395,12))).add(rbox(Math.min(s*179.2,s*182),Math.max(s*179.2,s*182),347,392,-162,-141,1,.2));
  P('tensioner-left','מותחן XY שמאלי','XY tensioner (left)',{d:[-1,0,-.3],k:30},[tb(-1),'black']);
  P('tensioner-right','מותחן XY ימני','XY tensioner (right)',{d:[1,0,-.3],k:30},[tb(1),'black']);
  P('tensioner-bracket','תפס המותחן','Tensioner limit bracket',{d:[0,0,-1],k:34},[[rbox(-13,13,-18,18,-4,0,2,.4,'z').subtract(U(rbox(-6,6,-8,8,-6,2,2,0,'z'),cyl('z',-8.5,13,1.8,-5,1,12),cyl('z',8.5,-13,1.8,-5,1,12))),'black']],[T(-160,369,-182.1),T(160,369,-182.1)]);
  S('tensioner-bracket-screw','בורג תפס המותחן','Tensioner bracket screw','M3*8',[-1,1].flatMap(s=>[[[s*160-8.5,382,-186.1],[0,0,-1]],[[s*160+8.5,356,-186.1],[0,0,-1]]]),{parent:'tensioner-bracket',specBasis:'est',head:'pan'});
  P('tensioner-spring','קפיץ המותחן','Tensioner spring',{d:[0,0,-1],k:36},[[spring('z',0,0,4,.6,-186,-164,6,5),'steel']],[T(-160,369,0),T(160,369,0)]);
  P('tensioner-holder','מחזיק הקפיץ','Tensioner spring holder',{d:[0,0,-1],k:38},[[rbox(-9,9,-7,7,-189.6,-186.4,2,.4,'z').add(cyl('z',0,0,2.8,-186.5,-182,14)),'dark']],[T(-160,369,0),T(160,369,0)]);
  S('tensioner-holder-screw','בורג מחזיק הקפיץ','Spring holder screw','M3*6',[-1,1].flatMap(s=>[[[s*160-6.4,369,-189.6],[0,0,-1]],[[s*160+6.4,369,-189.6],[0,0,-1]]]),{parent:'tensioner-holder',specBasis:'est'});
  // motors
  ctx({asm:'xy',step:8,src:['xym']});
  const mx=[-128,128];
  P('motor-bracket','תושבת מנוע XY','XY motor bracket',{d:[0,0,-1],k:6,basis:'photo'},[[U(box(-24,24,346.2,349,-172.4,-128),box(-24,24,349,396,-172.4,-170.6).subtract(rbox(-17,17,354,386,-175,-168,3,0,'z')),box(-24,-22.4,349,372,-170,-140),box(22.4,24,349,372,-170,-140)).subtract(U(cyl('y',0,-150,11.4,340,352,28),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('y',a*15.5,-150+b*15.5,1.7,340,352,12)))),'black']],mx.map(x=>T(x,0,0)));
  mx.forEach((x,i)=>{ const k='ab'[i],lvl=i?B0:A0; motor('xy-motor-'+k,['מנוע XY שמאלי (A)','מנוע XY ימני (B)'][i],['XY motor A','XY motor B'][i],{asm:'xy',step:8,src:['xym'],d:[0,-1,0],k:14},T(x,346,-150),{len:40,shaft:36,pulley:[lvl-346-1.2,lvl-346+8.4,8],store:o.store?.xym}); });
  S('xy-motor-screw','בורג מנוע XY','XY motor screw','M3*8',mx.flatMap(x=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[x+a*15.5,349,-150+b*15.5],[0,1,0]])),{parent:'motor-bracket',d:[0,1,0],specBasis:'est',head:'pan'});
  P('motor-ferrite','טבעת פריט לכבל המנוע','Motor cable ferrite ring',{d:[0,-1,0],k:18,basis:'doc'},[tube('y',0,0,7,3,284,300,20),'black'],[T(-100,0,-160),T(100,0,-160)]);
}
