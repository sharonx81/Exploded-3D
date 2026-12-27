// Base with the Z drive, steel frame, plastic top frame, Z axis, bed.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,bearing,idler,linBearing,leadScrew,slots,loc } from '../../engine/std.mjs';
import { box,rbox,PI,W,D,TOP,BED,BZ,DECK,ZS,ZR,O,stroke,arc } from './c.mjs';
asm('frame','שלדה, בסיס ופאנלים');
ctx({asm:'frame',step:1,src:['left','manual']});
const FT=[[-178,216],[178,216],[-178,-216],[178,-216]];
const rib=(a,b,w=1.8,h0=11)=>ext('y',stroke([a,b],w),h0,DECK-1);
const ZP=[ZS[0],ZS[1],ZS[2]];
let base=ext('y',O(2.8),8,DECK+6).subtract(ext('y',O(5.4),0,DECK-2.4)).subtract(ext('y',O(5.4),DECK,80));
base=U(base,ext('y',rect(-167.6,167.6,D-8,D,2,8),8,56).subtract(ext('y',rect(-165,165,D-9,D-2.4,1,8),DECK,60)),
  ...[-150,-100,-50,0,50,100,150].flatMap(x=>[rib([x,196],[x,240],1.8,9),rib([x,-240],[x,-182],1.8,9)]),rib([-196,196],[196,196],2.2,9),rib([-196,-182],[196,-182],2.2,9),
  ...[-1,1].flatMap(s=>[...[-140,-100,-60,60,100].map(z=>rib([s*198,z],[s*(z<0?150:182),z])),rib([s*150,-180],[s*150,-60])]),
  ...[[-60,120],[0,120],[60,120],[-90,120],[90,120]].map(([x])=>rib([x,118],[x*.2+(x>0?46:-46)*Math.sign(Math.abs(x)),20])),...[110,60,10,-40].map((z,i)=>rib([-116+i*26,z],[116-i*26,z])),
  ...[[-60,60],[60,60],[0,60],[-34,10],[34,10],[0,-40]].map(([x,z])=>cyl('y',x,z,7,10,DECK-1,18)),
  ...FT.map(([x,z])=>cyl('y',x,z,17,7,DECK-1,28)),...ZP.map(([x,z])=>tube('y',x,z,25,22.6,13,DECK-1,32)));
const LOW=[-196,-120,0,92,176];
base=U(base,...[-1,1].flatMap(q=>LOW.map(z=>cyl('y',q*194,z,4.6,12,30,14))));
base=base.subtract(U(...ZS.map(([x,z])=>cyl('y',x,z,8.2,30,50,24)),...ZR.map(([x,z])=>cyl('y',x,z,5.05,30,60,16)),
  ...[-1,1].map(s=>ext('x',cs([[-62,0],[62,0],[46,26],[-46,26]]),s>0?W-24:-W-1,s>0?W+1:-W+24)),
  ...[-1,1].flatMap(q=>LOW.map(z=>rbox(q>0?186:-210,q>0?210:-186,30.02,33.4,z-7.4,z+7.4,.6,0))),
  ...[-1,1].flatMap(q=>[-160,-60,60,140].map(z=>box(q>0?200:-210,q>0?210:-200,DECK+1,DECK+4,z-9,z+9))),
  ...ZP.map(([x,z])=>cyl('y',x,z,21.8,9,22,32)),cyl('y',-74,-156,24,DECK-4,50,32),
  ...[[ZP[0],ZP[1]],[ZP[1],ZP[2]],[ZP[2],ZP[0]]].map(([a,b])=>ext('y',stroke([a,b],44),9,20.5)),rbox(-104,-38,9,21,-182,-126,3,0)));
const hand=(s)=>{ const p=[[-64,8],[64,8],[47,28],[-47,28]]; return ext('x',cs([...p]).subtract(cs([[-61,0],[61,0],[45.4,25.6],[-45.4,25.6]])),s>0?W-24:-W+3,s>0?W-3:-W+24); };
base=U(base,hand(1),hand(-1));
P('base','בסיס','Bottom chassis',{d:[0,-1,0],k:20,basis:'photo'},[base,'graphite']);
P('foot','רגלית גומי','Rubber foot',{d:[0,-1,0],k:34,basis:'photo'},[[cham('y',circ(0,0,16,32),0,6.98,.6,0).subtract(cyl('y',0,0,5,-1,2.4,16)),'rubber'],[cyl('y',0,0,4.4,2.41,6.9,14),'black']],FT.map(([x,z])=>T(x,0,z)));
S('foot-screw','בורג רגלית','Foot screw','BT3*10',FT.map(([x,z])=>[[x,2.4,z],[0,-1,0]]),{parent:'foot',basis:'est'});
// ----- Z drive below the floor
asm('z','ציר Z: מוטות, ברגי הנעה ורצועה');
ctx({asm:'z',step:1,src:['left','manual']});
P('z-pulley','גלגל רצועה גדול של ציר Z','Z timing pulley',{d:[0,-1,0],k:20,basis:'photo'},[U(gear('y',0,0,18.6,44,13,19.4,4.02,.7),tube('y',0,0,20.6,4.02,19.4,20.4,40),tube('y',0,0,20.6,4.02,12,13,40),tube('y',0,0,8,4.02,20.3,24,20)).subtract(U([0,1,2,3,4,5].map(k=>cyl('y',12*Math.cos(k*PI/3),12*Math.sin(k*PI/3),2.4,0,40,12)))),'black'],ZS.map(([x,z])=>T(x,0,z)));
S('z-pulley-screw','בורג גלגל הרצועה','Z timing pulley screw','M3*6',ZS.map(([x,z])=>[[x,12,z],[0,-1,0]]),{parent:'z-pulley',basis:'est'});
P('z-bearing','מסב תחתון של בורג ההנעה','Lead screw bearing',{d:[0,-1,0],k:14,basis:'est'},bearing(8,4.02,5),ZS.map(([x,z])=>T(x,30.4,z)));
const hullS=(r)=>CrossSection.hull(ZP.map(p=>circ(...p,r,36)));
P('z-belt','רצועת ציר Z','Z belt',{d:[0,-1,0],k:16,basis:'photo'},[ext('y',hullS(19.9).subtract(hullS(18.62)),13.2,19.2),'black']);
P('z-tensioner','מותחן רצועת Z','Z belt tensioner',{d:[0,-1,0],k:24,basis:'photo'},[U(rbox(-62,-40,20.6,24.4,-176,-140,3,.4),box(-46,-43,20,30,-176,-140)),'black']);
P('z-tensioner-idler','גלגלת המותחן','Tensioner idler',{d:[0,-1,0],k:26,basis:'photo'},idler(6,2,9),[T(-45,11.4,-132.6)]);
P('z-tensioner-spring','קפיץ המותחן','Tensioner spring',{d:[0,-1,0],k:25,basis:'est'},[spring('z',-51,16,2.4,.4,-174,-158,6),'zinc']);
S('z-tensioner-screw','בורג מותחן רצועת Z','Z tensioner screw','M3*6',[[[-54,20.6,-172],[0,-1,0]],[[-54,20.6,-145],[0,-1,0]]],{parent:'z-tensioner',basis:'est'});
motor('z-motor','מנוע ציר Z','Z motor',{asm:'z',step:1,src:['left'],d:[0,-1,0],k:32},mat(T(-74,37,-156),RX(PI)),{len:34,shaft:25,pulley:[17,25,6],basisMain:'photo'});
S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*6',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[-74+a*15.5,34.4,-156+b*15.5],[0,-1,0]]),{parent:'z-motor-front',basis:'est'});
P('z-motor-plate','לוחית מנוע Z','Z motor plate',{d:[0,-1,0],k:28,basis:'est'},[rbox(-97,-51,34.4,36.9,-179,-133,3,.3).subtract(cyl('y',-74,-156,11.4,20,40,28)),'steel']);
P('z-motor-cable','כבל מנוע Z','Z motor cable',{d:[0,-1,0],k:30,basis:'est'},[path([[-74,64,-181.4],[-66,60,-196],[-40,56,-206],[-34,80,-212]],1.6,{n:6}),'black']);
// ----- Z axis
ctx({asm:'z',step:2,src:['manual','left']});
P('z-screw','בורג הנעה של ציר Z','Z lead screw',{d:[0,1,0],k:10},[leadScrew(4.9,13,352,{p:8,e0:23,e1:8,re:4}),'steel'],ZS.map(([x,z])=>T(x,0,z)));
P('z-rod','מוט הובלה של ציר Z','Z guide rod',{d:[0,1,0],k:12},[cyl('y',0,0,5,30.2,354,18,.5),'steel'],ZR.map(([x,z])=>T(x,0,z)));
P('z-screw-cap','שרוול תחתון של בורג ההנעה','Lead screw base collar',{d:[0,1,0],k:8,basis:'photo'},[U(tube('y',0,0,11,6.2,DECK+.02,DECK+14,24),tube('y',0,0,14,6.2,DECK+.02,DECK+3,24)),'black'],ZS.map(([x,z])=>T(x,0,z)));
P('z-rod-foot','תושבת תחתונה של מוט Z','Z rod foot',{d:[0,1,0],k:8,basis:'photo'},[U(tube('y',0,0,9.4,5.05,DECK+.02,DECK+34,24),tube('y',0,0,12.6,5.05,DECK+.02,DECK+3,24)),'black'],ZR.map(([x,z])=>T(x,0,z)));
S('z-rod-foot-screw','בורג תושבת מוט Z','Z rod foot screw','BT3*8',[[-169.6,176],[-150,177],[169.6,176],[150,177],[25.4,-187],[7,-186]].map(([x,z])=>[[x,DECK+3,z],[0,1,0]]),{parent:'z-rod-foot',basis:'est'});
P('z-top','תושבת עליונה לבורג ולמוט','Upper Z holder',{d:[0,1,0],k:16,basis:'photo'},[HU(cyl('y',0,0,10,341,348,20),cyl('y',0,27,8,341,348,20)).subtract(U(cyl('y',0,0,6.6,300,345.9,20),cyl('y',0,0,4.2,300,360,16),cyl('y',0,27,5.05,300,360,18))),'black'],[T(-159,0,143),T(159,0,143)]);
P('z-top-rear','תושבת עליונה אחורית','Upper Z holder, rear',{d:[0,1,0],k:16,basis:'photo'},[HU(cyl('y',0,-150,10,341,348,20),cyl('y',16,-180,8,341,348,20)).subtract(U(cyl('y',0,-150,6.6,300,345.9,20),cyl('y',0,-150,4.2,300,360,16),cyl('y',16,-180,5.05,300,360,18))),'black']);
P('z-top-bearing','מסב עליון של בורג ההנעה','Upper lead screw bearing',{d:[0,1,0],k:14,basis:'est'},bearing(6.5,4.02,4),ZS.map(([x,z])=>T(x,341.8,z)));
S('z-top-screw','בורג התושבת העליונה','Upper Z holder screw','BT3*8',[[-166.4,150],[166.4,150],[-152,163],[152,163],[-3,-164],[13,-159]].map(([x,z])=>[[x,348,z],[0,1,0]]),{parent:'z-top',basis:'est'});
// ===== steel frame =====
ctx({asm:'frame',step:3,src:['left','backp']});
const F=234.5;
const pil=(sx,sz,Fz)=>{ const L=[[199.4,Fz-86],[199.4,Fz-26],[173,Fz],[160,Fz]].map(([x,z])=>[x*sx,z*sz]); return ext('y',stroke(L,2.2),DECK+.3,528).subtract(U(...[...Array(8)].map((_,i)=>cyl('x',78+i*58,sz*(Fz-60),3.4,sx>0?190:-206,sx>0?206:-190,12)),...[0,1,2,3].map(i=>rbox(sx*192,sx*208,100+i*100,118+i*100,sz*(Fz-38),sz*(Fz-46),2,0,'x')),...[90,260,330].map(y=>cyl('z',sx*166,y,2.4,-300,300,10)))); };
P('pillar-fl','עמוד קדמי שמאלי','Front left column',{d:[0,0,0],k:0,basis:'photo'},[pil(-1,1,F),'black']); P('pillar-fr','עמוד קדמי ימני','Front right column',{d:[0,0,0],k:0,basis:'photo'},[pil(1,1,F),'black']);
P('pillar-rl','עמוד אחורי שמאלי','Rear left column',{d:[0,0,0],k:0,basis:'photo'},[pil(-1,-1,F),'black']); P('pillar-rr','עמוד אחורי ימני','Rear right column',{d:[0,0,0],k:0,basis:'photo'},[pil(1,-1,F),'black']);
P('pillar-foot','לוחית עמוד על הבסיס','Column foot plate',{d:[0,-1,0],k:12,basis:'est'},[U(rbox(-13,0,DECK+.02,DECK+2.2,-9,9,2,.2),box(-1.6,0,DECK+.02,DECK+16,-9,9)),'steel'],[[1,1],[1,-1],[-1,1],[-1,-1]].map(([s,z])=>mat(T(s*198.26,0,z*184),RY(s>0?0:PI))));
S('pillar-foot-screw','בורג עמוד לבסיס','Column to base screw','BT3*8',[[1,1],[1,-1],[-1,1],[-1,-1]].flatMap(([s,z])=>[-5,5].map(q=>[[s*190,DECK+2.2,z*184+q],[0,1,0]])),{parent:'pillar-foot',basis:'est'});
// side truss: the brace with triangular openings
const tri=[[-126,420],[-86,482],[-46,420]], tr=(dx,up)=>cs(tri.map(([z,y])=>[z+dx,up?y:902-y])).offset(-5,'Round',2,16);
const truss=(s)=>ext('x',cs([[-152,410],[152,410],[158,418],[158,484],[-158,484],[-158,418]]).subtract(CrossSection.union([tr(6,1),tr(86,1),tr(166,1),tr(46,0),tr(126,0),tr(-34,0).intersect(rect(-146,0,400,490))])),s>0?195.4:-197.6,s>0?197.6:-195.4).add(U(box(s*188,s*196,482,484.2,-150,150),box(s*188,s*196,409.8,412,-150,150)));
P('truss-left','קורת צד מחוררת במשולשים, שמאל','Side truss brace, left',{d:[0,1,0],k:3,basis:'photo'},[truss(-1),'black']); P('truss-right','קורת צד מחוררת במשולשים, ימין','Side truss brace, right',{d:[0,1,0],k:3,basis:'photo'},[truss(1),'black']);
S('truss-screw','בורג קורת צד','Side brace screw','M3*6',[-1,1].flatMap(s=>[-1,1].flatMap(z=>[422,474].map(y=>[[s*200.6,y,z*153.6],[s,0,0]]))),{parent:'truss-left',basis:'est',m:'zinc'});
// rear plate with the X window
const xw=rect(-66,66,404,474,9,16).subtract(CrossSection.union([stroke([[-60,410],[60,468]],8),stroke([[-60,468],[60,410]],8),rect(-14,14,400,480)]));
P('rear-plate','לוחית אחורית עם חלון X','Rear steel plate with X window',{d:[0,1,0],k:4,basis:'photo'},[ext('z',rect(-172,172,386,488,4,12).subtract(CrossSection.union([xw,...[-1,1].flatMap(s=>[rect(s*150-13,s*150+13,s<0?434:395,s<0?458:419,2,8),rect(s*112-6,s*112+6,s<0?437:398,s<0?447:408,3,8),stad([s*84,398],[s*84,404],4,12)])])),-232,-229.8).add(U(box(-170,170,486,488.2,-230,-220),box(-170,170,385.8,388,-230,-220))),'black']);
S('rear-plate-screw','בורג הלוחית האחורית','Rear plate screw','M3*6',[-1,1].flatMap(s=>[392,430,480].map(y=>[[s*166,y,-235.6],[0,0,-1]])),{parent:'rear-plate',basis:'est',m:'zinc'});
P('beam-front','קורה קדמית','Front cross beam',{d:[0,1,0],k:5,basis:'photo'},[ext('x',cs([[232,470],[212,470],[212,472.2],[229.8,472.2],[229.8,487.8],[212,487.8],[212,490],[232,490]]),-158,158),'black']);
S('beam-front-screw','בורג הקורה הקדמית','Front beam screw','M3*6',[-1,1].flatMap(s=>[475,485].map(y=>[[s*164,y,235.6],[0,0,1]])),{parent:'beam-front',basis:'est',m:'zinc'});
P('beam-low-rear','קורה אחורית תחתונה','Lower rear cross beam',{d:[0,1,0],k:2,basis:'est'},[ext('x',cs([[-232,352],[-216,352],[-216,354.2],[-229.8,354.2],[-229.8,367.8],[-216,367.8],[-216,370],[-232,370]]),-172,172),'black']);
// plastic top frame, ribbed, with a service channel on each side
const topIn=rect(-168,168,-196,D-12,14,20);
let tf=ext('y',O(9).subtract(topIn),492,494.4).add(ext('y',O(3.2).subtract(topIn),TOP-2.6,TOP)).add(ext('y',topIn.offset(2.4,'Miter').subtract(topIn),492,TOP));
tf=U(tf,...[-1,1].flatMap(s=>[-176,-130,-70,-10,50,110,170].map(z=>box(s*170.2,s*(z===50||z===-10||z===110?180:198),494,TOP-2,z-.9,z+.9))),...[-140,-100,-60,-20,20,60,100,140].map(x=>box(x-.9,x+.9,494,TOP-2,-228,-198.2)),box(-160,160,513,514.8,-226,-198.2),
  ...[-1,1].flatMap(s=>[-150,166].map(z=>cyl('y',s*182,z,5,520,TOP,16))),...[-60,60].map(x=>rbox(x-7,x+7,TOP-.1,TOP+3,-238,-231,1.5,.3)));
P('top-frame','מסגרת עליונה מצולעת','Ribbed top frame',{d:[0,1,0],k:40,basis:'photo'},[tf.subtract(U(...[-1,1].flatMap(s=>[[182,-150],[182,166]].map(([x,z])=>cyl('y',s*x,z,2.6,515,560,12))),rbox(-26,2,500,511,-205,-190,2,0,'z'),pil(1,1,F),pil(-1,1,F),pil(1,-1,F),pil(-1,-1,F),box(-165,190,496,511,-218,-199),box(148,197.6,490,527,184,215),box(-184,-148,490,527,184,215))),'graphite']);
S('top-frame-screw','בורג המסגרת העליונה','Top frame screw','BT3*8',[-1,1].flatMap(s=>[-206,-160,-40,80,150,206].map(z=>[[s*(Math.abs(z)>200?178:186),494.4,z],[0,1,0]])),{parent:'top-frame',basis:'est'});
// ===== bed =====
asm('bed','משטח מחומם');
ctx({asm:'bed',step:4,src:['manual','p3c']});
const t=BED,h=128.5;
P('build-plate','משטח PEI גמיש','Textured PEI plate',{d:[0,1,0],k:30},[[U(rbox(-h,h,t-.5,t,BZ-h,BZ+h,6,.1),rbox(-40,40,t-.5,t,BZ+h-1,BZ+h+7,5,.1)),'pei']]);
P('bed-magnet','יריעה מגנטית','Magnetic sticker',{d:[0,1,0],k:24},[[rbox(-h,h,t-1.6,t-.52,BZ-h,BZ+h,6,.1).subtract(U([-1,1].flatMap(a=>[-1,1].map(b=>cyl('y',a*110,BZ+b*110,5.6,t-3,t,20))))),'black'],[U(...[0,1].flatMap(i=>[0,1].map(j=>box(-90+i*7,-84+i*7,t-.51,t-.5,-94+j*7,-88+j*7).translate([0,0,0])))),'label']]);
P('heatbed','פלטת חימום מאלומיניום','Heatbed',{d:[0,1,0],k:16},[[rbox(-h-1,h+1,t-5.6,t-1.62,BZ-h-1,BZ+h+1,7,.5),'alu']]);
P('bed-heater','גוף חימום מודבק','Heating element',{d:[0,1,0],k:12,basis:'est'},[[rbox(-118,118,t-6.6,t-5.62,BZ-118,BZ+118,4,.1).subtract(U([...Array(12)].map((_,i)=>rbox(-110,110,t-7,t-6.2,BZ-108+i*19.4,BZ-106.8+i*19.4,.5,0)))),'orange']]);
P('bed-foam','שכבת בידוד','Insulation layer',{d:[0,1,0],k:10,basis:'est'},[[rbox(-120,120,t-10.5,t-6.62,BZ-120,BZ+120,5,.2),'foam']]);
S('bed-corner-screw','בורג פינה של המשטח','Heatbed corner screw','M4*12',[-1,1].flatMap(a=>[-1,1].map(b=>[[a*110,t-1.8,BZ+b*110],[0,1,0]])),{parent:'heatbed',basis:'photo',specBasis:'est',head:'flat',m:'zinc'});
P('bed-standoff','עמוד תומך למשטח','Bed standoff',{d:[0,-1,0],k:6,basis:'est'},[[tube('y',0,0,5,1.6,t-15,t-5.62,16),'alu']],[-1,1].flatMap(a=>[-1,1].map(b=>T(a*110,0,BZ+b*110))));
const car=CrossSection.union([rect(-137,137,112,152,6),rect(-26,26,-120,112,6),stroke([[-110,BZ-110],[0,BZ-50]],24),stroke([[110,BZ-110],[0,BZ-50]],24),stroke([[-112,130],[0,40]],20),stroke([[112,130],[0,40]],20),circ(-110,BZ-110,12,20),circ(110,BZ-110,12,20)]);
P('bed-carrier','נושא המשטח','Bed carrier frame',{d:[0,0,0],k:0,basis:'photo'},[[ext('y',car,t-23,t-15.02).subtract(ext('y',car.offset(-3,'Miter'),t-26,t-17.6)),'black']]);
P('bed-front-bar','סרגל קדמי עם מידות ההדפסה','Bed front bar',{d:[0,0,1],k:20,basis:'photo'},[[rbox(-137,137,t-21,t-2,152.02,156,2,.4,'z'),'graphite'],[U(...[-104,-92,-80].map(x=>box(x-4,x+4,t-13,t-10,156.02,156.1))),'label']]);
S('bed-front-bar-screw','בורג הסרגל הקדמי','Front bar screw','BT2*5',[-120,0,120].map(x=>[[x,t-18,156],[0,0,1]]),{parent:'bed-front-bar',basis:'est'});
const slF=(s)=>U(rbox(s*144,s*175,t-42,t-14,130,182,4,.8),box(s*137.02,s*145.9,t-32,t-12,114,150)).subtract(U(cyl('y',s*159,143,7.6,0,400,20),cyl('y',s*159,170,9.6,0,400,24)));
P('z-slider-left','גררת Z שמאלית','Z slider, front left',{d:[-1,0,0],k:20,basis:'photo'},[[slF(-1),'black']]); P('z-slider-right','גררת Z ימנית','Z slider, front right',{d:[1,0,0],k:20,basis:'photo'},[[slF(1),'black']]);
P('z-slider-rear','גררת Z אחורית','Z slider, rear',{d:[0,0,-1],k:20,basis:'photo'},[[U(HU(rbox(-15,15,t-42,t-14,-164,-138,4,.6),rbox(2,30,t-42,t-14,-194,-168,4,.6)),box(-22,22,t-31,t-12,-140,-120.02)).subtract(U(cyl('y',0,-150,7.6,0,400,20),cyl('y',16,-180,9.6,0,400,24))),'black']]);
P('z-nut','אום בורג ההנעה','Lead screw nut',{d:[0,-1,0],k:24,basis:'est'},[[U(tube('y',0,0,7.5,4.95,t-46,t-28,22),tube('y',0,0,11,4.95,t-46,t-42.1,26)),'gold']],ZS.map(([x,z])=>T(x,0,z)));
P('z-slider-bearing','מסב ליניארי של ציר Z','Z linear bearing',{d:[0,-1,0],k:22,basis:'est'},linBearing(9.5,5.02,29),ZR.map(([x,z])=>T(x,t-29,z)));
P('z-slider-cap','מכסה גררת Z','Z slider cover',{d:[0,1,0],k:26,basis:'photo'},[[rbox(-15,15,t-13.98,t-10,-13,39,4,.4).subtract(U(cyl('y',0,0,6.4,0,400,20),cyl('y',0,27,5.6,0,400,20),box(-20,-8,0,400,-20,8).add(box(8,20,0,400,-20,8)).intersect(box(0,1,0,1,0,1)))),'black']],[T(-161,0,143),T(161,0,143)].map((m,i)=>mat(m,T(i?-2:2,0,0))));
S('z-slider-screw','בורג גררת Z','Z slider screw','BT3*23',[...[-1,1].flatMap(s=>[[[s*159-10,t-10,157],[0,1,0]],[[s*159+10,t-10,157],[0,1,0]]]),[[14,t-14,-160],[0,1,0]],[[2,t-14,-170],[0,1,0]]],{parent:'z-slider-cap',basis:'est'});
S('bed-screw','בורג המשטח המחומם','Heatbed carrier screw','BT3*8',[[[-14,t-12,-130],[0,1,0]],[[14,t-12,-130],[0,1,0]],...[-1,1].flatMap(s=>[[[s*142,t-12,119],[0,1,0]]])],{parent:'bed-carrier',basis:'est'});
// rear edge: alignment bracket, wiping plate, nozzle offset sensor (as on the manual's picture, left of centre)
P('bed-align','לשונית יישור אחורית','Rear alignment bracket',{d:[0,0,-1],k:18,basis:'photo'},[[U(rbox(-30,30,t-9,t-6.6,-126,-117.02,3,.2),box(-30,-24,t-8,t+3,-119,-117.4),box(24,30,t-8,t+3,-119,-117.4)),'zinc']]);
S('bed-align-screw','בורג לשונית היישור','Alignment bracket screw','M3*4',[[-20,-122.6],[20,-122.6]].map(([x,z])=>[[x,t-6.6,z],[0,1,0]]),{parent:'bed-align',basis:'est',m:'zinc'});
P('nozzle-wipe','לוחית ניקוי נחיר','Nozzle wiping plate',{d:[0,0,-1],k:19,src:['manual']},[[rbox(-84,-34,t-5,t-1.4,-128.6,-117.6,3,.3),'graphite'],[grid('y',-50,-44,4,-126,-120,5,.8,t-1.39,t-.8),'mesh'],[rbox(-78,-71,t-1.39,t-.8,-126,-120,1,.1),'label']]);
P('offset-sensor','חיישן היסט הנחירים','Nozzle offset sensor',{d:[0,1,0],k:19,src:['manual']},[[rbox(-68,-54,t-1.38,t-.6,-127,-119,1,.1),'black'],[tube('y',-61,-123,3,2,t-.58,t-.3,18),'copper']]);
S('nozzle-wipe-screw','בורג לוחית הניקוי','Wiping plate screw','M3*4',[[-81,-123.2],[-38.6,-123.2]].map(([x,z])=>[[x,t-1.4,z],[0,1,0]]),{parent:'nozzle-wipe',basis:'photo',specBasis:'est',m:'zinc'});
P('bed-ntc','חיישן חום של המשטח','Bed temperature sensor',{d:[0,-1,0],k:8,basis:'est'},[[cyl('y',0,BZ,3,t-14.6,t-10.52,14),'ceramic']]);
P('bed-cable','כבל המשטח בשרוול ארוג','Braided bed cable',{d:[0,-1,0],k:28,basis:'photo'},[[path([[-6,t-26,-112],[-12,t-50,-122],[-20,t-80,-146],[-22,t-116,-176],[-4,t-130,-204],[20,t-112,-216],[24,t-100,-218]],4,{n:10}),'braid']]);
P('bed-clamp','תפס כבל המשטח','Bed cable clamp',{d:[0,-1,0],k:26,basis:'est'},[[rbox(-20,8,t-27,t-23.02,-104,-92,2,.3).subtract(cyl('y',-6,-98,2,0,400,10)),'black']]);
S('bed-clamp-screw','בורג תפס הכבל','Cable clamp screw','BT2*5',[[-16,t-27,-98],[4,t-27,-98]].map(p=>[p,[0,-1,0]]),{parent:'bed-clamp',basis:'est'});
