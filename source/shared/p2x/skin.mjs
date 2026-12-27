// Outer panels, lid, front with screen and door, rear panel with buffer, small electronics on the frame.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx } from '../../engine/reg.mjs';
import { asm } from '../../engine/reg.mjs';
import { pcb,slots,loc,fan } from '../../engine/std.mjs';
import { word } from '../letters.mjs';
import { box,rbox,PI,W,D,mx,I } from './c.mjs';
export const skin=(o)=>{ const X=o.id==='x2d', C=o.body, TOP=470;
ctx({asm:'frame',step:12,src:['left','right']});
const O=(i)=>rect(-W+i,W-i,-D+i,D-i,22-i,40);
const panel=(s)=>{ const reg=(d)=>U(box(s>0?168:-W-1,s>0?W+1:-168,0,500,0,D+1),box(s>0?157.4:-W-1,s>0?W+1:-157.4,0,500,-D-1,0.01));
  let g=ext('y',O(0).subtract(O(2.2)),10,TOP).add(ext('y',O(0).subtract(O(16)),TOP-2.2,TOP)).intersect(reg());
  const boss=(y,z,x=189.1)=>cyl('x',y,z,3.6,s>0?x:-194,s>0?194:-x,14);
  g=U(g,...B1.map(([y,z])=>boss(y,z)),...B2.map(([y,z])=>boss(y,z,191.5)),...[-150,-80,130].map(z=>rbox(s>0?181:-194.5,s>0?194.5:-181,36.1,38.2,z-6,z+6,1,.1)),...[-120,-60,0,60,120].map(z=>box(s>0?191.8:-193.9,s>0?193.9:-191.8,40,TOP-3,z-.8,z+.8)),
    ...[462,315,177,42].map(y=>cyl('z',s*163,y,3.6,-201,-197.5,14)));
  g=g.subtract(ext('x',cs([[-54,0],[54,0],[43,27],[-43,27]]),s>0?150:-200,s>0?200:-150));
  if(X) g=g.subtract(rbox(s>0?190:-200,s>0?200:-190,352,440,-120,110,8,0,'x'));
  return g; };
const B1=[[452,-60],[452,60],[307,0]], B2=[[120,180],[260,180],[400,180],[60,-172]];
const face=(s)=>[...B1.map(([y,z],i)=>[[s*187,y,z],[-s,0,0]]),...B2.map(([y,z])=>[[s*189.2,y,z],[-s,0,0]])];
for(const [s,k,h] of [[-1,'left','שמאלי'],[1,'right','ימני']]){
  P('panel-'+k,'פאנל צד '+h,`Side panel (${k})`,{d:[s,0,0],k:60,src:[k]},[panel(s),C]);
  S('panel-in-'+k,'בורג פנימי של פאנל '+h,`Side panel inner screw (${k})`,'BT3*6',face(s),{parent:'pillar-f'+k[0],basis:'doc',src:[k]});
  S('panel-top-'+k,'בורג עליון של פאנל '+h,`Side panel top screw (${k})`,'ST2*3.5',[-120,0,120].map(z=>[[s*186,TOP,z],[0,1,0]]),{parent:'panel-'+k,basis:'doc',src:[k],m:'zinc'});
  S('panel-low-'+k,'בורג תחתון של פאנל '+h,`Side panel bottom screw (${k})`,'BT3*8',[-150,-80,130].map(z=>[[s*186,38.2,z],[0,1,0]]),{parent:'panel-'+k,basis:'doc',src:[k]});
  S('panel-rear-m-'+k,'בורג אחורי עליון של פאנל '+h,`Side panel upper rear screw (${k})`,'M3*4.5',[[[s*163,462,-D],[0,0,-1]]],{parent:'panel-'+k,basis:'doc',src:[k]});
  S('panel-rear-'+k,'בורג אחורי של פאנל '+h,`Side panel rear screw (${k})`,'ST3*4.5',[315,177,42].map(y=>[[s*163,y,-D],[0,0,-1]]),{parent:'panel-'+k,basis:'doc',src:[k]});
  if(X) P('side-window-'+k,'חלון כהה בפאנל '+h,`Tinted side window (${k})`,{d:[s,0,0],k:62,src:['xintro'],basis:'photo'},[rbox(s>0?192.4:-195.6,s>0?195.6:-192.4,350,442,-122,112,8,.3,'x').subtract(box(-300,300,0,1,0,1)),'smoke']);
}
// top
P('top-rim','מסגרת עליונה עם פס ספוג','Top frame with foam strip',{d:[0,1,0],k:62,basis:'photo'},[[ext('y',O(3).subtract(rect(-168,168,-176,184,10,20)),TOP+.02,TOP+1.6),'black'],[ext('y',O(5).subtract(rect(-172,172,-180,187,9,20)),TOP+1.62,TOP+3),'foam']]);
P('top-glass','מכסה זכוכית עליון','Top glass cover',{d:[0,1,0],k:70,src:['intro']},[rbox(-184,184,TOP+3.7,TOP+7.8,-191,193,16,.6),'smoke']);
P('top-glass-seal','מסגרת איטום למכסה','Lid seal frame',{d:[0,1,0],k:68,basis:'photo'},[ext('y',rect(-183,183,-190,192,15,24).subtract(rect(-170,170,-178,180,10,24)),TOP+3.02,TOP+3.68),'rubber']);
P('top-handle','מגרעת אחיזה במכסה','Lid grip',{d:[0,1,0],k:72,basis:'photo'},[rbox(-30,30,TOP+7.82,TOP+8.6,172,184,3,.2),'dark']);
// ===== rear panel =====
ctx({asm:'frame',step:12,src:['rear']});
const yw=[[135,407-19+0],[-139,363]], holes=[];
const RS=[[151,462],[-2,445],[-156,464],[150,315],[-49,315],[147,177],[-153,178],[144,42],[-150,44]].map(([x,y])=>[Math.max(-153,Math.min(153,x)),y]);
let rp=rbox(-157.2,157.2,12,TOP,-D,-D+2,3,.2,'z').subtract(U(rbox(-95,-42,153,254,-210,-190,7,0,'z'),grid('z',-146,-109,8,156,251,17,2,-210,-190),rbox(107,139,36,86,-210,-190,2,0,'z'),...[[163,388],[-163,363]].map(([x,y])=>rbox(Math.sign(x)*146-10,Math.sign(x)*146+10,y-16,y+16,-210,-190,2,0,'z')),rbox(-20,20,282,298,-210,-190,2,0,'z'),...(X?[grid('z',-12,94,12,158,246,10,2.7,-210,-190),grid('z',-145,-110,7,66,138,12,2.1,-210,-190),rbox(-30,-14,136,144,-210,-190,2,0,'z')]:[]),rbox(-146,-122,446,457,-210,-190,5,0,'z')));
rp=U(rp,...RS.map(([x,y])=>tube('z',x,y,4,1.6,-201,-197.5,14)),...[[-157.2,-152],[152,157.2]].flatMap(([a,b])=>[box(a<0?a+2:a,a<0?b:b-2,60,440,-201,-198)]));
P('panel-rear','פאנל אחורי','Rear panel',{d:[0,0,-1],k:60},[rp,C]);
S('panel-back-st','בורג פאנל אחורי','Rear panel screw','ST3*4.5',RS.map(([x,y])=>[[x,y,-D],[0,0,-1]]),{parent:'panel-rear',basis:'doc'});
S('panel-back-m','בורג הארקה של הפאנל האחורי','Rear panel screw, green mark','M3*4.5',[[[-152,325,-D],[0,0,-1]]],{parent:'panel-rear',basis:'doc',m:'zinc'});
S('panel-back-bt','בורג פלסטיק של הפאנל האחורי','Rear panel plastic screw','BT3*6',[[-69,262],[-69,143],[124,94],[-3,30]].map(([x,y])=>[[x,y,-D],[0,0,-1]]),{parent:'panel-rear',basis:'doc'});
for(const [s,y,k] of [[1,388,'right'],[-1,363,'left']]) P('tension-window-'+k,'מכסה חלון מותחן הרצועה','Belt tensioner window',{d:[0,0,-1],k:64,basis:'photo'},[[rbox(s*146-13,s*146+13,y-18,y+18,-D-2,-D-.02,2.4,.4,'z').subtract(U(rbox(s*146-5,s*146+5,y-13,y-4,-210,-190,1,0,'z'),rbox(s*146-5,s*146+5,y+4,y+13,-210,-190,1,0,'z'))),C]]);
// filament buffer
{ const n=X?2:1, bx=X?25:22, by=X?297:290, w=104, h=X?66:70, z1=-D-.02, z0=X?-226:-227; ctx({asm:'frame',step:12,src:X?['xintro','xscrews']:['intro','screws']});
  const ch=X?[by+13,by-13]:[by];
  P('buffer-base','בסיס חוצץ הפילמנט','Filament buffer base',{d:[0,0,-1],k:70},[[rbox(bx-w/2,bx+w/2,by-h/2,by+h/2,z1-9,z1,4,.4,'z').subtract(U(...ch.map(y=>box(bx-w/2+14,bx+w/2-8,y-(X?11:12),y+(X?11:12),z1-10,z1-2.4)))),'dark']]);
  P('buffer-cover','מכסה חוצץ הפילמנט','Filament buffer cover',{d:[0,0,-1],k:80},[[rbox(bx-w/2,bx+w/2,by-h/2,by+h/2,z0,z1-9.02,4,1.2,'z').subtract(U(rbox(bx-w/2+2,bx+w/2-2,by-h/2+2,by+h/2-2,z0+2,z1,3,0,'z'),...ch.map(y=>rbox(bx-w/2+12,bx+w/2-10,y-7,y+7,z0-5,z0+5,6.9,0,'z')))),C]]);
  P('buffer-slider','מחליק כתום של החוצץ','Buffer slider',{d:[0,0,-1],k:74},[[rbox(-15,15,-9,9,-20,-9.6,2,.6,'z').subtract(U(cyl('x',0,-14.6,2.3,-20,20,12),box(-3,3,-7,7,-21,-18.6))),'orange']],ch.map(y=>T(bx+4,y,z1+2)));
  P('buffer-spring','קפיץ החוצץ','Buffer spring',{d:[1,0,0],k:76},[[spring('x',0,-12.6,4.4,.5,0,26,7,5),'zinc']],ch.flatMap(y=>[T(bx+20,y,z1),T(bx-39,y,z1)]));
  P('buffer-tube','צינור פנימי בחוצץ','Buffer inner tube',{d:[-1,0,0],k:78,basis:'photo'},[[tube('x',0,-12.6,2,1.1,-w/2+4,w/2-3,12),'ptfe']],ch.map(y=>T(bx,y,z1)));
  P('buffer-port','כניסת PTFE בחוצץ','Buffer PTFE port',{d:[1,0,0],k:82},[[tube('x',0,-12.6,5,2.05,w/2+.02,w/2+9,18).add(tube('x',0,-12.6,6.4,2.05,w/2+.02,w/2+3,18)),'black']],X?ch.flatMap(y=>[T(bx,y,z1),mat(T(bx,y,0),RZ(PI),T(0,0,z1))]):[T(bx,by+9,z1),T(bx,by-9,z1)]);
  P('buffer-board','לוח חיישני Hall בחוצץ','Buffer sensor board',{d:[0,0,-1],k:72,basis:'doc'},pcb(70,X?3.6:10,{chips:[[-18,0,4,2.4,1],[0,0,4,2.4,1],[18,0,4,2.4,1]],conns:X?[]:[[-28,0,8,5,4]],fill:X?0:4}),[mat(T(bx+2,by+(X?0:-24),z1-9.04),RX(-PI/2))]);
  S('buffer-screw','בורג חוצץ הפילמנט','Filament buffer screw',X?'ST3*23':'ST3*24',[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>[[bx+a*(w/2-5.4),by+b*(h/2-5.4),z0],[0,0,-1]]),{parent:'buffer-cover',basis:'doc',spec:X?'ST3*23*6':'ST3*24*7',qtyBasis:'photo'});
}
const shx=X?-28:0; P('spool-holder','תושבת גליל חיצונית','Spool holder base',{d:[0,0,-1],k:84,src:['screws']},[[U(rbox(40+shx,76+shx,378,424,-D-4,-D-.02,4,.6,'z'),cyl('z',58+shx,404,13,-D-20,-D-3.9,28)),'black']]);
S('spool-holder-screw','בורג תושבת הגליל','Spool holder screw','ST3*8',[[46,384],[70,384]].map(([x,y])=>[[x+shx,y,-D-4],[0,0,-1]]),{parent:'spool-holder',basis:'doc',qtyBasis:'est',src:['screws']});
if(!X) P('ptfe-out','צינור PTFE מהחוצץ לראש','PTFE tube from the buffer',{d:[0,0,-1],k:58,basis:'photo'},[[path([[X?44:80,X?314:299,-216],[104,330,-230],[56,400,-240],[-60,440,-234],[-118,452,-216],[-130,452,-188]],2,{n:8}),'ptfe']]);
P('ams-link-tube','צינור PTFE מה-AMS','PTFE tube to the AMS',{d:[0,0,-1],k:86,step:16,src:['a2intro']},[[path([[80,X?284:281,-216],[112,284,-232],[128,360,-240],[90,470,-226],[30,514,-188],[11,519.6,-160]],2,{n:8}),'ptfe']]);
P('ams-link-cable','כבל 6 פינים ל-AMS','6-pin AMS cable',{d:[0,0,-1],k:88,step:16,src:['a2intro']},[[path([[-32,X?350:328,-206],[-36,X?358:336,-222],[-40,430,-226],[-26,500,-196],[-12,522,-168],[-12,526.6,-156]],2.4,{n:8}),'black'],[box(-18,-6,522.6,530.6,-156,-150),'black'],[box(-36,-24,X?343:323,X?353:333,-212,-203.02),'black']]);
// ===== front =====
asm('front','חזית: מסך, דלת ומצלמה');
ctx({asm:'front',step:13,src:['intro','screws']});
P('front-cover','מכסה קדמי','Front cover',{d:[0,0,0],k:0},[[ext('y',rect(-167.8,167.8,190,D,2,8).subtract(rect(-165.6,165.6,180,D-2.2,1,8)),411.6,TOP).subtract(rbox(-150,-74,430,452,195,210,3,0,'z')).add(U(...[-120,-40,40,120].map(x=>box(x-1,x+1,415,468,194,D-2)),box(-165,165,467.8,470,191,201),box(-165.6,165.6,440,442,197,D-2),...[-140,0,140].map(x=>cyl('z',x,420,3.4,195,201,14)),...[-150,-50,50,150].map(x=>cyl('y',x,195,3.4,462,470,14)))),o.front||C]]);
S('front-cover-screw','בורג המכסה הקדמי','Front cover screw','ST3*6',[-150,-50,50,150].map(x=>[[x,TOP,195],[0,1,0]]),{parent:'front-cover',basis:'doc',qtyBasis:'est'});
S('front-cover-screw-b','בורג פלסטיק של המכסה הקדמי','Front cover plastic screw','BT3*5',[-140,0,140].map(x=>[[x,420,195],[0,0,-1]]),{parent:'front-cover',basis:'doc',qtyBasis:'est'});
P('front-name','כיתוב הדגם','Model name',{d:[0,0,1],k:20,basis:'photo'},[[ext('z',word(o.name,9,1.2).translate([118,448]),D+.02,D+.4),X?'silver':'black']]);
P('front-lip','פס קדמי תחתון','Lower front strip',{d:[0,-1,0],k:20,basis:'photo'},[[ext('y',rect(-167.8,167.8,193.8,D,2,8).subtract(rect(-165.6,165.6,180,D-2.2,1,8)),10,33),o.front||C]]);
P('front-led','פס תאורה קדמי','Front LED strip',{d:[0,0,-1],k:18,src:['right','intro']},[[box(-20,150,444,452,193,194.4),'label'],[box(-20,150,445,451,192,192.98),'yellow']]);
P('front-led-cable','כבל התאורה הקדמית','Front LED cable',{d:[0,0,-1],k:20,basis:'photo'},[[path([[-20,448,192],[-50,446,190],[-80,440,188]],1,{n:6}),'black']]);
// screen, tilted, hinged at its lower edge
{ const M=mat(T(-112,430,210),RX(-4*PI/180)); const at=[M], w=68,h=78;
  P('screen-case','גוף המסך','Touchscreen housing',{d:[0,0,1],k:30},[[rbox(-w,w,0,h,0,9,6,1,'z').subtract(rbox(-w+2,w-2,2,h-2,2,12,5,0,'z')),'black']],at);
  P('screen-board','לוח המסך','Screen board',{d:[0,0,1],k:32,basis:'est'},pcb(100,54,{conns:[[-36,-18,12,6,3]],chips:[[0,0,14,14],[24,6,8,8],[-24,8,7,10]],fill:18}),[mat(M,T(0,h/2,2.1),RX(PI/2))]);
  P('screen-lcd','פאנל LCD','LCD panel',{d:[0,0,1],k:34},[[rbox(-61,61,5,h-4,6.4,9.0,2,.2,'z'),'zinc']],at);
  P('screen-glass','זכוכית מגע 5 אינץ׳','5-inch touch glass',{d:[0,0,1],k:36},[[rbox(-w+.4,w-.4,.4,h-.4,9.02,10.6,5.6,.4,'z'),'glass']],at);
  P('screen-cover','מכסה אחורי של המסך','Screen rear cover',{d:[0,0,-1],k:26},[[rbox(-w+6,w-6,8,h-6,-4,-.02,5,1.2,'z'),'dark']],at);
  S('screen-cover-screw','בורג מכסה המסך','Screen rear cover screw','BT2*5',loc(M,[[-54,14],[54,14],[-54,66],[54,66]].map(([x,y])=>[[x,y,-4],[0,0,-1]])),{parent:'screen-cover',basis:'doc',qtyBasis:'est'});
  P('screen-hinge','ציר המסך','Screen hinge',{d:[0,0,-1],k:16,basis:'photo'},[[U(rbox(-148,-76,434,448,186,199,3,.4,'x'),cyl('x',441,204.6,3.6,-146,-78,18)),'black']]);
  S('screen-hinge-screw','בורג ציר המסך','Screen hinge screw','BT2*5',[[-140,441],[-84,441]].map(([x,y])=>[[x,y,186],[0,0,-1]]),{parent:'screen-hinge',basis:X?'doc':'est'});
  P('screen-cable','כבל שטוח למסך','Screen flat cable',{d:[0,0,-1],k:14,basis:'photo'},[[box(-118,-106,400,434,190,190.5).add(box(-118,-106,400,400.6,176,190.5)),'wire']]); }
// door
P('door-glass','דלת זכוכית כהה','Tinted glass door',{d:[0,0,1],k:50},[[rbox(-166,166,35,411,199.2,202.6,6,.5,'z'),'smoke']]);
P('door-frame','מסגרת מודפסת על הדלת','Door border print',{d:[0,0,1],k:48,basis:'photo'},[[ext('z',rect(-165,165,36,410,5,16).subtract(rect(-151,151,52,396,4,16)),198.6,199.18),'black']]);
P('door-handle','ידית הדלת','Door handle',{d:[0,0,1],k:54},[[U(rbox(130,166,236,245,202.62,210,3,1.4,'z'),rbox(158,166,232,249,202.62,207,2,.8,'z')),'white']]);
P('door-magnet','מגנט הדלת','Door magnet',{d:[0,0,1],k:46,basis:'est'},[[rbox(158,164,-10,10,196.2,198.58,1,.2,'z'),'magnet']],[T(0,240,0),T(0,390,0)]);
P('door-hinge','ציר הדלת','Door hinge',{d:[0,0,1],k:44,src:['screws']},[[U(rbox(-164,-140,-9,9,196.4,198.58,2,.3,'z'),cyl('y',-166.4,195.6,2.6,-12,12,16),box(-168,-163,-9,9,194,198)),'black']],[T(0,64,0),T(0,382,0)]);
P('door-hinge-pin','פין ציר הדלת','Door hinge pin',{d:[0,1,0],k:45,basis:'photo'},[[cyl('y',-166.4,195.6,1.1,-14,14,10),'steel']],[T(0,64,0),T(0,382,0)]);
S('door-screw','בורג זכוכית הדלת','Front glass door screw','M2*3.5',[[-158,64],[-146,64],[-158,382],[-146,382]].map(([x,y])=>[[x,y,196.4],[0,0,-1]]),{parent:'door-hinge',basis:'doc',qtyBasis:'photo'});
P('door-hinge-seat','תושבת ציר על העמוד','Door hinge seat',{d:[0,0,-1],k:12,src:['screws'],basis:'photo'},[[rbox(-186,-164,-12,12,186,193,2,.3,'z'),'black']],[T(0,64,0),T(0,382,0)]);
S('door-kit-screw','בורג תושבת הציר','Door mounting kit screw','BT3*10',[[-181,64],[-170,64],[-181,382],[-170,382]].map(([x,y])=>[[x,y,193],[0,0,1]]),{parent:'door-hinge-seat',basis:'doc',qtyBasis:'est'});
P('door-sensor','חיישן דלת','Door sensor',{d:[0,0,-1],k:10},[[rbox(154,166,300,322,186,192,1.4,.3,'z'),'black'],[box(156,157.9,306,316,184,185.98),'pcb']]);
S('door-sensor-screw','בורג חיישן הדלת','Door sensor screw','ST2*3.5',[[[160,303,192],[0,0,1]],[[160,319,192],[0,0,1]]],{parent:'door-sensor',basis:'doc',qtyBasis:'est',m:'zinc'});
P('live-camera','מצלמת צפייה חיה','Live view camera',{d:[0,-1,0],k:16},[[rbox(-150,-120,396,410,176,194,3,.6,'x').subtract(cyl('z',-135,402,4.6,170,178,20)),'black'],[cyl('z',-135,402,4.4,175.4,178,20),'glass'],[box(-146,-124,397,407,189,190.4),'pcb']]);
P('camera-cable','כבל המצלמה','Camera cable',{d:[0,-1,0],k:18,basis:'est'},[[path([[-150,404,184],[-160,412,172],[-168,424,158],[-172,430,130]],1,{n:6}),'black']]);
P('usb-port','שקע USB','USB port',{d:[0,0,-1],k:12},[[rbox(100,122,418,430,186,199.6,1,.2,'z').subtract(box(104,118,421,427,192,202)),'zinc'],[box(98,124,416.4,417.98,184,199),'pcb']]);
S('usb-screw','בורג שקע ה-USB','USB port screw','ST2*3.5',[[[101,416.4,188],[0,-1,0]],[[121,416.4,188],[0,-1,0]]],{parent:'usb-port',basis:'doc',qtyBasis:'est',m:'zinc'});
// left inner wall: AP board with its cover and LED; antenna, chamber sensor
ctx({asm:'elec',step:11,src:['intro','screws','right']});
const AP=mat(T(-186.4,398,96),RZ(-PI/2)); const apH=[[-14,-34],[14,-34],[-14,34],[14,34]];
P('ap-board','לוח AP','AP board',{d:[1,0,0],k:30},pcb(36,80,{chips:[[0,-8,15,15,1.4],[0,12,10,12],[-10,24,6,6]],tall:[[8,-24,12,14,3]],conns:[[-14,0,5,14,4],[14,10,5,20,4]],holes:apH,fill:26}),[AP]);
S('ap-screw','בורג לוח AP','AP board screw','M3*4.5',loc(AP,apH.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'ap-board',basis:'doc',qtyBasis:'est'});
P('ap-cover','מכסה לוח AP','AP board cover',{d:[1,0,0],k:36,src:['left']},[[rbox(-180,-172.6,378.4,420,38,154,4,1,'x').subtract(U(box(-181,-174.4,380.4,418,40,152),box(-190,-170,379,421,58,63).intersect(box(0,1,0,1,0,1)))),'black']]);
S('ap-cover-screw','בורג מכסה לוח AP','AP cover screw','BT2*8',[[[-172.6,415,46],[1,0,0]],[[-172.6,415,146],[1,0,0]]],{parent:'ap-cover',basis:'doc',src:['left']});
P('side-led','תאורה צדית','Side LED strip',{d:[1,0,0],k:38},[[rbox(-172.58,-171,384,390,52,140,1,.2,'x'),'label']]);
P('wifi-antenna','אנטנת WiFi','WiFi antenna',{d:[1,0,0],k:32},[[box(-186.8,-186.2,440,450,40,84),'pcb'],[path([[-185.4,440,62],[-184.6,428,72],[-182,414,74]],.6,{n:6}),'black']]);
P('chamber-sensor','חיישן טמפרטורת תא','Chamber temperature sensor',{d:[1,0,0],k:34},[[rbox(-186.8,-180,334,346,-120,-104,2,.4,'x'),'black'],[cyl('x',340,-112,2,-180,-177,12),'zinc']]);
};
