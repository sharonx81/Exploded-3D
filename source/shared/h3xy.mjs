// H3C CoreXY: one round rod per side for Y, two round rods one above the other for X, belts between them.
import { rect,circ,ext,box,rbox,cyl,tube,U,H,spring,path,CrossSection,T,RX,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { motor,idler,linBearing,cable } from '../engine/std.mjs';
import { R,SX,PX,beltLine,ribbon,MX,at } from './h2util.mjs';
import { YA3 as YA,YB3 as YB,TX3 } from './h3base.mjs';
const PI=Math.PI;
export const XR=27.5;                                      // half distance of the X rods
export default function xy3(){
asm('xy','מערכת XY'); const A={asm:'xy',step:4};
ctx({...A,src:['main','xhead']});
P('y-rod','מוט הולכה Y','Y-axis linear rod',{d:[0,0,1],k:30},[cyl('z',0,0,5,-222,222,24,.6),'steel'],at([[-SX,R,0],[SX,R,0]]));
P('x-rod','מוט הולכה X','X-axis linear rod',{d:[0,0,1],k:18},[cyl('x',0,0,4,-204,204,24,.6),'steel'],at([[0,R+XR,0],[0,R-XR,0]]));
const oct=CrossSection.hull([rect(-24,24,R-26,R+26),rect(-15,15,R-39,R+39)]).offset(-2,'Round',2,16).offset(2,'Round',2,16);
const sl=()=>ext('x',oct,196,229.1).subtract(U(cyl('z',SX,R,7.55,-60,60,28),box(188,216.5,YA-6.3,YA+6.3,-18,18),box(188,216.5,YB-6.3,YB+6.3,-18,18),...[1,-1].map(s=>cyl('x',R+s*XR,0,4.05,180,206,20)),box(218,230,R-20,R+20,-15,15)));
P('y-slider-right','עגלת Y ימנית','Y-axis carriage (right)',{d:[0,0,0],k:0,basis:'photo'},[sl(),'black']); P('y-slider-left','עגלת Y שמאלית','Y-axis carriage (left)',{d:[-1,0,0],k:1,basis:'photo'},[sl().mirror([1,0,0]),'black']);
P('y-bearing','מסב לינארי Y','Y-axis linear bearing',{d:[0,0,1],k:24,basis:'doc',src:['kit']},linBearing(7.5,5.02,22),[SX,-SX].flatMap(x=>[-12,12].map(z=>mat(T(x,R,z),RX(PI/2)))));
P('y-bearing-plate','לוחית מתכת למסב Y','Y linear bearing metal plate',{d:[1,0,0],k:20,local:true,src:['kit','xhead']},[rbox(229.2,230.5,R-24,R+24,-20,20,3,.2,'x').subtract(U(cyl('x',R,0,6,220,240,24),box(220,240,R+10,R+18,-9,9))),'zinc'],[T(0,0,0),T(0,0,0).makeRotationY(PI)]);
S('y-bearing-plate-screw','בורג לוחית מסב Y','Y bearing plate screw','BT2*6.5',[1,-1].flatMap(s=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,c])=>[[s*230.5,R+a*20,c*16],[s,0,0]])),{parent:'y-bearing-plate',src:['kit','xhead'],head:'pan'});
S('x-rod-screw','בורג קיבוע מוט X','X rod clamp screw','M3*8',[1,-1].flatMap(s=>[1,-1].map(c=>[[s*204,R+c*39,0],[0,c,0]])),{parent:null,basis:'est'});
const pu=[[PX,YA,8],[PX,YB,-8],[-PX,YB,8],[-PX,YA,-8]];
P('slider-pulley','גלגלת רצועה בעגלה','Carriage idler pulley',{d:[0,1,0],k:14,basis:'photo'},idler(8,2.52,11),pu.map(([x,y,z])=>T(x,y-5.5,z)));
P('slider-pulley-shaft','ציר גלגלת','Carriage idler shaft',{d:[0,1,0],k:16,basis:'est'},[cyl('y',0,0,2.5,-8,8,14,.4),'steel'],pu.map(p=>T(...p)));
// corner pulleys
ctx({...A,src:['main','kit']});
const FI=[219,213], RI=[219,-186], TB=[TX3,-228], MA=[130,-197], TI=[-203,-222];
const ip=[[219,YA,213],[-219,YB,213],[219,YA,-186],[-219,YB,-186],[TI[0],YA,TI[1]],[-TI[0],YB,TI[1]]];
P('idler','גלגלת רצועה','Idler pulley',{d:[0,1,0],k:18,src:['kit']},idler(8,2.52,11),ip.map(([x,y,z])=>T(x,y-5.5,z)));
P('idler-shaft','ציר גלגלת ארוך','Idler shaft',{d:[0,1,0],k:22,basis:'est'},[cyl('y',0,0,2.5,-20,20,14,.4).subtract(ext('y',CrossSection.circle(1.2,6),17,21)),'steel'],ip.map(p=>T(...p)));
S('idler-screw','בורג מכלול הגלגלת','Idler assembly screw','BT3*6',[[219,470,213,-1],[-219,535,213,1],[219,470,-186,-1],[-219,535,-186,1]].map(([x,y,z,d])=>[[x+(x>0?-9:9),d>0?541.6:462.4,z],[0,d,0]]),{parent:null,src:['kit'],qtyBasis:'est'});
for(const [k,he,s,y] of [['a','ימני',1,YA],['b','שמאלי',-1,YB]]){ const x=s*TB[0],z=TB[1];
  P('xy-tens-'+k,'מותחן רצועה '+he,'Belt tensioner',{d:[0,0,-1],k:12,basis:'photo'},[rbox(x-13,x+13,y-9,y+9,z-7,z+8,2,.5).subtract(box(x-10,x+10,y-6.3,y+6.3,z-20,z+20)),'dark']);
  P('xy-tens-spring-'+k,'קפיץ מתיחה '+he,'XY tension spring',{d:[0,0,-1],k:13,src:['kit']},[spring('z',x,y,4.4,.6,-247.4,-238,2),'zinc']);
  P('xy-tens-plate-'+k,'לוחית קפיץ המתיחה '+he,'XY tension spring plate',{d:[0,0,-1],k:16,src:['kit','main']},[rbox(x-8,x+8,y-17,y+17,-249,-247.5,2,.2,'z').subtract(ext('z',CrossSection.hull([circ(x,y-5,1.8),circ(x,y+5,1.8)]),-260,-240)),'zinc']);
  S('xy-tens-screw-'+k,'בורג לוחית המתיחה','XY tension spring plate screw','BT3*6',[[[x,y-13,-249],[0,0,-1]],[[x,y+13,-249],[0,0,-1]]],{parent:'xy-tens-plate-'+k,src:['kit','main']}); }
P('xy-tens-idler','גלגלת מותחן','Tensioner idler pulley',{d:[0,0,-1],k:13,basis:'photo'},idler(8,2.52,11),[T(TB[0],YA-5.5,TB[1]),T(-TB[0],YB-5.5,TB[1])]);
P('xy-tens-shaft','ציר גלגלת המותחן','Tensioner idler shaft',{d:[0,1,0],k:15,basis:'est'},[cyl('y',0,0,2.5,-9,9,14,.4),'steel'],[T(TB[0],YA,TB[1]),T(-TB[0],YB,TB[1])]);
// belts, run in the plane of the X rods
const cx=33, LA=beltLine([[cx,0,0,1],[PX,8,8.5,1],[FI[0],FI[1],8.5,-1],[RI[0],RI[1],8.5,-1],[TB[0],TB[1],8.5,-1],[MA[0],MA[1],6.9,1],[TI[0],TI[1],8.5,-1],[-PX,-8,8.5,1],[-cx,0,0,1]]);
const teeth=(y)=>U(...[1,-1].map(s=>ext('y',CrossSection.union([...Array(46)].map((_,i)=>rect(s*(cx+3+i*3.5)-.9,s*(cx+3+i*3.5)+.9,.55,1.35))),y-4.4,y+4.4)));
P('belt-a','רצועה A','XY belt A',{d:[0,-1,0],k:26},[ribbon(LA,1.2,YA-4.5,YA+4.5).add(teeth(YA)),'rubber']);
P('belt-b','רצועה B','XY belt B',{d:[0,1,0],k:26},[ribbon(MX(LA),1.2,YB-4.5,YB+4.5).add(teeth(YB)),'rubber']);
// motors: A right, body above the low belt; B left, body below the high belt
ctx({...A,src:['main']});
const mo={len:42,shaft:18,pulley:[2.6,14.2,6.3]};
motor('motor-a','מנוע A','XY stepper motor A (right)',{...A,src:['main'],d:[1,.3,0],k:32},mat(T(MA[0],YA+8.4,MA[1]),RX(PI)),mo);
motor('motor-b','מנוע B','XY stepper motor B (left)',{...A,src:['main'],d:[-1,-.3,0],k:32},T(-MA[0],YB-8.4,MA[1]),mo);
for(const [k,he,s,y,u] of [['a','A',1,YA,-1],['b','B',-1,YB,1]]){ const x=s*MA[0],z=MA[1], a=Math.min(y-u*8.2,y-u*5.8),b=Math.max(y-u*8.2,y-u*5.8);
  P('motor-plate-'+k,'תושבת מנוע '+he,'Motor mount plate',{d:[0,u,0],k:35,basis:'photo'},[rbox(x-23,x+23,a,b,z-24,z+22,4,.4).subtract(cyl('y',x,z,11.2,a-1,b+1,30)),'black']);
  S('motor-screw-'+k,'בורג מנוע '+he,'XY motor screw','M3*6',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([p,q])=>[[x+p*15.5,y-u*5.8,z+q*15.5],[0,u,0]]),{parent:'motor-plate-'+k,basis:'est'});
  P('motor-cable-'+k,'כבל מנוע '+he,'Motor cable',{d:[0,-1,0],k:45,basis:'est'},cable(k==='a'?[[x-20,YA+40,z-14],[92,506,-214],[62,470,-226],[70,440,-236],[90,420,-238]]:[[x+20,YB-40,z-14],[-70,458,-222],[-20,440,-232],[24,420,-238],[62,412,-238]],1.6)); }
}
