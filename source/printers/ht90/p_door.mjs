import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,sph,path,T,RX,RY,RZ,mat,CrossSection,THREE } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { pcb,cable } from '../../engine/std.mjs';
import { inst,mir,bx,word,honey } from '../../shared/xl/util.mjs';
import { PI,H0,H1,FLOOR,CEIL,DR,DZ,arcZ,band,nrm,onWall } from './g.mjs';
asm('door','דלת הזזה');
ctx({asm:'door',step:15,src:['door','hepa','shop']});
const B=FLOOR+3,Tp=1037, XB=202, half=CrossSection.union;
const win=(m)=>cs([[-172+m,B-20],[-172+m,B-10]]), poly=(p)=>cs(p);
// openings of the black print, seen from the front
const main=cs([[-172,926],[-164,934],[164,934],[172,926],[172,752],[158,734],[158,474],[172,452],[172,170],[164,163],[104,163],[74,203],[66,207],[-66,207],[-74,203],[-104,163],[-164,163],[-172,170],[-172,452],[-158,474],[-158,734],[-172,752]]);
const low=cs([[-118,B-9],[-118,B+16],[-108,B+28],[108,B+28],[118,B+16],[118,B-9]]);
const back=(g)=>g.intersect(box(-400,400,0,1200,0,400));
const pane=ext('y',band(297,DR,XB,60),B,Tp).subtract(U(ext('z',U2([circ(-184,470,5,16),circ(184,470,5,16),rect(-9,9,176,196,1),circ(-24,186,1.8,10),circ(24,186,1.8,10),...mir(s=>circ(s*184,B+26,1.8,10)),...mir(s=>circ(s*184,B+8,1.8,10))]),100,400)));
function U2(a){ return CrossSection.union(a); }
P('door-pane','לוח דלת שקוף','Clear door panel',{d:[0,0,0],k:0,basis:'doc'},[[pane,'clear']]);
const skin=ext('y',band(DR+.03,DR+.6,XB,60),B,Tp).subtract(U(ext('z',main,100,400),ext('z',low,100,400),ext('z',U2([circ(-184,470,5,16),circ(184,470,5,16),rect(-9,9,176,196,1)]),100,400)));
P('door-print','הדפסה שחורה על הדלת','Black door print',{d:[0,0,1],k:10,parent:'door-pane',basis:'photo'},[[skin,'black']]);
const onDoor=(sec,r0,r1)=>ext('z',sec,0,400).intersect(ext('y',band(r0,r1,XB,60),B,Tp));
const brand=word('PRUSA',15,3), pro=(()=>{ const w=word('PRO',15,3); return w; })(), ht=word('HT90',14,2.4), W=brand.width;
P('door-lettering','כיתוב על הדלת','Door lettering',{d:[0,0,1],k:14,parent:'door-pane',basis:'photo'},[[onDoor(U2([brand.translate([-178,961]),rect(120,178,956,981,4).subtract(ht.translate([149-ht.width/2,961.6]))]),DR+.62,DR+.9),'label'],[onDoor(pro.translate([-178+W+8,961]),DR+.62,DR+.9),'uigreen']]);
// handle: green body, lever, two black inserts, spring rod
const hx=66; const HB=soft('z',H2(),0,20,.1,5); function H2(){ return stad([-52,186],[52,186],14,32); }
const bend=(x)=>arcZ(x)-DR-DZ; // sag against the middle
const hz=DR+DZ;
const body=H(...[-1,1].map(s=>ext('z',circ(s*52,186,14,32),bend(66)-0,bend(66)+16)),ext('z',rect(-52,52,174,198,6),0.1,20));
P('handle','ידית ירוקה','Green handle',{d:[0,0,1],k:30,basis:'doc'},[[body.translate([0,0,hz]).subtract(U(cyl('y',0,DZ,DR+.65,150,220,120),box(-26,26,177,192,hz+4,hz+30),box(-9,9,176,196,hz-10,hz+12),...mir(s=>cyl('z',s*24,186,1.4,hz-9,hz+9,10)),...[-36,36].map(q=>box(q-5.1,q+5.1,180.8,191.2,hz-10,hz+1.4)))),'uigreen']]);
P('handle-lever','ידית לחיצה','Handle lever',{d:[0,.4,1],k:34,parent:'handle',basis:'doc'},[[U(H(box(-25,25,187,191.6,hz+4.2,hz+19),box(-25,25,178,180,hz+4.2,hz+9)),box(-8,8,180,186,hz-8,hz+5),box(-8,8,186,196,hz-9,hz-6.2)),'uigreen']]);
P('handle-insert','חלק הידוק שחור בידית','Black handle insert',{d:[0,0,-1],k:32,parent:'handle',basis:'doc'},[[rbox(-5,5,181,191,hz+1.4,hz+3.9,1,.2,'z'),'black']],[T(-36,0,-2.6),T(36,0,-2.6)]);
S('handle-screw','בורג הידית','Handle screw','M3*12',mir(s=>[[s*24,186,hz-4.4],[0,0,-1]]),{parent:'handle',m:'zinc',basis:'doc',specBasis:'doc'});
P('spring-rod','מוט קפיצי','Spring rod',{d:[0,.4,-1],k:20,basis:'doc'},[[path([...Array(15)].map((_,i)=>{ const x=-189+i*27; return [x,B+17+ (1-(x/189)**2)*63,arcZ(x,289)]; }),1.2,{n:8,seg:40}),'steel']]);
P('spring-guide','מוביל המוט הקפיצי','Spring guide',{d:[0,-.2,-1],k:24,basis:'doc'},[[box(-9,9,-19,19,-15,-3.2).subtract(U(cyl('x',0,-8,1.5,-20,20,10),...mir(s=>cyl('z',0,s*9,1.4,-20,0,10)))),'black']],mir(s=>mat(T(s*184,B+17,arcZ(184,299.6)),RY(s*Math.asin(184/300)))));
P('spring-pad','פלטת הברגים של המוביל','Spring guide pad',{d:[0,0,1],k:26,parent:'spring-guide',basis:'doc'},[[cham('z',stad([0,-9],[0,9],5.6,20),.5,3,0,.8),'black']],mir(s=>mat(T(s*184,B+17,arcZ(184,300)),RY(s*Math.asin(184/300)))));
S('spring-guide-screw','בורג מוביל המוט','Spring guide screw','M3*12',mir(s=>s).flatMap(s=>{ const a=s*Math.asin(184/300),n=[Math.sin(a),0,Math.cos(a)]; return [-9,9].map(q=>[[s*184+n[0]*2.6,B+17+q,arcZ(184,300)+n[2]*2.6],n]); }),{parent:'spring-pad',head:'pan',basis:'doc',specBasis:'doc'});
P('door-stopper','מעצור פתיחת הדלת','Door opening stopper',{d:[0,0,1],k:28,basis:'doc'},[[U(cham('z',circ(0,0,9,28),.1,4,0,.8),cyl('z',0,0,4.6,-10,.2,18),box(-6.6,6.6,-2,2,-10,-6)).subtract(box(-5,5,-.8,.8,2.6,5)),'black']],mir(s=>mat(T(s*184,470,arcZ(184,300)),RY(s*Math.asin(184/300)))));
P('door-felt','רפידת החלקה לדלת','Door glide pad',{d:[0,0,-1],k:22,basis:'photo'},[[box(-5,5,-17,17,-4.6,-3.9),'black']],[190+60,880].flatMap(y=>mir(s=>mat(T(s*192,y,arcZ(192,299.8)),RY(s*Math.asin(192/300))))));
// ---------------- control panel
asm('lcd','לוח מסך ולחצן חירום');
ctx({asm:'lcd',step:16,src:['lcd','book','shop']});
const x0=151,x1=276,yb=510,yt=694,z1=262,z0=236, xm=(x0+x1)/2,ym=(yb+yt)/2;
P('lcd-holder','מחזיק המסך','Screen holder',{d:[0,0,0],k:0,basis:'doc'},[[U(rbox(224,264,545,676,196,z0-.1,3,.6,'z'),rbox(214,226,548,672,196,199,1,.3,'z')).subtract(U(rbox(228,260,549,672,199,z0+3,2,0,'z'),cyl('z',244,664,1.8,150,202,10),cyl('z',244,558,1.8,150,202,10),box(210,230,600,630,199.2,214))),'pblack']]);
S('lcd-holder-screw','בורג מחזיק המסך','Screen holder screw','M4*12',[[244,664,199],[244,558,199]].map(p=>[p,[0,0,1]]),{parent:'lcd-holder',basis:'est',specBasis:'est',head:'pan'});
P('lcd-housing','גוף המסך','Screen housing',{d:[0,0,1],k:20,basis:'photo'},[[rbox(x0,x1,yb,yt,z0,z1,9,1.2,'z').subtract(U(rbox(x0+3,x1-3,yb+3,yt-3,z0+3,z1+2,7,0,'z'),rbox(228,260,549,672,z0-3,z0+5,2,0,'z'),box(x1-5,x1+3,534,549,z0+9,z0+15.5))),'pblack']]);
S('lcd-housing-screw','בורג לוח המסך','Screen panel screw','M3*18',[[264,580,212],[264,640,212]].map(p=>[p,[1,0,0]]),{parent:'lcd-holder',basis:'doc',specBasis:'doc'});
P('lcd-frame','מסגרת קדמית','Front bezel',{d:[0,0,1],k:34,parent:'lcd-housing',basis:'photo'},[[rbox(x0+3.2,x1-3.2,yb+3.2,yt-3.2,z1-3,z1+.8,7,.6,'z').subtract(box(xm-49,xm+49,ym-80,ym+80,z1-9,z1+5)),'black']]);
P('lcd-panel','מסך מגע 7 אינץ׳','7-inch touch display',{d:[0,0,1],k:30,parent:'lcd-housing',basis:'doc'},[[box(xm-49.8,xm+49.8,ym-81,ym+81,z1-8.4,z1-3.1),'glass'],[ui(),'uigrey'],[U(ic(circ(xm,0,4.4,20),1),ic(circ(xm+27,0,4.4,20),0),ic(circ(xm,0,4.4,20),0)),'orange'],[ext('z',U2([word('PRUSA',6).translate([xm-43,ym-2]),word('HT90',5.4).translate([xm+24,ym-1.7])]),z1-3.08,z1-2.7),'label'],[ext('z',word('PRO',6).translate([xm-9,ym-2]),z1-3.08,z1-2.7),'uigreen']]);
function ic(sec,row){ return ext('z',sec.translate([0,ym-23-(1-row)*29]),z1-2.68,z1-2.4); }
function ui(){ return ext('z',U2([0,1,2].flatMap(i=>[0,1].map(j=>rect(xm-39+i*27,xm-15+i*27,ym-36-j*29,ym-12-j*29,2)))),z1-3.08,z1-2.7); }
P('lcd-board','לוח בקר המסך','Screen controller board',{d:[0,0,-1],k:24,parent:'lcd-housing',basis:'doc'},pcb(92,150,{holes:[[-41,-70],[41,-70],[-41,70],[41,70]],blacks:[[30,60,18,14,8],[-30,40,14,16,9]],tall:[[-10,62,16,14,6],[10,62,9,8,4]],chips:[[0,0,14,14],[-20,-30,10,8]],fill:22,seed:57}).map(b=>b),[mat(T(xm-6,ym,z1-9),RX(-PI/2))]);
S('lcd-board-screw','בורג לוח המסך האלקטרוני','Screen board screw','M2.5*6',[[-41,-70],[41,-70],[-41,70],[41,70]].map(([x,z])=>[[xm-6+x,ym+z,z1-10.6],[0,0,-1]]),{parent:'lcd-board',basis:'est',specBasis:'est'});
P('estop-housing','בית לחצן החירום','Emergency stop housing',{d:[0,1,0],k:26,parent:'lcd-housing',basis:'photo'},[[H(cyl('z',206,714,19,206,z0+2,32),box(187,225,692,695,206,z0+2)).add(box(188,224,yt-1,696,z0+1,z0+4)).subtract(U(cyl('z',206,714,11,190,z0+9,24),cyl('z',206,714,16.6,203,z0-3,28))),'pblack']]);
P('estop-button','לחצן חירום אדום','Emergency stop button',{d:[0,.4,1],k:38,parent:'estop-housing',basis:'doc'},[[U(cham('z',circ(206,714,16.2,36),z0+12,z0+25,1,3),cyl('z',206,714,8,z0-1,z0+12.5,20)),'red'],[tube('z',206,714,15,11.2,z0+2.1,z0+6,32),'yellow'],[U(...[0,120,240].map(a=>ext('z',circ(0,0,10,28).subtract(circ(0,0,8.4,28)).intersect(cs([[0,0],[20,0],[8,19]])).rotate(a).translate([206,714]),z0+25.01,z0+25.3))),'label']]);
P('estop-contact','מגע לחצן החירום','Emergency stop contact',{d:[0,.6,-1],k:36,parent:'estop-housing',basis:'est'},[[rbox(196,216,703,725,208,z0-4,2,.4,'z'),'black'],[U(...mir(s=>box(206+s*6-1,206+s*6+1,710,718,204,208.2))),'zinc']]);
P('status-lamp','נורית מצב','Status lamp',{d:[0,-1,.6],k:32,parent:'lcd-housing',basis:'doc'},[[rbox(160,186,yb-9,yb-.1,z0+3,z1-4,3,.8,'z'),'label'],[box(164,182,yb-.05,yb+2.8,z0+7,z1-9),'uigreen']]);
P('power-button','לחצן הפעלה','Power button',{d:[0,-1,0],k:33,parent:'lcd-housing',src:['book'],basis:'doc'},[[U(cyl('y',212,z0+12,5,yb-3,yb-.05,20),cyl('y',212,z0+12,3,yb-.1,yb+7,14)),'alu']]);
P('usb-port','שקע USB בצד המסך','USB port on the side',{d:[1,0,0],k:30,parent:'lcd-housing',basis:'doc'},[[rbox(x1-16,x1-2.4,534.4,548.6,z0+9.3,z0+15.2,.5,.2,'x').subtract(box(x1-14,x1,535.8,547.2,z0+10.6,z0+13.9)),'zinc'],[box(x1-13.8,x1-3.4,536.4,546.6,z0+10.7,z0+12),'black']]);
P('usb-stick','כונן USB','USB stick',{d:[1,0,0],k:36,parent:'usb-port',src:['book','shop'],basis:'doc'},[[rbox(x1+2,x1+24,533,550,z0+7.6,z0+17,2,.8,'x'),'uigreen'],[box(x1-3.2,x1+2.05,536.2,546.8,z0+12.1,z0+13.8),'zinc']]);
P('lcd-cables','כבלי HDMI ו-USB-C','HDMI and USB-C cables',{d:[.4,.6,-.6],k:26,basis:'doc'},[cable([[236,634,z0+10],[238,606,z0+6],[238,590,222],[230,612,208],[214,614,206]],3,'black',10),cable([[246,634,z0+10],[250,596,z0+4],[246,580,220],[236,616,212],[214,618,209]],2.4,'black',10),[rbox(230,243,634,656,z0+5,z0+14,2,.6),'blue'],cable([[252,570,z0+8],[252,584,226],[240,620,214],[214,622,206]],1.4,'green',8)]);
P('filament-sensor','חיישן פילמנט','Filament sensor',{d:[1,-.6,0],k:40,basis:'doc'},[[H(cyl('x',yb-4,z0+2,8,254,270,20),cyl('x',yb-36,z0+20,8,255,269,20)).add(box(256,268,yb-6,yb-.1,z0+1,z0+9)).subtract(H(cyl('x',yb-8,z0+4,2.2,240,253.9,8),cyl('x',yb-30,z0+17,2.2,240,253.9,8))),'pblack']]);
const sd=new THREE.Vector3(0,32,-18).normalize();
P('sensor-magnet','טבעת מגנטית לצינורית','Magnetic tube ring',{d:[0,1,-.6],k:44,parent:'filament-sensor',basis:'doc'},[[tube('y',0,0,6.4,2.2,1,10,20),'black'],[tube('y',0,0,5,2.3,-.6,.98,18),'zinc'],[tube('y',0,0,4,2.2,10,11.6,16),'blue']],[mat(T(262,yb+1,z0-9.4),new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),sd)))]);
P('ptfe-out','צינורית פילמנט חיצונית','Outer filament tube',{d:[1,.3,-.2],k:46,basis:'doc'},[[path([[268.6,640.2,23.5],[300,640,40],[322,612,96],[312,570,166],[278,536,212],[264,yb+12,z0-15]],2,{n:8}),'ptfe']]);
P('ptfe-stub','צינורית כניסה','Inlet tube stub',{d:[0,-1,.5],k:46,parent:'filament-sensor',basis:'doc'},[[path([[262,yb-37,z0+27],[262,yb-46,z0+32]],2,{n:8,curve:false}),'ptfe'],[path([[262,yb-41,z0+29.2],[262,yb-43.4,z0+30.6]],4,{n:12,curve:false}),'blue']]);
// ---------------- spool and holder
asm('spool','מחזיק גליל וגליל');
ctx({asm:'spool',step:17,src:['spool','shop']});
const na=Math.PI/2-.487, SM=mat(T(238.6,195,131.8),RY(na)); // local z = out of the panel
inst([SM],()=>{
  P('spool-mount','תושבת מחזיק הגליל','Spool holder mount',{d:[0,0,0],k:0,basis:'doc'},[[rbox(-15,15,-24,24,.2,8,3,.6,'z').subtract(U(ext('y',cs([[-9,3],[9,3],[6,9],[-6,9]]),-14,40),...mir(q=>cyl('z',0,q*17,1.7,-3,12,10)))),'pblack']]);
  S('spool-mount-screw','בורג תושבת הגליל','Spool mount screw','M3*8',mir(q=>[[0,q*17,3],[0,0,1]]),{parent:'spool-mount',basis:'doc',specBasis:'doc'});
  P('spool-fix','זרוע קבועה','Fixed spool arm',{d:[0,.2,1],k:10,basis:'doc'},[[U(ext('y',cs([[-8.7,3.2],[8.7,3.2],[5.8,8.8],[-5.8,8.8]]),-13.8,16),H(cyl('z',0,0,22,9,13,36),cyl('z',0,0,13,16,20,32)),cyl('z',0,0,13,12,74,32),...[...Array(9)].map((_,i)=>path([...Array(13)].map((_,j)=>{const a=j/12*2*PI; return [13*Math.cos(a),13*Math.sin(a),22+i*5.4+j/12*5.4*1];}),.9,{n:5,curve:false}))).subtract(U(cyl('z',0,0,9.4,14,80,28),cyl('x',0,70,1.4,-20,0,10),cyl('x',0,70,3.2,0,20,12))),'pblack']]);
  P('spool-movable','זרוע מתכווננת','Movable spool arm',{d:[0,0,1],k:20,parent:'spool-fix',basis:'doc'},[[U(tube('z',0,0,17,14.1,24,86,36),H(cyl('z',0,0,17,82,83,36),cyl('z',0,0,23,89,93,36)).subtract(cyl('z',0,0,14.1,70,99,36)),cyl('z',0,0,14.2,90,93,32)).subtract(cyl('x',0,70,3,-20,0,12)),'pblack']]);
  S('spool-lock-screw','בורג נעילה פנימי','Inner lock screw','M3*6',[[[-9.2,0,70],[1,0,0]]],{parent:'spool-fix',m:'zinc',basis:'doc',specBasis:'doc'});
});
const SP=mat(SM,T(0,0,24)), R=100;
inst([SP],()=>{
  const flange=(z)=>ext('z',circ(0,0,R,72).subtract(circ(0,0,27,40)).subtract(honey(-R,R,-R,R,4.6,1.7).intersect(circ(0,0,R-3,60)).subtract(CrossSection.union([circ(0,0,33,40),rect(-12,12,-R,0)]))),z,z+2);
  P('reel','גליל פילמנט','Filament reel',{d:[.3,0,1],k:30,basis:'photo'},[[U(flange(0),tube('z',0,0,50,47,1,61,40),tube('z',0,0,30,27,0,62,36),...[0,60,120,180,240,300].map(a=>box(29,48,-1,1,1,61).rotate([0,0,a]))),'black']]);
  P('reel-flange','דופן הגליל','Reel flange',{d:[.3,0,1],k:36,parent:'reel',basis:'photo'},[[flange(60.1).translate([0,0,.0]),'black']]);
  P('filament','פילמנט מלופף','Wound filament',{d:[.3,0,1],k:32,parent:'reel',basis:'photo'},[[U(...[...Array(9)].map((_,i)=>tube('z',0,0,82-(i%2)*.8,50.1,3+i*6.2,3+(i+1)*6.2+.01,48))),'pgalaxy']]);
});
P('filament-line','פילמנט אל החיישן','Filament to the sensor',{d:[1,.4,.4],k:40,basis:'photo'},[[path([[262,yb-44,z0+31],[266,400,252],[290,300,246],[318,262,226]],.875,{n:6}),'pgalaxy']]);
