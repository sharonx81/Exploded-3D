// what the enclosed MMU3 kit adds to a CORE One: metal holder, dome cover with a vent, tubes
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,CrossSection,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { mmu3,buffer } from '../mmu3.mjs'; import { nyloc,sqNut,both,mx } from './g.mjs';
const PI=Math.PI;
export function mmuTop(G,o={}){ const {X,zb,zf,H:H0}=G, src=['mkit'], tilt=-.52, y0=H0+17, z0=zb+62; const M=mat(T(6,y0+17,z0),RX(tilt)), W=(p)=>new THREE.Vector3(...p).applyMatrix4(M).toArray(), D=(d)=>new THREE.Vector3(...d).transformDirection(M).toArray();
  const R=mmu3(M,{asm:['mmu','idl'],step:[o.s1||15,o.s2||16],src}); ctx({asm:'mmu',step:o.s1||15,src});
  // sheet holder across the rear of the top opening, with its bent-up front plate
  const ph=H0-1.5; P('mmu-metal-holder','מחזיק פח ליחידת MMU3','MMU metal holder',{d:[0,-1,0],k:70},[box(-X+26,X-26,ph-1.6,ph-.05,zb+24,zb+112).add(box(-54,66,ph-1.5,ph+52,zb+110.4,zb+112)).subtract(U(box(-50,62,ph+34,ph+60,zb+100,zb+120),...[-X+34,X-34].map(x=>ext('y',stad([x,zb+34],[x,zb+22],2),0,900)))),'powder']);
  const hold=(x)=>{ const a=W([x-6,-.05,-46]),b=W([x-6,-.05,56]); return H(box(a[0]-5,a[0]+5,ph+.02,ph+6,a[2]-2,b[2]-2),box(a[0]-5,a[0]+5,a[1]-3,a[1]-.05,a[2]-2,a[2]+2),box(a[0]-5,a[0]+5,b[1]-3,b[1]-1.5,b[2]-3,b[2])); };
  const cutM=cut(M); const hk=(x)=>hold(x).subtract(cutM);
  P('mmu-foot-l','תושבת MMU3 שמאלית','MMU holder, left',{d:[-.4,-1,0],k:66},[hk(-52),'pblack']); P('mmu-foot-r','תושבת MMU3 ימנית','MMU holder, right',{d:[.4,-1,0],k:66},[hk(52),'pblack']);
  S('mmu-foot-screw','בורג תושבת ליחידה','MMU holder screw','M3*10',[-52,52].flatMap(x=>[-38,40].map(z=>[W([x,-7,z]),D([0,-1,0])])),{parent:'mmu-foot-l',m:'zinc',basis:'doc'});
  S('mmu-metal-screw','בורג מחזיק הפח','Metal holder screw','M3*10',[[-46,zb+60],[58,zb+60]].map(([x,z])=>[[x,ph-1.6,z],[0,-1,0]]).concat([[-46,ph+16],[58,ph+16]].map(([x,y])=>[[x,y,zb+112],[0,0,1]])),{parent:'mmu-metal-holder',head:'pan'});
  P('cover-holder','תושבת כיסוי עליון','Top cover holder',{d:[0,1,0],k:72},[rbox(-9,9,ph+.02,ph+9,-10,10,3,1).subtract(box(-12,12,ph+1.4,ph+3.7,2,12)),'pblack'],[T(-X+46,0,zb+98),T(X-46,0,zb+98)]);
  S('cover-holder-screw','בורג תושבת הכיסוי','Cover holder screw','M3*10',both([[[X-51,ph-1.6,zb+94],[0,-1,0]],[[X-41,ph-1.6,zb+94],[0,-1,0]]]),{parent:'cover-holder',head:'pan'});
  S('holder-frame-screw','בורג מחזיק הפח למסגרת','Metal holder to frame','M3*10',both([[[X-34,ph,zb+28],[0,1,0]],[[X-29,ph,zb+70],[0,1,0]]]),{parent:'mmu-metal-holder',head:'pan'});
  P('holder-frame-nut','אום M3nN של מחזיק הפח','M3nN nut, metal holder',{d:[0,-1,0],k:73},nyloc(),[mat(T(-X+29,ph-1.65,zb+70),RX(PI)),mat(T(X-29,ph-1.65,zb+70),RX(PI))]);
  P('mmu-foot-nut','אום M3nS בתושבת','M3nS nut, MMU holder',{d:D([0,1,0]),k:64},sqNut(),[-52,52].map(x=>mat(M,T(x,1.4,40))));
  // dome
  asm('dome','כיסוי עליון וצינורות'); ctx({asm:'dome',step:o.s3||18,src}); const pd=H0-.02, dz0=zb+108,dz1=zf-24, dm=(i)=>H(box(-128+i,128-i,pd-2,pd+2,dz0+6+i*0,dz1-34-i),box(-112+i,112-i,pd,pd+70-i,dz0+6,dz1-58-i),box(-96+i,96-i,pd,pd+92-i,dz0+6,dz1-104-i));
  const vz=(p)=>p; const n=V3(0,46,70), a0=Math.atan2(24,70); // front slope of the dome: from (y pd+2, z dz1-34) to (y pd+70, z dz1-58)
  const F=mat(T(0,pd+36,dz1-46),RX(-a0)), sl=(dx,th)=>U([-1,1].flatMap(r=>[...Array(15)].map((_,i)=>ext('z',stad([-84+i*12+dx,r*10-6],[-84+i*12+dx,r*10+6],2,8),-th,th)))).transform([...F.elements]);
  P('mmu-dome','כיסוי עליון של MMU3','MMU top cover',{d:[0,1,0],k:20},[box(-X+25,X-25,pd+.02,pd+2,dz0,dz1).add(dm(0)).subtract(dm(2).add(box(-126,126,pd-9,pd+2.1,dz0+6,dz1-36))).subtract(U(box(-52,70,pd-5,pd+80,dz0-9,dz0+16),sl(0,12),box(-X,X,pd-20,pd+.02,zb,zf))),'smokeblack']);
  P('mmu-vent','כיסוי פתחים נע','Vent cover',{d:[0,.2,-1],k:10},[ext('z',rect(-92,98,-22,22,4),-6.4,-4.6).transform([...F.elements]).subtract(sl(6,12)),'dark']);
  const F2=(x,z)=>new THREE.Vector3(x,0,z).applyMatrix4(F).toArray(), Fd=(z)=>new THREE.Vector3(0,0,z).transformDirection(F).toArray();
  S('mmu-vent-screw','בורג כיסוי הפתחים','Vent cover screw','M3*10',[-60,60].map(x=>[F2(x,-6.4),Fd(-1)]),{parent:'mmu-vent',head:'pan'});
  P('mmu-oring','טבעת גומי','O-ring',{d:[0,.2,1],k:22},[tube('z',0,0,2.8,1.5,1.2,2.6,14),'rubber'],[-60,60].map(x=>mat(F,T(x,0,0)))); P('mmu-vent-nut','אום פלסטיק של הפתחים','Vent nut',{d:[0,.2,1],k:24},[ext('z',CrossSection.circle(6,8).subtract(circ(0,0,1.5,10)),2.65,7),'pblack'],[-60,60].map(x=>mat(F,T(x,0,0))));
  P('cover-lock','נועל כיסוי','Top cover lock',{d:[0,-1,0],k:12},[rbox(-7,7,pd-7.6,pd-1.6,-16,8,3,.6),'pblack'],[T(-X+50,0,dz1-22),T(X-50,0,dz1-22)]);
  S('cover-lock-screw','בורג נועל הכיסוי','Cover lock screw','M3*10',both([[[X-50,pd+2,dz1-22],[0,1,0]]]),{parent:'mmu-dome',head:'pan'});
  // tubes
  const {ZG,py}=G, yF=py+22+30.5; P('mmu-ptfe-head','צינור PTFE לראש, 390 מ״מ','MMU to extruder PTFE tube 390 mm',{d:[0,1,1],k:30},[path([W(R.out),W([R.out[0],R.out[1]+3,R.out[2]+18]),[-8,ph+46,ZG+30],[0,ph+10,ZG+10],[0,yF+12,ZG],[0,yF-2,ZG]],2,{n:8}),'ptfe']);
  P('fitting-cover','מכסה המחבר','Fitting cover',{d:[0,1,.6],k:28},[tube('y',0,ZG,7,5.4,yF-8,yF+11,22).add(tube('y',0,ZG,7,3.1,yF+10.9,yF+14,22)),'pblack']);
  const BM=mat(T(X+46+o_dx(G),G.py-70,(zb+zf)/2-4),T(0,0,0)); const B=buffer(BM,{asm:'buf',step:o.sB||17,src}); const Wb=(p)=>new THREE.Vector3(...p).applyMatrix4(BM).toArray();
  ctx({asm:'dome',step:o.s3||18,src});
  P('mmu-tubes','חמישה צינורות PTFE 650 מ״מ מהמאגר ליחידה','Five PTFE tubes 650 mm, buffer to unit',{d:[.8,1,-.3],k:24},[U(...R.back.map((p,i)=>{ const a=W(p),a1=W([p[0],p[1]+4,p[2]-34]),b=Wb(B.inp[4-i]); return path([a,a1,[110+i*9,H0+40+i*4,zb-24-i*5],[X+20+i*13,H0-6+i*2,zb+26+i*4],[b[0],b[1]+34,b[2]-16],b],2,{n:8}); })),'ptfe']);
  P('mmu-data-cable','כבל MMU3 למדפסת','MMU to printer cable',{d:[-1,.6,-.4],k:40},[path([W(R.cable),W([R.cable[0]-30,R.cable[1]+2,R.cable[2]-26]),[-60,H0+20,zb-20],[-70,H0-60,zb-10],[-66,G.pocketY+30,zb-8],[-66,G.pocketY-6,zb+10]],3.2,{n:8}),'braid']);
  P('mousehole','מעבר כבל בגב','Cable pass at the back',{d:[0,0,-1],k:42,basis:'est'},[tube('y',-66,zb-3,6,4,G.pocketY+6,G.pocketY+12,16).add(box(-73,-59,G.pocketY+6,G.pocketY+12,zb+.2,zb+1.5)),'rubber']);
}
const o_dx=(G)=>24, V3=(x,y,z)=>new THREE.Vector3(x,y,z);
// half-space above the (tilted) base plane of the unit
const cut=(M)=>box(-300,300,-.02,300,-300,300).transform([...M.elements]);
