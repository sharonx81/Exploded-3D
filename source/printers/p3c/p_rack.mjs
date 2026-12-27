// SwapTek rack (seven docks on a lift) and the PrintTools.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,bearing,idler,pcb,loc,slots } from '../../engine/std.mjs';
import { word } from '../../shared/letters.mjs';
import { box,rbox,PI,I,PX,stroke } from './c.mjs';
asm('rack','מתלה SwapTek');
ctx({asm:'rack',step:9,src:['rack','manual']});
const TZ=192, TY=352; // centre plane and nozzle height of a parked PrintTool
// front panel with seven windows
const FP=ext('z',rect(-150,150,392,468,5,14),226,228.2).add(ext('z',rect(-150,150,392,468,5,14).subtract(rect(-147.8,147.8,394.2,465.8,4,14)),216,226.1));
const tub=PX.map(x=>HU(ext('z',rect(x-15.5,x+15.5,400,460,6,14),226,226.4),ext('z',rect(x-12,x+12,404,456,4,14),219.6,220))), tubI=PX.map(x=>HU(ext('z',rect(x-13.8,x+13.8,401.7,458.3,5,14),228.3,228.8),ext('z',rect(x-10.4,x+10.4,405.6,454.4,3,14),221.2,221.6)));
P('rack-panel','לוח קדמי עם שבעה חלונות','Rack front panel with seven windows',{d:[0,0,1],k:40},[[U(FP,...tub).subtract(U(...tubI,...PX.map(x=>rbox(x-8.4,x+8.4,414,446,210,232,3,0,'z')))),'black']]);
P('rack-digit','ספרת מספר התחנה','Dock number',{d:[0,0,1],k:44,basis:'photo'},[U(...PX.map((x,i)=>{ const seg={1:[[[.5,0],[.5,1]]],2:[[[0,1],[1,1],[1,.5],[0,.5],[0,0],[1,0]]],3:[[[0,1],[1,1],[1,0],[0,0]],[[.2,.5],[1,.5]]],4:[[[0,1],[0,.45],[1,.45]],[[.8,1],[.8,0]]],5:[[[1,1],[0,1],[0,.5],[1,.5],[1,0],[0,0]]],6:[[[1,1],[0,1],[0,0],[1,0],[1,.5],[0,.5]]],7:[[[0,1],[1,1],[.4,0]]]}[i+1]; return ext('z',CrossSection.union(seg.flatMap(q=>q.slice(1).map((b,j)=>CrossSection.hull([circ(x-1.6+q[j][0]*3.2,395.2+q[j][1]*4.2,.32,6),circ(x-1.6+b[0]*3.2,395.2+b[1]*4.2,.32,6)])))),228.22,228.5); })),'label']);
S('rack-screw','בורג המתלה','Rack screw','M3*8',[-1,1].flatMap(s=>[404,456].map(y=>[[s*158,y,226],[0,0,1]])),{parent:'rack-ear',basis:'doc',specBasis:'est'});
P('rack-ear','אוזן חיבור לשלדה','Rack mounting ear',{d:[0,0,1],k:38,basis:'photo'},[rbox(-5,9,396,464,223.6,225.98,2,.2,'z'),'steel'],[T(155,0,0),mat(T(-155,0,449.6),RY(PI))]);
// lift housings, shaft, belts
for(const [s,k,h] of [[-1,'left','שמאלי'],[1,'right','ימני']]){
  const g=U(rbox(s*158,s*181,384,524,190,212,4,.8,'y'),rbox(s*154,s*181,496,524,186,212,4,.8,'y')).subtract(U(box(s*150,s*172,388,496,193,209),cyl('x',510,200,10.4,Math.min(s*150,s*184),Math.max(s*150,s*184),28),box(s*158,s*171,480,505,192,208),box(s*157.6,s*164.6,396,506,188,196)));
  P('lift-housing-'+k,'בית מנגנון ההרמה '+h,`Lift housing (${k})`,{d:[s,0,0],k:30},[[g,'black']]);
  S('lift-housing-screw-'+k,'בורג בית המנגנון '+h,`Lift housing screw (${k})`,'BT3*8',[[176,524,192],[176,524,207],[176.4,450,212],[176.4,400,212]].map(([x,y,z],i)=>[[s*x,y,z],i<2?[0,1,0]:[0,0,1]]),{parent:'lift-housing-'+k,basis:'est'});
  P('lift-rail-'+k,'מסילת הרמה '+h,`Lift guide (${k})`,{d:[s,0,0],k:26,basis:'est'},[[box(s*168.6,s*171.8,389,494,197,205).subtract(U(...[400,440,480].map(y=>cyl('x',y,201,1.6,160*s-20,160*s+20,10)))),'steel']]);
  P('lift-slider-'+k,'מחליק ההרמה '+h,`Lift slider (${k})`,{d:[s,0,0],k:22},[[rbox(s*152,s*168.4,402,448,195,207.4,2,.4,'x').subtract(box(s*164,s*170,390,460,196.6,205.4)).add(rbox(s*146,s*153,404,446,196,207,1.6,.2,'x')),'dark']]);
  S('lift-slider-screw-'+k,'בורג המחליק '+h,`Lift slider screw (${k})`,'BT3*8',[408,442].map(y=>[[s*149.5,y,196],[0,0,-1]]),{parent:'lift-slider-'+k,basis:'est'});
  P('lift-belt-'+k,'רצועת הרמה '+h,`Lift belt (${k})`,{d:[0,0,-1],k:32},[[box(-3,3,452,508,-.65,.65).translate([s*161,0,192.4]),'black']]);
  P('lift-spring-'+k,'קפיץ מתיחה של הרצועה '+h,`Lift belt spring (${k})`,{d:[0,0,-1],k:34},[[spring('y',s*161,191,2.6,.5,428,452,8),'zinc']]);
  P('lift-pulley-'+k,'גלגל שיניים לרצועת ההרמה '+h,`Lift pulley (${k})`,{d:[s,0,0],k:28,basis:'photo'},[[gear('x',510,200,6.6,20,s>0?157:-165,s>0?165:-157,3.02,.7),'alu']]);
  P('shaft-bearing-'+k,'מסב ציר הסנכרון '+h,`Sync shaft bearing (${k})`,{d:[s,0,0],k:27,basis:'photo'},bearing(8,3.02,5).map(([g,m])=>[g.rotate([0,0,-90]),m]),[T(s>0?166:-171,510,200)]);
}
P('sync-shaft','ציר סנכרון מפלדה','Steel sync shaft',{d:[0,1,0],k:30},[[cyl('x',510,200,3,-173,178.5,18,.4),'steel']]);
motor('lift-motor','מנוע ההרמה','Lift motor',{asm:'rack',step:9,src:['rack','manual'],d:[1,0,0],k:40},mat(T(181.2,510,200),RZ(PI/2)),{len:15,shaft:2,size:22,basisMain:'photo'});
P('shaft-coupler','מצמד המנוע','Motor coupler',{d:[1,0,0],k:36,basis:'est'},[[tube('x',510,200,5.4,3.02,174,179.8,18),'alu']]);
P('lift-sensor','חיישן מיקום ההרמה','Lift position sensor',{d:[-1,0,0],k:24},[[rbox(-168.4,-166.8,458,474,196,206,.6,.1,'x'),'pcb'],[box(-166.78,-162,461,470,198,204).subtract(box(-165.4,-161,460,471,200,202)),'black']]);
S('lift-sensor-screw','בורג חיישן המיקום','Position sensor screw','BT2*5',[[[-166.8,472,198.4],[1,0,0]]],{parent:'lift-sensor',basis:'est'});
// carrier with dock back plate
P('dock-beam','קורת נשיאה לתחנות','Dock carrier beam',{d:[0,0,1],k:20},[[U(rbox(-145.6,145.6,398,450,205,206.8,2,.1,'z'),box(-145.6,145.6,398,399.8,205,213),box(-145.6,145.6,448.2,450,205,211)).subtract(U(...PX.map(x=>rbox(x-5,x+5,418,430,200,210,1.4,0,'z')))),'graphite']]);
S('dock-beam-screw','בורג קורת הנשיאה','Carrier beam screw','M3*6',[-1,1].flatMap(s=>[[s*142,404,206.8],[s*142,444,206.8]]).map(p=>[p,[0,0,1]]),{parent:'dock-beam',basis:'est'});
// one dock
const at=PX.map(x=>T(x,0,0));
P('dock-frame','מסגרת תחנת עגינה','Dock clip frame',{d:[0,0,-1],k:10},[[U(rbox(-13,13,404,470,201.6,204.98,2,.4,'z'),rbox(-15,-11,440,470,198.6,204,1.2,.3,'z'),rbox(11,15,440,470,198.6,204,1.2,.3,'z')).subtract(U(rbox(-9.4,-2.8,434.8,441.2,200,203.4,.4,0,'z'),rbox(2.8,9.4,434.8,441.2,200,203.4,.4,0,'z'),rbox(-2.2,2.2,430,438,190,220,.6,0,'z'),cyl('z',0,426,1.4,190,220,10),rbox(-7,7,456,474,200,203,1,0,'z'))),'dark']],at);
P('dock-hook','וו כתום','Orange dock hook',{d:[0,0,-1],k:14},[[U(rbox(-6.8,6.8,456.2,466,200.2,202.98,1,.2,'z'),rbox(-5,5,460.6,465,197.6,200.4,.8,.3,'z')),'orange']],at);
P('dock-magnet','מגנט של תחנת העגינה','Dock magnet',{d:[0,0,-1],k:16},[[box(-3.1,3.1,435,441,201.2,203.38),'zinc']],PX.flatMap(x=>[T(x-6.1,0,0),T(x+6.1,0,0)]));
P('dock-sensor-magnet','מגנט לחיישן','Sensor magnet',{d:[0,0,-1],k:16},[[cyl('z',0,447,2,200.8,201.58,14),'magnet']],at);
P('dock-fork','מזלג תחתון','Dock lower fork',{d:[0,-1,0],k:18},[[U(...[-1,1].map(s=>U(box(s*7.4,s*10.4,366,414,199.4,201.5),box(s*8.4,s*10.4,350,368,184,201.5).subtract(HU(box(s*5,s*12,366,369,180,197),box(s*5,s*12,357,358,180,185))))),rbox(-10.4,10.4,347.2,350.4,183,201.4,1.6,.2),rbox(-10.4,10.4,403,414,199.4,201.5,1,.1,'z')),'black']],at);
P('dock-pad','רפידת סיליקון חוסמת זרימה','Silicone flow blocker pad',{d:[0,-1,0],k:22},[[U(cham('y',rect(-7,7,185,199,4,14),350.42,351.4,.3),cyl('y',0,TZ,2.6,351.3,351.95,16)),'rubber']],at);
S('dock-screw','בורג תחנת העגינה','Dock screw','BT2*6',PX.flatMap(x=>[[x-9.6,451,201.6],[x+9.6,451,201.6],[x,414.6,201.6],[x-8,408,199.4],[x+8,408,199.4]]).map(p=>[p,[0,0,-1]]),{parent:'dock-frame',basis:'est'});
P('rack-cable','כבל מנגנון המתלה','Rack cable',{d:[-1,0,0],k:44},[[path([[-164,466,200],[-150,472,206],[-148,486,206],[-148,498,190],[-170,506,180]],1.2,{n:6}),'black']]);
P('rack-motor-cable','כבל מנוע ההרמה','Lift motor cable',{d:[1,0,0],k:46},[[path([[190,498.6,200],[190,488,192],[194,480,176],[186,500,168]],1.2,{n:6}),'black']]);
// ===== PrintTools: four parked, one in the toolhead =====
asm('tools','PrintTools: כלי ההדפסה');
ctx({asm:'tools',step:10,src:['ptool','manual']});
const tl=[PX[0],PX[1],PX[3],PX[4]].map(x=>T(x,TY,TZ)); tl.push(T(0,335,8));
P('pt-nozzle','נחיר','Nozzle',{d:[0,-1,0],k:20},[[U(cone('y',0,0,.6,3.4,.02,3.4,20),cyl('y',0,0,3.4,3.38,7,20)),'steel']],tl);
P('pt-sock','גרב סיליקון','Silicone sock',{d:[0,-1,0],k:16},[[U(cone('y',0,0,3.6,6.9,2,6,24),cyl('y',0,0,6.9,5.98,14,24)).subtract(U(cyl('y',0,0,3.45,-1,7.1,20),cyl('y',0,0,5.3,7,20,24))),'rubber']],tl);
P('pt-heater','גוף חימום עם שרוול שחור','Heater with black sleeve',{d:[0,-1,0],k:12},[[U(cyl('y',0,0,5.2,7.12,14,24),HU(rbox(-5.4,5.4,14.02,16,-5.4,5.4,3,0),rbox(-6.6,6.6,46,49.98,-6,6,3,0))).subtract(cyl('y',0,0,1.1,0,60,12)),'black'],[box(-1.6,1.6,42,46,6.02,6.1),'red']],tl);
P('pt-throat','צינור חום מפלדה','Steel heat break',{d:[0,1,0],k:14,basis:'photo'},[[tube('y',0,0,2.6,1.05,50,79.6,16),'steel'],[tube('y',0,0,4.4,2.62,73.9,74.6,18),'copper']],tl);
P('pt-heatsink','גוף קירור עם צלעות','Finned heatsink',{d:[0,-1,0],k:8},[[U(rbox(-9,9,50,73.8,-6,6,1.4,.3),...[0,1,2,3,4].map(i=>rbox(-11,11,56+i*3.7,58+i*3.7,-7.2,7.2,1.4,0)),rbox(-6,6,47.9,50.1,-5,5,2,0).subtract(rbox(-20,20,40,49.99,-20,20,1,0))).subtract(U(cyl('y',0,0,2.65,0,90,16),...[[-6.8,-2.6],[6.8,-2.6],[0,4.6]].map(([x,z])=>cyl('y',x,z,1.05,62,90,10)))),'black'],[box(4.4,8.4,52,54.6,6.01,6.08),'label']],tl);
P('pt-pins','מחברי זהב ופיני יישור','Gold contacts and guide pins',{d:[0,1,0],k:11},[[U(...[-3.2,-1.6,0,1.6,3.2].map(x=>cyl('y',x,-4.6,.4,73.82,80.4,8))),'gold'],[U(cyl('y',-9.4,-4.6,1,73.82,81.4,12,.3),cyl('y',9.4,-4.6,1,73.82,81.4,12,.3)),'steel']],tl);
const win=U(rbox(-12,-2.6,97.5,112.5,1.2,9,1,0,'z').translate([0,-0,0]),rbox(2.6,12,97.5,112.5,1.2,9,1,0,'z')); // rollers of the toolhead reach the filament here
const winB=U(box(-12,-1.6,97,113,-4.4,6.2),box(1.6,12,97,113,-4.4,6.2),...[-8.4,8.4].map(x=>cyl('z',x,105,1.7,-8,0,12)));
P('pt-base','בסיס ה-PrintTool','PrintTool base',{d:[0,1,0],k:16},[[U(rbox(-10,10,74.7,122,-6,6,2,.5),rbox(-6,6,122,128,-5,5,2,.4)).subtract(U(winB,cyl('y',0,0,1.25,60,140,12),cyl('y',0,0,2.7,70,80,14),box(-11,11,74,81.6,-6.2,-3),box(-10.6,-1,80.2,81.5,-2.1,2.1),rbox(-1.7,1.7,98.8,111.2,2.8,7,.4,0,'z'),rbox(-8.4,8.4,114,120.6,4.6,7,1,0,'z'),...[-5,5].map(x=>box(x-2.6,x+2.6,85,90,4.4,7)),cyl('y',0,0,2.05,116,140,14),...[[-6.8,-2.6],[6.8,-2.6],[0,4.6]].map(([x,z])=>cyl('y',x,z,1,60,80,10)))),'black']],tl);
P('pt-orange','מסגרת מיקום כתומה','Orange positioning frame',{d:[0,0,1],k:18},[[rbox(-8.3,8.3,114.1,120.5,4.62,6.6,1,.2,'z').subtract(U(rbox(-5.4,5.4,115.8,119,4,8,.6,0,'z'),cyl('y',0,0,2.1,100,140,14))),'orange']],tl);
P('pt-magnet','מגנט מרובע','Square magnet',{d:[0,0,1],k:20},[[box(-2.5,2.5,85.1,89.9,4.45,6.1),'zinc']],tl.flatMap(m=>[mat(m,T(-5,0,0)),mat(m,T(5,0,0))]));
P('pt-window','חלון FeedView','FeedView window',{d:[0,0,1],k:22},[[rbox(-1.5,1.5,99,111,3,6.05,.4,.1,'z').subtract(cyl('y',0,0,1.2,90,120,12)),'clear']],tl);
P('pt-cutter','ידית חותך עם להב','Cutter lever and blade',{d:[-1,0,0],k:18},[[U(box(-13.4,-10.02,78,92,-2,2),box(-14.8,-13.3,76,84,-2,2)),'black'],[box(-10,-1.4,80.6,81.1,-1.8,1.8),'steel']],tl);
P('pt-board','לוח זיהוי של הכלי','Tool ID board',{d:[0,0,-1],k:18},[[rbox(-7,7,114,121,-7,-6.02,.6,.1,'z'),'pcb'],[tube('z',0,117.5,3,2.2,-7.3,-7.02,18),'copper']],tl);
S('pt-screw','בורג הוטאנד ל-PrintTool','Hotend to PrintTool screw','M2*8',[[-6.8,-2.6],[6.8,-2.6],[0,4.6]].flatMap(([x,z])=>tl.map(m=>loc(m,[[[x,62,z],[0,-1,0]]])[0])),{parent:'pt-heatsink',basis:'doc',specBasis:'est'});
P('pt-collet','תפס צינור PTFE','PTFE tube collet',{d:[0,1,0],k:22},[[tube('y',0,0,4.2,2.05,128.02,133,16),'black']],tl);
P('pt-plug','תקע חיישן ההזנה','Feed sensor plug',{d:[0,0,-1],k:22,basis:'photo'},[[rbox(-3,3,122.4,130,-8.6,-5.02,.8,.2,'z'),'black']],tl);
