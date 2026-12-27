import { screwGeom, place, THREE, MAT } from './lib.mjs';
// sources: key -> [url, Hebrew title]; every printer adds its own with sources({...})
export const SRC={}; export const sources=(o)=>Object.assign(SRC,o);
export const parts=[];
const I=new THREE.Matrix4();
export const ASM={};
export const asm=(id,he,o={})=>{ASM[id]={id,he,...o};};
let cur={}; export const ctx=(o)=>{cur={...o};};
// basis: doc = named in a source's text or table, photo = seen in an official photo, est = engineering estimate
export const P=(id,he,en,o,bodies,at=[I])=>{ const p={...cur,...o,id,he,en,bodies:Array.isArray(bodies[0])?bodies:[bodies],at,kind:'part'};
  if(parts.find(q=>q.id===id)) throw new Error('dup '+id); for(const b of p.bodies) if(!MAT[b[1]]) throw new Error(id+' mat '+b[1]); p.basis??='doc'; parts.push(p); return p; };
export const S=(id,he,en,spec,list,o={})=>{ const {head='cap',m='blackox',...r}=o; const g=screwGeom(spec,head);
  return P(id,he,en,{spec,...r,screw:{...g,g:undefined}},[[g.g,m]],list.map(([p,out,s])=>place(p,out,s||0))) && (parts.at(-1).kind='screw', parts.at(-1)); };

S.last=()=>parts.at(-1);
