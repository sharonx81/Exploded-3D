import { cs,rect,circ,ext,U,box,cyl,CrossSection,THREE,T,mat } from '../../engine/lib.mjs';
export const PI=Math.PI, I=new THREE.Matrix4();
// main frame numbers (mm), shared by all files
export const F={ E:40, xo:280, xi:240, by0:16, by1:56, zf:305, zr:-264, zu:15, zru:-244, dy0:486, dy1:526, top:582, zback:-358, dock:[-164,-82,0,82,164], dockZ:-300, tipY:470, liveZ:10, live:0, bedY:215, bedZ:15 };
// square T-slot profile, centred
export const slotSec=(E=40,sw=8)=>{ const h=E/2; let s=rect(-h,h,-h,h,1.6,12); const cut=[]; for(let i=0;i<4;i++){ const c=CrossSection.union([rect(-sw/2,sw/2,h-3.2,h+1),rect(-sw*.95,sw*.95,h-8,h-3.1),rect(-sw*.5,sw*.5,h-10.5,h-7.9)]).rotate(i*90); cut.push(c); } cut.push(circ(0,0,4,14)); for(const [a,b] of [[1,1],[1,-1],[-1,1],[-1,-1]]) cut.push(rect(a*13-3.6,a*13+3.6,b*13-3.6,b*13+3.6)); return s.subtract(CrossSection.union(cut)); };
const SEC=slotSec();
export const beamX=(x0,x1,yc,zc)=>ext('x',SEC.translate([zc,yc]),x0,x1);
export const beamY=(y0,y1,xc,zc)=>ext('y',SEC.translate([xc,zc]),y0,y1);
export const beamZ=(z0,z1,xc,yc)=>ext('z',SEC.translate([xc,yc]),z0,z1);
// closed belt around a list of pulleys: [u,v,r,turn] turn +1 = counter-clockwise in (u,v). returns closed centre line
export const beltLine=(L,arc=8)=>{ const n=L.length,out=[]; const tan=(a,b)=>{ // tangent leaving a, arriving b
    const dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d, ra=a[2]*a[3], rb=b[2]*b[3], s=(ra-rb)/d, c=Math.sqrt(Math.max(0,1-s*s));
    // normal to travel direction: for ccw turn centre is on the left, belt on the right of centre
    const nx=uy*c+ux*s, ny=-ux*c+uy*s; return [[a[0]+nx*ra,a[1]+ny*ra],[b[0]+nx*rb,b[1]+ny*rb]]; };
  const S=L.map((a,i)=>tan(a,L[(i+1)%n]));
  L.forEach((p,i)=>{ const inn=S[(i+n-1)%n][1], ou=S[i][0]; let a0=Math.atan2(inn[1]-p[1],inn[0]-p[0]), a1=Math.atan2(ou[1]-p[1],ou[0]-p[0]); if(p[3]>0) while(a1<a0-1e-6) a1+=2*PI; else while(a1>a0+1e-6) a1-=2*PI; const k=Math.max(2,Math.ceil(Math.abs(a1-a0)/(2*PI)*arc*4)); for(let j=0;j<=k;j++){ const t=a0+(a1-a0)*j/k; out.push([p[0]+p[2]*Math.cos(t),p[1]+p[2]*Math.sin(t)]); } });
  return out; };
export const ribbon=(line,t)=>{ const s=cs(line); return s.offset(t/2,'Miter',4,8).subtract(s.offset(-t/2,'Miter',4,8)); };
// hexagonal holes in a rectangle u0..u1, v0..v1
export const honey=(u0,u1,v0,v1,r=4.6,w=1.5)=>{ const dx=Math.sqrt(3)*r+w, dy=1.5*r+w*.87, L=[]; const nv=Math.floor((v1-v0-2*r)/dy)+1, nu=Math.floor((u1-u0-2*r)/dx)+1; const v00=(v0+v1)/2-(nv-1)*dy/2,u00=(u0+u1)/2-(nu-1)*dx/2; for(let j=0;j<nv;j++) for(let i=0;i<nu-(j%2);i++) L.push(CrossSection.circle(r,6).rotate(30).translate([u00+i*dx+(j%2)*dx/2,v00+j*dy])); return CrossSection.union(L); };
// lettering (own plain strokes)
const G={ A:[[[0,0],[.5,1],[1,0]],[[.2,.36],[.8,.36]]], S:[[[1,.86],[.8,1],[.2,1],[0,.86],[0,.64],[.2,.52],[.8,.48],[1,.36],[1,.14],[.8,0],[.2,0],[0,.14]]], P:[[[0,0],[0,1],[.8,1],[1,.86],[1,.6],[.8,.46],[0,.46]]], R:[[[0,0],[0,1],[.8,1],[1,.86],[1,.6],[.8,.46],[0,.46]],[[.5,.46],[1,0]]], U:[[[0,1],[0,.18],[.2,0],[.8,0],[1,.18],[1,1]]], X:[[[0,0],[1,1]],[[0,1],[1,0]]], L:[[[0,1],[0,0],[.9,0]]], '+':[[[.1,.5],[.9,.5]],[[.5,.15],[.5,.85]]], H:[[[0,0],[0,1]],[[1,0],[1,1]],[[0,.5],[1,.5]]], T:[[[0,1],[1,1]],[[.5,1],[.5,0]]], O:[[[.2,0],[0,.16],[0,.84],[.2,1],[.8,1],[1,.84],[1,.16],[.8,0],[.2,0]]], '9':[[[.05,.1],[.25,0],[.75,0],[1,.2],[1,.84],[.8,1],[.2,1],[0,.84],[0,.6],[.2,.45],[1,.55]]], '0':[[[.2,0],[0,.16],[0,.84],[.2,1],[.8,1],[1,.84],[1,.16],[.8,0],[.2,0]]], '1':[[[.2,.8],[.55,1],[.55,0]]], '2':[[[0,.82],[.2,1],[.8,1],[1,.84],[1,.62],[0,0],[1,0]]], '3':[[[0,.86],[.2,1],[.8,1],[1,.86],[1,.64],[.8,.52],[1,.38],[1,.14],[.8,0],[.2,0],[0,.14]]], '4':[[[.75,0],[.75,1],[0,.32],[1,.32]]], '5':[[[1,1],[.05,1],[0,.55],[.75,.58],[1,.42],[1,.16],[.8,0],[.2,0],[0,.14]]], ' ':[] };
export const word=(s,h,w=h*.16)=>{ const L=[],W=h*.62,r=w/2; let u=r; for(const c of s){ for(const pl of G[c]) for(let i=1;i<pl.length;i++){ const a=pl[i-1],b=pl[i]; L.push(CrossSection.hull([circ(u+a[0]*W,a[1]*h,r,6),circ(u+b[0]*W,b[1]*h,r,6)])); } u+=(c===' '?.55:1)*W+h*.26; } const sec=CrossSection.union(L); sec.width=u-h*.26+r; return sec; };
// point and frame on a smooth path (same curve as lib.path)
export const curve=(pts)=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),false,'centripetal');
export const onCurve=(C,t)=>{ const p=C.getPointAt(t),d=C.getTangentAt(t); return new THREE.Matrix4().compose(p,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d),new THREE.Vector3(1,1,1)); };
export const mir=(f)=>[-1,1].map(f);
import { parts } from '../../engine/reg.mjs';
// register parts once in a local frame, then repeat them at every matrix of the list
export const inst=(Ms,fn)=>{ const a=parts.length; fn(); for(const p of parts.slice(a)) p.at=Ms.flatMap(M=>p.at.map(m=>mat(M,m))); };
// box that accepts its limits in any order (handy for mirrored parts)
export const bx=(a,b,c,d,e,f)=>box(Math.min(a,b),Math.max(a,b),Math.min(c,d),Math.max(c,d),Math.min(e,f),Math.max(e,f));
export const Un=(...a)=>U(a.flat(9));
export const basis=(o,x,y,z)=>new THREE.Matrix4().makeBasis(new THREE.Vector3(...x),new THREE.Vector3(...y),new THREE.Vector3(...z)).setPosition(...o);
// the 16 tiles lie almost edge to edge: spread them a little as they rise, so they stay one layer
export const fan=(it,v)=>{ if(!/^bed-tile(-heater)?$/.test(it.p.id)) return v; const c=it.box.getCenter(new THREE.Vector3()); return new THREE.Vector3(c.x*.0036,v.y,(c.z-F.bedZ)*.0036); };
import { ASM, asm as regAsm } from '../../engine/reg.mjs';
import { whole as _w } from './whole.mjs';
// turn one or more assemblies with mirrored parts into a right and a left assembly
export const splitSides=(ids,r,l)=>{ regAsm(...r); regAsm(...l); const add=[], L=new Set(), R=new Set();
  const mine=parts.filter(p=>ids.includes(p.asm)); const side=(p,m)=>{ const b=_w(p).transform([...m.elements]).boundingBox(); return b.min[0]+b.max[0]>=0; };
  for(const p of mine){ const a=p.at.filter(m=>side(p,m)), b=p.at.filter(m=>!side(p,m)); if(a.length) R.add(p.id); if(b.length) L.add(p.id); if(a.length&&b.length){ p.at=a; p.asm=r[0]; add.push({...p,id:p.id+'-left',at:b,asm:l[0]}); } else p.asm=a.length?r[0]:l[0]; }
  parts.push(...add); const has=(id)=>parts.find(q=>q.id===id);
  for(const p of parts.filter(q=>q.asm===l[0])) if(p.parent){ const c=[p.parent+'-left',p.parent.replace(/-r$/,'-l'),p.parent+'-l',p.parent]; p.parent=c.find(i=>has(i)?.asm===l[0])||p.parent; if(has(p.parent)?.asm!==l[0]) p.parent=undefined; }
  for(const i of ids) if(!parts.some(p=>p.asm===i)) delete ASM[i]; };
