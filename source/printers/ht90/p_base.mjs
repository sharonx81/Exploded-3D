import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,sph,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { pcb,pcbScrews,cable,psu,fan,slots } from '../../engine/std.mjs';
import { inst,mir,bx } from '../../shared/xl/util.mjs';
import { PI,H0,FLOOR,onWall,RT } from './g.mjs';
asm('base','אלקטרוניקה בבסיס');
const y0=H0+2.5;
ctx({asm:'base',step:3,src:['review','shop']});
P('tray','מגש אלקטרוניקה','Electronics tray',{d:[0,0,0],k:0,basis:'est'},[[box(-158,186,y0+.05,y0+1.5,-124,96).intersect(cyl('y',0,0,236,0,40,64)).subtract(U(...[-60,20,100].flatMap(x=>[-1,1].map(s=>cyl('y',x,s<0?-104:80,4,0,40,14))))),'zinc']]);
S('tray-screw','בורג מגש','Tray screw','M4*8',[[-140,-90],[-140,70],[172,-96],[172,70],[24,-116],[24,90]].map(([x,z])=>[[x,y0+1.5,z],[0,1,0]]),{parent:'tray',head:'pan',basis:'est',specBasis:'est'});
psu('psu48','ספק כוח 48V','48 V power supply',{d:[-.5,1,0],k:10,basis:'est',src:['blog']},T(-102,y0+1.6,-14),{w:98,d:196,h:42});
psu('psu24','ספק כוח 24V','24 V power supply',{d:[0,1,.7],k:10,basis:'est'},mat(T(0,y0+.1,150),RY(PI/2)),{w:78,d:150,h:36});
// main board (Duet 6HC size) with the shield on top, Raspberry Pi
const dh=[[-65.8,-62.8],[65.8,-62.8],[-65.8,62.8],[65.8,62.8]], DM=T(36,y0+9,-38);
P('duet','לוח ראשי Duet','Duet main board',{d:[.3,1,0],k:14,basis:'doc'},pcb(140,134,{r:4,holes:dh,conns:[...[0,1,2,3,4,5].map(i=>[-50+i*20,-55,15,9,9]),...[0,1,2,3,4].map(i=>[-55,-30+i*15,9,11,8])],blacks:[[58,-28,10,30,12],[58,14,12,16,13],[40,58,16,12,13]],chips:[...[0,1,2,3,4,5].map(i=>[-50+i*20,-34,9,9,1.2]),[6,6,20,20,1.6],[-20,14,9,12],[30,20,10,10]],caps:[[-28,-18,5,12],[0,-18,5,12],[28,-18,5,12]],fill:44}),[DM]);
P('duet-spacer','מרווח ללוח הראשי','Main board standoff',{d:[0,1,0],k:8,parent:'duet',basis:'est'},[[tube('y',0,0,3.2,1.6,y0+1.55,y0+8.95,8),'alu']],dh.map(([x,z])=>T(36+x,0,-38+z)));
P('shield','לוח הרחבה של TriLAB','TriLAB shield board',{d:[.3,1,0],k:20,basis:'doc'},pcb(118,72,{m:'pcb',r:3,holes:[[-54,-31],[54,-31],[-54,31],[54,31]],conns:[...[0,1,2,3,4].map(i=>[-40+i*18,28,13,7,7])],blacks:[[-44,-20,14,10,10],[-20,-26,16,8,9]],chips:[[4,-6,14,14],[30,-8,8,10]],tall:[[40,-24,14,12,12]],fill:22,seed:91}),[mat(DM,T(4,26,22))]);
P('shield-post','עמוד ללוח ההרחבה','Shield standoff',{d:[0,1,0],k:17,parent:'shield',basis:'est'},[[cyl('y',0,0,2.8,1.7,25.9,6),'gold']],[[-54,-31],[54,-31],[-54,31],[54,31]].map(([x,z])=>mat(DM,T(4+x,0,22+z))));
pcbScrews('shield-screw','בורג לוח ההרחבה','Shield screw','M3*6',{parent:'shield',basis:'est',specBasis:'est'},mat(DM,T(4,26,22)),[[-54,-31],[54,-31],[-54,31],[54,31]]);
pcbScrews('duet-screw','בורג לוח ראשי','Main board screw','M3*12',{parent:'duet',basis:'est',specBasis:'est'},DM,dh);
const PM=mat(T(150,y0+9,64),RY(PI/2)), ph=[[-39,-24.5],[19,-24.5],[-39,24.5],[19,24.5]];
P('pi','מחשב Raspberry Pi 4','Raspberry Pi 4',{d:[.6,1,.2],k:14,basis:'doc'},pcb(85,56,{m:'green',r:3,holes:ph,blacks:[[-10,-24.5,51,5,8.4]],chips:[[-13,-4,15,15,2.4],[4,-3,15,10,1.2],[21,4,9,9,1]],tall:[[35,-18,17,15,16],[35,0,17,13,15],[34,18,20,16,13.4],[-32,24,9,7,3.2],[-17,25,7,7,3],[-4,25,7,7,3]],fill:14,seed:33}),[PM]);
P('pi-post','מרווח ל-Raspberry Pi','Pi standoff',{d:[0,1,0],k:10,parent:'pi',basis:'est'},[[cyl('y',0,0,2.6,-7.4,-.05,6),'gold']],ph.map(([x,z])=>mat(PM,T(x,0,z))));
pcbScrews('pi-screw','בורג Raspberry Pi','Pi screw','M2.5*6',{parent:'pi',basis:'est',specBasis:'est'},PM,ph);
P('ssr','ממסר מוצק','Solid state relay',{d:[.7,1,0],k:14,basis:'est'},[[rbox(-22,22,4,24,-29,29,2,.6).subtract(U(...mir(s=>bx(-14,14,16,25,s*20,s*29.5)))),'label'],[box(-22,22,0,3.95,-28,28),'alu'],[U(...mir(s=>U(...[-8,8].map(x=>cyl('y',x,s*24.5,3.6,15,19,12))))),'zinc']],[T(132,y0+1.6,-78),T(132,y0+1.6,-15)]);
S('ssr-screw','בורג ממסר','Relay screw','M4*20',[-76,-10].flatMap(z=>[-26.6,26.6].map(d=>[[176,y0+5.55,z+d*0+ (d>0?0:0)],[0,1,0]])).slice(0,0).concat([-78,-15].map(z=>[[132,y0+25.6,z],[0,1,0]])),{parent:'ssr',basis:'est',specBasis:'est',head:'pan'});
P('terminal','מהדקי רשת','Mains terminal block',{d:[0,1,-.5],k:14,basis:'est'},[[rbox(-34,34,0,24,-9,9,1.5,.4).subtract(U(...[...Array(7)].map((_,i)=>U(cyl('y',-27+i*9,0,2.6,12,30,12),box(-30.5+i*9,-23.5+i*9,5,14,-10,-4))))),'cream'],[U(...[...Array(7)].map((_,i)=>cyl('y',-27+i*9,0,2.4,9,20,12))),'zinc']],[T(104,y0+.05,-150)]);
P('loadcell-board','לוח חיישני העומס','Load cell amplifier board',{d:[-.4,1,.4],k:14,basis:'est'},pcb(46,30,{conns:[[-14,-9,9,6,7],[0,-9,9,6,7],[14,-9,9,6,7]],chips:[[0,5,8,8]],holes:[[-19,11],[19,11]],fill:8,seed:12}),[T(-60,y0+6,116)]);
pcbScrews('loadcell-board-screw','בורג לוח חיישני העומס','Load cell board screw','M3*10',{parent:'loadcell-board',basis:'est',specBasis:'est'},T(-60,y0+6,116),[[-19,11],[19,11]]);
// cooling fans behind the two lower grilles, with dust mesh
ctx({asm:'base',step:4,src:['vents','review']});
for(const [s,n,h] of [[1,'r','ימין'],[-1,'l','שמאל']]){ const M=mat(onWall(s*112,57,203),RX(PI/2),RY(PI));
  fan('bay-fan-'+n,'מאוורר תא האלקטרוניקה, '+h,'Electronics fan '+n,{d:[s*.93,.0,-.37],k:16,basis:s>0?'doc':'est'},M,{size:80,th:20,blades:9,spec:'M4*25'});
  P('fan-mesh-'+n,'רשת מסנן אבק, '+h,'Dust filter mesh '+n,{d:[s*.93,0,-.37],k:24,parent:'bay-fan-'+n,basis:'doc'},[[ext('z',rect(-41,41,-41,41,4).subtract(rect(-37,37,-37,37,3)),0,3),'black'],[ext('z',rect(-37,37,-37,37,3),1,1.6).subtract(ext('z',CrossSection.union([...Array(10)].map((_,i)=>rect(-36,36,-35.2+i*7.2,-29.8+i*7.2))),0,3)),'mesh']],[onWall(s*112,57,224)]); }
// wiring
ctx({asm:'base',step:8,src:['review']});
P('wire-mains','חוטי רשת','Mains wires',{d:[.2,1,-.4],k:30,basis:'est'},[cable([[128,40,-180],[118,46,-168],[104,40,-160]],2,'umber',8),cable([[122,40,-184],[112,50,-172],[95,40,-160]],2,'blue',8),cable([[134,40,-176],[126,46,-166],[113,40,-160]],2,'green',8)]);
P('wire-power','חוטי מתח ישר','DC power wires',{d:[-.2,1,.4],k:30,basis:'est'},[cable([[-92,34,88],[-80,62,100],[-44,74,60],[-26,62,10],[-22,40,-2]],1.8,'red',8),cable([[-100,34,88],[-86,66,104],[-48,79,62],[-30,66,8],[-27,40,-14]],1.8,'black',8)]);
P('wire-heaters','חוטי גופי החימום','Heater wires',{d:[.6,1,-.2],k:32,basis:'est'},[cable([[140,40,-52],[150,58,-44],[160,76,-30]],1.8,'red',8),cable([[124,40,-52],[112,70,-60],[80,86,-80],[40,86,-108]],1.8,'red',8)]);
P('wire-loom','צמת כבלים למגדל','Tower wiring loom',{d:[0,1,-.6],k:34,basis:'est'},[[path3([[-14,44,-98],[-30,58,-130],[-52,70,-176],[-58,96,-214]],4),'braid']]);
function path3(p,r){ return cable(p,r,'braid',10)[0]; }
