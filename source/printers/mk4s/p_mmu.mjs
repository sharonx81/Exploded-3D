import { cs,ext,box,cyl,U,T,RX,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx } from '../../engine/reg.mjs';
import { loc } from '../../engine/std.mjs';
import { PI,fy,ZF,ZB,nuts } from '../../shared/i3.mjs';
import { mmu3 } from '../../shared/mmu3i3.mjs';
export const UX=-34.5, UY=fy(353), UZ=-122;
export const MM=mat(T(UX,UY,UZ),RX(-PI*.75));
export const U3=mmu3(MM);
ctx({asm:'mmu',step:15,src:['mount'],basis:'doc'});
// holders that hook on the top bar of the frame; drawn in the machine's coordinates
const k=Math.SQRT1_2, w=(y,z)=>[UZ-k*y-k*z,UY-k*y+k*z]; // unit (y,z) -> world [z,y]
const A=w(-69,-25.1),B=w(21,-25.1);
const hold=(x)=>ext('x',cs([[ZB-.05,fy(370.05)],[ZB-.05,fy(330)],[ZF+.1,fy(330)],[ZF+.1,fy(333)],[ZF+3,fy(333)],[ZF+3,fy(325)],[ZB-4,fy(322)],B,A,[ZB-6,fy(376)],[ZF+3,fy(376)],[ZF+3,fy(367)],[ZF+.1,fy(367)],[ZF+.1,fy(370.05)]]),x-5,x+5).subtract(ext('x',cs([[ZB-9,fy(330)],[ZB-9,fy(364)],[A[0]-10,A[1]-18],[B[0]+16,fy(330)]]),x-9,x+9));
P('mmu-frame-holder','מחזיק לשלדה','Frame holder',{d:[0,-1,0],k:98,world:true},[[hold(0),'pblack']],[T(UX-20.6,0,0),T(UX+90,0,0)]);
S('mmu-frame-screw','בורג מחזיק לשלדה','Frame holder screw','M3*10',loc(MM,[-20.6,90].flatMap(x=>[-58,10].map(y=>[[x,y,-31],[0,0,-1]]))),{parent:'mmu-frame-holder',world:true});
nuts('mmu-frame-nut','M3nS','מחזיק לשלדה','Frame holder',loc(MM,[-20.6,90].flatMap(x=>[-58].map(y=>[[x,y,-22.4],[0,0,1]]))),{parent:'mmu-frame-holder',d:[0,1,0],k:99,world:true});
