// H3C body: top frame and boards, screen, panels, door, liners with the two adaptive airflow units, electronics, purge, rear panel, cable chain.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { pcb,slots,loc,cable,fan,blower,psu,canMotor } from '../engine/std.mjs';
import { R,HX,ZF,ZB,at } from './h2util.mjs';
import { word } from './letters.mjs';
import { YA3,YB3,TX3,TOPY } from './h3base.mjs';
const PI=Math.PI, F=[0,0,1],K=[0,0,-1],UP=[0,1,0];
const BACK=(x,y,z)=>mat(T(x,y,z),RX(-PI/2));
const TP=617.4;                                           // top edge of the white panels
export function body3(){
// =============== top frame ===============
asm('top','מסגרת עליונה ומסך'); const A={asm:'top'};
ctx({...A,step:12,src:['kit','unbox']});
const tO=rect(-242.4,242.4,ZB+5,ZF-14,32,28), tI=rect(-203,203,-206,236,10,18);
let tf=ext('y',tO.subtract(tI),611,615.9).add(ext('y',tI.offset(2,'Round',2,20).subtract(tI),547,611.2)).add(ext('y',tO.subtract(rect(-239.8,239.8,ZB+7.6,ZF-16.6,29.6,28)),584,611.2));
tf=tf.subtract(U(box(-206,-200,566,606,-150,40),box(200,206,566,606,-120,30),box(-206,-200,553,562,-170,170),box(200,206,553,562,-170,170),slots('z',0,575,1,60,8,1,-260,-200)));
tf=tf.add(U(...[-1,1].flatMap(s=>[-1,1].map(t=>tube('y',s*222,t*(t>0?216:222),10,4.1,560,611.1,20))),...[...Array(8)].map((_,i)=>box(-141+i*40-.8,-141+i*40+.8,556,611.1,-246,-207.8)),...[...Array(7)].flatMap((_,i)=>[1,-1].map(s=>box(Math.min(s*205,s*239.9),Math.max(s*205,s*239.9),570,611.1,-165+i*60-.8,-165+i*60+.8))),...[-1,1].map(s=>box(Math.min(s*203,s*231),Math.max(s*203,s*231),547,549,-190,190)))).subtract(U(...[-1,1].flatMap(s=>[-1,1].map(t=>cyl('y',s*222,t*(t>0?216:222),4.05,590,630,18)))));
P('top-frame','מסגרת עליונה','Enclosure top frame',{d:[0,0,0],k:0},[tf,'black']);
S('top-frame-screw','בורג המסגרת העליונה','Enclosure top frame screw','ST3*4.5',[-1,1].flatMap(s=>[-140,-50,50,140].map(z=>[[s*218,547,z],[0,-1,0]])),{parent:'top-frame',d:[0,-1,0],k:2,src:['kit'],qtyBasis:'est',head:'pan'});
P('top-foam','ספוג איטום עליון','Top foam seal',{d:UP,k:3,basis:'photo',src:['main']},[ext('y',tO.offset(-3,'Round',2,24).subtract(CrossSection.union([tI.offset(3,'Round',2,16),...[-1,1].flatMap(s=>[-1,1].map(t=>circ(s*222,t*(t>0?216:222),6,16)))])),616,617.2),'foam']);
ctx({...A,step:13,src:['main','kit']});
P('led-board','לוח נורות התא','Chamber LED board',{d:[1,0,0],local:true,k:6,basis:'photo'},[[box(208.4,209.6,553,562,-165,165),'pcb'],[U(...[...Array(16)].map((_,i)=>box(207.2,208.38,555.6,559,-153+i*20,-150+i*20))),'yellow']],[T(0,0,0),RY(PI)]);
P('led-guide','מוביל אור','LED light guide',{d:[-1,0,0],local:true,k:4,src:['main','kit']},[rbox(202.2,206.6,553.2,561.8,-168,168,1.2,.3,'x'),'label'],[T(0,0,0),RY(PI)]);
S('led-guide-screw','בורג מוביל האור','Light guide screw','BT2*5',[1,-1].flatMap(s=>[-176,176].map(z=>[[s*203,558,z],[-s,0,0]])),{parent:'led-guide',head:'pan',src:['kit'],qtyBasis:'est'});
const AP=mat(T(-236,586,-55),RZ(-PI/2)), aph=[[-19,-62],[19,-62],[-19,62],[19,62]];
P('ap-board','לוח AP','AP board',{d:[1,0,0],k:6},pcb(46,132,{chips:[[8,24,10,12],[-12,28,8,10],[12,-24,8,8]],conns:[[0,-55,18,5,6],[0,54,14,5,6],[17,-38,5,14,6],[-18,2,5,12,6]],holes:aph,fill:24}),[AP]);
P('ap-heatsink','גוף קירור שחור ללוח AP','AP board heat sink',{d:[1,0,0],k:9,basis:'photo',src:['auxl']},[U(box(-13,13,3.4,6,-30,14),...[...Array(8)].map((_,i)=>box(-13+i*3.5,-11.4+i*3.5,6,16,-30,14))),'black'],[AP]);
S('ap-board-screw','בורג לוח AP','AP board screw','BT2*5',loc(AP,aph.map(([x,z])=>[[x,1.6,z],UP])),{parent:'ap-board',head:'pan',src:['kit'],qtyBasis:'est'});
const RC=mat(T(236,586,-45),RZ(PI/2)), rch=[[-17,-46],[17,-46],[-17,46],[17,46]];
P('rack-board','לוח בקרה של המתלה','SwapTek rack control board',{d:[-1,0,0],k:6,src:['kit','rack']},pcb(42,100,{chips:[[0,-6,9,9],[-10,18,6,6]],conns:[[-8,-40,10,5,5],[8,-40,10,5,5],[-8,39,10,5,5],[8,39,8,5,5]],caps:[[10,18,4,9]],holes:rch,fill:16}),[RC]);
S('rack-board-screw','בורג לוח המתלה','Rack control board screw','BT2*5',loc(RC,rch.map(([x,z])=>[[x,1.6,z],UP])),{parent:'rack-board',head:'pan',qtyBasis:'est'});
P('wifi-antenna','אנטנת Wi-Fi','Wi-Fi antenna',{d:[1,0,0],k:5,basis:'est'},[[box(-238.6,-237.4,572,604,60,104),'pcb'],[path([[-236,588,62],[-232,592,40],[-228,596,14]],.8,{n:6}),'black']]);
P('live-camera','מצלמת תא','Live view camera',{d:[1,-.4,0],k:16,src:['main']},[[rbox(-201.6,-186,549,567,166,186,3,.8),'black'],[cyl('z',-193,557,4.2,162,166.2,20),'glass']]);
S('live-camera-screw','בורג מצלמת התא','Live view camera screw','M3*6',[[[-197,567,180],UP],[[-190,567,180],UP]],{parent:'live-camera',basis:'est'});
// front cover and screen
ctx({...A,step:17,src:['main','kit']});
const LB=word('H3C',9.6,1.5), fS=rect(-205.6,205.6,546,TP,3);
let fc=ext('z',fS,249.4,252.4).add(ext('z',fS.subtract(rect(-203,203,548.6,TP-2.6,2)),241,249.5)).add(U(box(-198,198,TP-9,TP-7.4,241,249.6),...[-150,-60,30,120].map(x=>box(x-.8,x+.8,548,TP-2,242,249.6)))).subtract(U(rbox(-150,-88,568,600,246,256,2,0,'z'),rbox(-42,-27,574,581,240,256,1.4,0,'z')));
P('front-cover','מכסה קדמי לבן','White front cover',{d:F,k:10},[[fc,'body'],[U(ext('z',LB.translate([193-LB.width,585]),252.41,252.7),box(193-LB.width-30,193-LB.width-7,591.6,593.6,252.41,252.7),box(193-LB.width-30,193-LB.width-14,586,588,252.41,252.7)),'chip']]);
S('front-cover-screw-a','בורג המכסה הקדמי 1-2','Front cover screw (no. 1/2)','BT3*8',[[[-160,TP-7.4,245],UP],[[160,TP-7.4,245],UP]],{parent:'front-cover',src:['kit'],qtyBasis:'est',head:'pan',d:UP,k:12}); S('front-cover-screw-b','בורג המכסה הקדמי 3-4','Front cover screw (no. 3/4)','ST3*6',[[[-190,548.6,245],[0,1,0]],[[190,548.6,245],[0,1,0]]],{parent:'front-cover',src:['kit'],qtyBasis:'est',head:'pan',d:K,k:11});
P('usb-board','לוח USB','USB board',{d:K,k:6,src:['kit','main']},[[box(-48,-21,582.2,583.8,214+22,248),'pcb'],[rbox(-41.4,-27.6,574.6,580.6,238.6,249,.8,.2).subtract(box(-40.2,-28.8,575.6,579.6,240,252)),'zinc']]);
S('usb-board-screw','בורג לוח USB','USB board screw','BT2*5',[[[-45,583.8,241],UP],[[-24,583.8,241],UP]],{parent:'usb-board',head:'pan',src:['kit'],qtyBasis:'est'});
ctx({...A,step:18,src:['main','unbox']});
const sx0=-190,sx1=-50,sy0=552,sy1=638;
P('screen-hinge','ציר המסך','Screen hinge',{d:F,k:14,src:['unbox']},[U(rbox(-146,-92,570,598,249,253.6,2,.3,'z'),cyl('x',596,254,2.4,-142,-96,14)),'dark']);
P('screen-back','גב המסך','Screen back housing',{d:F,k:16},[rbox(sx0,sx1,sy0,sy1,255,260.6,7,1,'z').subtract(rbox(sx0+2,sx1-2,sy0+2,sy1-2,257,262,5,0,'z')),'white']);
P('screen-board','לוח המסך','Screen board',{d:F,k:17,basis:'est'},[[box(-160,-80,566,624,257.1,258.4),'pcb'],[U(box(-150,-136,580,594,258.41,259.6),box(-110,-92,604,612,258.41,260)),'chip']]);
P('screen-glass','מסך מגע 5 אינץ׳','5-inch touchscreen',{d:F,k:18},[[rbox(sx0+1.2,sx1-1.2,sy0+1.2,sy1-1.2,260.7,262.4,6,.4,'z'),'glass']]);
S('screen-screw','בורג ציר המסך','Screen hinge screw','M2.5*4',[[-138,582],[-100,582]].map(([x,y])=>[[x,y,253.6],F]),{parent:'screen-hinge',basis:'est',head:'pan'});
P('screen-cable','כבל המסך','Screen cable',{d:K,k:8,src:['unbox']},[path([[-119,584,251],[-119,590,244],[-150,600,240],[-206,602,232],[-226,598,200],[-230,592,110],[-230,590,20]],1.5,{n:6}),'black']);
// =============== panels, door ===============
asm('shell','מעטפת ודלת');
ctx({asm:'shell',step:16,src:['kit','main']});
const oS=rect(-HX,HX,ZB+2,ZF-2,38,28), iS=rect(-HX+2.4,HX-2.4,ZB+4.4,ZF-4.4,35.6,28), WZ=[-216,150], WY=[424,568];
const pan=()=>ext('y',oS.subtract(iS).intersect(CrossSection.union([rect(-260,-206,-270,270)])),34,TP).subtract(ext('x',rect(WZ[0]+9,WZ[1]-9,WY[0]+9,WY[1]-9,10),-260,-200)).subtract(ext('x',rect(WZ[0]-.6,WZ[1]+.6,WY[0]-.6,WY[1]+.6,12),-260,-244.6)).add(U(...[90,190,350].flatMap(y=>[box(-243.8,-240.8,y-1,y+1,-200,200)]),...[-120,0,120].map(z=>box(-243.8,-240.8,60,340,z-1,z+1))));
P('panel-left','פאנל צד שמאלי','Left side panel',{d:[-1,0,0],k:2},[pan(),'body']); P('panel-right','פאנל צד ימני','Right side panel',{d:[1,0,0],k:2},[pan().mirror([1,0,0]),'body']);
const wS=rect(WZ[0],WZ[1],WY[0],WY[1],12), vs=slots('x',WZ[1]-46,WY[1]-24,6,22,4.4,7.6,-260,-200,true);
const wn=(s)=>{ const g=ext('x',wS,-246.4,-244.7).subtract(vs); return s>0?g.mirror([1,0,0]):g; }, vf=(s)=>{ const g=ext('x',rect(WZ[1]-73,WZ[1]-19,WY[1]-39,WY[1]-9,3),-244.6,-243).subtract(vs); return s>0?g.mirror([1,0,0]):g; };
for(const [k,he,s] of [['l','שמאלי',-1],['r','ימני',1]]){
  P('side-window-'+k,'חלון צד '+he,'Side window',{d:[s,0,0],k:6},[wn(s),'smoke']);
  P('side-window-vent-'+k,'מסגרת פתחי אוורור '+he,'Side window vent frame',{d:[s,0,0],k:5,basis:'photo'},[vf(s),'black']);
  S('side-window-screw-'+k,'בורג חלון הצד','Side window screw','M3*5',[[WZ[0]+7,WY[0]+7],[WZ[1]-7,WY[0]+7],[WZ[0]+7,WY[1]-7],[WZ[1]-7,WY[1]-7]].map(([z,y])=>[[s*246.4,y,z],[s,0,0]]),{parent:'side-window-'+k,src:['kit'],head:'pan'});
  S('panel-screw-'+k,'בורג פאנל צד '+he,'Side panel screw','BT3*6',[-150,-50,50,150].map(z=>[[s*230,594,z],[-s,0,0]]),{d:[-s,0,0],k:1,parent:null,src:['kit'],qtyBasis:'est',head:'pan'});
  S('panel-screw-st-'+k,'בורג פאנל צד לפח','Side panel sheet screw','ST3*4.5',[120,260,420].map(y=>[[s*205.5,y,240],[-s,0,0]]),{d:[-s,0,0],k:1,parent:null,src:['kit'],qtyBasis:'est',head:'pan'}); 
  P('door-seal-'+k,'פס איטום '+he,'Door seal strip',{d:F,k:4,basis:'est'},[rbox(s*200-3,s*200+3,76,440,241,246.5,1.4,.4),'rubber']); }
ctx({asm:'shell',step:17,src:['main','kit']});
const dS=rect(-205,205,43,543,9), hs=[[-197,530],[-183,530],[-197,64],[-183,64]];
P('door-glass','דלת זכוכית קדמית','Front glass door',{d:F,k:10},[ext('z',dS.subtract(CrossSection.union(hs.map(([x,y])=>circ(x,y,2.6,14)))),247.6,251.2),'smoke']);
P('door-frame','מסגרת מודפסת של הדלת','Door printed border',{d:F,k:12,basis:'photo'},[ext('z',dS.subtract(rect(-190,190,58,528,6)),251.22,251.6),'black']);
S('door-screw','בורג דלת','Front door screw','M3*3',hs.map(([x,y])=>[[x,y,252.6],F]),{parent:'door-glass',head:'pan',basis:'est'});
P('hinge-leaf','כנף ציר הדלת','Door hinge leaf',{d:F,k:6,basis:'photo'},[U(rbox(-206,-176,-8,8,244.4,247.5,1.4,.3,'z'),cyl('y',-206.4,246.4,2.6,-10,10,14)).subtract(cyl('y',-206.4,246.4,1.25,-20,20,10)),'zinc'],[T(0,530,0),T(0,64,0)]);
P('hinge-pin','פין ציר','Hinge pin',{d:UP,k:8,basis:'est'},[cyl('y',-206.4,246.4,1.2,-11,11,10),'steel'],[T(0,530,0),T(0,64,0)]);
P('hinge-base','בסיס ציר הדלת','Hinge base',{d:F,k:5,basis:'photo'},[rbox(-226,-209.4,-8,8,240,244.4,1.4,.3,'z').add(box(-211,-206.6,-8,-3,242,247)).subtract(cyl('y',-206.4,246.4,1.3,-20,20,10)),'steel'],[T(0,530,0),T(0,64,0)]);
S('hinge-screw','בורג ציר','Hinge screw','M3*6',[530,64].flatMap(y=>[-222,-215].map((x,i)=>[[x,y+(i?4:-4),244.4],F])),{parent:'hinge-base',head:'pan',basis:'est'});
P('door-magnet','מגנט דלת','Door magnet',{d:F,k:8,basis:'est'},[rbox(186,196,-9,9,243.8,247.4,1,.3,'z'),'magnet'],[T(0,520,0),T(0,75,0)]);
P('door-handle','ידית הדלת','Front door handle',{d:F,k:16,basis:'photo'},[H(box(191,201,246,340,251.6,252.6),rbox(193,199,252,334,254.6,257,1,.4,'z')),'black']);
}
// =============== liners, air, electronics ===============
export function inside3(){
asm('air','אוורור, חימום וסינון'); const A={asm:'air'};
// wall liner section (x,y), right side
const wl=cs([[228,50],[199,50],[196,60],[196,330],[212,404],[212,452],[228,452]]);
const wall=(z0,z1)=>ext('z',wl,z0,z1).subtract(ext('z',wl.offset(-2.2,'Round',2,16).add(rect(222,232,52.2,449.8)),z0+2.2,z1-2.2)).subtract(U(...[...Array(4)].map((_,i)=>box(205,216,438,446,z0+18+i*52,z0+64+i*52)),...[...Array(13)].map((_,i)=>box(190,204,64+i*7,67.8+i*7,z1-44,z1+4))));
const gz=[[-120,350],[36,350],[-120,120],[36,120]];
const grom=(id,s,step)=>P(id,'טבעת גומי למאוורר','Rubber grommet',{d:[-s,0,0],k:20,step,src:['airr','auxl']},[tube('x',0,0,4.6,2.2,-3,3,18),'rubber'],gz.map(([z,y])=>T(s*203.4,y>300?300:160,z>0?z-8:z+30)));
// ---- right unit
ctx({...A,step:9,src:['airr','main']});
P('wall-right','דופן פנימית ימנית','Right inner liner',{d:[0,0,0],k:0},[wall(-164,90).subtract(U(...[...Array(13)].map((_,i)=>box(190,204,64+i*7,67.8+i*7,-150,-92)))),'dark']);
S('wall-right-screw','בורג יחידת האוויר הימנית','Right airflow assembly screw','BT3*6',[[-140,350],[70,350],[-120,120],[60,170],[-150,240],[78,300],[-30,360]].map(([z,y])=>[[y>330?200.4:196,y,z],[-1,0,0]]),{parent:null,d:[-1,0,0],k:3,src:['airr','kit'],head:'pan'});
blower('air-right-fan','מאוורר היחידה הימנית','Right airflow fan',{...A,step:9,src:['airr','main'],d:[1,0,0],k:10,basis:'doc'},mat(T(204,230,-46),RZ(-PI/2)),{R:50,th:20,w:46,out:34,m:'black',blades:24});
grom('air-right-grommet',1,9);
P('air-right-heater','גוף חימום ימני','Right chamber heater',{d:[1,0,0],k:14},[[U(...[...Array(22)].map((_,i)=>box(206,220,120+i*3.6,120.7+i*3.6,20,76))),'alu'],[U(...[0,1,2].map(i=>box(205.4,220.6,118,200,28+i*18,31+i*18))),'zinc'],[U(box(205,221,112,117.8,18,78),box(205,221,200.2,206,18,78)),'black']]);
P('air-right-damper','מדף מיתוג ימני','Right airflow damper',{d:[1,0,0],k:16},[U(rbox(207,209,300,336,-90,60,1,.2,'x'),cyl('z',208,300,2.6,-96,66,14)).subtract(cyl('z',208,300,1.2,-100,70,10)),'black']);
P('air-right-gear','גלגלי המדף','Damper gears',{d:[1,0,0],k:18},[U(gear('z',208,300,8,26,67,70,1.2,1),gear('z',219,309.5,6.6,20,67,70,1.6,1)),'cream']);
canMotor('air-right-motor','מנוע המדף הימני','Damper motor',{...A,step:9,src:['airr'],d:[1,0,.3],k:20,basis:'doc'},mat(T(219,309.5,66),RX(PI/2)),{r:7.6,len:18,shaft:4.4,sr:1.5,m:'zinc'});
P('air-right-board','לוח חיישן המדף','Damper gear board',{d:[1,0,0],k:22,src:['airr','kit']},[[box(224,225.4,288,320,40,64),'pcb'],[box(222.4,223.9,300,308,46,54),'chip'],[box(219,223.9,290,296,46,58),'cream']]);
S('air-right-board-screw','בורג לוח המדף','Damper board screw','BT2*5',[[[225.4,292,43],[1,0,0]],[[225.4,316,61],[1,0,0]]],{parent:'air-right-board',head:'pan',basis:'est'});
P('air-right-cable','כבל היחידה הימנית','Right unit cable',{d:[1,0,0],k:24,basis:'est'},cable([[221,294,44],[224,276,0],[224,150,-120],[218,90,-190],[206,84,-222]],1.8));
// ---- left auxiliary fan
ctx({...A,step:10,src:['auxl','main']});
P('wall-left','דופן פנימית שמאלית עם תעלת אוויר','Left liner with fan duct',{d:[-1,0,0],k:2},[wall(-164,90).mirror([1,0,0]),'dark']);
S('wall-left-screw','בורג תעלת המאוורר השמאלי','Left fan duct screw','BT3*6',[[-150,240],[78,300]].map(([z,y])=>[[-196,y,z],[1,0,0]]),{parent:null,d:[1,0,0],k:5,src:['auxl','kit'],head:'pan'});
blower('aux-fan','מאוורר עזר שמאלי','Left auxiliary part cooling fan',{...A,step:10,src:['auxl','main'],d:[-1,0,0],k:12,basis:'doc'},mat(T(-204,230,-46),RY(PI),RZ(-PI/2)),{R:50,th:20,w:46,out:34,m:'black',blades:24});
P('aux-grommet','טבעת גומי שמאלית','Rubber grommet (left)',{d:[1,0,0],k:8},[tube('x',0,0,4.6,2.2,-3,3,18),'rubber'],gz.map(([z,y])=>T(-203.4,y>300?300:160,z>0?z-8:z+30)));
P('aux-soft-screw','בורג רך למאוורר העזר','Fan mounting soft pin',{d:[1,0,0],k:9,basis:'photo'},[U(cyl('x',0,0,2,-8,6,12),cyl('x',0,0,4,6,7.6,14)),'rubber'],gz.map(([z,y])=>T(-205.4,y>300?300:160,z>0?z-8:z+30)));
P('aux-cable','כבל מאוורר העזר','Auxiliary fan cable',{d:[-1,0,0],k:20,basis:'est'},cable([[-224,262,-20],[-224,300,-60],[-224,380,-150],[-216,440,-214],[-120,452,-236],[60,452,-238]],1.6));
// ---- rear unit, behind the left rear liner
ctx({...A,step:8,src:['main']});
const prof=(x0,x1,t=0)=>ext('x',cs([[-226,50+t],[-172-t,50+t],[-172-t,436-t],[-184,455-t],[-226,455-t]]),x0,x1);
const rear=()=>prof(27,205).subtract(prof(29.2,202.8,2.2)).subtract(box(29.2,202.8,52.2,452.8,-230,-205));
P('rear-left','דופן אחורית שמאלית','Rear liner (left)',{d:F,k:2},[rear().mirror([1,0,0]).subtract(U(rbox(-172,-72,268,426,-180,-160,4,0,'z'),...[...Array(18)].map((_,i)=>rbox(-172+i*6,-168.4+i*6,66,106,-190,-160,1.4,0,'z')))),'dark']);
P('filter-grille','מכסה מסנן האוויר','Air filter cover',{d:F,k:10},[rbox(-171.4,-72.6,268.6,425.4,-176,-170.4,4,.8,'z').subtract(U(rbox(-169,-75,271,423,-178,-172.4,3,0,'z'),...[...Array(21)].map((_,i)=>rbox(-166+i*4.4,-163.4+i*4.4,276,418,-190,-160,1,0,'z')))).add(U(box(-168,-76,322,324,-174,-170.8),box(-168,-76,370,372,-174,-170.8))),'black']);
P('filter-pack','מסנן אוויר','Chamber air filter',{d:F,k:6},[[box(-168,-76,272,422,-186,-179.2),'foam'],[ext('y',cs([...Array(31)].map((_,i)=>[-168+i*3.066,i%2?-194:-186.8]).concat([...Array(31)].map((_,j)=>{const i=30-j;return [-168+i*3.066,(i%2?-194:-186.8)-.7];}))),272,422),'label'],[box(-168,-76,272,422,-179,-176.4),'white']]);
fan('rear-fan','מאוורר היחידה האחורית','Rear airflow fan',{...A,step:8,src:['main','back'],d:K,k:12,basis:'doc'},mat(T(-122,346,-199),RX(-PI/2)),{size:112,th:24,blades:9,m:'black',mr:'dark'});
P('rear-duct','תעלת פח אחורית','Rear air module plate',{d:K,k:22,src:['back']},[ext('z',rect(-200,-30,56,450,4),-232,-230.4).add(ext('z',rect(-200,-30,56,450,4).subtract(rect(-198.4,-31.6,57.6,448.4,3)),-230.5,-206)).subtract(U(cyl('z',-122,346,52,-240,-226,44),rbox(-170,-60,70,196,-240,-226,4,0,'z'))),'zinc']);
P('rear-heater','גוף חימום אחורי','Rear chamber heater',{d:K,k:14},[[U(...[...Array(24)].map((_,i)=>box(-168+i*4.2,-167.3+i*4.2,74,190,-200,-184))),'alu'],[U(...[0,1,2].map(i=>box(-170,-66,92+i*32,96+i*32,-200.6,-183.4))),'zinc'],[U(box(-180,-170.2,72,192,-201,-183),box(-65.8,-56,72,192,-201,-183)),'black']]);
P('rear-damper','מדף מיתוג אחורי','Rear airflow damper',{d:K,k:26},[U(rbox(-176,-68,292,400,-236.6,-235,2,.2,'z'),cyl('x',400,-235.8,2.4,-184,-62,12),...[-150,-122,-94].map(x=>box(x-1,x+1,296,396,-238.4,-236.5))),'black']);
P('rear-damper-gear','גלגל המדף האחורי','Rear damper gear',{d:K,k:28,basis:'photo'},[U(gear('x',400,-235.8,9,28,-189,-185,1.2,1),gear('x',414,-240,5.4,18,-189,-185,1.5,1)),'cream']);
canMotor('rear-damper-motor','מנוע המדף האחורי','Rear damper motor',{...A,step:8,src:['back'],d:[-.4,0,-1],k:30,basis:'photo'},mat(T(-184.4,414,-240),RZ(PI/2)),{r:7,len:16,shaft:4.8,sr:1.4,m:'zinc'});
S('rear-duct-screw','בורג מודול האוויר','Rear air module screw','BT3*8',[[-194,440],[-36,440],[-194,240],[-36,240],[-194,62],[-36,62]].map(([x,y])=>[[x,y,-232],K]),{parent:'rear-duct',basis:'photo',specBasis:'est'});
S('rear-left-screw','בורג הדופן האחורית השמאלית','Rear liner screw (left)','BT3*6',[[-190,250],[-44,250],[-120,446]].map(([x,y])=>[[x,y,y>440?-177.6:-172],F]),{parent:null,d:F,k:4,src:['kit'],qtyBasis:'est',head:'pan'});
// =============== electronics ===============
asm('elec','אלקטרוניקה ודופן ימנית'); const E={asm:'elec'};
ctx({...E,step:6,src:['main','back']});
P('rear-right','דופן אחורית ימנית','Rear liner (right)',{d:[0,0,0],k:0},[rear().subtract(U(box(40,122,400,470,-215,-140))).add(U(ext('z',rect(28,204,52,452,2),-218,-215.6),...[120,200,260].map(y=>box(29,203,y-.8,y+.8,-215.7,-173)),...[70,115,160].map(x=>box(x-.8,x+.8,52,398,-215.7,-173)))).subtract(U(box(38,124,398,470,-240,-140),box(54,108,286,402,-240,-205),box(152,170,150,206,-240,-184))),'dark']);
S('rear-right-screw','בורג הדופן האחורית הימנית','Rear liner screw (right)','BT3*6',[[190,300],[40,300],[190,90],[40,90]].map(([x,y])=>[[x,y,-172],F]),{parent:null,d:F,k:3,src:['kit'],qtyBasis:'est',head:'pan'});
const mh=[[-39,-55],[39,-55],[-39,55],[39,55],[-39,0],[39,0]], MB=BACK(158,388,-222);
P('mc-board','לוח בקרת תנועה MC','Motion control (MC) board',{d:K,k:6},pcb(86,118,{holes:mh,chips:[[-6,-12,13,13],[16,-30,9,9],[-22,12,8,8],[10,10,7,7]],conns:[[-26,-48,10,5,6],[-10,-48,10,5,6],[6,-48,10,5,6],[22,-48,10,5,6],[36,-24,5,12,6],[-36,-26,5,12,6],[-36,26,5,14,6],[36,24,5,14,6]],blacks:[[-22,50,10,6,8],[-4,50,10,6,8],[14,50,10,6,8]],caps:[[26,36,5,12],[14,32,4,10],[-24,-26,3,7]],fill:40}),[MB]);
P('mc-heatsink','גוף קירור של לוח MC','MC board heat sink',{d:K,k:9,basis:'est'},[U(box(-22,10,3.4,5.4,18,40),...[...Array(7)].map((_,i)=>box(-22,10,5.3,13,18+i*3.4,19.4+i*3.4))),'alu'],[MB]);
S('mc-board-screw','בורג לוח MC','MC board screw','BT2*5',loc(MB,mh.map(([x,z])=>[[x,1.6,z],UP])),{parent:'mc-board',head:'pan',basis:'est'});
const AM=BACK(158,297,-222), ah=[[-36,-20],[36,-20],[-36,20],[36,20]];
P('ac-board','לוח AC','AC board',{d:K,k:6,src:['back']},pcb(80,50,{holes:ah,conns:[[-20,-18,12,7,8],[4,-18,12,7,8]],blacks:[[-12,18,16,8,10],[14,18,18,8,10]],tall:[[-14,0,14,16,14],[10,0,12,10,12]],caps:[[28,-6,5,14]],fill:12}),[AM]);
S('ac-board-screw','בורג לוח AC','AC board screw','BT2*5',loc(AM,ah.map(([x,z])=>[[x,1.6,z],UP])),{parent:'ac-board',head:'pan',basis:'est'});
ctx({...E,step:7,src:['back','main']});
psu('psu','ספק כוח','Power supply',{...E,step:7,src:['back','main'],d:K,k:20,basis:'doc'},mat(T(100,160,-219),RX(-PI/2),RY(PI)),{w:102,d:190,h:29,spec:'M3*5'});
S('psu-screw','בורג ספק הכוח','Power supply screw','M3*6',[[54,238],[146,238],[54,84],[146,84]].map(([x,y])=>[[x,y,-222],K]),{parent:'psu',basis:'est',d:K,k:24});
fan('psu-fan','מאוורר ספק הכוח','Power supply cooling fan',{...E,step:7,src:['main','kit'],d:[1,0,-.3],k:26,basis:'doc'},mat(T(154,178,-211),RZ(-PI/2)),{size:50,th:15,blades:7,m:'black',mr:'dark'});
S('psu-fan-screw','בורג מאוורר הספק','PSU fan screw','ST3*4.5',[[1,1],[-1,-1]].map(([a,b])=>[[169,178+a*20.5,-211+b*20.5],[1,0,0]]),{parent:'psu-fan',src:['kit'],qtyBasis:'est',head:'pan'});
P('power-socket','שקע חשמל ומפסק','Power socket with switch',{d:K,k:20,src:['back']},[[rbox(174,204,64,116,-257,-254.2,3,.6,'z').add(rbox(177,201,68,112,-254.3,-228,2,.5,'z')).subtract(U(rbox(180,198,71,87,-260,-238,3,0,'z'),box(180.4,197.6,93.4,108.6,-260,-246))),'black'],[U(box(187.8,190.2,74,80,-252,-238),box(183,184.8,77,83,-252,-238),box(193.2,195,77,83,-252,-238)),'zinc'],[H(box(181,197,94,101,-257.6,-246.5),box(181,197,101,108,-255,-246.5)),'dark']]);
S('power-socket-screw','בורג שקע החשמל','Power socket screw','BT2.3*7',[[[189,121,-254],K]],{parent:'power-socket',src:['back','kit'],head:'pan'});
P('mains-wires','חוטי מתח','Mains wires',{d:[0,-1,-.3],k:32,basis:'photo'},[[path([[186,72,-236],[168,58,-240],[130,58,-240],[116,68,-240]],1.6,{n:7}),'coilwire'],[path([[192,72,-236],[172,54,-243],[126,54,-243],[104,68,-240]],1.6,{n:7}),'blue'],[path([[182,72,-234],[164,62,-236],[134,62,-236],[126,68,-240]],1.6,{n:7}),'yellow']]);
P('dc-wires','חוטי 24V','24 V wires',{d:[0,-1,-.3],k:34,basis:'est'},[[path([[80,68,-238],[60,54,-238],[34,70,-236],[34,240,-236],[60,272,-236],[122,350,-230]],1.6,{n:7}),'red'],[path([[88,68,-238],[60,50,-242],[30,68,-240],[30,244,-240],[56,276,-240],[122,342,-230]],1.6,{n:7}),'chip']]);
P('loom','צמת כבלים ללוח AP','MC to AP cable pack',{d:K,k:36,basis:'est'},[path([[124,440,-232],[90,462,-238],[0,470,-232],[-120,474,-230],[-206,520,-226],[-228,566,-190],[-230,580,-128]],2.4,{n:8}),'braid']);
// purge
ctx({...E,step:10,src:['main','kit']});
let ch=H(box(48,112,396,404,-216,-172),box(58,104,288,296,-256,-216)).subtract(H(box(50,110,398,412,-214,-174),box(60,102,280,298,-260,-219)));
P('purge-chute','מגלשת פסולת','Purge chute',{d:K,k:12},[ch.subtract(box(60.4,101.6,290,392,-262,-250)),'black']);
S('purge-chute-screw','בורג המגלשה','Purge chute screw','BT2.3*7',[[[81,408,-254],K],[[81,280,-254],K]],{parent:null,d:K,k:40,src:['back','kit'],head:'pan'});
let pw=rbox(42,120,405,462,-192,-148,5,1.4,'x').subtract(U(rbox(44.4,117.6,402,460,-189.6,-150.4,4,0,'x'),box(80,115,430,470,-178,-151),box(47,74,430,470,-178,-151))).add(box(75.6,78.4,406,461.6,-190,-149));
P('purge-wiper','מכלול ניקוי נחיר','Purge wiper',{d:[0,.6,1],k:10},[pw,'dark']);
S('purge-wiper-screw','בורג מכלול הניקוי','Purge wiper screw','BT3*6',[[50,462,-185],[112,462,-185]].map(p=>[p,UP]),{parent:'purge-wiper',src:['kit'],qtyBasis:'est',head:'pan'});
P('wiper-pad','רפידת ניקוי הנחיר','Nozzle wiping pad',{d:[0,.6,1],k:16},[[U(rbox(50,71,440,452,-174,-154,2,.4),...[0,1,2,3].map(i=>box(52+i*4.6,54.6+i*4.6,451.8,460,-172,-156))),'orange'],[box(49,72,436,439.8,-176,-152),'black']]);
P('purge-push','לוחית דוחפת ולוחית איסוף','Purge push and receiving plates',{d:[0,.6,1],k:15},[box(82,113,430,433,-177,-153).add(U(box(110.6,113,430,452,-174,-156),box(82,84.4,430,448,-174,-156))),'black']);
P('purge-lever','ידית כתומה של מנגנון הפינוי','Purge lever',{d:[0,.6,1],k:18,basis:'photo'},[U(rbox(88,95,446,470,-184,-179,1.6,.4),cyl('z',91.5,471,4,-185,-178,14),rbox(98,108,436,440,-184,-172,1,.3)),'orange']);
// =============== rear panel ===============
asm('back','פאנל אחורי וכבלים'); ctx({asm:'back',step:16,src:['back','main','kit']});
let rp=ext('z',rect(-211,211,43,611,4),-254,-252.2).subtract(U(rbox(56.6,105.4,286,398,-260,-240,5,0,'z'),grid('z',58,146,10,150,238,10,3.6,-260,-245,6),grid('z',-176,-68,12,312,384,8,3.6,-260,-245,6),box(172.6,205.4,62.6,117.6,-260,-240),rbox(-104,-54,290,390,-260,-240,5,0,'z'),...[1,-1].map(s=>{ const y=s>0?YA3:YB3,x=s*TX3; return U(ext('z',stad([x,y-6],[x,y+6],2.6),-260,-240),cyl('z',x,y+13,3.6,-260,-240,14),cyl('z',x,y-13,3.6,-260,-240,14)); })));
rp=rp.add(U(box(-211,211,43,45.6,-253,-248),box(-211,211,608.4,611,-253,-248),box(-3,3,120,280,-252.3,-250.6)));
P('rear-panel','פאנל אחורי','Rear panel',{d:[0,0,0],k:0},[rp,'black']);
S('rear-panel-screw-st','בורג לפח בפאנל האחורי','Rear panel sheet-metal screw','ST3*4.5',[1,-1].flatMap(s=>[[201,595],[199,464],[199,352],[199,228],[199,58+66]].map(([x,y])=>[[s*x,y,-254],K])),{parent:'rear-panel',m:'zinc',head:'pan',src:['back','kit']});
S('rear-panel-screw-bt','בורג לפלסטיק בפאנל האחורי','Rear panel plastic screw','BT2.3*7',[[-101,595],[0,595],[101,595],[-26,365],[26,365],[-26,180],[26,180],[-176,396],[-68,300]].map(([x,y])=>[[x,y,-254],K]),{parent:'rear-panel',head:'pan',src:['back','kit']});
P('port-cover','לוחית החיבורים האחורית','Rear connector plate',{d:K,k:8,src:['back']},[ext('z',rect(-103.4,-54.6,290.6,389.4,5),-255.4,-253).add(rbox(-100,-58,294,386,-253.1,-238,4,.4,'z').subtract(rbox(-98,-60,296,384,-253.6,-240,3,0,'z'))).subtract(U(rbox(-98,-60,296,384,-260,-240,3,0,'z'),cyl('y',-79,-248,4.4,380,400,16))),'black']);
S('port-cover-screw','בורג לוחית החיבורים','Rear connector plate screw','BT2.3*7',[[-98,372],[-60,372]].map(([x,y])=>[[x,y-1,-255.4],K]),{parent:'port-cover',head:'pan',src:['back']});
P('port-tube','מחבר פילמנט חיצוני','External filament inlet',{d:K,k:12,basis:'photo'},[[tube('y',-79,-248,4.2,2.1,352,386,16),'orange'],[tube('y',-79,-248,3,2.05,310,352,14),'ptfe']]);
P('port-6pin','שקע 6 פינים','6-pin port',{d:K,k:10,src:['back']},[rbox(-70,-61,306,322,-252,-241,1,.3,'z').subtract(U(...[0,1,2].flatMap(j=>[0,1].map(i=>box(-69+i*4,-66+i*4,307.4+j*4.8,310.6+j*4.8,-254,-243))))),'dark'],[T(0,0,0),T(0,24,0)]);
P('spool-bracket','תושבת מחזיק גליל','External spool holder bracket',{d:K,k:14,src:['kit','back']},[rbox(-9,9,-24,24,-259,-254.1,3,.6,'z').add(box(-6,6,-18,18,-262.4,-258)).subtract(box(-3.2,3.2,-15,16,-264,-256.4)),'black'],[T(-150,440,0),T(150,440,0)]);
S('spool-bracket-screw','בורג תושבת הגליל','Spool holder bracket screw','ST3*8',[-150,150].flatMap(x=>[21.4,-21.4].map(d=>[[x,440+d,-259],K])),{parent:'spool-bracket',src:['kit','back'],head:'pan'});
// cable chain to the head
ctx({asm:'back',step:13,src:['xhead','main']});
const CH=[[172,578,-195],[150,578,-195],[96,578,-194],[36,578,-186],[-30,578,-168],[-58,578,-124],[-50,578,-78],[-34,578,-52],[-14,578,-40]];
const crv=new THREE.CatmullRomCurve3(CH.map(p=>new THREE.Vector3(...p)),false,'centripetal'), nL=40, Ms=[...Array(nL)].map((_,i)=>{ const u=(i+.5)/nL,p=crv.getPointAt(u),t=crv.getTangentAt(u); return mat(T(p.x,p.y,p.z),RY(-Math.atan2(t.z,t.x))); }), pt=crv.getLength()/nL;
P('cable-chain','חוליה בשרשרת הכבלים','Cable chain link',{d:UP,k:20,parent:null},[U(box(-pt/2+.2,pt/2-.2,-6,6,-6,-4.8),box(-pt/2+.2,pt/2-.2,-6,6,4.8,6),box(-pt/2+1.6,pt/2-2.6,-6,-4.8,-5,5),box(-pt/2+1.6,pt/2-2.6,4.8,6,-5,5)),'black'],Ms);
P('chain-bracket','תושבת השרשרת','Cable chain bracket',{d:UP,k:18,basis:'photo'},[rbox(162,188,569,587,-205.5,-186,2,.5).subtract(box(158,186,571.4,584.6,-203,-187.6)),'black']);
S('chain-bracket-screw','בורג תושבת השרשרת','Chain bracket screw','BT3*8',[[[168,569,-196],[0,-1,0]],[[182,569,-196],[0,-1,0]]],{parent:'chain-bracket',basis:'est',d:[0,-1,0],k:19});
P('usb-c-cable','כבל USB-C לראש','USB-C cable to the toolhead',{d:UP,k:24,src:['xhead','ecb']},[path([[196,540,-216],[190,572,-198],...[...Array(12)].map((_,i)=>{const p=crv.getPointAt(i/11);return [p.x,p.y,p.z];}),[2,576,-41]],2,{n:8}),'braid']);
}
