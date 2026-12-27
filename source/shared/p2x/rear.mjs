// Chamber back: liner, excess chute, purge wiper, filter, adaptive airflow unit, exhaust duct; electronics behind it.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { blower,fan,pcb,pcbScrews,psu,slots,loc,canMotor } from '../../engine/std.mjs';
import { box,rbox,PI,I } from './c.mjs';
export const rear=(o)=>{ const X=o.id==='x2d';
asm('air','דופן פנימית, אוורור וסינון');
ctx({asm:'air',step:10,src:['intro','airflow']});
// liner: flat wall at z=-150, slot for the Z slider, chute hole, filter window
const LZ=-150;
let li=soft('y',rect(-164,164,-190,LZ,8,16),31,306,.2,5).subtract(soft('y',rect(-161.6,161.6,-230,LZ-2.4,6,16),20,303.4,.2,3)).subtract(U(box(-24,24,20,290,-152.6,-140),box(-24,50,290,320,-176,-140),box(-24,50,20,40,-200,-140),rbox(-92,-46,190,320,-200,-140,6,0,'z'),rbox(56,112,110,262,-160,-140,4,0,'z'),box(-150,-110,296,320,-190,-146),box(30,44,20,320,-176,-152.3),box(50,112,20,80,-170,-152.4)));
li=U(li,box(-26.2,-24.02,31,303,-172,-151),box(24.02,26.2,31,303,-160,-151));
P('liner','דופן פנימית אחורית','Rear chamber liner',{d:[0,0,0],k:0,src:['screws','intro']},[li,'black']);
S('liner-screw','בורג הדופן הפנימית','Chamber liner screw','BT3*8',[[-156,290],[-156,170],[-156,50],[-100,290],[118,290],[156,290],[118,60],[-34,60]].map(([x,y])=>[[x,y,LZ],[0,0,1]]),{parent:'liner',basis:X?'doc':'photo',specBasis:X?'doc':'est',qtyBasis:'est'});
P('chute','תעלת פליטה של עודפי פילמנט','Excess chute',{d:[0,0,1],k:20,src:['mc','intro']},[U(soft('z',rect(-90,-48,196,300,8,16),-152,-124,.2,9).subtract(soft('z',rect(-87.6,-50.4,198.6,320,6,16),-170,-126.6,.2,7)),rbox(-96,-42,186,318,-154.6,-152.02,6,.3,'z').subtract(rbox(-88,-50,200,330,-160,-140,5,0,'z')),HU(box(-88,-50,200,268,-156,-154.4),box(-92,-46,154,262,-197,-195)).subtract(HU(box(-86,-52,202.4,266,-150,-154.2),box(-90,-48,156.4,260,-200,-195.2)))),'dark']);
S('chute-screw','בורג תעלת הפליטה','Purge chute screw','BT2*5',[[-93,312],[-45,312],[-93,190],[-45,190]].map(([x,y])=>[[x,y,-152.02],[0,0,1]]),{parent:'chute',basis:'doc',src:['mc']});
P('wiper','מגב ניקוי','Purge wiper',{d:[0,1,0],k:26,src:['screws','intro']},[[U(rbox(-88,-52,300.2,306,-150,-120,3,.5),rbox(-86,-54,306,311,-146,-134,2,.5)),'dark']]);
P('wiper-pad','רפידת סיליקון למגב','Wiping silicone pad',{d:[0,1,0],k:28,src:['intro']},[[U(...[...Array(5)].map((_,i)=>rbox(-83+i*6,-79+i*6,306.02,315,-131,-123,1,.4))),'rubber']]);
S('wiper-screw','בורג המגב','Purge wiper screw','BT2*6',[[-83,311,-140],[-57,311,-140]].map(q=>[q,[0,1,0]]),{parent:'wiper',basis:'doc',qtyBasis:'est',src:['screws']});
P('filter-grille','סבכת המסנן','Filter grille',{d:[0,0,1],k:22,src:['intro']},[rbox(57,111,111,261,-151,-147.6,4,.4,'z').subtract(slots('z',84,186,11,138,2.4,4.6,-160,-140,true)),'dark']);
P('filter','מסנן פחם פעיל ו-HEPA','Air filter',{d:[0,0,1],k:18,src:['intro']},[[rbox(59,109,113,259,-170,-151.02,2,.3,'z'),'foam'],[rbox(57.2,110.8,111.2,260.8,-171.5,-170.02,2,.2,'z').subtract(rbox(62,106,116,256,-180,-160,2,0,'z')),'label']]);
// exhaust duct behind the filter
P('duct','תעלת אוויר אחורית','Rear air duct',{d:[0,0,-1],k:18,basis:'photo'},[[rbox(54,133,96,286,-196,-172,5,.6,'z').subtract(U(rbox(56,131,98,284,-194,-160,4,0,'z'),cyl('z',95,150,26,-200,-190,40))),'black'],[rbox(90,100,196,206,-196.4,-196.02,1,.1,'z'),'label']]);
fan('duct-fan','מאוורר פליטה פנימי','Chamber exhaust fan',{asm:'air',step:10,src:['intro'],d:[0,0,-1],k:14,basis:'photo'},mat(T(95,150,-193.8),RX(PI/2)),{size:60,th:15,blades:9});
// adaptive airflow unit on the right wall
const au=(i)=>HU(ext('x',rect(-146+i,-26-i,38+i,292-i,8,12),163-i*0,163.5),ext('x',rect(-142+i,-40-i,60+i,276-i,14,12),138+i,138.5+i));
P('airflow','יחידת זרימת אוויר מתחלפת','Adaptive airflow switching unit',{d:[0,0,1],k:30},[[au(0).add(ext('x',rect(-146,-26,38,292,8,12),163.4,166)).subtract(U(au(2.2),box(163.3,170,41,289,-143,-29),slots('y',150,-86,16,12,3,6,286,300,true).add(U([...Array(16)].map((_,i)=>box(144,161,268,300,-134+i*6,-131+i*6)))),slots('x',-84,100,9,40,2.6,5.4,130,142))),'black']]);
S('airflow-screw','בורג יחידת זרימת האוויר','Airflow unit screw','BTG3*12',[[138,250,-124],[138,250,-56],[138,72,-90]].map(q=>[q,[-1,0,0]]),{parent:'airflow',basis:'doc',spec:'BTG3*12*3.5'});
P('airflow-damper','תריס מיתוג','Airflow damper',{d:[0,0,1],k:26,src:['airflow']},[[U(rbox(145,147.4,150,236,-124,-50,3,.3,'x'),cyl('z',146.2,193,2.4,-130,-44,12)),'dark']]);
P('airflow-gear','גלגל שיניים של התריס','Damper gear',{d:[0,0,1],k:28,src:['intro']},[[gear('z',152,193,13,40,-43.8,-38,2.42,1.1),'orange']]);
canMotor('airflow-motor','מנוע התריס','Damper motor',{asm:'air',step:10,src:['airflow','intro'],d:[0,0,1],k:24,basis:'photo'},mat(T(152,214,-46),RX(PI/2)),{r:8,len:16,shaft:7,sr:1,pinion:[2,6.4,3.4,12],m:'zinc'});
blower('airflow-fan','מאוורר סירקולציה','Circulation fan',{asm:'air',step:10,src:['airflow'],d:[0,0,1],k:20},mat(T(144.4,100,-86),RZ(-PI/2),RY(-PI/2)),{R:34,th:16,w:26,out:4,blades:22});
P('airflow-cable','כבל יחידת הזרימה','Airflow unit cable',{d:[0,0,1],k:32,basis:'photo'},[[path([[160,120,-140],[160,60,-147],[130,36,-168],[40,34,-184],[-40,40,-186],[-60,60,-180]],1.6,{n:6}),'black']]);
// foldable cutter stopper on the left
P('cutter-stop','מעצור מתקפל לחותך','Foldable cutter stopper',{d:[1,0,0],k:24,src:['intro','screws']},[[U(rbox(-164,-158,330,352,-70,-40,2,.4,'x'),HU(cyl('z',-158,341,4,-60,-50,14),cyl('z',-140,341,3,-60,-50,14))),'dark']]);
S('cutter-stop-screw','בורג מעצור החותך','Cutter stopper screw','BT3*16',[[[-158,341,-66],[1,0,0]],[[-158,341,-44],[1,0,0]]],{parent:'cutter-stop',basis:'doc',qtyBasis:'est',src:['screws']});
// ===== electronics =====
asm('elec','אלקטרוניקה וכבלים');
ctx({asm:'elec',step:11,src:['mc','psu']});
const RB=RX(-PI/2); // board plane facing the back (components to -z): local y -> -z ... z_local -> +y
P('elec-plate','לוחית נשיאה למעגלים','Electronics carrier',{d:[0,0,0],k:0,basis:'photo'},[[U(rbox(-157,-28,40,300,-163,-161,4,.2,'z').subtract(U(rbox(-98,-40,140,320,-170,-150,4,0,'z'),grid('z',-150,-110,7,50,120,11,1.7,-170,-150))),...[[-150,206],[-104,206],[-150,290],[-46,132],[-124,132],[-46,186]].map(([x,y])=>cyl('z',x,y,3,-166.6,-162.5,12))),'black']]);
const mcH=[[23,43],[-23,43],[23,-41]];
const MC=mat(T(-127,248,-166.7),RB,RZ(0));
P('mc-board','לוח ראשי MC','MC board',{d:[0,0,-1],k:20},pcb(56,98,{chips:[[-4,-8,14,14,1.4],[12,-22,9,9],[-16,16,7,7],[4,18,7,7]],conns:[[-22,-20,6,16,6],[-22,2,6,14,6],[22,6,6,16,6],[22,26,6,12,6],[-8,-43,18,6,6],[12,-43,12,6,6]],blacks:[[-6,42,16,7,7]],caps:[[-14,-30,4,9],[-4,-30,4,9]],holes:mcH,fill:40,m:'pcb'}),[MC]);
S('mc-screw','בורג לוח MC','MC board screw','BT2*5',loc(MC,mcH.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'mc-board',basis:'doc'});
if(!X){
P('mc-heatsink','גוף קירור מנחושת','MC heatsink',{d:[0,0,-1],k:24},[[U(rbox(-22,16,4.2,5.6,2,28,1,.1),rbox(-22,16,5.6,8,24,28,1,.1),rbox(-22,-18,5.5,8,2,28,.8,.1)),'copper']],[MC]);
S('mc-heatsink-screw','בורג גוף הקירור','MC heatsink screw','M2*5',loc(MC,[[[-12,5.6,8],[0,1,0]],[[8,5.6,8],[0,1,0]]]),{parent:'mc-heatsink',basis:'doc'});
S('mc-heatsink-screw-b','בורג גוף הקירור לשלדה','MC heatsink frame screw','ST3*6',loc(MC,[[[-12,5.6,20],[0,1,0]],[[8,5.6,20],[0,1,0]]]),{parent:'mc-heatsink',basis:'doc'});
} else {
P('mc-heatsink','גוף קירור עם צלעות','MC finned heatsink',{d:[0,0,-1],k:24,src:['mcx']},[[U(rbox(-26,22,4.2,6,-16,20,1,.1),...[...Array(8)].map((_,i)=>box(-26,22,5.9,14,-15.4+i*4.8,-13.8+i*4.8))),'alu']],[MC]);
S('mc-heatsink-screw','בורג גוף הקירור','MC heatsink screw','M2*4.5',loc(MC,[[[-22,6,-13],[0,1,0]],[[18,6,15.8],[0,1,0]]]),{parent:'mc-heatsink',basis:'doc',qtyBasis:'est',src:['xscrews']});
fan('mc-fan','מאוורר לוח MC','MC board cooling fan',{asm:'elec',step:11,src:['mcx'],d:[0,0,-1],k:28},mat(MC,T(-2,14.2,2)),{size:30,th:8,blades:7,spec:'BT2*8'});
}
const acH=[[-40,27],[40,27],[-40,-27]], AC=mat(T(-85,159,-166.7),RB);
P('ac-board','לוח מתח AC','AC board',{d:[0,0,-1],k:20},pcb(88,62,{blacks:[[-36,0,10,34,11]],conns:[[36,-18,8,14,8]],tall:[],chips:[[20,10,12,16,11],[-2,18,14,10,9]],caps:[[8,-16,5,11],[22,-18,4,9]],holes:acH,fill:14}),[AC]);
P('ac-coil','סליל ונתיך בלוח AC','AC board choke and fuse',{d:[0,0,-1],k:22,parent:'ac-board',basis:'photo'},[[tube('y',4,4,8,3.6,1.65,14,20),'copper'],[rbox(-26,-12,1.65,16,-20,8,1.4,.4),'orange'],[cyl('y',-6,-23,3.4,1.65,6,14),'blue']],[AC]);
S('ac-screw','בורג לוח AC','AC board screw','BT2*5',loc(AC,acH.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'ac-board',basis:'doc'});
if(X){ P('ac-heatsink','גוף קירור ללוח AC','AC heatsink',{d:[0,0,-1],k:24,src:['xscrews']},[[U(rbox(26,40,12.8,14.4,4,24,1,.1),...[0,1,2].map(i=>box(26.5+i*5.5,28+i*5.5,14.3,19,4,24))),'alu']],[AC]);
  S('ac-heatsink-screw','בורג גוף קירור AC','AC heatsink screw','M2*4.5',loc(AC,[[[31,14.4,14],[0,1,0]]]),{parent:'ac-heatsink',basis:'doc',qtyBasis:'est',src:['xscrews']}); }
psu('psu','ספק כוח 24V','Power supply',{asm:'elec',step:11,src:['mc'],d:[0,0,-1],k:16,basis:'doc'},mat(T(-92,83,-163.4),RB,RY(PI/2)),{w:76,d:112,h:29.4,spec:'M3*5'});
S('psu-screw','בורג ספק הכוח','Power supply screw','BT2*5',[[-154,50],[-154,116],[-32,50],[-32,116]].map(([x,y])=>[[x,y,-165.4],[0,0,-1]]),{parent:'psu-ear',basis:'doc',qtyBasis:'est',src:['screws']}); 
P('psu-ear','אוזן הידוק לספק','PSU mounting ear',{d:[0,0,-1],k:14,basis:'est'},[[rbox(-5,5,-6,6,-165.4,-163.02,1.4,.2,'z'),'zinc']],[[-154,50],[-154,116],[-32,50],[-32,116]].map(([x,y])=>T(x,y,0)));
P('ac-cover','מכסה ספק הכוח ולוח AC','AC and power supply cover',{d:[0,0,-1],k:40,src:['mc']},[[rbox(-134,-30,46,194,-196.8,-194.4,4,.5,'z').add(U(box(-134,-131,46,194,-193,-170),box(-33,-30,46,194,-194.6,-170))).subtract(U(slots('z',-110,86,8,50,3,6.4,-200,-190,true),rbox(-92,-46,150,260,-200,-160,4,0,'z'))),'black']]);
S('ac-cover-screw','בורג מכסה הספק','AC cover screw','BT2*5',[[-129,190],[-35,142],[-129,120],[-35,90],[-129,52]].map(([x,y])=>[[x,y,-196.8],[0,0,-1]]),{parent:'ac-cover',basis:'doc',src:['mc']});
P('inlet','שקע חשמל עם מתג','Power inlet and switch',{d:[0,0,-1],k:30,src:['screws','intro']},[[rbox(104,142,34,88,-202.6,-201.02,3,.3,'z').add(rbox(108,138,38,84,-201.1,-172,2,.4,'z')).subtract(U(rbox(110,136,40,60,-206,-180,3,0,'z'),rbox(112,134,66,80,-206,-186,1.4,0,'z'))),'black'],[U(...[[-6,49],[6,49],[0,54]].map(([x,y])=>box(123+x-1,123+x+1,y-2.4,y+2.4,-196,-180))),'gold']]);
P('switch','מתג הפעלה','Power switch',{d:[0,0,-1],k:34,parent:'inlet'},[[rbox(113,133,67,79,-203.6,-187,1.2,.5,'z').subtract(box(118,119,70,76,-205,-203)),'black']]);
S('inlet-ground-screw','בורג הארקה של שקע החשמל','Inlet ground screw','STW3.5*6',[[[102,60,-172],[0,0,1]]],{parent:'inlet-ground',basis:'doc',qtyBasis:'est',src:['screws'],m:'zinc'});
P('inlet-ground','לשונית הארקה','Ground tab',{d:[0,0,1],k:28,basis:'photo'},[[rbox(96,112,55,65,-173.4,-172,2,.2,'z'),'zinc']]);
P('mains-cable','כבלי מתח מהשקע לספק','Mains wires',{d:[0,-1,0],k:20,src:['mc']},[[path([[118,44,-172],[90,38,-176],[20,34,-190],[-26,40,-188],[-32,70,-186]],1.5,{n:6}),'yellow'],[path([[122,44,-172],[92,42,-180],[20,38,-193],[-24,46,-190],[-31,78,-186]],1.5,{n:6}),'blue'],[path([[126,44,-172],[94,46,-184],[20,42,-190],[-22,52,-186],[-31,86,-184]],1.5,{n:6}),'red']]);
P('main-harness','צמת כבלים ראשית','Main harness',{d:[0,1,0],k:22,basis:'photo'},[[path([[-150,206,-178],[X?-157:-146,250,-190],[-140,294,-190],[-60,300,-192],[40,300,-192],[130,298,-190]],1.5,{n:6}),'black'],[path([[-104,214,-178],[-106,250,-188],[-108,290,-188],[-60,296,-189],[36,296,-189],[126,293,-190]],1.3,{n:6}),'label']]);
P('th-cable-low','כבל כתום לראש ההדפסה','Orange toolhead cable',{d:[0,1,0],k:24,src:['mc']},[[path([[-104,230,-176],[-103,262,-186],[-103,320,-190],[-104,400,-190],[-104,424,-184]],2.4,{n:8}),'orange']]);
P('conn','תקע כבל לבן','Wire connector plug',{d:[0,0,-1],k:32,basis:'photo'},[[box(-4.5,4.5,-3,3,-7,0),'cream']],(X?[[-149,212],[-149,288],[-105,216],[-124,291],[-112,291]]:[[-149,228],[-149,250],[-112,242],[-105,222],[-135,291],[-115,291]]).map(([x,y])=>T(x,y,-174.6)));
};
