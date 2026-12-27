// H3C toolhead: 2521 extruder drive, FlexFeed idler, ToolLock mechanism, tool holder, part fan. The PrintTool itself is in h3rack.mjs.
import { cs,rect,circ,ext,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { pcb,loc,bearing,canMotor,blower,fan,linBearing } from '../engine/std.mjs';
import { R,flatMotor } from './h2util.mjs';
import { XR } from './h3xy.mjs';
import { HZ } from './h3base.mjs';
const PI=Math.PI, b=(x0,x1,y0,y1,z0,z1)=>box(x0,x1,R+y0,R+y1,z0,z1), rb=(x0,x1,y0,y1,z0,z1,r=1,c=.4,ax='y')=>rbox(x0,x1,R+y0,R+y1,z0,z1,r,c,ax), cz=(x,y,r,z0,z1,n=20)=>cyl('z',x,R+y,r,z0,z1,n), rz=(x0,x1,y0,y1,r)=>rect(x0,x1,R+y0,R+y1,r), ZS=(L,o,k={})=>L.map(([x,y,z])=>[[x,R+y,z],o]);
const F=[0,0,1],K=[0,0,-1];
export default function head3(){
asm('head','ראש ההדפסה'); const A={asm:'head',step:5};
ctx({...A,src:['main','xhead']});
let fr=ext('z',rz(-26,26,-44,44,6),-9,9).subtract(U(...[1,-1].map(s=>cyl('x',R+s*XR,0,6.55,-40,40,28)),b(-40,40,8,23,-7,7),b(-40,40,-23,-8,-7,7),b(-18,18,-60,-36,-3,20),cz(6.4,-11.5,3.2,-20,20,16)));
fr=fr.add(U(b(-20,20,-24,23,-7.2,9),b(-16,16,-44,-34,-9,-3))).subtract(U(cz(6.4,-11.5,3.2,-20,20,16),cyl('x',R-XR,0,6.55,-40,40,28)));
P('head-frame','גוף יצוק של הראש','Toolhead frame',{d:[0,0,0],k:0,basis:'photo'},[fr,'black']);
P('x-bearing','תותב החלקה X','X-axis bearing sleeve',{d:[1,0,0],k:6,src:['main']},linBearing(6.5,4.03,20).map(([g,m])=>[g.rotate([0,0,90]),m]),[1,-1].flatMap(s=>[-15,15].map(x=>T(x,R+s*XR,0))));
for(const [k,he,s] of [['l','שמאלי',-1],['r','ימני',1]]){ const x=(a,c)=>s>0?[a,c]:[-c,-a];
  P('belt-bracket-'+k,'תושבת רצועה '+he,'Belt bracket',{d:[s,0,0],k:10},[U(b(...x(26.1,28.1),-23,23,-8,8),b(...x(28,39),-1.6,1.6,-7,7),b(...x(28,39),22.1,23,-7,7),b(...x(28,39),-23,-22.1,-7,7)),'zinc']);
  P('belt-block-'+k,'בלוק מתיחה '+he,'Belt tension block',{d:[s,0,0],k:12},[[b(...x(29,41),9.2,22,-5,5).subtract(b(...x(28,50),10.8,20.2,-.7,1.5)),'black'],[b(...x(29,41),-22,-9.2,-5,5).subtract(b(...x(28,50),-20.2,-10.8,-.7,1.5)),'black']]);
  S('belt-bracket-screw-'+k,'בורג תושבת הרצועה','Belt bracket screw','M3*8',[[s*28.1,0+6,0],[s*28.1,-6,0],[s*28.1,0,-5.4]].map(([p,y,z],i)=>[[p,R+[5,-5,5][i],[4.6,4.6,-4.6][i]],[s,0,0]]),{parent:'belt-bracket-'+k,specBasis:'est'}); }
// covers
const oS=rz(-28,28,-46,56,9), iS=rz(-25.8,25.8,-43.8,53.8,7), ch=rz(-13.8,13.8,-80,80,1), bs=()=>U(b(-40,40,8,23,-7.5,7.5),b(-40,40,-23,-8,-7.5,7.5),...[1,-1].map(s=>cyl('x',R+s*XR,0,5.2,-60,60,24)));
let fc=soft('z',oS,3,41,0,3).subtract(U(ext('z',iS.subtract(rz(-15.8,15.8,-80,80,1)),0,38.6),ext('z',ch,0,60),bs(),b(-17,-12,-40,36,8,36),b(12,17,-40,36,8,36),b(20,40,-40,-16,17,43),...[-1,1].map(s=>H(b(s*28-4,s*28+4,26,48,30,46),b(s*28-1,s*28+1,24,50,20,46)))));
P('head-front-cover','מכסה קדמי של הראש','Toolhead front cover',{d:[0,0,1],k:40,basis:'doc',src:['kit','main']},[fc,'dark']);
S('head-front-screw','בורג המכסה הקדמי','Front cover screw','BT3*10',ZS([[-21,47,41],[21,47,41],[-21,-38,41]],F),{parent:'head-front-cover',src:['kit'],qtyBasis:'est'});
let rc=soft('z',oS,-60,3,4,0).subtract(U(ext('z',iS,-57.8,10),bs(),cz(0,5,17,-70,-50,40),b(-14,14,-60,-40,-56,-40)));
P('head-rear-cover','מכסה אחורי של הראש','Toolhead rear cover',{d:[0,0,-1],k:40,basis:'doc',src:['kit','main']},[rc.add(U(...[...Array(7)].map((_,i)=>b(-17.5,17.5,-9+i*4.6,-7.4+i*4.6,-59.8,-58.2)))),'dark']);
S('head-rear-screw','בורג המכסה האחורי','Rear cover screw','BT3*10',ZS([[-21,47,-60],[21,47,-60],[-21,-37,-60],[21,-37,-60]],K),{parent:'head-rear-cover',src:['kit'],qtyBasis:'est'});
P('head-top-cover','מכסה עליון של הראש','Toolhead top cover',{d:[0,1,0],k:44,basis:'photo'},[soft('y',rect(-26,26,-52,8,7),R+56.1,R+61,0,2).subtract(U(b(-7,7,50,70,-46,-30))),'dark']);
S('head-casing-screw','בורג מעטפת הראש','Toolhead casing screw','BT1.7*4',[[-22,61,2],[22,61,2],[-22,61,-46],[22,61,-46]].map(([x,y,z])=>[[x,R+y,z],[0,1,0]]),{parent:'head-top-cover',src:['kit'],qtyBasis:'est',head:'pan'});
// boards
ctx({...A,src:['ecb','kit']});
const eh=[[-20,-11],[20,-11],[-20,11],[20,11]], EM=T(0,R+47,-20);
P('ecb','לוח חיבור האקסטרודר','Extruder connection board',{d:[0,1,0],k:30},pcb(46,28,{holes:eh,chips:[[2,0,6,6]],conns:[[-12,-10,6,4,4],[-4,-10,6,4,4],[5,-10,7,4,4],[13,-10,5,4,4],[-12,10,6,4,4],[-3,10,6,4,4],[6,10,6,4,4],[-19.5,0,4,7,4],[19.5,0,4,7,4]],fill:12}),[EM]);
S('ecb-screw','בורג לוח החיבור','Extruder connection board screw','BT1.7*4',loc(EM,eh.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'ecb',head:'pan'});
ctx({...A,src:['xhead','kit']});
P('th-board','לוח TH','TH board',{d:K,k:20},pcb(48,66,{holes:[[-21,-30],[21,-30],[-21,30]],chips:[[-6,-8,10,10],[11,4,7,7],[-14,10,6,6]],conns:[[-10,-29,8,4,4],[2,-29,8,4,4],[21,-10,4,10,4],[21,6,4,10,4],[-21,-8,4,10,4]],caps:[[14,-18,3,4]],fill:24}),[mat(T(0,R+8,-33.4),RX(-PI/2))]);
S('th-board-screw','בורג לוח TH','TH board screw','BT1.7*4',ZS([[-21,-22,-35],[21,-22,-35],[-21,38,-35]],K),{parent:'th-board',head:'pan'});
P('th-shield','מגן מתכת ללוח TH','TH board metal shield',{d:K,k:24},[rb(-18,8,-14,14,-40.4,-39.6,1.5,.1,'z').add(U(b(-18,-17.2,-14,14,-40,-36.8),b(7.2,8,-14,14,-40,-36.8))),'zinc']);
P('usb-c-plug','מחבר USB-C של הראש','Toolhead USB-C plug',{d:[0,1,0],k:50},[[rb(-5,5,40,52,-44,-37.5,1.4,.4),'black'],[path([[0,R+51,-41],[0,R+64,-41],[2,R+76,-42]],2,{n:8}),'black']]);
S('usb-c-screw','בורג מחבר USB-C','USB-C connector screw','M2*5',[[[8,R+43,-35],K]],{parent:'th-board',head:'pan',m:'zinc',specBasis:'est'});
P('chain-post','עמוד לשרשרת הכבלים','Cable chain post',{d:[0,1,0],k:48,basis:'photo'},[U(rb(-6.6,6.6,50,74,-45.6,-30.4,2,.6),rb(-9,14,70,84,-47,-29,3,.8)).subtract(U(cyl('y',0,-41,2.6,R+40,R+90,14),b(-4,20,72.5,82,-45,-31))),'black']);
// part cooling fan with its horseshoe duct
ctx({...A,src:['main','kit']});
const FM=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(1,0,0)).setPosition(0,R+5,-41.5);
blower('part-fan','מאוורר 5015 לקירור החלק','5015 part cooling fan',{...A,src:['main','kit'],d:K,k:28,basis:'doc'},FM,{R:23.5,th:14,w:26,out:12,m:'black',blades:22});
S('part-fan-screw','בורג מאוורר קירור החלק','Part cooling fan screw','BT2*5',ZS([[-22,26,-56],[22,-15,-56]],K),{parent:'part-fan',head:'pan',src:['kit'],qtyBasis:'est',m:'zinc'});
const D=(q)=>U(H(b(-14+q,14-q,-34,-28+(q?3:0),-56+q,-42-q),b(-24+q,24-q,-60+q,-48-q,-46+q,-34-q)),...[-1,1].map(s=>H(b(s*20-4.6+q,s*20+4.6-q,-60+q,-48-q,-44+q,-34),rb(s*20.5-4.6+q,s*20.5+4.6-q,-61+q,-49-q,30,38-q,2,.3))));
P('part-duct','תעלת אוויר בצורת פרסה','Part cooling air duct',{d:[0,-1,0],k:26,basis:'doc'},[D(0).subtract(D(1.4)).subtract(U(b(-15.4,-13,-60,-53,12,34),b(13,15.4,-60,-53,12,34))),'black']);
S('part-duct-screw','בורג תעלת האוויר','Air duct screw','BT2*5',[[[-22,R-60,-40],[0,-1,0]],[[22,R-60,-40],[0,-1,0]]],{parent:'part-duct',head:'pan',basis:'est'});
// hotend fan on the right side
fan('hotend-fan','מאוורר ההוטאנד','Hotend cooling fan',{...A,src:['main'],d:[1,0,0],k:30,basis:'doc'},mat(T(28.2,R-28,30),RZ(-PI/2)),{size:26,th:8,blades:7,m:'black',mr:'dark'});
S('hotend-fan-screw','בורג מאוורר ההוטאנד','Hotend fan screw','M2*10',[[[36.2,R-17.4,19.4],[1,0,0]],[[36.2,R-38.6,40.6],[1,0,0]]],{parent:'hotend-fan',m:'zinc',head:'pan',specBasis:'est'});
// camera, sensors
P('toolhead-camera','מצלמת הראש','Toolhead camera',{d:[-1,0,0],k:30,src:['main','kit']},[[rb(-45,-31.6,-62,-42,-4,14,2,.6,'z').add(b(-32,-28.1,-46,-40,-2,10)),'black'],[cyl('y',-38.3,5,3.4,R-63.4,R-61.99,18),'glass']]);
S('toolhead-camera-screw','בורג מצלמת הראש','Toolhead camera screw','BT2*5',[[[-32,R-43,0],[-1,0,0]],[[-32,R-43,8],[-1,0,0]]],{parent:'toolhead-camera',head:'pan',src:['kit'],qtyBasis:'est'});
// ---------------- tool holder and lock
ctx({...A,src:['lock','kit','main']});
let th=ext('z',rz(-13.4,13.4,-52,-27,2),9.02,12).subtract(b(-7,7,-34,-20,5,20)).add(U(b(-13.4,13.4,-52,-48.6,11.9,37),b(-13.4,-8.6,-37.4,-34.4,11.9,34),b(8.6,13.4,-37.4,-34.4,11.9,34),cyl('y',-11,30,2.3,R-49,R-34.4,16),cyl('y',11,30,2.3,R-49,R-34.4,16))).subtract(U(cone('y',0,HZ,9,7.6,R-60,R-48,28),b(-7.4,7.4,-60,-40,HZ,50)));
P('tool-holder','תושבת כלי עם חריץ קוני','Tool holder with conical slot',{d:[0,-1,.6],k:20},[th,'steel']);
S('tool-holder-screw','בורג תושבת הכלי','Tool holder screw','M3*5',ZS([[-10,-44.6,12],[10,-44.6,12],[-10,-30.4,12],[10,-30.4,12]],F),{parent:'tool-holder',src:['kit','lock']});
flatMotor('lock-motor','מנוע ToolLock 2012','2012 ToolLock motor',{...A,src:['lock'],d:K,k:8,basis:'doc'},mat(T(-15,R-26,-10),RX(PI/2)),{r:10,len:12,shaft:22,sr:1,pinion:[19.4,22,3,12]});
P('lock-gears','גלגלי הפחתה לנעילה','Lock reduction gears',{d:F,k:8,basis:'est'},[U(gear('z',-8.4,R-30,4.6,18,9.6,12,1,.6),gear('z',-8.4,R-30,2.4,10,11.9,14.6,1,.5)),'cream']);
P('lock-pin','פין נעילה משונן','Locking pin with rack',{d:F,k:14},[U(b(-10,10,-25,-21.4,14.8,18),b(-5.8,-2.4,-38,-21.6,14.8,17.4),...[...Array(8)].map((_,i)=>b(-6.8,-5.7,-37+i*1.9,-36+i*1.9,14.8,17.4)),...[-7,7].map(x=>H(b(x-2.4,x+2.4,-23.4,-20.4,17.9,18.2),b(x-1.6,x+1.6,-22.8,-21,23,24)))),'steel']);
S('lock-pin-screw','בורג פין הנעילה (כסוף)','Locking pin screw (silver)','M2*5',ZS([[0,-23.2,18]],F),{parent:'lock-pin',m:'zinc',specBasis:'est'}); S('lock-pin-screw-b','בורג פין הנעילה (שחור)','Locking pin screw (black)','M2.5*6',ZS([[4,-23.2,18]],F),{parent:'lock-pin',specBasis:'est'});
P('lock-spring','קפיץ ToolLock','ToolLock spring',{d:[0,-1,0],k:12},[spring('y',9.5,13,2.2,.45,R-24.6,R-17.2,4),'zinc']);
S('lock-spring-screw','בורג ארוך של קפיץ הנעילה','ToolLock spring screw','M2*16',[[[9.5,R-26,13],[0,-1,0]]],{parent:null,d:[0,-1,0],k:14,specBasis:'est'});
S('lock-motor-screw','בורג מנוע הנעילה','ToolLock motor screw','M2*4',ZS([[-22,-20,9],[-22,-32,9]],F),{parent:null,basis:'est'});
P('lock-hall','חיישן הול לנעילה','Lock Hall sensor',{d:[-1,0,0],k:16,basis:'photo'},[[b(-13.6,-12.4,-30,-22,12.6,18),'pcb'],[b(-12.39,-11.6,-27,-24,14,17),'chip']]);
ctx({...A,src:['main']});
P('dock-align-sensor','חיישן יישור למתלה','Dock alignment sensor',{d:F,k:18},[[rb(-6,6,-20.4,-16.8,13,14.4,.6,.1,'z'),'pcb'],[b(-2.4,2.4,-19.8,-17.4,14.42,15.6),'chip']]);
P('tool-reader','קורא הכלי','Tool reader',{d:F,k:18},[[rb(-9,9,24,36,14,15.6,1,.1,'z'),'pcb'],[U(...[...Array(6)].map((_,i)=>cz(-6.2+i*2.5,30,.7,15.62,19.6,8))),'gold'],[b(-8,8,26.6,33.4,15.61,17.4),'black']]);
P('tool-inpos-hall','חיישן כלי במקום','Tool in-position Hall sensor',{d:F,k:19},[[b(-4,4,12,16,16,17.2),'pcb'],[b(-1.6,1.6,12.6,15.4,17.21,18.4),'chip']]);
P('clump-sensor','חיישן גוש פילמנט','Clumping detection sensor',{d:[0,-1,0],k:30},[[b(-9,9,-56.4,-55,9,17),'pcb'],[U(b(-6,-3,-55,-53.8,10,14),b(2,6,-55,-54,10,14)),'chip']]);
P('eddy-coil','סליל זרמי ערבולת','Eddy current coil',{d:[0,-1,0],k:32,src:['xhead','kit']},[[tube('y',0,HZ,12,9.4,R-54,R-52.2,30).subtract(b(-9,9,-60,-40,HZ+4,60)),'copper'],[U(b(-12.6,-9,-54.2,-52.1,10,24),b(9,12.6,-54.2,-52.1,10,24)),'zinc']]);
S('eddy-screw','בורג לוחית הסליל','Eddy spring plate screw','M2*4',[[[-10.8,R-54.2,13],[0,-1,0]],[[10.8,R-54.2,13],[0,-1,0]]],{parent:'eddy-coil',head:'pan',src:['kit'],qtyBasis:'est',m:'zinc'});
// ---------------- extruder
asm('ext','הנעת הפילמנט'); const E={asm:'ext',step:5};
ctx({...E,src:['servo2521']});
const GX=6.6,GY=-11.5,IX=-5.6;
canMotor('ext-motor','מנוע סרוו 2521 של האקסטרודר','2521 extruder servo motor',{...E,src:['servo2521','kit'],d:K,k:4,basis:'doc'},mat(T(GX,R+GY,-9.4),RX(PI/2)),{r:12.4,len:21,shaft:45,sr:2,m:'black'});
P('ext-motor-fins','צלעות קירור למנוע','Motor cooling fins',{d:K,k:9,basis:'photo'},[U(...[...Array(6)].map((_,i)=>tube('z',GX,R+GY,14,12.5,-28.6+i*3,-27.4+i*3,36))),'black']);
S('ext-motor-screw','בורג מנוע האקסטרודר','Extruder motor screw','M2*4',[0,1,2].map(i=>{const a=PI/2+i*2*PI/3;return [[GX+8*Math.cos(a),R+GY+8*Math.sin(a),-7.2],F];}),{parent:null,d:F,k:3,src:['servo2521','kit'],m:'zinc'});
P('ext-bearing','מסב ציר ההנעה','Drive shaft bearing',{d:[0,0,0],k:0},bearing(5,2.02,3),[mat(T(GX,R+GY,9.4),RX(PI/2))]);
P('ext-bearing-plate','לוחית קיבוע המסב','Bearing retaining plate',{d:F,k:8,basis:'photo'},[rb(GX-9,GX+9,GY-7,GY+7,12.6,14.2,3,.2,'z').subtract(cz(GX,GY,2.6,0,30,16)),'zinc']);
S('ext-bearing-screw','בורג המסב עם דסקית קפיצית','Bearing screw with spring washer','M2*4',ZS([[GX+6.4,GY+4.6,14.7]],F),{parent:'ext-bearing-plate',m:'zinc'});
P('ext-washer','דסקית קפיצית','Spring washer',{d:F,k:9,parent:'ext-bearing-plate',basis:'doc'},[tube('z',GX+6.4,R+GY+4.6,1.9,1.1,14.21,14.6,12),'zinc']);
P('ext-gear','גלגל הנעה','Extruder drive gear',{d:F,k:14,src:['main','servo2521']},[U(gear('z',GX,R+GY,5.8,26,26.4,33.6,2.02,.5),tube('z',GX,R+GY,4.4,2.02,17,26.5,20)),'steel']);
S('ext-gear-screw','בורג קיבוע הגלגל','Drive gear set screw','M3*4',[[[GX+4.3,R+GY,21],[1,0,0]]],{parent:'ext-gear',head:'grub',basis:'est'});
ctx({...E,src:['main']});
P('idler-arm','זרוע לחיצה','FlexFeed idler arm',{d:[-1,0,.5],k:14},[U(H(cz(-17,7,3.6,17,21.4,18),cz(IX,GY,4,17,21.4,18)),H(cz(-17,7,3.6,17,21.4,18),cz(-14,20,2.8,17,21.4,16))).subtract(U(cz(-17,7,1.55,0,40,12),cz(IX,GY,1.5,0,40,12))),'black']);
P('idler-wheel','גלגל לחיצה ומד מרחק','Idler and odometer wheel',{d:[-1,0,1],k:18},[[gear('z',IX,R+GY,5.5,24,26.4,33.6,1.55,.5),'steel'],[tube('z',IX,R+GY,4,1.55,22,26.3,18),'magnet']]);
P('idler-pin','ציר גלגל הלחיצה','Idler wheel pin',{d:[-1,0,1],k:20,basis:'est'},[cz(IX,GY,1.5,17.2,34.6,12),'steel']);
P('odometer-hall','חיישן הול למד המרחק','Odometer Hall sensor',{d:[-1,0,0],k:22},[[b(-13,-11.6,-16,-8,21.6,28),'pcb'],[b(-11.59,-10.9,-13.6,-10.4,23,26),'chip']]);
S('idler-arm-screw','בורג ציר הזרוע','Idler arm pivot screw','M3*16',ZS([[-17,7,21.6]],F),{parent:'idler-arm',basis:'est'});
flatMotor('flex-motor','מנוע FlexFeed 2012','2012 FlexFeed motor',{...E,src:['main','lock'],d:[.6,1,0],k:10,basis:'doc'},mat(T(9,R+25,-8),RX(PI/2)),{r:10,len:12,shaft:24,sr:1,pinion:[20,23,2.8,12]});
S('flex-motor-screw','בורג מנוע FlexFeed','FlexFeed motor screw','M2*4',ZS([[2,33,9],[16,33,9]],F),{parent:null,src:['kit'],qtyBasis:'est',m:'zinc'});
P('flex-gears','גלגלי הפחתה FlexFeed','FlexFeed reduction gears',{d:F,k:16,basis:'est'},[U(gear('z',-.4,R+26,7,26,12,14.2,1,.6),gear('z',-.4,R+26,2.8,11,14.1,18,1,.5)),'cream']);
P('flex-cam','פיקת FlexFeed','FlexFeed idler cam',{d:F,k:18,src:['kit','main']},[[gear('z',-9.6,R+26,6.4,24,15,17.4,1.5,.5),'black'],[H(cz(-9.6,26,3,17.41,22,18),cz(-11.8,23,2,17.41,22,14)),'steel']]);
P('flex-spring','קפיץ הזרוע','Idler arm spring',{d:[-1,0,0],k:16,basis:'est'},[spring('x',R+14,19,2.2,.45,-24.6,-15,5),'zinc']);
P('flex-cover','מכסה גלגלי FlexFeed','FlexFeed gear cover',{d:F,k:24,basis:'photo'},[rb(-13,13,35.6,47,14,24,2,.6,'z').subtract(rb(-11,11,34,45,12,22,1,0,'z')),'black']);
S('flex-cover-screw','בורג מכסה FlexFeed','FlexFeed cover screw','M2*6',ZS([[-10.5,42,24],[10.5,42,24],[-10.5,45,24],[10.5,45,24]].slice(0,2),F),{parent:'flex-cover',basis:'est'});
// cutter push handle on the head
P('cutter-handle','ידית החותך בראש','Toolhead cutter handle',{d:[1,0,0],k:20},[[H(cz(20,38,3.4,20,26,18),cz(25,20,2.6,20,26,14)).add(H(cz(25,20,2.6,20,26,14),b(11.8,14,17,21,20,26))).subtract(cz(20,38,1.55,0,60,12)),'black'],[cz(23.4,26,1.6,26.02,27.4,12),'magnet']]);
P('cutter-spring','קפיץ ידית החותך','Cutter handle spring',{d:[1,0,0],k:22,basis:'est'},[spring('z',20,R+38,2.6,.4,26.4,30.4,3),'zinc']);
S('cutter-handle-screw','בורג ידית החותך','Cutter handle screw','M3*10',ZS([[20,38,30.8]],F),{parent:'cutter-handle',basis:'est'});
P('cutter-hall','חיישן חיתוך','Cutter Hall sensor',{d:[1,0,0],k:16},[[b(17,26,24,30,16,17.4),'pcb'],[b(22,25,25.4,28,17.41,18.4),'chip']]);
P('ext-fpc','כבל שטוח של האקסטרודר','Extruder FPC',{d:[0,1,0],k:26,basis:'photo'},[U(b(-4,4,31,46,11,11.4),b(-4,4,45.6,46,-8,11.4)),'orange']);
}
