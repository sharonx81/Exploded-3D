// H2 body: linings, chamber heating and filtering, electronics, purge, rear panel.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { pcb,slots,loc,cable,fan,blower,psu,canMotor } from '../engine/std.mjs';
import { ZF,ZB,at } from './h2util.mjs';
const PI=Math.PI;
const BACK=(x,y,z)=>mat(T(x,y,z),RX(-PI/2));   // lies on the back: components to -Z, local x stays, local z -> y
const FRONT=(x,y,z)=>mat(T(x,y,z),RX(PI/2));
export default function rear(o={}){
// ---------- right lining with chamber heater, filter, exhaust
asm('air','חימום, סינון ואוורור');
ctx({asm:'air',step:8,src:['heat']});
const prof=(x0,x1,t=0)=>ext('x',cs([[-210,45+t],[-170-t,45+t],[-170-t,432-t],[-186,455-t],[-210,455-t]]),x0,x1);
let lr=prof(27,205).subtract(U(prof(29,203,2),box(29,203,47,453,-220,-172-1e-3).intersect(prof(29,203,2)),box(29,203,47,453,-230,-205)));
lr=lr.subtract(U(box(62,188,296,430,-175,-160),...[...Array(18)].map((_,i)=>rbox(62+i*7,65.6+i*7,92,208,-180,-160,1.2,0,'z')))).add(U(box(58,192,292,296,-206,-170.5),box(58,62,292,434,-206,-170.5),box(188,192,292,434,-206,-170.5),box(31,200,250,252,-206,-171),...[60,130,180].map(x=>box(x-.8,x+.8,212,250,-200,-171))));
P('lining-right-base','דופן פנימית ימנית: בסיס','Inner lining base (right)',{d:[0,0,0],k:0},[lr,'black']);
P('ptc-heater','גוף חימום PTC לתא','Chamber heater unit (PTC)',{d:[0,0,-1],k:4,src:['heat','intro']},[[U(...[...Array(26)].flatMap((_,i)=>[box(66+i*4.3,66.7+i*4.3,96,204,-190,-178)]),box(62,182,92,95.8,-192,-176),box(62,182,204.2,208,-192,-176)),'alu'],[U(...[0,1,2].map(i=>box(64,180,120+i*28,124+i*28,-190.5,-177.5))),'zinc'],[U(box(54,62,94,206,-191,-177),box(182,190,94,206,-191,-177)),'black']]);
P('ptc-cable','כבל גוף החימום','Heater power cable',{d:[0,0,-1],k:6,basis:'photo'},[[path([[58,104,-192],[50,84,-200],[30,60,-228],[-20,56,-240],[-70,72,-240]],1.7,{n:8}),'red'],[path([[58,110,-192],[46,88,-203],[26,64,-232],[-24,60,-243],[-76,78,-243]],1.7,{n:8}),'black']]);
fan('heat-fan','מאוורר סחרור חום','Chamber heat circulation fan',{asm:'air',step:8,src:['heat'],d:[0,0,-1],k:10,basis:'doc'},mat(T(122,150,-193),RX(-PI/2)),{size:112,th:22,blades:9,m:'black',mr:'dark',spec:'BT4*32'});
// filter pack, front side
ctx({asm:'air',step:8,src:['filt','intro']});
P('filter-carbon','מסנן פחם פעיל','Activated carbon air filter',{d:[0,0,1],k:4},[[box(66,184,300,426,-186.5,-179),'foam'],[box(120,130,296.5,299.9,-184,-181),'orange']]);
P('filter-hepa','מסנן HEPA H12','H12 HEPA filter',{d:[0,0,1],k:3,basis:'doc'},[[ext('y',cs([...Array(41)].flatMap((_,i)=>[[66+i*2.95,i%2?-196:-188]]).concat([...Array(41)].flatMap((_,j)=>{const i=40-j;return [[66+i*2.95,(i%2?-196:-188)-.7]];}))),300,426),'label']]);
P('filter-pre','מסנן מקדים G3','G3 pre-filter',{d:[0,0,1],k:5,basis:'doc'},[box(66,184,300,426,-178.7,-176.2),'white']);
let lv=rbox(60,190,294,432,-175.6,-166.6,3,.8,'z').subtract(rbox(63,187,297,429,-177,-169,2,0,'z')).subtract(U(...[...Array(17)].map((_,i)=>rbox(66+i*7.1,69.8+i*7.1,302,424,-180,-160,1.6,0,'z'))));
P('filter-cover','מכסה מסנן הפחם','Air filter cover',{d:[0,0,1],k:10},[lv.add(U(box(64,186,360,363,-172,-167.5))),'black']);
// rear half
ctx({asm:'air',step:9,src:['heat','exh','exfan']});
let lu=ext('z',rect(29,204,48,452,3),-216,-213.6).add(ext('z',rect(29,204,48,452,3).subtract(rect(31,202,50,450,2)),-250,-213.7)).subtract(U(cyl('z',124,360,57,-230,-200,48),box(66,178,94,206,-230,-200),box(56,192,296,420,-260,-240),box(29,60,40,80,-260,-240)));
lu=lu.subtract(box(186,206,306,352,-260,-217)).add(U(box(52,56,292,424,-246,-213.7),box(192,196,292,424,-246,-213.7),box(52,196,292,295.6,-246,-213.7),...[60,186].map(x=>cyl('z',x,75,3,-222,-213.7,14))));
P('lining-right-cover','דופן פנימית ימנית: מכסה עליון','Inner lining upper cover (right)',{d:[0,0,-1],k:16},[lu,'dark']);
S('lining-right-screw','בורג חיבור הדופן','Lining cover screw','BT3*8',[[36,440],[197,440],[46,284],[197,284],[36,110],[36,60],[197,60]].map(([x,y])=>[[x,y,-216],[0,0,-1]]),{parent:'lining-right-cover',d:[0,0,-1],k:40});
P('nano-glue','דבק ננו','Nano glue pad',{d:[0,0,-1],k:15},[box(-7,7,-5,5,-213.4,-210.6),'clear'],[T(48,262,0),T(110,268,0)]);
fan('exhaust-fan','מאוורר פליטה','Chamber exhaust fan',{asm:'air',step:9,src:['exfan','intro'],d:[0,0,-1],k:22,basis:'doc'},mat(T(124,358,-216.2),RX(-PI/2)),{size:118,th:24,blades:9,m:'black',mr:'dark'});
P('soft-screw','בורג רך מסיליקון','Soft screw',{d:[0,0,-1],k:26,src:['exfan','heat']},[[U(cyl('z',0,0,1.9,-243,-212,12),cyl('z',0,0,4,-212.4,-211,14),cyl('z',0,0,3.4,-242.8,-240.6,14)),'rubber']],[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>T(124+a*48.4,358+b*48.4,0)));
const lou=[rbox(58,190,-8,8,-252.6,-250.4,1,.3,'z').add(U(cyl('x',7,-250.4,1.5,54,194,10),box(100,102,-7,7,-250.5,-248),box(146,148,-7,7,-250.5,-248))),'black'];
P('exhaust-louver','תריס פליטה','Active chamber exhaust louver',{d:[0,0,-1],k:32,src:['exh']},[lou],[...Array(7)].map((_,i)=>T(0,305+i*17,0)));
P('exhaust-rack','פס שיניים לתריסים','Exhaust rack',{d:[0,0,-1],k:30,src:['servo']},[U(box(182.6,186,298,420,-249,-246),...[...Array(16)].map((_,i)=>box(180.6,182.7,340+i*3,341.6+i*3,-249,-246))),'zinc']);
P('filter-flap','מדף מעבר סינון','Filter switch flap',{d:[0,0,-1],k:8,src:['intro','servo']},[U(box(64,186,312,424,-204,-202.4),...[...Array(7)].map((_,i)=>box(64,186,318+i*17,320+i*17,-206,-203.9)),box(122,128,300,424,-208,-203.9)).subtract(grid('z',70,180,16,322,418,14,2.4,-210,-200)),'black']);
P('flap-rack','פס שיניים למדף','Flap rack',{d:[0,0,-1],k:9,src:['servo']},[U(box(161,165,296,420,-209.6,-206.1),...[...Array(30)].map((_,i)=>box(164.9,167.2,298+i*4,299.8+i*4,-209.6,-206.1))),'black']);
const servo=(id,he,en,x,y,z,k)=>{ P(id,he,en,{d:[0,0,-1],k,src:['servo']},[[rbox(x-6,x+6,y-11.5,y+11.5,z-20,z,1,.4,'z').add(box(x-6,x+6,y-16,y+16,z-6.5,z-4.5)),'blue'],[U(cyl('z',x,y+5.6,5.6,z,z+3.4,20),cyl('z',x,y+5.6,2.2,z+3.3,z+7,12)),'white']]); S(id+'-screw','בורג '+he,en+' screw','BT2*8',[[[x,y+14,z-6.5],[0,0,-1]],[[x,y-14,z-6.5],[0,0,-1]]],{parent:id,head:'pan'}); };
servo('flap-servo','סרוו מדף הסינון','Filter flap servo',181,262,-219,20); servo('exhaust-servo','סרוו תריסי הפליטה','Chamber exhaust servo',198.6,330,-226,20);
P('flap-gear','גלגל שיניים של המדף','Flap gear',{d:[0,0,-1],k:12,src:['servo']},[gear('z',181,267.6,15,24,-211.8,-207,2.25,2),'black']); P('exhaust-gear','גלגל שיניים של התריסים','Exhaust gear',{d:[0,0,-1],k:28,src:['servo']},[gear('z',192.4,335.6,6.4,12,-224.6,-219,2.25,1.4),'black']);
S('servo-gear-screw','בורג גלגל הסרוו','Servo gear screw','M2*5',[[[181,267.6,-207],[0,0,1]]],{parent:'flap-gear',d:[0,0,-1],k:11,specBasis:'est',head:'pan'});
P('gear-magnet','מגנט בגלגל השיניים','Gear magnet',{d:[0,0,-1],k:13,src:['servo']},[box(171,178,260,262.6,-211.6,-209),'magnet']);
P('flap-hall','לוח חיישן הול למדף','Flap Hall sensor board',{d:[0,0,-1],k:22,basis:'doc',src:['servo','mc']},pcb(16,9,{chips:[[2,0,3,2]],conns:[[-5,0,4,6,4]]}),[BACK(190,236,-216.1)]);
// auxiliary part cooling fan on the left wall
ctx({asm:'air',step:10,src:['aux','intro']});
const ax=cs([[-227.4,226],[-200,226],[-190,240],[-190,372],[-198,400],[-198,428],[-227.4,428]]);
let af=ext('z',ax,-62,72); af=af.subtract(ext('z',ax.offset(-2.2,'Round',2,16),-59.8,69.8)).subtract(U(slots('z',-216,290,1,1,1,1,0,1),...[...Array(13)].map((_,i)=>box(-224,-195,246+i*7,249.4+i*7,-70,-55)),...[...Array(13)].map((_,i)=>box(-224,-195,246+i*7,249.4+i*7,64,80)),box(-221,-200,424,432,-56,66),box(-240,-224,232,422,-56,66)));
P('aux-fan-housing','מארז מאוורר העזר','Auxiliary fan housing',{d:[1,0,0],k:30},[af.subtract(U(...[[-48,412],[58,412],[-48,242],[58,242]].map(([z,y])=>ext('x',stad([z,y-5],[z,y+5],3.4),-204,-180)))),'black']);
P('aux-fan-back','גב מאוורר העזר','Auxiliary fan back plate',{d:[-1,0,0],k:2,basis:'photo'},[[rbox(-227.9,-225.6,234,420,-54,64,4,.3,'x').subtract(cyl('x',318,5,34,-250,-220,40)),'black']]);
blower('aux-fan','מאוורר עזר','Auxiliary part cooling fan',{asm:'air',step:10,src:['aux'],d:[1,0,0],k:6,basis:'doc'},mat(T(-225.3,318,5),RZ(-PI/2)),{R:50,th:21,w:46,out:34,m:'black',blades:24});
S('aux-fan-screw','בורג מאוורר העזר','Auxiliary fan screw','BT3*16',[[-48,242],[58,242]].map(([z,y])=>[[-205,y,z],[1,0,0]]),{parent:'aux-fan-housing',d:[1,0,0],k:32,access:14});
P('aux-soft-screw','בורג רך למאוורר העזר','Auxiliary fan soft screw',{d:[1,0,0],k:32},[U(cyl('x',0,0,2,-24,0,12),cyl('x',0,0,4,0,2.4,14)),'rubber'],[T(-205,412,-48),T(-205,412,58)]);
// ---------- left lining, electronics
asm('elec','אלקטרוניקה ודופן שמאלית');
ctx({asm:'elec',step:6,src:['mc','ac']});
const pl=(x0,x1,t=0)=>ext('x',cs([[-214,45+t],[-170-t,45+t],[-170-t,432-t],[-186,455-t],[-226,455-t],[-226,300],[-214,300]]),x0,x1);
let ll=pl(-205,-27).subtract(U(pl(-203,-29,2),box(-203,-29,47,453,-240,-200))).add(U(ext('z',rect(-204,-28,47,300,2),-222,-219.6),...[90,150,210].map(y=>box(-203,-29,y-.8,y+.8,-219.7,-171)),...[-160,-115,-70].map(x=>box(x-.8,x+.8,46,300,-219.7,-171)),...[[-1,1],[-1,-1],[1,1],[1,-1],[-1,0],[1,0]].map(([a,b])=>cyl('z',-116+a*56,228+b*50,2.6,-230,-221.9,12)),cyl('z',-140,122,2.6,-230,-221.9,12),cyl('z',-86,122,2.6,-230,-221.9,12)));
ll=ll.subtract(U(box(-104,-56,38,82,-240,-188),box(-112,-40,398,470,-240,-160),box(-126,-54,300,460,-240,-215)));
P('lining-left','דופן פנימית שמאלית','Inner lining (left)',{d:[0,0,0],k:0,basis:'doc'},[ll,'black']);
S('lining-left-screw','בורג הדופן השמאלית','Left lining screw','BT3*8',[[-196,60],[-196,440],[-36,60]].map(([x,y],i)=>[[x,y,i===1?-226:-222],[0,0,-1]]),{parent:'lining-left',basis:'est',d:[0,0,-1],k:3});
const mh=[[-56,-50],[56,-50],[-56,0],[56,0],[-56,50],[56,50]];
P('mc-board','לוח MC','MC board',{d:[0,0,-1],k:6},pcb(120,110,{holes:mh,chips:[[-10,-8,14,14],[22,-28,9,9],[-34,14,8,8],[12,14,7,7]],conns:[[-44,-42,12,5,6],[-26,-42,10,5,6],[-8,-42,10,5,6],[10,-42,12,5,6],[30,-42,8,5,6],[-44,-26,12,5,6],[-26,-26,8,5,6],[44,-26,6,12,6],[-46,24,12,5,6],[-46,36,12,5,6],[40,8,6,14,6]],blacks:[[-14,50,10,6,8],[4,50,10,6,8],[22,50,10,6,8]],caps:[[36,40,5,12],[36,26,4,10],[-30,-6,3,7]],fill:46}),[mat(BACK(-116,228,-230),T(0,0,0))]);
P('mc-heatsink','גוף קירור של לוח MC','MC board heat sink',{d:[0,0,-1],k:9},[U(box(-26,30,3.4,5.4,18,42),...[...Array(8)].map((_,i)=>box(-26,30,5.3,13,18+i*3.2,19.4+i*3.2))),'alu'],[BACK(-116,228,-230)]);
S('mc-heatsink-screw','בורג גוף הקירור','Heat sink screw','M3*6',loc(BACK(-116,228,-230),[[[-22,5.4,30.6],[0,1,0]],[[26,5.4,30.6],[0,1,0]]]),{parent:'mc-heatsink',specBasis:'est',src:['xymot']});
S('mc-board-screw','בורג לוח MC','MC board screw','BT2*5',loc(BACK(-116,228,-230),mh.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'mc-board',head:'pan'});
P('ac-board','לוח AC','AC board',{d:[0,0,-1],k:6,src:['ac']},pcb(70,56,{holes:[[-27,0],[27,0]],conns:[[-20,-22,12,7,8],[0,-22,12,7,8]],blacks:[[-16,20,16,8,10],[10,20,20,8,10]],tall:[[-10,0,14,18,14],[14,2,10,12,10]],caps:[[24,-14,5,14]],fill:12}),[BACK(-113,122,-230)]);
S('ac-board-screw','בורג לוח AC','AC board screw','BT2*5',loc(BACK(-113,122,-230),[[[-27,1.6,0],[0,1,0]],[[27,1.6,0],[0,1,0]]]),{parent:'ac-board',head:'pan',src:['ac']});
P('ac-cover','מכסה לוח AC','AC board cover',{d:[0,0,-1],k:14,src:['ac']},[rbox(-160,-66,82,166,-249.6,-223,4,.8,'z').subtract(U(rbox(-158,-68,84,164,-247.8,-220,3,0,'z'),box(-150,-126,160,170,-244,-230),slots('z',-113,122,7,60,3,8,-255,-245))).add(box(-119,-107,162,171,-249.6,-247.6)),'black']);
S('ac-cover-screw','בורג מכסה לוח AC','AC board cover screw','BT3*8',[[[-113,167.4,-249.6],[0,0,-1]]],{parent:'ac-cover',src:['ac']});
blower('mc-fan','מאוורר לוח MC','MC board fan',{asm:'elec',step:6,src:['mcfan'],d:[-1,0,0],k:8,basis:'doc'},mat(T(-205.2,200,-196),RZ(PI/2)),{R:20,th:10,w:16,out:4,m:'black',blades:16});
P('mc-fan-soft-screw','בורג רך למאוורר','MC fan soft screw',{d:[-1,0,0],k:14,src:['mcfan']},[U(cyl('x',0,0,1.4,-12,4,10),cyl('x',0,0,3,-13.6,-12,12)),'rubber'],[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>T(-205,200+a*17,-196+b*17)));
P('interface-4pin','לוח ממשק 4 פינים','4-pin interface board',{d:[0,0,-1],k:6,src:['xymot','mc']},[[box(-188,-150,436,454,-243,-241.4),'pcb'],[U(rbox(-183,-171,438,449,-253,-243.05,1,.3,'z').subtract(U(box(-181.6,-172.4,439.4,447.6,-256,-246))),rbox(-167,-155,438,449,-253,-243.05,1,.3,'z').subtract(box(-165.6,-156.4,439.4,447.6,-256,-246))),'black']]);
S('interface-4pin-screw','בורג לוח 4 הפינים','4-pin interface board screw','BT2*5',[[-185.6,451],[-152.4,451]].map(([x,y])=>[[x,y,-243],[0,0,-1]]),{parent:'interface-4pin',head:'pan',src:['xymot']});
// power
ctx({asm:'elec',step:7,src:['psu','heat']});
psu('psu','ספק כוח','Switching power supply',{asm:'elec',step:7,src:['psu'],d:[1,0,-.3],k:20,basis:'doc'},mat(T(107,184,-217.6),RX(-PI/2),RY(PI)),{w:104,d:208,h:30,spec:'M3*5'});
S('psu-screw','בורג ספק הכוח','Power supply screw','BT3*6',[[164,262],[164,130]].map(([x,y])=>[[x,y,-224],[0,0,-1]]),{parent:'psu',m:'blackox',note:'BTW3x6 במדריך'});
P('psu-shield','מכסה שקוף למהדקים','Terminal protective cover',{d:[0,-1,-.2],k:30},[box(58,156,82,97,-249.9,-248.9).add(box(58,156,78,79.6,-249.9,-236)),'clear']);
P('power-socket','שקע חשמל ומפסק','Power socket with switch',{d:[0,0,-1],k:20,src:['sock']},[[rbox(168,198,66,118,-257,-254.2,3,.6,'z').add(rbox(171,195,70,114,-254.3,-228,2,.5,'z')).subtract(U(rbox(174,192,73,89,-260,-238,3,0,'z'),box(174.4,191.6,95.4,110.6,-260,-246))),'black'],[U(box(181.8,184.2,76,82,-252,-238),box(177,178.8,79,85,-252,-238),box(187.2,189,79,85,-252,-238)),'zinc'],[H(box(175,191,96,103,-257.6,-246.5),box(175,191,103,110,-255,-246.5)),'dark']]);
S('power-socket-screw-bt','בורג שקע החשמל','Power socket screw (plastic)','BT3*8',[[[202,92,-250],[0,0,-1]]],{parent:'power-socket',src:['sock']}); S('power-socket-screw-st','בורג שקע החשמל לפח','Power socket screw (sheet)','ST3*8',[[[164,68,-250],[0,0,-1]]],{parent:'power-socket',src:['sock'],m:'zinc'});
P('safety-key-base','בסיס מפתח הבטיחות','Power safety key base',{d:[0,0,-1],k:18,src:['key']},[[U(ext('z',CrossSection.hull([circ(172,150,12,30),circ(158,150,4),circ(186,150,4)]),-246,-243),cyl('z',172,150,11,-252,-236,30)).subtract(cyl('z',172,150,8,-254,-240,26)),'black']]);
S('safety-key-screw','בורג בסיס המפתח','Safety key base screw','BT2.3*7',[[158,150],[186,150]].map(([x,y])=>[[x,y,-246],[0,0,-1]]),{parent:'safety-key-base',head:'pan',src:['key']});
P('safety-key','מפתח בטיחות','Power safety key',{d:[0,0,-1],k:26,src:['key']},[U(cyl('z',172,150,7.7,-258,-240.4,26),cham('z',circ(172,150,12,32),-262,-257.9,.8,0),box(169.6,174.4,144,156,-265,-261.9)),'red']);
P('mains-wires','חוטי מתח','Mains wires',{d:[0,-1,-.3],k:32,basis:'photo'},[[path([[180,72,-236],[160,60,-238],[110,62,-236],[92,74,-238]],1.6,{n:7}),'coilwire'],[path([[186,72,-236],[164,55,-240],[116,56,-240],[104,74,-240]],1.6,{n:7}),'blue'],[path([[176,72,-234],[152,64,-234],[126,66,-232],[116,74,-238]],1.6,{n:7}),'yellow']]);
P('dc-wires','חוטי 24V','24 V wires',{d:[0,-1,-.3],k:34,basis:'photo'},[[path([[140,74,-238],[110,50,-234],[20,50,-236],[-40,120,-240],[-62,180,-236]],1.6,{n:7}),'red'],[path([[150,74,-238],[118,46,-238],[24,46,-240],[-36,120,-244],[-60,172,-240]],1.6,{n:7}),'chip']]);
P('loom','צמת כבלים ללוח AP','MC to AP cable pack',{d:[0,0,-1],k:36,src:['mc','ap']},[path([[-172,262,-238],[-194,300,-238],[-198,400,-238],[-200,500,-236],[-222,560,-226],[-228,572,-180]],2.6,{n:9}),'braid']);
P('sensor-loom','צמת חיישנים','Sensor cable loom',{d:[0,0,-1],k:38,basis:'photo'},[path([[-64,250,-238],[-34,256,-241],[-6,330,-241],[-6,440,-241],[24,452,-240],[90,446,-232]],2.2,{n:9}),'wire']);
// ---------- purge
ctx({asm:'elec',step:10,src:['chute','wiper','intro']});
let ch=H(box(-124,-56,404,412,-216,-176),box(-120,-60,288,296,-258,-216)).subtract(H(box(-122,-58,406,420,-214,-178),box(-118,-62,280,298,-262,-219))).add(box(-122,-118,404,416,-222,-215));
P('purge-chute','מגלשת פסולת','Purge chute',{d:[0,0,-1],k:12},[ch.subtract(box(-119,-61,286,400,-262,-252)),'black']); S('purge-chute-screw','בורג המגלשה','Purge chute screw','BT3*8',[[[-120,410,-222],[0,0,-1]]],{parent:'purge-chute'});
let pw=rbox(-126,-54,404,462,-190,-148,5,1.4,'x').subtract(U(rbox(-123.6,-56.4,400,459.6,-187.6,-150.4,4,0,'x'),box(-122,-84,430,470,-176,-151),box(-80,-58,430,470,-176,-151))).add(U(box(-83.4,-80.6,405,461.6,-189,-149),box(-124,-56,456,462,-190,-178)));
P('purge-wiper','מכלול ניקוי נחיר','Purge wiper',{d:[0,1,.4],k:10},[pw,'dark']);
S('purge-wiper-screw','בורג מכלול הניקוי','Purge wiper screw','BT3*8',[[-118,462,-184],[-62,462,-184]].map(p=>[p,[0,1,0]]),{parent:'purge-wiper'});
P('wiper-pad','להב סיליקון לניקוי','Silicone nozzle wiper',{d:[0,1,.4],k:16},[[U(rbox(-78,-60,440,450,-172,-154,2,.4),...[0,1,2].map(i=>box(-76+i*6,-73+i*6,449.8,458,-170,-156))),'orange'],[box(-79,-59,436,439.8,-174,-152),'black']]);
P('wiper-push-plate','לוחית דוחפת','Purge pushing plate',{d:[0,1,.4],k:15},[[box(-121,-86,430,433,-175,-153).add(box(-121,-118.4,430,452,-172,-156)).add(box(-88.4,-86,430,450,-172,-156)),'black']]);
P('wiper-rods','מוטות דחיפה','Wiper push rods',{d:[0,1,.4],k:17},[[U(rbox(-104,-98,452,474,-182.5,-178.5,1.6,.4),cyl('z',-101,474,3.4,-183,-176,14),rbox(-88,-76,452,478,-182.5,-178.5,2,.4),cyl('z',-86,478,3.2,-183,-175,14),cyl('z',-78,478,3.2,-183,-175,14)),'orange']]);
// ---------- rear panel
ctx({asm:'shell',step:16,src:['rear']});
const X=(u)=>-(u-270)*2.12, Yv=(v)=>620-(v-3)*2.07;
const red=[[174,70],[228,62],[310,62],[364,69],[268,92],[174,148],[364,148],[175,216],[363,216],[174,284],[363,284]], grn=[[173,12],[241,7],[295,7],[364,11],[309,100],[348,100],[253,150],[278,150],[308,172],[260,217],[281,217],[188,258]];
const vent=(x0,x1,y0,y1)=>{ const nx=Math.round((x1-x0)/8),ny=Math.round((y1-y0)/8); return grid('z',x0,x1,nx,y0,y1,ny,2.1,-260,-245,5); };
let rp=ext('z',rect(-211,211,43,611,4),-254,-252.2).subtract(U(box(56,192,296,421,-260,-240),box(-118,-62,286,410,-260,-240),vent(66,188,206,262),vent(-184,-62,206,262),slots('z',96,106,3,96,2.4,6,-260,-245),box(166.4,199.6,64.4,119.6,-260,-240),cyl('z',172,150,12.6,-260,-240,28),box(-187,-151,436,451,-260,-240),box(-186,-160,o.oneChannel?566:554,606,-260,-240),...[1,-1].map(s=>U(ext('z',stad([s*136,(s>0?522:479)-6],[s*136,(s>0?522:479)+6],3),-260,-240))),cyl('z',-40,585,5,-260,-240,16)));
rp=rp.add(U(box(-211,211,43,46,-253,-248),box(-211,211,608,611,-253,-248),...[[ -4,8],[-16,-14]].map(()=>box(-3,3,120,280,-252.3,-250.6))));
P('rear-panel','פאנל אחורי','Rear panel',{d:[0,0,-1],k:4},[rp,'black']);
const lim=(x)=>Math.max(-204,Math.min(204,x));
S('rear-panel-screw-st','בורג לפח בפאנל האחורי','Rear panel sheet-metal screw','ST3*6',red.map(([u,v])=>[[lim(X(u)),Yv(v),-254],[0,0,-1]]),{parent:'rear-panel',m:'zinc',head:'pan'}); S('rear-panel-screw-bt','בורג לפלסטיק בפאנל האחורי','Rear panel plastic screw','BT3*8',grn.map(([u,v])=>[[lim(X(u)),Yv(v),-254],[0,0,-1]]),{parent:'rear-panel',head:'pan'});
if(o.ethernet){ P('network-module','מודול רשת נשלף','Removable network module',{d:[0,0,-1],k:20,src:o.ethernet},[[rbox(-60,-20,436,462,-256.5,-236,2,.5,'z').subtract(box(-48,-33,441,455,-260,-242)),'dark'],[U(box(-46.5,-34.5,442,443.4,-254,-243),...[...Array(8)].map((_,i)=>box(-45.8+i*1.4,-45.1+i*1.4,452.6,453.6,-253,-243))),'gold']]); }
}
