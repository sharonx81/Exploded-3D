import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,tube,U,H,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S as S0,ctx } from '../../engine/reg.mjs';
import { motor,leadScrew,pcb,slots,loc } from '../../engine/std.mjs';
import { ext3030,nuts,rodAt,AX_Z,sg } from '../../shared/i3.mjs';
import { PI,y,CX,CZ,ZEX,ZL,ZR,EXR } from './dims.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), B='pblack';
const X=(xs)=>CX+xs, Z=(ys)=>CZ-ys, bs=(L)=>cs(L.map(([a,b])=>[X(a),Z(b)])); // plan coordinates of the Z-bottom drawing
const bx=(a0,a1,b0,b1,h0,h1)=>box(X(a0),X(a1),y(h0),y(h1),Z(b1),Z(b0)), bc=(a,b,r,h0,h1,n=24)=>cyl('y',X(a),Z(b),r,y(h0),y(h1),n);
ctx({asm:'col',step:3,src:['kit','git'],basis:'doc'});
// ---- bottom plate, extrusion, rods, top
const plate=bs([[ZEX-CX+15,-15],[ZEX-CX+15,15],[-57,15],[-60,12],[-60,-12],[-57,-15]]);
P('z-plate','לוחית אלומיניום תחתונה','Z plate bottom, 5 mm',{d:[0,-1,0],k:6,geo:'doc'},[[ext('y',plate,y(35.02),y(39.98)).subtract(U(cyl('y',ZL,CZ,5.02,0,999,28),cyl('y',ZR,CZ,5.02,0,999,28),cyl('y',CX,CZ,5,0,999,28),stad?ext('y',CrossSection.hull([circ(ZEX,CZ-9,4,20),circ(ZEX,CZ-20,4,20)]),0,999):[],cyl('y',ZEX+11.6,CZ+11.6,2.55,0,999,14),cyl('y',ZEX-11.6,CZ-11.6,2.55,0,999,14),cyl('y',EXR,CZ,1.6,0,999,12),cyl('y',CX-31,CZ+11,1.6,0,999,12),cyl('y',CX+24,CZ+11,1.6,0,999,12),cyl('y',CX,CZ-10,1.6,0,999,12))),'blackox']]);
P('ext-z','פרופיל אנכי 30x30, 289 מ"מ','3030 Z extrusion, 289 mm',{d:[1,0,0],k:3,geo:'doc',spec:'289 mm'},[[ext3030(289),'blackox']],[mat(T(ZEX,y(40),CZ),RX(-PI/2))]);
S('z-plate-screw','בורג פרופיל ללוחית','Extrusion to plate screw','M5*20',[[11.6,11.6],[-11.6,-11.6]].map(([a,b])=>[[ZEX+a,y(35),CZ+b],[0,-1,0]]),{parent:'z-plate',head:'pan'});
rodAt('z-rod','מוט ציר Z','Z smooth rod, 10 x 341 mm',5,341,{d:[0,0,1],k:8,spec:'10x341 mm',geo:'doc'},[T(ZL,y(5+170.5),CZ),T(ZR,y(5+170.5),CZ)]);
const top=cs([[410.6,186],[413,191.6],[418.3,193.7],[425,189],[459,189],[469,199.1],[479,199.1],[489,189],[500,189],[503.9,185],[503.9,163],[500,159],[489,159],[479,149.1],[469,149.1],[469,154],[421,154],[415,160],[415,178],[411.5,181]].map(([a,b])=>[CX-(a-473.9),CZ+(b-174.1)]));
P('z-top','תושבת עליונה','Z-top',{d:[0,1,0],k:10,geo:'doc'},[[ext('y',top,y(329),y(346)).subtract(U(cyl('y',ZL,CZ,5.03,y(330.5),999,28),cyl('y',ZR,CZ,5.03,y(330.5),999,28),cyl('y',ZL,CZ,4.98,0,999,28),cyl('y',ZR,CZ,4.98,0,999,28),cyl('y',CX,CZ,6.6,0,999,28),cyl('y',CX,CZ,12,y(337),999,36),ext('y',CrossSection.hull([circ(ZEX,CZ-9,4,20),circ(ZEX,CZ-24,4,20)]),0,999),...[[11.6,11.6],[-11.6,-11.6]].map(([a,b])=>U(cyl('y',ZEX+a,CZ+b,2.65,0,999,14),cyl('y',ZEX+a,CZ+b,5,y(341.5),999,24))),...sg.map(s=>U(cyl('y',CX,CZ+s*21.92,1.65,0,999,12),cyl('y',CX,CZ+s*21.92,3.3,0,y(339),18))))),B]]);
S('z-top-screw','בורג תושבת עליונה','Z-top screw','M5*16',[[11.6,11.6],[-11.6,-11.6]].map(([a,b])=>[[ZEX+a,y(341.5),CZ+b],[0,1,0]]),{parent:'z-top',head:'pan'});
nuts('z-top-nut','M3nS','תושבת עליונה','Z-top',[[[CX-11.5,y(334),CZ+9.8],[0,0,1]],[[CX+11.5,y(334),CZ+9.8],[0,0,1]]],{parent:'z-top',d:[0,0,1],k:11});
motor('z-motor','מנוע ציר Z','Z axis motor',{d:[0,1,0],k:20},mat(T(CX,y(346.05),CZ),RY(PI/4),RX(PI)),{len:40,shaft:8});
P('lead-screw','בורג הנעה טרפזי Tr8','Tr8 lead screw of the Z motor',{d:[0,0,1],k:9,parent:'z-motor-front'},[[leadScrew(4,y(21.4),y(337.9),{p:2,e0:2,e1:4,re:3.2}),'steel']],[T(CX,0,CZ)]);
S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*12',sg.map(s=>[[CX,y(339),CZ+s*21.92],[0,-1,0]]),{parent:'z-top'});
P('z-groove-cover','כיסוי תעלת הכבלים','Plastic cable groove cover',{d:[0,0,-1],k:12,basis:'doc'},[[U(box(ZEX-4.6,ZEX+4.6,y(66),y(328.6),CZ-16.2,CZ-15.05),box(ZEX-3.9,ZEX-2.9,y(66),y(328.6),CZ-15.1,CZ-13.2),box(ZEX+2.9,ZEX+3.9,y(66),y(328.6),CZ-15.1,CZ-13.2)),'black']]);
P('warning-label','מדבקת אזהרה','Warning label',{d:[1,0,0],k:5,basis:'photo'},[[ext('x',rect(CZ-11,CZ+11,y(250),y(312),1),ZEX+15.02,ZEX+15.2),'yellow'],[U(...[0,1,2].map(i=>ext('x',cs([[CZ-8,y(256+i*19)],[CZ+3,y(256+i*19)],[CZ-2.5,y(265+i*19)]]),ZEX+15.21,ZEX+15.3))),'black']]);
// ---- electronics box: its front block carries the rods and the plate
ctx({asm:'elec',step:4,src:['kit','git'],basis:'doc'});
const outer=bs([[-36,-15],[29,-15],[44.2,0],[44.2,135],[-30,135],[-34,131],[-34,94],[-36,94]]);
const shell=U(ext('y',outer,0+y(0),y(35)),ext('y',bs([[-36,16.5],[44.2,16.5],[44.2,135],[-30,135],[-34,131],[-34,94],[-36,94]]),y(34.9),y(42)),
  H(bx(-36,-16,-15.5,-14,3,35),bx(-36,-19,-22,-21,10,34),bx(-36,-24,-28.8,-28,16,28)), H(bx(43,44.3,2,40,22,42),bx(43,49.8,8,27,27,42)));
const vents=ext('y',CrossSection.union([...Array(11)].flatMap((_,i)=>[-16,16].map(u=>CrossSection.hull([circ(X(u),Z(33+i*8.6),2,10),circ(X(u+16),Z(33+i*8.6+13>128?128:33+i*8.6+13),2,10)])))),y(-1),y(3));
const hol=U(vents,bx(-33.6,42,19,132.6,2.2,50),bx(43,47.8,12,26,29,50),
  cyl('y',ZL,CZ,5.03,y(5),999,28),cyl('y',ZR,CZ,5.03,y(5),999,28),bc(0,0,5,20,99,28),bc(32.4,11.6,5.2,-1,99,24),bc(ZEX-CX+11.6,-11.6,5.2,-1,99,24),
  ext('y',CrossSection.hull([circ(CX,CZ-3.6,10,28),circ(CX,CZ+3.6,10,28)]),0,y(5)),
  cyl('x',y(20),Z(19),1.7,0,X(-1),12),cyl('x',y(20),Z(19),3.3,X(-1),X(60),18),cyl('x',y(20),Z(-17),1.7,0,X(0),12),cyl('x',y(20),Z(-17),3.3,X(-20),X(0),18),
  bc(-31,-11,1.7,10,99,12),bc(24,-11,1.7,10,99,12),bc(0,10,1.7,20,99,12),
  bx(-40,-33,55,79,2.2,28),bx(-37,-28,57,78,-1,3), bx(41,46,51.2,69.6,24.2,37.2), cyl('x',y(11.4),Z(53),3.2,X(40),X(50),18), bx(41,46,60.4,69.4,8.2,12.6), bx(41,46,75.2,83.6,7.8,23.4), bx(7.4,21.4,130,140,8,23), cyl('z',X(32),y(14),6.2,Z(140),Z(130),20));
P('z-bottom','קופסת הלוח, בסיס העמוד','MINI-Z-bottom, electronics box',{d:[0,0,0],k:0,geo:'doc'},[[shell.subtract(hol).add(U([[-6,110.9],[36.9,43.9],[36.9,127],[-16.1,31.9]].map(([a,b])=>tube('y',X(a),Z(b),4.4,1.6,y(2.1),y(8),18)))),B]]);
S('z-rod-screw','בורג תפיסת מוט Z','Z rod clamping screw','M3*20',[-20,20].flatMap(a=>sg.map(s=>[[X(a+s*8.6),y(20+s*7),CZ+15],[0,0,1]])),{parent:'z-bottom'});
nuts('z-bottom-nut','M3nS','תפיסת מוטות Z','Z rod clamp',[-20,20].flatMap(a=>sg.map(s=>[[X(a+s*8.6),y(20+s*7),CZ],[0,0,1]])),{parent:'z-bottom',d:[0,0,1],k:2});
nuts('board-nut','M3n','לוח הבקרה','Buddy board',[[-6,110.9],[36.9,43.9],[36.9,127],[-16.1,31.9]].map(([a,b])=>[[X(a),y(3.4),Z(b)],[0,1,0]]),{parent:'z-bottom',d:[0,-1,0],k:2});
S('plate-box-screw','בורג לוחית לקופסה','Plate to box screw','M3*20',[[-31,-11],[24,-11]].map(([a,b])=>[[X(a),y(40),Z(b)],[0,1,0]]),{parent:'z-plate',asm:'col',step:3});
S('plate-box-screw2','בורג לוחית לקופסה, אחורי','Plate to box screw, rear','M3*12',[[[CX,y(40),CZ-10],[0,1,0]]],{parent:'z-plate',asm:'col',step:3});
S('plate-base-screw','בורג לוחית לבסיס','Plate to Y extrusion screw','M3*12',[[[EXR,y(40),CZ],[0,1,0]]],{parent:'z-plate',asm:'col',step:3});
S('box-base-screw','בורג קופסה לבסיס','Box to Y extrusion screw','M3*40',[[[X(-1),y(20),Z(19)],[1,0,0]]],{parent:'z-bottom'});
S('box-base-screw2','בורג קופסה לבסיס, קדמי','Box to Y extrusion screw, front','M3*20',[[[X(-20),y(20),Z(-17)],[1,0,0]]],{parent:'z-bottom'});
P('box-foot','רגלית ספוג לעמוד','Anti-slip foam pad under the column',{d:[0,-1,0],k:4,spec:'19x25x8 mm',geo:'doc'},[[cham('y',stad([0,-3],[0,3],9.5,28),0,8.4,1.2,0),'foam']],[T(CX,y(-3.5),CZ)]);
// Buddy board
const bw=74,bd=104,bM=T(X(4.6),y(8.02),Z(79.5)), bh=[[-6,110.9],[36.9,43.9],[36.9,127],[-16.1,31.9]].map(([a,b])=>[a-4.6,79.5-b]);
P('buddy','לוח בקרה Buddy','Buddy control board',{d:[0,1,0],k:10,basis:'photo',src:['kit']},[...pcb(bw,bd,{holes:bh,chips:[[4,4,14,14,1.6],[-22,-20,7,7,1.2],[-22,-6,7,7,1.2],[-22,8,7,7,1.2],[-22,22,7,7,1.2],[18,16,6,5,1.4]],conns:[[-33,-30,5,11,7],[-33,-16,5,11,7],[-33,-2,5,11,7],[-33,12,5,11,7],[-10,40,11,5,7],[4,40,11,5,7],[18,40,8,5,7]],blacks:[[-22,-44,12,10,10],[-6,-44,12,10,10],[26,-45.5,12,10,12]],caps:[[-6,-28,4,9],[4,-28,4,9]],tall:[[30.8,0,13,8,14.6],[32,14.8,9,8,3.4],[9.8,-45,14,14,13.4]],fill:46,m:'pcb'})],[bM]);
S('buddy-screw','בורג לוח הבקרה','Buddy board screw','M3*8',loc(bM,bh.map(([a,b])=>[[a,1.6,b],[0,1,0]])),{parent:'buddy'});
P('power-switch','מפסק הפעלה','Power switch',{d:[1,0,0],k:12,basis:'doc'},[[U(box(X(30),X(44.2),y(24.4),y(37),Z(69.4),Z(51.4)),box(X(44.21),X(46),y(23),y(38.4),Z(70.8),Z(50))),'black'],[box(X(46),X(48),y(25.4),y(36),Z(66),Z(54.8)).rotate([0,0,0]),'dark'],[U(box(X(24),X(30),y(27),y(28),Z(64),Z(60)),box(X(24),X(30),y(33),y(34),Z(64),Z(60))),'copper']]);
const z93=(b)=>Z(b-93+17.6); // plan of the cover
const cov=cs([[-33.5,93],[8.6,93],[20,111.6],[26,114],[42,115],[42,208.5],[-31,208.5],[-33.5,205]].map(([a,b])=>[X(a),z93(b)]));
const hump=(a0,a1)=>U([[a0,a1]].map(([p,q])=>ext('x',cs([[139,42],[160,51],[172,57],[185,58.6],[200,56],[205,52],[205,42]].map(([b,h])=>[z93(b),y(h)])),X(p),X(q)).subtract(ext('x',cs([[142,42],[160,49],[172,55],[185,56.6],[199,54],[203,51],[203,42]].map(([b,h])=>[z93(b),y(h-.02)])),X(p+2),X(q-2))).subtract(U([0,1,2,3,4].map(i=>H(cyl('x',y(48),z93(168+i*8),1.6,X(p-1),X(q+1),10),cyl('x',y(51+Math.min(i,2)),z93(171+i*8),1.6,X(p-1),X(q+1),10)))))));
P('z-bottom-cover','כיסוי הקופסה','Z-bottom-cover',{d:[0,1,0],k:30,geo:'doc'},[[U(ext('y',cov,y(42.05),y(45)).subtract(U(bx(-20,0,139+93-93-75+0,130,0,99).intersect(box(0,.1,0,.1,0,.1)),box(X(-18.5),X(-2.5),0,999,z93(203),z93(144)),box(X(13.5),X(29.5),0,999,z93(203),z93(144)))),hump(-20.5,-.5),hump(11.5,31.5)),B]]);
const ccB=(a0,a1,b0,b1,h0,h1)=>bx(a0,a1,b0,b1,h0,h1);
P('z-cable-cover','כיסוי כבלים','Z-bottom-cable-cover',{d:[0,1,0],k:36,geo:'doc'},[[ext('z',cs([[10,42.1],[56,42.1],[56,46],[50,57],[42,64],[24,64],[21,60],[17,60],[10,48]].map(([a,h])=>[X(a),y(h+3)])),Z(31),Z(18.4)).subtract(U(cyl('y',ZEX+1,Z(24.4),5.2,0,999,24),cyl('y',X(24),Z(24.4),5.1,0,999,24),cyl('y',X(33.6),Z(24.4),2.9,0,999,20),cyl('y',X(15.4),Z(29.6),3.1,0,999,20),cyl('z',X(14.6),y(48.6),1.7,-999,999,12))),B]]);
S('cover-screw','בורג כיסוי הקופסה','Box cover screw','M3*12',[[[X(14.6),y(48.6),Z(18.4)],[0,0,1]],[[X(8.4),y(45),z93(97)],[0,1,0]]],{parent:'z-bottom-cover'});
// power lead of the external brick
P('power-plug','תקע ספק הכוח','Plug of the external power supply',{d:[0,0,-1],k:14,basis:'photo',src:['semi'],note:'ספק הכוח עצמו הוא לבנה חיצונית ואינו חלק מהדגם'},[[U(cyl('z',X(32),y(14),5.6,Z(150),Z(130.6),20),cyl('z',X(32),y(14),7,Z(166),Z(136),20),cyl('z',X(32),y(14),4,Z(178),Z(166),16)),'black']]);
// ================= display
ctx({asm:'lcd',step:9,src:['kit','git'],basis:'doc'});
const th=.44, LM=mat(T(105.35+34.9,y(20),121),RX(-th)); // local x right, y up the box, z out of the face
const ly=(b)=>50-b, f0=15, d=[0,.4,.9];
const face=cs([[-24,-47.8],[24,-47.8],[29.7,-42],[29.7,59],[24,65],[-25,65],[-30,59],[-30,-42]].map(([a,b])=>[a,ly(b)])), inn=rect(-25.6,26,ly(60),ly(-43.6),2);
P('lcd-box','בית המסך','Display-box',{d,k:10,geo:'doc'},[[U(cham('z',face,f0-16,f0,0,1.4),H(box(-34.85,-30,ly(58),ly(41),f0-14,f0-3),box(-33,-24.5,ly(62),ly(38),f0-29,f0-28)),H(box(-30,-26,ly(60),ly(38),f0-16,f0-15),box(-30,-26,ly(20),ly(19),f0-16,f0-15),box(-30,-26,ly(60),ly(44),f0-29,f0-28))).subtract(U(ext('z',inn,f0-60,f0-2),box(-22.3,22.3,ly(29.2),ly(-29.6),0,99),cyl('z',0,ly(50.5),6,0,99,24),cyl('x',0,0,1.7,-60,-20,12),cyl('x',0,0,3.4,-28,-20,16))),'porange']],[LM]);
P('lcd-panel','תצוגה צבעונית 2.4 אינץ\'','2.4 in colour display',{d,k:7,basis:'doc'},[[box(-21.6,21.6,ly(29),ly(-29),f0-4.4,f0-2.1),'glass'],[U(box(-18,2,ly(-20),ly(-23),f0-2.09,f0-2),box(-18,16,ly(-8),ly(-9),f0-2.09,f0-2),box(-18,16,ly(-2),ly(-3),f0-2.09,f0-2),box(-18,10,ly(4),ly(3),f0-2.09,f0-2)),'white'],[box(-18,18,ly(18),ly(14),f0-2.09,f0-2),'orange']],[LM]);
P('lcd-board','לוח המסך','Display board',{d:[0,-.4,-.9],k:4,basis:'photo'},pcb(50,102,{chips:[[-8,-20,8,8,1.2],[8,0,6,6,1.2]],conns:[[8,-34,14,6,6]],fill:18}),[mat(LM,T(0,ly(8),f0-6.6),RX(-PI/2))]);
P('lcd-encoder','מקודד סיבובי','Rotary encoder',{d,k:6,basis:'photo'},[[U(box(-6,6,ly(56.5),ly(44.5),f0-6.5,f0-1),cyl('z',0,ly(50.5),3,f0-1.1,f0+9,14)),'zinc']],[LM]);
P('lcd-knob','כפתור מסתובב','Knob',{d,k:16,geo:'doc'},[[U(cham('z',circ(0,ly(50.5),10.2,30),f0+1,f0+11.4,2,1),...[0,1,2].map(i=>H(box(8,14,-1.6,1.6,f0+1.2,f0+2),box(8,19,-1.6,1.6,f0+8,f0+9)).rotate([0,0,90+i*120]).translate([0,ly(50.5),0]))).subtract(cyl('z',0,ly(50.5),3.05,f0,f0+9.2,14)),'black']],[LM]);
S('lcd-screw','בורג בית המסך','Display box screw','M3*20',loc(LM,[[[-28,0,0],[1,0,0]]]),{parent:'lcd-box'});
nuts('lcd-nut','M3nS','בית המסך','Display box',[[[101.6,y(20),121],[1,0,0]]],{parent:null,asm:'lcd',d:[-1,0,0],k:2});
export const LCDC=[102,y(26),108], BUDDY={x:X(-33),y:y(12),z:Z(66)}, GROOVE=[ZEX,CZ-20], COVTOP=[X(24),y(66),Z(24.4)];
