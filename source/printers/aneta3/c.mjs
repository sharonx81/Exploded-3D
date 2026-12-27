// Anet A3: shared dimensions (mm) and helpers. Outer size 315 x 333 x 375 is from the manual; the rest is measured off photos.
import { cs,rect,circ,stad,ext,cham,box,cyl,tube,U,path,sph,CrossSection,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S } from '../../engine/reg.mjs';
export const PI=Math.PI, W=157.5, D=166.5, H=375, t=6;
export const XC=-4;                       // centre line of the mechanics
export const XL=XC-127, XR=XC+127;        // the two Y rods
export const YR=331, YS=349, ZS=151;      // Y rod height, cross shaft height and distance
export const YX=288, RD=35;               // X rods height, half distance between them
export const ZC=6, XH=-14;                // pose of the gantry (z) and of the carriage (x)
export const ZZ=-127, ZRX=53;             // Z axis line and half distance of its rods
export const DK=66;                       // top of the deck
export const YB=160;                      // top of the bed plate in this pose
// aluminium-plastic panel: silver core with two black skins, so that the cut edges show bright as on the real one
export const acm=(ax,sec,a0,a1)=>[[ext(ax,sec,a0+.45,a1-.45),'silver'],[U(ext(ax,sec,a0,a0+.44),ext(ax,sec,a1-.44,a1)),'chip']];
export const round=(sec,r)=>sec.offset(-r,'Round',2,20).offset(2*r,'Round',2,20).offset(-r,'Round',2,20);
export const uni=(...a)=>CrossSection.union(a.flat(9));
// threaded insert hidden in the edge of a panel: the photos show plain screws and no slots on the faces
export const insert=()=>tube('y',0,0,2.3,1.52,-4.5,4.5,14).add(tube('y',0,0,2.6,1.52,-4.5,-3.2,14)).add(tube('y',0,0,2.6,1.52,3.2,4.5,14));
export const nut=(r=3.05,h=2.4,b=1.5)=>ext('y',CrossSection.circle(r,6).subtract(circ(0,0,b,12)),-h/2,h/2);
export const wash=(R=3.4,r=1.6,h=.5)=>tube('y',0,0,R,r,0,h,16);
export const toY=(p,d)=>{ const q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(...d).normalize()); return new THREE.Matrix4().compose(new THREE.Vector3(...p),q,new THREE.Vector3(1,1,1)); };
// black spiral wrap around a cable bundle: smooth core plus a raised helix
export const wrap=(pts,r=4.2,turn=11)=>{ const v=pts.map(p=>new THREE.Vector3(...p)), C=new THREE.CatmullRomCurve3(v,false,'centripetal'), L=C.getLength(), N=Math.round(L/turn*8), h=[]; let n=new THREE.Vector3(1,0,0), T0=C.getTangentAt(0); if(Math.abs(T0.dot(n))>.9) n.set(0,1,0); n.cross(T0).normalize();
  for(let i=0;i<=N;i++){ const f=.01+.98*i/N, q=C.getPointAt(f), tn=C.getTangentAt(f); n.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(T0,tn)); T0=tn; const b=new THREE.Vector3().crossVectors(tn,n), a=i/8*2*PI; h.push(q.addScaledVector(n,Math.cos(a)*r).addScaledVector(b,Math.sin(a)*r).toArray()); }
  return [[path(pts,r,{n:9}).add(path(h,.75,{n:4,curve:false})),'black']]; };
// plain letters for the front plate (own drawing, not the maker's logo)
const G={A:[[[0,0],[.5,1],[1,0]],[[.2,.36],[.8,.36]]],n:[[[0,0],[0,.68]],[[0,.45],[.25,.68],[.6,.68],[.8,.5],[.8,0]]],e:[[[0,.36],[.8,.36],[.8,.5],[.6,.68],[.2,.68],[0,.5],[0,.18],[.2,0],[.6,0],[.8,.12]]],t:[[[.25,1],[.25,.15],[.4,0],[.6,0]],[[0,.68],[.6,.68]]]};
export const word=(s,h,w=1)=>{ const L=[]; let u=0; for(const c of s){ for(const pl of G[c]) for(let i=1;i<pl.length;i++) L.push(CrossSection.hull([circ(u+pl[i-1][0]*h*.62,pl[i-1][1]*h,w/2,6),circ(u+pl[i][0]*h*.62,pl[i][1]*h,w/2,6)])); u+=({A:1,n:.8,e:.8,t:.6}[c])*h*.62+h*.2; } return CrossSection.union(L); };
// the five ball rows of a linear bearing, kept together as one part: axis Y, n balls in a row
export const ballCage=(n)=>U([0,1,2,3,4].flatMap(k=>[...Array(n)].map((_,i)=>sph(4.9*Math.sin(k*2*PI/5),-(n-1)*.95+i*1.9,4.9*Math.cos(k*2*PI/5),.8,7))));
