import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,tube,U,gear,belt,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { motor,linBearing,bearing,pulley,pcb } from '../../engine/std.mjs';
import { W,D,H,t,XC,XL,XR,YR,YS,ZS,YX,RD,ZC,PI,nut,toY,ballCage } from './c.mjs';
const iW=W-t, iD=D-t, RP=6, YB2=5.1;
// ---------------- Y: two smooth rods, two cross shafts on bearings, two belts, one motor
asm('y','ציר Y');
ctx({asm:'y',step:5,src:['pev','imho']});
P('y-rod','מוט החלקה Y','Y smooth rod',{d:[0,-1,0],k:4,note:'קצות המוטות נראים דרך הלוח הקדמי והאחורי'},[cyl('z',0,YR,4,-D+.05,D-.05,20,.4),'steel'],[T(XL,0,0),T(XR,0,0)]);
P('y-shaft','ציר רוחבי מסתובב','Cross shaft',{d:[0,0,0],k:0},[cyl('x',YS,0,4,-W+.6,W-.6,20,.4),'steel'],[T(0,0,ZS),T(0,0,-ZS)]);
P('y-shaft-bearing','מסב הציר','Shaft bearing',{d:[1,0,0],k:9,spec:'688'},bearing(8,4.02,5),[ZS,-ZS].map(z=>mat(T(W-t+.4,YS,z),RZ(-PI/2))));
P('y-shaft-bearing-l','מסב הציר, צד שמאל','Shaft bearing, left',{d:[-1,0,0],k:9,spec:'688'},bearing(8,4.02,5),[ZS,-ZS].map(z=>mat(T(-W+t-.4,YS,z),RZ(PI/2))));
// timing pulley with a hub, axis X
const pul=(r,hub)=>U(gear('y',0,0,r,20,-3.4,3.4,4.02,.6),tube('y',0,0,r+1.5,4.02,-4.4,-3.39,24),tube('y',0,0,r+1.5,4.02,3.39,4.4,24),tube('y',0,0,r+1.2,4.02,4.39,4.4+hub,24));
const PM=[[XR,ZS,1],[XR,-ZS,1],[XL,ZS,-1],[XL,-ZS,-1]];
P('y-pulley','גלגל שיניים של רצועת Y','Y belt pulley',{d:[1,0,0],k:5},[pul(RP,6.5),'alu'],PM.filter(p=>p[2]>0).map(([x,z,s])=>mat(T(x,YS,z),RZ(PI/2))));
P('y-pulley-l','גלגל שיניים של רצועת Y, שמאל','Y belt pulley, left',{d:[-1,0,0],k:5},[pul(RP,6.5),'alu'],PM.filter(p=>p[2]<0).map(([x,z,s])=>mat(T(x,YS,z),RZ(-PI/2))));
S('y-pulley-screw','בורג עיגון','Pulley set screw','M4*4',PM.flatMap(([x,z,s])=>[[[x-s*7.6,YS+7.2,z],[0,1,0]],[[x-s*7.6,YS,z+7.2],[0,0,1]]]),{parent:'y-pulley',head:'grub',src:['plex','imho'],basis:'doc',specBasis:'est',qtyBasis:'est'});
P('y-belt','רצועת Y','Y belt',{d:[0,1,0],k:12,src:['plex','imho'],note:'רוחב 6 מ"מ, הערכה'},[belt('x',[ZS,YS],[-ZS,YS],RP,1.4,-3,3).add(U([...Array(74)].map((_,i)=>box(-3,3,YS-RP,YS-RP+.7,-135+i*3.7,-133.6+i*3.7)),[...Array(74)].map((_,i)=>box(-3,3,YS+RP-.7,YS+RP,-135+i*3.7,-133.6+i*3.7)))),'rubber'],[T(XL,0,0),T(XR,0,0)]);
P('y-collar','טבעת עצירה','Shaft collar',{d:[0,1,0],k:7,basis:'photo'},[cham('x',circ(0,0,7,28),-3,3,.4).subtract(cyl('x',0,0,4.02,-9,9,20)),'zinc'],[[104,-ZS],[-110,-ZS],[104,ZS],[-110,ZS]].map(([x,z])=>T(x,YS,z)));
S('y-collar-screw','בורג טבעת','Collar set screw','M3*4',[[104,-ZS],[-110,-ZS],[104,ZS],[-110,ZS]].map(([x,z])=>[[x,YS,z+(z>0?-7:7)],[0,0,z>0?-1:1]]),{parent:'y-collar',head:'grub',basis:'photo',specBasis:'est'});
// drive: motor low on the rear wall, short vertical belt to the rear shaft
const MY=256, MZ=-138, BXm=87;
motor('y-motor','מנוע Y','Y motor',{d:[0,-1,0],k:20,src:['man','imho']},mat(T(97,MY,MZ),RZ(PI/2),RY(-PI/2)),{len:38,shaft:17,pulley:[5.2,15,YB2],pd:[-1,0,0]});
P('y-drive-belt','רצועת ההנעה הקצרה','Drive belt',{d:[-1,0,0],k:14},[belt('x',[MZ,MY],[-ZS,YS],YB2,1.4,BXm-3,BXm+3),'rubber']);
P('y-drive-pulley','גלגל מונע','Driven pulley',{d:[-1,0,0],k:6},[pul(YB2,5.5),'alu'],[mat(T(BXm,YS,-ZS),RZ(PI/2))]);
S('y-drive-screw','בורג עיגון','Driven pulley set screw','M4*4',[[[BXm-7.2,YS+6.3,-ZS],[0,1,0]],[[BXm-7.2,YS,-ZS+6.3],[0,0,1]]],{parent:'y-drive-pulley',head:'grub',basis:'photo',specBasis:'est'});
P('y-motor-bracket','תושבת מנוע Y','Y motor bracket',{d:[0,-1,0],k:16,basis:'photo'},[U(box(93.9,96.9,MY-21,MY+21,-iD+.05,MZ+21),box(70,96.9,MY-21,MY+21,-iD+.05,-iD+3)).subtract(U(cyl('x',MY,MZ,11.3,80,99,28),rbox(60,90,MY-30,MY-12,-170,-150,.1,0),cyl('z',80,246,1.6,-170,-150,10),cyl('z',80,267,1.6,-170,-150,10))),'blackox']);
S('y-motor-screw','בורג מנוע Y','Y motor screw','M3*5',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[93.9,MY+a*15.5,MZ+b*15.5],[-1,0,0]]),{parent:'y-motor-bracket',m:'zinc',basis:'photo',specBasis:'est'});
S('y-bracket-screw','בורג מתיחת התושבת','Bracket tension screw','M4*14',[[[80,246,-D],[0,0,-1]],[[80,267,-D],[0,0,-1]]],{parent:'y-motor-bracket',m:'zinc',basis:'photo',specBasis:'est',note:'עובר בחריץ אנכי בגב, וכך מותחים את הרצועה'});
P('y-bracket-nut','אום התושבת','Bracket nut',{d:[0,0,1],k:18,parent:'y-motor-bracket',basis:'est'},[nut(3.9,3.1,2.02),'zinc'],[246,267].map(y=>mat(T(80,y,-iD+4.62),RX(PI/2))));
P('y-switch','מפסק גבול Y','Y limit switch',{d:[0,-1,0],k:8,basis:'est',src:['man']},[[rbox(XL-3.2,XL+3.2,312,322,-157,-137,.6,.2),'black'],[box(XL-2,XL+2,322.02,322.5,-155,-133),'steel'],[U(box(XL-1.5,XL+1.5,308,311.98,-155,-154.4),box(XL-1.5,XL+1.5,308,311.98,-140,-139.4)),'gold']]);

// ---------------- X: two moving blocks, two rods side by side, motor in the right block
asm('x','ציר X');
ctx({asm:'x',step:6,src:['imho','pev']});
const zf=ZC+RD, zr=ZC-RD, L9=9, blk=(xc,s)=>{ // legs, web, bores
  const x0=xc-12+(s>0?0:1), x1=xc+(s>0?10:11);
  let g=U(rbox(x0,x1,277,341.4,zf-L9,zf+L9,1,.6,'x'),rbox(x0,x1,277,341.4,zr-L9,zr+L9,1,.6,'x'),box(x0+.5,x1-.5,s>0?314:308,340,zr,zf));
  g=g.subtract(U(cyl('z',xc,YR,7.53,-400,400,28),cyl('x',YX,zf,4.02,s>0?0:-135,s>0?129:0,20),cyl('x',YX,zr,4.02,s>0?0:-135,s>0?129:0,20),box(x0-1,x1+1,322,342,zr+16,zf-16)));
  return g; };
P('x-block-right','בלוק ימני נע','Right moving block',{d:[1,0,0],k:6,src:['imho','man']},[blk(XR,1),'black']);
P('x-block-left','בלוק שמאלי נע','Left moving block',{d:[-1,0,0],k:6},[blk(XL,-1),'black']);
P('y-bearing','מסב לינארי Y','Y linear bearing',{d:[0,0,1],k:12,spec:'LM8UU'},linBearing(7.5,4,24).map(([g,m])=>[g,m]),[XR,XL].map(x=>mat(T(x,YR,zf-3),RX(PI/2))));
P('y-bearing-rear','מסב לינארי Y אחורי','Rear Y linear bearing',{d:[0,0,-1],k:12,spec:'LM8UU'},linBearing(7.5,4,24),[XR,XL].map(x=>mat(T(x,YR,zr+3),RX(PI/2))));
P('y-bearing-balls','כדוריות המסב','Bearing balls',{d:[0,1,0],local:true,k:13,parent:'y-bearing',basis:'est'},[ballCage(10),'zinc'],[XR,XL].map(x=>mat(T(x,YR,zf-3),RX(PI/2))));
P('y-bearing-balls-rear','כדוריות המסב האחורי','Rear bearing balls',{d:[0,1,0],local:true,k:13,parent:'y-bearing-rear',basis:'est'},[ballCage(10),'zinc'],[XR,XL].map(x=>mat(T(x,YR,zr+3),RX(PI/2),RZ(PI))));
S('y-bearing-screw','בורג נעילת מסב','Bearing lock screw','M3*5',[[XR+10,1],[XL-11,-1]].flatMap(([x,s])=>[zf,zr].map(z=>[[x,YR,z],[s,0,0]])),{parent:'y-bearing',head:'grub',basis:'est'});
S('x-rod-screw','בורג נעילת מוט X','X rod lock screw','M4*8',[XR,XL].flatMap(x=>[[[x,YX,zf+L9],[0,0,1]],[[x,YX,zr-L9],[0,0,-1]]]),{parent:'x-rod',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
P('y-belt-clamp','מהדק רצועת Y','Y belt clamp',{d:[0,1,0],k:16},[ext('y',stad([-7,0],[7,0],4.6,20),0,3).subtract(U([...Array(4)].map((_,i)=>box(-3.1,3.1,-.1,.5,-3.2+i*2-.5,-3.2+i*2+.5)))),'black'],[XR,XL].flatMap(x=>[zf,zr].map(z=>T(x,343.05,z))));
S('y-belt-clamp-screw','בורג מהדק הרצועה','Belt clamp screw','M3*8',[XR,XL].flatMap(x=>[zf,zr].flatMap(z=>[-6.6,6.6].map(dx=>[[x+dx,346.05,z],[0,1,0]]))),{parent:'y-belt-clamp',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
ctx({asm:'x',step:7,src:['imho','pev']});
P('x-rod','מוט החלקה X','X smooth rod',{d:[0,0,0],k:0},[cyl('x',YX,0,4,-134.8,128.8,20,.4),'steel'],[T(0,0,zf),T(0,0,zr)]);
const MX=118, mz=ZC-12.2;
P('x-motor-plate','לוחית מנוע X','X motor plate',{d:[1,0,0],k:14,basis:'photo'},[box(97,133,267,314,mz-3.6,mz-.02).subtract(U(cyl('z',MX,YX,11.2,mz-9,mz+9,28))).subtract(box(111,134,305,320,mz-9,mz+9)),'black']);
motor('x-motor','מנוע X','X motor',{d:[0,0,1],k:20,src:['man','imho']},mat(T(MX,YX,mz),RX(-PI/2),RY(PI)),{len:36,shaft:14,pulley:[4.2,13.4,YB2],pd:[0,0,-1]});
S('x-motor-screw','בורג מנוע X','X motor screw','M3*5',[[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[MX+a*15.5,YX+b*15.5,mz-3.6],[0,0,-1]]),{parent:'x-motor-plate',m:'zinc',basis:'photo',specBasis:'est'});
const bz=ZC-20.8, IX=XL-1;
P('x-belt','רצועת X','X belt',{d:[0,-1,0],k:4},[belt('z',[MX,YX],[IX,YX],YB2,1.4,bz-3,bz+3).add(U([...Array(60)].flatMap((_,i)=>[box(-122+i*3.7,-120.6+i*3.7,YX-YB2,YX-YB2+.7,bz-3,bz+3),box(-122+i*3.7,-120.6+i*3.7,YX+YB2-.7,YX+YB2,bz-3,bz+3)]))),'rubber']);
P('x-idler','גלגלת מתיחה X','X idler',{d:[-1,0,0],k:12,basis:'est'},[[U(tube('z',IX,YX,YB2,3.6,bz-3.4,bz+3.4,28),tube('z',IX,YX,YB2+1.6,3.6,bz-4.4,bz-3.39,28),tube('z',IX,YX,YB2+1.6,3.6,bz+3.39,bz+4.4,28)),'alu'],[tube('z',IX,YX,3.58,1.55,bz-4,bz+4,18),'steel']]);
P('x-idler-fork','מזלג הגלגלת','Idler fork',{d:[-1,0,0],k:10,basis:'est'},[U(box(IX-9,IX+8,278,307.9,bz+4.8,bz+8),box(IX-9,IX+8,298,307.9,bz-5,bz+8)),'black']);
S('x-idler-screw','ציר הגלגלת','Idler axle screw','M3*20',[[[IX,YX,bz+8],[0,0,1]]],{parent:'x-idler-fork',m:'zinc',basis:'photo',specBasis:'est'});
S('x-fork-screw','בורג המזלג','Idler fork screw','M3*12',[[[IX-4,308,bz+0],[0,1,0]]].map(([p,o])=>[[p[0],p[1]+4,p[2]],o]),{parent:'x-idler-fork',m:'zinc',basis:'est',access:20});
