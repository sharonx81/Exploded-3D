// P2S toolhead: single hotend, cutter lever on the left, 5815 part fan in the front cover.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx } from '../../engine/reg.mjs';
import { fan,pcb,pcbScrews,loc,slots } from '../../engine/std.mjs';
import { box,rbox,PI,HX } from '../../shared/p2x/c.mjs';
import { bx,rb } from '../../shared/p2x/headcore.mjs';
const h=HX, nx=h-7, nz=26;
ctx({asm:'head',step:8,src:['heat','intro','screws']});
P('heater-plate','לוחית מכלול החימום','Heater mounting plate',{d:[0,0,1],k:8},[[U(rbox(nx-8,nx+8,330,347,12,13.2,2,.1,'z'),rbox(nx-6.4,nx+6.4,322.6,331,14,15.2,1,.1,'z')).subtract(U(cyl('z',nx,341,1.4,0,20,10))),'zinc']]);
P('heater','גוף חימום קרמי','Ceramic heater',{d:[0,0,1],k:10},[[rbox(nx-5,nx+5,324,336,15.22,17.6,1,.2,'z'),'ceramic'],[box(nx-1,nx+1,325,332,17.61,18.2),'copper']]);
P('heater-clip','קפיץ אחיזה של ההוטאנד','Hotend spring clip',{d:[0,0,1],k:12,basis:'photo'},[[U(tube('y',nx,nz,7.4,6.5,325,335,28).subtract(box(nx-4,nx+4,320,340,nz-10,nz)),box(nx-7.4,nx-6.5,325,335,15.3,nz),box(nx+6.5,nx+7.4,325,335,15.3,nz)),'zinc']]);
P('heater-wire','חוטי מכלול החימום','Heater wires',{d:[-1,0,0],k:14},[[U(path([[nx-3,325,14.6],[nx-12,326,8],[nx-19.6,340,-3],[nx-20.6,372,-14],[nx-19.6,392,-32]],.9,{n:6}),path([[nx+1,325,14.6],[nx-10,324,6],[nx-20,338,-6],[nx-21.4,370,-16],[nx-20.6,390,-33]],.9,{n:6})),'black']]);
S('heater-screw','בורג מכלול החימום','Hotend heating assembly screw','M2.5*5',[[-4.6,337],[4.6,337],[0,344]].map(([a,y])=>[[nx+a,y,13.2],[0,0,1]]),{parent:'heater-plate',basis:'doc',m:'zinc'});
P('heater-block','גוש נושא למכלול החימום','Heater carrier',{d:[0,0,1],k:4,basis:'est'},[[rbox(nx-11,nx+11,331,347,4.2,11.98,2,.3,'z'),'black']]);
const fins=U(...[...Array(6)].map((_,i)=>box(nx-8,nx+8,336.4+i*1.9,337.4+i*1.9,nz-7,nz+8)));
P('hotend-sink','גוף קירור שחור עם צלעות','Hotend heat sink',{d:[0,0,1],k:34},[[U(fins,cyl('y',nx,nz,4,335.6,347.6,18),rbox(nx-8,nx+8,333.4,336.5,nz-7,nz+8,1.4,.2)).subtract(cyl('y',nx,nz,2,320,350,12)),'black'],[box(nx+1,nx+6,334.2,335.8,nz+8.01,nz+8.2),'label']]);
P('hotend-tube','צינור מעבר חום','Heat break',{d:[0,-1,0],k:35,basis:'photo'},[[tube('y',nx,nz,1.95,1,328,347.5,14),'steel']]);
P('hotend-block','גוף ההוטאנד','Hotend body',{d:[0,-1,0],k:36},[[HU(cyl('y',nx,nz,6,324,333,26),cyl('y',nx,nz,4.4,322.6,324,26)).subtract(U(cyl('y',nx,nz,1.96,327.9,340,12),cyl('y',nx,nz,1,310,330,10))),'steel']]);
P('nozzle','נחיר 0.4 מ״מ מפלדה מוקשה','0.4 mm hardened nozzle',{d:[0,-1,0],k:37},[[cone('y',nx,nz,.7,3.4,318.6,322.6,18).subtract(cyl('y',nx,nz,.4,310,330,8)),'blackox']]);
P('hotend-sock','גרב סיליקון','Silicone sock',{d:[0,-1,0],k:39},[[HU(cyl('y',nx,nz,8.6,323.4,333.2,28),cyl('y',nx,nz,5.4,320.6,323,24)).subtract(U(cyl('y',nx,nz,7.5,324.2,340,28),cyl('y',nx,nz,3.6,310,330,20))),'black'],[U(box(nx-4,nx-1.4,328,331,nz+8.3,nz+8.8),box(nx-1,nx+1.6,328,331,nz+8.3,nz+8.8),box(nx+2,nx+4.6,328,331,nz+8.3,nz+8.8)),'yellow']]);
P('hotend-lever','ידית שחרור מהיר','Quick-release lever',{d:[0,0,1],k:40,basis:'photo'},[[U(rbox(nx-9.6,nx+9.6,340,342.2,nz+8.3,nz+10,1,.2,'z'),box(nx-9.6,nx-8.2,336,342,nz-6,nz+9),box(nx+8.2,nx+9.6,336,342,nz-6,nz+9)),'zinc']]);
// cutter
P('cutter-lever','ידית חותך הפילמנט','Filament cutter lever',{d:[-1,0,0],k:42},[[HU(rbox(h-31,h-27.4,352,396,16,28,2,.4,'x'),rbox(h-29,h-27.4,346,404,18,26,2,.3,'x')),'body']]);
S('cutter-lever-screw','בורג ידית החותך','Cutter lever screw','BT2.6*14.5',[[[h-31,356,22],[-1,0,0]]],{parent:'cutter-lever',basis:'doc',qtyBasis:'est'});
P('cutter-blade','להב החותך','Cutter blade',{d:[-1,0,0],k:41},[[HU(box(h-22,h-9.6,347.6,348.3,22,30),box(h-9.7,h-9,347.6,347.9,25,30)),'steel']]);
P('cutter-spring','קפיץ ידית החותך','Cutter lever spring',{d:[-1,0,0],k:41.5,basis:'est'},[[spring('x',386,22,2.4,.4,h-27.2,h-22.2,4,6),'zinc']]);
P('cutter-magnet','מגנט חיישן החותך','Cutter Hall magnet',{d:[-1,0,0],k:43,basis:'est'},[[cyl('x',398,22,1.6,h-28.6,h-27.2,12),'magnet']]);
// hotend fan and duct
fan('hotend-fan','מאוורר קירור ההוטאנד','Hotend cooling fan',{asm:'head',step:8,src:['heat','intro'],d:[1,0,0],k:20},mat(T(h+16,341,24),RZ(-PI/2)),{size:25,th:8,blades:7});
S('hotend-fan-screw','בורג מאוורר ההוטאנד','Hotend fan screw','BT2*5',[[[h+24,351.2,34.2],[1,0,0]],[[h+24,330.8,13.8],[1,0,0]]],{parent:'hotend-fan',basis:'doc',qtyBasis:'est'});
P('hotend-duct','תעלת האוויר להוטאנד','Hotend fan duct',{d:[1,0,0],k:18},[[HU(box(h+15,h+15.9,329,353,12,36),box(h+4,h+5,335,347,18,34)).subtract(HU(box(h+15,h+17,331,351,14,34),box(h+3,h+5,336.4,345.6,19.4,32.6))),'black']]);
S('hotend-duct-screw','בורג תעלת האוויר','Fan duct screw','BT2*5',[[[h+12,352.4,15],[0,1,0]],[[h+12,352.4,33],[0,1,0]]],{parent:'hotend-duct',basis:'doc',qtyBasis:'est'});
P('eddy','חיישן זרמי מערבולת','Eddy current sensor',{d:[0,-1,0],k:22},[[rbox(h+4,h+14,322.6,325,12,30,2,.2),'black'],[tube('y',h+9,21,4,2,322.1,322.58,20),'copper'],[box(h+4.6,h+13.4,325.02,326.2,13,29),'pcb']]);
S('eddy-screw','בורג חיישן המערבולת','Eddy sensor screw','BT2*5',[[[h+9,322.6,13.6],[0,-1,0]],[[h+9,322.6,28.4],[0,-1,0]]],{parent:'eddy',basis:'doc',qtyBasis:'est'});
// boards
ctx({asm:'head',step:9,src:['th','intro']});
const thH=[[-20,-29],[21,-29],[12,14],[-20,29]], TH=mat(T(h,375,-39.4),RX(-PI/2));
P('th-board','לוח TH','TH board',{d:[0,0,-1],k:20},pcb(50,66,{chips:[[10,2,11,11,1.4],[-4,-12,7,7],[14,-14,6,6]],conns:[[4,-28,14,5,4],[21,-14,5,16,4],[-16,2,5,14,4]],blacks:[[-14,-20,10,6,3]],caps:[[-18,-8,3.4,6]],holes:thH,fill:36}),[TH]);
S('th-screw','בורג לוח TH','TH board screw','BT2*5',loc(TH,thH.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'th-board',basis:'doc'});
P('th-standoff','עמוד תומך ללוח TH','TH board standoff',{d:[0,0,-1],k:18,basis:'est'},[[tube('z',0,0,3,.8,-39.36,-22.1,12),'black']],thH.map(([x,z])=>T(h+x,375-(-z)*-1*-1,0)).map((m,i)=>T(h+thH[i][0],375-thH[i][1]*-1*-1,0)));
const ibH=[[-20,3],[20,3]], IB=mat(T(h,400,13.6),RX(PI/2));
P('interface-board','לוח חיבור לאקסטרודר','Extrusion interface board',{d:[0,1,1],k:32},pcb(46,14,{blacks:[[12,0,13,8,6]],conns:[[-1,0,6,6,4]],holes:ibH,fill:8}),[IB]);
S('interface-screw','בורג לוח החיבור','Interface board screw','BT2*5',loc(IB,ibH.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'interface-board',basis:'doc'});
P('th-fpc','כבל שטוח בין הלוחות','TH board flex cable',{d:[0,1,0],k:34},[[U(bx(-17,-7,411.05,411.4,-36,12),bx(-17,-7,404,411.4,12.02,12.4),bx(-17,-7,402,411.4,-36.4,-36)),'copper']]);
ctx({asm:'head',step:9,src:['house','screws','intro']});
P('th-middle','מסגרת אמצעית של הראש','Toolhead middle housing',{d:[0,0,-1],k:16},[[ext('z',rect(h-27,h+27,338,412,4,12).subtract(rect(h-25.2,h+25.2,339.8,410.2,3,12)),-38,-22.02),'dark']]);
S('th-middle-screw','בורג המסגרת האמצעית','Middle housing screw','BT2*5',[[-26.2,350],[26.2,350],[-26.2,398],[26.2,398]].map(([a,y])=>[[h+(a<0?-27:27),y,-32],[Math.sign(a),0,0]]),{parent:'th-middle',basis:'doc',qtyBasis:'est'});
P('th-rear-cover','מכסה אחורי מחורר','Toolhead rear housing',{d:[0,0,-1],k:30},[[soft('z',rect(h-27,h+27,338,412,4,12),-50,-38.02,2.4,0).subtract(U(ext('z',rect(h-25.2,h+25.2,339.8,410.2,3,12),-48,-30),grid('z',h-16,h+16,9,346,386,11,1.3,-60,-40))),'dark']]);
S('th-rear-screw','בורג המכסה האחורי','Rear housing screw','BT2*5',[[-22,406.6],[22,406.6],[-22,343.4],[22,343.4]].map(([a,y])=>[[h+a,y,-50],[0,0,-1]]),{parent:'th-rear-cover',basis:'doc',qtyBasis:'est'});
// front cover with the part cooling fan
ctx({asm:'head',step:9,src:['fcover','intro']});
const fc=(i)=>HU(ext('z',rect(h-26.4+i,h+26.4-i,344.02,412-i,9,16),6,40),ext('z',rect(h-26.4+i,h+26.4-i,344.02,411-i,9,16),40,50-i),ext('z',rect(h-24+i,h+24-i,346,408-i,8,16),50-i,54-i));
P('front-shell','מכסה קדמי של הראש','Toolhead front cover',{d:[0,0,1],k:70},[[fc(0).subtract(U(fc(1.8),bx(-40,40,300,346,0,52.2),cyl('z',h,374,19.6,48,60,48),bx(-18,18,405,420,16,40),bx(-28,-25,344,404,14,30))),'body'],[bx(-15,15,399.6,402.4,54.01,54.12),'dark']]);
P('front-lipcover','שפה תחתונה כהה','Lower dark lip',{d:[0,0,1],k:72,basis:'photo'},[[soft('z',rect(h-26.4,h+26.4,325,344,5,12),14,53,0,2).subtract(U(ext('z',rect(h-24.6,h+24.6,326.6,350,4,12),0,51.4),bx(-17,3,320,336,0,60),bx(7,13,320,332,40,60),bx(3,15,320,332,10,32),bx(17,22,320,332,40,60))),'dark']]);
P('part-fan','מאוורר קירור החלק 5815','Part cooling fan (5815)',{d:[0,0,1],k:62},[[U(tube('z',h,374,22.6,21.2,40.6,52,48),cyl('z',h,374,22.6,40.6,41.8,48)).subtract(U(cyl('z',h,374,3,40,43,14),bx(-14,14,345,356,42,51))),'black']]);
P('part-fan-rotor','מאיץ מאוורר החלק','Part fan impeller',{d:[0,0,1],k:66,parent:'part-fan'},[[U(cham('z',circ(h,374,11.6,36),43,53.6,0,1).subtract(cyl('z',h,374,9.8,42,51.8,32)),tube('z',h,374,17.5,10.5,43,44,40),...[...Array(26)].map((_,i)=>box(13.6,18.6,-.4,.4,43.9,53).rotate([0,0,24]).rotate([0,0,i*360/26]).translate([h,374,0]))),'black']]);
P('part-fan-motor','מנוע מאוורר החלק','Part fan motor',{d:[0,0,1],k:64,parent:'part-fan',basis:'est'},[[tube('z',h,374,8.4,3,42.4,50,24),'copper'],[cyl('z',h,374,2.9,40,51.6,14),'steel']]);
P('front-magnet','מגנט/פין יישור של המכסה','Cover locating pin',{d:[0,0,1],k:58,basis:'photo'},[[cyl('z',0,0,2,4.05,9,14,.2),'steel']],[[-22,408],[22,408],[-23,338],[23,338]].map(([a,y])=>T(h+a,y,0)));
P('front-spring','קפיץ של מכסה הגררה','Carriage cover spring',{d:[0,0,1],k:56,src:['xaxis']},[[spring('z',0,0,3,.45,9.1,16,4,6),'zinc']],[[-22,408],[22,408]].map(([a,y])=>T(h+a,y,0)));
