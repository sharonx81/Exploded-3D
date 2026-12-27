// X2D toolhead: two hotends, a fan on each side, flow blocker with the nozzle switching lever, toolhead camera.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx } from '../../engine/reg.mjs';
import { fan,pcb,loc,canMotor } from '../../engine/std.mjs';
import { box,rbox,PI,HX } from '../../shared/p2x/c.mjs';
import { bx,rb } from '../../shared/p2x/headcore.mjs';
const h=HX, nz=26, N=[h-7,h+13], UP=[-3.2,0];
const at=N.map((x,i)=>T(x,UP[i],nz)); // one frame per hotend: x,z on the nozzle axis
ctx({asm:'head',step:8,src:['xintro','xscrews']});
P('heater-block','גוש נושא למכלולי החימום','Heater carrier',{d:[0,0,1],k:4,basis:'est'},[[rb(-18,24,331,347,4.2,11.98,2,.3,'z'),'black']]);
P('heater-plate','לוחית מכלול החימום','Heater mounting plate',{d:[0,0,1],k:8},[[U(rbox(-8,8,330,344,-14,-12.8,2,.1,'z'),rbox(-6.4,6.4,322.6,331,-12,-10.8,1,.1,'z')),'zinc']],at);
P('heater','גוף חימום קרמי','Ceramic heater',{d:[0,0,1],k:10},[[rbox(-5,5,324,336,-10.78,-8.4,1,.2,'z'),'ceramic'],[box(-1,1,325,332,-8.39,-7.8),'copper']],at);
P('heater-clip','קפיץ אחיזה של ההוטאנד','Hotend spring clip',{d:[0,0,1],k:12,basis:'photo'},[[U(tube('y',0,0,7.4,6.5,325,335,28).subtract(box(-4,4,320,340,-10,0)),box(-7.4,-6.5,325,335,-10.7,0),box(6.5,7.4,325,335,-10.7,0)),'zinc']],at);
S('heater-screw','בורג מכלול החימום','Hotend heating assembly screw','M2.5*5',N.flatMap((x,i)=>[[-4.6,337],[4.6,337],[0,341.6]].map(([a,y])=>[[x+a,y+UP[i],13.2],[0,0,1]])),{parent:'heater-plate',basis:'doc',qtyBasis:'est',m:'zinc'});
P('heater-wire','חוטי מכלול החימום','Heater wires',{d:[-1,0,0],k:14,basis:'photo'},[[U(path([[h-10,325,14.6],[h-19,326,8],[h-26.6,340,-3],[h-28.6,372,-14],[h-26,392,-32]],.9,{n:6}),path([[h+16,329,14.6],[h+24,330,8],[h+28,344,-3],[h+28.6,372,-14],[h+26,392,-32]],.9,{n:6})),'black']]);
P('hotend-sink','גוף קירור שחור עם צלעות','Hotend heat sink',{d:[0,0,1],k:34},[[U(...[...Array(6)].map((_,i)=>box(-8,8,336.4+i*1.9,337.4+i*1.9,-7,8)),cyl('y',0,0,4,335.6,347.2,18),rbox(-8,8,333.4,336.5,-7,8,1.4,.2)).subtract(cyl('y',0,0,2,320,350,12)),'black'],[box(1,6,334.2,335.8,8.01,8.2),'label']],at);
P('hotend-tube','צינור מעבר חום','Heat break',{d:[0,-1,0],k:35,basis:'photo'},[[tube('y',0,0,1.95,1,328,347.1,14),'steel']],at);
P('hotend-block','גוף ההוטאנד','Hotend body',{d:[0,-1,0],k:36},[[HU(cyl('y',0,0,6,324,333,26),cyl('y',0,0,4.4,322.6,324,26)).subtract(U(cyl('y',0,0,1.96,327.9,340,12),cyl('y',0,0,1,310,330,10))),'steel']],at);
P('nozzle','נחיר 0.4 מ״מ','0.4 mm nozzle',{d:[0,-1,0],k:37},[[cone('y',0,0,.7,3.4,318.6,322.6,18).subtract(cyl('y',0,0,.4,310,330,8)),'blackox']],at);
P('hotend-sock','גרב סיליקון','Silicone sock',{d:[0,-1,0],k:39},[[HU(cyl('y',0,0,8.6,323.4,333.2,28),cyl('y',0,0,5.4,320.6,323,24)).subtract(U(cyl('y',0,0,7.5,324.2,340,28),cyl('y',0,0,3.6,310,330,20))),'black'],[U(...[-4,-1,2].map(a=>box(a,a+2.6,325.4,327.4,8.2,8.8)),...[-2.4,0,2.4].map(a=>box(a-.4,a+.4,329,332,8.2,8.8))),'yellow']],at);
P('hotend-lever','ידית שחרור מהיר','Quick-release lever',{d:[0,0,1],k:40,basis:'photo'},[[U(rbox(-9.4,9.4,340,342.2,8.3,10,1,.2,'z'),box(-9.4,-8.2,336,342,-6,9),box(8.2,9.4,336,342,-6,9)),'zinc']],at);
P('aux-hotend-tube','מחבר PTFE של ההוטאנד הימני','Right hotend PTFE nut',{d:[0,1,0],k:27,basis:'photo'},[[tube('y',h+13,26,4,2.05,392.02,399,18).add(tube('y',h+13,26,5,2.05,393.4,396.4,6)),'black']]);
P('aux-ptfe','צינור PTFE לנחיר הימני','PTFE tube to the right hotend',{d:[0,1,0],k:66},[[path([[-92,440,-206],[-60,447,-190],[20,447,-180],[100,446,-164],[150,446,-104],[122,444,-44],[70,444,0],[h+20,432,20],[h+13,412,26],[h+13,393,26]],2,{n:8,seg:46}),'ptfe']]);
// cutters
P('cutter-lever','ידית חותך פילמנט','Filament cutter lever',{d:[1,0,0],k:42,local:true},[[HU(rbox(23,24.6,350,392,15,23,1.4,.2,'x'),rbox(23,24.6,346,352,17,21,1,.2,'x')),'silver']],[T(h,0,0),mat(T(h,0,38),RY(PI))]);
S('cutter-screw','בורג מכלול החותך','Cutter assembly screw','M2*4.5',[[[h+24.6,389,19],[1,0,0]],[[h-24.6,389,19],[-1,0,0]]],{parent:'cutter-lever',basis:'doc',qtyBasis:'est'});
P('cutter-blade','להב החותך','Cutter blade',{d:[1,0,0],k:41,local:true},[[HU(box(9.2,22.6,347.55,348,15,23),box(8.6,9.3,347.6,347.9,17,23)),'steel']],[T(h,0,0),mat(T(h,0,38),RY(PI))]);
P('cutter-spring','קפיץ ידית החותך','Cutter lever spring',{d:[1,0,0],k:41.5,basis:'est',local:true},[[spring('x',370,19,2,.35,20.4,22.9,3,6),'zinc']],[T(h,0,0)]);
P('cutter-right-base','תושבת החותך הימני','Right filament cutter base',{d:[1,0,0],k:40},[[rb(20.1,22.8,352,366,24,34,1,.2,'x'),'black']]);
S('cutter-right-screw','בורג החותך הימני','Right cutter screw','BT2*5',[[h+22.8,355,29],[h+22.8,363,29]].map(q=>[q,[1,0,0]]),{parent:'cutter-right-base',basis:'doc',qtyBasis:'est'});
// hotend fans, left and right
fan('hotend-fan-left','מאוורר ההוטאנד השמאלי','Left hotend fan',{asm:'head',step:8,src:['xintro','xscrews'],d:[-1,0,0],k:20},mat(T(h-19,340,24),RZ(PI/2)),{size:25,th:7,blades:7});
fan('hotend-fan-right','מאוורר ההוטאנד הימני','Right hotend fan',{asm:'head',step:8,src:['xintro','xscrews'],d:[1,0,0],k:20},mat(T(h+25,342,24),RZ(-PI/2)),{size:25,th:7,blades:7});
S('hotend-fan-screw','בורג מאוורר ההוטאנד','Hotend fan screw','BT2*5',[[[h-26,350.2,34.2],[-1,0,0]],[[h-26,329.8,13.8],[-1,0,0]],[[h+32,352.2,34.2],[1,0,0]],[[h+32,331.8,13.8],[1,0,0]]],{parent:'hotend-fan-left',basis:'doc',qtyBasis:'est'});
P('eddy','חיישן זרמי מערבולת','Eddy current sensor',{d:[0,-1,0],k:22,src:['xscrews']},[[rbox(h-1.6,h+3.6,323.6,326,8,24,1.4,.2),'black'],[tube('y',h+1,16,2.4,1.2,323.1,323.58,16),'copper']]);
S('eddy-screw','בורג חיישן המערבולת','Eddy sensor screw','BT2*5',[[[h+1,323.6,10],[0,-1,0]],[[h+1,323.6,22],[0,-1,0]]],{parent:'eddy',basis:'doc',qtyBasis:'est'});
// flow blocker and nozzle switching lever, under the rear of the toolhead
ctx({asm:'head',step:8,src:['flow','xintro']});
P('fb-frame','מסגרת מנגנון החסימה','Flow blocker bracket',{d:[0,-1,0],k:50},[[U(rb(-30,32,318,320,-24,6,2,.3),rb(-30,32,318,337.6,-24,-21.6,2,.3,'z'),rb(-30,-26,318,331,-22,6,1,.3),rb(28,32,318,331,-22,6,1,.3),bx(-6,-4,320,329,-22,0),bx(10,12,320,329,-22,-6),rb(-27,33,309,318.4,-24,-12,3,.4,'x').subtract(rb(-25,31,311,325,-22.4,-13.4,2,0,'x'))),'black']]);
S('fb-screw','בורג מנגנון החסימה','Flow blocker assembly screw','M2.5*8',[[-22,334],[2,334],[26,334]].map(([a,y])=>[[h+a,y,-24],[0,0,-1]]),{parent:'fb-frame',basis:'doc',specBasis:'est'});
P('fb-rod','מוט קישור','Connecting rod',{d:[0,1,0],k:52,src:['xintro']},[[cyl('x',326,-4,1.6,h-25,h+27,12,.2),'steel']]);
P('fb-rack','פס שיניים','Lift rack',{d:[0,1,0],k:54,src:['flow']},[[U(rb(20,24,322,340,-12,-7,.6,.1),...[...Array(8)].map((_,i)=>bx(18.6,20.1,323+i*2,324+i*2,-12,-7))),'dark']]);
P('fb-gear','גלגל שיניים של המנגנון','Switching gear',{d:[0,1,0],k:53,src:['flow']},[[gear('z',h+13.6,330,5.6,16,-12,-7,1.2,1.1),'steel'],[cyl('z',h+13.6,330,1.18,-20,-3,10),'steel']]);
P('fb-roller','גלגלת גומי','Guide roller',{d:[0,1,0],k:55,basis:'photo'},[[tube('y',0,0,3.4,1.4,0,3,18),'rubber'],[cyl('y',0,0,1.38,-2.4,4,10),'zinc']],[[-23,0],[-8,-10],[4,-10]].map(([a,z])=>T(h+a,322.6,z)));
P('fb-spring','קפיץ המנגנון','Switching spring',{d:[0,1,0],k:53.5,basis:'photo'},[[spring('x',326,-4,2.6,.45,h+4,h+13,5,6),'zinc']]);
P('fb-lever','ידית החלפת הנחירים','Nozzle switching lever',{d:[0,-1,0],k:56,src:['xintro']},[[U(HU(cyl('z',h+2,314.8,2.6,-19,-15,14),cyl('z',h+16,312.4,2,-19,-15,14)),rb(14,18,306.4,314,-19.4,-14.6,1,.3)),'dark']]);
P('fb-plate','להב חסימת זרימה','Flow blocker plate',{d:[0,-1,0],k:58,src:['flow']},[[U(rb(9,17,316.2,317.4,2,34,1,.1),rb(9,17,314.6,316.2,6,33,1,.1),rb(10,16,317.4,322,2,3.2,.6,.1)),'black'],[rb(9.6,16.4,317.42,318.4,20,33,1,.1),'rubber']]);
S('fb-plate-screw','בורג להב החסימה','Flow blocker plate screw','M2*4',[[[h+13,316.2,4],[0,-1,0]]],{parent:'fb-plate',basis:'doc',specBasis:'est'});
P('fb-fpc','כבל שטוח של המנגנון','Flow blocker flex cable',{d:[0,0,-1],k:51,src:['flow']},[[U(bx(-14,-6,322,352,-25.2,-24.8),bx(-14,-6,351.6,352,-34,-24.8)),'copper']]);
// boards
ctx({asm:'head',step:9,src:['th','xscrews','xintro']});
const thH=[[-20,-29],[21,-29],[12,14],[-20,29]], TH=mat(T(h,375,-39.4),RX(-PI/2));
P('th-board','לוח TH','TH board',{d:[0,0,-1],k:20},pcb(50,66,{chips:[[10,2,11,11,1.4],[-4,-12,7,7],[14,-14,6,6],[-4,8,6,6]],conns:[[4,-28,14,5,4],[21,-10,5,18,4],[-20,2,5,18,4],[4,24,16,5,4]],blacks:[[-14,-20,10,6,3]],holes:thH,fill:36}),[TH]);
S('th-screw','בורג לוח TH','TH board screw','BT2*5',loc(TH,thH.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'th-board',basis:'doc'});
P('th-standoff','עמוד תומך ללוח TH','TH board standoff',{d:[0,0,-1],k:18,basis:'est'},[[tube('z',0,0,3,.8,-39.36,-22.1,12),'black']],thH.map(([x,z])=>T(h+x,375-z,0)));
const ibH=[[-20,3],[20,3]], IB=mat(T(h,400,13.6),RX(PI/2));
P('interface-board','לוח חיבור לאקסטרודר','Extrusion interface board',{d:[0,1,1],k:32},pcb(46,14,{blacks:[[8,0,13,8,6]],conns:[[-6,0,8,6,4]],holes:ibH,fill:8}),[IB]);
S('interface-screw','בורג לוח החיבור','Interface board screw','BT2*5',loc(IB,ibH.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'interface-board',basis:'doc'});
P('adapter-board','לוח מתאם','Toolhead adapter board',{d:[1,0,0],k:33,src:['xscrews']},[[rb(27.2,28.6,362,392,-18,2,1.4,.1,'x'),'pcb'],[bx(28.61,32,366,378,-14,-8),'cream'],[bx(28.61,29.8,382,388,-12,-6),'chip']]);
S('adapter-screw','בורג לוח המתאם','Adapter board screw','BT2*5',[[[h+28.6,364,-1],[1,0,0]],[[h+28.6,390,-1],[1,0,0]]],{parent:'adapter-board',basis:'doc',spec:'BT2*5*4.5',qtyBasis:'est',src:['xscrews']});
P('th-fpc','כבל שטוח בין הלוחות','TH board flex cable',{d:[0,1,0],k:34},[[U(bx(-17,-7,411.05,411.4,-36,12),bx(-17,-7,404,411.4,12.02,12.4),bx(-17,-7,402,411.4,-36.4,-36)),'copper']]);
P('th-middle','מסגרת אמצעית של הראש','Toolhead middle housing',{d:[0,0,-1],k:16},[[ext('z',rect(h-28,h+28,338,412,4,12).subtract(rect(h-26.2,h+26.2,339.8,410.2,3,12)),-38,-25.4),'graphite']]);
S('th-middle-screw','בורג המסגרת האמצעית','Middle housing screw','BT2*5',[[-1,350],[1,350],[-1,398],[1,398]].map(([s,y])=>[[h+s*28,y,-32],[s,0,0]]),{parent:'th-middle',basis:'doc',qtyBasis:'est'});
P('th-rear-cover','מכסה אחורי מחורר','Toolhead rear housing',{d:[0,0,-1],k:30},[[soft('z',rect(h-28,h+28,338,412,4,12),-50,-38.02,2.4,0).subtract(U(ext('z',rect(h-26.2,h+26.2,339.8,410.2,3,12),-48,-30),grid('z',h-16,h+16,9,346,386,11,1.3,-60,-40))),'graphite']]);
S('th-rear-screw','בורג המכסה האחורי','Rear housing screw','BT2*5',[[-22,406.6],[22,406.6],[-22,343.4],[22,343.4]].map(([a,y])=>[[h+a,y,-50],[0,0,-1]]),{parent:'th-rear-cover',basis:'doc',qtyBasis:'est'});
// toolhead camera on the right
P('cam-body','תושבת מצלמת הראש','Toolhead camera housing',{d:[1,0,0],k:60,src:['xintro','xscrews']},[[U(rb(33,38,326,362,-6,24,2,.5,'z'),rb(33,53,326,347,18,44,3,.8,'z')).subtract(U(rb(36,50.6,328,345,20,42,2,0,'z'),cyl('y',h+43,30,3.4,320,330,20),bx(38,48,320,329,36,41))),'graphite'],[rb(37,49,335,337.6,44.01,44.12,.6,0,'z'),'orange']]);
P('cam-module','מודול המצלמה','Camera module',{d:[0,-1,0],k:62,src:['xintro']},[[bx(37,50,333,334.4,21,41),'pcb'],[cyl('y',h+43,30,4.2,328.1,332.98,20),'black'],[cyl('y',h+43,30,3,326.4,328.08,18),'glass'],[U(bx(39.4,42.2,331.4,332.98,37,40),bx(43.8,46.6,331.4,332.98,37,40)),'yellow']]);
S('cam-screw','בורג מצלמת הראש','Toolhead camera screw','BT2*5',[[[h+38,356,-1],[1,0,0]],[[h+38,356,10],[1,0,0]]],{parent:'cam-body',basis:'doc',qtyBasis:'est',src:['xscrews']});
// front cover
ctx({asm:'head',step:9,src:['xintro','fcover']});
const fc=(i)=>HU(ext('z',rect(h-28+i,h+28-i,342.02,413-i,10,16),6,40),ext('z',rect(h-28+i,h+28-i,342.02,412-i,10,16),40,51-i),ext('z',rect(h-26+i,h+26-i,344,409-i,9,16),51-i,55-i));
P('front-shell','מכסה קדמי של הראש','Toolhead front cover',{d:[0,0,1],k:70},[[fc(0).subtract(U(fc(1.8),bx(-40,40,300,344,0,53.2),cyl('z',h,374,20.4,48,60,48),bx(-18,22,405,420,16,40),bx(-23,23,397.4,408.6,50,60),bx(-30,-26,330,354,10,38),bx(26,30,330,356,10,38),...[0,1,2,3].flatMap(i=>[0,1,2].map(j=>cyl('x',366+i*4,14+j*4,1.2,h+20,h+40,8))))),'graphite']]);
P('front-window','חלון מבריק עם שם היצרן','Glossy front window',{d:[0,0,1],k:73,basis:'photo'},[[rb(-22.8,22.8,397.6,408.4,52,55.2,1.6,.4,'z'),'glass'],[rb(-14,14,401.2,404.8,55.21,55.3,.8,0,'z'),'label']]);
P('front-lipcover','שפה תחתונה כהה','Lower dark lip',{d:[0,0,1],k:72,basis:'photo'},[[soft('z',rect(h-28,h+28,324,342,6,12),14,54,0,2).subtract(U(ext('z',rect(h-26.2,h+26.2,325.8,350,5,12),0,52.2),bx(-17,23,318,336,0,46),bx(-30,-26,326,350,10,38),bx(26,30,326,350,10,38))),'black']]);
P('part-fan','מאוורר קירור החלק','Part cooling fan',{d:[0,0,1],k:62},[[U(tube('z',h,374,23.4,22,40.6,53,48),cyl('z',h,374,23.4,40.6,41.8,48)).subtract(U(cyl('z',h,374,3,40,43,14),bx(-14,14,345,355,42,52))),'black']]);
P('part-fan-rotor','מאיץ מאוורר החלק','Part fan impeller',{d:[0,0,1],k:66,parent:'part-fan'},[[U(cham('z',circ(h,374,12.6,36),43,54.6,0,1).subtract(cyl('z',h,374,10.8,42,52.8,32)),tube('z',h,374,18.6,11,43,44,40),...[...Array(28)].map((_,i)=>box(14.6,19.6,-.4,.4,43.9,54).rotate([0,0,24]).rotate([0,0,i*360/28]).translate([h,374,0]))),'black']]);
P('part-fan-motor','מנוע מאוורר החלק','Part fan motor',{d:[0,0,1],k:64,parent:'part-fan',basis:'est'},[[tube('z',h,374,9.4,3,42.4,50,24),'copper'],[cyl('z',h,374,2.9,40,52.6,14),'steel']]);
P('front-magnet','פין יישור של המכסה','Cover locating pin',{d:[0,0,1],k:58,basis:'photo'},[[cyl('z',0,0,2,4.05,9,14,.2),'steel']],[[-22,407],[22,407]].map(([a,y])=>T(h+a,y,0)));
