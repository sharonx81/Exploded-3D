// What stands beside an MMU3: the cassette buffer and the five spool holders. Counts and names from the manual; the sizes are read off its photos.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,grid,path,CrossSection,T,RX,RY,RZ,mat,place,THREE } from '../engine/lib.mjs';
import { P,S,ctx } from '../engine/reg.mjs';
import { bearing,loc } from '../engine/std.mjs';
import { PI,nuts,pin,AX_X,sg } from './i3.mjs';
// buffer: x0 = its left face, zc = centre in depth. Plates stand in the YZ plane, cassettes slide in from the rear
export const buffer=({x0=232,zc=20,step=16,src=['buffer'],holder=true}={})=>{
  ctx({asm:'buffer',step,src,basis:'doc'}); const p=19, W=5*p, L=112, y0=12, y1=138, xs=[...Array(6)].map((_,i)=>x0+i*p), cx=[...Array(5)].map((_,i)=>x0+p/2+1+i*p);
  const pl=ext('x',rect(zc-L,zc+L,y0,y1,14).subtract(CrossSection.union([rect(zc-L+16,zc-6,y0+16,y1-16,16),rect(zc+6,zc+L-16,y0+16,y1-16,16)])),0,2);
  P('buf-plate','לוחית מפרידה','Buffer plate',{d:[1,0,0],k:10},[[pl,'graphite']],xs.map(x=>T(x,0,0)));
  const comb=(z0,z1,ya,yb)=>box(x0-3,x0+W+5,ya,yb,z0,z1).subtract(U(...xs.map(x=>box(x-.05,x+2.05,ya+4,yb+1,z0-1,z1+1))));
  P('buf-segmenter','מסרק המאגר','Buffer segmenter',{d:[0,0,0],k:0},[[comb(zc-L+8,zc-L+26,y0-6,y0+10),'pblack']]);
  P('buf-leg','רגל המאגר','Buffer leg',{d:[0,-1,0],k:4},[[U(comb(zc-10,zc+8,y0-6,y0+10),box(x0-3,x0+W+5,0,y0-6,zc-10,zc+8).subtract(box(x0+9,x0+W-7,-1,y0-9,zc-20,zc+20))),'pblack']]);
  P('buf-comb','תומך קדמי','Front plate support',{d:[0,0,1],k:4,basis:'photo'},[[comb(zc+L-26,zc+L-8,y0-6,y0+10),'pblack']]);
  P('buf-plate-holder','תופסן לוחיות','Plate holder',{d:[0,1,0],k:14},[[box(0,p+1.6,y1-6,y1+4,zc-6,zc+6).subtract(U(box(1.75,3.85,y1-7,y1+1,-99,999),box(p-1.6+1.2,p+1.6+.5,y1-7,y1+1,-99,999))),'porange']],cx.map((x,i)=>T(x0+i*p-1.8+(i%2?0:0),0,(i%2?16:0))));
  if(holder){ // arm that hooks the front extrusion of the printer
    P('buf-arm','זרוע חיבור למדפסת','Printer holder',{d:[-1,0,0],k:20},[[U(box(104,x0-3.05,14,24,zc+14,zc+34),box(x0-14,x0-3.05,y0-6,40,zc+4,zc+44),box(100.2,108,10,42,zc+10,zc+38)).subtract(box(112,x0-18,17,30,zc+18,zc+30)),'pblack']]);
    S('buf-arm-screw','בורג זרוע החיבור','Printer holder screw','M3*30',[[34,10],[34,38]].map(([y,z])=>[[x0-14,y,zc+z],[-1,0,0]]),{parent:'buf-arm'}); }
  S('buf-screw','בורג מסרק המאגר','Buffer segmenter screw','M3*30',[[zc-L+17,1],[zc-1,1],[zc-L+17,-1],[zc-1,-1]].map(([z,s])=>[[s>0?x0+W+5:x0-3,y0-1.5,z],[s,0,0]]),{parent:'buf-segmenter'});
  nuts('buf-nut','M3nS','מסרק המאגר','Buffer segmenter',[...[[zc-L+17,1],[zc-1,1],[zc-L+17,-1],[zc-1,-1]].map(([z,s])=>[[s>0?x0+W-19:x0+21,y0-1.5,z],[1,0,0]]),...(holder?[[34,10],[34,38]].map(([y,z])=>[[x0+10,y,zc+z],[1,0,0]]):[])],{parent:'buf-segmenter',d:[0,-1,0],k:3});
  // cassettes
  const cz=zc-L, C=cx.map(x=>T(x,0,0)); const secO=rect(cz-10,cz+64,y0+20,y1-10,8), secI=CrossSection.union([circ(cz+30,y0+62,28,36),rect(cz-6,cz+30,y0+26,y0+44,3),rect(cz-6,cz+30,y0+80,y0+98,3)]);
  const half=(a,b,c,e)=>ext('x',secO,a,b).subtract(ext('x',secI,c,e)).subtract(cyl('x',y0+62,cz+30,1.47,-99,99,12));
  P('cas-a','חצי קלטת א','Cassette segment A',{d:[0,0,-1],k:30},[[half(-6.8,-.03,-4.8,9),'pblack']],C);
  P('cas-b','חצי קלטת ב','Cassette segment B',{d:[1,0,0],k:34},[[half(.03,6.8,-9,4.8).subtract(U(...[...Array(5)].map((_,i)=>rbox(4,9,y0+34+i*12,y0+38+i*12,cz+12,cz+48,1.6,0,'x')))),'pblack']],C);
  P('cas-wheel','גלגל הקלטת','Cassette wheel',{d:[0,1,0],k:32},[[U(tube('x',0,0,24,20,-3.6,3.6,44),tube('x',0,0,8,3.95,-3.6,3.6,24),...[0,1,2,3,4,5].map(i=>box(-1.4,1.4,7,21,-1.6,1.6).rotate([i*60,0,0]))).subtract(tube('x',0,0,26,23,-1.6,1.6,44)),'porange']],cx.map(x=>T(x,y0+62,cz+30)));
  P('cas-bearing','מסב 693','693 bearing',{d:[0,1,0],k:31.5,spec:'693'},bearing(3.95,1.5,4),cx.map(x=>mat(T(x+2,y0+62,cz+30),RZ(PI/2))));
  pin('cas-pin','ציר 2.9x8.5','Cassette shaft, 2.9 x 8.5',1.45,8.5,{d:[0,1,0],k:31,spec:'2.9x8.5 mm'},cx.map(x=>mat(T(x,y0+62,cz+30),AX_X)));
  S('cas-screw','בורג קלטת','Cassette screw','M3*6',cx.flatMap(x=>[[y0+24,cz+58],[y1-14,cz+58],[y1-14,cz-5],[y0+24,cz-5],[y0+62,cz-5]].map(([y,z])=>[[x+6.8,y,z],[1,0,0]])),{parent:'cas-b',head:'pan'});
  nuts('cas-nut','M3n','קלטת','Cassette',cx.flatMap(x=>[[y0+24,cz+58],[y1-14,cz+58],[y0+62,cz-5]].map(([y,z])=>[[x-4.4,y,z],[1,0,0]])),{parent:'cas-a',d:[-1,0,0],k:29});
  P('cas-collet','טבעת נעילה לצינור','Cassette collet',{d:[0,0,-1],k:36},[[U(tube('z',0,0,3.4,2.1,cz-15,cz-10.02,16),tube('z',0,0,4.6,2.1,cz-16.4,cz-15,18)),'white']],cx.flatMap(x=>[T(x,y0+35,0),T(x,y0+89,0)]));
  return { inn:cx.map(x=>[x,y0+35,cz-15]), out:cx.map(x=>[x,y0+89,cz-15]), x1:x0+W+5 };
};
// spool holders with spools for show. at: list of matrices; local: spool axis X, tube leaves at the front (+Z), desk y=0
export const spools=(at,{step=17,src=['spool'],colors=['red','yellow','blue','green','porange']}={})=>{
  ctx({asm:'spool',step,src,basis:'doc'}); const R=100, w=33.5, cy=R+13;
  const side=(s)=>box(-1,0,0,1,0,1);
  const rail=(x)=>ext('x',cs([[-92,0],[92,0],[92,10],[80,24],[62,24],[48,9],[-48,9],[-62,24],[-80,24],[-92,10]]),x-3,x+3).subtract(ext('x',rect(-40,40,3,6.4,1.5),x-9,x+9));
  P('sp-base','בסיס מחזיק הגליל','Spool holder base, half',{d:[0,-1,0],k:4},[[U(rail(-31),box(-34,-.05,0,5,-70,-52),box(-34,-.05,0,5,52,70)),'pblack']],at.flatMap(M=>[M,mat(M,RY(PI))]));
  P('sp-roller','גלגלת מחזיק','Spool roller',{d:[0,-1,0],k:3},[[U(tube('x',0,0,7,2.6,-27.4,27.4,24),tube('x',0,0,9,2.6,-27.4,-25,24),tube('x',0,0,9,2.6,25,27.4,24)),'dark']],at.flatMap(M=>sg.map(s=>mat(M,T(0,16.6,s*71)))));
  P('sp-axle','ציר גלגלת','Roller shaft',{d:[0,-1,0],k:3.5},[[cyl('x',0,0,2.5,-33,33,14,.3),'steel']],at.flatMap(M=>sg.map(s=>mat(M,T(0,16.6,s*71)))));
  P('sp-foam','רפידת הספגה','Foam pad',{d:[0,-1,0],k:6},[[rbox(-7,7,-2,0,-7,7,2,.2),'foam']],at.flatMap(M=>[[-24,-61],[24,-61],[-24,61],[24,61]].map(([x,z])=>mat(M,T(x,-.02,z)))));
  P('sp-ptfe-holder','מחזיק צינור לגליל','Spool holder PTFE holder',{d:[0,0,1],local:true,k:32},[[U(H(box(-6,6,8,14,92.05,98),box(-6,6,60,70,104,112)),box(-6,6,60,76,102,114)).subtract(U(cyl('z',0,68,2.05,90,120,14),box(-3,3,20,52,88,110))),'pblack']],at);
  P('sp-guide','מוביל חוט','Filament guide',{d:[0,0,1],local:true,k:33},[[tube('z',0,68,3.9,1.2,114.05,119,18),'black']],at);
  const flange=(a,b)=>ext('x',circ(0,cy,R,56).subtract(CrossSection.union([circ(0,cy,26,32),...[0,1,2,3,4,5,6,7].map(i=>stad([42*Math.sin(i*PI/4),cy+42*Math.cos(i*PI/4)],[70*Math.sin(i*PI/4),cy+70*Math.cos(i*PI/4)],7,10))])),a,b);
  P('sp-flange','דופן גליל','Spool flange',{d:[0,0,1],local:true,k:24,basis:'photo',note:'הגליל להמחשה'},[[flange(w-2.4,w),'black']],at.flatMap(M=>[M,mat(M,RY(PI))]));
  P('sp-core','ליבת גליל','Spool core',{d:[0,1,0],k:3,basis:'photo',note:'הגליל להמחשה'},[[tube('x',cy,0,30,26,-w+2.45,w-2.45,40),'cream']],at);
  at.forEach((M,i)=>P('sp-fil-'+i,'חוט הדפסה '+(i+1),'Filament '+(i+1),{d:[0,0,0],k:0,basis:'est',note:'הגליל להמחשה'},[[tube('x',cy,0,88,30.05,-w+2.5,w-2.5,56).subtract(U(...[...Array(9)].map((_,j)=>tube('x',cy,0,89,87.2,-26+j*6.2,-25+j*6.2,56)))),colors[i]]],[M]));
  return at.map(M=>new THREE.Vector3(0,68,119).applyMatrix4(M).toArray());
};
