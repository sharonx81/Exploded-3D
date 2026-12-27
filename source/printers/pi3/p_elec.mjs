import { cs,rect,circ,ext,box,rbox,cyl,U,H,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S as S0,ctx } from '../../engine/reg.mjs';
import { pcb,loc } from '../../engine/std.mjs';
import { PI,ZB,ZF,fy,nuts,sg } from '../../shared/i3.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), m='porange';
ctx({asm:'elec',step:16,src:['man','git'],basis:'doc'});
// three thin panels round the miniRAMBo: outer one carries the board, inner one faces the middle of the printer
const xo=-184, xi=-129, y0=fy(66), y1=y0+106, z1=ZB-.05, z0=z1-90, by=(y0+y1)/2, bz=z1-9.5-30.5;
const EY=[y0+5.5,y0+100.5], EZ=[z1-9.5,z1-70.5], pz=z1-84.5;
const posts=(x0,x1,z)=>EY.map((y,i)=>box(x0,x1,i?y1-10:y0,i?y1:y0+10,z-5,z+5));
P('rambo-left','פאנל שמאלי של קופסת הלוח','Left Rambo-cover',{d:[-1,0,0],k:30,geo:'doc'},[[U(box(xo,xo+1.2,y0,y1,z0,z1-4),...EZ.flatMap(z=>posts(xo,xo+4,z)),...posts(xo,xo+4,pz),box(xo,xo+4,y0-8,y0+34,z1-4,z1),box(xo,xo+4,y0+64,y1+8,z1-4,z1),box(xo,xo+6,y0-8,y0,z1-4,z1),box(xo,xo+6,y1,y1+8,z1-4,z1)).subtract(U(...EY.flatMap(y=>[...EZ,pz].map(z=>cyl('x',y,z,1.7,xo-1,xo+9,12))),...[y0-4,y1+4].map(y=>cyl('z',xo+3,y,1.5,z1-9,z1+1,12)))),m]]);
const fz=(o)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,Array.isArray(v)?v.map(([x,z,...r])=>[x,-z,...r]):v])), eh=[[-47.5,-30.5],[47.5,-30.5],[-47.5,30.5],[47.5,30.5]]; // parts face the middle, USB up
const EN=mat(T(xo+5.7,by,bz),RZ(-PI/2));
P('rambo','לוח האם miniRAMBo','miniRAMBo board',{d:[1,0,0],k:10},pcb(106,72,fz({holes:eh,chips:[[-10,-2,17,17,1.6],[-30,-22,6,6,1.2],[-19,-22,6,6,1.2],[-8,-22,6,6,1.2],[12,-22,6,6,1.2],[-27,-6,7,7,1.2]],
  blacks:[[-33,-32,12,5,7],[-20,-32,12,5,7],[-7,-32,12,5,7],[7,-32,12,5,7],[7,-26,12,5,7],[33,-24,23,8,10],[48,16,8,23,10],[-35,24,10,7,8],[-24,24,10,7,8],[-13,24,10,7,8],[-35,32,10,7,8],[-24,32,10,7,8],[-13,32,10,7,8],[11,13,5,9,7],[11,3,5,9,7],[11,-6,5,8,7]],conns:[],tall:[[-50,0,16,12,10.6]],caps:[[24,-5,6.6,10],[31,3,4,9],[50,-20,4,9]],fill:56,seed:5})),[EN]);
P('rambo-fuse','נתיך 5 אמפר','Blade fuse, 5 A',{d:[1,0,0],k:12,basis:'photo'},[[U(box(-2.4,2.4,3,11.6,-9,9),box(-1.6,1.6,1.7,3,-7,7)),'copper']],[mat(EN,T(17.6,0,26)),mat(EN,T(37,0,3.5))]);
P('rambo-fuse-b','נתיך 15 אמפר','Blade fuse, 15 A',{d:[1,0,0],k:12,basis:'photo'},[[U(box(-2.4,2.4,3,11.6,-9,9),box(-1.6,1.6,1.7,3,-7,7)),'blue']],[mat(EN,T(43.2,0,3.5))]);
S('rambo-screw','בורג לוח האם','miniRAMBo board screw','M3*10',eh.map(([y,z])=>[[xo,by-y,bz+z],[-1,0,0]]),{parent:'rambo-left'});
nuts('rambo-nut','M3nN','לוח האם','miniRAMBo board',eh.map(([y,z])=>[[xo+8.7,by-y,bz+z],[1,0,0]]),{parent:'rambo',d:[1,0,0],k:13});
P('rambo-right','פאנל ימני של קופסת הלוח','Right Rambo-cover',{d:[1,0,0],k:34,geo:'doc'},[[U(box(xi-1.5,xi,y0,y1,z0,z1-4),box(xi-4,xi,y0,y0+10,z0,z1-4),box(xi-4,xi,y1-10,y1,z0,z1-4),box(xi-4,xi,y0,y1,z1-4,z1),box(xi-6,xi,y0-4,y0+4,z1-4,z1),box(xi-6,xi,y0+74,y0+82,z1-4,z1)).subtract(U(box(xi-9,xi+1,y0+80,y0+90,z1-62,z1-44),box(xi-9,xi+1,y0+10,y0+28,z1-74,z1-64),box(xi-9,xi+1,y0+74,y0+81,z1-13,z1-4.1),...EY.map(y=>cyl('x',y,pz,1.7,xi-9,xi+1,12)),...[y0,y0+78].map(y=>cyl('z',xi-3,y,1.6,z1-9,z1+1,12)))),m]]);
P('rambo-back','פאנל אחורי של קופסת הלוח','Back Rambo-cover',{d:[0,0,-1],k:32,geo:'doc'},[[U(box(xo,xi,y0,y1,z0-1.2,z0-.05),...[[y0,y0+10],[y1-10,y1]].flatMap(([a,b])=>[box(xo+4.1,xo+17,a,b,z0-.1,z0+9),box(xi-17,xi-4.1,a,b,z0-.1,z0+9)])).subtract(U(box(xo+30,xi+1,y0-1,y0+5.5,z0-3,z0),...EY.map(y=>cyl('x',y,pz,1.4,xo-1,xi+1,12)))),m]]);
S('rambo-back-screw','בורג פאנל אחורי','Back Rambo-cover screw','M3*10',EY.flatMap(y=>[[[xo,y,pz],[-1,0,0]],[[xi,y,pz],[1,0,0]]]),{parent:'rambo-back'});
export const FH=[[xo+3,y0-4],[xo+3,y1+4],[xi-3,y0],[xi-3,y0+78]]; // holes in the frame
S('rambo-frame-screw','בורג קופסה לשלדה','Rambo-cover to frame screw','M3*10',FH.map(([x,y])=>[[x,y,ZF],[0,0,1]]),{parent:'rambo-left'});
export const EB={xi,xo,y0,y1,z0,z1,in1:[xi+.5,y0+85,z1-53],in2:[xi+.5,y0+19,z1-69],bot:[xo+30,y0+1,z1-44]};
