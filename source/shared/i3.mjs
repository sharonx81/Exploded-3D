// Prusa i3 family: helpers, and the parts that the MK3 and MK4 generations really share (same frame drawing, extrusions, plates).
// Frame drawing coordinates: x right, y up from the frame's lower edge. fy() puts them in the world; ZF is the frame's front face.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,belt,grid,sph,CrossSection,Manifold,T,RX,RY,RZ,place,mat,THREE,screwGeom } from '../engine/lib.mjs';
import { P,S,asm,ctx } from '../engine/reg.mjs'; const S0=S;
import { motor,bearing,linBearing,leadScrew,loc } from '../engine/std.mjs';
export const PI=Math.PI, Y0=9, fy=(y)=>y+Y0, ZF=-40, FT=6, ZB=ZF-FT, FRONT=ZF+205, REAR=ZB-120, PT=6;
export const I=new THREE.Matrix4(), sg=[-1,1], mir=(f)=>sg.map(f);
export const mirX=(g)=>g.mirror([1,0,0]);

// ---- nuts. Local: axis Y, centred at the origin
const hexN=(af,h,b)=>ext('y',CrossSection.circle(af/2/Math.cos(PI/6),6),-h/2,h/2).subtract(cyl('y',0,0,b,-9,9,10));
export const NUT={ M3n:()=>hexN(5.5,2.4,1.5), M3nN:()=>U(hexN(5.5,2.7,1.5),tube('y',0,0,2.5,1.5,1.2,2.4,12)), M3nS:()=>box(-2.75,2.75,-.9,.9,-2.75,2.75).subtract(cyl('y',0,0,1.5,-3,3,10)), M3nE:()=>U(box(-3,3,-1.4,.6,-5,5),box(-4.6,4.6,-1.4,-.2,-5,5)).subtract(cyl('y',0,0,1.5,-3,3,10)), M5n:()=>hexN(8,4,2.5), M4n:()=>hexN(7,3.2,2), M4nN:()=>hexN(7,4.4,2) };
const NHE={M3n:'אום M3',M3nN:'אום נעילה M3',M3nS:'אום מרובע M3',M3nE:'אום לפרופיל M3',M5n:'אום M5',M4n:'אום M4',M4nN:'אום נעילה M4'}, NEN={M3n:'M3n nut',M3nN:'M3nN nyloc nut',M3nS:'M3nS square nut',M3nE:'M3nEs profile nut',M5n:'M5n nut',M4n:'M4n nut',M4nN:'M4nN nyloc nut'};
// list: [[pos],[axis],spin?]  a = where they sit (Hebrew)
export const nuts=(id,spec,he,en,list,o={})=>P(id,`${NHE[spec]}: ${he}`,`${NEN[spec]}, ${en}`,{spec,basis:'doc',...o},[[NUT[spec](),'zinc']],list.map(([p,a,s=0])=>place(p,a,s)));
// washers, pins
export const pin=(id,he,en,r,l,o,at)=>P(id,he,en,o,[[cyl('y',0,0,r,-l/2,l/2,14,.2),'steel']],at);
// rod along Z / X / Y through a point
export const rodAt=(id,he,en,r,l,o,at,m='steel')=>P(id,he,en,o,[[cyl('y',0,0,r,-l/2,l/2,28,.5),m]],at);
export const AX_X=RZ(PI/2), AX_Z=RX(PI/2);
export const lm8=()=>linBearing(7.5,4,24), lm10l=()=>linBearing(9.5,5,55), lm10=()=>linBearing(9.5,5,29);
// zip tie round a bundle: axis Y at the origin
export const zipGeom=(r=4)=>U(tube('y',0,0,r+1,r,-1.2,1.2,18),box(r-.2,r+3.6,-2,2,-2.2,2.2));
export const zips=(id,he,en,r,o,at)=>P(id,he,en,o,[[zipGeom(r),'black']],at);
// spring along Y
export const spr=(R,w,l,n)=>[[spring('y',0,0,R,w,-l/2,l/2,n),'steel']];
// 3030 profile, axis Z from 0 to l, with four holes tapped for M5
export const ext3030=(l)=>{ const a=15; const q=[]; const one=[[a,4.1],[a,a-1],[a-1,a],[4.1,a],[4.1,a-2.2],[8.2,a-2.2],[8.2,11.4],[5.2,7.4]]; // upper right quarter
  const quarter=(k)=>one.map(([x,y])=>{ for(let i=0;i<k;i++) [x,y]=[-y,x]; return [x,y]; }); // rotate by quarter turns
  let s=CrossSection.union([rect(-5.4,5.4,-5.4,5.4), ...[0,1,2,3].flatMap(k=>{ const R=(p)=>{ let [x,y]=p; for(let i=0;i<k;i++) [x,y]=[-y,x]; return [x,y]; }; return [cs([[8.6,8.6],[a,8.6],[a,a-1],[a-1,a],[8.6,a]].map(R)), cs([[a-2.1,4.1],[a,4.1],[a,9],[a-2.1,9]].map(R)), cs([[4.1,a-2.1],[9,a-2.1],[9,a],[4.1,a]].map(R)), cs([[3.2,5.2],[5.2,3.2],[10.6,8.6],[8.6,10.6]].map(R))]; })]);
  s=s.subtract(CrossSection.union([circ(0,0,3.4,16)])); return ext('z',s,0,l).subtract(U([[1,1],[1,-1],[-1,1],[-1,-1]].map(([x,y])=>cyl('z',11.6*x,11.6*y,2.1,-1,l+1,10)))); };
// plain letters that shared/letters.mjs lacks are drawn here
export const strokes=(L,h,w)=>CrossSection.union(L.flatMap(pl=>pl.slice(1).map((b,i)=>CrossSection.hull([circ(pl[i][0]*h*.62,pl[i][1]*h,w/2,6),circ(b[0]*h*.62,b[1]*h,w/2,6)]))));
export const letK=(h,w)=>strokes([[[0,0],[0,1]],[[1,1],[0,.42]],[[.3,.6],[1,0]]],h,w);

// ---- MK3 / MK4 frame. Documented by the frame drawing.
const M5at=(cx,cy)=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[cx+a*11.6,cy+b*11.6]);
export const frame34=({src=['dxf','frame'],mk4=true}={})=>{
  ctx({asm:'frame',step:1,src,basis:'doc'});
  const out=cs([[-185,5],[-180,0],[180,0],[185,5],[185,365],[180,370],[-180,370],[-185,365]].map(([x,y])=>[x,fy(y)]));
  const half=[[135,325],[135,51.8],[130.5,46.5],[112.5,46.5],[102.5,37],[97,37],[92,31.7],[78,31.7],[73,37],[25,37],[5,16.4]]; const win=[[130,330],...half,...half.map(([x,y])=>[-x,y]).reverse(),[-130,330]];
  const holes=[...sg.flatMap(s=>[[165*s,19.8],[155*s,39.8],[175*s,39.8],[155*s,359.8],[175*s,359.8]]),[-180.1,67.8],[-142.1,67.8],[-180.1,161.8],[-142.1,161.8],[148.4,88],[148.4,205]];
  P('frame','שלדת אלומיניום','Aluminium frame',{d:[0,0,0],k:0,geo:'doc'},[[ext('z',out.subtract(cs(win.map(([x,y])=>[x,fy(y)]))).subtract(CrossSection.union(holes.map(([x,y])=>circ(x,fy(y),1.65,10)))),ZB,ZF),'pblack']]);
  const ey=fy(16.5);
  P('ext-long','פרופיל קדמי 205 מ"מ','Front 3030 extrusion, 205 mm',{d:[0,0,1],k:2,geo:'doc'},[[ext3030(205),'blackox']],sg.map(s=>T(85*s,ey,ZF)));
  P('ext-short','פרופיל אחורי 120 מ"מ','Rear 3030 extrusion, 120 mm',{d:[0,0,-1],k:2,geo:'doc'},[[ext3030(120),'blackox']],sg.map(s=>T(122*s,ey,REAR)));
  S('frame-screw-f','בורג פרופיל קדמי','Front extrusion to frame screw','M5*16',sg.flatMap(s=>M5at(85*s,ey)).map(([x,y])=>[[x,y,ZB],[0,0,-1]]),{parent:'frame',head:'pan',m:'zinc'});
  S('frame-screw-r','בורג פרופיל אחורי','Rear extrusion to frame screw','M5*16',sg.flatMap(s=>M5at(122*s,ey)).map(([x,y])=>[[x,y,ZF],[0,0,1]]),{parent:'frame',head:'pan',m:'zinc'});
  // front plate (its lettering is left out), rear plate
  const sym=(h)=>cs([...h,...h.map(([x,y])=>[-x,y]).reverse()].map(([x,y])=>[x,fy(y)]));
  const fp=sym([[57,6.5],[64,-5],[95,-5],[102.5,3],[102.5,35],[92.5,45]]).subtract(CrossSection.union([...sg.flatMap(s=>[...M5at(85*s,ey).map(([x,y])=>circ(x,y,2.7,12)),circ(79.5*s,fy(35.3),1.65,10),circ(90.5*s,fy(35.3),1.65,10),circ(60*s,fy(16.2),1.65,10),circ(60*s,fy(27.2),1.65,10)]),circ(0,fy(15.2),1.65,10),circ(0,fy(41.1),1.65,10)]));
  P('plate-front','לוחית קדמית','Front plate',{d:[0,0,1],k:4,step:2,geo:'doc'},[[ext('z',fp,FRONT,FRONT+PT),'pblack']]);
  const rp=sym([[58,0],[66,-5],[132,-5],[139,2],[139,28],[134,33],[100,33],[93,45]]).subtract(CrossSection.union([...sg.flatMap(s=>[...M5at(122*s,ey).map(([x,y])=>circ(x,y,2.7,12)),circ(79.8*s,fy(34.7),1.65,10),circ(90.4*s,fy(34.7),1.65,10)]),circ(0,fy(4.6),1.65,10),circ(0,fy(26.9),1.65,10)]));
  P('plate-rear','לוחית אחורית','Rear plate',{d:[0,0,-1],k:4,step:2,geo:'doc'},[[ext('z',rp,REAR-PT,REAR),'pblack']]);
  S('plate-front-screw','בורג לוחית קדמית','Front plate screw','M5*16',sg.flatMap(s=>M5at(85*s,ey)).map(([x,y])=>[[x,y,FRONT+PT],[0,0,1]]),{parent:'plate-front',head:'pan',m:'zinc',step:2});
  S('plate-rear-screw','בורג לוחית אחורית','Rear plate screw','M5*16',sg.flatMap(s=>M5at(122*s,ey)).map(([x,y])=>[[x,y,REAR-PT],[0,0,-1]]),{parent:'plate-rear',head:'pan',m:'zinc',step:2});
  P('foot','רגלית גומי','Anti-vibration foot',{d:[0,-1,0],k:6,step:3,parent:null},[[U(cham('y',rect(-13,13,-10,10,3),0,fy(1.5),1.2,0),box(-3.9,3.9,fy(1.4),fy(3.4),-9,9),box(-7.6,7.6,fy(3.4),fy(5),-9,9)),'rubber']],[...sg.map(s=>T(85*s,0,FRONT-28)),...sg.map(s=>T(122*s,0,REAR+24))]);
};

// 623h bearing pair in a grooved housing. Axis Y at the origin
export const h623=(id,he,en,o,M)=>{ P(id,'גלגלת עם מסב 623h, '+he,'623h bearing with housing, '+en,{spec:'623h',...o},[[tube('y',0,0,7.6,5.05,-4.4,4.4,30).subtract(tube('y',0,0,9,6.3,-3.4,3.4,30)),'alu']],[M]);
  P(id+'-ball','מסב 623, '+he,'623 bearing, '+en,{...o,k:(o.k||50)-.4,parent:id,spec:'623'},bearing(5,1.52,4),[mat(M,T(0,.05,0)),mat(M,T(0,-4.05,0))]); };

// ---- Y axis of the MK3 / MK4 frame. Rod axis RY, bed centre zc.
export const RY_=fy(42.3), YC0=RY_+7.5; // rod height; top of the bearings
const cp=(L)=>cs(L.map(([x,y])=>[(x-440)/2.37,(y-484)/2.37]));
export const yCarrSec=()=>{ const o=[[161,234],[170,220],[183,220],[278,318],[329,318],[427,220],[447,220],[544,318],[583,318],[678,220],[692,220],[699,228],[699,241],[610,331],[610,385],[699,476],[699,491],[610,582],[610,636],[699,727],[699,739],[692,747],[678,747],[583,649],[544,649],[447,747],[427,747],[329,649],[278,649],[183,747],[170,747],[161,739],[161,727],[225,662],[225,630],[203,608],[203,534],[161,491],[161,476],[203,433],[203,359],[225,337],[225,304],[161,241]];
  const w=[[[427,260],[446,260],[522,335],[522,378],[482,417],[388,417],[348,378],[348,338]],[[306,417],[346,417],[393,464],[393,503],[346,550],[306,550],[250,494],[250,474]],[[541,399],[583,399],[606,424],[606,544],[583,568],[541,568],[477,504],[477,464]],[[388,550],[482,550],[522,589],[522,631],[446,708],[427,708],[348,630],[348,590]]];
  let s=cp(o).subtract(CrossSection.union(w.map(cp)));
  return s; };
export const CARR_HOLES=[...[176,437,685].flatMap(x=>[235,733].map(y=>[(x-440)/2.37,(y-484)/2.37])),[(176-440)/2.37,0],[(685-440)/2.37,0],[(437-440)/2.37,0]];
export const BEAR_Y=(zc)=>[[-85,zc-35],[-85,zc+35],[85,zc]];
export const yAxis=({src=['y'],zc=8,m='pblack',t=4,carr='anod',carrBasis='doc',carrGeo,step=4,stepBed=5,motorHe='מנוע ציר Y',mk3=false,sm='blackox'}={})=>{
  const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:sm,...o});
  ctx({asm:'y',step,src,basis:'doc'});
  const hol=(zi,s)=>U(ext('z',cs([[-15,-10.6],[13,-10.6],[13,-6],[6.5,3.6],[2.4,4.9],[-2.4,4.9],[-10.5,3],[-15,3]]),0,10),box(-4,4,-13,-10.5,0,10)).subtract(U(cyl('z',0,0,4.02,-1,11,24),box(-16,-3,-.6,.6,-1,11)));
  const zF=FRONT-10,zR=REAR; const HM=[...sg.map(s=>mat(T(85*s,RY_,FRONT),RY(PI))),...sg.map(s=>T(85*s,RY_,REAR))];
  P('y-rod-holder','תופסן מוט Y','Y rod holder',{d:[0,0,1],local:true,k:14,geo:'doc'},[[hol(),m]],HM);
  S('y-holder-screw','בורג תופסן מוט Y','Y rod holder screw','M3*10',[...sg.flatMap(s=>[-5.5,5.5].map(x=>[[85*s+x,fy(35.3),FRONT+PT],[0,0,1]])),...sg.flatMap(s=>[-5.3,5.3].map(x=>[[85*s+x,fy(35),REAR-PT],[0,0,-1]]))],{parent:'y-rod-holder'});
  S('y-holder-clamp','בורג הידוק מוט Y','Y rod clamp screw','M3*10',HM.flatMap(M=>loc(M,[[[-11,3,5],[0,1,0]]])),{parent:'y-rod-holder'});
  nuts('y-holder-nut','M3nS','תופסן מוט Y','Y rod holder',HM.flatMap(M=>loc(M,[[[-5.5,-7,3],[0,0,1]],[[5.5,-7,3],[0,0,1]],[[-11,-5.4,5],[0,1,0]]])),{parent:'y-rod-holder',d:[0,-1,0],k:15});
  rodAt('y-rod','מוט ציר Y','Y smooth rod, 8 x 330 mm',4,330,{d:[0,-1,0],k:10,spec:'8x330 mm',geo:'doc'},sg.map(s=>mat(T(85*s,RY_,(FRONT+REAR)/2),AX_Z)));
  P('y-bearing','מסב לינארי LM8UU','LM8UU linear bearing',{d:[0,-1,0],k:8,geo:'doc',spec:'LM8UU'},lm8(),BEAR_Y(zc).map(([x,z])=>mat(T(x,RY_,z),AX_Z)));
  // carriage plate
  const cy=YC0+1; const pat=(x,z)=>[[x-10,z],[x+10,z]];
  const bh=BEAR_Y(zc).flatMap(([x,z])=>[[x-10,z],[x+10,z]]);
  P('y-carriage','עגלת ציר Y','Y carriage plate',{d:[0,0,0],k:0,basis:carrBasis,geo:carrGeo},[[ext('y',yCarrSec().translate([0,zc]),cy,cy+t).subtract(U([...CARR_HOLES.map(([x,z])=>cyl('y',x,z+zc,1.65,0,99,10)),...[-19.5,0,19.5].map(z=>cyl('y',0,z+zc,1.65,0,99,10)),...BEAR_Y(zc).map(([x,z])=>box(x-3.2,x+3.2,0,99,z-9,z+9))])),carr]]);
  P('y-bearing-pad','רפידת מסב','Bearing pad',{d:[0,-1,0],k:4},[[box(-6,6,YC0,YC0+1,-10,10).subtract(box(-3.2,3.2,0,99,-9,9)),'rubber']],BEAR_Y(zc).map(([x,z])=>T(x,0,z)));
  // clips under the bearings, held from above
  P('y-clip','תופסן מסב Y','Y bearing clip',{d:[0,-1,0],k:12},[[ext('z',CrossSection.union([circ(0,0,9.6,28).subtract(circ(0,0,7.55,28)).intersect(rect(-12,12,-12,3.5)),rect(-14,-7.7,2.4,8.4),rect(7.7,14,2.4,8.4)]),-7,7).subtract(U(cyl('y',-10,0,1.3,0,12,10),cyl('y',10,0,1.3,0,12,10))),'steel']],BEAR_Y(zc).map(([x,z])=>T(x,RY_,z)));
  if(!mk3) S('y-clip-screw','בורג תופסן מסב Y','Bearing clip screw','M3*8',bh.map(([x,z])=>[[x,cy+t,z],[0,1,0]]),{parent:'y-carriage',head:'pan'});
  else { S('y-clip-screw','בורג תופסן מסב Y','Bearing clip screw','M3*12',bh.map(([x,z])=>[[x,RY_+2.4,z],[0,-1,0]]),{parent:'y-clip'}); nuts('y-clip-nut','M3nN','תופסן מסב Y','Bearing clip',bh.map(([x,z])=>[[x,cy+t+1.36,z],[0,1,0]]),{parent:'y-carriage',d:[0,1,0],k:2}); }
  // belt idler in the front plate
  const iz=FRONT, by=fy(28); 
  const idl=ext('x',cs([[0,-13],[0,14],[-12,16],[-19,16],[-25,10],[-25,-13]].map(([z,y])=>[iz+z,by+y])),-11.5,11.5).subtract(U(box(-5.2,5.2,by-9,99,iz-30,iz-5),cyl('x',by+3,iz-16,1.5,-20,20,12),cyl('z',0,fy(15.2),1.6,0,400,10),cyl('z',0,fy(41.1),1.6,0,400,10)));
  P('y-idler-holder','מחזיק גלגלת Y','Y belt idler holder',{d:[0,0,1],k:30,step:step},[[idl,m]]);
  S('y-idler-holder-screw','בורג מחזיק גלגלת Y','Y belt idler holder screw','M3*10',[15.2,41.1].map(y=>[[0,fy(y),iz+PT],[0,0,1]]),{parent:'y-idler-holder'});
  nuts('y-idler-nut',mk3?'M3n':'M3nS','מחזיק גלגלת Y','Y belt idler holder',[15.2,41.1].map(y=>[[0,fy(y),iz-3.4],[0,0,1]]),{parent:'y-idler-holder',d:[0,0,-1],k:31});
  if(!mk3) { P('y-idler','גלגלת רצועה Y','GT2 idler, Y axis',{d:[0,1,0],k:29},[[U(tube('y',0,0,6.2,3.2,-3.6,3.6,28),tube('y',0,0,8.6,3.2,-4.4,-3.6,28),tube('y',0,0,8.6,3.2,3.6,4.4,28)),'alu'],[tube('y',0,0,3.18,1.46,-4.2,4.2,18),'steel']],[mat(T(0,by+3,iz-16),AX_X)]);
  pin('y-idler-pin','ציר גלגלת Y','Idler pin, 2.9 x 20',1.45,20,{d:[1,0,0],k:28,spec:'2.9x20 mm'},[mat(T(0,by+3,iz-16),AX_X)]); }
  else { h623('y-idler','ציר Y','Y axis',{d:[0,1,0],k:29},mat(T(0,by+3,iz-16),AX_X));
    S('y-idler-screw','בורג גלגלת Y','Y idler screw','M3*18',[[[11.5,by+3,iz-16],[1,0,0]]],{parent:'y-idler-holder'}); nuts('y-idler-lock','M3nN','גלגלת Y','Y idler',[[[-9.8,by+3,iz-16],[-1,0,0]]],{parent:'y-idler-holder',d:[-1,0,0],k:28}); }
  // motor holder on the rear plate, shaft across
  const mz=REAR+27, my=fy(24.5);
  const mh=U(box(-15,-11,my-20,my+21,REAR,mz+21),box(-11,8,my-23,my-13,REAR,REAR+14),box(-11,8,my-4,my+8,REAR,REAR+9),H(box(-11,-6,my-20,my+21,REAR,REAR+6),box(-11.2,-11,my-20,my+21,REAR,REAR+12))).subtract(U(cyl('x',my,mz,11.6,-20,0,32),...[[1,1],[1,-1],[-1,-1]].map(([a,b])=>cyl('x',my+a*15.5,mz+b*15.5,1.65,-20,0,10)),box(-16,-10,my+4,my+30,mz+4,mz+30)));
  P('y-motor-holder','מחזיק מנוע Y','Y motor holder',{d:[0,0,-1],k:32},[[mh,m]]);
  S('y-motor-holder-screw','בורג מחזיק מנוע Y','Y motor holder screw','M3*10',[4.6,26.9].map(y=>[[0,fy(y),REAR-PT],[0,0,-1]]),{parent:'y-motor-holder'});
  nuts('y-motor-nut',mk3?'M3n':'M3nS','מחזיק מנוע Y','Y motor holder',[4.6,26.9].map(y=>[[0,fy(y),REAR+3.6],[0,0,1]]),{parent:'y-motor-holder',d:[0,0,1],k:33});
  motor('y-motor',motorHe,'Y axis motor',{d:[-1,0,0],k:34},mat(T(-15,my,mz),RZ(-PI/2)),{len:40,shaft:21});
  S('y-motor-screw','בורג מנוע Y','Y motor screw',mk3?'M3*10':'M3*18',(mk3?[[1,1],[-1,-1]]:[[1,1],[1,-1],[-1,-1]]).map(([a,b])=>[[-11,my+a*15.5,mz+b*15.5],[1,0,0]]),{parent:'y-motor-holder'});
  P('y-pulley','גלגל שיניים GT2-16','GT2-16 pulley, Y axis',{d:[1,0,0],k:36},[[U(gear('x',my,mz,5.1,16,-3.6,3.6,2.55,.7),tube('x',my,mz,6.8,2.55,3.6,4.6,24),tube('x',my,mz,6.8,2.55,-10,-3.6,24)),'alu']]);
  S('y-pulley-grub','בורג עצירה לגלגל','Pulley set screw','M3*4',[[[-6.8,my+6.8,mz],[0,1,0]],[[-6.8,my,mz+6.8],[0,0,1]]],{head:'grub',parent:'y-pulley',basis:'doc',specBasis:'est'});
  // belt: a flat loop, open under the carriage, and its two holders
  const zi=iz-16, yi=by+3, L=[]; const r1=6.25,r2=5.2;
  const loop=CrossSection.hull([circ(zi,yi,r1+1.4,28),circ(mz,my,r2+1.4,28)]).subtract(CrossSection.hull([circ(zi,yi,r1,28),circ(mz,my,r2,28)])).subtract(rect(zc-12,zc+12,my+1,yi+30));
  P('y-belt','רצועת שיניים Y','GT2 belt, Y axis',{d:[0,-1,0],k:20},[[ext('x',loop,-3,3),'rubber']]);
  const top=cy, bt=yi-1;
  const bh1=(s)=>U(box(-13.2,13.2,top-4,top,s*4-(s<0?11:0),s*4+(s<0?0:11)+0),box(-10,10,bt-6,top-3.9,s>0?4:-15,s>0?15:-4)).subtract(U(box(-3.6,3.6,bt-1,bt+9,-40,40),cyl('z',-7.4,bt-2.4,1.6,-40,40,12)));
  P('y-belt-holder','תופסן רצועה Y','Y belt holder',{d:[0,-1,0],k:16},[[bh1(1),m]],[T(0,0,zc)]);
  P('y-belt-tensioner','מותחן רצועה Y','Y belt tensioner',{d:[0,-1,0],k:16.2},[[bh1(-1),m]],[T(0,0,zc)]);
  S('y-belt-screw','בורג תופסן רצועה Y','Belt holder screw','M3*10',(mk3?[[0,8],[0,-8]]:[[-9.5,8],[9.5,8],[-9.5,-8],[9.5,-8]]).map(([x,z])=>[[x,cy+t,zc+z],[0,1,0]]),{parent:'y-carriage'});
  S('y-tension-screw','בורג מתיחת רצועה Y','Belt tension screw',mk3?'M3*30':'M3*40',[[[-7.4,bt-2.4,zc+15],[0,0,1]]],{parent:'y-belt-holder'});
  nuts('y-tension-nut','M3nN','מתיחת רצועה Y','Y belt tension',[[[-7.4,bt-2.4,zc-13.6],[0,0,1]]],{parent:'y-belt-tensioner',d:[0,0,-1],k:17});
  if(mk3){ S('y-belt-lock','בורג נעילת קצה רצועה','Belt end lock screw','M3*10',sg.map(s=>[[6.4,bt-3.4,zc+s*9.5],[0,-1,0]]),{parent:'y-belt-holder'}); nuts('y-belt-nut','M3n','קצה רצועה','Belt end',sg.map(s=>[[6.4,bt+2.2,zc+s*9.5],[0,1,0]]),{parent:'y-belt-holder',d:[1,0,0],k:17}); }
  return {cy,t,zc,mz,my};
};

// ---- Z axis of the MK3 / MK4 frame: printed brackets on the front face, motors with their own lead screws, smooth rods
export const ZA=ZF+29.3, XS=165, XR=182;
export const zAxis=({src=['z'],m='pblack',R=5,rodL=325,step=7,nutHe='אום טרפזי',motorScrew='M3*10',caps=true,topHoleR,rodSpec,sm='blackox',cover=false}={})=>{
  const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:sm,...o});
  ctx({asm:'z',step,src,basis:'doc'}); const yt=fy(51.8);
  // bottom bracket (right hand one; mirrored for the left)
  const bot=U(cham('y',rect(138,192,ZF,ZF+50,3),yt-7,yt,.6),ext('x',cs([[ZF,yt-36],[ZF+7.5,yt-36],[ZF+7.5,yt-7],[ZF,yt-7]]),139,191),H(box(138,145.5,yt-7.1,yt-6.9,ZF,ZF+44),box(138,145.5,yt-30,yt-29,ZF,ZF+8)).intersect(box(138,143.7,0,99,-99,99))).subtract(U(cyl('y',XS,ZA,11.4,0,99,40),cyl('y',XR,ZA,R+.05,yt-6,99,24),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('y',XS+a*15.5,ZA+b*15.5,1.65,0,99,10)),...[[165,19.8],[155,39.8],[175,39.8]].map(([x,y])=>cyl('z',x,fy(y),1.65,-99,99,10))));
  P('z-bottom-r','תושבת תחתונה ימנית','Z-bottom right',{d:[0,0,1],k:10,geo:'doc'},[[bot,m]]);
  P('z-bottom-l','תושבת תחתונה שמאלית','Z-bottom left',{d:[0,0,1],k:10,geo:'doc'},[[mirX(bot),m]]);
  const th=[[165,19.8],[155,39.8],[175,39.8]];
  S('z-bottom-screw','בורג תושבת תחתונה','Z-bottom screw','M3*10',sg.flatMap(s=>th.map(([x,y])=>[[s*x,fy(y),ZF+7.5],[0,0,1]])),{parent:'z-bottom-r'});
  // top bracket
  const y9=fy(369.8); const tp=U(cham('y',cs([[143,ZF],[187,ZF],[193,ZF+7],[193,ZF+33],[188,ZF+38],[160,ZF+38],[154,ZF+32],[143,ZF+20]]),y9-6,y9,.5),box(143,189,y9-16,y9-5.9,ZF,ZF+6)).subtract(U(cyl('y',XS,ZA,topHoleR||5.5,0,999,28),cyl('y',XR,ZA,R+.05,0,y9-1.4,24),box(XR,XR+20,0,y9-1.4,ZA-.7,ZA+.7),...sg.map(s=>cyl('z',165+10*s,fy(359.8),1.65,-99,99,10))));
  P('z-top-r','תושבת עליונה ימנית','Z-top right',{d:[0,1,.0],k:40,step:step+1,geo:'doc'},[[tp,m]]);
  P('z-top-l','תושבת עליונה שמאלית','Z-top left',{d:[0,1,.0],k:40,step:step+1,geo:'doc'},[[mirX(tp),m]]);
  S('z-top-screw','בורג תושבת עליונה','Z-top screw','M3*10',sg.flatMap(s=>[155,175].map(x=>[[s*x,fy(359.8),ZF+6],[0,0,1]])),{parent:'z-top-r',step:step+1});
  rodAt('z-rod','מוט ציר Z',`Z smooth rod, ${2*R} x ${rodL} mm`,R,rodL,{d:[1,0,0],local:true,k:20,spec:rodSpec||`${2*R}x${rodL} mm`,geo:'doc'},sg.map(s=>mat(T(s*XR,yt-6+rodL/2,ZA),s<0?RY(PI):I)));
  sg.forEach((s,i)=>{ const id=s<0?'z-motor-l':'z-motor-r', he=s<0?'מנוע Z שמאלי':'מנוע Z ימני';
    motor(id,he,'Z axis motor '+(s<0?'left':'right'),{d:[0,-1,0],k:24},mat(T(s*XS,yt-7-(caps?2:0),ZA),RY(PI)),{len:38,shaft:4});
  });
  P('z-lead','בורג הנעה טרפזי Tr8','Tr8 lead screw, part of the motor',{d:[0,1,0],k:26},[[leadScrew(4,yt+2,y9-5,{p:4}),'steel']],sg.map(s=>T(s*XS,0,ZA)));
  if(cover) P('z-screw-cover','מכסה בורג Z','Z-screw-cover',{d:[0,1,0],k:25,geo:'doc'},[[cone('y',0,0,8,5.3,yt+.3,yt+5.3,24).subtract(cyl('y',0,0,4.15,0,999,20)),m]],sg.map(s=>T(s*XS,0,ZA)));
  if(caps) P('z-motor-pad','רפידת מנוע Z','Z motor pad, 42 x 42 x 2',{d:[0,-1,0],k:23,spec:'42x42x2 mm'},[[box(-20.5,20.5,yt-8.95,yt-7.05,-20.5,20.5).subtract(U(cyl('y',0,0,12,0,99,28),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('y',a*15.5,b*15.5,2,0,99,10)))),'rubber']],sg.map(s=>T(s*XS,0,ZA)));
  S('z-motor-screw','בורג מנוע Z','Z motor screw',motorScrew,sg.flatMap(s=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[s*XS+a*15.5,yt,ZA+b*15.5],[0,1,0]])),{parent:'z-bottom-r'});
};

// ---- heatbed of the MK52 kind: plate with coils under it, magnets, steel sheet. Its centre is at (BX, zc)
export const BX=-4;
export const bed52=({src=['y'],zc=8,step=5,joints=true,cy,t=4,sheet='graphite',edge='steel',magnets=true}={})=>{
  ctx({asm:'bed',step,src,basis:'doc'}); const y0=cy+t+6, H=CARR_HOLES, outer=joints?H.slice(0,-1):H, hc=H.at(-1);
  if(joints) P('bed-joint','מפרק התפשטות','Expansion joint',{d:[0,-1,0],k:4},[[U(cyl('y',0,0,4,0,1.6,18,.3),cyl('y',0,0,2.4,1.5,4.5,14),cyl('y',0,0,4,4.4,6,18,.3)).subtract(cyl('y',0,0,1.4,-1,9,10)),'steel']],outer.map(([x,z])=>T(x,cy+t,z+zc)));
  else P('bed-spacer','עמודון מרווח','Bed spacer',{d:[0,-1,0],k:4},[[tube('y',0,0,3,1.6,0,5.98,16),'steel']],outer.map(([x,z])=>T(x,cy+t,z+zc)));
  if(joints) S('bed-joint-screw','בורג מפרק התפשטות','Expansion joint screw','M3*6',outer.map(([x,z])=>[[x,cy,z+zc],[0,-1,0]]),{parent:'bed-joint',head:'pan'});
  if(joints) P('bed-spacer-c','מרווח מרכזי','Centre spacer, 3.1 x 6 x 8',{d:[0,-1,0],k:5,spec:'3.1x6x8 mm'},[[tube('y',0,0,3,1.55,0,5.98,16),'alu']],[T(hc[0],cy+t,zc)]);
  const sec=rect(BX-127,BX+127,zc-119,zc+119,3).subtract(CrossSection.union(H.map(([x,z])=>circ(x,z+zc,1.7,10))));
  P('bed-plate','משטח חימום','Heatbed MK52',{d:[0,0,0],k:0,basis:'doc'},[[ext('y',sec,y0,y0+3.1),'alu']]);
  P('bed-pcb','מעגל החימום','Heatbed PCB with heating tracks',{d:[0,1,0],k:2,basis:'photo',step},[[ext('y',sec.subtract(CrossSection.union([])),y0+3.12,y0+4),'pcb']]);
  if(magnets){ const mg=[]; for(let i=0;i<6;i++) for(let j=0;j<5;j++) mg.push([BX-100+i*40,zc-88+j*44]);
    P('bed-magnet','מגנט משטח','Heatbed magnet',{d:[0,-1,0],k:2.5,basis:'est'},[[cyl('y',0,0,5,-1.6,-.02,16),'magnet']],mg.map(([x,z])=>T(x,y0,z))); }
  S('bed-screw','בורג משטח חימום','Heatbed screw',joints?'M3*4':'M3*12',outer.map(([x,z])=>[[x,y0+4,z+zc],[0,1,0]]),{parent:'bed-plate',head:'flat',m:joints?'blackox':'zinc'});
  if(joints) S('bed-screw-c','בורג מרכזי של המשטח','Heatbed centre screw',joints?'M3*14':'M3*12',[[[hc[0],y0+4,zc],[0,1,0]]],{parent:'bed-plate',head:'flat'});
  const sh=CrossSection.union([rect(BX-126.5,BX+126.5,zc-118,zc+118,4),rect(BX-24,BX+24,zc+110,zc+124,3)]).subtract(CrossSection.union([circ(BX-52,zc-119,4,20),circ(BX+52,zc-119,4,20)]));
  P('sheet','לוח הדפסה מפלדת קפיץ','Spring steel print sheet, PEI coated',{d:[0,1,0],k:10,basis:'doc'},[[ext('y',sh,y0+4.42,y0+5.12),edge],[ext('y',sh,y0+5.12,y0+5.3),sheet]]);
  P('sheet-pin','פין יישור ללוח','Sheet locating pin',{d:[0,1,0],k:4,basis:'photo'},[[cyl('y',0,0,1.5,-2,4,12,.3),'steel']],[T(BX-52,y0+4,zc-116.4),T(BX+52,y0+4,zc-116.4)]);
  return {y0,yTop:y0+5.3,rear:zc-119};
};

// recolours finished parts: repaint(/^psu/, 'zinc','powder')
import { parts } from '../engine/reg.mjs';
export const repaint=(re,from,to)=>{ for(const p of parts) if(re.test(p.id)) p.bodies=p.bodies.map(([g,m])=>[g,m===from?to:m]); };

// cuts a seat for every nut out of the printed parts it sits in (call once, after all parts are registered)
export const pockets=(only=/./)=>{ const pr=parts.filter(p=>p.at.length===1&&p.kind==='part'&&/^(porange|pblack)$/.test(p.bodies[0][1])&&only.test(p.id)&&p.at[0].equals(I)); const bb=new Map(pr.map(p=>[p,p.bodies[0][0].boundingBox()]));
  for(const n of parts){ if(!NUT[n.spec]||n.kind!=='part'||!/nut/i.test(n.en)) continue; const seat=n.bodies[0][0].hull().scale(1.05);
    for(const p of pr){ const b=bb.get(p), hit=n.at.filter(M=>{ const e=M.elements; return [0,1,2].every(i=>e[12+i]>b.min[i]-3&&e[12+i]<b.max[i]+3); }); if(hit.length) p.bodies[0]=[p.bodies[0][0].subtract(U(hit.map(M=>seat.transform([...M.elements])))),p.bodies[0][1]]; } } };
