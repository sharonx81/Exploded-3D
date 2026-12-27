// engine/near.mjs <printer> x0 x1 y0 y1 z0 z1 : parts whose boxes touch a region (assembled position)
import { parts } from './reg.mjs'; import { THREE } from './lib.mjs';
const [id,...r]=process.argv.slice(2), B=r.map(Number); await import('../printers/'+id+'/index.mjs');
const { U }=await import('./lib.mjs'); const f=v=>v.toFixed(0);
for(const p of parts){ let w; try{ const g=p.bodies.map(b=>b[0]).filter(Boolean); w=g.length>1?U(...g):g[0]; }catch(e){continue;} if(!w?.boundingBox) continue;
  (p.at||[new THREE.Matrix4()]).forEach((m,i)=>{ const b=w.transform(Array.from(m.elements)).boundingBox(); if(b.max[0]>B[0]&&b.min[0]<B[1]&&b.max[1]>B[2]&&b.min[1]<B[3]&&b.max[2]>B[4]&&b.min[2]<B[5]) console.log(p.id+'#'+i,p.asm,[0,1,2].map(k=>f(b.min[k])+'..'+f(b.max[k])).join(' ')); }); }
process.exit(0);
