// CORE One family: the spec object, sheet-metal helpers and belt runs. Millimetres, printer centred.
import { cs,rect,circ,ext,box,rbox,cyl,cone,tube,cham,U,CrossSection,Manifold,T,RX,RY,RZ,mat,place,THREE } from '../../engine/lib.mjs';
import { P,S } from '../../engine/reg.mjs';
export const SPEC=(o={})=>{ const G={W:415,zb:-222,zf:188,H:555,y0:7,c:22,t:1.5,base:60,py:400,bedW:254,bedD:238,bedZ:-10,bedY:214,ZG:-10,NY:340,pocketY:392,pocketX:150,pocketD:72,tray:50,...o};
  G.X=G.W/2; G.xR=G.X-39; G.xL=G.X-69; G.zR=G.zf-40; G.zS=G.zb+89; G.zx=G.ZG-44; G.pz=G.zb+G.pocketD; return {...G,...o}; };
// outer envelope: a box with 45 degree edges, i = inset
export const env=(G,i=0)=>{ const X=G.X-i,y0=G.y0+i,y1=G.H-i,a=G.zb+i,b=G.zf-i,c=G.c-i*.414; const oc=(u0,u1,v0,v1)=>cs([[u0+c,v0],[u1-c,v0],[u1,v0+c],[u1,v1-c],[u1-c,v1],[u0+c,v1],[u0,v1-c],[u0,v0+c]]);
  return ext('y',oc(-X,X,a,b),y0,y1).intersect(ext('x',oc(a,b,y0,y1),-X,X)).intersect(ext('z',oc(-X,X,y0,y1),a,b)); };
// bent sheet: polyline of its outer face, thickness t to the left
export const bent=(pts,t)=>{ const n=pts.map((p,i)=>{ const L=[]; for(const [a,b] of [[i-1,i],[i,i+1]]) if(pts[a]&&pts[b]){ const d=[pts[b][0]-pts[a][0],pts[b][1]-pts[a][1]],l=Math.hypot(...d); L.push([-d[1]/l,d[0]/l]); } if(L.length<2) return L[0].map(v=>v*t); const m=[L[0][0]+L[1][0],L[0][1]+L[1][1]],k=t/(1+L[0][0]*L[1][0]+L[0][1]*L[1][1]); return [m[0]*k,m[1]*k]; }); return cs([...pts,...pts.map((p,i)=>[p[0]+n[i][0],p[1]+n[i][1]]).reverse()]); };
// belt run through nodes {p:[x,z]} or {c:[x,z],r,s} (s=1: the wheel is on the left of the direction of travel)
export const run=(N)=>{ const th=[]; for(let i=0;i<N.length-1;i++){ const a=N[i],b=N[i+1],A=a.p||a.c,B=b.p||b.c,k=(b.c?b.r*b.s:0)-(a.c?a.r*a.s:0),D=[B[0]-A[0],B[1]-A[1]]; th.push(Math.atan2(D[1],D[0])-Math.asin(k/Math.hypot(...D))); }
  const out=[]; N.forEach((n,i)=>{ if(n.p) return out.push(n.p); let a=th[i-1],b=th[i]; while((b-a)*n.s<-1e-6) b+=n.s*2*Math.PI; const m=Math.max(1,Math.ceil(Math.abs(b-a)/.3)); for(let j=0;j<=m;j++){ const q=a+(b-a)*j/m; out.push([n.c[0]+Math.sin(q)*n.r*n.s,n.c[1]-Math.cos(q)*n.r*n.s]); } }); return out; };
export const strap=(pts,t=1.4)=>{ const p=pts.filter((q,i)=>!i||Math.hypot(q[0]-pts[i-1][0],q[1]-pts[i-1][1])>.05); return CrossSection.union([bent(p,t/2),bent([...p].reverse(),t/2)]); };
export const mx=(v)=>[-v[0],v[1],v[2]];
export const both=(L)=>[...L,...L.map(([p,o])=>[mx(p),mx(o)])];
// nuts: hexagon M3n / M3nN (nyloc, taller) and square M3nS. Axis Y, base 0
export const hexNut=(h=2.4,d=1.55)=>[[ext('y',CrossSection.circle(3.15,6).subtract(circ(0,0,d,10)),0,h),'zinc']];
export const nyloc=()=>[[ext('y',CrossSection.circle(3.15,6).subtract(circ(0,0,1.55,10)),0,2.6),'zinc'],[tube('y',0,0,2.7,1.5,2.61,3.9,12),'blue']];
export const sqNut=()=>[[ext('y',rect(-2.75,2.75,-2.75,2.75).subtract(circ(0,0,1.55,10)),0,1.8),'zinc']];
// nylon push rivet: head outside at 0, body along -Y
export const rivet=()=>[[cham('y',circ(0,0,4.2,16),0,1.6,0,.6).add(tube('y',0,0,2.1,1.1,-7,.01,10)),'black'],[cyl('y',0,0,1.05,-6,1.1,8).add(cyl('y',0,0,2.2,1.62,2.5,12)),'dark']];
export const at=(L)=>L.map(([p,o,s])=>place(p,o,s||0));
// row of raised louvres on a wall normal to Z: slots only
export const louv=(x,y0,n,p,l,h,z0,z1)=>ext('z',CrossSection.union([...Array(n)].map((_,i)=>rect(x-l/2,x+l/2,y0+i*p-h/2,y0+i*p+h/2,h/2-.01,6))),z0,z1);
export { P,S };
// thin NEMA 17 (pancake). Local: shaft +Y, front face at y=0. Inner parts are estimates
export const pancake=(id,he,en,o,M,{len=22,shaft=20}={})=>{ const sq=(a,b,c=4)=>cham('y',cs([[-21,-21+c],[-21+c,-21],[21-c,-21],[21,-21+c],[21,21-c],[21-c,21],[-21+c,21],[-21,21-c]]),a,b,.4), h4=(r,a,b)=>U([[1,1],[1,-1],[-1,1],[-1,-1]].map(([p,q])=>cyl('y',p*15.5,q*15.5,r,a,b,10))), n=(k,e,r)=>({...o,k:(o.k||50)+k,parent:id+'-front',basis:r||'est',...e});
  P(id+'-front',he,en,{...o,note:'החלקים הפנימיים של המנוע הם הערכה'},[[sq(-5,0).subtract(U(cyl('y',0,0,8,-6,-1.4,24),cyl('y',0,0,3.4,-9,9,16),h4(1.5,-9,9))).add(tube('y',0,0,11,3.4,-.2,1.6,28)),'alu']],[M]);
  P(id+'-stator',he+': סטטור',en+' stator',n(1),[[sq(-len+5,-5.02,3).subtract(U(cyl('y',0,0,16.4,-99,9,32),h4(1.6,-99,9))).add(U([...Array(8)].map((_,i)=>box(-2.6,2.6,-len+6,-6,11.8,17).rotate([0,i*45,0])))),'black'],[U([...Array(8)].map((_,i)=>rbox(-4.2,4.2,-len+4.6,-5.2,12.6,15.6,1,0,'z').subtract(box(-2.7,2.7,-len+5.9,-5.9,0,30)).rotate([0,i*45,0]))),'copper']],[M]);
  P(id+'-rotor',he+': רוטור וציר',en+' rotor and shaft',n(2),[[tube('y',0,0,11.3,2.51,-len+6.4,-6.4,36),'magnet'],[cyl('y',0,0,2.5,-len+1.6,shaft,16,.4),'steel']],[M]);
  P(id+'-rear',he+': מכסה אחורי',en+' rear cap',n(4),[[sq(-len,-len+4.98).subtract(U(cyl('y',0,0,8,-len+1.4,9,24),h4(1.6,-99,9))),'alu'],[box(-7,7,-len+1,-len+7,21.01,25),'cream']],[M]);
  S(id+'-through',he+': בורג ארוך',en+' through screw','M3*18',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([p,q])=>{ const a=new THREE.Vector3(p*15.5,-len+.9,q*15.5).applyMatrix4(M),b=new THREE.Vector3(0,-1,0).transformDirection(M); return [a.toArray(),b.toArray()]; }),{...o,d:undefined,k:undefined,parent:id+'-rear',basis:'est',m:'zinc'}); };
// lettering of the family (model names only)
const GL={C:[[[1,.84],[.8,1],[.2,1],[0,.84],[0,.16],[.2,0],[.8,0],[1,.16]]],O:[[[.2,0],[0,.16],[0,.84],[.2,1],[.8,1],[1,.84],[1,.16],[.8,0],[.2,0]]],R:[[[0,0],[0,1],[.8,1],[1,.86],[1,.6],[.8,.46],[0,.46]],[[.5,.46],[1,0]]],E:[[[1,0],[0,0],[0,1],[1,1]],[[0,.52],[.8,.52]]],N:[[[0,0],[0,1],[1,0],[1,1]]],L:[[[0,1],[0,0],[1,0]]],'+':[[[0,.5],[1,.5]],[[.5,.1],[.5,.9]]],I:[[[.5,0],[.5,1]]],A:[[[0,0],[.5,1],[1,0]],[[.2,.36],[.8,.36]]],K:[[[0,0],[0,1]],[[1,1],[0,.42]],[[.3,.6],[1,0]]],S:[[[1,.84],[.8,1],[.2,1],[0,.84],[0,.66],[.2,.54],[.8,.46],[1,.34],[1,.16],[.8,0],[.2,0],[0,.16]]],G:[[[1,.84],[.8,1],[.2,1],[0,.84],[0,.16],[.2,0],[.8,0],[1,.16],[1,.46],[.6,.46]]],T:[[[0,1],[1,1]],[[.5,1],[.5,0]]],'0':[[[.2,0],[0,.16],[0,.84],[.2,1],[.8,1],[1,.84],[1,.16],[.8,0],[.2,0]]],D:[[[0,0],[0,1],[.7,1],[1,.78],[1,.22],[.7,0],[0,0]]],X:[[[0,0],[1,1]],[[0,1],[1,0]]],M:[[[0,0],[0,1],[.5,.35],[1,1],[1,0]]],U:[[[0,1],[0,.16],[.2,0],[.8,0],[1,.16],[1,1]]],'1':[[[.2,.8],[.55,1],[.55,0]]],'2':[[[0,.82],[.2,1],[.8,1],[1,.84],[1,.62],[0,0],[1,0]]],'3':[[[0,.86],[.2,1],[.8,1],[1,.86],[1,.64],[.8,.52],[.35,.52]],[[.8,.52],[1,.38],[1,.14],[.8,0],[.2,0],[0,.14]]],'4':[[[.75,0],[.75,1],[0,.32],[1,.32]]],'5':[[[1,1],[.05,1],[0,.55],[.75,.58],[1,.42],[1,.16],[.8,0],[.2,0],[0,.14]]],'6':[[[.95,.9],[.75,1],[.25,1],[0,.8],[0,.16],[.2,0],[.8,0],[1,.16],[1,.4],[.8,.55],[0,.45]]],'7':[[[0,1],[1,1],[.4,0]]],'8':[[[.2,.52],[0,.64],[0,.86],[.2,1],[.8,1],[1,.86],[1,.64],[.8,.52],[.2,.52],[0,.38],[0,.14],[.2,0],[.8,0],[1,.14],[1,.38],[.8,.52]]],' ':[]};
export const word=(s,h=6,w=.7)=>{ const L=[],W=h*.62,r=w/2; let u=r; for(const c of s){ for(const pl of GL[c]) for(let i=1;i<pl.length;i++) L.push(CrossSection.hull([circ(u+pl[i-1][0]*W,pl[i-1][1]*h,r,6),circ(u+pl[i][0]*W,pl[i][1]*h,r,6)])); u+=(c===' '?.55:1)*W+h*.24; } const q=CrossSection.union(L); q.width=u-h*.24+r; return q; };
