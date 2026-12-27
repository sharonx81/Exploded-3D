// P2S / X2D family: shared chassis 392 x 406 x 478 mm. Common numbers and small helpers.
import { cs,THREE,T,ext,circ,CrossSection } from '../../engine/lib.mjs';
export const PI=Math.PI, W=196, D=203, H=478;
export const RU=397, RL=353, BA=388, BB=363;     // X rods, upper and lower belt (heights)
export const GZ=-10, HX=12, YR=176, YY=375;      // gantry z, toolhead x, Y rod x and height
export const BED=196, BZ=8;                      // print surface height, bed centre z
export const ZS=[[-152,128],[152,128],[0,-164]]; // lead screws
export const ZR=[[-152,102],[152,102],[36,-164]];// guide rods
// strip of width w along a polyline in a section plane
export const stroke=(p,w)=>{ const L=[],R=[]; p.forEach((q,i)=>{ const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)]; let t=[q[0]-a[0],q[1]-a[1]],s=[b[0]-q[0],b[1]-q[1]]; const n=(v)=>{const l=Math.hypot(...v);return l<1e-9?null:[v[0]/l,v[1]/l];}; const t1=n(t)||n(s),t2=n(s)||t1; let m=n([t1[0]+t2[0],t1[1]+t2[1]]); const k=w/2/Math.max(.4,m[0]*t1[0]+m[1]*t1[1]); L.push([q[0]-m[1]*k,q[1]+m[0]*k]); R.push([q[0]+m[1]*k,q[1]-m[0]*k]); }); return cs([...L,...R.reverse()]); };
export const arc=(cx,cz,r,a0,a1,n)=>{ n=n||Math.max(2,Math.round(Math.abs(a1-a0)/22)); return [...Array(n+1)].map((_,i)=>{ const a=(a0+(a1-a0)*i/n)*PI/180; return [cx+r*Math.cos(a),cz+r*Math.sin(a)]; }); };
export const mx=(L)=>L.map(([p,o,s])=>[[-p[0],p[1],p[2]],[-o[0],o[1],o[2]],s]); // mirror screws in x
export const I=T(0,0,0);
import { box as box0, rbox as rbox0 } from '../../engine/lib.mjs';
const so=(a)=>{ for(const i of [0,2,4]) if(a[i]>a[i+1]) [a[i],a[i+1]]=[a[i+1],a[i]]; return a; };
export const box=(...a)=>box0(...so(a)), rbox=(...a)=>rbox0(...so(a.slice(0,6)),...a.slice(6)); // corners in any order
