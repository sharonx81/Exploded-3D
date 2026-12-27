// Geometry helpers on top of manifold-3d. Units: mm. Y is up, +Z is the printer's front, +X its right side.
import Module from 'manifold-3d';
import * as THREE from 'three';
const wasm = await Module(); wasm.setup();
export const { Manifold, CrossSection, Mesh } = wasm;
export { THREE };

const AX = { // section (u,v) + extrusion w -> xyz
  x: (o) => [0,0,1,0, 0,1,0,0, 1,0,0,0, o,0,0,1],   // u=z v=y
  y: (o) => [1,0,0,0, 0,0,1,0, 0,1,0,0, 0,o,0,1],   // u=x v=z
  z: (o) => [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,o,1],   // u=x v=y
};
export const cs = (pts) => { let a=0; pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length]; a+=p[0]*q[1]-q[0]*p[1];}); return new CrossSection([a<0?[...pts].reverse():pts], 'NonZero'); };
export const rect = (u0,u1,v0,v1,r=0,n=20) => {
  if (!r) return cs([[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
  r = Math.min(r, (u1-u0)/2-0.001, (v1-v0)/2-0.001);
  return cs([[u0+r,v0+r],[u1-r,v0+r],[u1-r,v1-r],[u0+r,v1-r]]).offset(r,'Round',2,n);
};
export const circ = (u,v,r,n=24) => CrossSection.circle(r,n).translate([u,v]);
export const stad = (a,b,r,n=24) => CrossSection.hull([circ(...a,r,n),circ(...b,r,n)]);
export const ext = (ax, sec, a0, a1) => sec.extrude(a1-a0).transform(AX[ax](a0));
// extrusion of a CONVEX section with chamfered ends (c0 at a0, c1 at a1)
export const cham = (ax, sec, a0, a1, c0, c1=c0) => {
  const L=[]; const i=(d)=>d>0?sec.offset(-d,'Round',2,20):sec;
  if(c0>0) L.push(ext(ax,i(c0),a0,a0+c0)); if(c1>0) L.push(ext(ax,i(c1),a1-c1,a1));
  L.push(ext(ax,sec,a0+c0,a1-c1)); return L.length>1?Manifold.hull(L):L[0];
};
// softer edge: two-step bevel
export const soft = (ax, sec, a0, a1, r0, r1=r0) => {
  const L=[ext(ax,sec,a0+r0,a1-r1)]; const i=(d)=>sec.offset(-d,'Round',2,20);
  for (const [r,at,s] of [[r0,a0,1],[r1,a1,-1]]) if(r>0) for (const t of [0,30,60]) {
    const q=t*Math.PI/180, ins=r*(1-Math.sin(q)), dy=r*(1-Math.cos(q)); const p=at+s*dy;
    L.push(s>0?ext(ax,i(ins),p,p+0.01):ext(ax,i(ins),p-0.01,p)); }
  return Manifold.hull(L);
};
export const box = (x0,x1,y0,y1,z0,z1) => Manifold.cube([x1-x0,y1-y0,z1-z0]).translate([x0,y0,z0]);
// rounded box: rounded about axis ax, chamfer c at the ends
export const rbox = (x0,x1,y0,y1,z0,z1,r=1,c=0.4,ax='y') => {
  const s = ax==='y'?rect(x0,x1,z0,z1,r): ax==='x'?rect(z0,z1,y0,y1,r):rect(x0,x1,y0,y1,r);
  const [a,b] = ax==='y'?[y0,y1]:ax==='x'?[x0,x1]:[z0,z1];
  return cham(ax,s,a,b,Math.min(c,(b-a)/2.5));
};
// cylinder along axis at (p,q) = the two other coords in xyz order
const sec2 = { x:(p,q)=>[q,p], y:(p,q)=>[p,q], z:(p,q)=>[p,q] };
export const cyl = (ax,p,q,r,a0,a1,n=24,c=0) => { const [u,v]=sec2[ax](p,q); return c?cham(ax,circ(u,v,r,n),a0,a1,c):ext(ax,circ(u,v,r,n),a0,a1); };
export const cone = (ax,p,q,r0,r1,a0,a1,n=24) => { const [u,v]=sec2[ax](p,q); return Manifold.cylinder(a1-a0,r0,r1,n).translate([u,v,0]).transform(AX[ax](a0)); };
export const tube = (ax,p,q,ro,ri,a0,a1,n=24) => cyl(ax,p,q,ro,a0,a1,n).subtract(cyl(ax,p,q,ri,a0-1,a1+1,n));
export const U = (...a) => Manifold.union(a.flat());
export const H = (...a) => Manifold.hull(a.flat());
export const sph = (x,y,z,r,n=16) => Manifold.sphere(r,n).translate([x,y,z]);
export const gear = (ax,p,q,r,teeth,a0,a1,bore=0,depth=0) => {
  const [u,v]=sec2[ax](p,q); depth=depth||Math.min(1.6,r*0.18); const pts=[];
  for(let i=0;i<teeth;i++) for(const [f,rr] of [[0,r-depth],[.28,r-depth],[.42,r],[.86,r]]) { const t=(i+f)/teeth*2*Math.PI; pts.push([u+rr*Math.cos(t),v+rr*Math.sin(t)]); }
  let s=cs(pts); if(bore) s=s.subtract(circ(u,v,bore,20)); return ext(ax,s,a0,a1);
};
// tube along a list of 3D points (smoothed)
export const path = (pts, r, {n=8, seg, curve=true, r2}={}) => {
  const v=pts.map(p=>new THREE.Vector3(...p));
  const C = curve? new THREE.CatmullRomCurve3(v,false,'centripetal') : null;
  const N = seg|| (curve? Math.max(12,Math.min(70,Math.round(C.getLength()/9))) : v.length-1);
  const P=[]; for(let i=0;i<=N;i++) P.push(curve?C.getPointAt(i/N):v[i]);
  const T=P.map((p,i)=>new THREE.Vector3().subVectors(P[Math.min(N,i+1)],P[Math.max(0,i-1)]).normalize());
  let nrm=new THREE.Vector3(1,0,0); if(Math.abs(T[0].dot(nrm))>.9) nrm.set(0,1,0); nrm.cross(T[0]).normalize();
  const vp=[],tv=[];
  for(let i=0;i<=N;i++){ if(i){ const q=new THREE.Quaternion().setFromUnitVectors(T[i-1],T[i]); nrm.applyQuaternion(q);} const b=new THREE.Vector3().crossVectors(T[i],nrm);
    const rr=r2?r+(r2-r)*i/N:r;
    for(let j=0;j<n;j++){ const a=j/n*2*Math.PI; const p=P[i].clone().addScaledVector(nrm,Math.cos(a)*rr).addScaledVector(b,Math.sin(a)*rr); vp.push(p.x,p.y,p.z);} }
  for(let i=0;i<N;i++) for(let j=0;j<n;j++){ const a=i*n+j,b=i*n+(j+1)%n,c=a+n,d=b+n; tv.push(a,b,d,a,d,c); }
  const s=vp.length/3; vp.push(P[0].x,P[0].y,P[0].z,P[N].x,P[N].y,P[N].z);
  for(let j=0;j<n;j++){ tv.push(s,(j+1)%n,j); tv.push(s+1,N*n+j,N*n+(j+1)%n); }
  return new Manifold(new Mesh({numProp:3,vertProperties:new Float32Array(vp),triVerts:new Uint32Array(tv)}));
};
export const spring = (ax,p,q,R,w,a0,a1,turns,n=5) => {
  const pts=[]; const S=Math.round(turns*10); const at=(a,b,c)=>ax==='x'?[c,a,b]:ax==='y'?[a,c,b]:[a,b,c];
  for(let i=0;i<=S;i++){ const t=i/S,a=t*turns*2*Math.PI; pts.push(at(p+R*Math.cos(a),q+R*Math.sin(a),a0+w+(a1-a0-2*w)*t)); }
  return path(pts,w,{n,curve:false});
};
// closed belt around two pulleys, section plane (u,v), extruded along ax
export const belt = (ax,[u1,v1],[u2,v2],r,t,a0,a1) => ext(ax, stad([u1,v1],[u2,v2],r+t,28).subtract(stad([u1,v1],[u2,v2],r,28)), a0, a1);
export const grid = (ax,u0,u1,nu,v0,v1,nv,r,a0,a1,n=6) => { const L=[]; for(let i=0;i<nu;i++)for(let j=0;j<nv;j++) L.push(circ(u0+(u1-u0)*(nu>1?i/(nu-1):.5),v0+(v1-v0)*(nv>1?j/(nv-1):.5),r,n)); return ext(ax,CrossSection.union(L),a0,a1); };

// ---------- screws: origin at the head seat, shank along -Y, head along +Y ----------
const cache={};
export const screwDims = (spec) => { const m=spec.match(/([\d.]+)\*([\d.]+)/); return {d:+m[1],L:+m[2]}; };
export const screwGeom = (spec, head='cap') => {
  const key=spec+head; if(cache[key]) return cache[key];
  const {d,L}=screwDims(spec), r=d/2, n=8; let hd, hr, hh;
  if(head==='flat'){ hr=d*0.95; hh=d*0.55; hd=cone('y',0,0,r*.95,hr,-hh,0,16); }
  else if(head==='grub'){ hr=r; hh=0; hd=null; }
  else if(head==='pan'){ hr=d*0.95; hh=d*0.55; hd=cham('y',circ(0,0,hr,16),0,hh,0,hh*.4); }
  else { hr=d*0.9; hh=d*0.8; hd=cham('y',circ(0,0,hr,16),0,hh,0,.25); }
  const p=Math.max(1,L/9), top=head==='flat'?-hh:0, k=Math.max(2,Math.floor((L+top)/p)); const pr=[[0,top]];
  pr.push([r*.86,top]); for(let i=0;i<k;i++){ const y=top-i*p; pr.push([r*.84,y-.02],[r,y-p*.5]); }
  pr.push([r*.8,-L+.3],[r*.55,-L],[0,-L]);
  // revolve needs CCW profile in +x half-plane; result spins about Z -> map to Y
  let sh=Manifold.revolve(cs(pr.reverse()),n).transform([1,0,0,0, 0,0,1,0, 0,1,0,0, 0,0,0,1]);
  if(sh.volume()<0) throw new Error('bad revolve');
  let g=hd?U(sh,hd):sh; const hex=CrossSection.circle(d*.42,6);
  const t=head==='flat'?0.01:head==='grub'?.01:hh+.01, dp=head==='flat'?hh*.8:head==='grub'?d*.6:hh*.65;
  g=g.subtract(ext('y',hex,t-dp,t+.5));
  return cache[key]={g,d,L,hr,hh,head};
};
export const quatTo = (out) => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0), new THREE.Vector3(...out).normalize());
export const place = (pos,out=[0,1,0],spin=0) => { const q=quatTo(out).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),spin)); return new THREE.Matrix4().compose(new THREE.Vector3(...pos),q,new THREE.Vector3(1,1,1)); };
export const mat = (...ms) => ms.reduce((a,b)=>a.clone().multiply(b));
export const T = (x,y,z) => new THREE.Matrix4().makeTranslation(x,y,z);
export const RX=(a)=>new THREE.Matrix4().makeRotationX(a), RY=(a)=>new THREE.Matrix4().makeRotationY(a), RZ=(a)=>new THREE.Matrix4().makeRotationZ(a);

// ---------- materials: colour, roughness, metalness, opacity ----------
export const MAT = {
  medgreen:['#0b6650',.12,0,.6], mirror:['#dfe5e8',.08,.95], fep:['#dfe9ef',.08,0,.45], uvled:['#f0e27a',.3,0],
  porange:['#ee4d12',.55,0], pblack:['#25272a',.62,0], pgalaxy:['#2b2d33',.5,.1], powder:['#34373b',.7,.1], oak:['#b98d58',.6,0], oakdark:['#8d6638',.62,0], amber:['#e2460f',.12,0,.52], amberdeep:['#c94d12',.15,0,.68], resin:['#5b6066',.2,0,.8], // Prusa: printed orange and black, powder coat, Signature Oak, orange see-through lids, resin
  body:['#bfc4c5',.6,0], white:['#d6d9da',.55,0], dark:['#54585c',.6,0], black:['#1e2022',.55,0], rubber:['#141516',.95,0],
  alu:['#b4bac0',.38,.75], anod:['#7f868c',.45,.55], steel:['#a3a9af',.28,.9], blackox:['#2b2d30',.42,.7], zinc:['#c6cace',.28,.9],
  pcb:['#14211c',.6,.05], chip:['#0c0d0f',.4,0], cream:['#e7dcbd',.6,0], gold:['#caa04a',.35,.8], copper:['#c4763a',.35,.85],
  yellow:['#f3b31c',.5,0], orange:['#f58a1f',.5,0], green:['#22a350',.5,0], red:['#c5283d',.6,0], blue:['#2b5fc4',.6,0],
  glass:['#07090c',.12,.1], smoke:['#3a3f45',.2,0,.42], clear:['#aebac4',.1,0,.3], pei:['#7a6536',.85,.15], label:['#f4f5f5',.7,0], magnet:['#3a3c40',.8,.1],
  braid:['#26282b',.85,0], wire:['#8f9498',.6,0], ptfe:['#f1f3f4',.35,0], ceramic:['#efe9df',.7,0], coilwire:['#a85a2a',.4,.7], foam:['#33363a',.95,0], sticker:['#2f6fb0',.6,0], mesh:['#9aa1a7',.4,.7], graphite:['#414548',.62,0], gunmetal:['#4b5054',.42,.6], silver:['#b3b8bb',.42,.6], uigreen:['#27c06a',.5,0], uigrey:['#5b6670',.5,0], smokeblack:['#2a2d31',.5,0], umber:['#434245',.5,.25], carbide:['#5f6468',.3,.85],
};
