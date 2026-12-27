import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,tube,U,H,path,sph,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S as S0,ctx } from '../../engine/reg.mjs';
import { bearing,cable,loc,pcb } from '../../engine/std.mjs';
import { nuts,zips,sg } from '../../shared/i3.mjs'; import { spool } from '../../shared/i3parts.mjs';
import { PI,y,CX,CZ,ZEX,CB,NX,HS,XM } from './dims.mjs';
import { FE } from './p_ext.mjs'; import { CLIP,PT } from './p_head.mjs'; import { BEDC,YMC } from './p_base.mjs'; import { LCDC,BUDDY,GROOVE,COVTOP } from './p_col.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), B='pblack';
// ================= filament sensor (optional kit), hangs on the input tube
ctx({asm:'fs',step:10,src:['kit','git'],basis:'doc'});
const F=mat(T(220,CB-46,-36),RZ(-1.05)); // local x along the filament, away from the machine; y up
const at=[F];
P('fs-box','קופסת חיישן החוט','FS-box',{d:[0,-.6,1],k:0,geo:'doc'},[[U(rbox(-29.5,29.5,-13,13,0,9.5,2,.4,'z')).subtract(U(box(-23,23,-5,9,2,20),cyl('x',-9.2,5,2.05,-40,40,16),cyl('x',-9.2,5,3.7,-4.2,4.2,18),box(-3.4,3.4,-9,0,2,20),...[[-26,9.6],[26,9.6]].map(([a,b])=>box(a-3,a+3,b-3,b+3,2,4)),...[[-26,9.6],[26,9.6]].map(([a,b])=>cyl('z',a,b,1.6,-9,99,12)))),B]],at);
P('fs-cover','כיסוי חיישן החוט','FS-cover',{d:[0,.6,1],k:12,geo:'doc'},[[U(rbox(-29.5,29.5,-13,13,9.55,13,2,.4,'z')).subtract(U(cyl('z',-9,3,3.1,0,99,20),...[[-26,9.6],[26,9.6]].map(([a,b])=>cyl('z',a,b,1.6,-9,99,12)))),B]],at);
P('fs-lever','מנוף חיישן החוט','FS-lever',{d:[0,1,1],k:6,geo:'doc'},[[U(cyl('z',10,1.4,3.1,2.4,9.2,18),box(-20,10,.6,2.8,2.4,9.2),box(-20,-18.4,-3.6,2.8,2.4,9.2),box(10,21,-.2,3.4,2.4,9.2)).subtract(U(cyl('z',10,1.4,1.7,0,20,12),box(15.6,19.8,.4,2.6,0,20))),B]],at);
P('fs-ball','כדור פלדה 7 מ"מ','Steel ball, 7 mm',{d:[0,1,.6],k:4,spec:'7 mm'},[[sph(0,-5.6,5,3.45,18),'zinc']],at);
P('fs-magnet','מגנט 10x6x2','Magnet, 10 x 6 x 2',{d:[0,1,1],k:8,spec:'10x6x2 mm'},[[box(15.7,19.7,.5,2.5,3,9),'magnet'],[box(15.7,19.7,5.6,7.6,3,9),'magnet']],at);
P('fs-sensor','חיישן אינפרה אדום','IR sensor board',{d:[0,.6,1],k:9},pcb(16,6.4,{chips:[[-4,0,4,3,2]],conns:[[4,0,6,4.6,4]]}),[mat(F,T(-12,5.7,2.2),RX(PI/2))]);
P('fs-ptfe','צינור PTFE לחיישן, 15 מ"מ','Sensor PTFE tube, 15 mm',{d:[1,-.5,0],k:5,spec:'15 mm'},[[tube('x',-9.2,5,2,1,18,33,14),'ptfe']],at);
S('fs-screw','בורג קופסת החיישן','Filament sensor box screw','M3*12',loc(F,[[-26,9.6],[26,9.6]].map(([a,b])=>[[a,b,13],[0,0,1]])),{parent:'fs-cover'});
S('fs-board-screw','בורג לוח החיישן','Sensor board screw','M2*8',loc(F,[[[-17.6,7,3.8],[0,0,1]]]),{parent:'fs-sensor'});
nuts('fs-nut','M3nS','קופסת החיישן','Filament sensor box',loc(F,[[-26,9.6],[26,9.6]].map(([a,b])=>[[a,b,3],[0,0,1]])),{parent:'fs-box',d:[0,-.6,1],k:1});
const w=(p)=>loc(F,[[p,[0,1,0]]])[0][0];
// ================= spool holder, printed version, with a spool for show
ctx({asm:'spool',step:11,src:['kit','git'],basis:'doc'});
const sx=243, sz=-152, sy=y(-3.5), d2=56; // rollers at +-56 along z
const base=()=>[[U(ext('x',CrossSection.union([...sg.map(q=>circ(q*d2,sy+17,13.5,32)),cs([[-d2-6,sy+5],[-d2+4,sy+30.4],[-20,sy+17],[20,sy+17],[d2-4,sy+30.4],[d2+6,sy+5],[34,sy+1],[-34,sy+1]])]),0,7),...sg.map(q=>cyl('x',sy+24,q*d2,3.95,-3.4,.1,20))).subtract(U(sg.map(q=>U(cyl('x',sy+24,q*d2,1.7,-9,20,12),cyl('x',sy+24,q*d2,3.3,-3.5,-.9,6))),sg.map(q=>box(-1,8,sy+5.4,sy+10.8,q*24-6.3,q*24+6.3)))),B]];
P('sh-base','בסיס מחזיק הגליל','Base-spoolholder',{d:[1,0,0],local:true,k:4,geo:'doc'},base(),[T(sx+29.6,0,sz),mat(T(sx-29.6,0,sz),RY(PI))]);
P('sh-base-in','בסיס פנימי של מחזיק הגליל','Base-spoolholder, inner half',{d:[1,0,0],local:true,k:2,geo:'doc'},base(),[mat(T(sx+22.4,0,sz),RY(PI)),T(sx-22.4,0,sz)]);
P('sh-rail','מוט מחבר','Rail-spoolholder',{d:[0,-1,0],k:6,geo:'doc'},[[H(box(sx-50,sx+50,sy+5.6,sy+7,-6,6),box(sx-49,sx+49,sy+9.4,sy+10.6,-3,3)),B]],sg.map(s=>T(0,0,sz+s*24)));
P('sh-bearing','מסב 608','608 bearing',{d:[0,1,0],k:8,spec:'608'},bearing(11,4,7),sg.flatMap(s=>sg.map(q=>mat(T(sx+q*26+3.5,sy+24,sz+s*d2),RZ(PI/2)))));
S('sh-screw','בורג מחזיק גליל','Spool holder screw','M3*12',sg.flatMap(s=>sg.map(q=>[[sx+q*36.6,sy+24,sz+s*d2],[q,0,0]])),{parent:'sh-base'});
S('sh-screw2','בורג פנימי של מחזיק הגליל','Spool holder inner screw','M3*8',sg.flatMap(s=>sg.map(q=>[[sx+q*15.4,sy+24,sz+s*d2],[-q,0,0]])),{parent:'sh-base-in'});
nuts('sh-nut','M3n','מחזיק גליל','Spool holder',sg.flatMap(s=>sg.map(q=>[[sx+q*24.6,sy+24,sz+s*d2],[q,0,0]])),{parent:'sh-base-in',d:[0,-1,0],k:3});
P('sh-pad','רגלית ספוג למחזיק','Spool holder foam pad',{d:[0,-1,0],k:9,basis:'doc'},[[cham('y',circ(0,0,7,24),0,.9,.3,0),'foam']],sg.flatMap(s=>sg.map(q=>T(sx+q*26,sy,sz+s*32))));
const cyS=sy+24+Math.sqrt(111*111-d2*d2);
spool('sp1',1,{d:[0,1,0],k:20},T(sx,cyS,sz),'porange',{w:30});
// ================= cables and tubes
ctx({asm:'cable',step:12,src:['kit'],basis:'doc'});
const C=(id,he,en,pts,r,m='braid',o={})=>P(id,he,en,{d:[0,1,0],k:50,...o},[cable(pts,r,m,o.n||10)]);
const k=Math.SQRT1_2, [ax,ay,az]=FE.out, hy=HS+61.9;
C('t-bowden','צינור הזנה PTFE, 275 מ"מ','Bowden PTFE tube, 275 mm',[[ax,ay,az],[ax-10,ay+12,az+2],[ax-34,ay+58,az+16],[ax-66,ay+88,az+36],[NX+18,ay+70,-10],[NX+2,ay+26,-1],[NX,hy+14,0],[NX,hy,0]],2,'ptfe',{k:40,n:12,spec:'275 mm',d:[-1,.2,.4]});
const [ix,iy,iz]=FE.inn, A=w([-29.5,-9.2,5]), A2=w([-60,-9.2,5]), Bq=w([33,-9.2,5]), B2=w([50,-9.2,4]);
C('t-input','צינור כניסת חוט PTFE, 150 מ"מ','Filament input PTFE tube, 150 mm',[[ix-4,iy+4,iz],[ix+12,iy-8,iz-1],[ix+30,iy-10,iz-1],[A[0]-6,A[1]+22,A[2]-14],A,w([-6,-9.2,5])],2,'ptfe',{k:30,n:12,spec:'150 mm',d:[.4,.3,.3]});
C('c-filament','חוט הדפסה מהגליל','Filament from the spool',[w([-20,-9.2,5]),Bq,B2,[sx+6,cyS-10,sz+100],[sx+1,cyS-30,sz+86],[sx,cyS-44,sz+77]],.9,'porange',{k:44,n:6,basis:'photo',d:[1,0,0]});
const [cx,cy0,cz]=CLIP, [gx,gz]=GROOVE;
C('c-head','שרוול כבל הראש 8x700','Print head cable sleeve, 8 x 700 mm',[[cx,HS+48,cz],[cx,cy0-4,cz],[cx+1,cy0+24,cz-2],[cx+18,cy0+100,cz-18],[cx+64,cy0+134,cz-46],[cx+112,cy0+104,cz-74],[168,CB+84,-98],[177,CB+20,-104],[177,CB-60,-92],[COVTOP[0]-6,y(110),COVTOP[2]-4],[COVTOP[0],y(66),COVTOP[2]],[COVTOP[0],y(46),COVTOP[2]]],5,'braid',{k:0,n:14,spec:'8x700 mm',d:[0,0,0]});
C('c-xm','שרוול כבל מנוע X, 5x300','X motor cable sleeve, 5 x 300 mm',[[CX+19,XM-19,24],[CX+26,XM-34,22],[CX+38,XM-86,12],[CX+68,XM-126,-10],[ZEX+24,y(72),CZ-6],[ZEX+10,y(62),CZ-20],[ZEX+2.4,y(66),CZ-24.6],[ZEX+2.4,y(43),CZ-24.6]],2.6,'braid',{k:36,n:10,spec:'5x300 mm',d:[.3,0,1]});
C('c-bed','שרוול כבל המשטח 5x350','Heatbed cable sleeve, 5 x 350 mm',[[BEDC[0],BEDC[1]+.5,BEDC[2]+6],[BEDC[0],BEDC[1],BEDC[2]-10],[BEDC[0]+4,BEDC[1]+34,BEDC[2]-36],[BEDC[0]+34,BEDC[1]+74,BEDC[2]-20],[CX+4,y(140),CZ-48],[CX+15,y(92),CZ-36],[CX+15.4,y(66),CZ-29.6],[CX+15.4,y(43),CZ-29.6]],2.8,'braid',{k:34,n:10,spec:'5x350 mm',d:[0,0,-1]});
C('c-e','שרוול כבל מנוע המכבש','Extruder motor cable sleeve',[[CX+19,CB+10,-118],[CX+24,CB-16,-122],[CX+44,CB-70,-108],[CX+46,y(96),-74],[CX+34,y(70),CZ-26],[CX+33.6,y(43),CZ-24.4]],2.6,'braid',{k:32,n:10,d:[.4,0,-1]});
C('c-ym','כבל מנוע Y','Y motor cable',[[40,YMC[1],YMC[2]-1],[46,YMC[1]-4,YMC[2]+8],[57,y(8),-74],[66,y(1.4),-78],[90,y(1),-82],[CX-32,y(1.6),CZ-62],[CX-30.6,y(8),CZ-67]],1.6,'black',{k:20,n:6,d:[-.4,-1,0]});
C('c-lcd','כבל המסך','LCD cable',[[LCDC[0]+22,y(34),108],[LCDC[0]+8,y(24),100],[96,y(20),92],[91.6,y(20),80],[91.6,y(20),0],[91.6,y(20),CZ-46],[92.6,y(20),CZ-58],[CX-32,y(19),CZ-66]],1.2,'wire',{k:22,n:6,d:[.4,-1,0]});
C('c-fs','כבל חיישן החוט 5x300','Filament sensor cable sleeve, 5 x 300 mm',[w([-12,13,5]),w([-20,24,3]),[ZEX+32,y(150),-34],[ZEX+27,y(100),-50],[ZEX+6,y(72),CZ-26],[ZEX-2.6,y(64),CZ-24.6],[ZEX-2.6,y(43),CZ-24.6]],2.2,'braid',{k:28,n:8,spec:'5x300 mm',d:[1,0,0]});
C('c-pinda','כבל SuperPINDA','SuperPINDA cable',[[PT[0],PT[1]-.5,PT[2]],[PT[0],PT[1]+18,PT[2]-2],[PT[0],PT[1]+34,PT[2]-6],[cx-6,cy0-16,cz+3],[cx-4,cy0-12.4,cz+1]],1.3,'black',{k:38,n:6,d:[-1,0,0],asm:'head'});
C('c-power','כבל ספק הכוח','Power supply cable',[[CX+32,y(14),CZ-177],[CX+32,y(12),CZ-190],[CX+36,y(.5),CZ-214],[CX+20,y(-.6),CZ-244]],2.6,'black',{k:12,n:8,d:[0,0,-1],src:['semi']});
zips('c-zip','אזיקון לכבלים','Zip tie',5.1,{d:[-1,.3,0],k:37},[mat(T(cx+.6,cy0+8,cz),RY(PI/2)),mat(T(cx+3,cy0+22,cz-1.4),RY(PI/2))]);
