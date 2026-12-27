import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,belt,grid,CrossSection,T,RX,RY,place,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm,STORE } from './reg.mjs';
export const X0=-104,X1=105,Z0=-152,Z1=152,XB=-62,XC=64;
asm('base','בסיס ואלקטרוניקה'); 
ctx({asm:'base',step:4,src:['base']});
// ---- housing
const blk=(i,top)=>{ // i = inset
  const L=soft('y',rect(X0+i,-20-i,Z0+i,Z1-i,14-i),4.5,58-i,0,i?3:5), M=soft('y',rect(-34,40,-140+i,108-i,4),4.5,50-i,0,i?1:3), R=soft('y',rect(27+i,X1-i,Z0+i,Z1-i,12-i),4.5,62-i,0,i?3:5);
  // slope that carries the touch screen
  const slope=ext('x',cs([[98-i*1.2,70],[160,70],[160,2.0-i*0]]),20,112);
  return U(L,M,R.subtract(slope)); };
let hs=blk(0).subtract(blk(2.4).translate([0,-.02,0])).subtract(box(X0+2.4,X1-2.4,3,4.6,-137,105));
hs=hs.subtract(box(-31,37,4,47.6,-137.6,105.6)); // open inside between the blocks
hs=hs.subtract(U(rbox(XC-24,XC+24,40,70,-142,-68.5,6,0), rbox(-88,-36,45.5,64,-150.5,-123,4,0), box(-93.5,-86.7,50,60,-112,112), rbox(34,98,-5,80,110,146,3,0).subtract(box(20,110,-10,17,100,170)) ));
hs=hs.subtract(U(grid('y',-10,20,7,20,84,14,1.5,45,52), grid('y',44,88,9,-56,0,11,1.4,56,64), grid('x',62,92,8,20,46,7,1.4,101,107)));
hs=hs.subtract(U(rbox(101,107,24,38,40,54,1,0,'x'),rbox(101,107,24,38,22,36,1,0,'x'),box(101,107,29,31,8,19), rbox(-52,-30,14,30,-154,-149,2,0,'z'), cyl('z',2,14,4.6,-145,-135), cyl('z',-6,34,4,-145,-135), cyl('x',14,-60,5.5,100,107)));
const pos14=[[361,71],[415,71],[481,70],[416,99],[460,99],[503,142],[363,175],[503,202],[409,232],[467,228],[365,257],[502,249],[412,292],[463,289]]
  .map(([px,py])=>[X0+(px-358)/150*(X1-X0), Z1-(py-62)/240*(Z1-Z0)]).map(([x,z])=>[Math.max(X0+7,Math.min(X1-7,x)),z]);
const boss=pos14.map(([x,z],i)=>{const y=[3,4,8,9,12,13].includes(i)?44:52; return cyl('y',x,z,3.4,4.5,y,14);}).filter((b,i)=>![8,9,13].includes(i));
const ped=soft('y',rect(-82,-42,130,149,6),57,69,0,3);
P('base-housing','מארז הבסיס','Base Housing',{d:[0,1,0],k:6,basis:'doc',store:'https://www.3djake.com/bambu-lab/base-housing'},[[U(hs,U(boss).subtract(ext('x',cs([[96,72],[160,72],[160,0]]),20,112)),ped),'body']]);
S('base-housing-screw','בורג מארז הבסיס','Base Housing screw','BT3*8',[[[-94,13,122],[0,-1,0]],[[-31,13,118],[0,-1,0]],[[36,13,-66],[0,-1,0]],[[96,13,-138],[0,-1,0]]],{parent:'base-housing',code:'B0022'});
S('base-housing-long','בורג ארוך של מארז הבסיס','Base Housing long screw','BTG3*45',[[[-29,7,-107],[0,-1,0]]],{parent:'base-housing',code:'B00227'});
// ---- baseplate
ctx({asm:'base',step:12,src:['com']});
let ol=CrossSection.union([rect(X0+1.2,-21.2,Z0+1.2,Z1-1.2,12),rect(-33,39,-138.8,106.8,3),rect(28.2,X1-1.2,Z0+1.2,Z1-1.2,10)]);
let bp=ext('y',ol,2,4.4).add(ext('y',ol.offset(-3.2,'Round',2,16).subtract(ol.offset(-4.6,'Round',2,16)),4.4,6.4)).subtract(U(grid('y',-20,14,9,-40,86,26,1.7,1,8,6),grid('y',22,40,5,-40,86,26,1.7,1,8,6),grid('y',58,84,6,-30,70,20,1.7,1,8,6)));
const feetAt=[[-57,82],[52,87],[-59,-88],[61,-94]];
bp=bp.subtract(U(feetAt.map(([x,z])=>ext('y',stad([x,z-21],[x,z+21],7.6),1,3.2)), U([[-90,136,1],[90,136,-1],[-90,-136,-1],[90,-136,1]].map(([x,z,s])=>rbox(-13,13,1,3,-3,3,2.9,0).rotate([0,45*s,0]).translate([x,0,z]))), rbox(76,100,1,10,-74,-46,3,0)));
P('baseplate','לוחית תחתונה','A1 mini Baseplate',{d:[0,-1,0],k:20,store:'https://www.3djake.com/bambu-lab/a1-mini-baseplate'},[bp,'dark']);
S('baseplate-screw','בורג הלוחית התחתונה','Baseplate screw','BT3*8',pos14.map(([x,z])=>[[x,2,z],[0,-1,0]]),{parent:'baseplate',code:'B0022',store:STORE.screws});
P('foot-pad','רפידת גומי','Rubber foot pad',{d:[0,-1,0],k:22,basis:'photo'},[ext('y',stad([0,-21],[0,21],7.4),0,3.1),'rubber'],feetAt.map(([x,z])=>T(x,0,z)));
P('cable-buckle','תפס הכבלים','Cable buckle',{d:[0,-1,0],k:23},[U(rbox(78,98,3.4,6,-72,-48,2,.4),rbox(80,96,6,11,-71,-66,1,.3),rbox(80,96,6,11,-54,-49,1,.3)),'dark']);
S('cable-buckle-screw','בורג תפס הכבלים','Cable buckle screw','BT2.6*8',[[[82,3.4,-60],[0,-1,0]],[[94,3.4,-60],[0,-1,0]]],{parent:'cable-buckle',code:'B0046'});
P('bed-cable-buckle','תפס כבל המיטה','Heatbed cable buckle',{d:[0,-1,0],k:12,step:11},[U(rbox(-34,-6,26,28.5,-138,-128,1.5,.3),rbox(-26,-14,28.5,36,-137,-129,1,.3).subtract(cyl('z',-20,32,2.6,-140,-120))),'dark']);
S('bed-cable-buckle-screw','בורג תפס כבל המיטה','Heatbed cable buckle screw','BT2.6*8',[[[-31,26,-133],[0,-1,0]],[[-9,26,-133],[0,-1,0]]],{parent:'bed-cable-buckle',code:'B0046',note:'בטבלת הברגים מופיעים 2, בשלב הפירוק מוסר בורג אחד'});
// ---- electronics
ctx({asm:'base',step:5,src:['base']});
const px0=-30,px1=67,pz0=-46,pz1=101;
const shell=box(px0,px1,16,46,pz0,pz1).subtract(box(px0+1.2,px1-1.2,14,44.8,pz0-1,pz1-1.2));
P('psu-case','מארז ספק הכוח','Power supply case',{d:[0,-1,0],k:7,note:'בתמונת הוויקי נראה דגם MORNSUN LM150',src:['base','com']},[[shell,'zinc'],[box(px0,px1,16,17.4,pz0-14,pz0-.05).translate([0,28.6,0]),'zinc']]);
const g1=grid('y',px0+7,px1-7,14,pz0+6,pz1-6,22,2.3,10,20,6);
P('psu-cover','מכסה מחורר של הספק','Power supply cover',{d:[0,-1,0],k:12,basis:'photo'},[box(px0+1.3,px1-1.3,14.8,15.95,pz0,pz1-1).subtract(g1),'mesh']);
P('psu-board','לוח ספק הכוח','Power supply board',{d:[0,-1,0],k:8,basis:'est'},[box(px0+3,px1-3,41,42.6,pz0-13,pz1-3),'pcb']);
P('psu-transformer','שנאי הספק','Power supply transformer',{d:[0,-1,0],k:9,basis:'est'},[[U(box(0,30,22,40.9,40,70),box(4,26,20,22,36,74)),'black'],[U(rbox(2,28,24,39,34,39.9,3,0,'z'),rbox(2,28,24,39,70.1,76,3,0,'z')),'yellow']]);
P('psu-capacitor','קבל הספק','Power supply capacitor',{d:[0,-1,0],k:9,basis:'est'},[[cyl('y',0,0,8.5,21,40.9,20,.6),'black'],[cyl('y',0,0,6.6,20.6,21,16),'zinc']],[T(-14,0,80),T(-14,0,58),T(50,0,20)]);
P('psu-choke','סליל סינון בספק','Power supply choke',{d:[0,-1,0],k:9,basis:'est'},[tube('y',0,0,9,4,28,40.9,16),'copper'],[T(-14,0,4),T(48,0,-20)]);
P('psu-heatsink','גוף קירור בספק','Power supply heatsink',{d:[0,-1,0],k:9,basis:'est'},[box(56,60,20,40.9,40,96),'alu']);
P('psu-terminal','פס מהדקי הספק','Power supply terminal strip',{d:[0,-1,0],k:10,basis:'photo'},[U(box(-24,60,30,40.9,-59,-47.2),...[...Array(8)].map((_,i)=>box(-24+i*11.8,-22.6+i*11.8,24,30,-59,-47.2))),'black']);
S('psu-terminal-screw','בורג מהדק','Power supply terminal screw','M3*6',[...Array(7)].map((_,i)=>[[-17+i*11.8,28.6,-53],[0,-1,0]]),{parent:'psu-terminal',head:'pan',m:'zinc',basis:'photo',specBasis:'est',note:'7 נראים בתמונה; המדריך משחרר מתוכם 2 ו-3. המידה מוערכת'});
S('psu-screw-a','בורג ספק הכוח','Power supply screw','BT3*8',[[[-34.5,21,-28],[0,-1,0]],[[-34.5,21,92],[0,-1,0]]],{parent:'psu-case',code:'B0022'});
S('psu-screw-b','בורג צד של ספק הכוח','Power supply side screw','M3*6',[[[68.4,30,96],[1,0,0]]],{parent:'psu-case',code:'B0036'});
P('fireproof-cover','כיסוי חסין אש','Fireproof cover',{d:[0,-1,0],k:14,src:['com']},[rbox(-31,68,9,44,-82,-60.2,2,.6).subtract(box(-29.4,66.4,10.6,46,-80.4,-58)).add(box(-31,68,9,10.6,-60.3,-48)),'white']);
S('fireproof-screw','בורג הכיסוי חסין האש','Fireproof cover screw','BT3*8',[[[-24,9,-72],[0,-1,0]],[[18,9,-64],[0,-1,0]],[[60,9,-72],[0,-1,0]]],{parent:'fireproof-cover',code:'B0022',src:['com']});
const mb=[box(69,100.6,36,37.6,-55,104).subtract(U(cyl('y',73,98,1.7,30,40),cyl('y',97,-14,1.7,30,40),cyl('y',73,-50,1.7,30,40))),'pcb'];
const con=(x0,x1,z0,z1,h=7)=>box(x0,x1,36-h,35.98,z0,z1).subtract(box(x0+.8,x1-.8,35.2-h,33,z0+.8,z1-.8));
P('mainboard','לוח האם','A1 mini Mainboard',{d:[0,-1,0],k:8,store:'https://www.3djake.com/bambu-lab/mainboard-17'},[mb,[U(con(70,75,60,72),con(70,75,46,57),con(70,75,30,43),con(70,75,16,27),con(70,75,2,13),con(88,96,96,103,4)),'cream'],
  [U(box(80,90,34.6,35.98,78,88),box(74,79,34.6,35.98,78,84),box(92,96,34.4,35.98,76,84),box(80,86,34.6,35.98,-42,-36)),'chip'],[U(cyl('y',90,-44,6,28,35.98,18),cyl('y',90,-30,4,28,35.98,14)),'zinc'],[U(box(95,102.4,29,35.98,41,53),box(95,102.4,29,35.98,23,35)),'black'],[box(94,102.5,33.6,35.98,8,19),'zinc']]);
P('mainboard-choke','סליל בלוח האם','Mainboard choke',{d:[0,-1,0],k:9,basis:'photo'},[[tube('y',76,-32,6.5,3,28,35.9,16),'copper']]);
S('mainboard-screw','בורג לוח האם','Mainboard screw','BT3*8',[[[73,36,98],[0,-1,0]],[[97,36,-14],[0,-1,0]],[[73,36,-50],[0,-1,0]]],{parent:'mainboard',code:'B0022'});
const hsink=U(box(0,20,32.6,35.9,0,22),...[...Array(7)].map((_,i)=>box(.4+i*3.05,1.5+i*3.05,24,32.7,0,22)));
P('mainboard-heatsink','גוף קירור של לוח האם','Mainboard heatsink',{d:[0,-1,0],k:10,basis:'photo',note:'שלושה גופי קירור נראים בתמונת הלוח'},[hsink,'alu'],[T(78,0,52),T(78,0,28),T(78,0,4)]);
P('mainboard-fan','מאוורר לוח האם','Main Board Fan',{d:[0,-1,0],k:14,src:['base'],store:'https://www.3djake.com/bambu-lab/mainboard-fan-7'},[[rbox(74.5,99.5,21.5,31.5,-27,-2,3,.4).subtract(cyl('y',87,-14.5,11.3,20,33,28)),'black'],[U(cyl('y',87,-14.5,4.6,22,31,20),...[...Array(7)].map((_,i)=>box(4,10.6,23,30,-.5,.5).rotate([18,0,0]).translate([0,0,0]).rotate([0,i*360/7,0]).translate([87,0,-14.5]).intersect(cyl('y',87,-14.5,10.7,22.4,30.6,28)))),'dark'],[U(box(98,99.4,21.6,31.4,-3.9,-2.1).translate([.7,0,0])),'black']]);
S('mainboard-fan-screw','בורג מאוורר לוח האם','Main Board Fan screw','MG2.5*15',[[[97.2,21.5,-24.6],[0,-1,0]],[[97.2,21.5,-4.4],[0,-1,0]]],{parent:'mainboard-fan',code:'B0008'});
P('usb-plate','לוחית קיבוע כבל ה-USB','USB plate',{d:[0,-1,0],k:14,src:['com']},[box(77,99,26.5,27.7,90,102),'zinc']);
S('usb-plate-screw','בורג לוחית ה-USB','USB plate screw','BT2*5',[[[79.2,26.5,99.6],[0,-1,0]],[[96.8,26.5,99.6],[0,-1,0]]],{parent:'usb-plate',code:'B0017',src:['com']});
P('bed-terminal-sleeve','שרוול בידוד למהדק המיטה','Terminal insulating rubber sleeve',{d:[0,-1,0],k:9,src:['com']},[rbox(-4,4,0,5,-8,8,2.4,.4,'z').subtract(cyl('z',0,2.5,1.4,-9,5,10)),'clear'],[T(77,18,-62),T(77,25,-62)]);
P('zip-tie','אזיקון','Zip tie',{d:[0,-1,0],k:9,basis:'doc',qtyBasis:'est',src:['com'],note:'המדריך מזכיר אזיקונים בלי מספר'},[U(tube('z',0,0,4.6,3.8,0,2.6,16),box(-1.8,1.8,4,7.4,-.4,3)),'black'],[T(80,14,76),T(80,14,-40)]);
P('wifi-antenna','אנטנת Wi-Fi','WiFi antenna',{d:[1,0,0],k:16,store:'https://www.3djake.com/bambu-lab/wifi-antenna'},[[box(101.4,102.3,10,19,52,97),'green'],[path([[101,14,56],[99.6,13,48],[99,20,40],[98.4,30,38]],.7,{n:6}),'black']]);
P('touch-screen','מסך מגע','Touch Screen',{d:[0,.62,.78],k:10,store:STORE.screen},[[rbox(36,96,-1.4,1.4,-31,31,3,.5).rotate([47.5,0,0]).translate([0,40,126.6]),'glass'],[rbox(39,93,-4.6,-1.45,-27,27,2,.3).rotate([47.5,0,0]).translate([0,40,126.6]),'dark'],
  [box(44,88,1.42,1.6,-22,14).rotate([47.5,0,0]).translate([0,40,126.6]),'chip']]);
P('screen-cable','כבל שטוח של המסך','Touch screen flat cable',{d:[0,-1,0],k:10,basis:'photo'},[box(84,95,24,24.4,97,118).add(box(84,95,24,33,97,97.4)),'orange']);
P('power-switch','מתג הפעלה','Power Switch',{d:[0,0,-1],k:10,src:['base','gloss']},[[rbox(-51.4,-30.6,14.6,29.4,-154,-152.1,1.5,.4,'z').add(box(-50,-32,16,28,-152.2,-140)),'black'],[rbox(-47,-35,17,27,-156,-154.05,1,.6,'z'),'dark'],[U(box(-46,-45,18,24,-140,-134),box(-41.5,-40.5,18,24,-140,-134),box(-37,-36,18,24,-140,-134)),'gold']]);
P('ferrite-psu','טבעת פריט בכבל החשמל','Ferrite ring on supply lead',{d:[0,-1,0],k:10,basis:'photo'},[tube('x',18,-38,6,3,68,78,18),'black']);
