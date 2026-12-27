// Bambu Lab A series (A1, A2L): shared functions. Each printer passes its own dimensions and options in G; see printers/a1/index.mjs.
// World frame of the guide. The toolhead and the X axis are written in a "beam frame" (beam centre y=235, front of the beam z=-27) and moved into place.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,belt,grid,sph,CrossSection,Manifold,T,RX,RY,RZ,place,mat,THREE } from '../engine/lib.mjs';
import { P,S,ctx,asm,parts } from '../engine/reg.mjs';
import { motor,canMotor,bearing,rail,carriage,linBearing,leadScrew,pulley,pcb,pcbScrews,psu,slots,loc,cable } from '../engine/std.mjs';
import { word } from './letters.mjs';
const PI=Math.PI, Y0=235, NZ=12;
export { T,RX,RY,RZ,mat };
// run fn and move everything it registers by M (translations only: leave-directions stay)
export const moved=(M,fn)=>{ const n=parts.length; const r=fn(); for(const p of parts.slice(n)) p.at=p.at.map(m=>mat(M,m)); return r; };
// "BAMBU LAB" in plain strokes, 34 mm wide
const frontWord=(x,y)=>{ const B=[[0,0],[0,1],[.8,1],[1,.8],[.8,.54],[0,.54],[.8,.54],[1,.26],[.8,0],[0,0]], A=[[0,0],[.5,1],[1,0]], M=[[0,0],[0,1],[.5,.4],[1,1],[1,0]], U_=[[0,1],[0,.2],[.25,0],[.75,0],[1,.2],[1,1]], L=[[0,1],[0,0],[1,0]]; const w=2.9,hh=4.2,L_=[]; let u=x; for(const c of [B,A,M,B,U_,0,L,A,B]){ if(!c){ u+=2.2; continue; } for(let i=1;i<c.length;i++) L_.push(CrossSection.hull([circ(u+c[i-1][0]*w,y+c[i-1][1]*hh,.34,6),circ(u+c[i][0]*w,y+c[i][1]*hh,.34,6)])); u+=w+1.15; } return CrossSection.union(L_); };
export const mx=(g)=>g.mirror([1,0,0]);
// thin plate with raised or sunk ribs: list of [from,to,width] in the plate's plane, pressed by h
export const ribs=(ax,L,a0,a1)=>U(L.map(([p,q,w])=>ext(ax,stad(p,q,w/2,12),a0,a1)));
// closed belt over circles in order [[u,v,r,side]], side +1 = turns left around it (inside), -1 = pressed from outside
export const beltLoop=(ax,C,t,a0,a1)=>{ const n=C.length, seg=[]; const V=(x,y)=>({x,y});
  for(let i=0;i<n;i++){ const [x1,y1,r1,s1]=C[i],[x2,y2,r2,s2]=C[(i+1)%n]; const dx=x2-x1,dy=y2-y1,D=Math.hypot(dx,dy),a=Math.atan2(dy,dx); const R1=r1*s1,R2=r2*s2, th=a+Math.asin((R1-R2)/D); const nx=Math.sin(th),ny=-Math.cos(th); seg.push([V(x1+nx*R1,y1+ny*R1),V(x2+nx*R2,y2+ny*R2),Math.atan2(ny*Math.sign(R1),nx*Math.sign(R1)),Math.atan2(ny*Math.sign(R2),nx*Math.sign(R2))]); }
  const P=[]; for(let i=0;i<n;i++){ const s=seg[i],pr=seg[(i+n-1)%n]; const [x,y,r,sd]=C[i]; let a0=pr[3],a1=s[2]; if(sd>0) while(a1<a0-1e-9) a1+=2*PI; else while(a1>a0+1e-9) a1-=2*PI; const k=Math.max(2,Math.ceil(Math.abs(a1-a0)/.28)); for(let j=0;j<=k;j++){ const q=a0+(a1-a0)*j/k; P.push([x+r*Math.cos(q),y+r*Math.sin(q)]); } }
  const O=cs(P); return ext(ax,O.offset(t/2,'Round',2,12).subtract(O.offset(-t/2,'Round',2,12)),a0,a1); };
const UL='https://us.store.bambulab.com/', SA=UL+'collections/spare-parts-for-a1-series/products/';
export const STORE={ hub:UL+'products/ams-lite-filament-hub', sensor:UL+'products/filament-sensor-a1-series', extruder:UL+'products/extruder-unit-a1-series', partfan:UL+'products/part-cooling-fan-a1-series', thboard:SA+'toolhead-board-a1-series', purge:UL+'products/purge-wiper-a1-series', sock:UL+'products/hotend-silicone-sock-a1-series', hotend:UL+'products/hotend-with-0-4-mm-nozzle-a1-series', lever:UL+'products/filament-cutter-lever-a1-series', cam:SA+'live-view-camera-a1-mini', gears:UL+'products/hardened-steel-extruder-gear-assembly-a1-series', hotfan:UL+'products/hotend-cooling-fan-a1-series', heater:UL+'products/hotend-heating-assembly-a1-series', cutter:UL+'products/replacement-filament-cutter-3-pcs', front:UL+'products/print-head-front-cover-a1-series', rear:UL+'products/print-head-rear-cover-a1-series', screws:UL+'products/screws-kit-a1-series-and-ams-lite',
  plate:UL+'products/bambu-dual-sided-textured-pei-plate', usb:SA+'bambu-usb-c-cable-a1', wiper:SA+'heatbed-nozzle-wiper-a1', screen:SA+'touch-screen-a1-1', ybelt:SA+'y-belt-a1-2', xbelt:SA+'x-belt-a1' };
// ===================== AMS lite =====================
// XA = its middle; st = build steps {ams,feeder,spool}. Returns what the tubes need.
export function amsLite({XA=350,st}){
const YA=183, TILT=47*PI/180;
const M=mat(T(XA,YA,0),RX(TILT)); // local: X thickness, Y normal (up-front), Z towards the lower lobe
const L=(...m)=>mat(M,...m), W0=T(XA,0,0);
const LZ=105, ST_=0;
const scrL=(p,o,s=0)=>{ const v=new THREE.Vector3(...p).applyMatrix4(M), d=new THREE.Vector3(...o).transformDirection(M); return [v.toArray(),d.toArray(),s]; };
// ---------- body ----------
  asm('ams','AMS lite: גוף ומעמד');
ctx({asm:'ams',step:st.ams,src:['amsb']});
const outline=(i=0)=>CrossSection.union([circ(-LZ,0,60-i,56),circ(LZ,0,60-i,56),cs([[-LZ,-60+i],[-70,-52+i],[0,-47+i],[70,-52+i],[LZ,-60+i],[LZ,60-i],[70,52-i],[0,47-i],[-70,52-i],[-LZ,60-i]])]);
const saddleS=(g=0)=>cs([[-66-g*1.4,60],[-46-g,21-g],[46+g,21-g],[66+g*1.4,60]]);
const standS=(g=0)=>cs([[-68-g,-60],[-32-g,-6+g],[32+g,-6+g],[68+g,-60]]);
const ST5=[[-LZ,60],[-70,52.4],[-35,48.4],[0,47],[35,48.4],[70,52.4],[LZ,60]];
const slab=(x0,x1,r0,r1,i=0)=>{ // rounded slab: hulls between cross-sections along Z, and two round lobes
  const prof=(h)=>{ const pts=[]; const arc=(x,s,r,sx)=>{ for(let k=0;k<=5;k++){ const q=k/5*PI/2; pts.push([x+sx*r*(1-Math.cos(q)),s*(h-r+r*Math.sin(q))]); } }; if(r0) arc(x0,1,r0,1); else pts.push([x0,h]); if(r1) arc(x1,1,r1,-1); else pts.push([x1,h]); if(r0) arc(x0,-1,r0,1); else pts.push([x0,-h]); if(r1) arc(x1,-1,r1,-1); else pts.push([x1,-h]); return CrossSection.hull(pts); };
  const at=(z,h)=>ext('z',prof(h-i),z,z+.01); const o=[];
  for(let k=0;k<ST5.length-1;k++) o.push(H(at(...ST5[k]),at(ST5[k+1][0]-.01,ST5[k+1][1])));
  const lobe=(z)=>{ const L=[]; for(let k=0;k<=5;k++){ const q=k/5*PI/2; for(const [x,r,s] of [[x0,r0,1],[x1,r1,-1]]){ const xx=x+s*r*(1-Math.cos(q)), rr=60-i-r+r*Math.sin(q); L.push(ext('x',circ(z,0,rr,60),Math.min(xx,xx+s*.01),Math.max(xx,xx+s*.01))); } } return H(L); };
  return U(o,lobe(-LZ),lobe(LZ)); };
const scr6=[[-150,8],[150,-8],[-72,38],[72,38],[-78,-41],[78,-41]];
const half=(s)=>{ // s=+1 right half, -1 left half
  let b=slab(s>0?0:-23,s>0?23:0,s>0?0:9,s>0?9:0);
  let inn=slab(s>0?-1:-20.8,s>0?20.8:1,s>0?0:7.5,s>0?7.5:0,2.2);
  b=b.subtract(inn);
  const lo=s>0?0:-21.5, hi=s>0?21.5:0;
  const ribs=U([-LZ,LZ].flatMap(z=>[...Array(6)].map((_,k)=>box(lo,hi,-.7,.7,15,57).rotate([k*60+30,0,0]).translate([0,0,z]))),box(lo,hi,-46,-22,-34,-32.6),box(lo,hi,-46,-22,32.6,34)).subtract(box(-9,9,-60,60,-200,200)).subtract(U([-LZ,LZ].map(z=>cyl('x',0,z,51,s>0?15:-30,s>0?30:-15,40))));
  const boss=U(...scr6.map(([z,v])=>cyl('x',v,z,4,lo,hi,14)),...[-LZ,LZ].map(z=>cyl('x',0,z,13.5,lo,hi,28)),...[-1,1].map(k=>rbox(s>0?0:-5,s>0?5:0,-5,5,Math.min(k*66,k*95),Math.max(k*66,k*95),1,0,'z')));
  b=U(b,ribs.intersect(slab(s>0?0:-23,s>0?23:0,s>0?0:9,s>0?9:0)),boss.intersect(slab(s>0?0:-23,s>0?23:0,s>0?0:9,s>0?9:0)));
  const rec=ext('x',standS(.4),s>0?20.2:-30,s>0?30:-20.2);
  b=b.subtract(U(ext('x',saddleS(.25),-40,40),rec,...[-LZ,LZ].map(z=>cyl('x',0,z,9.7,-40,40,28)),cyl('y',0,-62,3.4,-70,-30,14)));
  // shallow round recess around the shaft
  b=b.subtract(U([-LZ,LZ].map(z=>tube('x',0,z,34,14,s>0?22:-24,s>0?24:-22,40))));
  return b; };
P('ams-body-left','חצי שמאלי של הגוף','AMS lite main body, left housing',{d:[-1,0,0],k:2},[half(-1),'white'],[M]);
P('ams-body-right','חצי ימני של הגוף','AMS lite main body, right housing',{d:[1,0,0],k:2},[half(1),'white'],[M]);
S('ams-body-screw','בורג גוף ה-AMS','AMS lite body screw','BT3*23',scr6.map(([z,v])=>scrL([20.5,v,z],[1,0,0])),{parent:'ams-body-right',code:'B00236',m:'zinc'});
P('ams-shaft','ציר גלילים','Spool shaft',{d:[0,0,0],k:0,note:'צינור אלומיניום'},[[tube('x',0,0,9.5,7.8,-76,76,28),'alu']],[L(T(0,0,-LZ)),L(T(0,0,LZ))]);
const plug=(x)=>U(cyl('x',0,0,7.7,x>0?70:-76,x>0?76:-70,20),cyl('x',0,0,9.5,x>0?76.02:-79,x>0?79:-76.02,28,.5));
P('ams-plug-green','פקק ציר ירוק','Shaft end plug (green)',{d:[-1,0,0],k:20,basis:'photo'},[plug(-1),'green'],[L(T(0,0,-LZ)),L(T(0,0,LZ))]);
P('ams-plug-yellow','פקק ציר צהוב','Shaft end plug (yellow)',{d:[1,0,0],k:20,basis:'photo'},[plug(1),'yellow'],[L(T(0,0,-LZ)),L(T(0,0,LZ))]);
S('ams-shaft-screw','בורג ציר הגלילים','Spool shaft screw','BT3*29',[scrL([0,0,-68],[0,0,1]),scrL([0,0,68],[0,0,-1])],{d:[0,1,0],k:4,parent:null,code:'B00201',m:'zinc'});
P('ams-mainboard','לוח ה-AMS lite','AMS lite Mainboard',{d:[-.4,1,0],k:6},[[box(-15.6,-14,-19,17,-56,56),'pcb'],[U(box(-13.95,-8,4,15,-30,-14),box(-13.95,-8,4,15,14,30),box(-13.95,-9,-16,-9,-52,-44)),'cream'],[U(box(-13.95,-12.6,-10,0,-8,2),box(-13.95,-12.8,-14,-8,20,28),box(-13.95,-12.8,-2,3,34,40)),'chip'],[U(cyl('x',-10,-24,3.2,-13.95,-7,14),cyl('x',-12,46,3.2,-13.95,-7,14)),'zinc']],[M]);
S('ams-mainboard-screw','בורג לוח ה-AMS','AMS lite Mainboard screw','BT2*5',[[-52,12],[52,12],[8,-15]].map(([z,v])=>scrL([-14,v,z],[1,0,0])),{parent:'ams-mainboard',code:'B0017'});
const coil=(x)=>[[tube('x',0,0,48,42,x-.5,x+.5,44),'copper'],[tube('x',0,0,50,40,x>0?x+.52:x-1.5,x>0?x+1.5:x-.52,44).add(U(box(x>0?x+.52:x-1.5,x>0?x+1.5:x-.52,-41,-20,-6,6))),'pcb']];
P('ams-rfid-left','אנטנת RFID שמאלית','RFID coil (left)',{d:[1,0,0],k:3,parent:'ams-body-left',basis:'photo'},coil(-18),[L(T(0,0,-LZ)),L(T(0,0,LZ))]);
P('ams-rfid-right','אנטנת RFID ימנית','RFID coil (right)',{d:[-1,0,0],k:3,parent:'ams-body-right',basis:'photo'},coil(18),[L(T(0,0,-LZ)),L(T(0,0,LZ))]);
// ---------- stand ----------
ctx({asm:'ams',step:st.ams,src:['amsc']});
const tri=(pts,r=1.6)=>cs(pts).offset(-r-1.6,'Round',2,8).offset(r,'Round',2,8);
const lat=CrossSection.union([tri([[-60,-50],[-34,-12],[-12,-50]]),tri([[-28,-10],[2,-10],[-10,-46]].map(p=>p)),tri([[-4,-50],[6,-14],[24,-50]]),tri([[10,-10],[30,-10],[27,-44]]),tri([[33,-14],[30,-50],[58,-50]])]);
const lplate=(x0,x1)=>ext('x',standS(0).subtract(lat),x0,x1);
const Marr=(m)=>{const e=m.elements; return [...e];};
const loc=(man)=>man.transform(Marr(mat(T(0,YA,0),RX(TILT))));
const stBase=U(lplate(20.4,22.9),lplate(-22.9,-20.4),box(-22.9,22.9,-64,-60,-68,68));
const pillar=H(loc(rbox(-19,19,-66,-60.2,-30,34,5,0)),rbox(-19,19,2,24,-124,-86,8,2));
const leg=(s)=>H(rbox(s>0?-14:-19,s>0?19:14,0,24,-122,-92,8,2),rbox(s*88-9,s*88+9,0,13,50,70,8,3));
P('ams-stand','מעמד AMS lite','AMS lite Stand',{d:[0,-1,0],k:12},[U(loc(stBase),pillar,leg(1),leg(-1)),'dark'],[W0]);
S('ams-stand-screw','בורג המעמד','AMS lite Stand screw','BT3*6',[-1,1].flatMap(s=>[-27,27].map(z=>scrL([s*22.9,-10.4,z],[s,0,0]))),{parent:'ams-stand',code:'B0021'});
// ---------- filament holder rod ----------
  asm('feeder','AMS lite: מזינים');
ctx({asm:'feeder',step:st.feeder,src:['amsc']});
const PZ=2, V0=62; // feeder bottom level
const rodOut=U(soft('x',cs([[-64,47],[-46,21.4],[46,21.4],[64,47]]).offset(-1).offset(1,'Round',2,12),-23,23,8,8),cyl('y',0,PZ,15,44,152,36,1.5));
const rodIn=U(ext('x',cs([[-60,45],[-45,21],[45,21],[60,45]]).offset(-.5),-20.6,20.6).translate([0,-1.4,0]),box(-20.6,20.6,18,24,-43,43),cyl('y',0,PZ,13,40,149.6,32));
const port=(s)=>{const a=s*24.6,b=s*10; return U(ext('x',rect(PZ-13,PZ+13,V0+44,V0+76,7),Math.min(s*21.8,a),Math.max(s*21.8,a)),ext('x',rect(PZ-9,PZ+9,V0+48,V0+72,5),Math.min(a,b),Math.max(a,b)));};
const portIn=ext('x',rect(PZ-7,PZ+7,V0+50,V0+70,4),-30,30);
P('ams-rod','תושבת המזינים','AMS Filament Holder Rod',{d:[0,1,0],k:8},[[U(rodOut,port(1),port(-1)).subtract(U(rodIn,portIn)),'white']],[M]);
S('ams-rod-screw','בורג תושבת המזינים','AMS Filament Holder Rod screw','BT3*6',[-1,1].flatMap(s=>[-38,38].map(z=>scrL([s*20.6,28,z],[s,0,0]))),{parent:'ams-rod',code:'B0021',m:'zinc'});
// ---------- feeders ----------
const FC=[-71.5,14], D=[24,-12], A=[-18,-30];
ctx({asm:'feeder',step:st.feeder,src:['amsf']});
const mainS=stad([-D[0],-D[1]],[D[0],D[1]],21.4,40), mainIn=stad([-D[0],-D[1]],[D[0],D[1]],19.4,40);
const dirZ=Math.atan2(-D[0]-A[0],-D[1]-A[1]), DM=Math.hypot(-D[0]-A[0],-D[1]-A[1]);
const shellS=(i=0)=>CrossSection.hull([circ(0,0,15-i,26),circ(0,DM,20-i,32)]);
const toF=(s)=>s.rotate(-dirZ*180/PI).translate(A); // N-frame section to feeder frame
const both=(s)=>CrossSection.union([s,s.rotate(180)]);
const scrN=[[10.6,-4.4],[-10.6,-4.4],[12.6,8]];
const secA=toF(shellS()), hsA=both(secA);
let up=ext('y',CrossSection.union([hsA,mainS]),V0+36.1,V0+39).add(ext('y',mainS.subtract(mainIn),V0+38.9,V0+84));
up=up.subtract(U(ext('y',both(toF(circ(0,0,8.8,24))),V0,V0+60),ext('y',both(toF(circ(0,DM,4,16))),V0,V0+60),box(15,60,V0+50,V0+70,D[1]-7,D[1]+7)));
const hF=(m)=>T(m*FC[0]*1,0,FC[1]);
const FL=L(T(FC[0],0,FC[1])), FR=L(T(-FC[0],0,FC[1]));
P('feeder-housing-left','מארז מזין שמאלי (1 ו-2)','AMS Left Feeder Unit housing',{d:[-1,0,0],k:20},[up,'dark'],[FL]);
P('feeder-housing-right','מארז מזין ימני (3 ו-4)','AMS Right Feeder Unit housing',{d:[1,0,0],k:20},[up.mirror([1,0,0]),'dark'],[FR]);
const notch=(x,z)=>U([0,1,2].map(k=>box(17,22,V0+88,V0+92,-1.1,1.1).rotate([0,k*120+20,0]).translate([x,0,z])));
const cp=U(ext('y',mainS,V0+84.02,V0+86.4),...[1,-1].map(k=>cham('y',circ(k*D[0],k*D[1],20.4,36),V0+86.3,V0+89.4,0,.7)),ext('y',mainIn.offset(-.15).subtract(mainIn.offset(-1.6)),V0+81,V0+84.1)).subtract(U([1,-1].map(k=>notch(k*D[0],k*D[1]))));
P('feeder-cap-left','מכסה מזין שמאלי','Feeder cap (left)',{d:[0,1,0],k:21,parent:'feeder-housing-left'},[cp,'dark'],[FL]);
P('feeder-cap-right','מכסה מזין ימני','Feeder cap (right)',{d:[0,1,0],k:21,parent:'feeder-housing-right'},[cp.mirror([1,0,0]),'dark'],[FR]);
const hx=(s,dz,v)=>scrL([s*24.6-s*2.8,V0+v,PZ+dz],[-s,0,0]);
S('feeder-rod-screw-left','בורג מזין שמאלי','AMS Left Feeder Unit screw','BT2*5',[hx(-1,-10.5,70),hx(-1,10.5,50)],{parent:'ams-rod',src:['amsc'],code:'B0017'});
S('feeder-rod-screw-right','בורג מזין ימני','AMS Right Feeder Unit screw','BT2*5',[hx(1,-10.5,70),hx(1,10.5,50)],{parent:'ams-rod',src:['amsc'],code:'B0017'});
// unit frames: origin on the filament axis, +Z towards the motor
const NF=(B,s)=>[mat(B,T(s*A[0],V0,A[1]),RY(s*dirZ)),mat(B,RY(PI),T(s*A[0],V0,A[1]),RY(s*dirZ))];
const NL=NF(FL,1), NR=NF(FR,-1);
const unit=(id,he,en,o,bodies)=>{ for(const [sfx,NN,h,h2] of [['left',NL,'שמאלי','left'],['right',NR,'ימני','right']]) P(`${id}-${sfx}`,`${he} (מזין ${h})`,`${en} (${h2} feeder)`,{...o,parent:o.parent?`${o.parent}-${sfx}`:`feeder-housing-${sfx}`},bodies,o.sub?NN.flatMap(m=>o.sub.map(q=>mat(m,q))):NN); };
const unitS=(id,he,en,spec,list,o)=>{ for(const [sfx,NN,h,h2] of [['left',NL,'שמאלי','left'],['right',NR,'ימני','right']]){ S(`${id}-${sfx}`,`${he} (מזין ${h})`,`${en} (${h2} feeder)`,spec,list,{...o,parent:o.parent?`${o.parent}-${sfx}`:`feeder-housing-${sfx}`});
  const p=S.last(); p.at=NN.flatMap(m=>p.at.map(a=>mat(m,a))); } };
unit('feeder-motor','מנוע המזין','Feeder motor',{d:[0,1,0],k:22},[[U(cyl('y',0,DM,17.2,42,74,32,1.2),cyl('y',0,DM,5,39.05,42.1,16)).subtract(U(cyl('y',7,DM,1.2,38,46,8),cyl('y',-7,DM,1.2,38,46,8))),'steel'],[cyl('y',0,DM,16,74.02,75.6,28),'pcb'],[box(-6,6,75.62,80,DM-10,DM-4),'cream'],[cyl('y',0,DM,1.4,7,39.04,10),'steel']]);
unit('feeder-worm','חלזון המנוע','Feeder motor worm',{d:[0,-1,0],k:23},[[U(tube('y',0,DM,3.6,1.45,9,30,14),...[...Array(7)].map((_,i)=>tube('y',0,DM,5,1.45,10+i*2.8,11.3+i*2.8,16))),'yellow']]);
unitS('feeder-motor-screw','בורג מנוע המזין','Feeder motor screw','M3*5',[[[7,36.1,DM],[0,-1,0]],[[-7,36.1,DM],[0,-1,0]]],{d:[0,-1,0],k:23,code:'B0010',head:'pan'});
ctx({asm:'feeder',step:st.feeder,src:['amsf','amsn']});
const boss=U(scrN.map(([x,z])=>cyl('y',x,z,2.3,18,35.9,10)));
unit('funnel-shell','מעטפת שקופה של יחידת המשפך','Filament funnel unit shell',{d:[0,-1,0],k:30},[[U(ext('y',shellS(),0,36).subtract(ext('y',shellS(1.6),1.6,40)),boss.intersect(ext('y',shellS(1),0,40))).subtract(U(cyl('y',0,0,2.4,-1,5,12),cyl('z',0,29,3,-20,-8,14))),'smoke']]);
unitS('funnel-screw','בורג יחידת המשפך','Filament funnel unit screw','BT2*13',scrN.map(([x,z])=>[[x,39,z],[0,1,0]]),{d:[0,1,0],k:22,code:'B00200'});
unit('funnel','משפך','Filament funnel',{d:[0,1,0],k:23},[[U(tube('y',0,0,5.4,2.6,27,43,20),tube('y',0,0,7.6,2.6,39.4,41,20),...[0,1,2,3].map(k=>rbox(4.6,8,40.9,46,-2,2,.8,.2).rotate([0,k*90+45,0]))).subtract(cyl('y',0,0,4.75,43,60,18)),'yellow']]);
unit('funnel-coupler','מחבר צינור במשפך','Feeder tube coupler',{d:[0,1,0],k:25,basis:'photo'},[[U(tube('y',0,0,4.6,2.15,43.1,50,18),tube('y',0,0,5.4,2.15,50,51.6,18)),'black']]);
unit('funnel-button','לחצן שחרור','Release button',{d:[0,0,-1],k:26},[[U(cyl('z',0,29,2.6,-18,-8.4,14),cyl('z',0,29,7.6,-22,-18,28,.8),box(-3.4,3.4,26.6,31.4,-8.5,-6.8)),'yellow']]);
unit('funnel-worm-wheel','גלגל חלזון','Worm gear wheel',{d:[-1,0,0],k:27,parent:'funnel-shell',basis:'photo'},[[gear('x',20,DM-13.9,9.4,26,-6,0,1.6,1.1),'yellow'],[gear('x',20,DM-13.9,5,14,.05,5,1.6,.9),'yellow']]);
unit('swing-gear-outer','גלגל תנופה חיצוני','Outer swing gear',{d:[-1,0,0],k:28,parent:'funnel-shell',basis:'doc'},[[gear('x',20,DM-26,7,20,.3,4.8,1.6,.9),'orange']]);
unit('swing-gear-inner','גלגל תנופה פנימי','Inner swing gear',{d:[1,0,0],k:27,parent:'funnel-shell',basis:'doc'},[[gear('x',20,DM-26,6.6,20,-5.8,-1,1.6,.9),'yellow'],[gear('x',20,6.9,5.4,18,-5.6,-1.2,1.6,.8),'blackox']]);
unit('swing-arm','מסגרת גלגלי התנופה','Swing gear frame',{d:[1,0,0],k:29,parent:'funnel-shell',basis:'photo'},[[U(...[-8.4,6.4].map(x=>H(cyl('x',20,DM-13.9,4,x,x+1.8,14),cyl('x',20,6.9,3.6,x,x+1.8,14)))).subtract(U(cyl('x',20,DM-13.9,1.55,-20,20,10),cyl('x',20,DM-26,1.55,-20,20,10),cyl('x',20,6.9,1.55,-20,20,10))),'black']]);
unit('swing-pin','פין גלגלי התנופה','Swing gear pin',{d:[1,0,0],k:32,parent:'funnel-shell',basis:'photo',sub:[DM-13.9,DM-26,6.9].map(z=>T(0,20,z))},[[cyl('x',0,0,1.5,-9,9,10),'steel']]);
unit('funnel-idler','גלגלת נגדית','Funnel idler bearing',{d:[0,0,-1],k:29,parent:'funnel-shell',basis:'photo'},[[tube('x',20,-4.7,3.6,1.5,-2,2,18),'zinc'],[cyl('x',20,-4.7,1.45,-6,6,10),'steel']]);
unit('funnel-spring','קפיץ יחידת המשפך','Funnel unit spring',{d:[0,-1,0],k:28,parent:'funnel-shell',basis:'photo'},[[spring('y',0,17,1.9,.35,3,12,5),'zinc']]);
unit('funnel-sensor','לוח חיישן המשפך','Funnel sensor board',{d:[1,0,0],k:34,parent:'funnel-shell',basis:'photo'},[[box(9.4,10.4,6,24,-2,10),'pcb'],[box(8.3,9.38,14,18,1,5),'chip']]);
unit('feeder-light-guide','מוליך אור','Light guide',{d:[0,0,-1],k:31,basis:'doc'},[[rbox(-9.5,-6.9,31,35.8,-12.8,-10.4,.8,.2),'clear']]);
// harness
ctx({asm:'feeder',step:st.feeder,src:['amsc']});
const har=(s,x)=>path([[s*40,V0+66,8],[s*24,V0+60,3+x],[s*6,V0+52,2+x],[s*3+x*.6,V0+20,0+x],[s*2,36,s*16+x],[-7.6,12,s*22+x*1.4]],1.05,{n:6});
P('feeder-cable-left','כבל המזין השמאלי (שחור-אדום)','Left feeder cable, black and red',{d:[-1,0,0],k:30},[[har(-1,-1.3),'black'],[har(-1,1.3),'red']],[M]);
P('feeder-cable-right','כבל המזין הימני (כחול-לבן)','Right feeder cable, blue and white',{d:[1,0,0],k:30},[[har(1,-1.3),'blue'],[har(1,1.3),'white']],[M]);
// ---------- rotary spool holders ----------
  asm('spool','AMS lite: תופסני גלילים');
ctx({asm:'spool',step:st.spool,src:['claw','amsc']});
const HM=[[1,-LZ],[1,LZ],[-1,-LZ],[-1,LZ]].map(([s,z])=>L(T(s*24.2,0,z),RZ(-s*PI/2)));
const HG=[HM[2],HM[3]], HY=[HM[0],HM[1]];
const sp=(id,he,en,o,b,at=HM)=>P(id,he,en,o,b,at);
const al=[0,1,2].map(k=>k*2*PI/3);
const sectorCut=(r0,r1,w,y0,y1)=>U(al.map((a,k)=>box(r0,r1,y0,y1,-w/2,w/2).rotate([0,k*120,0])));
sp('spool-bottom','מכסה תחתון של התופסן','Spool holder bottom cover',{d:[0,-1,0],k:4},[[U(cham('y',circ(0,0,33,44),.2,3.6,0,.8),tube('y',0,0,25.5,23.8,3.5,7,36)).subtract(cyl('y',0,0,12.2,-1,9,28)),'white']]);
sp('spool-inner','גליל פנימי','Spool holder inner spool',{d:[0,0,0],k:0},[[U(tube('y',0,0,12,9.7,.4,62,30),tube('y',0,0,16.4,9.7,30,32,30)),'dark']]);
P('spool-seat-green','תושבת קפיץ ירוקה','Spring seat (green)',{d:[0,-1,0],k:2},[[tube('y',0,0,22.6,12.15,4,8,36),'green']],HG);
P('spool-seat-yellow','תושבת קפיץ צהובה','Spring seat (yellow)',{d:[0,-1,0],k:2},[[tube('y',0,0,22.6,12.15,4,8,36),'yellow']],HY);
sp('spool-spring','קפיץ פיתול','Spool holder torsion spring',{d:[0,-1,0],k:1},[[spring('y',0,0,14.1,.8,8.2,29.8,6,6),'zinc']]);
sp('spool-clip','תפס פלסטיק','Spool holder plastic clip',{d:[0,1,0],k:14},[[tube('y',0,0,15,10,62.3,64.6,28).subtract(box(8,20,60,66,-4,4)),'yellow']]);
sp('spool-shell','מעטפת התופסן','Spool holder outer shell',{d:[0,1,0],k:10},[[tube('y',0,0,25.6,23.6,7.1,57.6,44).add(tube('y',0,0,23.7,16.8,54,55.4,36)).subtract(sectorCut(15,30,14.4,9,53.8)),'alu']]);
sp('spool-top','מכסה עליון של התופסן','Spool holder top cover',{d:[0,1,0],k:16},[[cone('y',0,0,25.6,20.4,57.8,68.6,44).subtract(U(cone('y',0,0,23.4,18.6,57,66.8,40),cyl('y',0,0,17.2,60,70,36),box(23.2,40,56,61,-6,6),box(23.2,40,56,61,-6,6).rotate([0,120,0]),box(23.2,40,56,61,-6,6).rotate([0,240,0]))),'white'],[cham('y',circ(0,0,17,36),66.4,69,0,.5),'dark']]);
const CM=(at)=>at.flatMap(m=>al.map(a=>mat(m,RY(a))));
const claw=H(box(26.4,28.6,52,57,-5.4,5.4),box(30.6,33.4,9,14,-6.4,6.4)).add(H(box(30.6,33.4,9,14,-6.4,6.4),box(33.4,36.6,5,7,-6,6))).add(H(box(26.4,28.6,52,57,-5.4,5.4),box(24.4,26.6,62,64,-4.6,4.6).translate([1.6,0,0])));
sp('claw-lever','טופר','Spool claw',{d:[1,0,0],k:20},[[claw,'white'],[rbox(33.2,35.6,8,17,-3.4,3.4,2.4,.5,'x').rotate([0,0,0]),'rubber']],CM(HM));
sp('claw-frame','מסגרת הטופר','Claw frame',{d:[1,0,0],k:17},[[U(box(17,26,12,50,-6.8,-4.9),box(17,26,12,50,4.9,6.8),box(17,19,12,50,-4.9,4.9)).subtract(U(cyl('z',22.5,20,1.25,-10,10,10),cyl('z',22.5,42,1.25,-10,10,10))),'white']],CM(HM));
sp('claw-slider','מחליק הטופר','Claw slider',{d:[1,0,0],k:18},[[U(box(19.3,25.2,25,37,-4.5,4.5),box(20.4,23.4,36.9,44,-2.4,2.4)).subtract(cyl('z',22.5,42,1.25,-10,10,10)),'black']],CM(HM));
sp('claw-pin','פין הטופר','Claw pin',{d:[0,0,1],k:19,basis:'photo'},[[cyl('z',0,0,1.2,-6.7,6.7,10),'steel']],CM(HM).flatMap(m=>[mat(m,T(22.5,20,0)),mat(m,T(22.5,42,0))]));
// ---------- tubes and AMS cable ----------
const NLR=[NL,NR];
return {M,NLR,XA};
}
// ===================== toolhead of the A series =====================
// h = its middle; st = build steps {head,ext,cover}
export function toolhead({h,st,servo=false}){
const bx=(a,b,...r)=>box(h+a,h+b,...r), rb=(a,b,...r)=>rbox(h+a,h+b,...r);
asm('head','ראש ההדפסה');
ctx({asm:'head',step:st.head,src:['head']});
// ---- block
let tb=rb(-26,26,204,262,-10.9,-4,3,.5,'z').subtract(U(bx(-18,-13,240,258,-8,0),bx(-8,-3,250,258,-8,0),bx(3,8,250,258,-8,0),bx(13,18,240,258,-8,0),bx(-23,-13,208,214,-8,0),bx(13,23,208,214,-8,0)));
const upO=soft('z',rect(h-25,h+25,252,304,4),-66,-4,0,0), up=upO.subtract(ext('z',rect(h-22.6,h+22.6,254.4,301.6,2),-90,20));
const tri=(s)=>U(ext('x',cs([[-58,262],[-58,294],[-26,294]]),h+s*30-8,h+s*30+8),ext('x',cs([[-50,260],[-14,260],[-14,292]]),h+s*30-8,h+s*30+8));
tb=U(tb,up.subtract(U(tri(1),tri(-1),bx(-14,14,300,306,-30,-27))),rb(-9,9,303.8,318,-57,-39,3,1),...[-20,20].map(x=>cyl('z',h+x,297,4.4,-16,-4,16))).subtract(U(cyl('y',h,-48,5.4,300,330,18)));
P('toolhead-block','גוף ראש ההדפסה','Toolhead Block',{d:[0,0,0],k:0,store:'https://www.3djake.com/bambu-lab/toolhead-block'},[tb,'white']);
S('toolhead-block-screw','בורג גוף הראש','Toolhead Block screw','M3*8',[[-10,-10],[10,-10],[-10,10],[10,10]].map(([a,b])=>[[h+a,Y0+b,-7],[0,0,1]]),{parent:'toolhead-block',code:'B0061',head:'pan'});
P('heater-insert','תבריג פליז','Brass threaded insert',{d:[0,0,1],k:1,basis:'photo'},[tube('z',0,0,2.6,1.5,-9.5,-4,14),'gold'],[[-6,221],[6,221],[0,211]].map(([a,y])=>T(h+a,y,0)));
P('belt-clamp-left','תפס רצועה שמאלי','Belt Tensioning End Cap (left)',{d:[-1,0,0],k:2},[bx(-40,-27,Y0+9,Y0+21,-51.8,-37.2).subtract(bx(-41,-26,Y0+5.8,Y0+7.8,-47,-40)),'white']);
P('belt-clamp-right','תפס רצועה ימני','Belt Tensioning End Cap (right)',{d:[1,0,0],k:2},[bx(27,40,Y0+9,Y0+21,-51.8,-37.2),'white']);
P('belt-tensioner','מותחן רצועת X','X-axis belt tensioner',{d:[1,0,0],k:3,src:['gloss','xax']},[bx(18,26.6,Y0+9,Y0+16,-49,-38),'dark']);
S('belt-clamp-screw','בורג תפס הרצועה','Belt Tensioning End Cap screw','M3*8',[[[h-40,Y0+18,-48],[-1,0,0]],[[h-40,Y0+18,-41],[-1,0,0]],[[h+40,Y0+18,-48],[1,0,0]],[[h+40,Y0+18,-41],[1,0,0]]],{parent:'belt-clamp-left',code:'B00274',m:'zinc',specBasis:'est',note:'המדריך נותן קוד בלי מידה'});
P('x-anti-rotation','לוחית מניעת סיבוב','Anti-rotation Disk',{d:[0,0,-1],k:3},[rb(-13,13,Y0+10,Y0+17,-60,-58.2,2,.3,'z'),'zinc']);
S('x-tension-screw','בורג מתיחת רצועת X','Anti-rotation Disk screw','M3*14',[[[h+6,Y0+13.4,-60],[0,0,-1]]],{parent:'x-anti-rotation',code:'B00209'});
// ---- hot side
ctx({asm:'head',step:st.head,src:['head']});
P('heater-base','בסיס מכלול החימום','Hotend Heating Assembly base',{d:[0,0,1],k:4,store:STORE.heater},[[rb(-10,10,205,227,-3.9,1.6,2,.4,'z'),'black']]);
P('heater-plate','גוף חימום קרמי','Ceramic heater',{d:[0,0,1],k:5,basis:'doc',src:['head','extr'],store:STORE.heater,note:'חלק ממכלול החימום'},[[bx(-5.4,5.4,186,203.6,3.2,5.4),'ceramic'],[bx(-7,7,184,204.9,1.7,3.15),'zinc'],[bx(-1.2,1.2,184.6,190,5.42,6.2),'copper']]);
P('heater-clip','תפס קפיצי של ההוטאנד','Hotend latch',{d:[0,0,1],k:10,store:STORE.heater},[path([[h-8.6,203,4],[h-8.8,196,12],[h-7.4,193,18.6],[h,192.4,19.4],[h+7.4,193,18.6],[h+8.8,196,12],[h+8.6,203,4]],.8,{n:6,seg:26}),'zinc']);
P('heater-hinge','ציר התפס','Hotend latch hinge',{d:[0,0,1],k:6,basis:'photo'},[U(bx(-10.4,-7.1,197,205,1.7,6),bx(7.1,10.4,197,205,1.7,6)),'zinc']);
P('heater-wires','חוטי חימום ומחבר','Heater wires and connector',{d:[1,0,0],k:6},[[U(path([[h+8,188,2.6],[h+20,196,1],[h+24.6,222,0],[h+27.4,250,-10],[h+24,262,-40],[h+18,272,-62.6]],.9,{n:6}),path([[h+8,190.6,2.6],[h+18.6,200,1.6],[h+23,224,2],[h+27.4,253,-8],[h+22,266,-40],[h+16,274,-62.6]],.9,{n:6})),'ptfe'],[rb(12,21,270,280,-66.4,-62.7,1,.2,'z'),'black']]);
S('heater-screw','בורג מכלול החימום','Hotend Heating Assembly screw','M3*10',[[-6,221],[6,221],[0,211]].map(([a,y])=>[[h+a,y,1.6],[0,0,1]]),{parent:'heater-base',code:'B00208',head:'pan'});
const fins=U([...Array(9)].map((_,i)=>bx(-8,8,207+i*1.9,208+i*1.9,NZ-8,NZ+8)));
P('hotend-heatsink','גוף קירור של ההוטאנד','Hotend heat sink',{d:[0,-.2,1],k:14,store:STORE.hotend},[[U(fins,cyl('y',h,NZ,4.2,205,223.4,16),bx(-8,8,204.6,207,NZ-6,NZ+8)).subtract(cyl('y',h,NZ,2.1,200,230,12)),'alu']]);
P('hotend-tube','צינור מעבר חום','Heat break tube',{d:[0,-1,0],k:15,basis:'photo',store:STORE.hotend},[[tube('y',h,NZ,2.05,1,200.2,224,14),'steel']]);
P('hotend-block','גוף ההוטאנד','Hotend body',{d:[0,-1,0],k:16,store:STORE.hotend},[[H(cyl('y',h,NZ,6,187,204,24),cyl('y',h,NZ,4,184.2,187,24)).subtract(U(cyl('y',h,NZ,2.1,200.1,206,12),cyl('y',h,NZ,1,180,201,10),bx(-9,9,180,206,0,5.6))),'steel']]);
P('nozzle','נחיר 0.4 מ״מ','0.4 mm nozzle',{d:[0,-1,0],k:18,store:STORE.hotend,note:'בפועל משולב בהוטאנד ונמכר איתו'},[[cone('y',h,NZ,.8,3.2,179.4,183,16).add(ext('y',CrossSection.circle(3.4,6).translate([h,NZ]),183,184.15)).subtract(cyl('y',h,NZ,.45,170,190,8)),'gold']]);
P('silicone-sock','גרב סיליקון','Hotend Silicone Sock',{d:[0,-.4,1],k:20,store:STORE.sock},[[H(rb(-11.5,11.5,186,204.4,NZ+7.6,NZ+13,2,.6,'z'),rb(-8,8,182.4,188,NZ-3,NZ+11,2,.6)).subtract(H(rb(-9.6,9.6,186.4,207,NZ+5,NZ+11.4,1.4,0,'z'),rb(-6.6,6.6,184.1,189,NZ-8,NZ+9.4,1.4,0))).subtract(cyl('y',h,NZ,3.6,176,190,16)),'black'],[bx(-3,3,194,199,NZ+13,NZ+13.4),'orange']]);
// ---- fans
P('hotend-fan-housing','תושבת מאוורר ההוטאנד','Hotend fan duct',{d:[-1,0,0],k:6,store:STORE.hotfan},[[rb(-39,-27,198,232,-3,23,2.4,.5,'x').subtract(U(rb(-37.2,-24,200,230,-1.2,21.2,1.6,0,'x'),grid('x',2,18,5,204,226,7,1.2,h-40,h-30))).add(U(bx(-30,-25.4,229.4,235,16.6,22.6),bx(-30,-22,196.6,200.6,16.6,22.6))),'white']]);
P('hotend-fan','מאוורר ההוטאנד','Cooling Fan for Hotend',{d:[1,.0,0],k:7,parent:'hotend-fan-housing',store:STORE.hotfan},[[rb(-36.8,-29.6,202.6,227.4,-1,21,2,.3,'x').subtract(cyl('x',215,10,9.8,h-40,h-20,28)),'black'],[U(cyl('x',215,10,4.2,h-36,h-30,18),...[...Array(7)].map((_,i)=>box(-35.4,-30.4,3.6,9.2,-.5,.5).rotate([0,16,0]).rotate([i*360/7,0,0]).translate([h,215,10]))),'dark']]);
S('hotend-fan-screw','בורג מאוורר ההוטאנד','Cooling Fan for Hotend screw','BT2*4',[[[h-27.6,232.4,22.6],[0,0,1]],[[h-24,198.6,22.6],[0,0,1]]],{parent:'hotend-fan-housing',code:'B00238'});
const fc=-40, duct=(g,r)=>{ const pr=(s)=>H(cyl('y',h+s*18,-18,8+r,194+g-r*0,211-g,16),cyl('y',h+s*21,8,7+r,188+g,205-g,16),cyl('y',h+s*19,23,5+r,185+g,194-g,16)); return U(cham('y',circ(h,fc,27.5+r,36),190+g,213-g,g?0:2.4),H(cyl('y',h-17,fc,9+r,191+g,212-g,16),cyl('y',h-18,-18,8+r,194+g,211-g,16)),H(cyl('y',h+17,fc,9+r,191+g,212-g,16),cyl('y',h+18,-18,8+r,194+g,211-g,16)),pr(1),pr(-1)); };
let pf=duct(0,0).subtract(duct(1.8,-1.8)).subtract(U(cyl('y',h,fc,15,205,220,28),bx(-24,-9,180,188,16,25).add(bx(9,24,180,188,16,25)))).subtract(bx(-12,12,180,216,-9.4,40)).add(bx(-12,12,196,210,-12.6,-10.6)).add(U(bx(-29,-26.2,199,213,-12,-3),bx(26.2,29,199,213,-12,-3)));
P('part-fan-duct','תעלת מאוורר קירור החלק','Part Cooling Fan duct',{d:[0,-1,0],k:22,src:['head','intro'],store:STORE.partfan,note:'מאוורר צנטריפוגלי 5015 עם שתי יציאות'},[[pf,'dark']]);
P('part-fan-impeller','מאיץ מאוורר החלק','Part Cooling Fan impeller',{d:[0,-1,0],k:23,parent:'part-fan-duct',basis:'est',store:STORE.partfan},[[U(cyl('y',h,fc,21,192.4,193.8,32),...[...Array(18)].map((_,i)=>box(14,21,193.6,204,-.5,.5).rotate([0,i*20,0]).translate([h,0,fc])),tube('y',h,fc,10.6,8.8,193.7,203,24)),'black']]);
P('part-fan-motor','מנוע מאוורר החלק','Part Cooling Fan motor',{d:[0,1,0],k:23,parent:'part-fan-duct',basis:'est',store:STORE.partfan},[[tube('y',h,fc,7.6,1.4,194.4,203.4,20),'copper'],[cyl('y',h,fc,1.2,193.9,204.4,10),'steel'],[cyl('y',h,fc,8.6,203.5,204.4,20),'pcb']]);
S('part-fan-screw-side','בורג צד של מאוורר החלק','Part Cooling Fan side screw','BT2*5',[[[h-29,208,-7.4],[-1,0,0]],[[h+29,208,-7.4],[1,0,0]]],{parent:'toolhead-block',code:'B00220',note:'בטבלה "3 או 2", בשלבים 2'});
S('part-fan-screw-rear','בורג אחורי של מאוורר החלק','Part Cooling Fan rear screw','BT2*5',[[[h+20,209,-59.4],[.32,0,-.95]]],{parent:'part-fan-duct',code:'B00219'});
P('part-fan-wire','כבל מאוורר החלק','Part Cooling Fan cable',{d:[1,0,0],k:5},[path([[h+22,206,-26],[h+28.6,214,-14],[h+29,240,-12],[h+27.6,256,-30],[h+12,259,-61]],1,{n:6}),'black']);
// ---- board and covers
ctx({asm:'head',step:st.cover,src:['head']});
const hd=(x0,x1,y0,y1)=>bx(x0,x1,y0,y1,-66.6,-61.75);
P('th-board','לוח ראש ההדפסה','TH Board',{d:[0,0,-1],k:4,store:STORE.thboard},[[rb(-21.8,21.8,256,300,-61.7,-60.1,2,0,'z').subtract(U(cyl('z',h-18,296,1.7,-70,-50),cyl('z',h+18,296,1.7,-70,-50),cyl('z',h-14,260,1.7,-70,-50),cyl('y',h,-48,5.6,250,310))),'pcb'],
  [U(hd(-20,-13,274,290),hd(-10,2,289,295),hd(-9,5,257.4,263)),'cream'],[U(hd(14,20,281,293),bx(-5,5,272,282,-63,-61.75),bx(-12,-8,268,274,-62.8,-61.75)),'chip'],[cyl('z',h+8,268,3.6,-69,-61.75,16).add(bx(5,13,290,298,-66,-61.75)),'zinc']]);
S('th-board-screw','בורג לוח הראש','TH Board screw','BT2*5',[[[h-18,296,-61.8],[0,0,-1]],[[h+18,296,-61.8],[0,0,-1]],[[h-14,260,-61.8],[0,0,-1]]],{parent:'th-board',code:'B00219',note:'בטבלה 2, בשלבים ובתמונה 3'});
S('coil-screw','בורג חוטי הסליל','Coil screw','M2*2.5',[[[h-6,266.4,-61.8],[0,0,-1]],[[h-1.4,266.4,-61.8],[0,0,-1]]],{parent:'th-board',code:'B00222',m:'zinc',head:'pan'});
P('th-rear-cover','מכסה אחורי של הראש','Toolhead Rear Cover',{d:[0,0,-1],k:12,store:STORE.rear},[[soft('z',rect(h-25,h+25,252,304,4),-74,-66.1,2.6,0).subtract(ext('z',rect(h-22.8,h+22.8,254.2,301.8,2.4),-71.8,-60)),'white']]);
P('th-side-cover-left','מכסה כבלים שמאלי','Cable cover (left)',{d:[-1,0,0],k:13},[[bx(-31.4,-29.9,244,257,-62,-4).add(bx(-30,-25.3,251.6,253,-62,-4)),'white']]);
P('th-side-cover-right','מכסה כבלים ימני','Cable cover (right)',{d:[1,0,0],k:13},[[bx(30.6,32.1,244,257,-62,-4).add(bx(25.3,30.7,251.6,253,-62,-4)),'white']]);
P('th-front-cover','מכסה קדמי של הראש','Toolhead Front Cover',{d:[0,0,1],k:44,store:STORE.front},[[soft('z',rect(h-27,h+27,223,291,5),12,31,0,2.4).subtract(U(ext('z',rect(h-25.4,h+25.4,224.6,289.4,3.6),0,29.2),cyl('z',h+6,262,12.6,20,40,32),bx(-28,28,220,226,0,22),bx(24,30,220,293,0,17))),'body'],[servo?ext('z',frontWord(h-17,231.6),31,31.15):bx(-14,20,232,236.4,31,31.15),'dark']]);
P('th-front-window','חלון שקוף במכסה הקדמי','Front cover window',{d:[0,0,1],k:46,basis:'photo',store:STORE.front},[[H(cyl('z',h+6,262,12.5,29.3,31.2,28),cyl('z',h+6,262,9,34,34.4,28)).subtract(H(cyl('z',h+6,262,11.6,28,30.4,28),cyl('z',h+6,262,8.4,33.2,33.6,28))),'clear']]);
P('usb-socket','תושבת מחבר ה-USB','USB cable head connector',{d:[0,1,0],k:14,store:STORE.usb},[[rb(-8.6,8.6,318.1,323.8,-56.6,-39.4,2.4,.8).subtract(U(cyl('y',h,-48,2,310,330,10),...[[-6.4,-54.4],[6.4,-54.4],[-6.4,-41.6],[6.4,-41.6]].map(([a,z])=>cyl('y',h+a,z,2,321.4,330,12)))),'black']]);
S('usb-socket-screw','בורג כבל ה-USB','USB Cable screw','BT2*8',[[-6.4,-54.4],[6.4,-54.4],[-6.4,-41.6],[6.4,-41.6]].map(([a,z])=>[[h+a,321.4,z],[0,1,0]]),{parent:'usb-socket',code:'B00255',specBasis:'est',note:'המדריך נותן קוד בלי מידה'});

// =============== extruder ===============
asm('ext','אקסטרודר');
ctx({asm:'ext',step:st.ext,src:['extr']});
const gx=h+6, gy=262, mx=h+2, my=280.8;
const rearS=CrossSection.union([rect(h-26,h+26,228,292,3),rect(h+20,h+36,222,246,4),circ(h-20,297,5,16),circ(h+20,297,5,16),rect(h-25,h-15,288,297),rect(h+15,h+25,288,297),rect(h-22,h-12,222,230,2)]);
let er=ext('z',rearS,-3.6,1).add(ext('z',rect(h-26,h+26,228,292,3).subtract(rect(h-23.8,h+23.8,230.2,289.8,2)),1,9)).subtract(U(cyl('z',mx,my,8.2,-9,9,24),cyl('z',gx,gy,5.05,-2,9,20),cyl('z',gx,gy,3,-9,9,14),bx(-4,4,226,231,4,20),bx(-3,3,286,295,6,20)));
er=er.subtract(bx(23,27,236,287,1.5,20));
P('extruder-rear','גוף אחורי של האקסטרודר','Extruder Rear Cover',{d:[0,0,0],k:0,store:STORE.extruder},[er,'body']);
P('extruder-insert','תבריג פליז באקסטרודר','Extruder brass insert',{d:[0,0,1],k:1,basis:'photo'},[tube('z',0,0,2.1,1.1,1,8.8,12).subtract(box(-3,3,-3,3,-1,1)),'gold'],[[-22,286],[22,286],[-22,234],[20,234]].map(([a,y])=>T(h+a,y,.02)));
let ef=ext('z',rect(h-26,h+26,228,292,3),17.6,20.4).add(ext('z',rect(h-26,h+26,228,292,3).subtract(rect(h-23.8,h+23.8,230.2,289.8,2)),9.1,17.7)).subtract(U(cyl('z',gx,gy,3.2,10,30,16),cyl('z',gx,gy,5.05,14,18.6,20),bx(-4,4,226,231,4,20),bx(-3,3,286,295,6,18),bx(23,27,236,287,1.5,30),cyl('z',h+15,281,3,10,30,16)));
if(servo) ef=ef.add(U([-1,1].flatMap(s=>[...Array(7)].map((_,i)=>box(h+(s>0?12:-24),h+(s>0?24:-12),262+i*3.6,263.4+i*3.6,20.3,23.4)))));
P('extruder-front','מכסה קדמי של האקסטרודר','Extruder Front Cover',{d:[0,0,1],k:24,store:STORE.extruder},[ef.add(U([[-22,286],[22,286],[-22,234],[20,234]].map(([a,y])=>cyl('z',h+a,y,2.6,9.2,18,12)))),'body']);
S('extruder-front-screw','בורג המכסה הקדמי','Extruder Front Cover screw','BT2.3*7',[[-22,286],[22,286],[-22,234],[20,234]].map(([a,y])=>[[h+a,y,20.4],[0,0,1]]),{parent:'extruder-front',code:'B00246',m:'zinc'});
if(!servo) P('extruder-label','מדבקת הוראות','Hotend removal label',{d:[0,0,1],k:27,src:['extr'],basis:'photo'},[[bx(-17,-1,244,284,20.45,20.6),'label'],[U(...[0,1,2,3].map(i=>bx(-15.6,-11.4,276-i*8,280-i*8,20.6,20.7)),...[0,1,2,3].map(i=>bx(-10,-3,277-i*8,278-i*8,20.6,20.7))),'chip']]);
if(servo){ canMotor('e-motor','מנוע סרוו A3508 של האקסטרודר','A3508 extruder servo motor',{asm:'ext',step:st.ext,src:['servo'],d:[0,0,-1],k:2,note:'מנוע עגול ושטוח במקום מנוע הצעד של ה-A1; הפנים מוערך'},mat(T(mx,my,-3.8),RX(PI/2)),{r:17.4,len:21,shaft:11,sr:1.7,m:'black'}); P('e-motor-cable','כבל שטוח של מנוע הסרוו','Servo motor flat cable',{d:[0,0,-1],k:9,src:['servo']},[U(box(mx-7,mx+7,258,264,-25.3,-24.9),box(mx-7,mx+7,258,258.4,-58,-24.9)),'chip']); }
else motor('e-motor','מנוע האקסטרודר','Extruder Motor',{asm:'ext',step:st.ext,src:['extr'],d:[0,0,-1],k:2},mat(T(mx,my,-3.8),RX(PI/2)),{len:32,shaft:11,size:28,store:'https://www.3djake.com/bambu-lab/extruder-motor'});
if(!servo) S('e-motor-screw','בורג מנוע האקסטרודר','Extruder Motor screw','M2.5*5',[[-10.3,-10.3],[10.3,-10.3],[-10.3,8],[10.3,8]].map(([a,b])=>[[mx+a,my+b,1],[0,0,1]]),{d:[0,0,1],k:6,parent:null,code:'B00202',m:'zinc',head:'pan'});
if(servo) S('e-motor-screw','בורג מנוע הסרוו','Servo motor screw','M2.5*5',[[-12.4,-3],[12.4,3],[3,-12.4]].map(([a,b])=>[[mx+a,my+b,1],[0,0,1]]),{d:[0,0,1],k:6,parent:null,src:['servo'],basis:'est',m:'zinc',head:'pan'});
P('e-pinion','גלגל שיניים של המנוע','Motor pinion',{d:[0,0,1],k:7,basis:'photo'},[gear('z',mx,my,4.4,9,1.6,8.6,1.7,1.2),'gold']);
P('e-drive-gear','גלגל שיניים גדול','Extruder drive gear',{d:[0,0,1],k:9,store:STORE.gears},[[gear('z',gx,gy,15.6,44,3.4,8.2,2.05,1),'yellow'],[gear('z',gx,gy,5.2,20,8.3,15,2.05,.6),'blackox']]);
P('e-drive-shaft','ציר גלגל ההנעה','Drive gear shaft',{d:[0,0,1],k:16,store:STORE.gears},[cyl('z',gx,gy,2,-2,26,14,.4),'steel']);
P('e-bearing','מסב האקסטרודר','Extruder bearing',{d:[0,0,1],k:18,basis:'photo',store:STORE.gears},bearing(5,2.05,3),[mat(T(gx,gy,1),RX(-PI/2)),mat(T(gx,gy,18.4),RX(-PI/2))].map((m,i)=>mat(T(gx,gy,i?15.3:-1.9),RX(PI/2))));
const idl=U(rb(-22,-3.6,238,284,4,8,2,.4,'z'),rb(-22,-3.6,238,284,14.6,17.4,2,.4,'z'),rb(-22,-14,238,284,7.9,14.7,2,0,'z')).subtract(U(cyl('z',h-6,gy,1.55,0,20,12),cyl('z',h-18,242,1.6,0,20,12),cyl('z',gx,gy,5.7,8.2,20,24),cyl('z',gx,gy,16,0,8.1,32),bx(-2.3,2.3,230,290,8,16)));
P('e-idler-arm','זרוע גלגל הלחיצה','Extruder Idler Lever',{d:[-.3,0,1],k:12,src:['extr','gloss'],store:STORE.gears},[idl,'body']);
P('e-idler-gear','גלגל לחיצה','Extruder driven (idler) gear',{d:[-.3,0,1],k:14,store:STORE.gears},[gear('z',h-6.2,gy,5,20,8.3,14.4,1.55,.6),'blackox']);
P('e-idler-pin','פין גלגל הלחיצה','Idler pin',{d:[-.3,0,1],k:15,basis:'est'},[cyl('z',h-6,gy,1.5,4,17.2,12),'steel']);
P('e-idler-pivot','ציר זרוע הלחיצה','Idler arm pivot pin',{d:[0,0,1],k:16,basis:'photo'},[cyl('z',h-18,242,1.5,1,17.4,12),'steel']);
P('e-spring','קפיץ האקסטרודר','Extrusion spring',{d:[-1,0,0],k:13,store:STORE.screws,spec:'0.9*11',note:'המידה מדף ערכת הברגים'},[spring('x',277,11.2,3,.45,h-32.6,h-22.3,5),'zinc']);
P('e-spring-cap','כובע מתכת לקפיץ','Metal spring cap',{d:[-1,0,0],k:14},[cyl('x',277,11.2,3.4,h-34.2,h-32.8,18),'zinc']);
S('e-tension-screw','בורג לחץ האקסטרודר','Extruder Driven Wheel screw','M3*11',[[[h-45.4,277,11.2],[-1,0,0]]],{parent:null,d:[-1,0,0],k:15,code:'B00276',m:'zinc'});
P('e-knob','גלגל סיבוב','Rotating wheel',{d:[0,0,1],k:32},[[U(cyl('z',gx,gy,3.4,22,25,16),gear('z',gx,gy,9,5,24,27,0,2.6)).subtract(cyl('z',gx,gy,2.05,20,26.1,12)),'dark'],[U(cyl('z',gx,gy,2,27.02,27.5,12),...[...Array(5)].map((_,i)=>{const a=i/5*2*PI+.9;return cyl('z',gx+6.4*Math.cos(a),gy+6.4*Math.sin(a),1.3,27.02,27.5,10);})),'orange']]);
P('press-block','בלוק לחיצת פילמנט','Filament Press Block',{d:[0,0,1],k:26},[rb(-9,9,231,241,20.5,23,1.4,.4,'z'),'body']);
S('press-block-screw','בורג בלוק הלחיצה','Filament Tension Block screw','BT2*8',[[[h-6,236,23],[0,0,1]],[[h+6,236,23],[0,0,1]]],{parent:'press-block',code:'B00248'});
// cutter
P('cutter-pivot','פין ציר הידית','Lever pivot pin',{d:[0,0,1],k:2,basis:'photo'},[cyl('z',h+30,234,1.9,1,14.6,12,.3),'steel']);
P('cutter-spring','קפיץ ידית החיתוך','Filament Cutter Lever spring',{d:[1,0,1],k:20,store:STORE.lever},[[spring('z',h+30,234,3.1,.4,1.2,4.6,3),'zinc']]);
P('cutter-lever','ידית חיתוך הפילמנט','Filament Cutter Lever',{d:[1,0,0],k:22,store:STORE.lever},[[U(H(cyl('z',h+30,234,5,4.8,11.8,18),cyl('z',h+31.4,262,3.4,4.8,11.8,14)),H(cyl('z',h+31.4,262,3.4,4.8,11.8,14),cyl('z',h+30.6,286,3,4.8,11.8,14)),bx(9,30,229.4,231.4,8.4,10.8)).subtract(U(cyl('z',h+30,234,2,0,20,14),H(cyl('z',h+31.4,250,1.6,10,20,10),cyl('z',h+31.2,280,1.4,10,20,10)))),'body']]);
P('cutter-washer','דסקית הידית','Lever washer',{d:[1,0,1],k:23,store:STORE.lever},[tube('z',h+30,234,3.4,1.95,12,12.8,18),'zinc']);
P('cutter-eclip','טבעת E','E-type retaining clip',{d:[1,0,1],k:24,store:STORE.lever},[tube('z',h+30,234,3,1.6,13,13.7,18).subtract(box(h+28.8,h+31.2,236,240,12,15)),'blackox']);
P('cutter-blade','סכין חיתוך','Replacement filament cutter',{d:[-.4,-1,0],k:20,store:STORE.cutter},[ext('z',cs([[h+2.4,226.6],[h+9,226.6],[h+9,229.2],[h+5,229.2]]),8.6,10.6),'zinc']);
S('cutter-lever-screw','בורג ידית החיתוך','Filament Cutter Lever screw','BT2.6*14',[[[h+24.6,226,8.6],[0,0,1]]],{d:[0,0,1],k:28,parent:null,code:'B00205'});
// mount screws
S('extruder-mount-upper','בורג עליון של האקסטרודר','Extruder upper screw','BT3*12',[[[h-20,297,1],[0,0,1]],[[h+20,297,1],[0,0,1]]],{d:[0,0,1],k:4,parent:null,src:['head'],code:'B00206'});
S('extruder-mount-lower','בורג תחתון של האקסטרודר','Extruder lower screw','BT2.3*7',[[[h-17,225,1],[0,0,1]],[[h+24,228,1],[0,0,1]]],{d:[0,0,1],k:4,parent:null,src:['head'],code:'B00246'});
// force/eddy coil
P('head-eddy-coil','סליל זרמי ערבולת','Eddy current coil',{d:[0,-1,0],k:22,src:['head','intro']},[[tube('y',h,NZ,7,4.6,224.6,226.4,24),'copper'],[path([[h-6.6,225.4,NZ-2],[h-24,226,-1],[h-28.8,236,-6],[h-28.4,250,-24],[h-20,258,-60]],.8,{n:6}),'black']]);
// hub
ctx({asm:'ext',step:st.ext,src:['extr']});
P('feeding-bracket','תושבת הזנה','Feeding Bracket (filament sensor base)',{d:[0,1,0],k:30,store:'https://www.3djake.com/bambu-lab/filament-sensor-base'},[rb(-13,13,292.2,295,2,20.4,2,.3).add(rb(-9,9,295,304,3.4,20,3,.4)).subtract(U(cyl('y',h,NZ,6.4,296.4,310,20),cyl('y',h,NZ,1.3,280,310,10))),'body']);
S('feeding-bracket-screw','בורג תושבת ההזנה','Feeding Bracket screw','BT2.6*5',[[[h-11,295,4.6],[0,1,0]],[[h+11,295,4.6],[0,1,0]]],{parent:'feeding-bracket',code:'B00204',m:'zinc'});
P('filament-sensor','חיישן פילמנט','Filament Sensor (Hall board)',{d:[0,1,0],k:28,store:STORE.sensor},[[rb(-9,9,290.4,291.4,5,18,1,0).subtract(cyl('y',h,NZ,1.6,280,300,10)),'pcb'],[bx(3,6,289.5,290.38,9,13),'chip']]);
S('filament-sensor-screw','בורג חיישן הפילמנט','Filament Sensor screw','BT2*5',[[[h-7,290.4,7],[0,-1,0]],[[h+7,290.4,16.4],[0,-1,0]]],{parent:'filament-sensor',code:'B0017'});
P('sensor-ribbon','כבל שטוח של החיישן','Filament sensor FPC cable',{d:[0,1,0],k:29,store:STORE.sensor,src:['head','extr']},[U(bx(9.1,15,290.6,290.9,6,12),bx(11,15,290.6,308.4,5.7,6),bx(11,15,308.1,308.4,-64.6,6),bx(11,15,292,308.4,-64.9,-64.6)),'chip']);
P('hub-spring','קפיץ מפצל הפילמנט','Filament Hub spring',{d:[0,1,0],k:32},[spring('y',h,NZ,4.8,.45,296.5,304,4.5,6),'zinc']);
P('hub-magnet','מגנט במפצל','Buffer magnet',{d:[0,1,0],k:33,basis:'doc',src:['intro','extr']},[tube('y',h,NZ,3.4,1.4,300.4,303.4,16).translate([0,0,0]),'magnet']);
P('hub-cap','טבעת מפצל הפילמנט','Filament Hub Cap',{d:[0,1,0],k:34,store:STORE.hub},[rb(-10.6,10.6,304.2,307.4,2.4,22,3.4,.4).subtract(cyl('y',h,NZ,7,300,310,24)),'body']);
const hubPos=[[-4.6,-4.6],[4.6,-4.6],[-4.6,4.6],[4.6,4.6]];
P('filament-hub','מפצל פילמנט 4 ל-1','Filament Hub',{d:[0,1,0],k:36,store:STORE.hub},[soft('y',rect(h-10.6,h+10.6,NZ-10.6,NZ+10.6,5),310,346,1,1.6).add(cyl('y',h,NZ,6.6,304.3,311,24)).subtract(U(...hubPos.map(([a,b])=>H(sph(h,306,NZ,1.4,8),sph(h+a,327,NZ+b,1.5,8))),...hubPos.map(([a,b])=>cyl('y',h+a,NZ+b,2.15,326,340.1,14)),...hubPos.map(([a,b])=>cyl('y',h+a,NZ+b,3.85,340,350,16)),cyl('y',h,NZ,1.4,300,308,8))),'body']);
P('hub-coupler','מחבר צינור במפצל','Hub tube coupler',{d:[0,1,0],k:38,basis:'photo',store:STORE.hub},[tube('y',0,0,3.8,2.1,340.3,348.4,16).add(tube('y',0,0,4.2,2.1,347.4,349,16)),'black'],hubPos.map(([a,b])=>T(h+a,0,NZ+b)));
return {hubPos,NZ};
}
// ===================== frame and Z axis =====================
// G: out,cw = outer half width and width of a column, cz=[rear,front], top = beam underside, H = total height, xb = beam centre height,
//    zr = rear face of the X beam (world), mot=[x,z] Z motor, tongue=[x0,x1,z1], st = step numbers
export function frame(G){
  const {out,cw,cz:[c0,c1],top,H:HH,xb,zr,mot,tongue,st,src}=G; const zc=(c0+c1)/2, dz=(c1-c0)/2, xi=out-cw, xc=out-cw/2, hw=cw/2;
  const COL=[T(xc,0,zc),mat(T(-xc,0,zc),RY(PI))]; const LS=-hw+14.5, {r:ROD,R:RB,at:RAT}=G.rod||{r:5,R:9.5,at:21}, RD=hw-RAT; // lead screw and guide rod, measured from the column's middle
  asm('frame','שלד וציר Z');
  // ---- lower beam and boots
  ctx({asm:'frame',step:st.beam,src:src.frame});
  const bx=xi+2;
  let bt=box(-bx,bx,17,18.4,c0-6,c1+6).add(U(box(-bx,bx,6,17.1,c0-6,c0-4.6),box(-bx,bx,6,17.1,c1+4.6,c1+6),box(-bx,bx,6,7.4,c0-5,c0+1),box(-bx,bx,6,7.4,c1-1,c1+5)));
  bt=bt.add(ribs('y',[[[-bx+20,zc],[-bx+50,zc],9],G.tall?[[20,zc],[60,zc],9]:[[bx-55,zc],[bx-30,zc],9]],18.3,19.6)).subtract(U(...[-90,-60,60].map(x=>box(x-7,x+7,16,20,c0+8,c0+16)),cyl('y',mot[0]+16,zc+4,3,10,25),cyl('y',mot[0]+16,zc+16,3,10,25)));
  P('beam-channel','קורת הבסיס','Printer Frame lower beam',{d:[0,0,0],k:0,basis:'photo'},[bt,'zinc']);
  const sl=(i=0)=>CrossSection.union([rect(-hw-1.5+i,hw+1.5-i,-dz-3+i,dz+3-i,3),rect(0,hw+1.5-i,-dz-3+i,dz+3-i,17-i,28)]);
  let boot=ext('y',sl(0),1.5,G.bootH||57).subtract(U(ext('y',sl(2.4),-1,17),ext('y',rect(-hw-3,0,-9,9),17,99),ext('y',colO(.25),17.05,99)));
  boot=U(boot.subtract(box(-hw-9,-hw+3.5,-1,17.05,-dz-.5,dz+.5)),...[[hw-7.4,15],[hw-7.4,-15],[-hw+15,15],[-hw+15,-15]].map(([x,z])=>cyl('y',x,z,4.6,5.6,17.5,16)),tube('y',RD,0,9.5,7.6,5.6,17.4,20),...[0,60,120,180,240,300].map(a=>box(9.5,30,6,17.2,-.8,.8).rotate([0,a,0]).translate([RD,0,0]).intersect(ext('y',sl(1),5,18)))).subtract(U(cyl('y',LS,0,12.6,-1,17,28),...[-7,7].map(z=>box(hw-1,hw+4,22,46,z-1.2,z+1.2)),...[[hw-7.4,15],[hw-7.4,-15],[-hw+15,15],[-hw+15,-15]].map(([x,z])=>cyl('y',x,z,1.7,0,60,12))));
  P('z-boot','מגף העמוד','Z-axis column base',{d:[0,-1,0],k:14,basis:'photo'},[boot,'dark'],COL);
  // ---- columns
  ctx({asm:'frame',step:st.col,src:src.frame});
  function colO(i=0){ return CrossSection.union([rect(-hw+1-i,hw-1.5+i,-dz-i,dz+i,3),rect(-2,hw-1.5+i,-dz-i,dz+i,15+i,28)]); }
  const inner=CrossSection.union([rect(-hw+3.4,hw-4,-dz+2.4,dz-2.4,2.5),rect(-2,hw-4,-dz+2.4,dz-2.4,12.5,28)]);
  const bosses=[[hw-7.4,15],[hw-7.4,-15],[-hw+15,15],[-hw+15,-15]];
  let cS=colO().subtract(inner).add(CrossSection.union([...bosses.map(([x,z])=>circ(x,z,4.3,16)),...bosses.map(([x,z])=>rect(x-1.1,x+1.1,z>0?z:-dz+.5,z>0?dz-.5:z)),rect(-hw+3,-hw+6,-dz+1,-11.5),rect(-hw+3,-hw+6,11.5,dz-1)])).intersect(colO()).subtract(CrossSection.union([rect(-hw-5,-hw+7,-8.6,8.6),...bosses.map(([x,z])=>circ(x,z,1.35,10))]));
  P('z-column','עמוד Z','Z-axis column',{d:[1,0,0],local:true,k:9.5,basis:'photo',note:'פרופיל אלומיניום; מבנה הדופן הפנימי מוערך'},[ext('y',cS,17.1,top),G.colMat||'alu'],COL);
  P('lead-screw','בורג הנעה Z','Z lead screw',{d:[0,0,1],k:5,basis:'doc',src:src.lead},[leadScrew(4,5,top-6,{p:4.2,e0:21,e1:3,re:2.9}),'steel'],COL.map(m=>mat(m,T(LS,0,0))));
  P('lead-bearing','מסב בורג ההנעה','Lead screw bearing',{d:[0,-1,0],k:6,basis:'photo',src:src.lead},bearing(8,2.95,5),COL.map(m=>mat(m,T(LS,19,0))));
  P('lead-flange','תושבת מסב בורג ההנעה','Lead screw bearing holder',{d:[0,-1,0],k:7,basis:'photo',src:src.lead},[ext('y',CrossSection.hull([circ(LS,0,11,24),circ(LS+3,13,4,12),circ(LS+3,-13,4,12)]).intersect(inner.offset(-.3)),17.2,25).subtract(U(...bosses.map(([x,z])=>cyl('y',x,z,4.5,10,30,16)),cyl('y',LS,0,8.05,18.9,26,24),cyl('y',LS,0,4.6,10,30,20))),'alu'],COL);
  S('lead-fix-screw','בורג קיבוע של בורג ההנעה','Lead screw fixing screw','M2.5*8',COL.flatMap(m=>[13,-13].map(z=>{const v=new THREE.Vector3(LS+3,17.2,z).applyMatrix4(m); return [v.toArray(),[0,-1,0]];})),{parent:'lead-flange',src:src.lead,specBasis:'est',m:'zinc',note:'המדריך מוציא 2 ברגים לכל בורג הנעה עם מפתח 1.5, בלי מידה'});
  P('z-rod','מוט מוביל Z','Z guide rod',{d:[0,0,1],k:4,src:src.intro,note:'המבוא מתאר מוטות מוביל ומסבים לינאריים; המידות מוערכות'},[cyl('y',RD,0,ROD,19,top-4,18,.6),'steel'],COL);
  P('z-rod-clamp','תושבת מוט מוביל','Guide rod holder',{d:[0,0,1],k:8,parent:'z-rod',basis:'est',src:src.intro},[tube('y',RD,0,ROD+2.5,ROD+.02,20,30,20),'alu'],[...COL,...COL.map(m=>mat(m,T(0,top-38,0)))]);
  // ---- sliders
  ctx({asm:'frame',step:st.slider,src:src.xaxis});
  const y0=xb, bw=44; P('z-lin-bearing','מסב לינארי Z','Z linear bearing',{d:[0,0,-1],k:10,src:src.intro,basis:'doc',qtyBasis:'est'},linBearing(RB,ROD+.02,28),COL.flatMap(m=>[mat(m,T(RD,y0+16,0)),mat(m,T(RD,y0-16,0))]));
  P('lead-nut','אום בורג ההנעה','Lead screw nut',{d:[0,0,-1],k:11,src:src.intro},[tube('y',LS,0,5.2,4.1,y0-22,y0-9,18).add(tube('y',LS,0,9.6,4.1,y0-24.9,y0-22,22)),'gold'],COL);
  // slider: a core inside the column, a neck through the slot and the open bracket that carries the X beam
  const zl=zr-zc; // rear of the beam, measured from the column's middle
  const core=U(rbox(RD-RB-1.9,RD+RB+1.9,y0-31,y0+31,-RB-2.9,RB+2.9,3,.5),box(LS+4,RD-8,y0-21.8,y0+22,-7.4,7.4),box(LS-1,LS+8,y0-21.8,y0+22,-7.4,7.4),box(-hw-6,LS+2,y0-21.8,y0+22,-7.4,7.4)).subtract(U(cyl('y',RD,0,RB+.05,y0-40,y0+40,28),cyl('y',LS,0,5.3,y0-40,y0+40,20)));
  const br=U(box(-hw-7,-hw-3,y0-22,y0+22,-10,zl-.1),box(-hw-bw,-hw-1,y0-22,y0+22,zl-4,zl-.1),ext('y',cs([[-hw-6.5,-10],[-hw-3,-10],[-hw-bw+6,zl-2],[-hw-bw+1,zl-2]]),y0-22,y0+22)).subtract(U(box(-hw-5.4,-hw-2,y0-23,y0-22.5,0,1)));
  const sG=U(core,br);
  P('z-slider-right','עגלת Z ימנית','Z slider (right)',{d:[0,0,-1],k:9,basis:'photo'},[sG,'alu'],[COL[0]]);
  P('z-slider-left','עגלת Z שמאלית','Z slider (left)',{d:[0,0,-1],k:9,basis:'photo'},[mx(sG),'alu'],[T(-xc,0,zc)]);
  S('lead-nut-screw','בורג אום ההנעה','Lead nut screw','M2.5*8',[1,-1].flatMap(s=>[-6.6,6.6].map(z=>[[s*(xc+LS)-0,y0-24.9,zc+z],[0,-1,0]])),{parent:'lead-nut',basis:'est',m:'zinc'});
  for(const [n,s,h] of [['right',1,'ימנית'],['left',-1,'שמאלית']]){
    P('z-label-'+n,`תווית אזהרה, עגלה ${h}`,`Warning label (${n})`,{d:[-s*.5,0,-1],k:30,basis:'photo'},[[(()=>{ const a=[-hw-6.5,-10],b=[-hw-bw+1,zl-2], dx=b[0]-a[0],dz_=b[1]-a[1],L=Math.hypot(dx,dz_),nx=dz_/L,nz=-dx/L; const q=(t,o)=>[a[0]+dx*t-Math.abs(nx)*o*1,a[1]+dz_*t-Math.abs(nz)*o]; const g=ext('y',cs([q(.36,.05),q(.72,.05),q(.72,.25),q(.36,.25)]),y0-9,y0+10); return s>0?g:mx(g); })(),'orange']],[s>0?COL[0]:T(-xc,0,zc)]);
    P('x-pin-'+n,`פין מיקום של ציר X (${n==='right'?'ימין':'שמאל'})`,`X-axis locating pin (${n})`,{d:[0,0,1],k:20,basis:'doc'},[cyl('z',s*(xi-bw+12),y0+13,1.9,zr-4,zr+2.4,12,.3),'steel']);
  }
  S('x-mount-screw','בורג חיבור ציר X','X-axis mounting screw',G.xMount.spec,[1,-1].flatMap(s=>[[[s*(xi-9),y0+13,zr-4],[0,0,-1]],[[s*(xi-9),y0-13,zr-4],[0,0,-1]],[[s*(xi-bw+9),y0,zr-4],[0,0,-1]]]),{parent:'x-beam',access:14,step:st.x,...G.xMount.o});
  // ---- top beam
  ctx({asm:'frame',step:st.top,src:src.frame});
  const tz=dz-2, tb=xi+17; const bS=rect(-tz,tz,top,HH,4,16).subtract(CrossSection.union([rect(-tz+2,-1,top+2,HH-2,2.5),rect(1,tz-2,top+2,HH-2,2.5)])); // u=z v=y
  P('top-beam','קורה עליונה','Top beam',{d:[0,1,0],k:19,basis:'photo'},[ext('x',bS,-tb,tb).translate([0,0,zc]),G.colMat||'alu']);
  P('top-joint','מחבר פינה עליון','Upper corner joint',{d:[0,1,0],k:18,basis:'est'},[U(ext('y',rect(-hw+17.4,hw-5,-dz+3,dz-3,6),top,top+3.4),box(-hw+1,-hw+19,top+2.3,HH-2.4,-tz+2.3,-1.3),box(-hw+1,-hw+19,top+2.3,HH-2.4,1.3,tz-2.3)).subtract(U(...bosses.map(([x,z])=>cyl('y',x,z,1.7,top-1,top+5,10)))),'alu'],COL);
  S('top-joint-screw','בורג מחבר הפינה','Upper corner joint screw','M3*12',[1,-1].flatMap(s=>bosses.filter(b=>b[0]>0).map(([x,z])=>[[s*(xc+x),top+3.4,zc+z],[0,1,0]])),{parent:'top-joint',basis:'est'});
  S('top-beam-screw','בורג הקורה העליונה','Top beam screw','M3*8',[1,-1].flatMap(s=>[-8,8].map(z=>[[s*(tb-7),HH,zc+z],[0,1,0]])),{parent:'top-beam',basis:'photo',specBasis:'est',access:.1,head:'flat',m:'zinc'});
  const tcS=CrossSection.union([rect(-hw+17.2,8,-dz-.6,dz+.6,1),rect(-hw+17.2,hw-1,-dz-.6,dz+.6,15,28)]);
  P('z-top-cover','מכסה עליון של העמוד','Z-axis Top Cover',{d:[0,1,0],k:22,parent:'z-column',src:src.frame},[soft('y',tcS.hull(),top+.1,HH+.4,0,5).subtract(soft('y',tcS.hull().offset(-2),top-1,HH-1.8,0,4)).subtract(box(-hw+15,-hw+20,top-1,HH-2.2,-tz+.5,tz-.5)).add(U(box(-hw+12.2,-hw+17.4,HH-6,HH-4.4,-6,6))),'dark'],COL);
  // ---- Z belt, motor and tensioner
  ctx({asm:'frame',step:st.zdrive,src:src.frame});
  const lx=xc+LS, [mxx,mz]=mot, ix=mxx+15, iz=zc+3;
  P('z-pulley','גלגל רצועה של בורג ההנעה','Lead screw pulley',{d:[0,-1,0],k:20,src:src.lead},[[U(gear('y',0,0,8,25,7,14,2.92,.8),tube('y',0,0,10.5,2.92,14,15.4,28)),'black'],[tube('y',0,0,10.5,4,5.6,6.95,28),'anod']],[T(lx,0,zc),T(-lx,0,zc)]);
  S('z-pulley-screw','בורג גלגל הרצועה','Lead screw pulley screw','M4*8',[[[lx,5.4,zc],[0,-1,0]],[[-lx,5.4,zc],[0,-1,0]]],{parent:'z-pulley',head:'pan',basis:'photo',specBasis:'est',src:src.lead});
  const zb=beltLoop('y',[[-lx,zc,8.7,1],[ix,iz,6.9,1],[mxx,mz,6.7,-1],[lx,zc,8.7,1]].map(([x,z,r,s])=>[x,-z,r,s]),1.4,7.6,13.4);
  P('z-belt','רצועת Z','Z Belt',{d:[0,-1,0],k:26},[zb.scale([1,1,-1]),'rubber']);
  const pl=U(ext('y',rect(mxx-24,mxx+24,mz-23,c0-4.7,3),17,18.4),box(mxx-24,mxx-22.6,18.3,30,mz-14,c0-4.7),box(mxx+22.6,mxx+24,18.3,30,mz-14,c0-4.7)).subtract(cyl('y',mxx,mz,11.2,10,25,32));
  P('z-motor-plate','תושבת מנוע Z','Z motor plate',{d:[0,-1,0],k:12,basis:'photo'},[pl,'zinc']);
  motor('z-motor','מנוע Z','Z Motor',{asm:'frame',step:st.zdrive,src:src.frame,d:[0,-1,0],k:21},mat(T(mxx,18.45,mz),RX(PI)),{len:38,shaft:13.4,pulley:[3.4,11.8,6]});
  // the motor leaves upwards, away from the belt
  for(const p of parts) if(p.id.startsWith('z-motor-')&&!/plate|pulley/.test(p.id)&&p.kind!=='screw'){ p.d=[0,1,0]; }
  S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*5',[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[[mxx+a*15.5,17,mz+b*15.5],[0,-1,0]]),{parent:'z-motor-plate',...G.zMotorScrew});
  // tensioner: body screwed under the beam, sliding fork with the idler, spring
  const tx=ix-10;
  P('z-tensioner','גוף מותחן Z','Z-Axis Tensioner',{d:[0,-1,0],k:23,store:G.store?.ztens},[U(box(tx-34,tx+14,14.9,16.9,iz-17,iz+17).subtract(U(box(tx-30,tx+4,10,20,iz-12,iz-7),box(tx-20,tx-4,10,20,iz+8,iz+13))),cyl('x',10.6,iz,5,tx-58,tx-16,24),...[[tx-28,-14],[tx+9,-14],[tx-28,14]].map(([x,z])=>cyl('y',x,iz+z,4.2,11,16.9,16)),box(tx-34,tx-16,12,16,iz-4,iz+4)).subtract(cyl('x',10.6,iz,3.6,tx-50,tx-10,16)),'dark']);
  S('z-tensioner-screw','בורג מותחן Z','Z-Axis Tensioner screw','ST3*10',[[tx-28,-14],[tx+9,-14],[tx-28,14]].map(([x,z])=>[[x,11,iz+z],[0,-1,0]]),{parent:'z-tensioner',...G.zTensScrew});
  P('z-tension-fork','מזלג המותחן','Tensioner fork',{d:[0,-1,0],k:25,parent:'z-tensioner',basis:'photo'},[U(H(cyl('y',ix,iz,8.2,5.75,6.6,28),box(tx-14,tx-6,5.75,6.6,iz-5.4,iz+5.4)),box(tx-14,tx-6,5.75,14.8,iz-5.4,iz+5.4),H(cyl('y',ix,iz,5,14,14.8,20),box(tx-14,tx-6,14,14.8,iz-5,iz+5)),cyl('x',10.4,iz,3.4,tx-46,tx-13,16)),'dark']);
  P('z-tension-spring','קפיץ מותחן Z','Tensioner spring',{d:[0,-1,0],k:24,parent:'z-tensioner',basis:'photo'},[spring('x',10.4,iz,4.4,.6,tx-15.8,tx-14.05,1.2),'zinc']);
  P('z-idler','גלגלת מותחן Z','Tensioner idler',{d:[0,-1,0],k:27,parent:'z-tensioner',basis:'photo'},[U(tube('y',ix,iz,6.1,2.05,7.4,13.6,28),tube('y',ix,iz,8,2.05,6.7,7.4,28),tube('y',ix,iz,8,2.05,13.4,13.95,28)),'zinc']);
  P('z-idler-pin','פין גלגלת המותחן','Tensioner idler pin',{d:[0,-1,0],k:28,parent:'z-tensioner',basis:'photo'},[cyl('y',ix,iz,2,5.75,14.8,14,.2),'steel']);
  P('z-tension-washer','דסקית מניעת סיבוב','Anti-rotation washer',{d:[0,1,0],k:30},[box(-4.4,4.4,18.45,19.6,-4.4,4.4).subtract(cyl('y',0,0,1.7,10,30,12)),'zinc'],[4,16].map(z=>T(mxx+16,0,zc+z)));
  S('z-tension-screw','בורג מתיחת Z','Z belt tension screw','BT3*10',[4,16].map(z=>[[mxx+16,19.6,zc+z],[0,1,0]]),{parent:'z-tension-washer',...G.zAdjScrew});
  // ---- plates under the machine
  ctx({asm:'frame',step:st.plates,src:src.frame});
  if(!G.tall){
  const [t0,t1,tz1]=tongue, tm=(t0+t1)/2;
  let tp=ext('y',rect(t0,t1,c1+6.1,tz1,3),17,18.4).add(U(box(t0,t0+1.4,5.4,20,c1+6.1,tz1),box(t1-1.4,t1,5.4,20,c1+6.1,tz1),box(t0,t1,5.4,17.1,tz1-1.4,tz1),ribs('y',[[[t0+22,c1+24],[tm-14,c1+60],5],[[tm-14,c1+24],[t0+22,c1+60],5],[[tm+14,c1+24],[t1-22,c1+60],5],[[t1-22,c1+24],[tm+14,c1+60],5]],18.3,19.3),box(t0,t1,18.41,19.8,c0-2,c1+6.1).subtract(U(box(t0+22,t1-22,18,21,c0-3,c1-6)))));
  P('reinforce-top','לוחית חיזוק עליונה','Reinforcing sheet metal (upper)',{d:[0,1,.5],k:32,basis:'doc'},[tp,'zinc']);
  let tl=ext('y',rect(t0,t1,c1+6.1,tz1,3),4,5.3).add(U(ribs('y',[-1,0,1].map(i=>[[tm+i*(t1-t0)*.28,c1+16],[tm+i*(t1-t0)*.28,tz1-16],5]),5.2,6.2),box(t0,t1,5.2,5.9,c1+.5,c1+6.2)));
  P('reinforce-bottom','לוחית חיזוק תחתונה','Reinforcing sheet metal (lower)',{d:[0,-1,.5],k:33,basis:'photo'},[tl,'zinc']);
  S('reinforce-screw','בורג לוחית החיזוק','Reinforcing sheet metal screw','ST3*4.5',[t0+6,t1-6].flatMap(x=>[[[x,19.8,c1-3],[0,1,0]],[[x,19.8,c0+8],[0,1,0]]]).concat([t0,t1].flatMap(x=>{const s=x<tm?-1:1; return [[[x,12.4,tz1-20],[s,0,0]],[[x,12.4,c1+20],[s,0,0]]];})),{parent:'reinforce-top',...G.reinfScrew,note:'8 סביב הלוחית; המיקום המדויק לפי התמונות'});
  const we=out-2.6, cvS=CrossSection.union([rect(-we,we,c0+2,c1-2,17,28),rect(-xi+12,xi-12,c0-6,c1+6,3)]);
  P('beam-cover','לוחית תחתונה של ציר Z','Metal base plate (Z-axis cover)',{d:[0,-1,0],k:40},[ext('y',cvS,4,5.3).add(ribs('y',[[[-xi+40,c0+10],[xi-40,c0+10],4],[[-xi+60,c1-10],[xi-50,c1-10],4],[[-60,c0+10],[-34,c1-10],4],[[34,c0+10],[60,c1-10],4]],5.2,5.7)).subtract(cyl('y',900,0,1,0,1)),'zinc']);
  S('column-screw','בורג עמוד Z','Z-axis column screw','M3*18',[1,-1].flatMap(s=>bosses.map(([x,z])=>[[s*(xc+x),4,zc+z],[0,-1,0]])),{parent:'beam-cover',...G.colScrew});
  S('base-plate-screw','בורג קצר בלוחית התחתונה','Metal base plate short screw','ST3*4.5',[[-xi+22,c0-3.2],[tm,c0-3.2],[xi-22,c0-3.2],[-xi+24,c1+2.6]].map(([x,z])=>[[x,4,z],[0,-1,0]]),{parent:'beam-cover',...G.plateScrew});
  S('reinforce-bottom-screw','בורג תחתון בלוחית החיזוק','Reinforcing sheet metal bottom screw','ST3*8',[t0+8,tm,t1-8].map(x=>[[x,4,c1+3.4],[0,-1,0]]),{parent:'beam-cover',...G.reinfBottom});
  ctx({asm:'frame',step:st.feet,src:src.feet});
  P('z-foot','רגלית גומי תחת העמוד','Column rubber foot',{d:[0,-1,0],k:44,basis:'photo'},[ext('y',stad([0,-12],[0,12],5.6),.4,3.95),'rubber'],[T(out-12,0,zc),T(-out+12,0,zc)]);
  P('tongue-foot','רגלית גומי בלוחית החיזוק','Reinforcing plate rubber foot',{d:[0,-1,0],k:44,basis:'photo'},[ext('y',stad([0,-11],[0,11],5.8),.4,3.95),'rubber'],[T(t0+13,0,tz1-26),T(t1-13,0,tz1-26)]);
  }
  G.extraFrame?.({xc,xi,hw,zc,dz,tz,tb,COL,bosses,we:out-2.6,c0,c1});
  return {xc,xi,hw,zc,dz,lx};
}
// ===================== Y axis =====================
// Y: cx = its middle, z0,z1 = rail, sz0,sz1 = guide shafts, zm = motor, zt = idler, zb = slider's middle, sw,sd = slider half width and depth, screws = z of the 4 pairs of long rail screws
export function yaxis(G){
  const {cx,z0,z1,sz0,sz1,zm,zt,zb,sw=71,sd=40,mids,ends,st,src,ry=33}=G.y; const pz=G.bed.pz; const at=(x)=>cx+x, bx=(a,b,...r)=>box(cx+a,cx+b,...r);
  asm('y','ציר Y'); ctx({asm:'y',step:st.rail,src:src.y});
  const rs=CrossSection.union([rect(-44,44,21,37,1.2,12),rect(-46.4,-35.5,30,43,1.5,12),rect(35.5,46.4,30,43,1.5,12)]).subtract(CrossSection.union([rect(-41.8,-33.6,23.2,34.6,1),rect(33.6,41.8,23.2,34.6,1),rect(-27.6,-15,23.2,34.8,1),rect(15,27.6,23.2,34.8,1),rect(-13,13,22.8,34.8,1),circ(-47.5,40.5,4.03,24),circ(47.5,40.5,4.03,24)])).add(CrossSection.union([-17.2,17.2].flatMap(x=>[circ(x,25.4,2.4,12),circ(x,32.4,2.4,12)])));
  P('y-rail','מסילת Y','Y-axis rail',{d:[0,0,0],k:0,note:'פרופיל אלומיניום חלול; החתך הפנימי מוערך'},[ext('z',rs,z0,z1).translate([cx,0,0]),'anod']);
  P('y-shaft','מוט פלדה במסילת Y','Y rail steel shaft',{d:[0,1,0],k:3,basis:'photo'},[cyl('z',0,40.5,4,sz0,sz1,20,.5),'steel'],[T(cx-47.5,0,0),T(cx+47.5,0,0)]);
  S('y-rail-screw','בורג ארוך של מסילת Y','Y rail long screw','M3*23',mids.flatMap(z=>[-30.6,30.6].map(x=>[[at(x),37,z],[0,1,0]])),{parent:'y-rail',...G.y.o.mid});
  S('y-rail-end-screw','בורג קצה של מסילת Y','Y rail end screw','BT3*23',ends.flatMap(z=>[-30.6,30.6].map(x=>[[at(x),37,z],[0,1,0]])),{parent:'y-rail',m:'zinc',...G.y.o.end});
  // ---- motor at the rear, belt in the middle
  ctx({asm:'y',step:st.belt,src:src.ymot});
  const zf=z0-.1; const hp=U(box(at(-12),at(-10.2),13,55,zm-22,zf-2),box(at(-24),at(-10.3),21.1,36.5,zf-2,zf),box(at(-12),at(24),21.1,24,zf-2,zf),box(at(12),at(24),21.1,36.5,zf-2,zf)).subtract(U(cyl('x',ry,zm,11.3,at(-20),at(0),28),box(at(-10),at(12),23.5,60,zf-3,zf+1)));
  P('y-motor-holder','תושבת מנוע Y','Y motor holder',{d:[0,0,-1],k:6},[hp,'zinc']);
  S('y-motor-holder-screw','בורג תושבת מנוע Y','Y motor holder screw',G.b63.spec,[[-17.2,32.4],[-17.2,25.4],[17.2,32.4],[17.2,25.4]].map(([x,y])=>[[at(x),y,zf-2],[0,0,-1]]),{parent:'y-motor-holder',...G.b63.o});
  motor('y-motor','מנוע Y','Y Motor',{asm:'y',step:st.belt,src:src.ymot,d:[-1,0,0],k:10,store:G.store?.ymotor},mat(T(at(-12.05),ry,zm),RZ(-PI/2)),{len:36,shaft:19,pulley:[6.5,17.5,6.2]});
  S('y-motor-screw','בורג מנוע Y','Y motor screw',G.xym.spec,[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[[at(-10.2),ry+a*15.5,zm+b*15.5],[1,0,0]]),{parent:'y-motor-holder',head:'pan',...G.xym.o});
  P('y-belt','רצועת Y','Y Belt',{d:[0,1,0],k:14,src:src.ybelt||src.ymot,store:STORE.ybelt},[belt('x',[zm,ry],[zt,ry],6.3,1.4,at(-3),at(3)),'rubber']);
  // tensioner at the front
  ctx({asm:'y',step:st.belt,src:src.ybelt||src.ymot});
  const f=z1+.1; P('y-tensioner','מותחן Y','Y-axis Tensioner',{d:[0,0,1],k:16,basis:'photo'},[U(rbox(at(-35),at(35),21.6,36.4,f,f+4,2,.4,'z'),box(at(-11),at(-7.2),23,44,f+3.9,zt+6),box(at(7.2),at(11),23,44,f+3.9,zt+6),box(at(-11),at(11),21.6,24,f+3.9,zt+6)).subtract(U(box(at(-7.1),at(7.1),24.1,50,f-1,zt+9),box(at(-6),at(6),20,30,f-1,f+9),...[1,-1].map(s=>ext('x',stad([zt-4,ry],[zt+1,ry],2.6,14),s>0?at(6):at(-12),s>0?at(12):at(-6))))),'white']);
  S('y-tensioner-screw','בורג מותחן Y','Y tensioner screw',G.b63.spec,[[-17.2,32.4],[-17.2,25.4],[17.2,32.4],[17.2,25.4]].map(([x,y])=>[[at(x),y,f+4],[0,0,1]]),{parent:'y-tensioner',...G.b63.o});
  P('y-idler','גלגלת מותחן Y','Y tensioner pulley',{d:[0,1,1],k:18,parent:'y-tensioner'},[U(tube('x',ry,zt,6.1,4.62,at(-4.2),at(4.2),24),tube('x',ry,zt,7.6,4.62,at(-5.2),at(-4.2),24),tube('x',ry,zt,7.6,4.62,at(4.2),at(5.2),24)),'zinc']);
  P('y-idler-bearing','מסב גלגלת Y','Y pulley bearing',{d:[1,0,0],k:19,parent:'y-idler',basis:'photo'},bearing(4.6,2.05,3),[mat(T(at(1.6),ry,zt),RZ(-PI/2)),mat(T(at(-4.6),ry,zt),RZ(-PI/2))]);
  P('y-idler-shaft','ציר גלגלת Y','Y tensioner shaft',{d:[-1,0,0],k:20,parent:'y-tensioner',basis:'photo'},[cyl('x',ry,zt,2.02,at(-13.4),at(13.4),14,.3),'steel']);
  P('y-tension-spring','קפיץ מתיחה של Y','Y tension spring',{d:[0,-1,0],k:22},[path([[at(-9),19.2,z1-62],[at(-12.8),18.9,z1-20],[at(-13),19,z1+3],[at(-12.6),27,zt+3.4],[at(-12.6),ry,zt+3.2]],.75,{n:6}).add(path([[at(9),19.2,z1-62],[at(12.8),18.9,z1-20],[at(13),19,z1+3],[at(12.6),27,zt+3.4],[at(12.6),ry,zt+3.2]],.75,{n:6})).add(path([[at(-9),19.2,z1-62],[at(0),18.9,z1-65],[at(9),19.2,z1-62]],.75,{n:6})),'steel']);
  P('y-spring-hook','וו של קפיץ המתיחה','Y tension spring hook',{d:[0,-1,0],k:21},[U(box(at(-15),at(15),19.4,20.95,z1-60,z1-52),box(at(-4),at(4),17.4,19.5,z1-61,z1-59.6)),'zinc']);
  S('y-spring-hook-screw','בורג וו הקפיץ','Spring hook screw',G.b63.spec,[-11,11].map(x=>[[at(x),19.4,z1-56],[0,-1,0]]),{parent:'y-spring-hook',...G.b63.o});
  S('y-tension-screw','בורג נעילת מתיחת Y','Y Tensioning Screw','M3*6',[-1,1].map(s=>[[at(s*11),28,f+14],[s,0,0]]),{parent:'y-tensioner',head:'pan',...G.y.o.tension});
  // ---- slider
  ctx({asm:'y',step:st.belt,src:src.y});
  const sl=ext('y',rect(at(-sw),at(sw),zb-sd,zb+sd,4),46,47.6).add(U(ribs('y',[[[at(-46),zb-26],[at(46),zb+26],5],[[at(-46),zb+26],[at(46),zb-26],5]],47.5,49),...[1,-1].flatMap(s=>[box(at(s>0?sw-1.6:-sw),at(s>0?sw:-sw+1.6),47.5,70,zb-sd+6,zb+sd-6),...[1,-1].map(q=>box(at(s>0?sw-1.6:-sw-15),at(s>0?sw+15:-sw+1.6),68.4,70,zb+q*pz-9,zb+q*pz+9))]))).subtract(U(cyl('y',at(0),zb,9,40,60,24),...[1,-1].map(s=>box(at(s*sw-3),at(s*sw+3),52,67,zb-sd+14,zb-13)),...[1,-1].map(s=>box(at(s*sw-3),at(s*sw+3),52,67,zb+13,zb+sd-14))));
  P('y-slider','עגלת ציר Y','Y-axis slider',{d:[0,1,0],k:30},[sl,'zinc']);
  const bz=sd-11, BP=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[at(a*59.2),zb+b*bz]);
  const vg=[[Manifold.revolve(cs([[5.2,0],[10.4,0],[10.4,1.2],[8.1,3.5],[10.4,5.8],[10.4,7],[5.2,7]]),32).transform([1,0,0,0, 0,0,-1,0, 0,1,0,0, 0,0,0,1]),'steel'],[U(tube('y',0,0,5.15,2.03,.2,6.8,18)),'zinc'],[tube('y',0,0,7.6,5,6.95,7.25,24),'red']];
  P('y-track-bearing','מסב מסילת Y','Y-axis Track Bearing',{d:[0,-1,0],k:24,store:'https://www.3djake.com/bambu-lab/y-axis-track-bearing'},vg,BP.map(([x,z])=>T(x,37,z)));
  P('y-bearing-nut','אום מסב Y','Track bearing nut',{d:[0,-1,0],k:23,basis:'doc'},[ext('y',CrossSection.circle(4,6).subtract(circ(0,0,1.95,12)),44.35,45.95),'zinc'],BP.map(([x,z])=>T(x,0,z)));
  S('y-bearing-screw','בורג מסב Y','Y track bearing screw','M4*16',BP.map(([x,z])=>[[x,47.6,z],[0,1,0]]),{parent:'y-slider',head:'pan',...G.y.o.bearing});
  S('y-bearing-adjust','בורג כוונון המסבים','Bearing adjusting screw','M3*6',[1,-1].map(s=>[[at(52),47.6,zb+s*(bz-9)],[0,1,0]]),{parent:'y-slider',...G.y.o.adjust});
  P('y-slider-foam','רפידת ספוג בעגלת Y','Slider foam pad',{d:[0,1,0],k:33,basis:'photo'},[box(at(-20),at(20),47.65,52,-3,3),'foam'],[T(0,0,zb-sd+5),T(0,0,zb+sd-5)]);
  P('y-belt-plate','לוחית קיבוע רצועת Y','Y belt fixing plate',{d:[0,-1,0],k:26},[U(box(at(-13),at(13),44.4,45.9,-9,9),box(at(-5),at(5),38.2,39.1,-9,9),box(at(-5),at(-3.6),38.2,45,-9,9),box(at(3.6),at(5),38.2,45,-9,9)),'zinc'],[T(0,0,zb-22),T(0,0,zb+22)]);
  S('y-belt-plate-screw','בורג לוחית הרצועה','Y belt plate screw','ST3*4.5',[-22,22].flatMap(z=>[-9.5,9.5].map(x=>[[at(x),47.6,zb+z],[0,1,0]])),{parent:'y-slider',...G.y.o.plate});
}
// ===================== heated bed =====================
// B: w,d half sizes, cz = its middle, posts = half spacing of the 4 mounts (x), pz (z), m = colour of the plate
export function heatbed(G){ if(G.bed.dy) return moved(T(0,G.bed.dy,0),()=>heatbed_(G)); return heatbed_(G); }
function heatbed_(G){
  const {w,d,cz,px,pz,st,src,round=0,manual=false,plateMat='pei',bedMat='alu',th=3.2}=G.bed; const cx=G.y.cx, at=(x)=>cx+x; const bed=(r)=>rect(at(-w),at(w),cz-d,cz+d,r);
  asm('bed','משטח החימום'); ctx({asm:'bed',step:st.bed,src:src.bed});
  const F=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[at(a*px),G.y.zb+b*pz]);
  P('bed-sleeve','שרוול סיליקון','Heatbed silicone sleeve',{d:[0,-1,0],k:3},[U(tube('y',0,0,5,1.7,70.05,74.9,18)),'red'],F.map(([x,z])=>T(x,0,z)));
  const holes=U((G.bed.holes||[[9e3,0]]).map(([x,z])=>cyl('y',at(x),cz+z,4.4,80,99,20)));
  const y1=75, y2=83.2, w1=w-13,d1=d-13;
  const arm=(x,z0,z1,t)=>box(at(x-t),at(x+t),y1,y2,z0,z1);
  let fr=U(ext('y',bed(10).offset(-6).subtract(bed(10).offset(-11)),y1+2,y2),...[-1,1].flatMap(s=>[arm(s*px,cz-d+7,cz+d-7,9),arm(s*(px-24),cz-d+7,cz+d-7,1.2)]),...[-1,1].map(s=>box(at(-w+7),at(w-7),y1+1,y2,cz+s*(d*.42)-6,cz+s*(d*.42)+6)),...F.map(([x,z])=>cyl('y',x,z,8,75,y2,20)),
    ...[-1,1].flatMap(s=>[-1,1].map(q=>H(box(at(q*px-1),at(q*px+1),y1+1.5,y2,cz+s*d*.42-1,cz+s*d*.42+1),box(at(q*(w-10)-1),at(q*(w-10)+1),y1+2.5,y2,cz+s*(d-10)-1,cz+s*(d-10)+1)))));
  P('bed-frame','מסגרת המיטה','Heatbed frame',{d:[0,0,0],k:0},[fr,'black']);
  if(!G.bed.topFix) S('heatbed-screw','בורג המיטה','Heatbed screw','M3*6',F.map(([x,z])=>[[x,68.4,z],[0,-1,0]]),{parent:'bed-sleeve',...G.bed.o});
  else S('heatbed-screw','בורג המיטה','Heatbed screw',G.bed.topFix,F.map(([x,z])=>[[x,78.5,z],[0,1,0]]),{d:[0,1,0],k:2,parent:null,access:8.2,...G.bed.o});
  P('bed-tray','מגש פלסטיק מתחת למיטה','Heatbed plastic tray',{d:[0,1,0],k:8,basis:'photo'},[soft('y',bed(8).offset(-1.4),79.5,85.9,1.5,0).subtract(U(ext('y',bed(8).offset(-3.2),84.2,90),ext('y',bed(10).offset(-5.8),70,83.25),ext('y',bed(8).offset(-16),70,99))),'white']);
  P('bed-insulation','בידוד תחתון של המיטה','Heatbed insulation',{d:[0,1,0],k:10,basis:'est'},[ext('y',bed(6).offset(-4),84.3,85.9).subtract(holes),'foam']);
  P('bed-heater','שכבת החימום','Heatbed heater layer',{d:[0,1,0],k:11,basis:'est'},[ext('y',bed(6).offset(-4),85.95,87).subtract(ext('y',CrossSection.union([...Array(9)].map((_,i)=>rect(at(-w+14),at(w-14),cz-d+22+i*(2*d-44)/8-.7,cz-d+22+i*(2*d-44)/8+.7))),80,90)).subtract(holes),'orange'],[T(0,0,0)]);
  P('bed-thermistor','חיישן טמפרטורה של המיטה','Heatbed thermistor',{d:[0,-1,0],k:9,basis:'est'},[box(at(-4),at(4),82.4,84.2,cz-3,cz+3),'yellow']);
  const y3=87.05,y4=y3+th; const BM=[...[-2,-1,0,1,2].flatMap(i=>[-1,1].map(q=>[i*w*.4,q*(d-7),0])),...[-2,-1,0,1,2].flatMap(i=>[-1,1].map(q=>[q*(w-7),i*d*.36,1])),...[-1,1].flatMap(q=>[[q*w*.55,-d*.3,0],[q*w*.55,d*.3,0],[q*w*.22,0,0]])]; const mags=round?[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('y',at(a*(w-14)),cz+b*(d-14),round,y4-1.6,y4+1,28)):BM.map(([x,z,r])=>r?box(at(x-1.6),at(x+1.6),y4-1.6,y4+1,cz+z-13,cz+z+13):box(at(x-13),at(x+13),y4-1.6,y4+1,cz+z-1.6,cz+z+1.6));
  P('heatbed','לוח המיטה המחוממת','Heatbed',{d:[0,1,0],k:12,store:G.store?.bed},[ext('y',bed(7),y3,y4).subtract(U(mags)),bedMat]);
  P('bed-magnet','מגנט במיטה','Heatbed magnet',{d:[0,1,0],k:13,basis:'photo',qtyBasis:round?'photo':'est'},round?[cyl('y',0,0,round-.05,y4-1.58,y4,28),'magnet']:[box(-12.95,12.95,y4-1.58,y4,-1.55,1.55),'magnet'],round?[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>T(at(a*(w-14)),0,cz+b*(d-14))):BM.map(([x,z,r])=>mat(T(at(x),0,cz+z),RY(r?PI/2:0))));
  G.bed.extra?.({at,cz,w,d,y3,y4,bed,F});
  P('build-plate','משטח הדפסה PEI','Textured PEI build plate',{d:[0,1,0],k:20,src:src.plate,store:STORE.plate},[ext('y',CrossSection.union([bed(7),rect(at(-w*.28),at(w*.28),cz+d-6,cz+d+8,5)]),y4+.04,y4+.7).subtract(U(...[-1,1].map(s=>cyl('y',at(s*(w*(G.bed.locX||.45))),cz-d,3.4,80,99,18)))),plateMat]);
  // rear: cable, wiper, locating tabs
  P('bed-locator','לשונית יישור של הלוח','Build plate locating tab',{d:[0,0,-1],k:16,basis:'photo'},[U(box(-6,6,y3-.5,y4+.4,cz-d-4,cz-d-.05),box(-3,3,y4+.3,y4+3.4,cz-d-3.4,cz-d-1)),'black'],[-1,1].map(s=>T(at(s*w*(G.bed.locX||.45)),0,0)));
  G.bed.wiper({at,cz,w,d,y3,y4});
}
export function combWiper({at,cz,w,d,y3,y4},x0,x1){ const n=Math.round((x1-x0)/3.4);
  P('nozzle-wiper-base','בסיס מנגב הנחיר','Heatbed nozzle wiper base',{d:[0,0,-1],k:17,store:STORE.wiper},[[rbox(at(x0-1),at(x1+1),y3-2.4,y4-.2,cz-d-12,cz-d-.1,1.5,.4),'black']]);
  P('nozzle-wiper-comb','מסרק מנגב הנחיר','Heatbed nozzle wiper comb',{d:[0,1,-1],k:18,store:STORE.wiper},[[box(at(x0),at(x1),y4-.15,y4+.3,cz-d-10,cz-d-2).add(U([...Array(n)].map((_,i)=>box(at(x0+.4+i*3.4),at(x0+2.4+i*3.4),y4+.25,y4+3.2,cz-d-8,cz-d-7.4)))),'zinc']]); }
// ===================== base housing and electronics =====================
export function base(G){
  const {hx,z0,z1,top=62,st,src,feet,tongueCut,rearScrews,frontScrews,well,vents,cwS}=G.base; const cx=G.y.cx, at=(x)=>cx+x; const F=G.frameInfo, G5=G.frame||G; const c0=G.cz[0]-7, c1=G.cz[1]+7;
  asm('base','מארז הבסיס'); ctx({asm:'base',step:st.base,src:src.base});
  const out=(i=0)=>rect(-hx+i,hx-i,z0+i,z1-i,24-i,24);
  const tr=88; // half width of the trough
  let hs=soft('y',out(0),4.5,top,0,5).subtract(soft('y',out(2.4),3,top-2.4,0,3));
  // terraces of the trough, its middle channel, and the walls between them
  const ch=[G.y.z0-4,G.y.mids.at(-1)+53], zi0=z0+3,zi1=z1-3;
  hs=hs.subtract(box(at(-tr),at(tr),top-12,top+9,zi0+3,zi1-3));
  const u=[[-tr-2.2,top-.5],[-tr,top-.5],[-tr,41],[-74,41],[-74,36.4],[-55,36.4],[-55,20.95],[55,20.95],[55,36.4],[74,36.4],[74,41],[tr,41],[tr,top-.5],[tr+2.2,top-.5],[tr+2.2,38.6],[76.2,38.6],[76.2,34.9],[57.2,34.9],[57.2,19.9],[-57.2,19.9],[-57.2,34.9],[-76.2,34.9],[-76.2,38.6],[-tr-2.2,38.6]];
  const low=(y,rx=55)=>u.map(([a,b])=>[a===55?rx:a===57.2?rx+2.2:a,b<21?b-y:b]); const rr=G.base.rearRight||55;
  const sx=(p,a,b)=>ext('z',cs(p),a,b).translate([cx,0,0]);
  const wall=(z,y0)=>box(at(-57.2),at(57.2),y0,36.3,z,z+2);
  hs=U(hs.subtract(U(box(at(-tr),at(tr),-9,34.7,1e3,1e3+1))), sx(u,ch[0],ch[1]), sx(low(10,rr),zi0-.5,ch[0]+.01), sx(low(10),ch[1]-.01,zi1+.5), box(at(-57.2),at(rr+2.2),9.9,20.9,ch[0]-2,ch[0]),box(at(rr),at(57.2),9.9,36.3,ch[0]-2,ch[0]), box(at(-57.2),at(57.2),9.9,20.9,ch[1],ch[1]+2));
  // ribs inside, screw tubes, bosses for the bottom covers
  const bs=[...rearScrews,...frontScrews];
  hs=U(hs,...bs.map(([x,z])=>cyl('y',x,z,3.7,4.6,Math.abs(x-cx)>tr+4?top-3:Math.abs(x-cx)>57?35:12,14)),...G.y.ends.flatMap(z=>[-30.6,30.6].map(x=>cyl('y',at(x),z,4.4,10,20.95,16))),...G.base.frameScrews.map(([x,z,y])=>tube('y',x,z,4.6,1.6,19.9,y,16)),
    ...G.base.ribs.map(([x0,x1,a,b])=>box(x0,x1,44,top-2,a,b)));
  if(G.base.bump){ const [a,b,c,e,y]=G.base.bump; hs=hs.subtract(box(a,b,19.7,y,c,e)).add(box(a-1.4,b+1.4,34,y+1.4,c-1.4,e+1.4).subtract(U(box(a,b,20,y,c,e),box(at(tr)+.1,999,0,y+9,-999,999)))); }
  // cut-outs: boots, beam, cable and socket openings, slots
  const bw=F.hw+3.2,bd=F.dz+4.6; hs=hs.subtract(U(...[1,-1].map(s=>box(Math.min(s*(F.xc-bw+1.6),s*(F.xc+bw+20)),Math.max(s*(F.xc-bw+1.6),s*(F.xc+bw+20)),-1,99,F.zc-bd,F.zc+bd)), box(-F.xi-9,F.xi+9,0,19.88,c0,c1), box(tongueCut[0],tongueCut[1],0,19.88,c1-1,tongueCut[2]), ...G.base.frameScrews.map(([x,z,y])=>cyl('y',x,z,3.3,y,top+3,16)), ...(G.base.cuts||[]), cyl('y',at(G.base.bedCable),G.y.zb*0+zi0+18,7,30,60,20)));
  P('base-housing','מארז הבסיס','Base Housing',{d:[0,0,0],k:0,store:G.store?.housing},[hs,G.base.mat||'body']);
  S('base-housing-screw','בורג חיבור המארז לשלד','Base housing to frame screw','ST3*23',G.base.frameScrews.map(([x,z,y])=>[[x,y,z],[0,1,0]]),{parent:'base-housing',access:.2,...G.base.o.frame});
  P('y-cover','מכסה ציר Y','Y-axis cover',{d:[0,1,0],k:30,basis:'doc',step:st.bottom},[U(ext('y',rect(at(-67),at(67),zi0+4,zi1-4,3),top-2.2,top-.1),...[-1,1].map(s=>rbox(at(-tr+1),at(tr-1),top-2.2,top-.1,s>0?zi1-26:zi0+4,s>0?zi1-4:zi0+26,2,.2)),...[-60,60].map(x=>box(at(x-1),at(x+1),top-6,top-2,zi0+8,zi1-8))).subtract(U(slots('y',at(0),z1-60,7,70,3.4,7,40,80),slots('y',at(0),z0+60,7,70,3.4,7,40,80),cyl('y',at(G.base.bedCable),zi0+18,11,40,80,24))),G.base.mat||'body']);
  S('y-cover-screw','בורג מכסה ציר Y','Y-axis cover screw','BT3*8',[-1,1].flatMap(q=>[-1,1].map(s=>[[at(q*(tr-6)),top-.1,s>0?zi1-15:zi0+15],[0,1,0]])),{parent:'y-cover',basis:'est',step:st.bottom});
  P('bed-cable-grommet','טבעת גומי לכבל המיטה','Heatbed cable grommet',{d:[0,1,0],k:12,basis:'photo'},[U(tube('y',0,0,6.9,3.7,34.6,41.6,20),tube('y',0,0,9,3.7,41.7,43.6,20)),'rubber'],[T(at(G.base.bedCable),0,zi0+18)]);
  // ---- bottom covers and feet
  ctx({asm:'base',step:st.bottom,src:src.bottom});
  const plate=(s)=>{ let g=ext('y',s,2.2,4.4).add(ext('y',s.offset(-3,'Round',2,16).subtract(s.offset(-4.4,'Round',2,16)),4.4,6.6)); return g; };
  const ol=out(1.2), rear=ol.intersect(rect(-999,999,-999,c0-.4)), front=ol.intersect(rect(-999,999,c1+.4,999)).subtract(rect(tongueCut[0]-.4,tongueCut[1]+.4,-999,tongueCut[2]+.4));
  const holes=[]; const Lf=[]; for(const [x,z,a] of feet.base){ holes.push(ext('y',stad([0,-14],[0,14],7.4),1,3).rotate([0,a,0]).translate([x,0,z])); Lf.push(mat(T(x,0,z),RY(a*PI/180))); }
  const vg=vents.map(([a,b,c,e])=>grid('y',a,b,Math.round((b-a)/5.2),c,e,Math.round((e-c)/5.2),1.7,1,9));
  let fp=plate(front).subtract(U(...holes,...vg)); if(well){ const [a,b,c,e]=well; fp=fp.subtract(box(a,b,1,9,c,e)).add(U(box(a-1.6,b+1.6,9,10.6,c-1.6,e+1.6),box(a-1.6,b+1.6,4,9.1,c-1.6,c),box(a-1.6,b+1.6,4,9.1,e,e+1.6),box(a-1.6,a,4,9.1,c,e),box(b,b+1.6,4,9.1,c,e))); }
  { const [a,,c]=G.elec.psu; fp=fp.subtract(box(a-49,a+49,3.5,9,c-80.5,c+80.5)); }
  P('bottom-cover-rear','מכסה תחתון אחורי','Bottom cover (rear)',{d:[0,-1,0],k:20,basis:'doc'},[plate(rear).subtract(U(holes)),'dark']);
  P('bottom-cover-front','מכסה תחתון קדמי','Bottom cover (front)',{d:[0,-1,0],k:21,basis:'doc'},[fp,'dark']);
  S('bottom-cover-screw','בורג המכסה התחתון','Bottom cover screw','BT3*8',rearScrews.map(([x,z])=>[[x,2.2,z],[0,-1,0]]),{parent:'bottom-cover-rear',...G.base.o.cover});
  S('bottom-cover-front-screw','בורג המכסה התחתון הקדמי','Bottom cover screw (front)','BT3*8',frontScrews.map(([x,z])=>[[x,2.2,z],[0,-1,0]]),{parent:'bottom-cover-front',...G.base.o.cover});
  P('base-foot','רגלית גומי בבסיס','Base rubber foot',{d:[0,-1,0],k:30,basis:'photo'},[ext('y',stad([0,-14],[0,14],7.2),.4,3),'rubber'],Lf);
  if(well){ const [a,b,c,e]=well; P('cable-buckle','תפס הכבלים','Cable bracket',{d:[0,-1,0],k:24},[U(rbox(a+4,b-4,3,5,(c+e)/2-12,(c+e)/2+12,2,.4),rbox(a+4,b-4,5,8.9,(c+e)/2-12,(c+e)/2-9,1,.2),rbox(a+4,b-4,5,8.9,(c+e)/2+9,(c+e)/2+12,1,.2)),'dark']);
    S('cable-buckle-screw','בורג תפס הכבלים','Cable bracket screw','BT3*27',[[[a+9,3,(c+e)/2],[0,-1,0]]],{parent:'cable-buckle',...G.base.o.buckle}); }
}
export function electronics(G){
  const E=G.elec,{st,src}=E; asm('elec','ספק כוח ואלקטרוניקה');
  // ---- power supply, terminals to the rear, open side down
  ctx({asm:'elec',step:st.elec,src:src.psu});
  const [px,py,pz]=E.psu; psu('psu','ספק הכוח','Power supply',{asm:'elec',step:st.elec,src:src.psu,d:[0,-1,0],k:5},mat(T(px,py,pz),RX(PI)),{w:95.6,d:159,h:29.9,spec:'M3*5'});
  for(const p of parts) if(p.id==='psu'){ p.note=E.psuNote; }
  P('psu-ear','אוזן קיבוע של הספק','Power supply mounting ear',{d:[0,-1,0],k:7,parent:'psu',basis:'photo'},[box(-7,7,py-20,py-18.4,0,9),'zinc'],[mat(T(px+20,0,pz+79.6)),mat(T(px-20,0,pz-79.6),RY(PI))]);
  S('psu-screw','בורג ספק הכוח','Power supply screw','BT3*5',[[[px+20,py-20,pz+85],[0,-1,0]],[[px-20,py-20,pz-85],[0,-1,0]]],{parent:'psu-ear',...E.o.psu});
  // ---- AC board
  ctx({asm:'elec',step:st.elec,src:src.ac});
  const [ax,ay,az]=E.ac; const acM=mat(T(ax,ay,az),RX(PI));
  P('ac-board','לוח מתח רשת','AC board',{d:[0,-1,0],k:6},[...pcb(88,50,{holes:[[0,0]],chips:[[-34,-14,6,8,3],[30,16,5,5,2]],conns:[[-36,14,10,16,9],[36,-12,10,18,9]],blacks:[[14,-17,18,8,8]],fill:16})],[acM]);
  P('ac-relay','ממסר בלוח המתח','AC board relay',{d:[0,-1,0],k:7,parent:'ac-board',basis:'photo'},[rbox(-24,-8,1.7,17,-20,-7,.8,.4),'yellow'],[acM]);
  P('ac-choke','סליל סינון בלוח המתח','AC board common-mode choke',{d:[0,-1,0],k:7,parent:'ac-board',basis:'photo'},[[tube('y',0,0,9,4.4,2.6,11.6,20),'green'],[U([...Array(10)].map((_,i)=>box(3.7,9.7,1.8,12.4,-.8,.8).subtract(box(4.5,8.9,2.6,11.6,-2,2)).rotate([0,(i<5?-60:120)+(i%5)*30,0]))),'copper']],[mat(acM,T(16,0,6))]);
  P('ac-capacitor','קבל בלוח המתח','AC board capacitor',{d:[0,-1,0],k:7,parent:'ac-board',basis:'photo'},[rbox(-7,7,1.7,12,-3,3,1.4,.5),'blue'],[mat(acM,T(-16,0,8)),mat(acM,T(-16,0,17))]);
  S('ac-board-screw','בורג לוח המתח','AC board screw','BT3*8',[[[ax,ay-1.6,az],[0,-1,0]]],{parent:'ac-board',...E.o.ac});
  // ---- inlet and switch
  const [ix,iy]=E.inlet, zr=G.base.z0; ctx({asm:'elec',step:st.elec,src:src.ac});
  P('power-inlet','שקע חשמל','AC power socket',{d:[0,0,-1],k:12,basis:'photo'},[[rbox(ix-15,ix+15,iy-11,iy+11,zr-2.2,zr-.05,2,.4,'z').add(box(ix-12.5,ix+12.5,iy-8.6,iy+8.6,zr-.1,zr+17)).subtract(rbox(ix-10.6,ix+10.6,iy-6.6,iy+6.6,zr-9,zr+13,3,0,'z')),'black'],[U(...[-6,0,6].map((x,i)=>box(ix+x-1.6,ix+x+1.6,iy-2+(i===1?2.5:-1),iy+2+(i===1?2.5:-1),zr+3,zr+22))),'zinc']]);
  P('power-switch','מתג הפעלה','Power Switch',{d:[0,0,-1],k:12,basis:'photo'},[[rbox(ix+17,ix+31,iy-11,iy+11,zr-1.6,zr-.05,1.4,.3,'z').add(box(ix+18.2,ix+29.8,iy-9,iy+9,zr-.1,zr+13)),'black'],[rbox(ix+19.4,ix+28.6,iy-7.6,iy+7.6,zr-3.8,zr-1.65,1,.6,'z'),'dark'],[U(...[-5,1,7].map(y=>box(ix+22,ix+26,iy+y-.5,iy+y+.5,zr+13,zr+19))),'gold']]);
  // ---- mainboard, components down, with its heatsink plate
  ctx({asm:'elec',step:st.elec,src:src.mb});
  const [mx0,my,mz,mw,md]=E.mb, mM=mat(T(mx0,my,mz),RX(PI)); const h6=[[-mw/2+4,-md/2+4],[mw/2-4,-md/2+4],[-mw/2+4,md/2-4],[mw/2-4,md/2-4],[-mw/2+4,0],[mw/2-4,-8]];
  P('mainboard','לוח האם','Mainboard',{d:[0,-1,0],k:5,store:G.store?.mainboard},pcb(mw,md,{holes:h6,chips:[[2,-14,14,14],[-14,-34,9,7],[14,-40,9,7],[-14,-52,9,7],[14,-56,9,7],[4,22,10,10],[20,10,5,7]],conns:[[-mw/2+6,-30,8,14,7],[-mw/2+6,-48,8,14,7],[-mw/2+6,20,8,16,7],[-mw/2+6,40,8,12,7],[8,-md/2+6,20,8,7],[-10,-md/2+6,12,8,7]],blacks:[[mw/2-6,30,10,16,9],[mw/2-6,48,9,12,6],[6,md/2-9,14,12,3]],caps:[[25,-2.5+4,3.4,9],[25,9,3.4,9],[-20,4,4,9],[14,48,3,6]],tall:[[4,40,16,12,3]],fill:46}),[mM]);
  const hs6=E.mbs.n?h6.slice(0,E.mbs.n):h6;
  S('mainboard-screw','בורג לוח האם','Mainboard screw',E.mbs.spec,hs6.map(([x,z])=>[[mx0+x,my-1.6,mz-z],[0,-1,0]]),{parent:'mainboard',...E.mbs.o});
  P('mainboard-heatsink','לוחית פיזור חום','Heatsink plate',{d:[0,-1,0],k:9},[U(box(mx0-18.5,mx0+24,my-7.4,my-5.4,mz+2,mz+46),box(E.hsx,mx0-18.4,my-7.4,my-5.4,mz+8,mz+20),...[...Array(6)].map((_,i)=>box(mx0-17+i*7.6,mx0-15.4+i*7.6,my-12,my-7.3,mz+4,mz+44))).subtract(U(...h6.map(([x,z])=>cyl('y',mx0+x,mz-z,4,0,50,14)))),'alu']);
  S('heatsink-screw','בורג לוחית פיזור החום','Heatsink plate screw',G.b63.spec,[[[E.hsx+6,my-7.4,mz+14],[0,-1,0]]],{parent:'mainboard-heatsink',...G.b63.o});
  S('heatsink-small-screw','בורג קטן בלוחית פיזור החום','Heatsink plate small screw','M2*2.5',[[[mx0-12,my-7.4,mz+34],[0,-1,0]],[[mx0+12,my-7.4,mz+34],[0,-1,0]]],{parent:'mainboard-heatsink',...E.o.hs2});
  P('thermal-pad','רפידה תרמית','Thermal pad',{d:[0,-1,0],k:7,basis:'est'},[box(-5,5,my-5.38,my-3.3,-4,4),'sticker'],[[-13,34],[14,40],[2,14]].map(([x,z])=>T(mx0+x,0,mz+z)));
  // ---- small board of the AMS sockets, at the rear wall
  ctx({asm:'elec',step:st.elec,src:src.ams||src.mb});
  const [bx0,by,bw]=E.ams; const bM=mat(T(bx0,by,G.base.z0+4.2),RX(-PI/2),RZ(0));
  P('ams-board','לוח חיבורי ה-AMS',E.amsEn||'AMS connection board',{d:[0,0,1],k:8,basis:E.amsBasis||'doc'},pcb(bw,20,{holes:[[-bw/2+4,-6],[bw/2-4,-6]],conns:[[0,3,14,9,6]],chips:[[14,4,5,5]],fill:10}).map(([g,m])=>[g.rotate([180,0,0]),m]),[bM]);
  S('ams-board-screw','בורג לוח ה-AMS','AMS board screw',E.mbs.spec,[-bw/2+4,bw/2-4].map(x=>[[bx0+x,by+6,G.base.z0+5.8],[0,0,1]]),{parent:'ams-board',...E.mbs.o});
  P('ams-socket','שקע AMS','AMS socket',{d:[0,0,-1],k:9,basis:'photo'},[[rbox(-8,8,-6,6,-3.4,-.06,1.6,.4,'z').add(box(-6.6,6.6,-4.8,4.8,-.1,3.2)).subtract(box(-5.4,5.4,-3.6,3.6,-9,2.4)),'black'],[U(...[-3.6,-1.2,1.2,3.6].map(x=>box(x-.4,x+.4,-1.6,1.6,-1.6,2.6))),'gold']],E.sockets.map(x=>T(x,by,G.base.z0)));
  P('wifi-antenna','אנטנת Wi-Fi','WiFi antenna',{d:[1,0,0],k:10,basis:'photo'},[[box(E.ant[0]-.8,E.ant[0],E.ant[1],E.ant[1]+9,E.ant[2],E.ant[2]+44),'green'],[path([[E.ant[0]-1.4,E.ant[1]+4,E.ant[2]+3],[E.ant[0]-5,E.ant[1]+2,E.ant[2]-8],[mx0+16,my-4,E.ant[2]-16]],.7,{n:6}),'black']]);
  // ---- touch screen on its round arm
  ctx({asm:'elec',step:st.screen,src:src.screen});
  const [sx,sy,sz,tilt,sw,sh]=E.screen, M=mat(T(sx,sy,sz),RX(-PI/2+tilt),RY(E.screenYaw||0)); const [axx,ayy,azz]=E.arm;
  P('screen-bezel','מסגרת המסך','Touch screen shell',{d:[.55,.5,.7],k:20,store:STORE.screen},[soft('z',rect(-sw/2,sw/2,-sh/2,sh/2,8),-7,2,2.4,1).subtract(U(ext('z',rect(-sw/2+1.8,sw/2-1.8,-sh/2+1.8,sh/2-1.8,6.4),-5,-1),rbox(-sw/2+5,sw/2-5,-sh/2+9,sh/2-6,-2,9,2,0,'z'))),E.screenMat||'white'],[M]);
  P('screen-glass','זכוכית מסך המגע','Touch screen glass',{d:[.55,.5,.7],k:23,parent:'screen-bezel',store:STORE.screen},[[rbox(-sw/2+5.1,sw/2-5.1,-sh/2+9.1,sh/2-6.1,.6,2.2,2,.2,'z'),'glass'],[box(-sw/2+9,sw/2-9,-sh/2+13,sh/2-10,2.21,2.4),'chip']],[M]);
  P('screen-panel','פנל LCD','LCD panel',{d:[.55,.5,.7],k:22,parent:'screen-bezel',basis:'est'},[box(-sw/2+6,sw/2-6,-sh/2+10,sh/2-7,-1.9,.5),'zinc'],[M]);
  P('screen-board','לוח המסך','Touch screen board',{d:[.55,.5,.7],k:21,parent:'screen-bezel',basis:'est'},pcb(sw-22,sh-24,{chips:[[-8,4,10,10],[14,-8,6,6]],conns:[[18,14,12,5,3]],fill:10}).map(([g,m])=>[g.rotate([-90,0,0]).translate([0,0,-2.3]),m]),[M]);
  S('screen-board-screw','בורג לוח המסך','Touch screen board screw','M2*4',[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>{ const v=new THREE.Vector3(a*(sw/2-13.5),b*(sh/2-14.5),-7).applyMatrix4(M), o=new THREE.Vector3(0,0,-1).transformDirection(M); return [v.toArray(),o.toArray()]; }),{parent:'screen-bezel',basis:'est'});
  const hv=new THREE.Vector3(-sw/2+16,-sh/2+18,-7).applyMatrix4(M);
  P('screen-arm','זרוע המסך','Touch screen arm',{d:[1,0,.3],k:14,basis:'photo'},[U(cyl('x',ayy,azz,13,axx+.1,axx+9,32,1.2),H(cyl('x',ayy,azz,11,axx+3,axx+9,28),sph(hv.x,hv.y,hv.z,7,18)),cyl('x',ayy,azz,7,axx-9,axx+.2,24)).subtract(cyl('x',ayy,azz,4,axx-12,axx+4,20)),E.armMat||'dark']);
  P('screen-hinge-spring','קפיץ ציר המסך','Screen hinge spring',{d:[-1,0,0],k:16},[spring('x',ayy,azz,8.6,.7,axx-8.4,axx-2.6,3),'steel']);
  P('screen-hinge-plate','לוחית ציר המסך','Screen hinge plate',{d:[-1,0,0],k:17,basis:'photo'},[box(axx-11,axx-9.4,ayy-11,ayy+11,azz-11,azz+11).subtract(cyl('x',ayy,azz,4,axx-20,axx,20)),'zinc']);
  S('screen-hinge-screw','בורג ציר המסך','Screen hinge screw',E.hinge.spec,[[-8,-8],[8,8]].map(([a,b])=>[[axx-11,ayy+a,azz+b],[-1,0,0]]),{parent:'screen-hinge-plate',...E.hinge.o});
  E.extra?.({mM});
}
// ===================== X axis (beam frame: call inside moved) =====================
// X: a0,a1 = beam ends, r0,r1 = rail ends, xi = idler, xm = motor, h = toolhead, cov = [x0,x1,half height,z rear] of the motor cover
export function xaxis(G){
  const {a0,a1,r0,r1,xi,xm,h,cov,st,src,pitch=25,rw=12}=G.x; asm('x','ציר X'); ctx({asm:'x',step:st.beam,src:src.x});
  const sec=rect(-57,-27,Y0-14,Y0+14,1,12).subtract(CrossSection.union([rect(-53,-36,Y0-10.5,Y0+20),rect(-33.5,-29.5,Y0-11,Y0-7),rect(-33.5,-29.5,Y0+7,Y0+11)]));
  P('x-beam','קורת ציר X','X-axis beam',{d:[0,0,0],k:0,note:'פרופיל אלומיניום פתוח מלמעלה, הרצועה עוברת בתוכו',store:G.store?.xassy},[ext('x',sec,a0,a1),G.x.mat||'alu']);
  rail('x-rail','מסילה לינארית X','X-axis Linear Rail',{asm:'x',step:st.beam,src:src.x,d:[0,0,1],k:3},mat(T((r0+r1)/2,Y0,-27),RY(PI/2),RZ(PI/2)),{a0:-(r1-r0)/2,a1:(r1-r0)/2,w:rw,h:8,pitch,spec:'M3*8'});
  const cM=mat(T(h,Y0,-27),RY(PI/2),RZ(PI/2)); carriage('x-carriage','עגלת מסילה X','X rail slider block',{asm:'x',step:st.beam,src:src.x,d:[0,0,1],k:7},cM,{h1:15.9,w:27,l:45,rw,hx:10,hz:10});
  P('x-idler','גלגלת X','X pulley',{d:[-1,0,0],k:4},[[U(tube('z',xi,Y0,6,4.7,-48,-38.6,24),tube('z',xi,Y0,7.4,4.7,-48,-47,24),tube('z',xi,Y0,7.4,4.7,-39.6,-38.6,24)),'zinc']]);
  P('x-idler-bearing','מסב גלגלת X','Pulley bearing',{d:[-1,0,0],k:5,basis:'photo'},bearing(4.65,1.55,3),[mat(T(xi,Y0,-47.8),RX(PI/2)),mat(T(xi,Y0,-41.8),RX(PI/2))]);
  P('x-idler-washer','דסקית גלגלת X','Pulley washer',{d:[-1,0,0],k:6},[tube('z',xi,Y0,3.4,1.6,0,.8,18),'black'],[T(0,0,-49),T(0,0,-38.4)]);
  S('x-idler-shaft','ציר גלגלת X','X Pulley shaft screw','MG3*19',[[[xi,Y0,-33.4],[0,0,1]]],{d:[0,0,1],k:8,parent:null,access:16,...G.x.o.idler});
  P('x-belt','רצועת X','X Belt',{d:[0,1,0],k:8,store:STORE.xbelt},[belt('z',[xi,Y0],[xm,Y0],6.1,1.4,-46.4,-40.4),'rubber']);
  const e0=a0-(G.x.ec||15); P('x-end-cover','מכסה קצה ציר X','X-axis cover',{d:[-1,0,0],k:12},[soft('x',rect(-63,-20,Y0-20,Y0+20,7),e0,a0+4,3,0).subtract(U(box(a0-1,a0+5,Y0-14.1,Y0+14.1,-57.1,-26.9),box(a0-1,a0+5,Y0-8,Y0+8,-27,-18.9),box(e0+2.4,a0,Y0-12,Y0+12,-55,-31))),G.x.endMat||'dark']);
  S('x-end-cover-screw','בורג מכסה הקצה','X-axis Cover screw',G.x.cs.spec,[[[a0+1.6,Y0-13,-20],[0,0,1]]],{parent:'x-end-cover',...G.x.cs.o});
  P('x-weight','משקולת איזון','Weight block',{d:[0,0,-1],k:10},[rbox(a0+8,a0+44,Y0-12,Y0+12,-66,-57.1,1.5,.5,'z'),'steel']);
  S('x-weight-screw','בורג המשקולת','Weight block screw','M3*12',[a0+15,a0+37].map(x=>[[x,Y0,-66],[0,0,-1]]),{parent:'x-weight',...G.x.o.weight});
  // ---- motor side
  ctx({asm:'x',step:st.xmotor,src:src.xm});
  const [c0,c1,ch,zb]=cov;
  const hp=U(box(a1-34,xm+22,Y0-22,Y0+22,-59.9,-57.15),box(a1-34,a1+2,Y0-14,Y0-11,-57.2,-57.1),box(a1+3,xm+22,Y0+20,Y0+22,-57.2,-48)).subtract(U(cyl('z',xm,Y0,11.3,-70,-50,28),cyl('z',a1-10,Y0,4,-70,-50,16)));
  P('x-motor-holder','תושבת מנוע X','X motor holder',{d:[0,0,-1],k:9,basis:'doc'},[hp,'zinc']);
  S('x-motor-holder-screw','בורג תושבת מנוע X','X motor holder screw','BT3*8',[[a1-28,8],[a1-28,-8],[a1-6,-9]].map(([x,y])=>[[x,Y0+y,-59.9],[0,0,-1]]),{parent:'x-motor-holder',...G.x.o.holder});
  motor('x-motor','מנוע X','X Motor',{asm:'x',step:st.xmotor,src:src.xm,d:[0,0,-1],k:14,store:G.store?.xmotor},mat(T(xm,Y0,-60),RX(PI/2)),{len:G.x.ml||38,shaft:24,pulley:[12,21.6,6]});
  S('x-motor-screw','בורג מנוע X','X motor screw',G.xym.spec,[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[[xm+a*15.5,Y0+b*15.5,-57.15],[0,0,1]]),{d:[0,0,1],k:20,parent:null,head:'pan',...G.xym.o});
  const Yt=Y0+ch,Yb=Y0-ch; const mo=soft('z',rect(c0,c1,Yb,Yt,8),zb,-23,0,1.5), mi=ext('z',rect(c0+2.2,c1-2.2,Yb+2.2,Yt-2.2,6),zb-9,-20);
  let mc=mo.subtract(mi).subtract(U(box(c0-9,c0+6,Yb-1,Yt+1,-64.5,-56.9),box(c0-9,c0+6,Y0-14.4,Y0+14.4,-57.5,-18),grid('y',c0+12,c1-10,8,zb+9,zb+40,7,1.6,Yt-6,Yt+3),cyl('y',c1-16,-42,5.1,Yt-6,Yt+3,18),box(xm-9,xm+9,Yb-3,Yb+4,-40,-26)));
  const ms=[[c0+7,Yt-8],[c0+7,Yb+7.4],[c1-7,Yb+7.4]]; mc=mc.add(U(...ms.map(([x,y])=>cyl('z',x,y,4,-56.6,-52,16)),cyl('z',c1-5.6,Yt-6,3.4,zb,zb+7,12),cyl('z',c1-5.6,Yb+6,3.4,zb,zb+7,12),cyl('z',c0+5.6,Yt-6,3.4,zb,zb+7,12))).intersect(mo);
  const cm=G.x.covMat||'white';
  P('x-motor-cover','מכסה מנוע X','X Motor Cover',{d:[1,0,0],k:24},[mc,cm]);
  if(G.x.emblem!==false) P('x-motor-emblem','סמל עגול על מכסה המנוע','Motor cover emblem',{d:[1,0,0],k:26,basis:'photo'},[cyl('x',Y0+2,(zb-23)/2-8,13,c1+.03,c1+1,32,.4).subtract(cyl('x',Y0+2,(zb-23)/2-8,10.6,c1+.7,c1+2,28)),G.x.emblem||'label']);
  P('x-motor-cover-lid','מכסה קדמי של מנוע X','Motor cover front lid',{d:[0,0,1],k:30},[soft('z',rect(c0,c1,Yb,Yt,8),-22.9,-19,0,2.4).add(U(box(c0+12,c0+16,Yb+3,Yb+6,-28,-22.8),box(c1-14,c1-10,Yt-6,Yt-3,-28,-22.8))),cm]);
  P('x-motor-cover-rear','מכסה אחורי של מנוע X','X motor rear cover',{d:[0,0,-1],k:26},[ext('z',rect(c0+.4,c1-.4,Yb+.4,Yt-.4,7),zb-2.2,zb-.05).subtract(slots('z',(c0+c1)/2,Y0,6,26,3,7,zb-9,zb+9)),cm]);
  { const nh=8; let w=word(G.x.name,nh,1.3); let W=w.width; if(G.x.nameL){ w=CrossSection.union([w,CrossSection.hull([circ(W+2.6,0,.65,6),circ(W+2.6,nh,.65,6)]),CrossSection.hull([circ(W+2.6,0,.65,6),circ(W+7,0,.65,6)])]); W+=7.7; }
    P('x-motor-cover-name','שם הדגם על מכסה המנוע','Model name on the motor cover',{d:[0,0,1],k:31,parent:'x-motor-cover-lid',basis:'photo'},[ext('z',w.translate([c1-8-W,Y0+2]),-18.98,-18.6),'dark']); }
  S('x-motor-cover-screw','בורג קדמי במכסה מנוע X','X motor cover front screw',G.x.cs.spec,[[[c1-7,Yb+7.4,-52],[0,0,1]]],{d:[0,0,1],k:27,parent:'x-motor-cover',...G.x.cs.o});
  S('x-motor-rear-screw','בורג המכסה האחורי','X motor rear cover screw',G.x.rs.spec,[[c1-5.6,Yt-6],[c1-5.6,Yb+6],[c0+5.6,Yt-6]].map(([x,y])=>[[x,y,zb-2.2],[0,0,-1]]),{parent:'x-motor-cover-rear',...G.x.rs.o});
  P('x-wire-clamp','תפס כבלים במכסה המנוע','Wire clamp',{d:[0,0,1],k:28,basis:'photo'},[rbox(xm-8.6,xm+8.6,Yb+2.4,Yb+9.6,-38,-28,2,.4,'z').subtract(U(cyl('y',xm-3,-33,2.6,Yb-9,Yb+20,12),cyl('y',xm+4,-33,2.6,Yb-9,Yb+20,12))),'black']);
  // PTFE guide arm on top, camera at the lower left
  P('ptfe-connector','מוביל צינור PTFE','PTFE Tube Connector',{d:[-.3,1,0],k:32},[[U(H(rbox(c0+4,c0+16,Yt+.05,Yt+3,-60,-40,2,0),rbox(c0-6,c0+4,Yt+16,Yt+20,-58,-42,2,0)),rbox(c0-26,c0+5,Yt+15,Yt+27,-57,-43,4.5,1,'x')).subtract(cyl('x',Yt+21,-50,2.3,c0-40,c0+19,14)),cm],[tube('x',Yt+21,-50,4,2.2,c0-28.6,c0-26.05,18),'black']]);
  const cam=[mat(T(c0+9,Yb-9.5,-40),RZ(.5),RX(-.25))]; const by=(g)=>g;
  P('camera-shell','מצלמה: מעטפת','Live View Camera',{d:[0,-1,0],k:30,store:STORE.cam},[[rbox(-11,11,-7,7,-13,13,4,1,'x').subtract(U(rbox(-9,9.4,-5.4,5.4,-11.4,11.4,3,0,'x'),cyl('x',0,3,4.4,-14,0,20))),cm]],cam);
  P('camera-lens','עדשת המצלמה','Camera lens',{d:[-1,-.6,0],k:32,basis:'photo'},[[cyl('x',0,3,4.2,-11.4,-3,20,.6),'black'],[cyl('x',0,3,2.6,-11.9,-11.42,16),'glass']],cam);
  P('camera-board','לוח המצלמה','Camera board',{d:[0,-1,0],k:33,basis:'est'},[[box(-2.8,-1.6,-5,5,-11,11),'pcb'],[box(-1.55,.6,-3,3,-9,-4),'chip']],cam);
  // ---- purge wiper under the left end
  ctx({asm:'x',step:st.xmotor,src:src.purge,store:STORE.purge}); const w=a0+(G.x.pw||31)-31; // left edge reference
  const wb=(a,b,...r)=>rbox(w+a,w+b,...r);
  P('purge-wiper','מנגב הניקוי','Purge Wiper',{d:[-.4,-1,0],k:14},[U(wb(-11,7,Y0-24.5,Y0-20.05,-52,-34,1.5,.4),H(wb(-10,6,Y0-29,Y0-24.4,-51,-35,1.5,.2),wb(-10,6,188,196,-22,-4,1.5,.2)),cham('x',stad([-12,188],[14,188],10.5,24),w-14,w+8,1.4),rbox(w+7,w+44,178,197.5,-16,22,4,.8,'x').subtract(U(box(w+9.4,w+42,170,195.4,-13.6,19.6),slots('y',w+28,2,1,24,3.4,5,190,200)))),G.x.endMat||'dark']);
  P('purge-chute','מגלש הפסולת','Purge chute',{d:[0,-1,.4],k:18,basis:'photo'},[U(box(w+12,w+44,171,193,22.1,23.4),H(box(w+12,w+44,171,172.3,22.1,23.4),box(w+14,w+48,163,164.3,36,37.3)),box(w+14,w+48,150,164,36,37.3),box(w+12,w+26,190,194,22.1,23.4)),'black']);
  P('purge-flap','להב מנגב הניקוי','Purge wiper flap',{d:[0,1,0],k:18,basis:'photo'},[U(box(w+44.05,w+46,182,199,-10,16),box(w+44.05,w+47.5,197,199,-10,16)),'rubber']);
  P('purge-lever','ידית לחיצה של החותך','Cutter lever post',{d:[0,1,0],k:16,basis:'photo'},[U(rbox(w+10,w+24,197.55,200,-6,4,1.4,.3),rbox(w+18,w+24,199.9,209,-6,2,1.6,.6)),'black']);
  S('purge-wiper-screw','בורג מנגב הניקוי','Purge Wiper screw','M3*12',[[[w-2,Y0-24.5,-43],[0,-1,0]]],{parent:'purge-wiper',...G.x.o.purge});
  S('purge-small-screw','בורג קטן במנגב הניקוי','Purge wiper small screw','BT2*5',[[16,188],[38,188],[40,176],[16,176]].map(([a,y])=>[[w+a,y,23.4],[0,0,1]]),{parent:'purge-wiper',basis:'photo',specBasis:'est'});
  G.x.extra?.({c0,c1,Yt,Yb,w});
}
// ===================== cables (world frame) =====================
export function cables(G,{hubPos,NZ:nz,M,NLR,XA}){
  const C=G.cable,{st,src}=C; asm('cable','כבלים וצינורות'); ctx({asm:'cable',step:st.cable,src:src.cable});
  const dy=G.xb-Y0, dz=C.dz, h=G.x.h, xm=G.x.xm, [c0,c1,ch,zb]=G.x.cov, Yt=G.xb+ch, Yb=G.xb-ch; const plugx=c1-16, zt=-42+dz;
  const lo=C.exit; // where the braided sleeve enters the base: [x,y,z]
  P('usb-c-cable','כבל USB-C לראש ההדפסה','Bambu USB-C Cable',{d:[0,1,0],k:0,store:STORE.usb},[[path([[h,331+dy,-48+dz],[h,352+dy,-48+dz],[h+(plugx-h)*.1,C.loop-40,-46+dz],[h+(plugx-h)*.3,C.loop-4,zt],[h+(plugx-h)*.55,C.loop-2,zt],[h+(plugx-h)*.82,C.loop-60,zt],[plugx-3,Yt+90,zt],[plugx,Yt+30,zt],[plugx,Yt-6,zt],[plugx,Yt-38,zt],[plugx-4,G.xb-8,zt+4],...(C.short?[[xm+6,Yb+20,-36+dz]]:[[xm+4,Yb+22,-33+dz],[xm+4,Yb-3,-33+dz]])],2,{n:8,seg:70}),'black'],[U(cyl('y',h,-48+dz,4,324+dy,331+dy,12,1)),'black']]);
  P('usb-plug','פקק גומי לכבל','USB cable rubber plug',{d:[0,1,0],k:3},[[U(tube('y',plugx,zt,4.9,2.1,Yt-3,Yt+.1,18),tube('y',plugx,zt,7,2.1,Yt+.12,Yt+4,18)),'rubber']]);
  P('ferrite','ליבת פריט','Ferrite core half',{d:[1,0,0],k:6,basis:'est'},[tube('y',0,0,6,2.4,0,22,18).intersect(box(0,9,-1,30,-9,9)),'black'],[T(plugx+.05,Yt-34,zt),mat(T(plugx-.05,Yt-34,zt),RY(PI))]);
  if(!C.short){
  P('cable-braid','שרוול ניילון קלוע','Nylon mesh sleeve',{d:[1,0,0],k:4},[path([[xm,Yb+1,-33+dz],[xm+1,Yb-22,-32+dz],...C.braid,lo],5.6,{n:12}),'braid']);
  P('cable-braid-end','תופסן שרוול הכבלים','Cable sleeve clamp',{d:[1,0,0],k:8,basis:'est'},[tube('x',lo[1],lo[2],9,5.7,lo[0]-1,lo[0]+4,20),'black']);
  }
  P('camera-cable','כבל המצלמה','Camera cable',{d:[1,0,0],k:5,basis:'est'},[path([[c0+12,Yb-6,-38+dz],[c0+16,Yb+5,-34+dz],[xm-3,Yb+12,-33+dz],[xm-3,Yb+2,-33+dz]],1.1,{n:6}),'wire']);
  P('x-motor-cable','כבל מנוע X','X motor cable',{d:[1,0,0],k:5,basis:'est'},[path([[xm-2,Yb+9,-86+dz],[xm-6,Yb+5,-66+dz],[xm-5,Yb+6,-48+dz],[xm-3.4,Yb+12,-34+dz]],1.5,{n:6}),'wire']);
  for(const [id,he,en,pts,r,m,bs] of C.wires) P(id,he,en,{d:[0,-1,0],k:9,basis:bs||'est'},[path(pts,r,{n:6}),m]);
  P('bed-cable','כבל המיטה','Heatbed Cable',{d:[0,0,-1],k:4,basis:'doc',src:src.bedcable},[[rbox(-11,11,79,85.5,-8,10,2,.6).translate(C.bed0),'black'],[path(C.bedPath,3.5,{n:10}),'black']]);
  P('power-cord','כבל חשמל','Bambu Power Cable',{d:[0,0,-1],k:10,basis:'photo'},[[path([[0,0,-12],[0,0,-30],[-6,-7,-52],[-44,-14.6,-70],[-100,-15,-70],[-130,-15,-56]],3.6,{n:10}),'black'],[rbox(-10,10,-6.2,6.2,-14,9,3,1,'z'),'black'],[rbox(-154,-130,-18.6,-6,-66,-46,4,1,'x'),'black'],[U(cyl('x',-12.4,-51,2,-170,-153.9,12,.5),cyl('x',-12.4,-61,2,-170,-153.9,12,.5)),'zinc']],[T(G.elec.inlet[0],G.elec.inlet[1],G.base.z0-9.1)]);
  // ---- PTFE tubes and AMS cable
  ctx({asm:'cable',step:st.cable,src:['unbox','intro']});
  const tp=(m,y)=>new THREE.Vector3(0,y,0).applyMatrix4(m).toArray(); const ends=[...NLR[0],...NLR[1]].map(m=>[tp(m,46),tp(m,56),tp(m,86)]); const order=[2,3,0,1], ny=dy, nzz=nz+dz;
  [0,1,2,3].forEach((i,n)=>{ const [a,b,c]=ends[i],[hx0,hz0]=hubPos[order.indexOf(i)]; const f=(i-1.5)*9,L=i<2?C.ptfe[0]:C.ptfe[1]; const up=C.ptfeTop;
    P('ptfe-'+(i+1),`צינור PTFE לערוץ ${i+1} (${L} מ״מ)`,`PTFE tube, channel ${i+1}, ${L} mm`,{d:[0,.25,-1],k:20+n,note:'קוטר חוץ 4 מ״מ, קוטר פנים 2.5 מ״מ. חלוקת האורכים בין הערוצים היא הערכה'},[path([[h+hx0,341+ny,nzz+hz0],[h+hx0,362+ny,nzz+hz0],[h+12+hx0*2,up-74+f*.5,nzz+10+hz0*2],[h+(c[0]-h)*.38,up+f,46+f*.8+hz0],[h+(c[0]-h)*.72,up-20+f,c[2]*.62+20+f*.5],[c[0]-10,c[1]+62,c[2]+20],[c[0],c[1]+8,c[2]+6],b,a],2,{n:6}),'ptfe']); });
  const e0=new THREE.Vector3(0,-44,-62).applyMatrix4(M).toArray(), e1=new THREE.Vector3(0,-70,-66).applyMatrix4(M).toArray(), sx=G.elec.sockets.at(-1), sy=G.elec.ams[1], sz=G.base.z0;
  P('ams-cable','כבל 4 פינים של ה-AMS lite','AMS lite 4-pin cable',{d:[0,0,-1],k:26,src:['amsb','unbox']},[[path([e0,e1,[XA-4,60,-140],[XA-40,6,-170],[sx+110,4,sz-46],[sx+30,8,sz-44],[sx,sy,sz-30],[sx,sy,sz-12]],2.2,{n:8}),'black'],[rbox(sx-6,sx+6,sy-5.2,sy+5.2,sz-14,sz-3.5,1.6,.5,'z'),'black']]);
}
// build everything in order
export function aSeries(G){
  G.frameInfo=frame(G); (G.fnY||yaxis)(G); (G.fnBase||base)(G); electronics(G); heatbed(G);
  let hd; moved(T(0,G.xb-Y0,G.xdz),()=>{ xaxis(G); hd=toolhead({h:G.x.h,st:G.headSt,servo:G.servo}); G.headExtra?.(); });
  const a=amsLite({XA:G.XA,st:G.amsSt}); cables(G,{...hd,...a}); return a;
}
