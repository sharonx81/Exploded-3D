// Base with the Z drive, steel frame, Z axis, bed.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,bearing,idler,linBearing,leadScrew,pulley,slots,loc } from '../../engine/std.mjs';
import { box,rbox,PI,W,D,BED,BZ,ZS,ZR,YR,YY,stroke,arc,I } from './c.mjs';
export const chassis=(o)=>{ const X=o.id==='x2d', C=o.body;
// ===== base =====
asm('frame',o.frameName||'שלדה, בסיס ופאנלים');
ctx({asm:'frame',step:1,src:['intro']});
const out=(i)=>rect(-W+2.4+i,W-2.4-i,-D+2.4+i,D-2.4-i,22-i,20);
const deck=30; // top of the floor
const zc=(r,a,b)=>U(ZS.map(([x,z])=>cyl('y',x,z,r,a,b,24)));
const vent=(s)=>{ const L=[]; for(let i=0;i<4;i++) for(let j=0;j<12;j++) L.push(circ(s*(170+i*6),-46+j*7+(i%2)*3.5,2.5,6)); return ext('y',CrossSection.union(L),deck-3,deck+1); };
let base=ext('y',out(0),8,36).subtract(ext('y',out(2.6),0,deck-2.4)).subtract(ext('y',out(5),deck,60));
const rib=(a,b,w=1.8,h0=12)=>ext('y',stroke([a,b],w),h0,deck-1);
base=U(base,ext('y',rect(-W,W,-D,D,24,20).subtract(rect(-W+7,W-7,-D+7,D-7,18,20)),6,11),
  ...[[-120,-60],[120,60],[-120,60],[120,-60]].map(([a,b])=>rib([a,150],[b,-120])),rib([-150,174],[150,174],2.2,9),rib([-150,-178],[150,-178],2.2,9),...[-150,-100,-50,0,50,100,150].flatMap(x=>[rib([x,174],[x,198],1.8,9),rib([x,-198],[x,-178],1.8,9)]),...[-1,1].flatMap(s=>[rib([s*166,-170],[s*166,-60],1.8),rib([s*166,60],[s*166,80],1.8)]),
  ...[60,0,-60].map(z=>rib([-96,z],[96,z])),...[[-90,90],[90,90],[0,30],[-60,-40],[60,-40]].map(([x,z])=>cyl('y',x,z,5,10,deck-1,16)),...[[-172,180],[172,180],[-172,-180],[172,-180]].map(([x,z])=>cyl('y',x,z,17,7,deck-1,28)),...ZS.map(([x,z])=>tube('y',x,z,25,22.6,14,deck-1,32)));
base=U(base,...[-1,1].flatMap(q=>[-150,-80,130].map(z=>cyl('y',q*186,z,4.4,20,36,14))));
base=base.subtract(U(vent(1),vent(-1),zc(8.2,deck-6,40),...ZR.map(([x,z])=>cyl('y',x,z,5.05,deck-6,60,16)),...[-1,1].map(s=>ext('x',cs([[-52,0],[52,0],[42,17],[-42,17]]),s>0?W-9:-W-1,s>0?W+1:-W+9)),
  ext('y',stroke([[ZS[0][0],ZS[0][1]],[ZS[1][0],ZS[1][1]],[ZS[2][0],ZS[2][1]],[ZS[0][0],ZS[0][1]]],46),0,1),rbox(56,100,deck-4,40,-164,-120,2,0),...ZS.map(([x,z])=>cyl('y',x,z,21.8,9,22,32)),
  ...[[ZS[0],ZS[1]],[ZS[1],ZS[2]],[ZS[2],ZS[0]]].map(([a,b])=>ext('y',stroke([a,b],44),9,20.5))));
P('base','בסיס','Bottom chassis',{d:[0,-1,0],k:20},[base,o.base||'dark']);
P('foot','רגלית גומי','Rubber foot',{d:[0,-1,0],k:34},[[cham('y',circ(0,0,15,32),0,6.98,.6,0).subtract(cyl('y',0,0,5,-1,2.4,16)),'rubber'],[cyl('y',0,0,4.4,2.41,6.9,14),'black']],[[-172,180],[172,180],[-172,-180],[172,-180]].map(([x,z])=>T(x,0,z)));
S('foot-screw','בורג רגלית','Foot screw','BT3*10',[[-172,180],[172,180],[-172,-180],[172,-180]].map(([x,z])=>[[x,2.4,z],[0,-1,0]]),{parent:'foot',basis:'est'});
// ----- Z drive below the floor
ctx({asm:'z',step:1,src:['intro','screws']});
asm('z','ציר Z: מוטות, ברגי הנעה ורצועה');
P('z-pulley','גלגל רצועה גדול של ציר Z','Z timing pulley',{d:[0,-1,0],k:20},[U(gear('y',0,0,18.6,44,13,19.4,4.02,.7),tube('y',0,0,20.6,4.02,19.4,20.4,40),tube('y',0,0,20.6,4.02,12,13,40),tube('y',0,0,8,4.02,20.3,24,20)).subtract(U([0,1,2,3,4,5].map(k=>cyl('y',11*Math.cos(k*PI/3),11*Math.sin(k*PI/3),2.6,0,40,12)))),'black'],ZS.map(([x,z])=>T(x,0,z)));
S('z-pulley-screw','בורג גלגל הרצועה','Z timing pulley screw','M3*6',ZS.map(([x,z])=>[[x,12,z],[0,-1,0]]),{parent:'z-pulley',basis:'doc',qtyBasis:'est'});
P('z-bearing','מסב תחתון של בורג ההנעה','Lead screw bearing',{d:[0,-1,0],k:14,basis:'photo'},bearing(8,4.02,5),ZS.map(([x,z])=>T(x,24.8,z)));
// belt: around the three pulleys, one tensioner, the motor pulley
const zb=[[ZS[0][0],ZS[0][1]],[ZS[1][0],ZS[1][1]],[78,-142],[ZS[2][0],ZS[2][1]]];
const hullS=(r)=>CrossSection.hull([circ(...zb[0],r,36),circ(...zb[1],r,36),circ(...zb[3],r,36)]);
P('z-belt','רצועת ציר Z','Z belt',{d:[0,-1,0],k:16},[ext('y',hullS(19.9).subtract(hullS(18.62)),13.2,19.2),'black']);
P('z-tensioner','מותחן רצועת Z','Z belt tensioner',{d:[0,-1,0],k:24},[U(rbox(30,62,20.6,24.4,-150,-124,3,.4),box(52,62,20,30,-150,-146)),'black']);
P('z-tensioner-idler','גלגלת המותחן','Tensioner idler',{d:[0,-1,0],k:26},idler(6,2,9),[T(52,11.4,-130)]);
P('z-tensioner-spring','קפיץ המותחן','Tensioner spring',{d:[0,-1,0],k:25,basis:'photo'},[spring('x',22.4,-140,2.4,.4,34,50,6),'zinc']);
S('z-tensioner-screw','בורג מותחן רצועת Z','Z tensioner screw','M3*6',[[[34,20.6,-146],[0,-1,0]],[[58,20.6,-128],[0,-1,0]]],{parent:'z-tensioner',basis:'doc',qtyBasis:'est'});
P('z-tensioner-cover','מכסה המותחן','Z tensioner cover',{d:[0,-1,0],k:30},[rbox(28,64,7.4,9.4,-152,-120,3,.4),'dark']);
S('z-tensioner-cover-screw','בורג מכסה המותחן','Z tensioner cover screw','BT2*8',[[[31,7.4,-136],[0,-1,0]],[[61,7.4,-136],[0,-1,0]]],{parent:'z-tensioner-cover',basis:'doc',qtyBasis:'est'});
motor('z-motor','מנוע ציר Z','Z motor',{asm:'z',step:1,src:['screws','intro'],d:[0,-1,0],k:32},mat(T(80,33,-142),RX(PI)),{len:34,shaft:22,pulley:[14,22,6]});
S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*6',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[80+a*15.5,30.4,-142+b*15.5],[0,-1,0]]),{parent:'z-motor-front',basis:'doc',qtyBasis:'est'});
P('z-motor-plate','לוחית מנוע Z','Z motor plate',{d:[0,-1,0],k:28,basis:'photo'},[rbox(57,103,30.4,32.9,-165,-119,3,.3).subtract(cyl('y',80,-142,11.4,20,40,28)),'steel']);
// ----- Z axis
ctx({asm:'z',step:2,src:['intro','bed']});
P('z-screw','בורג הנעה של ציר Z','Z lead screw',{d:[0,1,0],k:10},[leadScrew(4.9,13,324,{p:8,e0:22,e1:8,re:4}),'steel'],ZS.map(([x,z])=>T(x,0,z)));
P('z-rod','מוט הובלה של ציר Z','Z guide rod',{d:[0,1,0],k:12},[cyl('y',0,0,5,24.2,326,18,.5),'steel'],ZR.map(([x,z])=>T(x,0,z)));
P('z-top','תושבת עליונה לבורג ולמוט','Upper Z holder',{d:[0,1,0],k:16,basis:'photo'},[HU(cyl('y',0,0,10,313,320,20),cyl('y',0,-26,8,313,320,20)).subtract(U(cyl('y',0,0,6.6,300,318,20),cyl('y',0,-26,5.05,300,330,18))),'black'],[T(-152,0,128),T(152,0,128),mat(T(0,0,-164),RY(-PI/2),T(0,0,-10))].slice(0,2));
P('z-top-rear','תושבת עליונה אחורית','Upper Z holder, rear',{d:[0,1,0],k:16,basis:'photo'},[HU(cyl('y',0,-164,10,313,320,20),cyl('y',36,-164,8,313,320,20)).subtract(U(cyl('y',0,-164,6.6,300,318,20),cyl('y',36,-164,5.05,300,330,18))),'black']);
P('z-top-bearing','מסב עליון של בורג ההנעה','Upper lead screw bearing',{d:[0,1,0],k:14,basis:'est'},bearing(6.5,4.02,4),ZS.map(([x,z])=>T(x,313.8,z)));
S('z-top-screw','בורג התושבת העליונה','Upper Z holder screw','BT3*8',[[-152,115],[152,115],[-160,97],[160,97],[18,-164],[45,-158]].map(([x,z],i)=>[[x,320,z],[0,1,0]]),{parent:'z-top',basis:'est'});
// ===== steel frame =====
ctx({asm:'frame',step:3,src:['left','right']});
const pil=(sx,sz)=>{ const m=(p)=>[p[0]*sx,p[1]*sz]; const F=sz>0?186:197.4, L=cs([[191.4,F],[191.4,F-35.4],[189.2,F-35.4],[189.2,F-19.4],[178,F-7.4],[158,F-7.4],[158,F]].map(m)); let g=ext('y',L.subtract(cs([[189.2,F-2.2],[189.2,F-16.4],[180,F-5.2],[160.2,F-5.2],[160.2,F-2.2]].map(m))),30.2,466); return g.subtract(U([...Array(9)].map((_,i)=>cyl('x',70+i*44,sz*(sz>0?160:171),2.6,sx>0?180:-200,sx>0?200:-180,10)))); };
const pl={fl:pil(-1,1),fr:pil(1,1),rl:pil(-1,-1),rr:pil(1,-1)};
P('pillar-fl','עמוד קדמי שמאלי','Front left column',{d:[0,0,0],k:0},[pl.fl,'black']); P('pillar-fr','עמוד קדמי ימני','Front right column',{d:[0,0,0],k:0},[pl.fr,'black']);
P('pillar-rl','עמוד אחורי שמאלי','Rear left column',{d:[0,0,0],k:0},[pl.rl,'black']); P('pillar-rr','עמוד אחורי ימני','Rear right column',{d:[0,0,0],k:0},[pl.rr,'black']);
const C1=(y0,y1,d,t=2)=>[[0,y0],[d,y0],[d,y0+t],[t,y0+t],[t,y1-t],[d,y1-t],[d,y1],[0,y1]];
const sideBeam=(s,y0,y1,d)=>ext('z',cs(C1(y0,y1,d).map(([a,y])=>[s*(189-a),y])),-161.8,161.8).subtract(U([-120,-60,0,60,120].map(z=>cyl('x',(y0+y1)/2,z,3,s>0?180:-200,s>0?200:-180,12)))).subtract(U([-90,-30,30,90].map(z=>rbox(s>0?180:-200,s>0?200:-180,(y0+y1)/2-4,(y0+y1)/2+4,z-11,z+11,3.5,0,'x'))));
const crossBeam=(s,y0,y1,d)=>ext('x',cs(C1(y0,y1,d).map(([a,y])=>[s>0?183.8-a:a-195,y])),-157.8,157.8).subtract(U([-120,-72,72,120].map(x=>cyl('z',x,(y0+y1)/2,3,s>0?180:-200,s>0?200:-180,12))));
P('beam-top-left','קורה עליונה שמאלית','Upper beam, left',{d:[0,1,0],k:4},[sideBeam(-1,424,464,15),'black']); P('beam-top-right','קורה עליונה ימנית','Upper beam, right',{d:[0,1,0],k:4},[sideBeam(1,424,464,15),'black']);
P('beam-top-front','קורה עליונה קדמית','Upper beam, front',{d:[0,1,0],k:5},[crossBeam(1,424,464,13),'black']); P('beam-top-rear','קורה עליונה אחורית','Upper beam, rear',{d:[0,1,0],k:5},[crossBeam(-1,432,464,13).subtract(rbox(-26,14,442,456,-200,-180,4,0,'z')),'black']);
P('beam-mid-left','קורה אמצעית שמאלית','Middle beam, left',{d:[0,1,0],k:3},[sideBeam(-1,300,326,12),'black']); P('beam-mid-right','קורה אמצעית ימנית','Middle beam, right',{d:[0,1,0],k:3},[sideBeam(1,300,326,12),'black']);
P('beam-mid-rear','קורה אמצעית אחורית','Middle beam, rear',{d:[0,1,0],k:3},[crossBeam(-1,306,328,14),'black']);
const jx=(y)=>[-1,1].flatMap(s=>[-1,1].flatMap(z=>[[[s*191.4,y,z>0?155.6:-166],[s,0,0]]]));
S('frame-screw-side','בורג חיבור קורות צד','Beam joint screw, sides','M3*6',[...jx(436),...jx(452),...jx(313)],{parent:'pillar-fl',basis:'est',m:'zinc'});
S('frame-screw-rear','בורג חיבור קורות אחוריות','Beam joint screw, rear','M3*6',[-1,1].flatMap(s=>[440,456,317].map(y=>[[s*159,y,-197.4],[0,0,-1]])),{parent:'pillar-rl',basis:'est',m:'zinc'});
S('frame-screw-front','בורג חיבור קורה קדמית','Beam joint screw, front','M3*6',[-1,1].flatMap(s=>[434,454].map(y=>[[s*160,y,186],[0,0,1]])),{parent:'pillar-fl',basis:'est',m:'zinc'});
S('frame-screw-base','בורג עמוד לבסיס','Column to base screw','BT3*8',[-1,1].flatMap(s=>[-1,1].flatMap(z=>[[[s*184,30.4,z>0?172:-184],[0,1,0]]])),{parent:'base',basis:'est'});
P('pillar-foot','לוחית עמוד על הבסיס','Column foot plate',{d:[0,-1,0],k:12,basis:'est'},[rbox(-9,5,28.2,30.35,-9,5,2,.2),'steel'],[[1,1],[1,-1],[-1,1],[-1,-1]].map(([s,z])=>mat(T(s*184,0,z>0?172:-184),RY(s*z>0?(s>0?0:PI):(s>0?PI/2:-PI/2)))));
// ===== bed =====
asm('bed','משטח מחומם');
ctx({asm:'bed',step:4,src:['bed','intro']});
const t=BED, h=128.5;
P('build-plate','משטח PEI גמיש','Textured PEI plate',{d:[0,1,0],k:30,src:['intro']},[[U(rbox(-h,h,t-.5,t,BZ-h,BZ+h,6,.1),rbox(-40,40,t-.5,t,BZ+h-1,BZ+h+7,5,.1)),'pei']]);
P('bed-magnet','יריעה מגנטית','Magnetic sticker',{d:[0,1,0],k:24},[[rbox(-h,h,t-1.6,t-.52,BZ-h,BZ+h,6,.1).subtract(U([-1,1].flatMap(a=>[-1,1].map(b=>cyl('y',a*116,BZ+b*114,5,t-3,t,20))))),'black'],[U([-1,1].flatMap(a=>[-1,1].flatMap(b=>[box(a*86-5,a*86,t-.51,t-.505,BZ+b*92-5,BZ+b*92),box(a*86,a*86+5,t-.51,t-.505,BZ+b*92,BZ+b*92+5)]))),'label']]);
P('heatbed','פלטת חימום מאלומיניום','Heatbed',{d:[0,1,0],k:16},[[rbox(-h-1,h+1,t-5.6,t-1.62,BZ-h-1,BZ+h+1,7,.5),'alu']]);
P('bed-heater','גוף חימום מודבק','Heating element',{d:[0,1,0],k:12,basis:'est'},[[rbox(-118,118,t-6.6,t-5.62,BZ-118,BZ+118,4,.1).subtract(U([...Array(12)].map((_,i)=>rbox(-110,110,t-7,t-6.2,BZ-108+i*19.4,BZ-106.8+i*19.4,.5,0)))),'orange']]);
P('bed-foam','שכבת בידוד','Insulation layer',{d:[0,1,0],k:10,basis:'est'},[[rbox(-120,120,t-10.5,t-6.62,BZ-120,BZ+120,5,.2),'foam']]);
S('bed-corner-screw','בורג פינה של המשטח','Heatbed corner screw','M4*12',[-1,1].flatMap(a=>[-1,1].map(b=>[[a*116,t-1.8,BZ+b*114],[0,1,0]])),{parent:'heatbed',basis:'photo',specBasis:'est',head:'flat',m:'zinc'});
P('bed-standoff','עמוד תומך למשטח','Bed standoff',{d:[0,-1,0],k:6,basis:'est'},[[tube('y',0,0,5,1.6,t-15,t-5.62,16),'alu']],[-1,1].flatMap(a=>[-1,1].map(b=>T(a*116,0,BZ+b*114))));
const car=CrossSection.union([rect(-131,131,BZ+88,BZ+122,6),rect(-26,26,-134,BZ+100,6),stroke([[-116,BZ-114],[0,BZ-60]],22),stroke([[116,BZ-114],[0,BZ-60]],22),stroke([[-116,BZ+112],[0,BZ+30]],20),stroke([[116,BZ+112],[0,BZ+30]],20),circ(-116,BZ-114,12,20),circ(116,BZ-114,12,20)]);
P('bed-carrier','נושא המשטח','Bed carrier frame',{d:[0,0,0],k:0,basis:'photo'},[[ext('y',car,t-23,t-15.02).subtract(ext('y',car.offset(-3,'Miter'),t-26,t-17.6)),'dark']]);
const slF=(s)=>U(rbox(-15,15,t-40,t-14,-40,14,4,.8).translate([s*152,0,128]),box(s>0?131.02:-140,s>0?140:-131.02,t-30,t-12,100,136)).subtract(U(cyl('y',s*152,128,7.6,0,400,20),cyl('y',s*152,102,9.6,0,400,24)));
P('z-slider-left','גררת Z שמאלית','Z slider, front left',{d:[-1,0,0],k:20},[[slF(-1),'black']]); P('z-slider-right','גררת Z ימנית','Z slider, front right',{d:[1,0,0],k:20},[[slF(1),'black']]);
P('z-slider-rear','גררת Z אחורית','Z slider, rear',{d:[0,0,-1],k:20},[[U(HU(rbox(-16,16,t-40,t-14,-178,-150,4,.6),rbox(20,50,t-40,t-14,-177,-151,4,.6)),box(-22,22,t-31,t-12,-152,-134.02)).subtract(U(cyl('y',0,-164,7.6,0,400,20),cyl('y',36,-164,9.6,0,400,24))),'black']]);
P('z-nut','אום בורג ההנעה','Lead screw nut',{d:[0,-1,0],k:24,basis:'photo'},[[U(tube('y',0,0,7.5,4.95,t-44,t-26,22),tube('y',0,0,11,4.95,t-44,t-40.1,26)),'gold']],ZS.map(([x,z])=>T(x,0,z)));
P('z-slider-bearing','מסב ליניארי של ציר Z','Z linear bearing',{d:[0,-1,0],k:22,basis:'photo'},linBearing(9.5,5,29),ZR.map(([x,z])=>T(x,t-29,z)));
P('z-slider-cap','מכסה גררת Z','Z slider cover',{d:[0,1,0],k:26,basis:'photo'},[[rbox(-15,15,t-13.98,t-12,-40,14,4,.4).subtract(U(cyl('y',0,0,6.4,0,400,20),cyl('y',0,-26,5.6,0,400,20))),'dark']],[T(-152,0,128),T(152,0,128)]);
S('z-slider-screw','בורג גררת Z','Z slider screw','BT3*23',[...[-1,1].flatMap(s=>[[[s*152-10,t-12,108],[0,1,0]],[[s*152+10,t-12,132],[0,1,0]]]),[[16,t-14,-157],[0,1,0]],[[16,t-14,-171],[0,1,0]]],{parent:'z-slider-cap',basis:'doc',spec:'BT3*23*7',qtyBasis:'est',src:['screws']});
S('bed-screw','בורג המשטח המחומם','Heatbed screw','BT3*8',[[[0,t-12,-146],[0,1,0]],[[-10,t-12,-139],[0,1,0]],[[10,t-12,-139],[0,1,0]],...[-1,1].flatMap(s=>[108,128].map(z=>[[s*135.5,t-12,z],[0,1,0]]))],{parent:'bed-carrier',basis:'doc',src:['bed']});
P('bed-align','לשונית יישור אחורית','Rear alignment bracket',{d:[0,0,-1],k:18,basis:'photo'},[[U(rbox(-36,36,t-5.4,t-3,-135,-122,3,.2),box(-36,-30,t-5,t+3,-124.5,-122.8),box(30,36,t-5,t+3,-124.5,-122.8)),'zinc']]);
S('bed-align-screw','בורג לשונית היישור','Alignment bracket screw','M3*4',[[-28,-131],[28,-131]].map(([x,z])=>[[x,t-3,z],[0,1,0]]),{parent:'bed-align',basis:'est',m:'zinc'});
P('nozzle-wipe','לוחית ניקוי נחיר','Nozzle wiping plate',{d:[0,0,-1],k:19,src:['intro']},[[rbox(44,X?82:88,t-5,t-1.4,-134,-123.5,2,.3),'zinc'],[rbox(52,X?76:80,t-1.38,t-.9,-132,-126,1.5,.1),'ceramic']]);
S('nozzle-wipe-screw','בורג לוחית הניקוי','Wiping plate screw','M3*4',[[47.6,-129],[X?79:84.4,-129]].map(([x,z])=>[[x,t-1.4,z],[0,1,0]]),{parent:'nozzle-wipe',basis:'photo',specBasis:'est',m:'zinc'});
if(!X) P('bed-tag','תווית אזהרה בצד המשטח','Warning tag',{d:[1,0,0],k:17,basis:'photo'},[[rbox(129.52,139,t-5,t-3.6,-20,38,2,.2),'anod'],[box(132,136,t-3.59,t-3.5,4,9),'yellow']]);
if(X){ P('calib-coil','סליל כיול היסט הנחירים','Nozzle offset calibration coil',{d:[0,0,-1],k:19.5,src:['xintro']},[[rbox(83.5,112,t-5,t-1.4,-134,-123.5,2,.3),'black'],[U(tube('y',97,-128.6,4.4,3.4,t-1.38,t-1,20),tube('y',97,-128.6,2.6,1.6,t-1.38,t-1,16)),'copper']]);
  S('calib-coil-screw','בורג סליל הכיול','Calibration coil screw','M3*4',[[[108,t-1.4,-128.6],[0,1,0]]],{parent:'calib-coil',basis:'photo',specBasis:'est',m:'zinc'});
  P('calib-board','לוח כיול בצד המשטח','Calibration board',{d:[1,0,0],k:17,src:['xintro']},[[rbox(129.52,140,t-5,t-3.2,-60,24,2,.2),'silver'],[U(...[...Array(18)].map((_,i)=>box(131.4+(i%3)*2.4,132.8+(i%3)*2.4,t-3.19,t-3.1,-56+Math.floor(i/3)*3,-54.4+Math.floor(i/3)*3))),'black']]); }
P('bed-ntc','חיישן חום של המשטח','Bed temperature sensor',{d:[0,-1,0],k:8,basis:'doc'},[[cyl('y',0,BZ,3,t-14.6,t-10.52,14),'ceramic']]);
P('bed-cable','כבל המשטח בשרוול ארוג','Braided bed cable',{d:[0,-1,0],k:28,src:['bed']},[[path([[6,t-26,-128],[10,t-48,-142],[14,t-60,-176],[40,t-110,-186],[60,t-130,-186],[74,t-100,-186],[70,t-92,-187]],4,{n:10}),'braid']]);
P('bed-ground','חוט הארקה של המשטח','Bed ground wire',{d:[0,-1,0],k:27,basis:'photo'},[[path([[-8,t-25,-124],[-10,t-40,-136],[-4,t-46,-142]],1,{n:6}),'yellow']]);
S('bed-ground-screw','בורג הארקה של המשטח','Bed ground screw','STW3.5*6',[[[-18,t-23,-126],[0,-1,0]]],{parent:'bed-carrier',basis:'doc',src:['bed']});
P('bed-clamp','תפס כבל על הגררת האחורית','Cable clamp on Z slider',{d:[0,0,-1],k:26,src:['bed']},[[rbox(2,28,t-37,t-22,-182,-178.02,2,.4,'z'),'black']]);
S('bed-clamp-screw','בורג תפס כבל','Cable clamp screw','BT2*5',[[5.4,t-29.5],[24.6,t-29.5]].map(([x,y])=>[[x,y,-182],[0,0,-1]]),{parent:'bed-clamp',basis:'doc',src:['bed']});
};
