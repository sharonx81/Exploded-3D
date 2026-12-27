// CoreXY of the P3C: upper belt with its motor at the rear left, lower belt mirrored; two steel X rods, one Y rod per side.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,idler,linBearing,bearing } from '../../engine/std.mjs';
import { box,rbox,PI,RU,RL,BA,BB,GZ,YR,YY,stroke,arc,I } from './c.mjs';
const HX=0;
const MA=[122,-187], TN=[163,-203];
asm('xy','מערכת CoreXY: מנועים, רצועות ומסילות');
ctx({asm:'xy',step:5,src:['xaxis','backp']});
// belt A (upper, motor at the rear right); belt B is its mirror on the lower level
const r=7, zx=GZ, xr=158, xo=172;
const A=[[HX-20,zx],...arc(-151,zx-r,r,90,180),...arc(-151,TN[1]-2,r,180,270),...arc(TN[0],TN[1],9,-90,90),...arc(MA[0],MA[1],r,-90,-270),...arc(165,MA[1]+r+r,r,-90,0),...arc(165,172,r,0,180),...arc(151,zx+r,r,0,-90),[HX+20,zx]];
const B=[[HX+20,zx],...A.slice(1,-1).map(([x,z])=>[-x,z]),[HX-20,zx]];
P('belt-a','רצועת XY עליונה','Upper XY belt',{d:[0,1,0],k:40},[ext('y',stroke(B,1.3),BA-3.5,BA+3.5),'black']);
P('belt-b','רצועת XY תחתונה','Lower XY belt',{d:[0,1,0],k:38},[ext('y',stroke(A,1.3),BB-3.5,BB+3.5),'black']);
for(const [s,k,h,y] of [[-1,'a','שמאלי',BA],[1,'b','ימני',BB]]) {
  motor('xy-motor-'+k,'מנוע XY '+h,`XY motor ${k.toUpperCase()}`,{asm:'xy',step:5,src:['xaxis','backp'],d:[0,-1,0],k:20},T(s*MA[0],y-12,MA[1]),{len:40,shaft:18,basisMain:'photo',pulley:[7,17,r-.7],pd:[0,1,0]});
  P('xy-motor-label-'+k,'תווית אזהרה על מנוע '+h,'Hot surface label',{d:[0,0,1],k:30,parent:`xy-motor-${k}-stator`,basis:'photo'},[box(s*MA[0]-13,s*MA[0]+13,y-40,y-22,MA[1]+21.02,MA[1]+21.3).subtract(ext('z',cs([[s*MA[0]-7,y-34],[s*MA[0]+7,y-34],[s*MA[0],y-24]]),MA[1]+20,MA[1]+22)),'black']);
  P('xy-motor-tri-'+k,'משולש אזהרה '+h,'Warning triangle',{d:[0,0,1],k:31,parent:`xy-motor-${k}-stator`,basis:'photo'},[ext('z',cs([[s*MA[0]-6.8,y-33.9],[s*MA[0]+6.8,y-33.9],[s*MA[0],y-24.3]]),MA[1]+21.02,MA[1]+21.35),'yellow']);
  // motor bracket carries the corner idlers of this belt and the tensioner
  const X=(a,b)=>s>0?[a,b]:[-b,-a], bx=(a,b,...q)=>box(...X(a,b),...q);
  P('xy-bracket-'+k,'תושבת מנוע וגלגלות '+h,`Motor and idler bracket (${s>0?'right':'left'})`,{d:[0,-1,0],k:14,basis:'photo'},[U(bx(96,188,y-11.9,y-8,-214,-164),bx(150,188,y-8.1,y-5.6,-214,-164)).subtract(U(cyl('y',s*MA[0],MA[1],11.4,0,500,32),...(0?[]:[]))),'black']);
  S('xy-motor-screw-'+k,'בורג מנוע XY '+h,`XY motor ${k.toUpperCase()} screw`,'M3*6',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[s*MA[0]+a*15.5,y-8,MA[1]+b*15.5],[0,1,0]]),{parent:'xy-bracket-'+k,basis:'est'});
  S('xy-bracket-screw-'+k,'בורג תושבת המותחן '+h,'XY tensioner bracket screw','BT3*8',[[154,-176],[184,-176],[184,-210],[100,-167]].map(([x,z])=>[[s*x,x>150?y-5.6:y-8,z],[0,1,0]]),{parent:'xy-bracket-'+k,basis:'est'});
  P('xy-tensioner-'+k,'מותחן רצועת XY '+h,'XY belt tensioner',{d:[0,0,-1],k:16,src:['backp']},[U(bx(TN[0]-9,TN[0]+9,y-5,y-3.8,-222,-194),bx(TN[0]-9,TN[0]+9,y+5.2,y+7.4,-222,-194),bx(TN[0]-9,TN[0]+9,y-5,y+7.4,-222,-218.4)),'steel']);
  S('xy-tension-screw-'+k,'בורג מתיחת רצועת XY '+h,'XY belt tension screw','BT3*6',[y-1.6,y+4].map(q=>[[s*TN[0],q,-222],[0,0,-1]]),{parent:'xy-tensioner-'+k,basis:'doc',specBasis:'est',src:['backp']});
  P('xy-tension-spring-'+k,'קפיץ המותחן '+h,'Tensioner spring',{d:[0,0,-1],k:15,basis:'est'},[spring('z',s*(TN[0]+13),y+1,2.4,.4,-218,-202,7),'zinc']);
  const tp='גלגלת פינה '+h;
  P('idler-corner-'+k,tp,`Corner idler (${s>0?'right':'left'})`,{d:[0,1,0],k:24},idler(r-.65,2,9),[T(s*165,y-4.5,MA[1]+14)]);
  P('idler-tension-'+k,'גלגלת המותחן '+h,`Tensioner idler (${s>0?'right':'left'})`,{d:[0,1,0],k:24},idler(8.3,2,9),[T(s*TN[0],y-3.7,TN[1])]);
  P('idler-rear-'+k,'גלגלת אחורית נגדית '+h,'Opposite rear idler',{d:[0,1,0],k:24},idler(r-.65,2,9),[T(-s*151,y-4.5,TN[1]-2)]);
  P('idler-front-'+k,'גלגלת קדמית '+h,`Front idler (${s>0?'right':'left'})`,{d:[0,1,0],k:24},idler(r-.65,2,9),[T(s*165,y-4.5,172)]);
  P('idler-pin-'+k,'ציר גלגלת','Idler pin',{d:[0,1,0],k:26,basis:'photo'},[cyl('y',0,0,1.95,-6.4,6.8,12,.3),'steel'],[[s*165,MA[1]+14],[s*TN[0],TN[1]],[-s*151,TN[1]-2],[s*165,172]].map(([x,z])=>T(x,y,z)));
  P('idler-bracket-front-'+k,'תושבת גלגלת קדמית '+h,'Front idler bracket',{d:[0,0,1],k:18,src:['xaxis']},[bx(152,186,y-8,y+9,160,182.6).subtract(U(bx(150,180,y-5,y+5.6,150,180),cyl('y',s*YR,172,0.1,0,1,4))),'black']);
  S('idler-bracket-front-screw-'+k,'בורג תושבת הגלגלת הקדמית '+h,'Front idler bracket screw','BT3*8',[[156,y+9,164],[182,y+9,166]].map(([x,q,z])=>[[s*x,q,z],[0,1,0]]),{parent:'idler-bracket-front-'+k,basis:'est'});
  P('idler-bracket-rear-'+k,'תושבת גלגלת אחורית','Rear idler bracket',{d:[0,1,0],k:28,src:['xaxis']},[U(bx(-160,-142,y+7,y+9.4,-216,-192),bx(-160,-142,y-8.4,y+7.1,-217,-215.4)),'black']);
  S('idler-bracket-rear-screw-'+k,'בורג תושבת הגלגלת האחורית','Rear idler bracket screw','BT3*8',[[s*-157,y+9.4,-195],[s*-145,y+9.4,-195]].map(q=>[q,[0,1,0]]),{parent:'idler-bracket-rear-'+k,basis:'est'});
}
// ---- Y axis
ctx({asm:'xy',step:5,src:['xaxis','manual']});
P('y-rod','מוט פלדה של ציר Y','Y-axis rod',{d:[0,-1,0],k:8,basis:'photo'},[cyl('z',0,YY,5,-205,184,20,.6),'steel'],[T(-YR,0,0),T(YR,0,0)]);
P('y-rod-holder','תפס מוט Y','Y rod holder',{d:[0,-1,0],k:6,basis:'photo'},[U(rbox(-8,19,YY-9,YY+9,-5,5,2.4,.4,'z'),box(17,19,YY-9,YY+9,-12,12)).subtract(cyl('z',0,YY,5.05,-9,9,20)),'black'],[-1,1].flatMap(s=>[-150,150].map(z=>T(s*YR,0,z).multiply(RY(s>0?0:PI)))));
S('y-rod-holder-screw','בורג תפס מוט Y','Y rod holder screw','M3*6',[-1,1].flatMap(s=>[-150,150].map(z=>[[s*(YR+3),YY+9,z],[0,1,0]])),{parent:'y-rod-holder',basis:'est'});
// ---- Y carriages
ctx({asm:'xy',step:6,src:['xaxis']});
for(const [s,h] of [[1,'ימנית'],[-1,'שמאלית']]) { const k=s>0?'right':'left', X=(a,b)=>s>0?[a,b]:[-b,-a], bx=(a,b,...q)=>box(...X(a,b),...q), rb=(a,b,...q)=>rbox(...X(a,b),...q);
  let c=U(rb(140,187,RL-12,RU+12,GZ-24,GZ+24,5,.8,'x'),rb(128,141,RL-8,RU+8,GZ-8,GZ+8,3,.6,'x'));
  c=c.subtract(U(cyl('z',s*YR,YY,9.4,-60,60,24),bx(120,175,BA-5.4,BA+5.4,GZ-30,GZ+30),bx(120,175,BB-5.4,BB+5.4,GZ-30,GZ+30),bx(142,166,BB+7,BA-7,GZ-22,GZ+22),bx(168,190,YY-6,YY+6,GZ-15,GZ+15)));
  P('y-carriage-'+k,'גררת Y '+h,`Y carriage (${k})`,{d:[0,1,0],k:30},[c,'black']);
  P('y-plate-'+k,'לוחית כיסוי של גררת Y '+h,`Y carriage cover plate (${k})`,{d:[s,0,0],k:34,basis:'photo'},[ext('x',cs([[-16,RL-10],[16,RL-10],[23,RL],[23,RU],[16,RU+10],[-16,RU+10],[-23,RU],[-23,RL]].map(([z,y])=>[z+GZ,y])),...X(187.02,188.9)).subtract(U(...[-8,8].flatMap(z=>[408,446].map(y=>rbox(...X(185,191),y-6,y+6,GZ+z-5,GZ+z+5,2,0,'x'))))),'graphite']);
  S('y-plate-screw-'+k,'בורג לוחית גררת Y '+h,'Y carriage plate screw','BT2*8',[[-14,RU+5],[14,RU+5],[-14,RL-5],[14,RL-5]].map(([z,y])=>[[s*188.9,y,GZ+z],[s,0,0]]),{parent:'y-plate-'+k,basis:'doc',specBasis:'est',src:['xaxis']});
  P('y-carriage-pin-'+k,'ציר גלגלות הגררת '+h,'Carriage idler pin',{d:[0,1,0],k:36,basis:'photo'},[cyl('y',0,0,1.95,RL-9,RU+9,12,.3),'steel'],[T(s*151,0,GZ+7),T(s*151,0,GZ-7)]);
}
P('y-bearing','מסב ליניארי של ציר Y','Y linear bearing',{d:[0,0,1],k:32,basis:'photo'},linBearing(9.4,5.02,22).map(([g,m])=>[g.rotate([90,0,0]),m]),[-1,1].flatMap(s=>[T(s*YR,YY,GZ-12),T(s*YR,YY,GZ+12)]));
P('y-idler','גלגלת בגררת Y','Y carriage idler',{d:[0,1,0],k:35},idler(6.35,2,9),[T(151,BA-4.5,GZ+7),T(-151,BA-4.5,GZ-7),T(-151,BB-4.5,GZ+7),T(151,BB-4.5,GZ-7)]);
// ---- X axis
P('x-rod-upper','מוט X עליון','Upper X rod',{d:[0,1,0],k:44},[tube('x',RU,GZ,4.5,3,-138,138,24),'steel']); P('x-rod-lower','מוט X תחתון','Lower X rod',{d:[0,-1,0],k:44},[tube('x',RL,GZ,4.5,3,-138,138,24),'steel']);
P('x-sleeve','שרוול החלקה עם ציפוי גרפיט','Graphite-lined aluminium sleeve',{d:[1,0,0],k:46,src:['manual']},[[tube('x',0,0,6.6,5.2,-9,9,24),'alu'],[tube('x',0,0,5.19,4.55,-8.8,8.8,24),'magnet']],[RU,RL].flatMap(y=>[T(HX-14,y,GZ),T(HX+14,y,GZ)]));
S('idler-top-screw','בורג תושבת גלגלת','Idler block screw','M3*8',[[[-180,RU+12,GZ+17],[0,1,0]],[[180,RU+12,GZ+17],[0,1,0]]],{parent:'y-carriage-right',basis:'est'});

