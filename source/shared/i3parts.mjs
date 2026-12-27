// Things several i3 generations share: Delta supply, text display, top spool holder, filament spool, V6 hotend.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,grid,gear,path,CrossSection,T,RX,RY,RZ,mat,place,THREE } from '../engine/lib.mjs';
import { P,S,ctx } from '../engine/reg.mjs';
import { pcb,psu,loc } from '../engine/std.mjs';
import { PI,ZB,ZF,fy,nuts,sg,strokes } from './i3.mjs';
// ---- Delta 240 W supply of the MK3 generation, upright behind the right leg of the frame
export const psuDelta=({src=['psu'],step=3,m='zinc',nutMat=true}={})=>{
  ctx({asm:'psu',step,src,basis:'doc'});
  const px0=139,px1=187,py0=fy(44),py1=fy(252),pz0=ZB-96,pz1=ZB-.05; const pw=pz1-pz0, pl=py1-py0;
  psu('psu','ספק כוח 240 ואט','240 W 24 V power supply',{d:[1,0,0],k:1},mat(T(px0,(py0+py1)/2,(pz0+pz1)/2),RZ(-PI/2),RY(PI/2)),{w:pw-.2,d:pl,h:px1-px0-1.3,spec:'M3*6'});
  S('psu-frame-screw','בורג ספק לשלדה, M4','PSU to frame screw, M4','M4*10',[[148.4,88],[148.4,205]].map(([x,y])=>[[x,fy(y),ZF],[0,0,1]]),{parent:'psu',head:'pan',m});
  S('psu-frame-screw3','בורג ספק לפרופיל, M3','PSU to extrusion screw, M3','M3*10',sg.map(s=>[[px0+2,fy(16.5),(pz0+pz1)/2+s*26],[1,0,0]]),{parent:'psu-bottom',m});
  nuts('psu-ext-nut','M3nE','פרופיל קצר','Short extrusion',sg.map(s=>[[135.2,fy(16.5),(pz0+pz1)/2+s*26],[1,0,0]]),{parent:'psu',d:[0,-1,0],k:3});
  P('psu-bottom','כיסוי ספק כוח','PSU cover',{d:[0,-1,0],k:20},[[box(px0,px1+2,fy(2),py0-.1,pz0-2,pz1).add(box(px1+.1,px1+2,py0-1,py0+14,pz0-2,pz1)).subtract(U(box(px0+2,px1,fy(4),py0+1,pz0,pz1-2.2),box(px0+12,px0+34,fy(10),fy(30),pz0-5,pz0+3))),'pblack']]);
  S('psu-bottom-screw','בורג כיסוי ספק','PSU cover screw','M3*10',sg.map(s=>[[px1+2,py0+8,(pz0+pz1)/2+s*38],[1,0,0]]),{parent:'psu-bottom',m});
  P('power-inlet','שקע חשמל ומפסק','Mains inlet with switch',{d:[0,0,-1],k:24,basis:'photo'},[[box(px0+12.2,px0+33.8,fy(10.2),fy(29.8),pz0-3,pz0+18).subtract(U(box(px0+15,px0+31,fy(12.4),fy(20.6),pz0-6,pz0+8))),'black'],[U(...[-5,0,5].map(d=>box(px0+22.2+d,px0+23.8+d,fy(15),fy(18.4),pz0-1,pz0+7.9))),'zinc'],[box(px0+16,px0+30,fy(22.2),fy(27.6),pz0-4.6,pz0-3.01),'red']]);
  P('psu-lug','נעל כבל לספק','Cable terminal for the PSU',{d:[0,-1,0],k:22},[[U(box(-3.6,3.6,-1,0,-4,4),cyl('y',0,0,2.6,-3,-1,12)),'copper']],[T(px0+16,py0-1,pz0+36),T(px0+28,py0-1,pz0+36),T(px0+16,py0-1,pz0+50),T(px0+28,py0-1,pz0+50)]);
  P('power-panic','לוח Power Panic','Power panic board',{d:[0,-1,0],k:23,basis:'est'},pcb(20,16,{chips:[[0,2,5,5,1]],conns:[[0,-4,8,5,5]]}),[T(px0+24,fy(12),pz0+68)]);
};
// ---- 20 x 4 character display. LM: local x right, y out of the face, z down the slope. The case is w x h x t
export const lcd2004=(LM,{src=['lcd'],step=14,m='porange',w=155,h=70.7,t=26,sm='zinc',screwBoard=2,name,knobM='black',tabs=true}={})=>{
  ctx({asm:'lcd',step,src,basis:'doc'}); const W=w/2,Hh=h/2,at=[LM], y1=t/2, y0=-t/2; const L=(l)=>loc(LM,l);
  const cov=U(soft('y',rect(-W,W,-Hh,Hh,3),y0,y1,.5,2.4)).subtract(U(box(-W+2,W-2,y0-9,y1-2.2,-Hh+2,Hh-2),box(-50,28,0,99,-15,13),cyl('y',56,0,5.6,0,99,24),cyl('y',56,20,2.6,0,99,12),box(-W-3,-W+4,y0+4,y0+9,-14,14)));
  P('lcd-cover','כיסוי המסך','LCD cover',{d:[0,.7,.7],k:10,geo:'doc'},[[cov,m]],at);
  if(name) P('lcd-name','שם הדגם','Model name',{d:[0,.7,.7],k:12,basis:'photo'},[[ext('y',name.translate([-48,-32]).scale([1,-1]),y1+.01,y1+.5),'black']],at);
  P('lcd-panel','תצוגה 20x4','20 x 4 character display',{d:[0,.7,.7],k:6},[[box(-52,30,y1-11,y1-3.6,-19,17),'black'],[box(-49.6,27.6,y1-3.58,y1-2.4,-14.6,12.6),'blue'],[U(...[0,1,2,3].flatMap(r=>[...Array(20)].map((_,c)=>(c*7+r*5)%11<8?box(-46+c*3.5,-43.6+c*3.5,y1-2.39,y1-2.2,-11+r*5.6,-7.2+r*5.6):null).filter(Boolean))),'white']],at);
  P('lcd-board','לוח המסך','Display controller board',{d:[0,-.7,-.7],k:4},pcb(w-8,h-10,{holes:[[-W+8,-Hh+9],[W-8,-Hh+9],[-W+8,Hh-9],[W-8,Hh-9]],chips:[[-20,8,14,7,1.6]],blacks:[[-46,-24,20,8,8],[-20,-24,20,8,8]],tall:[],fill:20,m:'pcb'}),[mat(LM,T(0,y1-14.4,0))]);
  P('lcd-sd','קורא כרטיסי SD','SD card slot',{d:[-1,0,0],k:5,basis:'photo'},[[box(-W+3,-W+28,y1-19,y1-15.8,-13,13).subtract(box(-W+1,-W+26,y1-18.2,y1-16.4,-12,12)),'zinc']],at);
  P('lcd-sdcard','כרטיס SD','SD card',{d:[-1,0,0],k:7},[[box(-W-3,-W+25,y1-18.1,y1-16.5,-11.6,11.6),'blue']],at);
  P('lcd-encoder','מקודד סיבובי','Rotary encoder',{d:[0,.7,.7],k:5,basis:'photo'},[[U(box(50,62,y1-12.7,y1-6,-6,6),cyl('y',56,0,3.2,y1-6.1,y1+7,14)),'zinc']],at);
  P('lcd-knob','כפתור מסתובב','LCD knob',{d:[0,.7,.7],k:16,geo:'doc'},[[U(cham('y',circ(56,0,11,30),y1+1,y1+8.5,0,1),...[0,1,2].map(i=>box(8,18.5,y1+1,y1+8,-1.6,1.6).rotate([0,90+i*120,0]).translate([56,0,0]))).subtract(cyl('y',56,0,3.2,y1-1,y1+6,14)),knobM]],at);
  P('lcd-reset','לחצן איפוס','Reset button',{d:[0,.7,.7],k:14,basis:'photo'},[[cyl('y',56,20,2.3,y1-12,y1+.6,12),'red']],at);
  S('lcd-screw','בורג המסך','LCD board screw','M3*10',L([[-W+8,Hh-9],[W-8,Hh-9],[-W+8,-Hh+9],[W-8,-Hh+9]].slice(0,screwBoard).map(([x,z])=>[[x,y1-14.4,z],[0,-1,0]])),{parent:'lcd-board',m:sm,basis:'doc'});
};
// ---- one filament spool for show. M: axis X at the origin, half width w
export const spool=(id,n,o,M,color,{R=100,w=32,r0=26}={})=>{ const note='הגליל להמחשה';
  const fl=ext('x',circ(0,0,R,56).subtract(CrossSection.union([circ(0,0,r0,32),...[0,1,2,3,4,5,6,7].map(i=>stad([42*Math.sin(i*PI/4),42*Math.cos(i*PI/4)],[70*Math.sin(i*PI/4),70*Math.cos(i*PI/4)],7,10))])),w-2.4,w);
  P(id+'-flange',`דופן גליל ${n}`,'Spool flange '+n,{...o,d:[1,0,0],local:true,k:(o.k||20)+4,basis:'photo',note},[[fl,'black']],[M,mat(M,RY(PI))]);
  P(id+'-core',`ליבת גליל ${n}`,'Spool core '+n,{...o,k:(o.k||20)+1,basis:'photo',note},[[tube('x',0,0,30,r0,-w+2.45,w-2.45,40),'cream']],[M]);
  P(id+'-fil',`חוט הדפסה ${n}`,'Filament '+n,{...o,k:(o.k||20)+2,basis:'est',note},[[tube('x',0,0,88,30.05,-w+2.5,w-2.5,56).subtract(U(...[...Array(8)].map((_,j)=>tube('x',0,0,89,87.2,-24+j*6.6,-23+j*6.6,56)))),color]],[M]); };
// ---- double spool holder that hooks on a flat top bar: y = top of the bar, zb/zf its faces
export const topHolder=({src=['e'],step=17,y=fy(370),zb=ZB,zf=ZF,bar=40,sy=y+100,sz=zb-58,m='pblack',spec=[['porange',1],['graphite',-1]]}={})=>{
  ctx({asm:'spool',step,src,basis:'doc'});
  const arm=ext('x',cs([[zf+3,y-bar-4],[zf+3,y-bar+4],[zf+.1,y-bar+4],[zf+.1,y-bar-.1],[zb-.1,y-bar-.1],[zb-.1,y+.1],[zf+.1,y+.1],[zf+.1,y-5],[zf+3,y-5],[zf+3,y+5],[zb-9,y+5],[sz+14,sy-8],[sz+10,sy+12],[sz-10,sy+12],[sz-13,sy-6],[zb-14,y-14],[zb-9,y-bar-4]]),-7,7);
  P('holder-centre','גוף מחזיק הגלילים','Spool holder, centre part',{d:[0,0,0],k:0},[[arm.add(cyl('x',sy,sz,14,-7,7,32)).subtract(cyl('x',sy,sz,8.1,-9,9,24)),m]]);
  P('holder-arm','זרוע מחזיק הגלילים','Spool holder, side arm',{d:[1,0,0],local:true,k:6},[[U(tube('x',0,0,17,14.6,7.1,78,40),tube('x',0,0,23,14.6,78,82,40),cyl('x',0,0,15,7.1,10,32),cyl('x',0,0,7.9,.1,8,24)),m]],[T(0,sy,sz),mat(T(0,sy,sz),RY(PI))]);
  spec.forEach(([c,s],i)=>spool('sp'+i,i+1,{d:[s,0,0],k:10+i*8},T(s*43,sy-8.6,sz),c));
  return {sy,sz,exit:[43,sy+78,sz+30]};
};
// ---- E3D V6 hotend. M: axis Y, nozzle tip at y=0. Registers heatsink, heatbreak, block, sock, nozzle, heater, thermistor, tube
export const hotendV6=(M,{src=['e'],step=12,k=50,sock=true,d=[0,-1,0],asm='head',sinkM='alu',e3=false,wires=null}={})=>{
  const o=(x)=>({asm,step,src,basis:'est',...x}), at=[M];
  P('he-sink','גוף קירור הראש החם','Hotend heatsink',o({d,k,basis:'doc'}),[[U(cyl('y',0,0,4.6,24,62.3,20),...[...Array(11)].map((_,i)=>cyl('y',0,0,11.1,24.4+i*2.5,25.4+i*2.5,32)),cyl('y',0,0,8,52.6,55.6,28),cyl('y',0,0,6,55.5,61.4,24),cyl('y',0,0,8,61.3,65,28)).subtract(cyl('y',0,0,2.1,23,70,16)),sinkM]],at);
  P('he-tube','צינור PTFE פנימי','Hotend PTFE tube',o({d:[0,1,0],k:k+1}),[[tube('y',0,0,2,1.02,34,68,14),'ptfe']],at);
  P('he-break','צוואר חום','Heatbreak',o({d,k:k+2}),[[U(cyl('y',0,0,3.45,19.9,33.8,18),cyl('y',0,0,1.6,17.6,20,14),cyl('y',0,0,3,8.4,17.7,18)).subtract(cyl('y',0,0,1.02,0,60,12)),'steel']],at);
  P('he-block','גוף חימום','Heater block',o({d,k:k+4}),[[rbox(-8,15,5,16.5,-8,8,1,.4).subtract(U(cyl('y',0,0,3,0,20,18),cyl('z',9.5,10.6,3.02,-20,20,18),cyl('x',11,-4.6,1.5,-20,-2,12))),'alu']],at);
  if(sock) P('he-sock','שרוול סיליקון','Silicone sock',o({d,k:k+7,basis:'photo'}),[[rbox(-9.4,16.4,3.8,15,-9.4,9.4,1.6,.4).subtract(U(box(-8.02,15.02,4.98,20,-8.02,8.02),cyl('y',0,0,4.4,0,20,18),box(14,20,0,20,-20,20))),'smokeblack']],at);
  P('he-nozzle','נחיר 0.4 מ"מ','Nozzle, 0.4 mm',o({d,k:k+8,basis:'doc'}),[[U(cyl('y',0,0,2.95,4.8,8.3,18),cyl('y',0,0,4,2,4.95,6),cone('y',0,0,.6,2.8,0,2.05,16)).subtract(U(cyl('y',0,0,1,1.4,20,12),cyl('y',0,0,.25,-1,2,8))),'gold']],at);
  P('he-heater','גוף חימום 40 ואט','Heater cartridge',o({d:[0,0,-1],k:k+5}),[[cyl('z',9.5,10.6,2.95,-9.5,9.5,18),'steel'],[path(wires?wires[0]:[[9.5,10.6,-9.4],[9.5,14,-18],[8,34,-20],[4,52,-19]],1.1,{n:7}),'red']],at);
  P('he-therm','חיישן חום','Hotend thermistor',o({d:[-1,0,0],k:k+6}),[[U(cyl('x',11,-4.6,1.4,-8,-2.2,12),path(wires?wires[1]:[[-8,11,-4.6],[-12,13,-10],[-10,30,-17],[-4,52,-19]],.7,{n:6})),'wire']],at);
};
