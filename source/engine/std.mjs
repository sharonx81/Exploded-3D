// Shared standard parts. Two kinds of helper:
//  - bodies: return [[geometry, material], ...] to hand to P(), in a local frame named in the comment;
//  - groups (they take id, he, en, o, M): register several parts at once. o is the usual options object
//    (asm, step, src, d, k, basis...), M places the local frame. Inner parts get basis 'est' unless told otherwise.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,belt,grid,sph,CrossSection,Manifold,T,RX,RY,RZ,place,mat,THREE } from './lib.mjs';
import { P,S,parts } from './reg.mjs';
const PI=Math.PI, I=new THREE.Matrix4();
const V=(v)=>new THREE.Vector3(...v);
// put screws given in the local frame of M into the world: list of [pos,out,spin]
export const loc=(M,list)=>list.map(([p,o,s=0])=>[V(p).applyMatrix4(M).toArray(),V(o).transformDirection(M).toArray(),s]);
const tdir=(M,d)=>V(d).transformDirection(M).toArray();

// ---- bearing: axis Y, base at y=0
export const bearing=(R,r,h)=>[[U(tube('y',0,0,R,R*.82,0,h,20),tube('y',0,0,r+(R-r)*.24,r,0,h,16)),'steel'],[U([...Array(7)].map((_,i)=>{const a=i/7*2*PI,m=(r+(R-r)*.24+R*.82)/2;return cyl('y',m*Math.cos(a),m*Math.sin(a),(R*.82-r-(R-r)*.24)/2.1,h*.2,h*.8,8);})),'zinc'],[tube('y',0,0,R*.815,r+(R-r)*.25,h*.02,h*.14,16),'black']];
// flanged ball-bearing idler (belt runs on it): axis Y, base 0, height h
export const idler=(R,r,h,teeth=0)=>[[U(teeth?gear('y',0,0,R,teeth,1,h-1,r+1.2,.7):tube('y',0,0,R,r+1.2,1,h-1,28),tube('y',0,0,R+1.6,r+1.2,0,1,28),tube('y',0,0,R+1.6,r+1.2,h-1,h,28)),'alu'],[tube('y',0,0,r+1.18,r,0.2,h-.2,16),'steel']];

// ---- stepper motor. Local: shaft along +Y, front face at y=0, body below. size 42 = NEMA 17, 35 = NEMA 14
export const motor=(id,he,en,o,M,{len=38,shaft=20,pulley=null,store,basisMain='doc',size=42,pd}={})=>{
  const s=size/2, sc=size/42, at=[M], base={...o}, n=(k)=>`${id}-${k}`, ax=(k,r)=>({k:(o.k||50)+k,basis:r||'est',parent:n('front')});
  const sq=(y0,y1,ch)=>cham('y',cs([[-s,-s+ch],[-s+ch,-s],[s-ch,-s],[s,-s+ch],[s,s-ch],[s-ch,s],[-s+ch,s],[-s,s-ch]]),y0,y1,.4*sc);
  const hol=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[a*15.5*sc,b*15.5*sc]), holes=(r,a,b)=>U(hol.map(([x,z])=>cyl('y',x,z,r*sc,a,b,10)));
  P(n('front'),he,en,{...base,basis:basisMain,store,note:'החלקים הפנימיים של המנוע הם הערכה'},[[sq(-9*sc,0,4*sc).add(cyl('y',0,0,11*sc,-.5,1.8*sc,28)).subtract(U(cyl('y',0,0,3.4*sc,-20,5),cyl('y',0,0,8*sc,-9.1*sc,-5*sc,24),holes(1.5,-20,5))),'alu']],at);
  const poles=[...Array(8)].map((_,i)=>box(-2.6*sc,2.6*sc,-len+9*sc,-9.02*sc,11.6*sc,17*sc).rotate([0,i*45,0]));
  P(n('stator'),he+': סטטור',en+' stator',{...base,...ax(1)},[[sq(-len+9*sc,-9.02*sc,3*sc).subtract(U(cyl('y',0,0,16.6*sc,-99,9,32),holes(1.6,-99,9))).add(U(poles)),'black'],
    [U([...Array(8)].map((_,i)=>rbox(-4.2*sc,4.2*sc,-len+7.4*sc,-7.4*sc,12.4*sc,15.8*sc,1.4*sc,0,'z').subtract(box(-2.7*sc,2.7*sc,-len+8.9*sc,-8.9*sc,0,30)).rotate([0,i*45,0]))),'copper']],at);
  P(n('rotor'),he+': רוטור',en+' rotor',{...base,...ax(2)},[[gear('y',0,0,11.2*sc,25,-len+10*sc,-len/2-1,2.55*sc,.7*sc).add(gear('y',0,0,11.2*sc,25,-len/2+1,-10*sc,2.55*sc,.7*sc)),'steel'],[tube('y',0,0,9*sc,2.55*sc,-len/2-.99,-len/2+.99),'magnet']],at);
  P(n('shaft'),he+': ציר',en+' shaft',{...base,...ax(3)},[[cyl('y',0,0,2.5*sc,-len+3*sc,shaft,16,.4),'steel']],at);
  P(n('bearing'),he+': מסב',en+' bearing',{...base,...ax(4)},bearing(7.8*sc,2.55*sc,4*sc),[mat(M,T(0,-9*sc,0)),mat(M,T(0,-len+4.4*sc,0))]);
  P(n('rear'),he+': מכסה אחורי',en+' rear cap',{...base,...ax(5)},[[sq(-len,-len+8.98*sc,4*sc).subtract(U(cyl('y',0,0,8*sc,-len+4.3*sc,0,24),holes(1.6,-99,9))),'alu'],[box(-7*sc,7*sc,-len+1,-len+8*sc,s+.01,s+4*sc),'cream']],at);
  S(n('through'),he+': בורג ארוך',en+' through screw',`M${sc<.9?2.5:3}*${Math.round(len-3)}`,loc(M,hol.map(([x,z])=>[[x,-len+1.2,z],[0,-1,0]])),{...base,d:undefined,k:undefined,parent:n('rear'),basis:'est',m:'zinc'});
  if(pulley){ const [a,b,r]=pulley; P(n('pulley'),he+': גלגל שיניים לרצועה',en+' pulley',{...base,d:pd||tdir(M,[0,1,0]),k:(o.k||50)+1,basis:'photo'},[[U(gear('y',0,0,r,20,a+1.2,b-1.2,2.55*sc,.7),tube('y',0,0,r+1.8,2.55*sc,a,a+1.2,24),tube('y',0,0,r+1.8,2.55*sc,b-1.2,b,24)),'black']],at); }
};
// round can motor (feeder, extruder, servo). Local: shaft +Y, front at 0
export const canMotor=(id,he,en,o,M,{r=14,len=20,shaft=10,sr=1.5,pinion=null,m='alu'}={})=>{
  P(id,he,en,o,[[cham('y',circ(0,0,r,40),-len,0,.8).add(cyl('y',0,0,r*.35,0,1.4,20)).subtract(U(cham('y',circ(0,0,r-1,36),-len+1.2,-1.2,0),cyl('y',0,0,sr+.15,-9,9,12))),m]],[M]);
  P(id+'-coil',he+': סליל',en+' winding',{...o,k:(o.k||50)+1,parent:id,basis:'est'},[[tube('y',0,0,r-1.1,r*.62,-len+2.6,-2.6,32),'copper']],[M]);
  P(id+'-rotor',he+': רוטור וציר',en+' rotor and shaft',{...o,k:(o.k||50)+2,parent:id,basis:'est'},[[tube('y',0,0,r*.58,sr+.01,-len+2.6,-2.6,24),'magnet'],[cyl('y',0,0,sr,-len+1.3,shaft,14,.2),'steel']],[M]);
  if(pinion){ const [a,b,pr,t]=pinion; P(id+'-pinion',he+': גלגל שיניים',en+' pinion',{...o,k:(o.k||50)+3,d:tdir(M,[0,1,0]),basis:'est'},[[gear('y',0,0,pr,t,a,b,sr+.02),'steel']],[M]); }
};

// ---- profile rail (MGN). Local: along Z from a0 to a1, base plane y=0, up +Y, width w. n screws
export const railSec=(w=12,h=8)=>cs([[-w/2,0],[w/2,0],[w/2,h*.42],[w/2-w*.12,h*.55],[w/2-w*.12,h*.7],[w/2,h*.82],[w/2,h],[-w/2,h],[-w/2,h*.82],[-w/2+w*.12,h*.7],[-w/2+w*.12,h*.55],[-w/2,h*.42]]);
export const rail=(id,he,en,o,M,{a0,a1,w=12,h=8,pitch=25,spec='M3*8',screwBasis='est',store}={})=>{ const L=a1-a0,n=Math.max(2,Math.floor((L-10)/pitch)+1),z0=(a0+a1)/2-(n-1)*pitch/2, zs=[...Array(n)].map((_,i)=>z0+i*pitch);
  P(id,he,en,{...o,store},[[ext('z',railSec(w,h),a0,a1).subtract(U(zs.map(z=>cyl('y',0,z,w*.26,h*.52,h+1,14)))),'steel']],[M]);
  S(id+'-screw','בורג '+he,en+' screw',spec,loc(M,zs.map(z=>[[0,h*.52,z],[0,1,0]])),{...o,d:undefined,k:undefined,parent:id,m:'zinc',basis:screwBasis}); };
// carriage on that rail, centred at z. holes hx,hy half spacing
export const carriage=(id,he,en,o,M,{z=0,w=27,l=45,h0=3,h1=13,rw=12,hx=10,hz=10}={})=>{ const at=[mat(M,T(0,0,z))];
  P(id,he,en,o,[[rbox(-w/2,w/2,h0,h1,-l/2+6,l/2-6,.8,.4).subtract(U(box(-rw/2-.2,rw/2+.2,h0-1,8.4,-l,l),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('y',a*hx,b*hz,1.4,h1-5,h1+1,12)))),'steel']],at);
  P(id+'-cap',he+': מכסה קצה',en+' end cap',{...o,k:(o.k||50)-.5,parent:id,basis:'photo'},[[rbox(-w/2+.3,w/2-.3,h0+.2,h1-.4,0,5.6,1,.4).subtract(box(-rw/2-.3,rw/2+.3,h0-1,8.5,-1,7)),'black']],[mat(M,T(0,0,z+l/2-5.9)),mat(M,T(0,0,z-l/2+.3))]);
  P(id+'-balls',he+': טור כדוריות',en+' ball row',{...o,k:(o.k||50)-.7,parent:id,basis:'est'},[[U([...Array(9)].map((_,i)=>sph(0,0,-(l/2-8)+i*(l-16)/8,1,8))),'zinc']],[mat(M,T(rw/2+1.3,5,z)),mat(M,T(-rw/2-1.3,5,z))]); };
// linear ball bearing LMxxUU. Local: axis Y centred at 0
export const linBearing=(R,r,l)=>[[tube('y',0,0,R,R-1.3,-l/2,l/2,28).subtract(U(tube('y',0,0,R+1,R-.5,l/2-3,l/2-2,28),tube('y',0,0,R+1,R-.5,-l/2+2,-l/2+3,28))),'steel'],[tube('y',0,0,R-1.35,r+.05,-l/2+.6,l/2-.6,24).subtract(U([...Array(5)].map((_,i)=>box(-.9,.9,-l/2+3,l/2-3,0,R).rotate([0,i*72,0])))),'black']];
// trapezoid lead screw: axis Y from a0 to a1, outer radius r, pitch p; plain ends (below a0+e0, above a1-e1)
export const leadScrew=(r,a0,a1,{p=4,e0=0,e1=0,re=r*.75}={})=>{ const s=[], y0=a0+e0,y1=a1-e1,c=r*.8; const pr=[[0,y0],[c,y0]]; for(let y=y0;y<y1-p;y+=p) pr.push([c,y+p*.12],[r,y+p*.32],[r,y+p*.68],[c,y+p*.88]); pr.push([c,y1],[0,y1]); let g=Manifold.revolve(cs(pr),14).transform([1,0,0,0, 0,0,1,0, 0,1,0,0, 0,0,0,1]); if(g.volume()<0) g=Manifold.revolve(cs(pr),14).mirror([0,0,1]).transform([1,0,0,0, 0,0,1,0, 0,1,0,0, 0,0,0,1]);
  if(e0) s.push(cyl('y',0,0,re,a0,y0+.5,14,.3)); if(e1) s.push(cyl('y',0,0,re,y1-.5,a1,14,.3)); return s.length?U(g,...s):g; };
// timing pulley: axis Y, base 0
export const pulley=(r,teeth,h,bore,hub=0)=>U(gear('y',0,0,r,teeth,1,h-1,bore,.7),tube('y',0,0,r+1.6,bore,0,1.01,28),tube('y',0,0,r+1.6,bore,h-1.01,h,28),...(hub?[tube('y',0,0,r*.8,bore,h-.01,h+hub,24)]:[]));

// ---- axial fan. Local: axis Y, frame from y=0 to th, centred. Registers frame, rotor, motor (screws only if spec)
export const fan=(id,he,en,o,M,{size=40,th=10,blades=7,m='black',mr='dark',spec=null,store,corner=.41,basisIn='est'}={})=>{ const s=size/2,hb=size*.21,rb=size*.46; const c=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[a*size*corner,b*size*corner]);
  P(id,he,en,{...o,store},[[cham('y',rect(-s,s,-s,s,size*.07,16),0,th,.4).subtract(U(cyl('y',0,0,s*.955,-1,th+1,44),...c.map(([x,z])=>cyl('y',x,z,size*.045+.4,-1,th+1,12)))).add(U(cyl('y',0,0,hb*.95,0,th*.16,28),...[0,90,180,270].map(a=>box(hb*.8,s*.97,0,th*.12,-size*.022,size*.022).rotate([0,a+25,0])))),m]],[M]);
  P(id+'-rotor',he+': להבים',en+' rotor',{...o,k:(o.k||50)+1,parent:id,d:tdir(M,[0,1,0]),basis:basisIn},[[U(cham('y',circ(0,0,hb,32),th*.2,th*.92,0,.5).subtract(cyl('y',0,0,hb-1,th*.1,th*.82,28)),...[...Array(blades)].map((_,i)=>H(box(hb*.9,hb,th*.24,th*.3,-size*.03,size*.01),box(hb*.9,hb,th*.8,th*.86,size*.05,size*.09),box(rb-.6,rb,th*.24,th*.3,-size*.12,-size*.08),box(rb-.6,rb,th*.8,th*.86,size*.05,size*.09)).rotate([0,i*360/blades,0]))),mr]],[M]);
  P(id+'-motor',he+': מנוע',en+' motor',{...o,k:(o.k||50)+.5,parent:id,d:tdir(M,[0,1,0]),basis:basisIn},[[tube('y',0,0,hb-1.5,1.2,th*.24,th*.7,24),'copper'],[cyl('y',0,0,1.1,th*.17,th*.79,10),'steel']],[M]);
  if(spec) S(id+'-screw','בורג '+he,en+' screw',spec,loc(M,c.map(([x,z])=>[[x,th,z],[0,1,0]])),{...o,d:undefined,k:undefined,parent:id}); };
// ---- radial blower. Local: axis Y, 0..th, round body radius R, outlet towards +X of width w
export const blower=(id,he,en,o,M,{R=25,th=15,w=20,out=8,m='black',store,blades=20,basisIn='est'}={})=>{ const outer=CrossSection.union([circ(0,0,R,48),rect(0,R+out,R-w,R)]), inn=CrossSection.union([circ(0,0,R-1.4,44),rect(0,R+out+2,R-w+1.4,R-1.4)]);
  P(id,he,en,{...o,store},[[cham('y',outer.hull().intersect(outer),0,th,0).subtract(U(ext('y',inn,1.4,th+1))).add(cyl('y',0,0,R*.42,1.3,2.2,28)),m]],[M]);
  P(id+'-lid',he+': מכסה',en+' lid',{...o,k:(o.k||50)+3,parent:id,d:tdir(M,[0,1,0]),basis:'photo'},[[ext('y',outer.subtract(circ(0,0,R*.68,36)),th+.02,th+1.4),m]],[M]);
  P(id+'-rotor',he+': מאיץ',en+' impeller',{...o,k:(o.k||50)+2,parent:id,d:tdir(M,[0,1,0]),basis:basisIn},[[U(cyl('y',0,0,R*.8,2.6,3.6,36),tube('y',0,0,R*.4,R*.4-1,3.5,th*.8,24),...[...Array(blades)].map((_,i)=>box(R*.6,R*.82,3.5,th*.88,-.45,.45).rotate([0,20,0]).rotate([0,i*360/blades,0]).translate([0,0,0])).map(b=>b.intersect(cyl('y',0,0,R*.86,0,th,40)))),'dark']],[M]);
  P(id+'-motor',he+': מנוע',en+' motor',{...o,k:(o.k||50)+1,parent:id,d:tdir(M,[0,1,0]),basis:basisIn},[[tube('y',0,0,R*.36,1.2,3.7,th*.7,24),'copper'],[cyl('y',0,0,1.1,2.25,th*.8,10),'steel']],[M]); };

// ---- circuit board. Local: lies in XZ, bottom y=0, thickness 1.6, components up. Coordinates from its centre.
//   chips:[[x,z,w,d,h?]], conns:[[x,z,w,d,h?]] (cream), blacks: same (black connectors), caps:[[x,z,r,h?]], tall:[[x,z,w,d,h]] shields (zinc), holes:[[x,z]]
export const pcb=(w,d,{chips=[],conns=[],blacks=[],caps=[],tall=[],holes=[],r=2,m='pcb',cut=null,fill=0,seed=7}={})=>{ let b=ext('y',rect(-w/2,w/2,-d/2,d/2,r),0,1.6); if(holes.length) b=b.subtract(U(holes.map(([x,z])=>cyl('y',x,z,1.7,-1,3,12)))); if(cut) b=b.subtract(cut);
  const y=1.62, bx=([x,z,a,c,h=1.6])=>box(x-a/2,x+a/2,y,y+h,z-c/2,z+c/2), sock=([x,z,a,c,h=6])=>rbox(x-a/2,x+a/2,y,y+h,z-c/2,z+c/2,.6,.3).subtract(box(x-a/2+.9,x+a/2-.9,y+1.6,y+h+1,z-c/2+.9,z+c/2-.9)); const out=[[b,m]];
  // a scatter of small parts that keeps clear of the listed ones
  const busy=[...chips,...conns,...blacks,...tall].map(([x,z,a,c])=>[x,z,a/2+1.6,c/2+1.6]).concat(caps.map(([x,z,q])=>[x,z,q+1.6,q+1.6]),holes.map(([x,z])=>[x,z,4,4])); let s=seed; const rnd=()=>(s=(s*16807)%2147483647)/2147483647; const sm=[]; for(let i=0,t=0;i<fill&&t<fill*8;t++){ const x=(rnd()-.5)*(w-7),z=(rnd()-.5)*(d-7); if(busy.some(([a,c,p,q])=>Math.abs(x-a)<p&&Math.abs(z-c)<q)) continue; busy.push([x,z,2.2,2.2]); i++; const v=rnd()>.5; sm.push([x,z,v?2.4:1.3,v?1.3:2.4,.8]); }
  if(chips.length||sm.length) out.push([U([...chips.map(bx),...sm.map(bx)]),'chip']); if(conns.length) out.push([U(conns.map(sock)),'cream']); if(blacks.length) out.push([U(blacks.map(sock)),'black']); if(tall.length||caps.length) out.push([U([...tall.map(([x,z,a,c,h])=>rbox(x-a/2,x+a/2,y,y+h,z-c/2,z+c/2,.8,.3)),...caps.map(([x,z,q,h=8])=>cyl('y',x,z,q,y,y+h,16,.3))]),'zinc']); return out; };
// screws for its holes: standing on the board
export const pcbScrews=(id,he,en,spec,o,M,holes)=>S(id,he,en,spec,loc(M,holes.map(([x,z])=>[[x,1.6,z],[0,1,0]])),o);

// ---- 24 V power supply in a perforated case. Local: lies in XZ, centred, y 0..h, terminals at +Z end
export const psu=(id,he,en,o,M,{w=100,d=160,h=36,store,spec='M3*6'}={})=>{ const t=1.2;
  P(id,he,en,{...o,store},[[box(-w/2,w/2,0,h,-d/2,d/2).subtract(U(box(-w/2+t,w/2-t,t,h+1,-d/2+t,d/2+1))),'zinc']],[M]);
  P(id+'-board',he+': מעגל',en+' board',{...o,k:(o.k||50)+1,parent:id,basis:'est'},pcb(w-6,d-8,{caps:[[-w*.28,-d*.3,9,24],[-w*.28,-d*.16,9,24],[w*.3,d*.12,5,16],[w*.3,d*.22,5,16],[w*.3,d*.32,5,16]],tall:[[0,-d*.02,w*.36,d*.24,24],[-w*.02,-d*.33,w*.2,d*.16,20]],chips:[[w*.32,-d*.2,8,30,18],[-w*.36,d*.14,6,34,20]],fill:16}),[mat(M,T(0,4,-2))]);
  P(id+'-terminal',he+': מהדקים',en+' terminal block',{...o,k:(o.k||50)+2,parent:id,basis:'est'},[[box(-w*.4,w*.4,6,18,d/2-13,d/2-2).subtract(U([...Array(7)].map((_,i)=>box(-w*.4+3+i*w*.8/7,-w*.4+w*.8/7-1+i*w*.8/7,11,19,d/2-11,d/2-1)))),'black']],[M]);
  P(id+'-cover',he+': מכסה מחורר',en+' cover',{...o,k:(o.k||50)+4,parent:id,d:tdir(M,[0,1,0]),basis:'photo'},[[box(-w/2,w/2,h+.02,h+t,-d/2,d/2-14).subtract(grid('y',-w*.4,w*.4,11,-d*.42,d*.32,17,2.1,h-2,h+4)),'zinc']],[M]);
  S(id+'-cover-screw','בורג מכסה '+he,en+' cover screw',spec,loc(M,[[-w/2+5,-d/2+6],[w/2-5,-d/2+6],[-w/2+5,d/2-22],[w/2-5,d/2-22]].map(([x,z])=>[[x,h+t,z],[0,1,0]])),{...o,d:undefined,k:undefined,parent:id+'-cover',basis:'est'}); };

// ---- panels and trim
// long slots for ventilation, cut out of a wall: n slots of l x w, pitch p, in the (u,v) plane of axis ax, centred on (u,v)
export const slots=(ax,u,v,n,l,w,p,a0,a1,vert=false)=>ext(ax,CrossSection.union([...Array(n)].map((_,i)=>{ const q=(i-(n-1)/2)*p; return vert?rect(u+q-w/2,u+q+w/2,v-l/2,v+l/2,w/2-.01,8):rect(u-l/2,u+l/2,v+q-w/2,v+q+w/2,w/2-.01,8); })),a0,a1);
// smooth cable
export const cable=(pts,r=1.4,m='black',n=8)=>[path(pts,r,{n}),m];
