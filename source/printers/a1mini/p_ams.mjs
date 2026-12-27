import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,sph,CrossSection,T,RX,RY,RZ,place,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx,asm,STORE } from './reg.mjs';
import { bearing } from './p_yz.mjs';
const PI=Math.PI;
export const XA=285, YA=183, TILT=47*PI/180;
export const M=mat(T(XA,YA,0),RX(TILT)); // local: X thickness, Y normal (up-front), Z towards the lower lobe
const L=(...m)=>mat(M,...m), W0=T(XA,0,0);
const LZ=105, ST_=STORE;
const scrL=(p,o,s=0)=>{ const v=new THREE.Vector3(...p).applyMatrix4(M), d=new THREE.Vector3(...o).transformDirection(M); return [v.toArray(),d.toArray(),s]; };
// ---------- body ----------
asm('ams','AMS lite: גוף ומעמד');
ctx({asm:'ams',step:13,src:['amsb']});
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
ctx({asm:'ams',step:13,src:['amsc']});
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
ctx({asm:'feeder',step:14,src:['amsc']});
const PZ=2, V0=62; // feeder bottom level
const rodOut=U(soft('x',cs([[-64,47],[-46,21.4],[46,21.4],[64,47]]).offset(-1).offset(1,'Round',2,12),-23,23,8,8),cyl('y',0,PZ,15,44,152,36,1.5));
const rodIn=U(ext('x',cs([[-60,45],[-45,21],[45,21],[60,45]]).offset(-.5),-20.6,20.6).translate([0,-1.4,0]),box(-20.6,20.6,18,24,-43,43),cyl('y',0,PZ,13,40,149.6,32));
const port=(s)=>{const a=s*24.6,b=s*10; return U(ext('x',rect(PZ-13,PZ+13,V0+44,V0+76,7),Math.min(s*21.8,a),Math.max(s*21.8,a)),ext('x',rect(PZ-9,PZ+9,V0+48,V0+72,5),Math.min(a,b),Math.max(a,b)));};
const portIn=ext('x',rect(PZ-7,PZ+7,V0+50,V0+70,4),-30,30);
P('ams-rod','תושבת המזינים','AMS Filament Holder Rod',{d:[0,1,0],k:8},[[U(rodOut,port(1),port(-1)).subtract(U(rodIn,portIn)),'white']],[M]);
S('ams-rod-screw','בורג תושבת המזינים','AMS Filament Holder Rod screw','BT3*6',[-1,1].flatMap(s=>[-38,38].map(z=>scrL([s*20.6,28,z],[s,0,0]))),{parent:'ams-rod',code:'B0021',m:'zinc'});
// ---------- feeders ----------
const FC=[-71.5,14], D=[24,-12], A=[-18,-30];
ctx({asm:'feeder',step:14,src:['amsf']});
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
ctx({asm:'feeder',step:14,src:['amsf','amsn']});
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
ctx({asm:'feeder',step:14,src:['amsc']});
const har=(s,x)=>path([[s*40,V0+66,8],[s*24,V0+60,3+x],[s*6,V0+52,2+x],[s*3+x*.6,V0+20,0+x],[s*2,36,s*16+x],[-7.6,12,s*22+x*1.4]],1.05,{n:6});
P('feeder-cable-left','כבל המזין השמאלי (שחור-אדום)','Left feeder cable, black and red',{d:[-1,0,0],k:30},[[har(-1,-1.3),'black'],[har(-1,1.3),'red']],[M]);
P('feeder-cable-right','כבל המזין הימני (כחול-לבן)','Right feeder cable, blue and white',{d:[1,0,0],k:30},[[har(1,-1.3),'blue'],[har(1,1.3),'white']],[M]);
// ---------- rotary spool holders ----------
asm('spool','AMS lite: תופסני גלילים');
ctx({asm:'spool',step:15,src:['claw','amsc']});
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
export const NLR=[NL,NR];
