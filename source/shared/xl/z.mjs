import { cs,rect,circ,ext,cham,soft,rbox,cyl,cone,tube,H,path,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { asm,ctx,P,S } from '../../engine/reg.mjs';
import { motor,rail,carriage,bearing,leadScrew } from '../../engine/std.mjs';
import { basis, bx as box, Un as U, F,mir,PI,I } from './util.mjs';
export const zaxis=(o={})=>{ asm('z','ציר Z'); const {zu,bedY,by1}=F, xi=240, sx=208;
  ctx({asm:'z',step:3,src:['base']});
  // rails: local Z of the rail = up, base on the inner face of the upright
  const RL=(s)=>basis([s*xi,0,zu],[0,0,-s],[-s,0,0],[0,1,0]); // rail local: +Y -> inward, Z -> up
  const cy=bedY-60; // carriage height
  mir(s=>{ const n=s<0?'l':'r', he=s<0?'שמאלי':'ימני', M=RL(s);
    rail('z-rail-'+n,'מסילה לינארית Z, '+he,'Z linear rail '+n,{d:[-s,0,0],k:30},M,{a0:72,a1:512,w:12,h:8,pitch:40,spec:'M3*10',screwBasis:'photo'});
    carriage('z-car-'+n,'עגלת Z, '+he,'Z carriage '+n,{d:[-s,0,0],k:32,basis:'photo'},M,{z:cy,w:27,l:46,h1:13});
    motor('z-motor-'+n,'מנוע Z, '+he,'Z motor '+n,{d:[0,-1,0],k:40},T(s*sx,by1+6,zu),{len:40,shaft:4});
    P('z-screw-'+n,'בורג הנעה Z, '+he,'Z trapezoidal screw '+n,{d:[-s,0,0],k:44,basis:'photo'},[[leadScrew(4,by1+10.2,466,{p:8,e0:3,e1:14}),'steel']],[T(s*sx,0,zu)]);
  });
  S('z-rail-top-screw','בורג עליון למסילת Z','Z rail top screw','M3*10',mir(s=>[[s*(xi-8),506,zu],[-s,0,0]]),{parent:'z-rail-l',m:'zinc',basis:'doc',specBasis:'doc',src:['core']});
  P('z-foot','תושבת מנוע Z','Z motor mount',{d:[0,-1,0],k:39,basis:'photo'},[[U(rbox(-23,23,0,6,-23,23,3,.8),rbox(10,31.9,0,20,-15,15,2,.8).subtract(box(20,40,6,30,-8,8))).subtract(U(cyl('y',0,0,11.4,-1,9,28),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('y',a*15.5,b*15.5,1.7,-1,9,12)))),'pblack']],[T(sx,by1+6.02,zu),mat(T(-sx,by1+6.02,zu),RY(PI))]);
  S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*10',mir(s=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[s*sx+a*15.5,by1+12.02,zu+b*15.5],[0,1,0]])).flat(),{parent:'z-foot',basis:'est'});
  // carrier arms. left fixed on six screws, right turns on one bearing
  ctx({asm:'z',step:4,src:['base']});
  const X=xi-13, yT=bedY-28.2; // arm tips carry the bed
  const armSec=(()=>{ const c=cy, L=183; const half=(q)=>cs([[0,c+24],[q*30,c+24],[q*L,yT+2],[q*L,yT-13],[q*(L-16),yT-15],[q*34,c-26],[0,c-26]]).subtract(cs([[q*40,c+13],[q*(L-46),yT-3],[q*(L-46),yT-7],[q*44,c-14]])); return CrossSection.union([half(1),half(-1),rect(-2,2,c-26,c+24)]); })();
  const arm=(fixed)=>{ let g=U(ext('x',armSec,0,3),...[-1,1].map(q=>rbox(-34,3,yT-1,yT+2,q>0?163:-183,q>0?183:-163,1.5,.4)),...[-1,1].map(q=>box(-34,-31.5,yT+1.9,yT+9,q>0?165:-181,q>0?181:-165))); const h=[]; if(fixed) for(const y of [-10,0,10]) for(const z of [-10,10]) h.push(cyl('x',cy+y,z,1.7,-1,4,12)); else h.push(cyl('x',cy,0,8.05,-1,4,24)); return g.subtract(U(h)); };
  P('z-arm-fixed','זרוע מיטה קבועה','Heatbed carrier, fixed',{d:[1,0,0],k:50,note:'הצד השמאלי מהודק בשישה ברגים ולא מסתובב'},[[arm(true).mirror([1,0,0]),'powder']],[T(-X+3,0,zu)].map(m=>mat(m,T(-3,0,0),T(3,0,0))));
  P('z-arm-rotary','זרוע מיטה מסתובבת','Heatbed carrier, rotary',{d:[-1,0,0],k:50,note:'הצד הימני מסתובב על מסב אחד במרכז'},[[arm(false),'powder']],[T(X-3,0,zu)]);
  S('z-arm-screw','בורג זרוע קבועה','Fixed carrier screw','M3*8',[-10,0,10].flatMap(y=>[-10,10].map(z=>[[-X+3,cy+y,zu+z],[1,0,0]])),{parent:'z-arm-fixed',basis:'doc',specBasis:'est',m:'zinc'});
  P('z-arm-bearing','מסב הזרוע','Rotary carrier bearing',{d:[-1,0,0],k:49,parent:'z-arm-rotary'},bearing(8,2.5,5),[mat(T(X-3.6,cy,zu),RZ(-PI/2),T(0,-1,0))]);
  S('z-arm-axle','בורג ציר הזרוע','Rotary carrier axle screw','M5*12',[[[X-4.7,cy,zu],[-1,0,0]]],{parent:'z-arm-bearing',basis:'photo',specBasis:'est',m:'zinc'});
  P('z-nut-holder','תושבת אום Z','Z nut holder',{d:[0,-1,0],k:54,basis:'photo'},[[rbox(-13,12.7,-9,9,-15,15,2,.8).subtract(U(cyl('y',0,0,5.3,-20,20,20),cyl('y',0,0,11.2,-12,-5,24))),'pblack']],mir(s=>s>0?T(sx,cy-40,zu):mat(T(-sx,cy-40,zu),RY(PI))));
  P('z-nut-flange','לשונית האום','Z nut bracket',{d:[0,-1,0],k:53,basis:'est'},[[box(12.75,15.9,-9,14,-14,14),'powder']],mir(s=>s>0?T(sx,cy-40+9,zu):mat(T(-sx,cy-40+9,zu),RY(PI))));
  P('z-nut','אום טרפזית Z','Z trapezoidal nut',{d:[0,-1,0],k:55,basis:'photo'},[[U(tube('y',0,0,11,4.05,-12.4,-9.05,28),tube('y',0,0,5.2,4.05,-9.1,10,24)).subtract(U([0,90,180,270].map(a=>cyl('y',8*Math.cos(a*PI/180+PI/4),8*Math.sin(a*PI/180+PI/4),1.7,-20,-8,10)))),'gold']],mir(s=>T(s*sx,cy-40,zu)));
  S('z-nut-screw','בורג אום Z','Z nut screw','M3*12',mir(s=>[0,1,2,3].map(i=>{ const a=i*PI/2+PI/4; return [[s*sx+8*Math.cos(a),cy-40-12.4,zu+8*Math.sin(a)],[0,-1,0]]; })).flat(),{parent:'z-nut',basis:'est',m:'zinc'});
  // top bearing housing
  ctx({asm:'z',step:3,src:['bed','up5']});
  P('z-top-housing','בית מסב עליון Z','Z axis bearing housing',{d:[0,1,0],k:52},[[H(cyl('y',0,0,14,0,14,32),rbox(20,31.9,0,14,-17,17,2,.8)).subtract(U(cyl('y',0,0,8.05,3,20,28),cyl('y',0,0,5,-1,20,20),box(18,40,-1,20,-8,8))),'pblack']],mir(s=>s>0?T(sx,452,zu):mat(T(-sx,452,zu),RY(PI))));
  P('z-top-bearing','מסב עליון Z','Z axis top bearing',{d:[0,1,0],k:51},bearing(8,3.02,5),mir(s=>T(s*sx,455.1,zu)));
  S('z-top-screw','בורג בית מסב Z','Z bearing housing screw','M3*10',mir(s=>[-13,13].map(z=>[[s*(sx+20.4),459,zu+z],[-s,0,0]])).flat(),{parent:'z-top-housing',basis:'doc',specBasis:'doc'});
  P('z-motor-cable','כבל מנוע Z','Z motor cable',{d:[0,-1,0],k:70,step:5,basis:'photo'},[[U([-2.4,-.8,.8,2.4].map(q=>path([[0,30,-27],[q,24,-40],[-4+q,13,-70],[-14+q,12.5,-140],[-8+q,14,-190]],.75,{n:5}))),'wire']],mir(s=>T(s*sx,0,zu)));
};
