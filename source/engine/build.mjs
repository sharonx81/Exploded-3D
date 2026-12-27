// Builds one printer: node engine/build.mjs <id> [--qa]
// Reads printers/<id>/index.mjs, writes page/data/<id>.json, printers/<id>/inventory.json and out/<id>.{json,bin} (for Blender).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
import { parts, ASM, SRC } from './reg.mjs';
import { THREE, Manifold, MAT, U, cyl } from './lib.mjs';
import { MeshoptEncoder } from 'meshoptimizer';
await MeshoptEncoder.ready;
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'), id_=process.argv[2]; if(!id_) throw new Error('usage: build.mjs <printer id> [--qa]');
const def=await import(`${root}/printers/${id_}/index.mjs`);
const t0=Date.now();
const V3=THREE.Vector3;
const QA=process.argv.includes('--qa');
const arr=(m)=>[...m.elements];
const byId=Object.fromEntries(parts.map(p=>[p.id,p]));
const whole=(p)=>p.bodies.length>1?U(p.bodies.map(b=>b[0])):p.bodies[0][0];
const aabb=(b,m)=>{ const x=new THREE.Box3(); for(const a of [b.min[0],b.max[0]])for(const c of [b.min[1],b.max[1]])for(const d of [b.min[2],b.max[2]]) x.expandByPoint(new V3(a,c,d).applyMatrix4(m)); return x; };
const items=[]; const mkItems=()=>{ items.length=0; for(const p of parts){ p.w=whole(p); p.bb=p.w.boundingBox(); p.items=p.at.map((m,i)=>{ const isRot=Math.abs(m.elements[0])<.999||Math.abs(m.elements[5])<.999; const g=p.w.transform(arr(m)); const b=g.boundingBox(); const it={p,i,m,g,box:new THREE.Box3(new V3(...b.min),new V3(...b.max))}; items.push(it); return it; }); } };
mkItems();
// ---- 1. screw holes
let holes=0;
for(const s of parts.filter(p=>p.kind==='screw')){ const {d,L,hr,hh,head}=s.screw; const r=d/2;
  const cut=U([cyl('y',0,0,r+.03,-L-.4,.01,14),...(head==='grub'?[]:[head==='flat'?cyl('y',0,0,hr+.1,-hh-.02,.3+(s.access||0),18):cyl('y',0,0,hr+.15,-.01,hh+.25+(s.access||0),18)])]);
  s.cuts=s.at.map(m=>cut.transform(arr(m)));
  for(const c of s.cuts){ const b=c.boundingBox(), bx=new THREE.Box3(new V3(...b.min),new V3(...b.max));
    for(const it of items){ if(it.p.kind==='screw'||!it.box.intersectsBox(bx)) continue; const q=it.g.intersect(c); if(q.isEmpty()||q.volume()<.02) continue;
      const lc=c.transform(arr(it.m.clone().invert())).boundingBox(); const key=lc.min.concat(lc.max).map(v=>v.toFixed(1)).join(); it.p.hk??=new Map(); if(!it.p.hk.has(key)) it.p.hk.set(key,c.transform(arr(it.m.clone().invert()))); } } }
for(const p of parts) if(p.hk){ const cu=U([...p.hk.values()]); holes+=p.hk.size; p.bodies=p.bodies.map(([b,m])=>[b.subtract(cu),m]).filter(([b,m])=>!b.isEmpty()); }
mkItems();
console.log('holes',holes);
// ---- 2. interpenetration: the bigger part yields to the smaller one
const pairs=()=>{ const out=[]; for(let a=0;a<items.length;a++) for(let b=a+1;b<items.length;b++){ const A=items[a],B=items[b]; if(!A.box.intersectsBox(B.box)) continue; const v=A.g.intersect(B.g).volume(); if(v>.05) out.push([A,B,v]); } return out; };
let pr=pairs(); const rep=[];
const cuts=new Map(); 
for(const [A,B,v] of pr){ const va=A.g.volume(), vb=B.g.volume(); const [big,small,vs]=va>=vb?[A,B,vb]:[B,A,va]; const f=v/vs; rep.push([v,f,big.p.id+'#'+big.i,small.p.id+'#'+small.i]);
  const yieldTo = small.p.kind==='screw'||true; const L=cuts.get(big.p)||[]; L.push(small.g.transform(arr(big.m.clone().invert()))); cuts.set(big.p,L); }
rep.sort((a,b)=>b[1]-a[1]||b[0]-a[0]);
if(QA){ console.log('overlaps',rep.length); for(const [v,f,a,b] of rep.filter(r=>r[1]>.04||r[0]>60)) console.log(v.toFixed(1).padStart(9),(f*100).toFixed(0).padStart(4)+'%',a,'<-',b); }
for(const [p,L] of cuts){ const cu=U(L); p.bodies=p.bodies.map(([b,m])=>[b.subtract(cu),m]).filter(([b])=>!b.isEmpty()); }
for(const p of parts) p.bodies=p.bodies.map(([b,m])=>{ const ds=b.decompose(); const vt=b.volume(); const keep=ds.filter(x=>x.volume()>Math.max(.03,vt*.0004)); return [keep.length===ds.length?b:U(keep),m]; });
mkItems();
// ---- 3. exploded layout
const GAP=def.gap??7;
// screws leave along their own axis; a part leaves along d. def.dir(it,v) can turn d (tilted assemblies). local:true on a part turns d with the instance.
const dirOf=(it)=>{ const p=it.p; let v; if(p.kind==='screw'&&!p.d) return new V3(0,1,0).transformDirection(it.m); v=new V3(...(p.d||[0,1,0])); if(v.lengthSq()===0) return v; v.normalize(); if(p.local) return v.transformDirection(it.m); return def.dir?.(it,v)||v; };
const rank=(p,seen=0)=>{ if(p.rk!=null) return p.rk; if(seen>6) return 0; const par=p.parent&&byId[p.parent]; if(p.parent&&!par) console.log('no parent',p.id,p.parent); let r=p.k??(par?rank(par,seen+1)+.5:50); if(par&&r<=rank(par,seen+1)) r=rank(par,seen+1)+.3; return p.rk=r; };
const cen=(it)=>it.box.getCenter(new V3());
for(const id in ASM){ const L=items.filter(i=>i.p.asm===id).sort((a,b)=>rank(a.p)-rank(b.p)); const placed=[];
  for(const it of L){ const off=new V3(); const par=it.p.parent&&byId[it.p.parent];
    if(par&&par.asm===id){ const c=cen(it); let best=null,bd=1e9; const same=par.items.length===it.p.items.length&&it.p.kind!=='screw'; for(const q of par.items){ const dd=same?(q.i===it.i?0:1):q.box.distanceToPoint(c)+cen(q).distanceTo(c)*.01; if(dd<bd&&q.off){bd=dd;best=q;} } if(best) off.copy(best.off); }
    const d=dirOf(it); const bx=new THREE.Box3(); 
    if(d.lengthSq()>0){ let t=0; for(let n=0;n<400;n++){ bx.copy(it.box).translate(off).translate(d.clone().multiplyScalar(t)); let hit=0; for(const q of placed){ if(q.min.x-GAP<bx.max.x&&q.max.x+GAP>bx.min.x&&q.min.y-GAP<bx.max.y&&q.max.y+GAP>bx.min.y&&q.min.z-GAP<bx.max.z&&q.max.z+GAP>bx.min.z){ let e=1e9; for(const k of ['x','y','z']){ if(d[k]>1e-3) e=Math.min(e,(q.max[k]+GAP-bx.min[k])/d[k]); else if(d[k]<-1e-3) e=Math.min(e,(q.min[k]-GAP-bx.max[k])/d[k]); } hit=Math.max(hit,e); } } if(!hit) break; t+=hit+.01; } off.addScaledVector(d,t); }
    it.off=off; const fb=it.box.clone().translate(off); placed.push(fb); it.fb=fb; }
  const ab=new THREE.Box3(); placed.forEach(b=>ab.union(b)); ASM[id].box=ab; ASM[id].n=L.length; if(QA) console.log(id,L.length,'exploded size',ab.getSize(new V3()).toArray().map(Math.round).join('x'),'max off',Math.round(Math.max(...L.map(i=>i.off.length()))), L.slice().sort((a,b)=>b.off.length()-a.off.length()).slice(0,4).map(i=>i.p.id+':'+Math.round(i.off.length())).join(' ')); }
// assemblies: greedy placement in the given order and direction
// def.layout = [[assembly id, direction, gap?], ...] in the order they are placed
const AD=Object.fromEntries(def.layout.map(([k,d])=>[k,d])), AG=Object.fromEntries(def.layout.map(([k,,g])=>[k,g??30]));
const AO=def.layout.map(l=>l[0]); for(const k in ASM) if(!AD[k]) throw new Error('layout lacks assembly '+k); const pl=[];
for(const id of AO){ const d=new V3(...AD[id]); if(d.lengthSq()) d.normalize(); const b0=ASM[id].box; let t=0; const G=AG[id]; const bx=new THREE.Box3();
  if(d.lengthSq()) for(let n=0;n<200;n++){ bx.copy(b0).translate(d.clone().multiplyScalar(t)); let hit=0; for(const q of pl){ if(q.min.x-G<bx.max.x&&q.max.x+G>bx.min.x&&q.min.y-G<bx.max.y&&q.max.y+G>bx.min.y&&q.min.z-G<bx.max.z&&q.max.z+G>bx.min.z){ let e=1e9; for(const k of ['x','y','z']){ if(d[k]>1e-3) e=Math.min(e,(q.max[k]+G-bx.min[k])/d[k]); else if(d[k]<-1e-3) e=Math.min(e,(q.min[k]-G-bx.max[k])/d[k]); } hit=Math.max(hit,e);} } if(!hit) break; t+=hit+.01; }
  ASM[id].off=d.multiplyScalar(t); pl.push(b0.clone().translate(ASM[id].off)); }
const all=new THREE.Box3(); pl.forEach(b=>all.union(b)); console.log('all exploded',all.getSize(new V3()).toArray().map(Math.round).join('x'), AO.map(id=>id+':'+ASM[id].off.toArray().map(Math.round)).join(' '));
let ov=0; for(let a=0;a<items.length;a++) for(let b=a+1;b<items.length;b++){ const A=items[a],B=items[b]; const x=A.fb.clone().translate(ASM[A.p.asm].off), y=B.fb.clone().translate(ASM[B.p.asm].off); if(x.intersectsBox(y)){ const c=x.intersect(y).getSize(new V3()); if(Math.min(c.x,c.y,c.z)>.05){ ov++; if(QA&&ov<20) console.log('EXPLODED OVERLAP',A.p.id,A.i,B.p.id,B.i); } } }
console.log('exploded bbox overlaps',ov);
// ---- 4. pack
// area-weighted vertex normals, split where faces meet at more than the crease angle
function smooth(g,cosC){ const np=g.numProp,vs=g.vertProperties,t=g.triVerts,nt=t.length/3; const par=new Uint32Array(vs.length/np).map((_,i)=>i); g.mergeFromVert?.forEach((v,i)=>{par[v]=g.mergeToVert[i];});
  const fn=new Float64Array(nt*3),fa=new Float64Array(nt),adj=new Map(); const P=(v,k)=>vs[v*np+k];
  for(let i=0;i<nt;i++){ const [a,b,c]=[t[i*3],t[i*3+1],t[i*3+2]]; const e=[0,1,2].map(k=>P(b,k)-P(a,k)),f=[0,1,2].map(k=>P(c,k)-P(a,k)); const n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=Math.hypot(...n)||1e-12; fa[i]=l; for(let k=0;k<3;k++) fn[i*3+k]=n[k]/l; for(const v of [a,b,c]){ const q=par[v]; (adj.get(q)||adj.set(q,[]).get(q)).push(i); } }
  const vp=[],nn=[],tv=[],key=new Map(); for(let i=0;i<nt;i++) for(let c=0;c<3;c++){ const v=par[t[i*3+c]]; const s=[0,0,0]; for(const j of adj.get(v)){ if(fn[i*3]*fn[j*3]+fn[i*3+1]*fn[j*3+1]+fn[i*3+2]*fn[j*3+2]<cosC) continue; for(let k=0;k<3;k++) s[k]+=fn[j*3+k]*fa[j]; } const l=Math.hypot(...s)||1; const q=s.map(x=>Math.round(x/l*60)); const K=v+':'+q; let id=key.get(K); if(id===undefined){ id=vp.length/3; key.set(K,id); vp.push(P(v,0),P(v,1),P(v,2)); nn.push(s[0]/l,s[1]/l,s[2]/l); } tv.push(id); }
  return {vp,tv,nn}; }
const mats=Object.keys(MAT); const chunks=[]; let off=0; const push=(b)=>{ const o=off; chunks.push(Buffer.from(b)); off+=b.length; return [o,b.length]; };
let tri=0,dr=0; const out=[], raw=[];
for(const p of parts){ const pos=[],nor=[],mi=[],idx=[]; const bb=p.bb=whole(p).boundingBox(); const sz=[0,1,2].map(k=>Math.max(bb.max[k]-bb.min[k],.001)); const rp=[];
  for(const [b,m] of p.bodies){ const g=b.getMesh(); const {vp,tv,nn}=smooth(g,Math.cos((p.kind==='screw'?36:32)*Math.PI/180)); const n=vp.length/3,base=mi.length;
    for(let i=0;i<n;i++){ for(let k=0;k<3;k++){ pos.push(Math.round((vp[i*3+k]-bb.min[k])/sz[k]*65535)-32768); rp.push(vp[i*3+k]); }
      let x=nn[i*3],y=nn[i*3+1],z=nn[i*3+2]; const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1; x/=l;y/=l;z/=l; if(z<0){const ax=(1-Math.abs(y))*(x>=0?1:-1),ay=(1-Math.abs(x))*(y>=0?1:-1);x=ax;y=ay;} nor.push(Math.round(x*127),Math.round(y*127)); mi.push(mats.indexOf(m)); }
    for(const t of tv) idx.push(base+t); }
  const nv=mi.length, ix=new Uint32Array(idx); const [remap,uniq]=MeshoptEncoder.reorderMesh(ix,true,true); // ix is rewritten in place
  const vb=new Uint8Array(nv*8), dv=new DataView(vb.buffer), mr=new Uint8Array(nv); for(let i=0;i<nv;i++){ const r=remap[i]; if(r===0xffffffff) continue; for(let k=0;k<3;k++) dv.setInt16(r*8+k*2,pos[i*3+k],true); dv.setInt8(r*8+6,nor[i*2]); dv.setInt8(r*8+7,nor[i*2+1]); mr[r]=mi[i]; }
  const runs=[]; for(let i=0;i<uniq;i++){ const L=runs.at(-1); if(L&&L[0]===mr[i]) L[1]++; else runs.push([mr[i],1]); }
  const o={v:uniq,i:ix.length,V:push(MeshoptEncoder.encodeVertexBufferLevel(vb.subarray(0,uniq*8),uniq,8,2,0)),I:push(MeshoptEncoder.encodeIndexBuffer(new Uint8Array(ix.buffer),ix.length,4)),m:runs.flat(),b:[...bb.min,...bb.max].map(v=>+v.toFixed(3))}; tri+=ix.length/3; dr+=ix.length/3*p.at.length; p.tris=ix.length/3;
  const R=(a)=>a.map(v=>+v.toFixed(2)); const mm=(m)=>{const e=m.elements;return [e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]].map(v=>+v.toFixed(5)).concat([e[12],e[13],e[14]].map(v=>+v.toFixed(3)));};
  out.push({id:p.id,he:p.he,asm:p.asm,step:p.step,sc:p.kind==='screw'?1:undefined,rk:+rank(p).toFixed(3),tr:p.bodies.every(b=>MAT[b[1]][3])?1:undefined,g:o,at:p.items.map(it=>mm(it.m)),off:p.items.map(it=>R(it.off.toArray())),wb:p.items.map(it=>R([...it.box.min.toArray(),...it.box.max.toArray()]))});
  raw.push({id:p.id,pos:rp,idx,mi,at:p.items.map(it=>arr(it.m)),hide:p.noThumb?1:0}); }
const bin=Buffer.concat(chunks);
const cn=(f)=>items.filter(f).length; const about={doc:cn(i=>i.p.basis==='doc'),photo:cn(i=>i.p.basis==='photo'),est:cn(i=>i.p.basis==='est'),scr:cn(i=>i.p.kind==='screw'),scrDoc:cn(i=>i.p.kind==='screw'&&(i.p.specBasis||i.p.basis)==='doc'),src:Object.entries(SRC).filter(([k])=>parts.some(p=>p.src?.includes(k))).map(([,v])=>v),geo:cn(i=>i.p.geo==='doc'),note:def.meta.note};
for(const p of parts) for(const k of p.src||[]) if(!SRC[k]) throw new Error(p.id+': unknown source '+k);
const steps=def.steps; for(const p of parts) if(!p.step||!steps[p.step]) throw new Error(p.id+': bad step '+p.step);
if(!byId[def.meta.first]) throw new Error('meta.first is not a part id');
// repair guides and maintenance (printers/<id>/care.mjs, optional): every part gets the first guide that names it, or else the first whose assembly holds it
const care=def.care&&(()=>{ const {wiki,video,guides,tasks}=def.care, used=new Set(), has=(o,k,at)=>{ if(!o[k]) throw new Error(`care: ${at}: no address "${k}"`); used.add(k); return k; };
  for(const x of [...guides,...tasks]){ if(!x.w.length) throw new Error('care: no page for '+x.t); x.w.forEach(k=>has(wiki,k,x.t)); x.v.forEach(k=>has(video,k,x.t)); for(const id of x.parts||x.show) if(!byId[id]) throw new Error(`care: ${x.t}: no part "${id}"`); }
  const map={}; for(const p of parts){ let g=guides.findIndex(x=>x.parts.includes(p.id)), own=1; if(g<0){ own=0; g=guides.findIndex(x=>x.also?.test(p.id)); } if(g<0) throw new Error('care: no guide for '+p.id); map[p.id]=[g,own]; }
  const idle=[...Object.keys(wiki),...Object.keys(video)].filter(k=>!used.has(k)); if(idle.length) console.log('care: not used:',idle.join(' ')); console.log('care: own guide',Object.values(map).filter(m=>m[1]).length,'by assembly',Object.values(map).filter(m=>!m[1]).length);
  return {wiki,video,guides:guides.map(({t,w,v})=>({t,w,v})),parts:map,tasks}; })();
fs.mkdirSync(root+'/page/data',{recursive:true}); const dst=`${root}/page/data/${id_}.json`;
fs.writeFileSync(dst,JSON.stringify({about,first:def.meta.first,cut:def.meta.cut,view:def.meta.view,steps,mats:mats.map(k=>MAT[k]),asm:AO.map(id=>({id,he:ASM[id].he,off:ASM[id].off.toArray().map(v=>+v.toFixed(1)),n:ASM[id].n})),care,parts:out,bin:bin.toString('base64')}));
// raw meshes for Blender: float positions, uint32 indices, material per vertex
{ fs.mkdirSync(root+'/out',{recursive:true}); const C=[]; let o=0; const add=(t)=>{const b=Buffer.from(t.buffer,t.byteOffset,t.byteLength);C.push(b);const r=[o,t.length];o+=b.length;return r;}; const L=raw.filter(r=>!r.hide).map(r=>({id:r.id,p:add(new Float32Array(r.pos)),i:add(new Uint32Array(r.idx)),m:add(new Uint32Array(r.mi)),at:r.at})); fs.writeFileSync(`${root}/out/${id_}.bin`,Buffer.concat(C)); fs.writeFileSync(`${root}/out/${id_}.json`,JSON.stringify({mats:mats.map(k=>[k,...MAT[k]]),view:def.meta.view,glow:def.meta.glow,parts:L})); }
const bytes=fs.statSync(dst).size;
console.log({ids:parts.length,items:items.length,screws:items.filter(i=>i.p.kind==='screw').length,tri,drawn:dr,mb:(bytes/1e6).toFixed(2),sec:((Date.now()-t0)/1000).toFixed(1)});
if(dr>620000||QA) console.log('heaviest (drawn triangles):',parts.slice().sort((a,b)=>b.tris*b.at.length-a.tris*a.at.length).slice(0,12).map(p=>`${p.id} ${p.tris}x${p.at.length}`).join(', '));
// ---- 5. inventory
const inv=parts.map(p=>({id:p.id,name_he:p.he,name_en:p.en,assembly:p.asm,assembly_he:ASM[p.asm].he,assembly_step:p.step,quantity:p.items.length,type:p.kind,screw_size:p.kind==='screw'?p.spec:undefined,spec:p.kind!=='screw'?p.spec:undefined,code:p.code,
  basis:p.basis,quantity_basis:p.qtyBasis||p.basis,size_basis:p.kind==='screw'?(p.specBasis||p.basis):undefined,geometry_basis:p.geo||'est',sources:(p.src||[]).map(k=>({title_he:SRC[k][1],url:SRC[k][0]})),store:p.store,note_he:p.note}));
const cnt=(f)=>items.filter(f).length; const BR=Object.entries(JSON.parse(fs.readFileSync(root+'/printers/brands.json'))).find(([,l])=>l.includes(id_))?.[0]||'bambu', BR_HE={prusa:'Prusa',nostalgia:'Anet'}[BR]||'Bambu Lab';
const sum={items:items.length,geometry_documented:cnt(i=>i.p.geo==='doc'),part_types:parts.length,screws:cnt(i=>i.p.kind==='screw'),screw_types:new Set(parts.filter(p=>p.kind==='screw').map(p=>p.spec)).size,by_basis:Object.fromEntries(['doc','photo','est'].map(b=>[b,cnt(i=>i.p.basis===b)])),screws_size_documented:cnt(i=>i.p.kind==='screw'&&(i.p.specBasis||i.p.basis)==='doc')};
console.log(sum);
fs.writeFileSync(`${root}/printers/${id_}/inventory.json`,JSON.stringify({about_he:'מצאי החלקים של '+BR_HE+' '+def.meta.name+'. doc = שם החלק מופיע במקור כתוב, photo = נראה בתמונה רשמית, est = הערכה הנדסית. הצורות והמידות בדגם הן הערכה, מלבד מידות הברגים שמסומנות doc וחלקים שבהם geometry_basis הוא doc: מידותיהם נלקחו משרטוט או מקובץ שהיצרן פרסם.',summary:sum,parts:inv},null,1));

// ---- 6. the list the home screen reads: one record per finished printer, in the order of printers/order.json
{ const order=JSON.parse(fs.readFileSync(root+'/printers/order.json')), m=def.meta;
  fs.writeFileSync(`${root}/printers/${id_}/card.json`,JSON.stringify({id:id_,brand:BR,name:m.name,sub:m.sub,series:m.series,theme:JSON.parse(fs.readFileSync(root+'/printers/themes.json'))[id_],items:items.length,screws:sum.screws,bytes},null,1));
  // every printer keeps its own card, so builds can run side by side
  fs.writeFileSync(root+'/page/printers.json',JSON.stringify(order.filter(k=>fs.existsSync(`${root}/printers/${k}/card.json`)&&fs.existsSync(`${root}/page/data/${k}.json`)).map(k=>JSON.parse(fs.readFileSync(`${root}/printers/${k}/card.json`))),null,1)); }
