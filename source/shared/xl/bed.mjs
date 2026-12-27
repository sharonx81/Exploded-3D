import { cs,rect,circ,ext,cham,soft,rbox,cyl,cone,tube,H,path,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { asm,ctx,P,S } from '../../engine/reg.mjs';
import { pcb,slots,cable } from '../../engine/std.mjs';
import { bx as box, Un as U, F,mir,PI,word } from './util.mjs';
export const heatbed=(o={})=>{ asm('bed','מיטה מחוממת, 16 אריחים'); const Y=F.bedY, Z=F.bedZ, p=92, grid4=[0,1,2,3].flatMap(i=>[0,1,2,3].map(j=>[(i-1.5)*p,(j-1.5)*p])); const plus=o.plus;
  ctx({asm:'bed',step:7,src:['bed','tile']});
  // tray under the tiles
  let tray=rbox(-188,188,-19,-17,-188,188,6,.3).subtract(U(...[0,1,2,3].flatMap(i=>[0,1,2,3].map(j=>ext('y',rect((i-1.5)*p-27,(i-1.5)*p+27,(j-1.5)*p-27,(j-1.5)*p+27,8),-30,0))))).add(U(...mir(s=>box(s>0?186.4:-188,s>0?188:-186.4,-26,-18,-180,180)),...mir(s=>box(-180,180,-26,-18,s>0?186.4:-188,s>0?188:-186.4))));
  P('bed-frame','מסגרת המיטה','Heatbed frame',{k:0,d:[0,0,0],basis:'photo',note:'מגש פח שאליו מהודקים האריחים מלמטה'},[[tray,'powder']],[T(0,Y,Z)]);
  const hx=[[-33,-33],[33,-33],[-33,33],[33,33]];
  P('bed-tile','אריח חימום','Heatbed tile',{d:[0,1,0],k:40,note:'16 אריחים, כל אחד מתחמם בנפרד'},[[rbox(-45.6,45.6,-9,-1.3,-45.6,45.6,1.2,.4).add(U(hx.map(([x,z])=>cyl('y',x,z,4.6,-16.95,-8.9,10)))).subtract(U(...hx.map(([x,z])=>cyl('y',x,z,1.45,-18,-6.4,10)),...[[0,0],[-22,0],[22,0],[0,-22],[0,22]].map(([x,z])=>cyl('y',x,z,5.05,-3.3,0,10)))),'alu']],grid4.map(([x,z])=>T(x,Y,Z+z)));
  P('bed-tile-magnet','מגנט משטח','Sheet magnet',{d:[0,1,0],k:42,parent:'bed-tile',basis:'est',note:'חמישה מגנטים באריח, מספרם הוא הערכה'},[[U([[0,0],[-22,0],[22,0],[0,-22],[0,22]].map(([x,z])=>cyl('y',x,z,4.95,-3.28,-1.32,10))),'magnet']],grid4.map(([x,z])=>T(x,Y,Z+z)));
  P('bed-tile-heater','גוף חימום של אריח','Tile heater board',{d:[0,-1,0],k:41,basis:'photo'},[[rbox(-43,43,-10.6,-9.02,-43,43,2,0).subtract(U(hx.map(([x,z])=>cyl('y',x,z,5,-20,0,10)))),'pcb'],[U(rbox(-8,8,-14.5,-10.62,30,39,1,.3)),'cream'],[U([...Array(7)].map((_,i)=>box(-38+i*11.5,-36+i*11.5,-10.75,-10.61,-24,24))),'copper']],grid4.map(([x,z])=>T(x,Y,Z+z)));
  const sc=grid4.flatMap(([x,z])=>hx.map(([a,b])=>[x+a,Y-19,Z+z+b]));
  P('bed-washer','דסקית M3','M3 washer',{d:[0,-1,0],k:20},[[tube('y',0,0,4.4,1.75,-.8,0,10),'zinc']],sc.map(([x,y,z])=>T(x,y,z)));
  S('bed-tile-screw','בורג אריח','Tile screw','M3*10',sc.map(([x,y,z])=>[[x,y-.8,z],[0,-1,0]]),{parent:'bed-washer',head:'pan',m:'zinc',basis:'doc',specBasis:'doc'});
  // steel sheet with a front lip
  let sh=ext('y',CrossSection.union([rect(-189,189,-189,189,4),cs([[-60,188],[60,188],[52,197],[-52,197]])]),-1.28,-.5).subtract(U(cyl('y',-150,-190,3.5,-3,2,16),cyl('y',150,-190,3.5,-3,2,16)));
  P('bed-sheet','משטח פלדה','Steel print sheet',{d:[0,1,0],k:60,step:9,src:['bed'],basis:'photo'},[[sh,'steel'],[ext('y',rect(-186,186,-186,186,3),-.49,-.12),'gunmetal'],[ext('y',word(plus?'XL+':'XL',7).mirror([0,1]).translate([-6,196]),-.49,-.3),'label']],[T(0,Y,Z)]);
  P('bed-sheet-pin','פין יישור למשטח','Sheet alignment pin',{d:[0,1,0],k:58,step:9,basis:'est'},[[cyl('y',0,0,3,-18,1.5,14,.6),'steel']],mir(s=>T(s*150,Y,Z-191)));
  // Z side parts that sit on the carrier arms
  P('bed-side','חלק צד למיטה','Heatbed Z side part',{d:[1,0,0],k:30,step:8,src:['bed']},[[U(box(178,186.3,-26,-24.05,-178,178),box(184.7,186.3,-24.06,-19.05,-178,178),...[-1,1].map(q=>rbox(178,196,-26,-24.05,q>0?160:-186,q>0?186:-160,2,.3))),'powder']],[T(0,Y,Z)]);
  P('bed-side-l','חלק צד שמאלי למיטה','Heatbed Z side part, left',{d:[-1,0,0],k:30,step:8,src:['bed']},[[U(box(178,186.3,-26,-24.05,-178,178),box(184.7,186.3,-24.06,-19.05,-178,178),...[-1,1].map(q=>rbox(178,196,-26,-24.05,q>0?160:-186,q>0?186:-160,2,.3))).mirror([1,0,0]),'powder']],[T(0,Y,Z)]);
  S('bed-side-screw','בורג חלק צד','Z side part screw','M3*12',mir(s=>mir(q=>[[s*191,Y-28,Z+q*173],[0,-1,0]])).flat(),{parent:'bed-side',step:8,basis:'doc',specBasis:'doc',m:'zinc'});
  // modular bed board, case and shield
  ctx({asm:'bed',step:8,src:['bed','tile']});
  const holes=[[-62,-42],[62,-42],[-62,42],[62,42]];
  P('bed-board','לוח בקרת האריחים','Modular bed board',{d:[0,-1,0],k:52,basis:'doc'},pcb(134,96,{chips:[[0,-6,14,14,1.4],...[0,1,2,3].flatMap(i=>[[-44+i*29,-22,6,8,1.6],[-44+i*29,20,6,8,1.6]])],conns:[...[0,1,2,3,4,5,6,7].map(i=>[-52+i*14.6,41,10,6]),...[0,1,2,3,4,5,6,7].map(i=>[-52+i*14.6,-41,10,6])].filter(c=>Math.abs(c[0])<53),caps:[[30,0,5,10],[42,0,5,10]],holes,fill:46}).map(([g,m])=>[g,m]),[mat(T(0,Y-34,Z),RX(PI))]);
  S('bed-board-screw','בורג לוח המיטה','Bed board screw','M3*10',holes.map(([x,z])=>[[x,Y-35.6,Z-z],[0,-1,0]]),{parent:'bed-board',basis:'doc',specBasis:'doc',m:'zinc'});
  P('bed-terminal','מהדק מתח של המיטה','Bed power terminal',{d:[0,-1,0],k:54,parent:'bed-board'},[[U(rbox(-4,4,-10,-1.64,-4,4,.6,.3),cyl('y',0,0,2,-13,-9.9,12)),'gold']],[-24,-12,0,12].map(x=>T(x-14,Y-34,Z+16)));
  P('bed-shield','מגן ללוח המיטה','Bed board shield',{d:[0,-1,0],k:51,basis:'doc'},[[rbox(-70,70,-27.8,-26.6,-52,52,3,.2).add(U(holes.map(([x,z])=>cyl('y',x,-z,3.6,-33.95,-27.7,16)))),'powder']],[T(0,Y,Z)]);
  P('bed-mount','תושבת לוח המיטה','Bed board mount',{d:[0,-1,0],k:50,basis:'doc',note:'תושבת קדמית ותושבת אחורית'},[[U(box(-92,92,-26.4,-24.4,-7,7),...mir(s=>box(s*80-12,s*80+12,-24.5,-19.05,-7,7))).subtract(U(mir(s=>slots('y',s*60,0,1,18,6,8,-30,-20)))),'powder']],mir(q=>T(0,Y,Z+q*44)));
  P('bed-case','מארז בקר המיטה','Bed controller case',{d:[0,-1,0],k:60,basis:'doc'},[[rbox(-76,76,-62,-28,-58,58,5,1).subtract(box(-73.5,73.5,-59.5,-20,-55.5,55.5)).subtract(U(slots('y',0,0,7,96,3.4,10,-70,-55),box(-60,60,-48,-20,50,70),box(-60,60,-48,-20,-70,-50))).add(U(mir(s=>mir(q=>tube('y',s*69,q*51,4.4,1.7,-62,-28,16))))),'pblack']],[T(0,Y,Z)]);
  S('bed-case-screw','בורג מארז המיטה','Bed case screw','M3*16',mir(s=>mir(q=>[[s*69,Y-62,Z+q*51],[0,-1,0]])).flat(),{parent:'bed-case',basis:'doc',specBasis:'doc'});
  // one cable per tile, eight to a side
  const cb=(q)=>U(grid4.filter(([x,z])=>z*q>0).map(([x,z],i)=>path([[x,-15,z+34],[x*.86,-21.5,z+(q>0?20:-6)+34*0],[x*.5+(i-4),-23.4,q*64],[-50+i*13,-28,q*53],[-50+i*13,-31,q*46]],1.15,{n:5,seg:14})));
  P('tile-cables-f','כבלי האריחים הקדמיים','Front tile cables',{d:[0,-1,0],k:48,note:'כבל נפרד לכל אריח, שמונה בכל צד'},[[cb(1),'braid']],[T(0,Y,Z)]);
  P('tile-cables-r','כבלי האריחים האחוריים','Rear tile cables',{d:[0,-1,0],k:48},[[cb(-1),'braid']],[T(0,Y,Z)]);
  // cable chain from the rear panel to the bed
  ctx({asm:'bed',step:14,src:['bed','core']});
  const pts=[]; const zc=Z-0, zEnd=-236; { // J shape in the YZ plane at x=0: up along the rear wall and back to the bed
    const top=[ -248, 300 ]; for(let y=300;y>=128;y-=17.2) pts.push([-246,y,0]); const cz=-216,cy=112,r=30; for(let i=1;i<=5;i++){ const a=PI+i*PI/6; pts.push([cz+r*Math.cos(a),cy+r*Math.sin(a),i*PI/6]); } for(let y=118;y<=160;y+=17.2) pts.push([cz+r,y,PI]); }
  P('chain-link','חוליית שרשרת כבלים','Cable chain link',{d:[1,0,0],k:70,basis:'photo'},[[U(...mir(s=>H(cyl('x',0,8.2,5.4,s>0?9:-11,s>0?11:-9,14),cyl('x',0,-8.2,5.4,s>0?9:-11,s>0?11:-9,14)).subtract(cyl('x',0,8.2,2,-20,20,10))),box(-9.1,9.1,-4,4,4,5.3),box(-9.1,9.1,-4,4,-5.3,-4)),'black']],pts.map(([z,y,a])=>mat(T(0,y,z),RX(-a))));
  P('chain-mount','תושבת שרשרת הכבלים','Cable chain mount',{d:[0,-1,0],k:72,src:['bed']},[[U(rbox(-16,16,0,4,-26,10,3,.6),rbox(-8.6,8.6,-16,.1,-10,-2,1,.3)),'pblack']],[T(0,Y-32,-182+8)]);
  S('chain-mount-screw','בורג תושבת השרשרת','Cable chain mount screw','M3*20',mir(s=>[[s*12,Y-32,-170],[0,-1,0]]),{parent:'chain-mount',basis:'doc',specBasis:'doc'});
  P('bed-loom','צמת כבלי המיטה','Bed power cables',{d:[1,0,0],k:74,basis:'photo'},[[U(...[-5,-2,1,4].map((x,i)=>path([[x,Y-30,-60],[x,Y-44,-120],[x,Y-46,-168],[x,Y-60,-186],[x,125,-186.5],[x,90,-206],[x,84,-222],[x,104,-245],[x,200,-246],[x,308,-246]],1.35,{n:6,seg:44}))),'red'],[U(...[-3.5,-.5,2.5].map(x=>path([[x,Y-33,-60],[x,Y-47,-120],[x,Y-49,-168],[x,Y-62,-188.8],[x,125,-189.2],[x,92,-208],[x,87,-222],[x,104,-242],[x,200,-243],[x,308,-243]],1.1,{n:6,seg:44}))),'black']]);
};
