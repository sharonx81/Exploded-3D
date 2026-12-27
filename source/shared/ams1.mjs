// First-generation AMS (368 x 283 x 224 mm). ams1({asm step numbers..., y: height of its underside, x,z}). Registers two assemblies: 'ams' and 'amsf'.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { canMotor,bearing,pcb,loc,cable } from '../engine/std.mjs';
const PI=Math.PI; export const FX=[-134,-45,45,134];
export function ams1({y=0,x=0,z=0,s1=14,s2=15,src=['amsf','amsg','amsh'],store={}}={}){
  const M=T(x,y,z), at=[M], L=(l)=>loc(M,l), im=(l)=>l.map(m=>mat(M,m)), CY=113.5;
  asm('ams','AMS: מעטפת ומכסה'); ctx({asm:'ams',step:s2,src:['amsg']});
  const o=rect(-184,184,-141,141,20,28);
  const lid=(i)=>{ const p=[], e=2/2.35; for(let k=0;k<=24;k++){ const q=PI-k/24*PI, c=Math.cos(q), s=Math.sin(q); p.push([138*Math.sign(c)*Math.abs(c)**e,118+105*Math.abs(s)**e]); } return cs(p).offset(-i,'Round',2,16); };
  P('ams-shell','מעטפת תחתונה של ה-AMS','Bottom cover unit',{d:[0,-1,0],k:4},[[cham('y',o,5,118,3,0).subtract(U(ext('y',o.offset(-2.6),8,120),rbox(-164,164,16,110,130,150,8,0,'z'),rbox(-150,-98,40,84,-150,-130,4,0,'z'),rbox(70,120,46,80,-150,-130,4,0,'z'))).add(U(rbox(-172,-140,5,9,-120,120,8,.5),rbox(140,172,5,9,-120,120,8,.5))),'smokeblack']],at);
  P('ams-window','חלון קדמי של ה-AMS','Front window',{d:[0,0,1],k:20,basis:'photo'},[[rbox(-163.4,163.4,16.6,109.4,138.6,141.2,7,.6,'z'),'smoke']],at);
  P('ams-foot','רגלית גומי של ה-AMS','AMS rubber foot',{d:[0,-1,0],k:8,basis:'photo'},[[cham('y',circ(0,0,9,20),0,4.9,.8,.2),'rubber']],im([[-150,-110],[150,-110],[-150,110],[150,110]].map(([a,b])=>T(a,0,b))));
  P('ams-rim','מסגרת עליונה של המעטפת','Shell upper rim',{d:[0,1,0],k:10,basis:'photo'},[[ext('y',o.subtract(o.offset(-9)),118.05,122),'black']],at);
  P('ams-seal','גומיית איטום','AMS sealing strip',{d:[0,1,0],k:12,src:['amsg'],basis:'photo'},[[ext('y',o.offset(-3).subtract(o.offset(-5.5)),122.05,124),'rubber']],at);
  const lw=(a,b,i)=>ext('x',lid(i),a,b);
  P('ams-lid','מכסה עליון של ה-AMS','Top lid',{d:[0,1,-.2],k:24},[[soft('x',lid(0),-178,178,5,5).subtract(U(lw(-175.4,175.4,2.4),box(-190,190,100,126,-160,160))),'smoke']],at);
  P('ams-lid-rim','מסגרת המכסה','Lid rim',{d:[0,1,-.2],k:22,basis:'photo'},[[ext('y',rect(-178.5,178.5,-138.6,138.6,8).subtract(rect(-173.5,173.5,-133.6,133.6,6)),124.05,125.95).add(rbox(-60,60,126,130,138.7,141.6,1.2,.3,'z')),'black']],at);
  P('ams-latch','ידית המכסה','Lid handle',{d:[0,0,1],k:26,basis:'photo'},[[rbox(-19,19,126.2,135,140,152,5.8,1.6).add(rbox(-12,12,124.4,128,138.8,146,2,.4)),'white']],at);
  P('ams-hinge','ציר המכסה','Lid hinge',{d:[0,0,-1],k:18,basis:'photo'},[[rbox(-11,11,112,121,-145,-138.4,2,.5,'z').add(cyl('x',122,-141.8,3.2,-11,11,16)),'black']],im([T(-120,0,0),T(120,0,0)]));
  S('ams-hinge-screw','בורג ציר המכסה','Lid hinge screw','BT2*6',L([-120,120].flatMap(a=>[-7,7].map(b=>[[a+b,115,-145],[0,0,-1]]))),{parent:'ams-hinge',basis:'photo',specBasis:'est',qtyBasis:'est'});
  P('ams-power-board','לוח חיבורים של ה-AMS','AMS connector board',{d:[0,0,1],k:6,src:['amsg','amsf'],store:store.amspb},pcb(46,22,{blacks:[[-14,0,10,9,9],[2,0,10,9,9]],conns:[[17,-4,8,5,5],[17,5,8,5,5]],fill:6}),[mat(M,T(-124,62,-136),RX(PI/2),RZ(0))]);
  S('ams-power-screw','בורג לוח החיבורים','Connector board screw','BT2*5',L([[[-144,68,-134.2],[0,0,1]],[[-104,56,-134.2],[0,0,1]]]),{parent:'ams-power-board',basis:'photo',specBasis:'est',qtyBasis:'est'});
  P('ams-tube-out','מחבר יציאת הפילמנט','Filament outlet coupler',{d:[0,0,-1],k:14,basis:'photo'},[[tube('z',95,63,6,2.2,-146,-128,20).add(rbox(82,108,50,76,-143.4,-141.1,4,.4,'z').subtract(cyl('z',95,63,5,-150,-130,16))),'black'],[tube('z',95,63,5,2.2,-149,-146.05,20),'blue']],at);

  // ================= inner frame and feed mechanism
  asm('amsf','מנגנון ה-AMS'); ctx({asm:'amsf',step:s1,src:['amsf','amsg']});
  const trough=(r)=>circ(0,CY,r,72); // in (z,y)
  let fl=CrossSection.union([cs([[-128,CY-12],[-128,58],[-112,52],[-96,44],[-60,12],[60,12],[84,24],[84,64],[126,64],[126,CY-12]])]).subtract(trough(104.5)); 
  fl=fl.subtract(CrossSection.union([cs([[-120,54],[-97,47],[-60,14.6],[60,14.6],[81.6,26],[81.6,61.6],[126,61.6],[126,CY],[128,30],[-128,0],[-140,40]]).subtract(trough(107))])).subtract(rect(86,130,66.4,CY)).subtract(rect(-126,-88,CY-11,CY+5));
  let fr=ext('x',fl,-170,170);
  const wall=ext('x',CrossSection.union([cs([[-122,CY-12],[-60,24],[60,24],[92,50],[92,CY-6],[44,CY-14],[-60,CY-26]])]).subtract(CrossSection.union([circ(0,CY+18,44,40)])),-1.3,1.3);
  fr=U(fr,...[-172,-89.5,0,89.5,172].map((a,i)=>wall.translate([a===-172?-168.6:a===172?168.6:a,0,0])));
  for(const a of [-89.5,89.5]) fr=fr.subtract(rbox(a-46,a+46,0,60,-112,-62,14,0)).add(rbox(a-47.4,a+47.4,30,63,-113.4,-60.6,15,0).subtract(rbox(a-46,a+46,31.6,80,-112,-62,14,0)).subtract(cyl('x',CY,0,107,-200,200,72)));
  fr=fr.subtract(U(...FX.map(f=>rbox(f-15,f+15,20,80,66,104,3,0)),cyl('x',30,70,10.6,-166,166,28),cyl('x',30,-70,10.6,-166,166,28)));
  fr=fr.add(U([-168,-89.5,0,89.5,168].flatMap(a=>[70,-70].map(zz=>rbox(a-3.4,a+3.4,14,33,zz-6,zz+6,1.4,.3).subtract(cyl('x',30,zz,4.02,-200,200,16))))));
  P('ams-frame','שלדת ה-AMS','AMS main frame',{d:[0,0,0],k:0,note:'יציקה אחת שמחזיקה את כל המנגנון'},[[fr,'black']],at);
  S('ams-frame-screw','בורג שלדת ה-AMS','Middle frame screw','M3*10',L([[[-150,CY-8,-108],[0,1,0]],[[150,CY-8,-108],[0,1,0]]]),{parent:'ams-frame',specBasis:'est'});
  // rollers: four in front that drive, four behind that follow
  const roll=(drive)=>{ const s=[tube('x',30,0,9,4.05,-38,-15,24),tube('x',30,0,9,4.05,15,38,24)]; return [[U(...s,...(drive?[gear('x',30,0,8.6,22,8.4,14.8,3.02)]:[tube('x',30,0,9,4.05,-14.9,14.9,24)])),'black'],[cyl('x',30,0,drive?3:4,-41,41,14),'steel']]; };
  P('ams-roller-drive','גליל תמיכה מניע','Active support shaft assembly',{d:[0,1,.35],k:16},roll(true),im(FX.map(f=>T(f+(f<0?0:0),0,70))));
  P('ams-roller-driven','גליל תמיכה נגרר','Driven support shaft assembly',{d:[0,1,-.35],k:16},roll(false),im(FX.map(f=>T(f,0,-70))));
  P('ams-roller-bearing','מסב גליל תמיכה','Support shaft bearing',{d:[1,0,0],k:17,parent:null,basis:'photo'},bearing(5.4,3,3),im(FX.flatMap(f=>[70,-70].flatMap(zz=>[mat(T(f-41.2,30,zz),RZ(-PI/2)),mat(T(f+38.2,30,zz),RZ(-PI/2))]))));
  // first-stage feeders
  const F=im(FX.map(f=>T(f,0,0)));
  P('feeder-side-l','דופן מזין שמאלית','Feeder side plate (left)',{d:[-.6,1,.3],k:22,basis:'photo'},[[rbox(-14.4,-12.8,40,112,84,122,5,.2,'x').subtract(U(cyl('x',92,96,3,-20,0,16),cyl('x',74,110,2.4,-20,0,14))),'smoke']],F);
  P('feeder-side-r','דופן מזין ימנית','Feeder side plate (right)',{d:[.6,1,.3],k:22,basis:'photo'},[[rbox(12.8,14.4,40,112,84,122,5,.2,'x').subtract(U(cyl('x',92,96,3,0,20,16),cyl('x',74,110,2.4,0,20,14))),'smoke']],F);
  P('feeder-body','גוף המזין הראשוני','First stage feeder body',{d:[0,1,.3],k:20,store:store.feeder},[[rbox(-7,4,44,96,88,106,2,.5).subtract(U(cyl('y',-1.5,97,1.4,30,100,10),rbox(-8,5,66,82,99,110,1,0))),'body']],F);
  P('feeder-funnel','משפך הזנה','Filament feeding funnel',{d:[0,1,.3],k:26,store:store.funnel},[[cone('y',-1.5,97,3,8.4,96.1,110,24).subtract(cone('y',-1.5,97,1.5,7.2,96,110.2,24)),'body']],F);
  P('feeder-gear-a','גלגל שיניים צהוב','Feeder gear (yellow)',{d:[1,.6,.3],k:24,basis:'photo'},[[gear('x',90,97,9.2,26,6,9.6,1.6),'yellow'],[cyl('x',90,97,1.55,-12.7,12.7,12),'steel']],F);
  P('feeder-gear-b','גלגל שיניים צהוב קטן','Feeder gear, small (yellow)',{d:[1,.4,.5],k:24,basis:'photo'},[[gear('x',74.6,104,6.6,18,6,9.6,1.6).add(gear('x',74.6,104,4.4,12,9.55,12.4,1.6)),'yellow'],[cyl('x',74.6,104,1.55,-12.7,12.7,12),'steel']],F);
  P('feeder-wheel','גלגלת אחיזה','Feeder grip wheel',{d:[0,.4,1],k:23,basis:'photo'},[[U(tube('x',74.6,104,5,1.6,-5.2,2.2,20)),'rubber']],F);
  P('feeder-idler','גלגלת לחיצה','Feeder idler wheel',{d:[0,.7,-.6],k:23,basis:'photo'},[[tube('x',74.6,92.4,3.6,1.1,-5.2,2.2,18),'zinc']],F);
  P('feeder-board','לוח חיישן המזין','Filament detection board',{d:[-1,.5,0],k:21},[[rbox(-11.6,-10.2,48,104,88,118,1,0,'x'),'pcb'],[U(rbox(-10.15,-7.2,52,62,92,102,.5,.2,'x'),box(-10.15,-9,84,88,94,98)),'cream'],[cyl('x',98,112,1.6,-10.15,-9,10),'red']],F);
  FX.forEach((f,i)=>canMotor('feeder-motor-'+(i+1),'מנוע מזין '+(i+1),'Feeder motor '+(i+1),{asm:'amsf',step:s1,src:['amsf'],basis:'photo',d:[0,-.4,1],k:28,store:store.feeder},mat(M,T(f,50,118)),{r:13,len:34,shaft:12,sr:1.5,pinion:[3,10,4,12]}));
  S('feeder-screw','בורג המזין','First stage feeder screw','BT3*8',L(FX.flatMap(f=>[[[f-18,61.6,90],[0,-1,0]],[[f+18,61.6,90],[0,-1,0]],[[f-18,61.6,114],[0,-1,0]],[[f+18,61.6,114],[0,-1,0]]])),{parent:'ams-frame',specBasis:'est',note:'4 ברגים לכל מזין לפי המדריך',d:[0,-1,0]});
  // RFID boards inside two of the partitions
  P('ams-rfid','לוח RFID','RFID board',{d:[0,1,0],k:14},[[rbox(1.35,2.5,38,88,-40,10,3,0,'x'),'pcb'],[tube('x',63,-15,21,17,2.55,2.9,40),'copper']],im([T(-89.5,0,0),T(89.5,0,0)]));
  P('ams-desiccant','שקיק סופג לחות','Desiccant bag',{d:[0,1,-.2],k:18},[[rbox(-41,41,39.4,52,-108,-66,10,3),'white']],im([T(-89.5,0,0),T(89.5,0,0)]));
  P('ams-desiccant-cover','מכסה סופג הלחות','Desiccant cover',{d:[0,1,-.2],k:22},[[rbox(-45,45,52.4,54.4,-111.4,-62.6,13,.4).subtract(grid('y',-34,34,9,-102,-72,4,2.2,50,58,8)),'dark']],im([T(-89.5,0,0),T(89.5,0,0)]));
  // filaments hub
  ctx({asm:'amsf',step:s1,src:['amsh','amsg'],store:store.hub});
  const fan0=CrossSection.hull([circ(0,-62,6,16),...[-32,-16,0,16,32].map(a=>circ(38*Math.sin(a*PI/180)*1.15,-62-46*Math.cos(a*PI/180),6,14))]); // (x,z)
  P('hub-lower','מעטפת תחתונה של הרכזת','Internal hub, lower shell',{d:[0,-1,-.2],k:12},[[ext('y',fan0,9,17).subtract(ext('y',fan0.offset(-1.6),11,18)).add(U([[-26,-100],[26,-100],[0,-60]].map(([a,b])=>tube('y',a,b,3,1.2,10.5,17,14)))),'black']],at);
  P('hub-upper','מעטפת עליונה של הרכזת','Internal hub, upper shell',{d:[0,-1,-.2],k:6},[[ext('y',fan0,17.05,27).subtract(ext('y',fan0.offset(-1.6),16,25)).subtract(cyl('y',0,-72,5,20,30,20)),'black']],at);
  P('hub-wheel','גלגל אקסטרוזיה פעיל','Active extrusion wheel',{d:[0,-1,-.2],k:9},[[U(tube('y',0,-72,9.5,2,12,16,28),gear('y',0,-72,10.6,30,16.05,20,2)),'yellow'],[cyl('y',0,-72,1.95,11.2,24.6,14),'steel']],at);
  P('hub-press','גלגלת לחיצה ברכזת','Hub idler wheel',{d:[0,-1,-.2],k:9,basis:'est'},[[tube('y',0,0,3.4,1,12,16,16),'zinc']],im([-28,-10,10,28].map(a=>T(13.6*Math.sin(a*PI/180),0,-72-13.6*Math.cos(a*PI/180)))));
  P('hub-magnet','מגנט ברכזת','Hub magnet',{d:[0,-1,-.2],k:8},[[cyl('y',0,0,2,21,24,14),'zinc']],im([-30,-11,11,30].map(a=>T(36*Math.sin(a*PI/180),0,-62-32*Math.cos(a*PI/180)))));
  P('hub-fitting','מחבר צינור ברכזת','Hub tube fitting',{d:[0,0,-1],k:16},[[tube('z',0,0,3.6,2.1,-9,0,16).add(tube('z',0,0,4.6,2.1,-10.6,-9,18)),'zinc']],im([-32,-11,11,32].map(a=>mat(T(42*Math.sin(a*PI/180)*1.12,18,-62-50*Math.cos(a*PI/180)),RY(a*PI/180))).concat([mat(T(0,18,-55.6),RY(PI))])));
  P('hub-button','כפתור שחרור הרכזת','Hub release button',{d:[0,0,1],k:14},[[rbox(-17,17,11,16,-55.6,-49,2.4,.6).add(rbox(-4,4,13,17,-60,-55,1,.2)),'black']],at);
  P('hub-board','לוח מדידת המהירות','Hub odometer board',{d:[-1,-.3,0],k:14,basis:'photo'},pcb(16,28,{conns:[[0,9,10,5,5]],chips:[[0,-4,5,5,1.2]],fill:6}),[mat(M,T(-34,12,-74),RZ(0))]);
  canMotor('hub-motor','מנוע הרכזת','Internal hub motor',{asm:'amsf',step:s1,src:['amsg','amsf'],d:[1,-.3,0],k:16,store:store.hubm},mat(M,T(30,19,-94),RZ(PI/2)),{r:12.4,len:52,shaft:12,sr:1.5,pinion:[3,9,4.4,14]});
  P('hub-gear','גלגל העברה לבן','Hub transfer gear',{d:[0,-1,0],k:15,basis:'photo'},[[gear('y',14,-84,7.8,24,18,21,1.2),'white']],at);
  P('hub-gear-cover','מכסה גלגל ההנעה','Driving gear cover',{d:[0,-1,0],k:18},[[rbox(4,26,7.4,8.9,-98,-72,4,.2),'dark']],at);
  S('hub-shell-screw','בורג מעטפת הרכזת','Hub shell screw','BT2*8',L([[-26,-100],[26,-100],[0,-104],[-20,-78],[20,-88],[0,-59]].map(([a,b])=>[[a,27,b],[0,1,0]])),{parent:'hub-upper',specBasis:'est'});
  S('hub-gear-screw','בורג מכסה הגלגל','Gear cover screw','BT2*6',L([[7,-95],[23,-95],[7,-75],[23,-75]].map(([a,b])=>[[a,7.4,b],[0,-1,0]])),{parent:'hub-gear-cover',specBasis:'est'});
  S('hub-mount-screw','בורג הרכזת','Hub mounting screw','BT3*8',L([[-46,-104],[46,-104],[-24,-54],[24,-54]].map(([a,b])=>[[a,11.6,b],[0,-1,0]])),{parent:'hub-lower',specBasis:'est',d:[0,-1,0]});
  P('hub-ear','אוזן חיבור הרכזת','Hub mounting ear',{d:[0,-1,0],k:13,basis:'photo'},[[tube('y',0,0,4.6,1.6,11.7,17,18),'black']],im([[-46,-104],[46,-104],[-24,-54],[24,-54]].map(([a,b])=>T(a,0,b))));
  // boards and lines
  ctx({asm:'amsf',step:s1,src:['amsf'],store:store.amsmb});
  const holes=[[0,-13],[0,13]];
  P('ams-mainboard','לוח ראשי של ה-AMS','AMS main board',{d:[0,0,-1],k:20},pcb(210,38,{conns:[[-92,-10,14,6,6],[-99,4,6,14,6],[-70,13,14,6,6],[-48,13,14,6,6],[-28,13,9,6,6],[-8,13,14,6,6],[30,13,12,6,6],[52,13,12,6,6],[74,13,14,6,6],[98,2,6,14,6],[92,13,8,6,6]],chips:[[-40,-3,12,12,1.4],[20,-4,6,6,1.2],[-70,-4,8,6,1.2],[60,-6,8,5,1.2]],caps:[[8,-3,3.4,5],[14,4,3.4,5]],holes,fill:44}),[mat(M,T(0,82,-128.2),RX(-PI/2))]);
  S('ams-mainboard-screw','בורג הלוח הראשי','AMS main board screw','BT2*6',loc(mat(M,T(0,82,-128.2),RX(-PI/2)),holes.map(([a,b])=>[[a,1.6,b],[0,1,0]])),{parent:'ams-mainboard',specBasis:'est'});
  ctx({asm:'amsf',step:s1,src:['amsf'],store:store.tube});
  const tp=FX.map((f,i)=>{ const a=[-32,-11,11,32][i]*PI/180, ex=42*Math.sin(a)*1.12, ez=-62-50*Math.cos(a); const p=[[f-1.5,42,97],[f-1.5,24,90],[f*.86,9.5,60],[f*.8,8,0],[f*.86,9,-70],[f*.7,12,-120],[ex+Math.sin(-a)*14,17,ez-13],[ex,18,ez-1]]; return path(p,1.95,{n:8}); });
  P('ams-tube-outer','צינור PTFE חיצוני','PTFE tube (long)',{d:[0,-1,.2],k:18},[[U(tp[0],tp[3]),'ptfe']],at);
  P('ams-tube-inner','צינור PTFE פנימי','PTFE tube (short)',{d:[0,-1,.2],k:17},[[U(tp[1],tp[2]),'ptfe']],at);
  P('ams-tube-exit','צינור יציאה','Hub outlet tube',{d:[0,-1,0],k:19},[[path([[0,18,-46],[14,14,-30],[60,9.4,-40],[118,12,-90],[108,40,-126],[95,63,-129]],1.95,{n:8}),'ptfe']],at);
  P('ams-harness','צמת כבלים','AMS cable harness',{d:[0,-1,-.3],k:21,basis:'photo'},[[U(...FX.map((f,i)=>path([[f-9,56,99],[f-12,30,92],[f*.92-4,9.2,64],[f*.95-5,9,-60],[f*.75,40,-122],[f*.62,70,-125]],1.3,{n:6})),path([[42,22,-80],[52,14,-100],[40,40,-123],[32,68,-124]],1.4,{n:6}),path([[-34,18,-64],[-44,12,-90],[-36,50,-122],[-28,68,-124]],1.4,{n:6})),'black']],at);
}
