// H3C: SwapTek rack with nine docks, its lift drive, and the nine PrintTools.
import { cs,rect,circ,ext,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { pcb,loc,bearing,canMotor } from '../engine/std.mjs';
import { word } from './letters.mjs';
import { TZ,HZ,TIP,PIT,DX,digit } from './h3base.mjs';
const PI=Math.PI, N9=[...Array(9)].map((_,i)=>i);
export const HOME=4;                                   // the tool that sits on the head
const rk=(L,z=TZ)=>L.map(i=>T(DX(i),TIP,z));
export default function rack3(){
// =============== rack ===============
asm('rack','מתלה SwapTek'); const A={asm:'rack',step:14};
ctx({...A,src:['main','rack']});
const wx=N9.map(i=>DX(i));
// front beam of the chassis with nine windows
P('rack-front-beam','קורה קדמית עם תשעה חלונות','Front beam with nine windows',{d:[0,0,1],k:20,basis:'photo'},[rbox(-202,202,452,545,229.5,238.5,2,.6,'z').subtract(U(box(-198,198,456,541,225,236),...wx.map(x=>rbox(x-11,x+11,470,508,220,250,3,0,'z')),...[-130,0,130].map(x=>box(x-24,x+24,524,530,220,250)))).add(U(...wx.map(x=>rbox(x-13,x+13,468,510,230,238.5,4,.2,'z').subtract(rbox(x-11,x+11,470,508,220,250,3,0,'z'))))),'black']);
S('rack-front-beam-screw','בורג הקורה הקדמית','Front beam screw','M4*12',[[-198,460],[198,460],[-198,538],[198,538]].map(([x,y])=>[[x,y,238.5],[0,0,1]]),{parent:'rack-front-beam',basis:'est'});
// rippled guard behind the tools
const rip=(z0,z1,dy=0)=>U(ext('y',rect(-180,180,z0,z1),462-dy,522+dy),...wx.slice(0,8).map(x=>ext('y',cs([[x+PIT/2-8,z0+.2],[x+PIT/2+8,z0+.2],[x+PIT/2+4.6,z0-5],[x+PIT/2-4.6,z0-5]]),462-dy,520+dy)));
P('rack-guard','מגן גלי למתלה','Rack front guard',{d:[0,0,1],k:14,basis:'photo'},[rip(224,228).subtract(U(rip(225.6,229,-1.6).subtract(box(-181,181,440,540,226.6,232)),...wx.map(x=>rbox(x-10,x+10,472,506,215,235,2.5,0,'z')))),'black']);
P('rack-numbers','מספרי הכלים 1 עד 9','Tool numbers 1 to 9',{d:[0,0,1],k:15,basis:'photo'},[ext('z',CrossSection.union(wx.map((x,i)=>digit(i+1,x,511,6))),228.02,228.2),'label']);
S('rack-guard-screw','בורג המגן','Rack guard screw','BT2*6.5',[-153.5,-61.5,61.5,153.5].map(x=>[[x,517,228],[0,0,1]]),{parent:'rack-guard',basis:'est',head:'pan'});
// carrier that goes up and down, and its two columns
P('rack-carrier','קורת נשיאה של המתלים','Dock carrier beam',{d:[0,0,0],k:0,basis:'photo'},[U(rbox(-179,179,497,512,215.1,219,2,.4,'z'),rbox(-179,179,519,530,215.1,219,2,.4,'z'),...N9.map(i=>box(DX(i)-9,DX(i)+9,497,530,215.1,218.8)),box(-179,179,504,506,218.9,222),...[-1,1].map(s=>rbox(s*181.5-3,s*181.5+3,492,534,210,219.4,1,.3,'z'))).subtract(U(...N9.map(i=>rbox(DX(i)-5,DX(i)+5,506,523,210,225,2,0,'z')),...[-1,1].map(s=>box(s*182.4-1,s*182.4+1,480,540,212.8,216)))),'black']);
const col=()=>{ const o=U(rbox(181,200.5,469,560,197,232,3,.6),H(rbox(176,200.5,574,609,204,234,6,1.2,'x'),rbox(181,200.5,548,560,197,232,3,.6))); return o.subtract(U(rbox(182.6,198.9,472,560,212,230,1.5,0),box(178,198,474,600,212.4,215.6),box(178,186,470,606,211,229),cyl('x',596,220,10.6,177.6,198.6,30),cyl('x',596,220,5.2,170,186,20),cyl('y',191.4,204.2,8.3,514,560,28),cyl('y',191.4,204.2,6,560,606,24),box(184,199,584,606,200,214))); };
P('rack-column-right','עמוד מתלה ימני','Rack column (right)',{d:[1,0,0],k:10,basis:'photo'},[col(),'black']);
P('rack-column-left','עמוד מתלה שמאלי','Rack column (left)',{d:[-1,0,0],k:10,basis:'photo'},[U(col().mirror([1,0,0]),cyl('y',-191.4,204.2,8.4,514,560,28)),'black']);
S('rack-column-screw','בורג קיבוע המתלה לשלד','SwapTek rack screw','M3*8',[1,-1].flatMap(s=>[486,540].map(y=>[[s*200.5,y,226],[s,0,0]])),{parent:null,src:['kit','rack','main']});
P('rack-shaft','ציר רוחבי מפלדה','Cross shaft',{d:[0,1,0],k:16,basis:'photo'},[cyl('x',596,220,3,-197,197,20,.4),'steel']);
P('rack-shaft-bearing','מסב הציר הרוחבי','Cross shaft bearing',{d:[1,0,0],k:18,local:true,basis:'photo'},bearing(5.15,3.02,4).map(([g,m])=>[g.rotate([0,0,-90]),m]),[T(177.8,596,220),mat(RY(PI),T(177.8,596,-220))]);
P('rack-drum','גלגל רצועה של המתלה','Rack belt pulley',{d:[1,0,0],k:20,local:true,basis:'photo'},[U(gear('x',0,0,5.4,18,.6,4.6,3.02,.6),tube('x',0,0,6.6,3.02,0,.8,24),tube('x',0,0,6.6,3.02,4.4,5.2,24)),'dark'],[T(182.2,596,220),mat(RY(PI),T(182.2,596,-220))]);
P('rack-idler','גלגלת תחתונה של המתלה','Lower rack idler',{d:[1,0,0],k:20,local:true,basis:'photo'},[[U(tube('x',0,0,5.4,1.6,.6,4.6,24),tube('x',0,0,6.6,1.6,0,.8,24),tube('x',0,0,6.6,1.6,4.4,5.2,24)),'dark'],[cyl('x',0,0,1.55,-1.4,8,12),'steel']],[T(182.2,481,220),mat(RY(PI),T(182.2,481,-220))]);
const blt=ext('x',CrossSection.hull([circ(220,596,6.2,28),circ(220,481,6.2,28)]).subtract(CrossSection.hull([circ(220,596,5.45,28),circ(220,481,5.45,28)])),183,186.4).add(U(...[...Array(46)].map((_,i)=>box(183,186.4,484+i*2.4,485.2+i*2.4,214.5,215.1))));
P('rack-belt-right','רצועת הרמה ימנית','Rack belt (right)',{d:[1,0,0],k:22},[blt,'rubber']); P('rack-belt-left','רצועת הרמה שמאלית','Rack belt (left)',{d:[-1,0,0],k:22},[blt.mirror([1,0,0]),'rubber']);
P('rack-spring','קפיץ מתיחה למתלה','Rack belt tension spring',{d:[1,0,0],k:24,local:true,basis:'photo'},[spring('y',0,0,2.6,.5,0,14,5),'zinc'],[T(190,474,220),mat(RY(PI),T(190,474,-220))]);
canMotor('rack-motor','מנוע הרמת המתלה','Rack lift motor',{...A,src:['main','rack'],d:[1,0,-.4],k:26,basis:'doc'},T(191.4,558,204.2),{r:8,len:40,shaft:44,sr:1.2,m:'zinc'});
P('rack-worm','חילזון הנעה','Lift worm',{d:[1,.4,-.4],k:28,basis:'est'},[U(cyl('y',191.4,204.2,3,585,601,16),spring('y',191.4,204.2,3,.7,585.4,600.6,5)).subtract(cyl('y',191.4,204.2,1.22,500,620,12)),'steel']);
P('rack-worm-wheel','גלגל חילזון','Worm wheel',{d:[1,0,0],k:27,basis:'est'},[gear('x',596,220,10.4,28,189,194.6,3.02,1.2),'cream']);
P('rack-sensor','חיישן גובה המתלה','Rack position sensor',{d:[1,0,0],k:26},[[box(-180.9,-179.9,544,558,205,216),'pcb'],[box(-179.89,-178.6,548,554,208,213),'chip']]);
S('rack-sensor-screw','בורג חיישן המתלה','Rack sensor screw','BT2*5',[[[-179.9,545.8,210.5],[1,0,0]],[[-179.9,556.2,210.5],[1,0,0]]],{parent:'rack-sensor',basis:'est',head:'pan'});
// ---- docks. Local frame: nozzle tip of the tool at the origin
ctx({...A,src:['dock','main','kit']});
const dk=rk(N9);
let db=U(rbox(-11.6,11.6,46,108,12.4,15,1.5,.3,'z'),...[-1,1].map(s=>box(s*11.6-1.4*(s>0?1:0),s*11.6+1.4*(s>0?0:1),48,104,7,13)),rbox(-13.2,13.2,68,82,11,15,1,.3,'z'),box(-13.2,-9,100,110,10,15),box(9,13.2,100,110,10,15)).subtract(U(rbox(-4.6,4.6,69,80,0,20,1.5,0,'z'),box(-12.6,-4.9,70.4,79.6,8,12.6),box(4.9,12.6,70.4,79.6,8,12.6),box(-5.6,5.6,98,120,6,13.6),cyl('z',-6.4,92,2.3,8,13.6,14)));
P('dock-body','גוף מתלה','Dock assembly body',{d:[0,0,-1],k:12},[db,'dark'],dk);
P('dock-hook','וו כתום של המתלה','Orange dock hook',{d:[0,0,-1],k:16},[U(rbox(-5.4,5.4,103,111,8.6,14,2.4,.6,'x'),box(-5,5,98.4,104,11.2,13.5),...[-4,-1.4,1.4,4].map(x=>box(x-.8,x+.8,99,102,9.6,11.4))),'orange'],dk);
P('dock-magnet','מגנט הצמדה','Dock adsorption magnet',{d:[0,0,-1],k:18},[rbox(-3.7,3.7,-4.4,4.4,10.4,12.5,.4,.2,'z'),'zinc'],dk.flatMap(m=>[-8.8,8.8].map(x=>mat(m,T(x,75,0)))));
P('dock-sensor-magnet','מגנט זיהוי מתלה','Dock sensor magnet',{d:[0,0,-1],k:18},[cyl('z',-6.4,92,2.2,11.4,13.5,14),'steel'],dk);
P('dock-fork','מזלג תחתון','Dock lower fork',{d:[0,-1,0],k:14,basis:'photo'},[U(rbox(-11,11,42,52,11,12.3,1,.2,'z'),...[-1,1].map(s=>H(box(s*8.6-1.5,s*8.6+1.5,44,50,8,12.3),box(s*10-1.2,s*10+1.2,-6,0,-8,9))),rbox(-11,11,-6.4,-4.2,-8,10,1.5,.3),box(-3,3,6,46,10.4,12.2),box(-10.6,10.6,-5,6,8.8,10.6)).subtract(box(-1.8,1.8,14,36,0,20)),'white'],dk);
P('dock-pad','רפידת חסימת זרימה','Flow blocker pad',{d:[0,-1,0],k:18},[H(rbox(-6.6,6.6,-4.15,-2,-6,7,2,.3),rbox(-5.6,5.6,-2,-.2,-5,6,2,.4)),'rubber'],dk);
S('dock-screw','בורג המתלה','Dock assembly screw','BT2*6.5',dk.flatMap(m=>loc(m,[[[0,64,12.4],[0,0,-1]],[[-8.6,87,12.4],[0,0,-1]],[[8.6,87,12.4],[0,0,-1]]])),{parent:'dock-body',head:'pan'});
// =============== PrintTools ===============
asm('tools','תשעה PrintTools'); const B={asm:'tools',step:22};
ctx({...B,src:['main','tool']});
const tm=[...N9.filter(i=>i!==HOME).map(i=>T(DX(i),TIP,TZ)),T(0,TIP,HZ)];
// base: local frame as above, dock side +Z, head side -Z
let bs=U(rbox(-11.4,11.4,42.2,60,-8.6,8.8,1.6,.5),rbox(-10,10,58,88,-8,8.6,1.5,.4),H(rbox(-11.4,11.4,86,104,-8.8,8.8,3,.8),rbox(-8,8,104,111,-7,7,2,.8)));
bs=bs.subtract(U(box(-9.4,9.4,44,62,-6.8,7.2),box(-12,12,46,59.4,-12,-3.4),box(-8.4,8.4,60,102,-6.2,7),rbox(-3.2,3.2,61,73,5,12,1,0,'z'),box(-2.2,2.2,46.2,50.6,5,12),cyl('z',0,79,2.6,-12,-5,16),...[-7,7].map(x=>box(x-1.8,x+1.8,41,45.6,-10,-3)),box(9,13,90,100,-3,5),cyl('y',0,0,4.6,100,120,18)));
bs=bs.add(U(tube('y',0,0,3.4,1.5,60,101,14),box(-10,10,87,88.4,-7.6,7.8)));
P('tool-base','בסיס ה-PrintTool','PrintTool base',{d:[0,0,0],k:0},[bs,'black'],tm);
P('tool-frame','מסגרת מיקום כתומה','Orange locating frame',{d:[0,0,1],k:10,src:['tool','unbox']},[rbox(-7.4,7.4,94,106,8.62,10.2,2,.3,'z').subtract(rbox(-5.7,5.7,95.8,104,5,14,1.4,0,'z')),'orange'],tm);
P('tool-magnet','מגנט הצמדה בכלי','Tool dock magnet',{d:[0,0,1],k:12},[rbox(-3.4,3.4,-4,4,8.61,10.3,.4,.2,'z'),'zinc'],tm.flatMap(m=>[-8,8].map(x=>mat(m,T(x*.82+(x>0?.6:-.6),75.5,0)))));
P('tool-window','חלון FeedView','FeedView window',{d:[0,0,1],k:14},[rbox(-3.1,3.1,61.1,72.9,7.2,8.6,.9,0,'z'),'clear'],tm);
P('tool-light','נורית מצב','PrintTool indicator light',{d:[0,0,1],k:14},[box(-2.1,2.1,46.3,50.5,7.25,8.9),'label'],tm);
P('tool-pcb','לוח אלקטרוני של הכלי','PrintTool board',{d:[0,0,1],k:8,basis:'photo'},[[box(-8,8,76,99.6,4.4,5.6).add(box(-8,-3.6,60.5,77,4.4,5.6)),'pcb'],[U(box(-6,-1,80,85,3.2,4.38),box(1.6,5,88,92,3.2,4.38)),'chip'],[box(-5,5,94,99,1.6,4.38),'cream']],tm);
P('tool-hall-magnet','מגנט זיהוי נעילה','In-position Hall magnet',{d:[0,0,-1],k:12},[cyl('z',0,79,2.5,-9.4,-6.3,14),'zinc'],tm);
P('tool-calib-magnet','מגנט כיול מתלה','Dock calibration magnet',{d:[0,0,-1],k:12},[U(box(-4.4,-.4,42.4,46,-9.6,-7),box(.4,4.4,42.4,46,-9.6,-7)),'zinc'],tm);
P('tool-cutter-lever','ידית חותך בכלי','PrintTool cutter lever',{d:[0,0,-1],k:16},[U(H(cyl('x',95,1,3.2,8.6,10.6,16),cyl('x',84,-4,2,8.6,10.6,12)),box(3,9,83,85.4,-5,-2.4)),'dark'],tm);
P('tool-blade','סכין חיתוך','Filament cutter blade',{d:[0,0,-1],k:14},[box(-2.4,6.8,81.4,82.2,-5.6,3),'steel'],tm);
P('tool-connector','מחבר 6 פינים וצינור','6-pin connector and strain relief',{d:[0,1,0],k:14},[U(rbox(-6,6,111.1,124,-5.4,5.4,2,.6),cone('y',0,0,4.4,3.2,123.5,133,14)).subtract(cyl('y',2.2,0,1.9,100,140,10)),'black'],tm);
P('tool-coupler','מחבר פנאומטי','Pneumatic connector',{d:[0,1,0],k:10},[tube('y',0,0,4.4,2,103,110.9,16),'zinc'],tm);
// hotend
ctx({...B,src:['main','tool']});
P('tool-hot-body','גוף קירור של ההוטאנד','Hotend heat sink',{d:[0,-1,0],k:10},[U(...[0,1,2,3].map(i=>box(-11.8,11.8,31+i*2.8,32.5+i*2.8,-8.8,8.8)),box(-6,6,31.4,42.1,-5,5)).subtract(cyl('y',0,0,2.55,20,60,12)),'black'],tm);
P('tool-hot-pins','פיני מגע ופיני מיקום','Hotend contact and dowel pins',{d:[0,-1,0],k:9},[[U(...[...Array(6)].map((_,i)=>cyl('y',-4.4+i*1.76,5.2,.55,42.1,46,6))),'gold'],[U(cyl('y',-8.4,4.6,1,42.1,47,10),cyl('y',8.4,4.6,1,42.1,47,10)),'steel']],tm);
P('tool-hot-tube','צינור מעבר חום','Heat break tube',{d:[0,-1,0],k:12,basis:'photo'},[tube('y',0,0,2.5,1.05,10,52,12),'steel'],tm);
P('tool-hot-heater','גוף חימום מובנה','Built-in heater',{d:[0,-1,0],k:14},[tube('y',0,0,5,2.55,8.6,26,18),'ceramic'],tm);
P('tool-nozzle','נחיר','Nozzle',{d:[0,-1,0],k:18},[cone('y',0,0,.7,3.6,0,3.6,14).add(cyl('y',0,0,4.2,3.6,8.4,14)).subtract(U(cyl('y',0,0,.5,-1,9,8),cyl('y',0,0,1.05,2,20,8))),'steel'],tm);
P('tool-sock','כיסוי סיליקון','Silicone sleeve and sock',{d:[0,-1,0],k:16},[U(cone('y',0,0,6.4,8.4,1.8,6.4,20),cone('y',0,0,8.4,6.4,6.35,14,20),cyl('y',0,0,6.4,13.9,30.6,20)).subtract(U(cyl('y',0,0,4.25,0,8.5,14),cyl('y',0,0,5.05,8.4,40,18))),'rubber'],tm);
S('tool-hot-screw','בורג ההוטאנד','Hotend screw','M2*6',tm.flatMap(m=>loc(m,[[[-9,31,-5.6],[0,-1,0]],[[9,31,-5.6],[0,-1,0]],[[0,31,7],[0,-1,0]]])),{parent:'tool-hot-body',specBasis:'est',src:['tool']});
S('tool-base-screw','בורג בסיס הכלי','PrintTool base screw','M2*8',tm.flatMap(m=>loc(m,[[[-8.6,100,-8.8],[0,0,-1]],[[8.6,100,-8.8],[0,0,-1]]])),{parent:'tool-base',basis:'photo',specBasis:'est'});
P('tool-mark','כיתוב על הכלי','Tool lettering',{d:[0,0,1],k:16,basis:'photo'},[U(box(-7,-1,89,90.2,8.82,9),box(1,7,89,90.2,8.82,9)),'label'],tm);
}
