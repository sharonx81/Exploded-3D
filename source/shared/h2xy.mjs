// H2 body: CoreXY motion and the heatbed.
import { cs,rect,circ,ext,cham,soft,box,rbox,cyl,tube,U,H,gear,path,spring,grid,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { motor,idler,linBearing,rail,carriage,loc,cable } from '../engine/std.mjs';
import { R,BZ,SX,PX,ZA,ZBB,ZBL,YA,YB,FL,FR,RR,beltLine,ribbon,MX,at } from './h2util.mjs';
import { BY } from './h2frame.mjs';
const PI=Math.PI;
export const RAILM=(y,z)=>new THREE.Matrix4().makeBasis(new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(1,0,0)).setPosition(0,y,z);
export default function xy(o={}){
asm('xy','מערכת XY');
ctx({asm:'xy',step:4,src:['xaxis','idler']});
P('y-rod','מוט הולכה Y','Y-axis linear rod',{d:[0,0,1],k:30,basis:'doc',src:['intro','xaxis']},[cyl('z',0,0,5,-222,222,24,.6),'zinc'],at([[-SX,R,0],[SX,R,0]]));
// sliders
const sl=(s)=>{ const y0=R-34,y1=R+34; let b=U(rbox(197,227,y0,y1,-31,13,3,.8),rbox(199,226,R-10,R+10,-41,27,4,.8,'z')).subtract(U(cyl('z',SX,R,7.55,-60,60,24),box(190,216,YA-6.2,YA+6.2,-13,8),box(190,216,YB-6.2,YB+6.2,-30,-9),box(196,216,YA-6.2,YA+6.2,-30,14),box(196,216,YB-6.2,YB+6.2,-32,14),box(190,199.6,R-8,R+8,-20,9))); return s>0?b:b.mirror([1,0,0]); };
P('y-slider-right','עגלת Y ימנית','Y-axis carriage (right)',{d:[0,0,0],k:0,basis:'doc',src:['xaxis']},[sl(1),'black']); P('y-slider-left','עגלת Y שמאלית','Y-axis carriage (left)',{d:[-1,0,0],k:1,basis:'doc',src:['xaxis']},[sl(-1),'black']);
P('y-bearing','מסב לינארי Y','Y-axis linear bearing',{d:[0,0,1],k:24,basis:'photo'},linBearing(7.5,5.02,24),[SX,-SX].flatMap(x=>[-28,14].map(z=>mat(T(x,R,z),RX(PI/2)))));
P('y-bearing-clip','טבעת קיבוע למסב','Bearing retaining ring',{d:[0,0,1],k:26,basis:'est'},[tube('z',0,0,8.6,5.6,0,1.1,24).subtract(box(-2,2,4,10,-1,3)),'zinc'],[SX,-SX].flatMap(x=>[-42.2,27.1].map(z=>T(x,R,z))));
P('slider-pulley','גלגלת רצועה בעגלה','Carriage idler pulley',{d:[0,1,0],k:14,basis:'photo'},idler(8,2.52,11),[[PX,YA-5.5,ZA],[PX,YB-5.5,ZBB],[-PX,YB-5.5,ZA],[-PX,YA-5.5,ZBB]].map(p=>T(...p)));
P('slider-pulley-shaft','ציר גלגלת','Carriage idler shaft',{d:[0,1,0],k:16,basis:'photo'},[cyl('y',0,0,2.5,-11,11,14,.4).subtract(ext('y',CrossSection.circle(1.2,6),8.5,12)),'steel'],[[PX,YA,ZA],[PX,YB,ZBB],[-PX,YB,ZA],[-PX,YA,ZBB]].map(p=>T(...p)));
// X beam and rail
P('x-beam','קורת X מאלומיניום','X-axis beam',{d:[0,-1,.0],k:6,basis:'photo'},[ext('x',rect(-20,-.02,R-7.5,R+7.5,1).subtract(CrossSection.union([rect(-18,-2,R-5.5,R-1),rect(-18,-2,R+1,R+5.5)])),-199,199).subtract(U(...[...Array(15)].map((_,i)=>cyl('z',-175+i*25,R,1.4,-30,5,10)))),'alu']);
rail('x-rail','מסילת X','X-axis linear guide',{asm:'xy',step:4,src:['xaxis'],d:[0,0,1],k:8,basis:'doc'},RAILM(R,0),{a0:-199,a1:199,w:12,h:8,pitch:25,spec:'M3*8',screwBasis:'photo'});
S('x-rail-side-screw','בורג צד של מסילת X','Linear guide side screw','M3*8',[1,-1].flatMap(s=>[-4,-16].map(z=>[[s*227,R+3.5,z],[s,0,0]])),{parent:null,d:null,k:20,qtyBasis:'doc',specBasis:'est',access:4});
S('x-rail-top-screw','בורג עליון של עגלת Y','Carriage top screw','M3*10',[1,-1].map(s=>[[s*221,R+34,3],[0,1,0]]),{parent:null,k:20,qtyBasis:'doc',specBasis:'est'});
S('x-rail-bottom-screw','בורג תחתון של עגלת Y','Carriage bottom screw','M3*10',[1,-1].map(s=>[[s*221,R-34,3],[0,-1,0]]),{parent:null,k:20,qtyBasis:'doc',specBasis:'est'});
// corner pulleys (belt A rides high, B low; B is the mirror of A)
ctx({asm:'xy',step:4,src:['idler','xytens']});
const FI=[219,213], RI=[219,-186], TI=[-203,-222], TB=[136,-227], MA=[176,-200];
P('idler','גלגלת רצועה','Regular idler pulley',{d:[0,1,0],k:18},idler(8,2.52,11),[[FI,YA],[RI,YA],[[-TI[0],0],0],[MX([FI])[0],YB],[MX([RI])[0],YB]].filter(a=>a[1]).map(([[x,z],y])=>T(x,y-5.5,z)).concat([T(TI[0],YA-5.5,TI[1]),T(-TI[0],YB-5.5,TI[1])]));
P('idler-shaft','ציר גלגלת ארוך','Idler shaft (long)',{d:[0,1,0],k:22},[cyl('y',0,0,2.5,-20,20,14,.4).subtract(ext('y',CrossSection.circle(1.2,6),17,21)),'steel'],[[219,YA,213],[-219,YB,213],[219,YA,-186],[-219,YB,-186],[TI[0],YA,TI[1]],[-TI[0],YB,TI[1]]].map(p=>T(...p)));
P('idler-washer','דסקית גרפיט','Graphite gasket',{d:[0,1,0],k:20,parent:'idler',note:'שתיים לכל גלגלת'},[tube('y',0,0,6,4,-.25,.25,20),'black'],[[219,YA,213],[-219,YB,213],[219,YA,-186],[-219,YB,-186],[TI[0],YA,TI[1]],[-TI[0],YB,TI[1]]].flatMap(([x,y,z])=>[T(x,y-5.9,z),T(x,y+5.9,z)]));
const tens=(x,y,z,s)=>U(rbox(x-24*s*(s>0?1:-1)-0,x+24,y-8.5,y+8.5,z-7,z+9,2,.5)).subtract(U(box(x-9.5,x+9.5,y-6.4,y+6.4,z-10,z+20)));
for(const [k,he,s,y] of [['a','ימני',1,YA],['b','שמאלי',-1,YB]]){ const x=s*TB[0],z=TB[1];
  P('xy-tens-'+k,'מותחן רצועה '+he,'XY belt tensioner',{d:[0,0,-1],k:12},[rbox(x-15,x+15,y-9.5,y+9.5,z-8,z+8,2,.5).subtract(box(x-10,x+10,y-6.4,y+6.4,z-20,z+20)),'dark']);
  P('xy-tens-bracket-'+k,'תושבת מותחן '+he,'Tensioner bracket',{d:[0,0,-1],k:14},[rbox(x-26,x+26,y-8,y+8,-248.6,-246.1,2,.4,'z').add(cyl('z',x,y,3,-246.2,-235.2,16)).subtract(cyl('z',x,y,1,-250,-230,10)),'zinc']);
  P('xy-tens-plate-'+k,'לוחית לחץ '+he,'Tensioner pressure plate',{d:[0,0,-1],k:18},[box(x-17,x+17,y-5,y+5,-250,-248.7),'zinc']);
  P('xy-tens-spring-'+k,'קפיץ מתיחה '+he,'Tensioner spring',{d:[0,0,-1],k:13},[spring('z',x,y,4.4,.6,-246,-235.1,3),'zinc']);
  S('xy-tens-bracket-screw-'+k,'בורג תושבת המותחן','Tensioner bracket screw','M3*6',[[[x-22,y,-248.6],[0,0,-1]],[[x+22,y,-248.6],[0,0,-1]]],{parent:'xy-tens-bracket-'+k});
  S('xy-tens-plate-screw-'+k,'בורג לוחית הלחץ','Pressure plate screw','M3*6',[[[x-12,y,-250],[0,0,-1]],[[x+12,y,-250],[0,0,-1]]],{parent:'xy-tens-plate-'+k}); }
P('xy-tens-idler','גלגלת מותחן','Tensioner idler pulley',{d:[0,0,-1],k:13},idler(8,2.52,11),[T(TB[0],YA-5.5,TB[1]),T(-TB[0],YB-5.5,TB[1])]);
P('xy-tens-shaft','ציר גלגלת קצר','Tensioner idler shaft (short)',{d:[0,1,0],k:15},[cyl('y',0,0,2.5,-9.4,9.4,14,.4).subtract(ext('y',CrossSection.circle(1.2,6),7,10)),'steel'],[T(TB[0],YA,TB[1]),T(-TB[0],YB,TB[1])]);
// belts
const cx=o.clampX??31;
const LA=beltLine([[cx,ZBL,0,1],[PX,ZA,8.5,1],[FI[0],FI[1],8.5,-1],[RI[0],RI[1],8.5,-1],[MA[0],MA[1],6.9,1],[TB[0],TB[1],8.5,-1],[TI[0],TI[1],8.5,-1],[-PX,ZBB,8.5,1],[-cx,ZBL,0,1]]);
const teeth=(y)=>U(...[1,-1].map(s=>ext('y',CrossSection.union([...Array(41)].map((_,i)=>rect(s*(cx+3+i*4)-1,s*(cx+3+i*4)+1,ZBL+.55,ZBL+1.35))),y-4.4,y+4.4)));
P('belt-a','רצועה A','XY belt A',{d:[0,1,0],k:26,src:['xybelt'],spec:'1824*9'},[ribbon(LA,1.2,YA-4.5,YA+4.5).add(teeth(YA)),'rubber']);
P('belt-b','רצועה B','XY belt B',{d:[0,-1,0],k:26,src:['xybelt'],spec:'1824*9'},[ribbon(MX(LA),1.2,YB-4.5,YB+4.5).add(teeth(YB)),'rubber']);
// motors: A right, shaft up; B left, shaft down
ctx({asm:'xy',step:4,src:['xymot','mc']});
motor('motor-a','מנוע A','A motor (right)',{asm:'xy',step:4,src:['xymot','mc'],d:[1,-.2,0],k:32},T(MA[0],YA-8.4,MA[1]),{len:44,shaft:18,pulley:[2.6,14.2,6.3]});
motor('motor-b','מנוע B','B motor (left)',{asm:'xy',step:4,src:['xymot','mc'],d:[-1,.2,0],k:32},mat(T(-MA[0],YB+8.4,MA[1]),RX(PI)),{len:44,shaft:18,pulley:[2.6,14.2,6.3]});
for(const [k,he,s,y] of [['a','A',1,YA],['b','B',-1,YB]]){ const x=s*MA[0],z=MA[1],u=s; const br=U(box(x-24,x+24,y+u*(-8.3)-(u<0?0:0),y+u*(-8.3)+.01,z,z)).isEmpty();
  const a=Math.min(y-u*8.2,y-u*5.6),b=Math.max(y-u*8.2,y-u*5.6), c=Math.min(y+u*7.4,y+u*10.4), e=Math.max(y+u*7.4,y+u*10.4);
  P('motor-plate-'+k,'תושבת מנוע '+he,'Motor mount plate',{d:[0,s,0],k:35,basis:'photo'},[rbox(x-22,x+22,a,b,z-22,z+22,4,.4).subtract(cyl('y',x,z,11.2,a-1,b+1,30)),'black']);
  P('motor-bearing-bracket-'+k,'תושבת מסב '+he,'Motor bearing bracket',{d:[0,s,0],k:38},[U(rbox(x-14,x+14,c,e,z-20,z+12,4,.5),box(x-13,x+13,Math.min(b,a,c,e)+2.6,Math.max(a,b,c,e)-2.6,z-23,z-17)).subtract(cyl('y',x,z,2.6,c-1,e+1,14)),'dark']);
  S('motor-screw-'+k,'בורג מנוע '+he,'XY motor screw','M3*6',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([p,q])=>[[x+p*15.5,y-u*5.6,z+q*15.5],[0,u,0]]),{parent:'motor-plate-'+k,note:'במדריך מופיע כ-MK3x6'});
  S('motor-bearing-screw-'+k,'בורג תושבת המסב','Bearing bracket screw','M3*6',[[-10,-14],[10,-14]].map(([p,q])=>[[x+p,y+u*10.4,z+q],[0,u,0]]),{parent:'motor-bearing-bracket-'+k});
  P('motor-cable-'+k,'כבל מנוע '+he,'Motor cable',{d:[0,-1,0],k:45,basis:'photo'},cable([[x,y-u*(k==='a'?48:-0)-(k==='a'?0:-44),z-24],[x-s*20,456,-233],[x-s*70,450,-234],[s>0?20:-40,446,-236],[s>0?-12:-20,420,-238],[s>0?-12:-20,300,-238],[-50,s>0?266:276,-238]],1.6)); }
P('ferrite','טבעת מגנטית','Magnetic ring',{d:[0,-1,0],k:46,src:['xymot']},[tube('z',0,0,7,3,-8,8,20),'chip'],[T(120,449,-232),T(-120,449,-232)]);
}
// =============== heatbed ===============
export function bed(o={}){ const Y=BY, w=o.w??356, d=326;
asm('bed','משטח חימום');
ctx({asm:'bed',step:11,src:['bed','intro']});
// carrier casting
const z0=BZ-d/2-6, z1=BZ+d/2+4, fr=rect(-w/2-7,w/2+7,z0,z1,8);
let c=ext('y',fr,Y-30,Y-22).subtract(U(...[-1,0,1].flatMap(i=>[-1,0,1].map(j=>ext('y',rect(i*112-48,i*112+48,BZ+j*98-42,BZ+j*98+42,12),Y-40,Y-10)))));
c=c.add(ext('y',fr.subtract(rect(-w/2-4,w/2+4,z0+3,z1-3,6)),Y-34,Y-21)).add(U(...[-56,56].map(x=>box(x-2,x+2,Y-38,Y-28,z0+3,z1-3)),...[-49,49].map(z=>box(-w/2-4,w/2+4,Y-38,Y-28,BZ+z-2,BZ+z+2))));
const arm=(sx)=>U(ext('y',CrossSection.hull([circ(sx*185,205,15),circ(sx*208,173,13),circ(sx*160,150,16),circ(sx*150,170,10)]),Y-36,Y-24),cyl('y',sx*208,173,12,Y-50,Y-16,28),cyl('y',sx*185,205,14,Y-36,Y-20,28));
c=c.add(U(arm(1),arm(-1),ext('y',CrossSection.hull([circ(0,-215,15),circ(0,-178,13),circ(-30,-146,8),circ(30,-146,8)]),Y-36,Y-24),cyl('y',0,-178,12,Y-50,Y-16,28)));
c=c.subtract(U(...[[-185,205],[185,205],[0,-215]].map(([x,z])=>cyl('y',x,z,7.4,Y-60,Y,24)),...[[-208,173],[208,173],[0,-178]].map(([x,z])=>cyl('y',x,z,9.52,Y-60,Y,26))));
P('bed-carrier','נושא משטח החימום','Heatbed carrier (Z-axis slider)',{d:[0,0,0],k:0,basis:'photo'},[c,'white']);
P('z-nut','אום בורג Z','Lead screw nut',{d:[0,-1,0],k:4,src:['zax']},[[tube('y',0,0,7.3,5.05,Y-44,Y-20,24).add(tube('y',0,0,13.4,5.05,Y-40,Y-36.05,28)),'cream']],at([FL,FR,RR].map(([x,z])=>[x,0,z])));
S('z-nut-screw','בורג אום Z','Lead screw nut screw','M3*6',[FL,FR,RR].flatMap(([x,z])=>[0,1,2].map(i=>{const a=i*2*PI/3+.4;return [[x+10.3*Math.cos(a),Y-40,z+10.3*Math.sin(a)],[0,-1,0]];})),{parent:'z-nut',src:['zax']});
P('z-lin-bearing','מסב לינארי Z','Z linear bearing',{d:[0,-1,0],k:4,basis:'photo'},linBearing(9.5,5.03,30),[[-208,173],[208,173],[0,-178]].map(([x,z])=>T(x,Y-33,z)));
P('bed-foam','בידוד תחתון','Insulation pad',{d:[0,1,0],k:6,basis:'est'},[ext('y',rect(-w/2+4,w/2-4,BZ-d/2+4,BZ+d/2-4,6),Y-21.8,Y-13),'foam']);
P('bed-heater','גוף חימום','Bed heater film',{d:[0,1,0],k:9,basis:'est'},[[ext('y',rect(-w/2+8,w/2-8,BZ-d/2+8,BZ+d/2-8,6),Y-12.8,Y-11.8),'orange'],[ext('y',CrossSection.union([...Array(11)].flatMap((_,i)=>[rect(-w/2+20,w/2-20,BZ-140+i*28,BZ-137+i*28)])),Y-11.79,Y-11.3),'copper']]);
P('bed-plate','לוח אלומיניום של המשטח','Heatbed aluminium plate',{d:[0,1,0],k:12},[ext('y',rect(-w/2,w/2,BZ-d/2,BZ+d/2,5),Y-11.2,Y-5),'alu']);
S('bed-screw','בורג משטח החימום','Heatbed screw','M3*6',[[-w/2+14,-d/2+14],[w/2-14,-d/2+14],[-w/2+14,d/2-14],[w/2-14,d/2-14],[-w/2+14,0],[w/2-14,0]].map(([x,z])=>[[x,Y-5,BZ+z],[0,1,0]]),{parent:'bed-plate',head:'flat',m:'zinc',note:'ברשימת החלקים M3x8, במדריך M3x6'});
const mk=(x,z)=>U(box(x-7,x,Y-1.02,Y-.6,z-7,z),box(x,x+7,Y-1.02,Y-.6,z,z+7));
P('bed-magnet','יריעה מגנטית','Soft magnetic sticker',{d:[0,1,0],k:16},[[ext('y',rect(-w/2,w/2,BZ-d/2,BZ+d/2,5).subtract(CrossSection.union([[-1,-1],[1,-1],[-1,1],[1,1],[-1,0],[1,0]].map(([a,b])=>circ(a*(w/2-14),BZ+b*(d/2-14),4,18)))),Y-4.9,Y-1.05),'magnet'],[U(...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>mk(a*110,BZ+b*92)),box(-86,-38,Y-1.02,Y-.7,BZ-94,BZ-92.8),box(38,86,Y-1.02,Y-.7,BZ-94,BZ-92.8)),'label']]);
P('build-plate','משטח הדפסה PEI','Textured PEI plate',{d:[0,1,0],k:24,src:['intro']},[U(ext('y',rect(-w/2,w/2,BZ-d/2,BZ+d/2,4),Y-.55,Y),box(-52,52,Y-.55,Y,BZ+d/2-1,BZ+d/2+9)),'pei']);
P('plate-stop','מיקום ללוח ההדפסה','Build plate positioning block',{d:[0,1,-.4],k:18,src:['intro']},[rbox(-10,10,Y-20,Y+4,-7,-1,1.4,.5),'white'],[T(-w/2+30,0,BZ-d/2),T(w/2-30,0,BZ-d/2)]);
P('nozzle-coil','סליל כיול היסט נחירים','Nozzle offset calibration coil',{d:[0,1,-.4],k:18},[[rbox(-22,22,Y-14,Y-3,-13,-1.4,2,.5).subtract(U(cyl('y',-17,-7.5,1.1,Y-20,Y,10),cyl('y',17,-7.5,1.1,Y-20,Y,10))),'dark'],[tube('y',0,-7.4,4,1.6,Y-2.98,Y-2,20),'copper']],[T(-6,0,BZ-d/2)]);
S('nozzle-coil-screw','בורג סליל הכיול','Calibration coil screw','M2*5',[[-23,1],[11,1]].map(([x])=>[[x,Y-3,BZ-d/2-7.5],[0,1,0]]),{parent:'nozzle-coil',head:'pan',m:'zinc'});
P('wiper-sheet','לוחית פלדה לניקוי הנחיר','Nozzle wiper steel sheet',{d:[0,1,-.4],k:18,src:['intro']},[[rbox(-24,24,Y-14,Y-2.6,-12,-1.4,1.4,.4),'zinc'],[box(-17,17,Y-2.58,Y-1.8,-9.6,-4),'steel']],[T(46,0,BZ-d/2)]);
P('calib-sticker','מדבקת כיול למצלמה','Camera calibration sticker',{d:[0,1,-.4],k:18,src:['intro']},[[rbox(-20,20,Y-14,Y-2.7,-12,-1.4,1,.3),'label'],[U(...[...Array(16)].map((_,i)=>box(-18+(i%8)*4.6,-16+(i%8)*4.6,Y-2.68,Y-2.4,-10+(i>7?4:0)+(i%2)*2,-8.4+(i>7?4:0)+(i%2)*2))),'chip']],[T(92,0,BZ-d/2)]);
P('front-trim','מסגרת קדמית של המשטח','Heatbed front trim',{d:[0,0,1],k:20,basis:'photo'},[rbox(-w/2-7,w/2+7,Y-36,Y-7,z1+.05,z1+9,4,1).subtract(U(...[...Array(5)].map((_,i)=>box(-126+i*52,-86+i*52,Y-33.5,Y-29,z1-2,z1+12)),box(-172,172,Y-28,Y-12,z1-2,z1+6))),'white']);
P('status-light','פס תאורת מצב','Status indicator light',{d:[0,0,1],k:24,src:['intro','bed']},[[rbox(-140,140,Y-46,Y-37.2,z1-4,z1+5,3,1),'blue'],[box(-136,136,Y-44,Y-39,z1-7,z1-4.05),'pcb']]);
P('bed-cable','כבל משטח החימום','Heatbed cable',{d:[0,-1,0],k:28},[path([[-40,Y-27,-140],[-46,Y-36,-158],[-34,Y-80,-196],[-28,Y-150,-206],[-40,Y-215,-214],[-64,82,-222],[-84,88,-230]],4,{n:10}),'braid']);
S('bed-ground-screw','בורג הארקה','Heatbed ground screw','M3*5',[[[-60,Y-30,-120],[0,-1,0]]],{parent:'bed-carrier',m:'zinc',head:'pan',note:'STW3x5 במדריך'});
P('bed-plug','פקק סיליקון','Silicone plug',{d:[0,1,0],k:26,basis:'doc',src:['bed']},[cham('y',circ(0,0,3.8,16),Y-5,Y-1.4,.5),'rubber'],[T(-w/2+14,0,BZ),T(w/2-14,0,BZ)]);
}
