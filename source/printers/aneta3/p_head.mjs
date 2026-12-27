import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H as Hull,gear,spring,path,sph,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { motor,linBearing,bearing,fan,blower } from '../../engine/std.mjs';
import { YX,RD,ZC,XH,PI,nut,ballCage } from './c.mjs';
export const GX=XH+3, MYH=319.8, XF=GX-5.95, ZF=ZC+16.4;   // motor axis, filament line
const zf=ZC+RD, zr=ZC-RD, mf=ZC+9;
const F=(x,y,z)=>mat(T(x,y,z),RX(PI/2));              // local Y -> front
asm('head','ראש ההדפסה');
ctx({asm:'head',step:8,src:['man','imho']});
const flo=294.7, top=298.5;
P('carriage','גוף העגלה','Carriage (bend part)',{d:[0,0,0],k:0},[U(rbox(XH-25,XH+25,277.5,top,zf-10.5,zf+10.5,1,.5,'x'),box(XH-21,XH+21,flo,top,zr+8,zf-10),rbox(XH-15,XH+15,277.8,top,zr-10.5,zr+9.4,1,.5,'x')).subtract(U(cyl('x',YX,zf,7.53,-99,99,28),cyl('x',YX,zr,7.53,-99,99,28),cyl('y',XF,ZF,3.1,280,310,16),box(XH-6,XH+18,flo-1,top+1,ZC-14,ZC-2))),'black']);
P('x-bearing','מסב לינארי X','X linear bearing',{d:[1,0,0],k:4,spec:'LM8UU',basis:'photo'},linBearing(7.5,4,24),[mat(T(XH+12.5,YX,zf),RZ(PI/2)),mat(T(XH+0,YX,zr),RZ(PI/2))]);
P('x-bearing-2','מסב לינארי X, שני','X linear bearing, second',{d:[-1,0,0],k:4,spec:'LM8UU',basis:'photo'},linBearing(7.5,4,24),[mat(T(XH-12.5,YX,zf),RZ(PI/2))]);
P('x-bearing-balls','כדוריות המסב','Bearing balls',{d:[1,0,0],k:5,parent:'x-bearing',basis:'est'},[ballCage(10),'zinc'],[[XH+12.5,zf],[XH,zr]].map(([x,z])=>mat(T(x,YX,z),RZ(PI/2))));
P('x-bearing-balls-2','כדוריות המסב השני','Second bearing balls',{d:[-1,0,0],k:5,parent:'x-bearing-2',basis:'est'},[ballCage(10),'zinc'],[mat(T(XH-12.5,YX,zf),RZ(PI/2))]);
S('x-bearing-screw','בורג נעילת מסב','Bearing lock screw','M3*4',[[[XH+12.5,277.5,zf],[0,-1,0]],[[XH-12.5,277.5,zf],[0,-1,0]],[[XH,277.8,zr],[0,-1,0]]],{parent:'carriage',head:'grub',basis:'est'});
const bz=ZC-20.8;
P('x-belt-clamp','מהדק רצועת X','X belt clamp',{d:[0,-1,0],k:3,basis:'est'},[box(XH-18,XH-4,289.8,293,bz-4.5,bz+9).add(box(XH+4,XH+18,289.8,293,bz-4.5,bz+9)).subtract(box(XH-2,XH+2,280,299,-99,99)),'black']);
S('x-belt-clamp-screw','בורג מהדק','X belt clamp screw','M3*6',[-11,11].flatMap(dx=>[6].map(dz=>[[XH+dx,289.8,bz+dz],[0,-1,0]])),{parent:'x-belt-clamp',head:'pan',m:'zinc',basis:'est'});
P('x-switch-seat','תושבת מפסק גבול','Limit switch seat',{d:[0,1,0],k:6},[ext('y',rect(XH-42,XH-9,zr-9,zr+9,2),top+.02,top+2),'black']);
P('x-switch','מפסק גבול X','X limit switch',{d:[0,1,0],k:9},[[rbox(XH-41,XH-21,top+2.05,top+8.4,zr-7.5,zr+2.5,.6,.2),'black'],[box(XH-42.6,XH-41.02,top+3,top+7,zr-7,zr+1),'steel'],[U(...[-38,-31,-24].map(x=>box(XH+x-.3,XH+x+.3,top+3.5,top+7,zr+2.52,zr+6.5))),'gold']]);
S('x-switch-screw','בורג מפסק','Switch screw','M2*10',[[[XH-36,top+8.4,zr-2.5],[0,1,0]],[[XH-26,top+8.4,zr-2.5],[0,1,0]]],{parent:'x-switch',head:'pan',m:'zinc',basis:'est'});
S('x-switch-seat-screw','בורג תושבת המפסק','Switch seat screw','M3*6',[[[XH-12,top+2,zr-5],[0,1,0]],[[XH-12,top+2,zr+5],[0,1,0]]],{parent:'x-switch-seat',head:'pan',m:'zinc',basis:'est'});

// ---------------- extruder (MK8 type)
asm('ext','אקסטרודר');
ctx({asm:'ext',step:9,src:['man','imho']});
motor('e-motor','מנוע האקסטרודר','Extruder motor',{d:[0,0,-1],k:10},mat(F(GX,MYH,mf),RY(PI)),{len:38,shaft:14.4});
P('e-seat','תושבת האקסטרודר','Extruder seat',{d:[0,0,0],k:0},[rbox(GX-20.5,GX+20.5,top+.05,311,mf+.05,ZC+24,.8,.4,'z').subtract(U(cyl('y',XF,ZF,3.05,290,305,16),cyl('y',XF,ZF,1.1,290,320,10),cyl('z',GX,MYH,11.3,mf-1,mf+2.2,28))),'black']);
P('e-gear','גלגל פליז מזין','Brass wheel',{d:[0,0,1],k:14},[U(gear('y',0,0,5.6,30,4.2,10.6,2.52,.55),tube('y',0,0,5.1,2.52,1.6,4.21,24)),'gold'],[F(GX,MYH,mf)]);
S('e-gear-screw','בורג עיגון גלגל הפליז','Brass wheel set screw','M3*3',[[[GX,MYH+5.1,mf+2.9],[0,1,0]]],{parent:'e-gear',head:'grub',basis:'est'});
P('e-lever','זרוע הלחץ','Pressure arm (briquetting)',{d:[0,1,0],k:16},[U(rbox(GX-20.5,GX+20.5,330.2,341,mf+.05,ZC+24,.8,.4,'z'),box(GX-20,GX-7.4,313,331,mf+.05,mf+4)).subtract(U(cyl('y',XF,ZF,2.1,325,345,14),cyl('y',GX+14.5,ZF,1.7,325,345,14),cyl('z',GX,MYH,11.3,mf-1,mf+2.2,28))),'black']);
P('e-bearing','מסב U','U bearing',{d:[0,0,1],k:18},[[U(tube('y',0,0,6.4,3.4,4.3,6.1,28),tube('y',0,0,5.7,3.4,6.09,8.7,28),tube('y',0,0,6.4,3.4,8.69,10.5,28)),'zinc'],[tube('y',0,0,3.38,1.52,4.3,10.5,18),'steel']],[F(GX-12.3,MYH,mf)]);
S('e-bearing-screw','בורג המסב','Bearing screw','M3*10',[[[GX-12.3,MYH,mf+10.55],[0,0,1]]],{parent:'e-bearing',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
S('e-lever-screw','בורג ציר הזרוע','Arm pivot screw','M3*16',[[[GX-15.5,MYH+15.5,ZC+24],[0,0,1]]],{parent:'e-lever',m:'zinc',basis:'photo',specBasis:'est'});
S('e-seat-screw','בורג התושבת','Seat screw','M3*16',[[[GX-15.5,MYH-15.5,ZC+24],[0,0,1]]],{parent:'e-seat',m:'zinc',basis:'photo',specBasis:'est'});
S('e-seat-screw-2','בורג פיליפס בתושבת','Seat countersunk screw','M3*16',[[[GX+15.5,MYH-15.5,ZC+24],[0,0,1]]],{parent:'e-seat',m:'zinc',head:'flat',basis:'photo',specBasis:'est'});
P('e-spring','קפיץ הלחץ','Pressure spring',{d:[1,0,0],k:12},[spring('y',GX+14.5,ZF,3.5,.6,311.1,330.1,7,6),'steel']);
S('e-tension-screw','בורג כוונון הלחץ','Pressure adjusting screw','M3*30',[[[GX+14.5,346,ZF],[0,1,0]]],{parent:'e-lever',basis:'photo',specBasis:'est'});
ctx({asm:'ext',step:9,src:['man','plex']});
P('throat','צוואר החימום','Throat',{d:[0,-1,0],k:4,note:'מבריג M6 עם צינורית PTFE בפנים'},[[tube('y',XF,ZF,3,2.02,279.2,304.9,18),'steel'],[tube('y',XF,ZF,2,1,281,304.9,14),'ptfe']]);
P('heat-block','בלוק חימום','Heating block',{d:[0,-1,0],k:8},[box(XF-8,XF+12,273.4,283.4,ZF-8,ZF+7.6).subtract(U(cyl('y',XF,ZF,3.02,270,290,16),cyl('z',XF+7.5,278.4,3.05,-99,99,18),cyl('x',277,ZF-5.5,1.1,XF-12,XF-3,10))),'alu']);
P('nozzle','נחיר 0.4','Nozzle 0.4 mm',{d:[0,-1,0],k:12,note:'קצה הנחיר, פתח 0.4 מ"מ'},[U(cyl('y',XF,ZF,2.95,273.4,279.1,16),ext('y',CrossSection.circle(3.5,6).translate([XF,ZF]),270.4,273.39),cone('y',XF,ZF,.6,2.7,268,270.41,18)).subtract(U(cyl('y',XF,ZF,1,269.6,290,10),cyl('y',XF,ZF,.22,260,290,8))),'gold']);
P('heater','גוף חימום','Heating pipe',{d:[0,0,-1],k:10},[[cyl('z',XF+7.5,278.4,3,ZF-10,ZF+7.6,16,.3),'zinc'],[U(path([[XF+7.2,278.4,ZF-9.9],[XF+9,278,ZF-16],[XF+13,281,ZF-19]],.8,{n:6}),path([[XF+8.6,279.6,ZF-9.9],[XF+11,280,ZF-16],[XF+15,283,ZF-18]],.8,{n:6})),'white']]);
P('thermistor','חיישן חום','Thermistor',{d:[-1,0,0],k:10,basis:'doc'},[[cyl('x',277,ZF-5.5,1,XF-9.6,XF-3.5,10),'ceramic'],[path([[XF-9.5,277,ZF-5.5],[XF-12,277.5,ZF-9],[XF-11,281,ZF-15]],.6,{n:6}),'white']]);
S('heater-screw','בורג גוף החימום','Heater set screw','M3*4',[[[XF+7.5,273.4,ZF-3],[0,-1,0]]],{parent:'heat-block',head:'grub',basis:'est'});
S('thermistor-screw','בורג חיישן החום','Thermistor screw','M3*4',[[[XF-8,280.6,ZF-2],[-1,0,0]]],{parent:'heat-block',head:'pan',m:'zinc',basis:'est'});

// ---------------- fans
asm('fans','קירור');
ctx({asm:'fans',step:10,src:['man','imho']});
const fins=[...Array(11)].map((_,i)=>rect(GX-20+i*3.86,GX-18.6+i*3.86,ZC+27,ZC+35));
P('e-sink','צלעות קירור','Heat sink',{d:[0,0,0],k:0},[ext('y',CrossSection.union([rect(GX-20,GX+20,ZC+24.1,ZC+27.1),...fins]),299,338.8).subtract(U(cyl('z',GX,MYH,4,0,ZC+30,20),box(GX-20.6,GX-7,328,341,0,ZC+27),cyl('z',GX-15.5,304.3,3.4,0,ZC+30,14),cyl('z',GX+15.5,304.3,3.4,0,ZC+30,14),cyl('z',GX-12.3,MYH,4,0,ZC+30,14))),'anod']);
fan('e-fan','מאוורר האקסטרודר','Extruder fan',{d:[0,0,1],k:6},F(GX,MYH-.6,ZC+35.1),{size:40,th:10,mr:'black',basisIn:'photo'});
{ const r=.75, g=[7,13,18].map(R=>path([...Array(33)].map((_,i)=>[R*Math.cos(i/16*PI),0,R*Math.sin(i/16*PI)]),r,{n:6,curve:false}));
  const e=[0,1,2,3].map(i=>{const a=PI/4+i*PI/2,c=Math.cos(a),s=Math.sin(a);return U(path([[6*c,-.7,6*s],[20*c,-.7,20*s]],r,{n:6,curve:false}),tube('y',23.2*c,23.2*s,3.2,1.75,-1.4,.1,14));});
  P('fan-guard','רשת המאוורר','Fan cover',{d:[0,0,1],k:20},[U(...g,...e),'zinc'],[F(GX,MYH-.6,ZC+46.55)]); }
S('fan-screw','בורג המאוורר','Fan screw','M3*20',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[GX+a*16.4,MYH-.6+b*16.4,ZC+46.7],[0,0,1]]),{parent:'fan-guard',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
const PX=XH-26;                                        // blower seat, on the left of the carriage
P('blower-seat','תושבת המפוח','Blower seat',{d:[-1,0,0],k:8},[ext('x',cs([[ZC-14,299.5],[ZC-14,342],[ZC-8,348],[ZC+44,348],[ZC+48,344],[ZC+48,281],[ZC+27,281],[ZC+20,299.5]]).offset(-1.5,'Round',2,16).offset(1.5,'Round',2,16),PX-2.4,PX+.95).subtract(U(cyl('x',318,ZF+15,9,-99,99,28),cyl('x',YX,zf,8.2,-99,99,28))),'black']);
S('blower-seat-screw','בורג התושבת','Blower seat screw','M3*8',[[[PX-2.4,295,zf-7],[-1,0,0]],[[PX-2.4,295,zf+7.4],[-1,0,0]]],{parent:'blower-seat',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
blower('part-blower','מפוח קירור החלק','Part cooling blower',{d:[-1,0,0],k:20},mat(T(PX-2.45,318,ZF+15),RZ(PI/2),RY(PI)),{R:25,th:14.6,w:20,out:8});
S('blower-screw','בורג המפוח','Blower screw','M4*20',[[[PX-18.5,340.5,ZF-6],[-1,0,0]],[[PX-18.5,295.2,ZF+35],[-1,0,0]]],{parent:'part-blower-lid',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
P('blower-ear','אוזן המפוח','Blower mounting ear',{d:[-1,0,0],k:19,parent:'blower-seat',basis:'photo'},[tube('x',0,0,4.2,2.1,PX-17,PX-2.5,18),'black'],[T(0,340.5,ZF-6),T(0,295.2,ZF+35)]);
{ const z0=ZF-10,z1=ZF+10, o=[[PX-17,284.9],[PX-17,276],[PX-13,270.5],[PX-3,269],[PX+7,269.4],[PX+7,273.4],[PX-1,274],[PX-2.6,277],[PX-2.6,284.9]], i=[[PX-15.6,286],[PX-15.6,276.6],[PX-12.2,272],[PX-3,270.4],[PX+8,270.6],[PX+8,272.2],[PX-1.6,272.7],[PX-4,276],[PX-4,286]];
  P('wind-mouth','פיית האוויר','Wind mouth',{d:[0,-1,0],k:14},[ext('z',cs(o),z0,z1).subtract(ext('z',cs(i),z0+1.4,z1-1.4)),'white']); }
