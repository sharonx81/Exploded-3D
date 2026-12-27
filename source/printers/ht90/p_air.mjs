import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,sph,path,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { fan,blower,cable,pcb } from '../../engine/std.mjs';
import { inst,mir,bx,curve,onCurve } from '../../shared/xl/util.mjs';
import { PI,CEIL,YC,NOZ,TW,A,RT,onWall,nrm } from './g.mjs';
import { hose } from './p_head.mjs';
asm('air','אוויר: מסנן, טורבינה וצינורות');
ctx({asm:'air',step:7,src:['hepa','shop']});
const C=CEIL, z0=6;
// filter housing under the ceiling: narrow box, wider flange with two side horns
const body=H(ext('y',rect(-48,48,z0-50,z0+50,6),C-58,C-57.9),ext('y',rect(-56,56,z0-56,z0+56,8),C-20,C-19.9)), fl=H(ext('y',rect(-62,62,z0-58,z0+58,9),C-3,C-.1),ext('y',rect(-56,56,z0-56,z0+56,8),C-20,C-19.9));
const horn=(s)=>H(bx(s*52,s*80,C-3,C-.1,z0-30,z0+50),bx(s*50,s*66,C-30,C-29,z0-26,z0+46));
P('filter-housing','בית המסנן','Filter housing',{d:[0,0,0],k:0,basis:'photo'},[[U(body,fl,horn(1),horn(-1)).subtract(U(box(-43,43,C-70,C-16,z0-44,z0+44),box(-49,49,C-17,C+1,z0-49,z0+49),H(box(-30,30,C-4,C+1,z0+52,z0+70),box(-24,24,C-34,C-33,z0+49,z0+64)))),'pblack']]);
S('filter-housing-screw','בורג בית המסנן','Filter housing screw','M3*12',[[-73,z0-22],[73,z0-22],[-73,z0+42],[73,z0+42]].map(([x,z])=>[[x,C-6,z],[0,-1,0]]),{parent:'filter-housing',basis:'est',specBasis:'est',head:'pan'});
P('hepa-frame','מסגרת מסנן HEPA','HEPA filter frame',{d:[0,-1,0],k:20,basis:'doc'},[[ext('y',rect(-41.5,41.5,z0-42.5,z0+42.5,2).subtract(rect(-35,35,z0-36,z0+36,1)),C-52,C-20),'foam'],[ext('y',rect(-41,41,z0-42,z0+42,2).subtract(rect(-34,34,z0-35,z0+35,1)),C-53,C-52.02),'dark']]);
const N=17; P('hepa-media','קפלי מסנן HEPA','HEPA pleats',{d:[0,-1,0],k:22,parent:'hepa-frame',basis:'doc'},[[ext('z',cs([...[...Array(N*2+1)].map((_,i)=>[-34.5+i*69/(N*2),i%2?C-23:C-49]),...[...Array(N*2+1)].map((_,i)=>[34.5-i*69/(N*2),(N*2-i)%2?C-21.4:C-47.4])]),z0-35.5,z0+35.5),'label']]);
P('carbon-layer','שכבת פחם פעיל','Carbon layer',{d:[0,1,0],k:16,parent:'hepa-frame',basis:'doc',src:['shop']},[[ext('y',rect(-41,41,z0-42,z0+42,2),C-19.8,C-16.2),'black']]);
P('hepa-loop','לולאת שליפה של המסנן','Filter pull loop',{d:[0,-1,0],k:26,parent:'hepa-frame',basis:'doc'},[[U(bx(-6,6,C-62,C-53.05,-.5,.5)),'black']],[T(-38,0,z0),T(38,0,z0)]);
const gr=(()=>{ const L=[]; for(let j=0;j<9;j++) for(let i=0;i<7;i++) L.push(rect(-40+i*12.4+(j%2)*3,-33+i*12.4+(j%2)*3,z0-41+j*9.6,z0-36.4+j*9.6,1.2,8)); return CrossSection.union(L).intersect(rect(-43,43,z0-44,z0+45)); })();
P('filter-cover','מכסה מסנן מחורר','Slotted filter cover',{d:[0,-1,0],k:32,basis:'doc'},[[ext('y',CrossSection.union([rect(-49,49,z0-50,z0+50,7),rect(-10,10,z0+45,z0+55,3)]).subtract(gr),C-63.4,C-60.6).add(ext('y',rect(-42.4,42.4,z0-43.4,z0+43.4,3).subtract(rect(-40,40,z0-41,z0+41,2)),C-60.7,C-55)).subtract(U(...mir(s=>bx(s*32,s*44,C-59.4,C-52,z0-7,z0+7)))),'pblack']]);
// recirculation: two blowers above the ceiling and their duct
ctx({asm:'air',step:8,src:['shop','blog']});
P('filter-duct','תעלת אוויר מעל המסנן','Duct above the filter',{d:[0,1,0],k:14,basis:'est'},[[U(soft('y',rect(-60,60,z0-54,z0+60,8),C+2.6,C+34,0,4)).subtract(U(soft('y',rect(-58,58,z0-52,z0+58,7),C+2,C+32,0,3),cyl('y',0,z0+3,36,C+20,C+50,40))),'pblack']]);
S('filter-duct-screw','בורג תעלת האוויר','Duct screw','M3*12',[[-48,z0-42],[48,z0-42],[-48,z0+48],[48,z0+48]].map(([x,z])=>[[x,C+34,z],[0,1,0]]),{parent:'filter-duct',basis:'est',specBasis:'est'});
fan('filter-fan','מאוורר סינון','Filtration fan',{d:[0,1,0],k:24,basis:'est',parent:'filter-duct'},mat(T(0,C+34,z0+3)),{size:80,th:25,blades:7,spec:'M4*30'});
// high pressure turbine for part cooling, with the intake
blower('turbine','טורבינת לחץ גבוה','High pressure turbine',{d:[0,1,-.5],k:28,basis:'doc'},mat(T(66,C+12,-128),RY(PI)),{R:34,th:30,w:24,out:10,blades:18});
P('turbine-mount','תושבת הטורבינה','Turbine mount',{d:[0,1,-.5],k:26,parent:'turbine',basis:'est'},[[U(rbox(28,104,C+10.2,C+11.8,-166,-92,4,.3),...[[32,-162],[100,-162],[32,-96],[100,-96]].map(([x,z])=>tube('y',x,z,3.6,1.6,C+2.6,C+10.3,14))).subtract(U(...[[32,-162],[100,-162],[32,-96],[100,-96]].map(([x,z])=>cyl('y',x,z,1.6,C,C+20,10)))),'pblack']]);
S('turbine-mount-screw','בורג תושבת הטורבינה','Turbine mount screw','M3*16',[[32,-162],[100,-162],[32,-96],[100,-96]].map(([x,z])=>[[x,C+11.8,z],[0,1,0]]),{parent:'turbine-mount',basis:'est',specBasis:'est'});
P('turbine-elbow','ברך מהטורבינה לצינור','Turbine elbow',{d:[-1,.4,-.3],k:30,parent:'turbine',basis:'est'},[[U(H(box(18,20,C+14,C+40,-161,-139),cyl('x',C+27,-138,11,2,3,20)),cyl('x',C+27,-138,11,-11,3,20),sph(-11,C+27,-138,11,20),cyl('y',-11,-138,11,C-2,C+27,20)).subtract(U(H(box(18.5,21,C+16,C+38,-159,-141),cyl('x',C+27,-138,9.2,2,3,20)),cyl('x',C+27,-138,9.2,-11,3.5,20),sph(-11,C+27,-138,9.2,20),cyl('y',-11,-138,9.2,C-3,C+27,20))),'pblack']]);
// hose from the ceiling to the head, held by a ring on three cords
ctx({asm:'air',step:11,src:['tube','shop','rails']});
const ny=NOZ, hp=[[-11,C-3,-138],[-11,850,-132],[-11,760,-118],[-10,694,-98],[-5,680,-68],[-1,735,-40],[0,806,-16],[0,848,6],[1,840,32],[2,792,44],[1,735,40],[0,680,26],[0,ny+92,18]];
P('air-hose','צינור אוויר מצולע','Ribbed air hose',{d:[0,0,1],k:20,basis:'doc'},[[hose(hp,9.4,{pitch:4.2,amp:1.5,n:12}),'label']]);
P('hose-ring','טבעת אחיזה לצינור ולכבלים','Hose and cable clip',{d:[0,1,1],k:40,parent:'air-hose',basis:'doc'},[[U(tube('z',0,0,17,13.4,-9,9,28),...[90,210,330].map(a=>H(cyl('z',16.4*Math.cos(a*PI/180),16.4*Math.sin(a*PI/180),4,-3,3,12),cyl('z',20*Math.cos(a*PI/180),20*Math.sin(a*PI/180),2.4,-3,3,12)))).subtract(box(-4,4,-20,-9,-12,12)),'pblack']],[T(0,846,6)]);
P('cord','חוט תלייה','Suspension cord',{d:[0,1,0],k:44,parent:'hose-ring',basis:'photo'},[[path([[0,878,-196],[0,862,-110],[0,850,-20]],1,{n:6}),'black']],[T(0,0,0)]);
P('cord-front','חוט תלייה קדמי','Front suspension cord',{d:[0,1,0],k:44,parent:'hose-ring',basis:'photo'},[[path([[-169.6,878,98],[-90,856,58],[-19,842,16]],1,{n:6}),'black'],[path([[169.6,878,98],[90,856,58],[19,842,16]],1,{n:6}),'black']]);
P('head-cable','כבל הראש בשרוול','Head cable in sleeve',{d:[-.4,0,1],k:26,basis:'doc'},[[path([[22,C-14,-142],[12,850,-140],[8,760,-132],[8,676,-104],[12,664,-68],[14,735,-34],[13,806,-12],[11,851,-2],[12,842,24],[15,790,32],[14,730,26],[7,690,10],[-4,ny+93,-13],[-14,ny+74,-16]],3.4,{n:10}),'braid']]);
P('cable-plug','תקע הכבל בתקרה','Cable plug at the ceiling',{d:[0,-1,.2],k:30,parent:'head-cable',basis:'photo'},[[U(rbox(10,36,C-16,C-.2,-152,-132,2,.5),box(12,32,C-.3,C+8,-149,-135)),'black']]);
P('ptfe-in','צינורית פילמנט בתא','Filament tube inside',{d:[1,.3,.6],k:34,basis:'doc'},[[path([[240,640,20],[200,712,16],[110,790,8],[26,842,-4],[-9,855,14],[-14,838,40],[-15.5,784,46],[-15.5,725,38],[-14.5,692,23],[-8,672,8],[0,ny+99,1]],2,{n:8}),'ptfe']]);
const H1=curve(hp); P('hose-tie','גומיית הידוק','Rubber tie',{d:[0,0,1],k:46,parent:'air-hose',basis:'doc'},[[tube('y',0,0,10.6,9.5,-1,1,20),'label']],[.16,.34,.5,.72,.84,.95].map(t=>onCurve(H1,t)));
// chamber camera with its swivel cover
ctx({asm:'air',step:7,src:['book','review']});
P('camera','מצלמת התא','Chamber camera',{d:[0,-1,.6],k:38,basis:'doc'},[[U(rbox(-13,13,C-12,C-.2,176,200,2,.5),cyl('z',0,C-8,5,170,177,20)).subtract(cyl('z',0,C-8,3.2,168,173,16)),'black'],[cyl('z',0,C-8,3.1,171.4,173.4,16),'glass']]);
P('camera-cover','מכסה פרטיות למצלמה','Camera privacy cover',{d:[0,-1,1],k:42,parent:'camera',basis:'doc'},[[ext('z',stad([10,C-8],[17,C-14],5,16),167.4,169.6),'black']]);
