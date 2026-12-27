// shared numbers and shapes of the HT90. Delta: three towers, rear one at z=-222, the others turned by 120 degrees
import { cs,rect,circ,ext,T,RY,mat,CrossSection,THREE } from '../../engine/lib.mjs';
export const PI=Math.PI, RT=222, H0=12, H1=1040, FLOOR=108, CEIL=936, BED=134;
export const YC=907, YH=602, NOZ=558, BU=29, BZ=26, HR=46; // carriage ball height, head ball height, nozzle, half spacing of a pair, ball depth, ball radius on the head
export const A=[0,2*PI/3,-2*PI/3], TW=A.map(a=>mat(RY(a),T(0,0,-RT)));
export const DR=300, DZ=-35;                       // door arc
export const arcZ=(x,r=DR)=>DZ+Math.sqrt(r*r-x*x);
const side=[[212.5,175],[250,108],[263,60],[265,20],[263,-40],[252,-92],[230,-140],[199,-181],[160,-214],[114,-240],[60,-258],[44,-262]];
const front=(x1)=>[...Array(25)].map((_,i)=>{ const x=-x1+2*x1*i/24; return [x,arcZ(x)]; });
export const OUT=cs([...front(206),...side,...side.slice().reverse().map(([x,z])=>[-x,z])]); // whole outline, u=x v=z
export const inn=(d)=>OUT.offset(-d,'Miter',4);
export const towerBox=(g=0)=>CrossSection.union(A.map(a=>rect(-40-g,40+g,-RT-40-g,-RT+8+g).rotate(-a*180/PI)));
export const band=(r0,r1,x1,n=48)=>{ const p=(r,s)=>[...Array(n+1)].map((_,i)=>{ const x=(-x1+2*x1*i/n)*s; return [x,arcZ(x,r)]; }); return cs([...p(r1,1),...p(r0,-1)]); };
export const onWall=(deg,y,r,dy=0)=>mat(RY(deg*PI/180),T(0,y,r)); // local z outwards, x sideways
export const nrm=(deg)=>[Math.sin(deg*PI/180),0,Math.cos(deg*PI/180)];
