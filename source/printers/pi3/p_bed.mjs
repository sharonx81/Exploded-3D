import { cs,rect,circ,ext,cham,soft,box,rbox,cyl,tube,U,H,path,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S as S0,ctx } from '../../engine/reg.mjs';
import { PI,sg,nuts,strokes } from '../../shared/i3.mjs';
import { CARY,BEDH,washer } from '../../shared/mk2.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), zc=6, a=107, ct=CARY+6;
ctx({asm:'bed',step:15,src:['man','ph'],basis:'doc'}); const at=(y)=>BEDH.map(([x,z])=>T(x,y,z+zc)), y0=ct+9.95, y1=y0+1.6;
// corner stack, bottom up: wheel with a locknut, 3 mm of thread, locknut, washer, bed, washer, screw head
const wheel=cham('y',CrossSection.circle(10,40).subtract(CrossSection.union([...Array(12)].map((_,i)=>circ(11.7*Math.sin(i*PI/6),11.7*Math.cos(i*PI/6),2,10)))),0,4.5,.8).subtract(U(ext('y',CrossSection.circle(3.3,6),-1,3.9),cyl('y',0,0,1.8,-1,9,14)));
P('bed-wheel','גלגלת כוונון למשטח','Y-adjuster',{d:[0,-1,0],k:6,geo:'doc'},[[wheel,'porange']],at(ct+.05));
nuts('bed-nut-low','M3nN','גלגלת כוונון','Y-adjuster',BEDH.map(([x,z])=>[[x,ct+1.5,z+zc],[0,1,0]]),{d:[0,-1,0],k:5});
nuts('bed-nut','M3nN','משטח חימום','Heatbed',BEDH.map(([x,z])=>[[x,y0-1.95,z+zc],[0,-1,0]]),{d:[0,-1,0],k:8});
P('bed-washer','דסקית M3','M3 washer, heatbed',{d:[0,-1,0],k:9,spec:'M3w'},[[washer(3.5,1.6,.5),'zinc']],at(y0-.28));
P('bed-washer-top','דסקית M3 עליונה','M3 washer on top of the heatbed',{d:[0,1,0],k:22,spec:'M3w'},[[washer(3.5,1.6,.5),'zinc']],at(y1+.28));
S('bed-screw','בורג פינה של המשטח','Heatbed corner screw','M3*18',BEDH.map(([x,z])=>[[x,y1+.55,z+zc],[0,1,0]]),{parent:'heatbed'});
const tri=(cx,cz,s)=>{ const p=[[cx-s,cz+s*.8],[cx+s,cz+s*.8],[cx,cz-s*.9]]; return CrossSection.union([0,1,2].map(i=>CrossSection.hull([circ(...p[i],.45,6),circ(...p[(i+1)%3],.45,6)])).concat([-1,0,1].map(k=>CrossSection.hull([circ(cx+k*s*.24-.3,cz+s*.5,.35,6),circ(cx+k*s*.24+.3,cz-s*.05,.35,6)])))); };
const line=(x0,x2,za,zb)=>rect(x0,x2,za+zc,zb+zc);
const print=CrossSection.union([line(-101,101,-101.4,-101),line(-101,101,101,101.4),line(-101.4,-101,-101,101),line(101,101.4,-101,101),tri(0,zc,20),...sg.flatMap(i=>sg.map(j=>tri(i*88,zc+j*88,8))),...[[-44,30],[-54,34],[40,30],[50,34]].map(([z,w])=>line(-w,w,z-1,z+1)),...[66,72,78].map((z,i)=>line(-80,40-i*22,z-.7,z+.7))]);
P('heatbed','משטח חימום MK2B','Heatbed MK2B, 214 x 214 mm',{d:[0,1,0],k:10,basis:'photo'},[[ext('y',rect(-a,a,-a+zc,a+zc,1).subtract(CrossSection.union(BEDH.map(([x,z])=>circ(x,z+zc,1.7,12)))),y0,y1),'red'],[ext('y',print,y1+.02,y1+.12),'white']]);
P('glass','לוח זכוכית','Glass plate',{d:[0,1,0],k:26,basis:'est'},[[ext('y',rect(-100,100,-a+zc,a+zc,2),y1+.2,y1+3.2),'smoke']]);
// binder clips hold the glass
const yc=(y0+y1+3.2)/2, ho=(y1+3.2-y0)/2+.25;
const clip=U(ext('z',cs([[-1,ho],[9,5.4],[9.8,5.4],[9.8,-5.4],[9,-5.4],[-1,-ho],[-1,-ho-.7],[9.2,-6.2],[10.6,-6.2],[10.6,6.2],[9.2,6.2],[-1,ho+.7]]),-9.5,9.5));
const wire=(s)=>path([[-.4,s*(ho+1),-5],[-9,s*(ho+3.4),-5.6],[-15,s*(ho+4.4),-4],[-17.4,s*(ho+4.8),0],[-15,s*(ho+4.4),4],[-9,s*(ho+3.4),5.6],[-.4,s*(ho+1),5]],.6,{n:6});
const cm=[mat(T(100.5,yc,zc-60)),mat(T(100.5,yc,zc+60)),mat(T(-100.5,yc,zc-60),RY(PI)),mat(T(-100.5,yc,zc+60),RY(PI))];
P('bed-clip','קליפס משרדי','Binder clip',{d:[1,0,0],local:true,k:28,basis:'photo'},[[clip.intersect(box(-1,20,-20,20,-9.5,9.5)),'black'],[wire(1),'steel']],cm);
// cables leave on the left
P('bed-led','נורית המשטח','Heatbed LED',{d:[0,-1,0],k:11,basis:'photo'},[[box(-104,-100.8,y0-1,y0-.04,zc+8,zc+10),'green']]);
P('bed-therm','חיישן חום של המשטח','Heatbed thermistor',{d:[0,-1,0],k:12},[[U(cyl('y',0,zc,1.5,y0-1.4,y0-.03,12),path([[0,y0-.8,zc],[-40,y0-.9,zc+3],[-90,y0-1,zc+2],[-108,y0-1.8,zc+1]],.6,{n:6})),'white']]);
P('bed-lead','כבל חימום מולחם','Soldered heater lead',{d:[0,-1,0],k:13,basis:'photo'},[[U(path([[-98,y0-1.6,0],[-104,y0-1.7,0],[-109,y0-2.4,0]],1.5,{n:8}),box(-100,-94,y0-1.4,y0-.03,-2.4,2.4)),'black']],[T(0,0,zc-5),T(0,0,zc-10)]);
export const BED_OUT=[-109,y0-2.4,zc-4], GLASS=y1+3.2;
