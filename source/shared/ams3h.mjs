// AMS 3H, the nine-slot unit that sits on the H3C: frame and smoke panels, spool chamber with lid and dryer, feeder bar, tube guide and tool control board.
import { cs,rect,circ,stad,ext,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { pcb,loc,bearing,canMotor,blower } from '../engine/std.mjs';
import { word } from './letters.mjs';
import { TZ,HZ,TIP,DX,digit } from './h3base.mjs';
import { HOME } from './h3rack.mjs';
const PI=Math.PI, F=[0,0,1],K=[0,0,-1],UP=[0,1,0],DN=[0,-1,0];
const Y0=617.6, X9=[...Array(9)].map((_,i)=>i);
// rim of the chamber: slopes up to the rear
const RF=[236,846], RB=[-305,953], rim=(z)=>RF[1]+(RF[0]-z)*(RB[1]-RF[1])/(RF[0]-RB[0]);
const halfW=[[560,246],[617.6,246],[640,244.4],[690,238.6],[745,235.6],[800,235.6],[850,238.6],[960,241],[1040,241]];
const Xs=cs([...halfW,...halfW.slice().reverse().map(([y,x])=>[y,-x])].map(([y,x])=>[x,y]));
const Zs=cs([[246,560],[246,617.6],[241,650],[233,720],[230,780],[232,820],RF,[238,960],[-307,1040],RB,[-298,905],[-282,840],[-268,760],[-258,680],[-252,617.6],[-252,560]]);
const plan=(d)=>ext('y',rect(-246.4+d,246.4-d,-306+d,246.6-d,42-d,28),Y0,1030);
const O=(d)=>ext('z',d?Xs.offset(-d,'Miter'):Xs,-330,270).intersect(ext('x',d?Zs.offset(-d,'Miter'):Zs,-260,260)).intersect(plan(d));
const under=(a,b)=>ext('x',cs([[400,500],[400,a],[-400,b],[-400,500]]),-300,300);   // everything below the line y=a at z=400 .. y=b at z=-400
const SP=[718,850];                                       // joint between frame and chamber
const FA=[126,848], RA=[-170,900], SR=102.8;               // spool axes (z,y), trough radius
const FX=[-174,-87,0,87,174], RXs=[-160,-73,14,101], BX=[-152,-76,0,76,152];
export default function ams3h(){
const o0=O(0), o1=O(1.8), o3=O(4.2);
// =============== frame and panels ===============
asm('amsf','AMS 3H: שלד ופאנלים'); const A={asm:'amsf',step:19};
ctx({...A,src:['chamber','ams3','unbox']});
const frontWin=ext('z',cs([[-222,632],[222,632],[215,700],[212,760],[214,830],[-214,830],[-212,760],[-215,700]]).offset(-8,'Round',2,16).offset(8,'Round',2,16),150,260);
const sideWin=(s)=>ext('x',cs([[188,640],[196,700],[194,812],[-214,888],[-240,870],[-236,760],[-214,640]]).offset(-14,'Round',2,18).offset(14,'Round',2,18),s>0?200:-260,s>0?260:-200);
let fr=o0.subtract(o3).intersect(under(...SP)).subtract(U(frontWin,sideWin(1),sideWin(-1)));
fr=fr.add(o1.subtract(o3).intersect(under(...SP)).subtract(U(ext('z',rect(-200,200,650,840,12),150,260),ext('x',rect(-200,176,656,900,14),-260,-200),ext('x',rect(-200,176,656,900,14),200,260))));
const barX=(s)=>{ const x0=s>0?229:-236,x1=s>0?236:-229; const w=(a,b)=>ext('x',stad(a,b,7,14),x0,x1); return U(w([-206,664],[-20,756]),w([-20,756],[172,664]),w([-206,800],[-20,756]),w([-20,756],[182,752])).intersect(o1); };
fr=fr.add(U(barX(1),barX(-1))).add(ext('y',rect(-243,243,-249,243,40,24).subtract(rect(-202,202,-204,222,14,18)),Y0,Y0+4)).add(U(...[-1,1].flatMap(s=>[-222,216].map(z=>U(cyl('y',s*222,z,8,Y0+3.9,Y0+16,20),cyl('y',s*222,z,3.9,Y0-14,Y0+.1,16))))));
fr=fr.subtract(U(rbox(96,186,690,752,-300,-240,8,0,'z')));
P('ams3-frame','שלד ה-AMS 3H','AMS 3H frame',{d:[0,0,0],k:0,note:'תומכות צולבות בצדדים כמו בתמונות הפתיחה'},[fr,'black']);
const pane=(cut,far)=>o0.subtract(o1).intersect(cut).intersect(under(...(far||[790,922])));
P('ams3-front-window','חלון קדמי כהה','AMS front window',{d:F,k:14},[o0.subtract(o1).intersect(frontWin),'smoke']);
const sg=pane(sideWin(1),[1000,1000]);
P('ams3-side-right','פאנל צד ימני','AMS right panel',{d:[1,0,0],k:14},[sg,'smoke']); P('ams3-side-left','פאנל צד שמאלי','AMS left panel',{d:[-1,0,0],k:14},[pane(sideWin(-1),[1000,1000]),'smoke']);
P('ams3-panel-magnet','מגנט פאנל הצד','Side panel magnet',{d:[-1,0,0],local:true,k:10},[cyl('x',0,0,4,0,2.6,16),'magnet'],[1,-1].flatMap(s=>[[-190,664],[150,664],[-206,800],[172,760]].map(([z,y])=>mat(T(s*(y>700?230.6:235),y,z),s>0?T(0,0,0):RY(PI)))));
P('ams3-name','כיתוב AMS 3H','AMS 3H lettering',{d:F,k:18,basis:'photo'},[U(ext('z',word('AMS 3H',8.4,1.1).translate([128,806]),228,240)).intersect(O(-.3)).subtract(o0),'label']);
S('ams3-mount-screw','בורג חיבור ה-AMS למדפסת','AMS mounting screw','M3*8',[-1,1].flatMap(s=>[-170,170].map(z=>[[s*214,Y0+4,z],UP])),{parent:null,d:UP,k:6,src:['ams3','unbox'],specBasis:'est'});
// rear power plate
P('ams3-power-plate','לוחית חשמל אחורית','Rear power plate',{d:K,k:12,src:['flow3']},[rbox(97,185,691,751,-268,-259,7,.8,'z').subtract(U(rbox(106,130,698,744,-275,-250,3,0,'z'),rbox(148,170,712,734,-275,-250,2,0,'z'))),'dark']);
P('ams3-ac-inlet','שקע חשמל לייבוש','AC power inlet',{d:K,k:14,src:['flow3']},[[rbox(106.2,129.8,698.2,743.8,-267,-242,3,.4,'z').subtract(rbox(110,126,704,738,-270,-250,4,0,'z')),'black'],[U(box(117,119,707,713,-262,-245),box(113,114.8,724,730,-262,-245),box(121.2,123,724,730,-262,-245)),'zinc']]);
P('ams3-6pin','שקע 6 פינים ל-AMS','6-pin port',{d:K,k:14,src:['flow3']},[rbox(148.2,169.8,712.2,733.8,-267,-248,2,.3,'z').subtract(U(...[0,1,2].flatMap(j=>[0,1].map(i=>box(153+i*7,157.6+i*7,714+j*6.4,718.6+j*6.4,-270,-252))))),'black']);
S('ams3-power-screw','בורג לוחית החשמל','Power plate screw','BT2.3*7',[[101,695],[181,695],[101,747],[181,747]].map(([x,y])=>[[x,y,-268],K]),{parent:'ams3-power-plate',basis:'est',head:'pan'});
// =============== chamber ===============
asm('amsc','AMS 3H: תא הגלילים והמכסה'); const C={asm:'amsc',step:20};
ctx({...C,src:['chamber','flow3']});
const above=(g)=>g.subtract(under(...SP));
const deck=cs([[240,rim(240)-.01],[-306,rim(-306)-.01],[-306,rim(-306)-3],[240,rim(240)-3]]), low=cs([[240,500],[240,rim(240)-.01],[-306,rim(-306)-.01],[-306,500]]);
const wells=CrossSection.union([circ(...FA,SR,64),circ(...RA,SR,64)]);
const sec=CrossSection.union([deck,circ(...FA,SR+2.4,64),circ(...RA,SR+2.4,64)]).intersect(low);
let tub=ext('x',CrossSection.union([circ(...FA,SR+2.4,64),circ(...RA,SR+2.4,64)]).intersect(low),-220.4,220.4).add(ext('x',deck,-245,245).intersect(o1));
tub=tub.subtract(U(ext('x',circ(...FA,SR,64),-217.8,217.8),ext('x',circ(...RA,SR,64),-204,145.6),box(148,217.8,848,1000,-262,-76),box(-219,-206,848,1000,-262,-76),box(-196,196,820,960,-66,22)));
tub=tub.subtract(ext('x',CrossSection.union([circ(...FA,SR,64),circ(...RA,SR,64)]),-300,300).intersect(U(box(-217.8,217.8,870,1000,20,260)))).add(above(o0.subtract(o3).intersect(under(rim(400)-.01,rim(-400)-.01))));
tub=tub.subtract(U(frontWin.intersect(o0.subtract(o1)),sideWin(1).intersect(o0.subtract(o1)),sideWin(-1).intersect(o0.subtract(o1)),grid('y',-14,42,9,-236,-206,5,2.1,760,880),grid('y',73,129,9,-236,-206,5,2.1,760,880),...[14,101].flatMap(x=>[...Array(8)].map((_,i)=>box(x-15+i*4,x-12.8+i*4,780,850,-126,-114)))));
P('ams3-tub','תא הגלילים','Spool chamber',{d:[0,0,0],k:0},[tub,'black']);
S('ams3-tub-screw','בורג קיבוע התא לשלד','Chamber screw','M3*10',[-1,1].flatMap(s=>[[60,rim(60)],[-90,rim(-90)]].map(([z,y])=>[[s*229,y,z],UP])),{parent:null,d:UP,k:3,src:['chamber'],specBasis:'est'});
const roll=(x0,x1)=>[[tube('x',0,0,7,5.4,x0,x1,18),'dark'],[U(cyl('x',0,0,5.38,x0,x0+8,14),cyl('x',0,0,5.38,x1-8,x1,14),cyl('x',0,0,2,x0-2,x1+2,10)),'steel']];
const rp=(c)=>[-1,1].map(s=>T(0,c[1]-46,c[0]+s*83));
P('ams3-roller-front','גליל תמיכה קדמי','Front spool roller',{d:UP,k:6},roll(-213,213),rp(FA)); P('ams3-roller-rear','גליל תמיכה אחורי','Rear spool roller',{d:UP,k:6},roll(-201,143),rp(RA));
P('ams3-roller-bearing','תותב גליל','Roller bushing',{d:UP,k:7,basis:'est'},[tube('x',0,0,4.4,2.05,-1.6,1.6,14),'cream'],[...rp(FA).flatMap(m=>[-215.2,215.2].map(x=>mat(T(x,0,0),m))),...rp(RA).flatMap(m=>[-203,145].map(x=>mat(T(x,0,0),m)))]);
// divider hoops with RFID antennas
const hoop=ext('x',circ(0,0,101.6,44).subtract(circ(0,0,86,40)),-2.6,2.6).subtract(ext('x',circ(0,0,96,40).subtract(circ(0,0,90,40)),-1,4));
const dv=[...[-130.5,-43.5,43.5,130.5].map(x=>T(x,FA[1],FA[0])),...[-116.5,-29.5,143].map(x=>T(x,RA[1],RA[0]))];
P('ams3-divider','טבעת חוצצת בין גלילים','Spool divider ring',{d:UP,k:12},[hoop,'smokeblack'],dv);
P('ams3-antenna','אנטנת RFID','RFID antenna',{d:UP,k:14,src:['flow3']},[ext('x',circ(0,0,95.6,40).subtract(circ(0,0,90.6,40)),1.1,1.9),'copper'],dv);
P('ams3-dry-bar','מוט מפריד בתא הייבוש','Dryer slot divider bar',{d:UP,k:12,basis:'photo'},[ext('x',circ(...RA,SR-.3,64).subtract(circ(...RA,SR-7,64)),55.6,59.4).intersect(under(870,870)),'dark']);
// dryer cover
const dc=(d)=>ext('x',CrossSection.hull([circ(RA[0]-4,RA[1]+2,102.2-d,48),rect(RA[0]-90,RA[0]+98-d,RA[1]+16,RA[1]+30)]),-26+d,140-d);
P('ams3-dryer-cover','מכסה תא הייבוש','Filament dry box cover',{d:UP,k:22,src:['flow3']},[dc(0).subtract(dc(1.8)).subtract(under(RA[1]+28,RA[1]+28)),'clear']);
P('ams3-dryer-magnet','מגנט מכסה הייבוש','Dry box cover magnet',{d:UP,k:20,src:['flow3']},[rbox(-4,4,RA[1]+24,RA[1]+27.6,-3,3,.6,.2),'magnet'],[T(-10,0,-76),T(124,0,-76),T(-10,0,-268),T(124,0,-268)]);
// dryer under the rear slots
ctx({...C,src:['flow3']});
P('ams3-dryer-box','בית יחידת הייבוש','Dryer module housing',{d:K,k:8,basis:'photo'},[rbox(5,196,716,790,-246,-124,6,1).subtract(U(rbox(7.2,193.8,718.2,800,-243.8,-126.2,4,0),rbox(20,120,700,730,-140,-120,2,0))).subtract(ext('x',circ(...RA,SR+2.6,48),-10,210)),'black']);
blower('ams3-dryer-fan','מפוח ייבוש','Dryer blower',{...C,src:['flow3'],d:K,k:20,basis:'photo'},T(150,722,-186),{R:32,th:22,w:30,out:4,m:'black',blades:20});
P('ams3-dryer-heater','גוף חימום לייבוש','Dryer heater',{d:K,k:18,basis:'doc'},[[U(...[...Array(18)].map((_,i)=>box(14+i*4.8,14.8+i*4.8,722,750,-232,-196))),'alu'],[U(box(10,104,730,734,-233,-195),box(10,104,741,745,-233,-195)),'zinc']]);
P('ams3-dryer-board','לוח חשמל לייבוש','Dryer power board',{d:K,k:16,basis:'est'},pcb(92,40,{chips:[[10,6,8,8]],conns:[[-36,0,8,12,8]],caps:[[-16,-8,7,16],[34,6,5,12]],tall:[[18,-10,16,12,14]],fill:12}),[T(58,720,-158)]);
S('ams3-dryer-screw','בורג יחידת הייבוש','Dryer module screw','BT3*8',[[13,-238],[188,-238],[13,-132],[188,-132]].map(([x,z])=>[[x,716,z],DN]),{parent:'ams3-dryer-box',basis:'est',head:'pan'});
P('ams3-vent-flap','מדף פתח אוויר','Air inlet and outlet flap',{d:DN,k:14},[U(rbox(-24,24,-1,1,-9,9,1,.2),cyl('x',0,-9,1.6,-26,26,10)),'dark'],[T(44,712.6,-228),T(150,712.6,-228)]);
P('ams3-th-sensor','חיישן טמפרטורה ולחות','Temperature and humidity sensor',{d:DN,k:12},[[box(-8,8,0,1.4,-6,6),'pcb'],[box(-2,2,-1.4,-.01,-2,2),'chip']],[T(-60,793,-170),T(-60,741,126)]);
P('ams3-desiccant','שקית מייבש לחות','Desiccant pack',{d:UP,k:10,src:['unbox','flow3']},[rbox(-7,7,-30,30,-34,34,5,2,'x'),'white'],[[166,884,-206],[184,884,-206],[166,884,-130],[184,884,-130]].map(p=>T(...p)));
// lid
ctx({...C,src:['flow3','unbox']});
const LX=cs([[-241.4,800],[241.4,800],[241.4,950],[241.4,1016],[-241.4,1016],[-241.4,950]]).offset(-62,'Round',2,40).offset(62,'Round',2,40).add(rect(-241.4,241.4,800,950));
const LZ=cs([[239,RF[1]-20],[239,905],[222,950],[170,985],[70,1010],[-60,1016],[-240,1016],[-307,985],[-307,RB[1]-30]]).offset(-26,'Round',2,36).offset(26,'Round',2,36).add(cs([[239,840],[239,890],[-307,970],[-307,945]]));
const lidS=(d)=>ext('z',d?LX.offset(-d,'Round',2,30):LX,-330,270).intersect(ext('x',d?LZ.offset(-d,'Round',2,30):LZ,-260,260)).intersect(plan(d-.4));
const overRim=(e)=>under(rim(400)+e,rim(-400)+e), l0=lidS(0), l1=lidS(2.4);
P('ams3-lid','מכסה עליון כהה','AMS top lid',{d:UP,k:40},[l0.subtract(l1).subtract(overRim(5)),'smoke']);
P('ams3-lid-frame','מסגרת המכסה','Lid frame',{d:UP,k:38,basis:'photo'},[l0.subtract(lidS(4)).intersect(overRim(4.98)).subtract(overRim(.6)).add(H(rbox(-76,76,rim(236)+1.4,rim(236)+6,232,250,3,1),box(-80,80,rim(236)+.8,rim(236)+5,232,236))),'black']);
P('ams3-strut','זרוע תמיכה כתומה','Orange lid strut',{d:UP,k:30},[rbox(-1.6,1.6,-62,48,-8,8,3,.4,'x').subtract(U(ext('x',stad([0,-44],[0,-8],3.4,12),-4,4),ext('x',stad([0,8],[0,32],3.4,12),-4,4))),'orange'],[-1,1].map(s=>T(s*227,934,-104)));
P('ams3-strut-hinge','ציר הזרוע','Strut hinge block',{d:UP,k:34},[rbox(-6,6,-12,12,-14,14,3,.8,'x').subtract(box(-2,2,-14,8,-10,10)),'black'],[-1,1].map(s=>T(s*227,982,-104)));
S('ams3-strut-screw','בורג ציר הזרוע','Strut hinge screw','M3*8',[-1,1].flatMap(s=>[-10,10].map(d=>[[s*221,984,-104+d],[-s,0,0]])),{parent:'ams3-strut-hinge',basis:'photo',specBasis:'est'});
P('ams3-lid-hinge','ציר המכסה','Lid rear hinge',{d:[0,.7,-1],k:36,basis:'photo'},[U(rbox(-22,22,-9,9,-4,3,2,.5,'z'),cyl('x',9,0,3,-20,20,14)),'dark'],[-120,120].map(x=>T(x,946,-299)));
S('ams3-lid-hinge-screw','בורג ציר המכסה','Lid hinge screw','M3*6',[-120,120].flatMap(x=>[-14,14].map(d=>[[x+d,942,-303],K])),{parent:'ams3-lid-hinge',basis:'est'});
P('ams3-lid-hall','חיישן ומגנט מכסה','Lid Hall sensor and magnet',{d:UP,k:26,basis:'est'},[[box(200,214,rim(20)+.2,rim(20)+1.6,14,24),'pcb'],[box(204,210,rim(20)+2,rim(20)+4,16,22),'magnet']]);
// =============== feeder bar ===============
asm('amsl','AMS 3H: יחידת ההזנה'); const L={asm:'amsl',step:21};
ctx({...L,src:['fgear','flow3']});
const by=884, gy=906, bz=-22;
let bb=rbox(-198,198,by-42,by+4,-62,18,5,1).subtract(rbox(-195.4,195.4,by-39,by+20,-59.4,15.4,3,0)).add(U(...BX.map(x=>box(x-17,x+17,by-39.2,by-6,-59.6,15.6)),...[-1,1].map(s=>box(Math.min(s*198,s*224),Math.max(s*198,s*224),by-1,by+3,-48,4))));
bb=bb.subtract(U(...BX.map(x=>rbox(x-14.6,x+14.6,by-36,by+4,-57,13,2,0)),...BX.map(x=>cyl('y',x,2,2.3,by-60,by-20,12)),...BX.slice(0,4).map(x=>cyl('y',x+6,-46,2.3,by-60,by-20,12))));
P('ams3-feed-base','תושבת תחתונה של יחידת ההזנה','Feeder lower shell',{d:[0,0,0],k:0},[bb,'black']);
S('ams3-feed-base-screw','בורג יחידת ההזנה','Feeder lower shell screw','M3*8',[-1,1].flatMap(s=>[-40,-4].map(z=>[[s*214,by+3,z],UP])),{parent:null,d:UP,k:3,specBasis:'est'});
P('ams3-d-shaft','ציר D לגלגלי הנדנדה','D-shaft of the rocker gears',{d:UP,k:10},[cyl('x',gy-20,bz+8,2.5,-190,190,12).subtract(box(-195,195,gy-18.3,gy-10,bz,bz+16)),'steel']);
P('ams3-round-shaft','ציר עגול לגלגלי המתכת','Round shaft of the metal gears',{d:UP,k:10},[cyl('x',gy-20,bz-12,2,-190,190,12),'steel']);
P('ams3-rocker-gear','גלגל נדנדה כתום','Orange rocker gear',{d:UP,k:14},[U(gear('x',0,0,11,30,-3.4,3.4,2.55,1.2),tube('x',0,0,6,2.55,3.3,8,16),box(-1.6,1.6,3,20,-3,3)),'orange'],BX.map(x=>T(x+9,gy-20,bz+8)));
P('ams3-metal-gear','גלגל הזנה ממתכת','Metal feeder gear',{d:UP,k:15},[U(gear('x',0,0,7,24,-3,3,2.05,.6),tube('x',0,0,5,2.05,2.9,6,16)),'steel'],BX.map(x=>T(x,gy-20,bz-12)));
P('ams3-gear-spring','קפיץ גלגל ההזנה','Feeder gear spring',{d:UP,k:16},[spring('x',0,0,3.6,.5,6.2,15,4),'zinc'],BX.map(x=>T(x-24,gy-20,bz-12)));
S('ams3-shaft-screw','בורג קצה הציר','Shaft end screw','M2.5*6',[-1,1].flatMap(s=>[[s*184,gy-14,bz+8],[s*184,gy-14,bz-12]]).map(p=>[p,UP]),{parent:'ams3-d-shaft',specBasis:'est'});
P('ams3-shaft-block','גוש קצה לצירים','Shaft end block',{d:UP,k:8},[rbox(-6,6,gy-26,gy-14,bz-18,bz+14,2,.5).subtract(U(cyl('x',gy-20,bz+8,2.6,-10,10,12),cyl('x',gy-20,bz-12,2.1,-10,10,12))),'black'],[T(-184,0,0),T(184,0,0)]);
// selector rod
let rod=U(rbox(-204,206,gy-3,gy+4,bz+9,bz+16,1.4,.4),H(box(-226,-204,gy-1,gy+3,bz+10,bz+15),box(-206,-202,gy-3,gy+4,bz+9,bz+16)),H(box(206,226,gy-1,gy+3,bz+10,bz+15),box(203,207,gy-3,gy+4,bz+9,bz+16)),...[...Array(30)].map((_,i)=>box(6+i*3,7.6+i*3,gy+3.9,gy+5.4,bz+9.4,bz+15.6)),...BX.map(x=>box(x-5,x+5,gy-8,gy-2.9,bz+10,bz+15)));
P('ams3-selector','מוט בורר כתום','Orange selector rod',{d:UP,k:20},[rod,'orange']);
P('ams3-guide-block','גוש הובלה למוט הבורר','Selector guide block',{d:UP,k:22},[rbox(-8,8,gy-6,gy+8,bz+4,bz+21,2,.5).subtract(box(-10,10,gy-3.4,gy+4.4,bz+8.6,bz+16.4)),'black'],[T(-114,0,0),T(114,0,0)]);
canMotor('ams3-selector-motor','מנוע הבורר','Selector motor',{...L,src:['fgear','flow3'],d:[0,1,.4],k:26,basis:'doc'},mat(T(50.6,gy+6.4,bz),RX(PI/2)),{r:12,len:24,shaft:8,sr:1.5,pinion:[3.5,7.8,5,16],m:'black'});
P('ams3-selector-gear','גלגל הפחתה לבורר','Selector reduction gear',{d:[0,1,0],k:24,basis:'photo'},[U(gear('z',66,gy+9,11,34,bz+4,bz+7.4,1.5,1),gear('z',66,gy+9,4.6,12,bz+7.3,bz+15.6,1.5,.9)),'orange']);
canMotor('ams3-feed-motor','מנוע ההזנה','Feeder motor',{...L,src:['fgear','flow3'],d:DN,k:12,basis:'doc'},mat(T(-24,by-22,bz-2),RZ(-PI/2)),{r:11,len:30,shaft:16,sr:1.5,m:'zinc'});
P('ams3-feed-worm','חילזון הזנה כתום','Orange feeder worm',{d:[1,-.4,0],k:14},[U(cyl('x',by-22,bz-2,4.2,-20,-9,16),spring('x',by-22,bz-2,4.4,1,-20,-9,4)).subtract(cyl('x',by-22,bz-2,1.52,-40,0,10)),'orange']);
P('ams3-feed-worm-gear','גלגל חילזון להזנה','Feeder worm gear',{d:UP,k:12,basis:'photo'},[gear('x',gy-20,bz+8,9,26,-19,-14,2.55,1),'white']);
// funnels
P('ams3-funnel-front','משפך כניסה קדמי','Front filament funnel',{d:[0,.8,1],k:30,src:['flow3']},[U(cone('y',0,0,3.4,4.2,-22,4,16),cone('y',0,0,4.2,7.4,4,16,16)).subtract(U(cyl('y',0,0,2,-40,6,12),cone('y',0,0,2,6.2,5,16.1,16))),'orange'],BX.map(x=>mat(T(x,gy+6,11),RX(.62))));
P('ams3-funnel-rear','משפך כניסה אחורי','Rear filament funnel',{d:[0,1,-.3],k:30,src:['flow3']},[U(cone('y',0,0,3.4,4,-22,6,16),rbox(-6,6,6,15,-4,4,2,.4)).subtract(U(cyl('y',0,0,2,-40,8,12),rbox(-4.6,4.6,7.6,16,-2.6,2.6,1,0))),'orange'],BX.slice(0,4).map(x=>mat(T(x+6,gy+8,-50),RX(-.3))));
P('ams3-funnel-cup','כוס גומי למשפך','Funnel rubber cup',{d:[0,.8,1],k:32,src:['fgear']},[tube('y',0,0,11,8.4,3,9,20).add(tube('y',0,0,8.6,5.2,1.6,3.4,20)),'rubber'],BX.map(x=>mat(T(x,gy+6,11),RX(.62))));
// indicator board, cover, number strip
P('ams3-led-bar','לוח נוריות חיווי','Indicator light board',{d:UP,k:34,src:['fgear','flow3']},[[rbox(-186,186,gy+21,gy+22.2,-42,-30,3,.1),'pcb'],[U(...X9.map(i=>box((i-4)*42-2,(i-4)*42+2,gy+22.21,gy+23.4,-38,-34))),'label'],[U(...X9.map(i=>box((i-4)*42+6,(i-4)*42+9,gy+22.21,gy+23,-38,-35))),'chip']]);
S('ams3-led-screw','בורג לוח הנוריות','Indicator board screw','BT2*5',[-114,38,114].map(x=>[[x,gy+22.2,-36],UP]),{parent:'ams3-led-bar',basis:'photo',specBasis:'est',head:'pan'});
const cv=(d)=>H(box(-200+d,200-d,by+4,by+10,-64+d,20-d),box(-198+d,198-d,gy+22,gy+27-d,-50+d,-12-d));
P('ams3-feed-cover','מכסה שקוף כהה ליחידה','Smoke feeder cover',{d:UP,k:44},[cv(0).subtract(cv(2)).subtract(U(box(-196,196,by-4,by+4.01,-70,30),...BX.map(x=>cyl('y',0,0,11.4,-20,40,24).transform(mat(T(x,gy+6,11),RX(.62)).elements)),...BX.slice(0,4).map(x=>rbox(x-1.5,x+13.5,gy,gy+40,-66,-42,3,0)),...[-1,1].map(s=>box(s*199-4,s*199+4,gy-6,gy+7,bz+6,bz+19)))),'smoke']);
P('ams3-number-strip','פס מספרים','Slot number strip',{d:UP,k:48,basis:'photo'},[[rbox(-190,190,gy+27.05,gy+27.6,-46,-17,3,.05).subtract(U(...[...Array(6)].map((_,i)=>rbox(-176+i*60,-142+i*60,gy+20,gy+30,-42,-24,1.4,0)))),'black'],[ext('y',CrossSection.union(X9.map(i=>digit(i+1,0,0,5,.8).mirror([0,1]).translate([-134+i*34-(i>7?14:0)-2,i%2?-36:-22]))),gy+27.61,gy+27.75),'label']]);
S('ams3-feed-cover-screw','בורג מכסה היחידה','Feeder cover screw','M3*8',[[-190,by+10,-58],[190,by+10,-58],[-190,by+10,14],[190,by+10,14]].map(p=>[p,UP]),{parent:'ams3-feed-cover',basis:'est'});
// =============== tube guide, control board, tool fan ===============
asm('amsg','AMS 3H: צינורות ובקרת כלים'); const G={asm:'amsg',step:21};
ctx({...G,src:['main','flow3']});
const gx=(i)=>(i-4)*31;
let tg=rbox(-150,150,692,752,-17,10,3,.6).subtract(U(...X9.map(i=>cyl('y',gx(i),-4,3.2,680,760,14)),...[...Array(8)].map((_,i)=>rbox(gx(i)+9,gx(i)+22,680,760,-20,2,3,0)),box(-152,152,700,748,2,12)));
tg=tg.add(U(rbox(-150,150,692,700,-17,12,3,.5),box(-150,150,722,724.4,-17,3))).subtract(U(...X9.map(i=>cyl('y',gx(i),-4,3.2,680,760,14))));
P('ams3-tube-guide','מוביל צינורות PTFE','PTFE tube guide',{d:[0,0,0],k:0},[tg,'black']);
S('ams3-tube-guide-screw','בורג מוביל הצינורות','Tube guide screw','M3*8',[-140,140].flatMap(x=>[708,742].map(y=>[[x,y,2],F])),{parent:null,basis:'photo',specBasis:'est',d:F,k:2});
P('ams3-guide-ring','מחבר צינור עם טבעת כתומה','Tube connector with orange ring',{d:DN,k:10,basis:'photo'},[[tube('y',0,0,4.6,2.2,686,691.9,16),'dark'],[tube('y',0,0,3.7,2.2,683,685.9,16),'orange']],X9.map(i=>T(gx(i),0,-4)));

P('ams3-cross-beam','קורת נשיאה','Cross beam',{d:[0,1,0],k:6,basis:'photo'},[U(rbox(-222,222,755,776,-30,-14,2,.5),...[-1,1].map(s=>box(s*140-9,s*140+9,738,757,-20,-15))).subtract(U(...[...Array(9)].map((_,i)=>box(-204+i*46,-164+i*46,758,780,-28,-16)))),'black']);
// tool control board
P('ams3-tcb','לוח בקרת הכלים','Tool control board',{d:F,k:12},[...pcb(186,46,{holes:[[-88,-18],[88,-18],[-88,18],[88,18]],chips:[[-30,0,9,9],[10,2,7,7],[46,-4,6,6]],caps:[[60,-10,5,7],[72,-10,5,7]],conns:[[84,4,5,14,5]],blacks:X9.map(i=>[(i-4)*19,18.5,13,8,7]),fill:26}).map(([g,m])=>[g.rotate([90,0,0]).translate([0,724,14]),m])]);
P('ams3-tcb-cover','מכסה שקוף ללוח הבקרה','Tool control board cover',{d:F,k:20},[rbox(-97,97,699,751,13,26,6,1,'z').subtract(U(rbox(-95,95,701,749,8,24.4,5,0,'z'),box(-90,90,690,706,10,24))).add(U(...[-1,1].map(s=>rbox(s*101-6,s*101+6,740,752,13,16,3,.3,'z')))),'smoke']);
S('ams3-tcb-screw','בורג לוח בקרת הכלים','Tool control board screw','M3*6',[-1,1].map(s=>[[s*102,746,16],F]),{parent:'ams3-tcb-cover',specBasis:'est'});
P('ams3-tcb-numbers','מספרי השקעים','Socket numbers',{d:F,k:24,basis:'photo'},[ext('z',CrossSection.union(X9.map(i=>digit(i+1,(i-4)*19,707.5,5.4,.8))),26.02,26.2),'label']);
P('ams3-tool-plug','תקע 6 פינים של הכלי','Tool 6-pin plug',{d:[0,-1,.2],k:14},[rbox(-6.4,6.4,687,698.6,13,26,1.6,.5),'black'],X9.map(i=>T((i-4)*19,0,0)));
// tool cooling fan
P('ams3-tool-fan-duct','תעלה מתרחבת למאוורר הכלים','Tool cooling fan duct',{d:K,k:30,src:['main']},[U(H(box(-34,34,712,716,-52,-34),box(-50,50,662,665,-60,-30))).subtract(U(H(box(-32.4,32.4,711,717,-50.4,-35.6),box(-48.4,48.4,661,665.1,-58.4,-31.6)))).add(U(...[-22,0,22].map(x=>H(box(x*.6-.7,x*.6+.7,712,714,-51,-35),box(x-.7,x+.7,662,664,-59,-31))))),'black']);
blower('ams3-tool-fan','מאוורר קירור הכלים','PrintTool cooling fan',{...G,src:['main'],d:K,k:22,basis:'doc'},mat(T(0,740,-20),RZ(-PI/2),RX(0),new THREE.Matrix4().makeBasis(new THREE.Vector3(1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(0,1,0))),{R:24,th:16,w:40,out:2,m:'black',blades:20});
S('ams3-tool-fan-screw','בורג מאוורר הכלים','Tool fan screw','M3*8',[[-28,764-6,-20],[28,722,-20]].map(p=>[p,K]),{parent:null,d:K,k:32,basis:'photo',specBasis:'est'});
// tubes and cables down to the tools
ctx({...G,step:22,src:['tool','unbox','main']});
const tx=(i)=>i===HOME?0:DX(i), tz=(i)=>i===HOME?HZ:TZ, top=TIP+134;
const run=(i,a,dx)=>i===HOME?[a,[a[0],a[1]-20,a[2]],[dx+2,top+44,HZ-3],[dx,top+16,HZ],[dx,top-1,HZ]]:[a,[a[0],a[1]-16,a[2]+3],[a[0]*.7+tx(i)*.3,652,60],[tx(i)+dx,650,150],[tx(i)+dx,628,TZ-4],[tx(i)+dx,top+18,TZ],[tx(i)+dx,top-1,TZ]];
for(const i of X9){ P('ams3-tool-tube-'+(i+1),'צינור פילמנט לכלי '+(i+1),'Filament tube, tool '+(i+1),{d:DN,k:40,basis:'doc'},[path(run(i,[gx(i),683,-4],2.2),1.9,{n:7,seg:26}),'clear']);
  P('ams3-tool-cable-'+(i+1),'כבל 6 פינים לכלי '+(i+1),'6-pin cable, tool '+(i+1),{d:DN,k:41,basis:'doc'},[path(run(i,[(i-4)*19,687,19.5],-2),1.7,{n:7,seg:26}),'black']); }
P('ams3-tube-ring','טבעת גומי לצינור','Rubber cable ring',{d:DN,k:44},[U(tube('y',2.2,0,3.1,1.95,-2.4,2.4,12),tube('y',-2,0,2.9,1.75,-2.4,2.4,12)),'rubber'],X9.flatMap(i=>[top+4,top+(i===HOME?13:22)].map(y=>T(tx(i),y,tz(i)))));
}
