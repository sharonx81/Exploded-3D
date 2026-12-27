import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,sph,T,RX,RY,RZ,mat,place,CrossSection,THREE } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { motor,carriage,railSec,bearing,loc,pcb } from '../../engine/std.mjs';
import { inst,mir,bx,basis,beltLine,ribbon } from '../../shared/xl/util.mjs';
import { PI,TW,FLOOR,CEIL,RT,YC,YH,BU,BZ,HR } from './g.mjs';
asm('motion','תנועה: מסילות, מנועים ורצועות');
ctx({asm:'motion',step:4,src:['belts','rails']});
const Rm=basis([0,0,0],[-1,0,0],[0,0,1],[0,1,0]);          // rail frame: along the tower, up = towards the middle
const y0=148,y1=930,n=31,ys=[...Array(n)].map((_,i)=>154+i*25), silver=(i)=>i%6===0;
inst(TW,()=>{
  P('rail','מסילה לינארית','Linear rail',{d:[0,1,0],k:10,local:true,basis:'photo',note:'אורך המסילה וסוגה הם הערכה לפי תמונות'},[[ext('z',railSec(12,8),y0,y1).subtract(U(ys.map(z=>cyl('y',0,z,3.1,4.2,9,12)))),'steel']],[Rm]);
  S('rail-screw-silver','בורג מסילה בהיר','Rail screw, bright','M3*10',ys.filter((_,i)=>silver(i)).map(y=>[[0,y,4.2],[0,0,1]]),{parent:'rail',m:'zinc',basis:'doc',specBasis:'est',qtyBasis:'photo'});
  S('rail-screw','בורג מסילה','Rail screw','M3*10',ys.filter((_,i)=>!silver(i)).map(y=>[[0,y,4.2],[0,0,1]]),{parent:'rail',basis:'photo',specBasis:'est'});
  // carriage, 27 x 45, with the arm plate
  ctx({asm:'motion',step:5,src:['rails']});
  carriage('carriage','קרונית מסילה','Rail carriage',{d:[0,1,0],k:30,local:true,basis:'photo'},Rm,{z:YC-8});
  P('arm-plate','לוח חיבור הזרועות','Arm mount plate',{d:[0,0,1],k:34,parent:'carriage',local:true,basis:'photo'},[[U(H(box(-22,22,YC+6,YC+12,13,19),box(-22,22,YC-14,YC-12,13,19),box(-9,9,YC-33,YC-32,13,19),box(-12,12,YC+13,YC+14,13,19)),...mir(s=>H(bx(s*18,s*22,YC-12,YC+8,13,19),cyl('x',YC-1,20,4.5,s>0?20:-24,s>0?24:-20,14)))).subtract(U(...[1,-1].flatMap(a=>[1,-1].map(b=>cyl('z',a*10,YC-8+b*10,1.7,0,30,10))))),'graphite']]);
  S('arm-plate-screw','בורג לוח הזרועות','Arm plate screw','M3*8',[1,-1].flatMap(a=>[1,-1].map(b=>[[a*10,YC-8+b*10,19],[0,0,1]])),{parent:'arm-plate',basis:'photo',specBasis:'est'});
  P('ball-carriage','כדור פלדה של הקרונית','Carriage magball',{d:[1,0,0],k:40,parent:'arm-plate',basis:'doc',local:true},[[U(sph(BU,YC,BZ,5,18),H(sph(BU-3.5,YC-.4,BZ-1.5,2.2,10),sph(23.6,YC-1,20.8,2.6,10))),'steel']],[T(0,0,0)]);
  P('ball-carriage-b','כדור פלדה של הקרונית, צד שני','Carriage magball, other side',{d:[-1,0,0],k:40,parent:'arm-plate',basis:'doc',local:true},[[U(sph(-BU,YC,BZ,5,18),H(sph(-BU+3.5,YC-.4,BZ-1.5,2.2,10),sph(-23.6,YC-1,20.8,2.6,10))),'steel']]);
  P('cord-hook','וו לחוט התלייה','Cord hook',{d:[0,0,1],k:42,parent:'arm-plate',local:true,basis:'photo'},[[U(rbox(-4,4,YC-31,YC-22,19,21.5,1,.3,'z'),tube('x',YC-27,23,2.6,1.2,-1.2,1.2,12)),'black']]);
  // belt in the two grooves, clamp, idler with its tension screw at the bottom, motor on top
  ctx({asm:'motion',step:6,src:['belts','rails']});
  const by=96,ty=986, line=beltLine([[0,ty,8.6,1],[0,by,8.6,1]],7);
  P('belt','רצועת שיניים','Timing belt',{d:[0,0,0],k:0,local:true,basis:'doc'},[[ext('z',ribbon(line,1.3),-9.5,-3.5),'umber']]);
  P('belt-clamp','תפס הרצועה בקרונית','Belt clamp',{d:[0,0,1],k:28,parent:'carriage',local:true,basis:'est'},[[bx(6.8,13.2,YC-22,YC+6,-10.5,2.9).subtract(bx(7.6,9.9,YC-23,YC+7,-10,-3)),'alu']]);
  S('belt-clamp-screw','בורג תפס הרצועה','Belt clamp screw','M2.5*6',[[[13.2,YC-16,-1],[1,0,0]],[[13.2,YC,-1],[1,0,0]]],{parent:'belt-clamp',basis:'est',specBasis:'est'});
  P('idler-bottom','גלגלת תחתונה','Bottom idler',{d:[0,-1,.4],k:14,local:true,basis:'est'},[[U(tube('z',0,by,7.8,4.1,-10,-3,28),tube('z',0,by,9.4,4.1,-11,-10,28),tube('z',0,by,9.4,4.1,-3,-2,28)),'alu'],[tube('z',0,by,4.08,2.05,-10.6,-2.4,16),'steel']]);
  P('tension-block','גוש מתיחת הרצועה','Belt tension block',{d:[0,-1,.6],k:16,parent:'idler-bottom',local:true,basis:'est'},[[U(bx(-9,9,by-8,by+30,-1.6,5),bx(-5,5,by+22,by+30,-12,5)).subtract(U(cyl('z',0,by,2,-20,20,10),cyl('y',0,1,2,0,300,10))),'alu']]);
  S('idler-axle','ציר הגלגלת התחתונה','Idler axle screw','M4*16',[[[0,by,5],[0,0,1]]],{parent:'tension-block',basis:'est',specBasis:'est'});
  S('tension-screw','בורג מתיחת הרצועה','Belt tension screw','M4*30',[[[0,by+50,1],[0,1,0]]],{parent:'tension-block',m:'zinc',basis:'doc',specBasis:'est'});
  P('tower-foot','כיסוי תחתית המגדל','Tower foot cover',{d:[0,.1,1],k:22,local:true,basis:'photo'},[[U(soft('y',cs([[-42,8.2],[42,8.2],[42,14],[30,30],[-30,30],[-42,14]]),FLOOR+2.6,FLOOR+18,.1,3),...mir(s=>U(bx(s*9.8,s*14,FLOOR+17,FLOOR+48,-1,12),bx(s*19,s*23,FLOOR+17,FLOOR+30,8.2,12),bx(s*33,s*36,FLOOR+17,FLOOR+26,8.2,12))),bx(-14,14,FLOOR+17,FLOOR+24,5.4,12)).subtract(U(cyl('y',0,1,4.4,0,400,14),bx(-9.6,9.6,FLOOR,FLOOR+60,-12,5.3))),'black']]);
  S('tower-foot-cover-screw','בורג כיסוי התחתית','Foot cover screw','M3*10',mir(s=>[[s*30,FLOOR+17.9,18],[0,1,0]]),{parent:'tower-foot',basis:'photo',specBasis:'est',head:'pan'});
  P('motor-bracket','תושבת המנוע','Motor bracket',{d:[0,0,-1],k:44,local:true,basis:'est'},[[U(bx(-31,31,956,1011,0,3),bx(-38,38,956,960,-38,3),...mir(s=>bx(s*31,s*28,959,980,-24,1))).subtract(U(cyl('z',0,ty,11.4,-1,9,28),...[1,-1].flatMap(a=>[1,-1].map(b=>cyl('z',a*15.5,ty+b*15.5,1.7,-1,9,10))),bx(-14.5,14.5,950,961,-13.5,-.01),...[1,-1].flatMap(a=>[-7,-30].map(z=>cyl('y',a*(z===-7?22:20),z,2.7,900,970,10))))),'powder']]);
  S('motor-bracket-screw','בורג תושבת המנוע','Motor bracket screw','M5*14',[1,-1].flatMap(a=>[-7,-30].map(z=>[[a*(z===-7?22:20),960,z],[0,1,0]])),{parent:'motor-bracket',basis:'est',specBasis:'est'});
  motor('motor','מנוע מגדל 48V','Tower motor, 48 V',{d:[0,1,0],k:30,local:true,src:['blog']},basis([0,ty,3],[1,0,0],[0,0,-1],[0,1,0]),{len:48,shaft:15,pulley:[4.4,13.6,8],basisMain:'doc',pd:[0,1,0]});
  S('motor-screw','בורג מנוע','Motor screw','M3*8',[1,-1].flatMap(a=>[1,-1].map(b=>[[a*15.5,ty+b*15.5,0],[0,0,-1]])),{parent:'motor-bracket',basis:'est',specBasis:'est'});
  P('endstop','חיישן בית עליון','Top home sensor',{d:[0,.6,1],k:46,local:true,basis:'est'},[...pcb(18,12,{blacks:[[0,0,8,6,7]],chips:[[-6,3,3,2]]})],[mat(T(22,952,14),RZ(0))]);
});
asm('arms','שש זרועות הקרבון');
ctx({asm:'arms',step:9,src:['rails','shop']});
const HZ=RT-HR, L=Math.hypot(YC-YH,HZ-BZ), dir=[0,(YC-YH)/L,(BZ-HZ)/L];

const mag=(y)=>[[tube('y',0,0,4.55,1.6,y-2.4,y+2.4,16),'magnet']];
const tubeG=[[tube('y',0,0,5,3.9,-L+36,-36,20),'smokeblack'],[U(...[...Array(12)].map((_,i)=>tube('y',0,0,5.06,4.9,-L+44+i*21.5,-L+45+i*21.5,20))),'graphite']];
const endG=(s)=>[[ (s>0?U(cyl('y',0,0,5.9,-44,-5.6,20,.6),cyl('y',0,0,3.86,-56,-43,14)):U(cyl('y',0,0,5.9,-L+5.6,-L+44,20,.6),cyl('y',0,0,3.86,-L+43,-L+56,14))).subtract(U(sph(0,s>0?0:-L,0,5.15,16),s>0?cyl('y',0,0,4.6,-11,-2,14):cyl('y',0,0,4.6,-L+2,-L+11,14))),'black']];
for(const [q,n,h] of [[1,'a','ימני'],[-1,'b','שמאלי']]){ const AT=TW.map(M=>mat(M,place([q*BU,YC,BZ],dir))), side=q>0?[0,0,0]:[-1,0,0], p={parent:'arm-tube-'+n};
P('arm-tube-'+n,`מוט קרבון ${h} בזוג`,`Carbon rod ${n}`,{d:side,k:q>0?0:5,local:true,basis:'doc'},tubeG,AT);
P('arm-end-top-'+n,`קצה עליון, מוט ${h}`,`Upper rod end ${n}`,{d:[0,1,0],local:true,k:10,...p,basis:'photo'},endG(1),AT);
P('arm-end-bottom-'+n,`קצה תחתון, מוט ${h}`,`Lower rod end ${n}`,{d:[0,-1,0],local:true,k:10,...p,basis:'photo'},endG(-1),AT);
P('arm-magnet-top-'+n,`מגנט טבעת עליון, מוט ${h}`,`Upper ring magnet ${n}`,{d:[0,1,0],local:true,k:14,...p,basis:'doc'},mag(-7.8),AT);
P('arm-magnet-bottom-'+n,`מגנט טבעת תחתון, מוט ${h}`,`Lower ring magnet ${n}`,{d:[0,-1,0],local:true,k:14,...p,basis:'doc'},mag(-L+7.8),AT);
P('arm-tag-'+n,`מדבקת מספר, מוט ${h}`,`Rod number tag ${n}`,{d:[0,0,1],local:true,k:20,...p,basis:'photo'},[[tube('y',0,0,6.1,5.92,-38,-28,20).intersect(box(-3.4,3.4,-60,0,0,9)),'label']],AT); }
