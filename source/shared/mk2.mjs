// Things the threaded-rod generation of the i3 shares (Original Prusa i3 of 2015, MK2, MK2S). Uses the helpers of i3.mjs.
import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,cone,tube,U,H,gear,path,spring,CrossSection,T,RX,RY,RZ,mat,place } from '../engine/lib.mjs';
import { P,S as S0,ctx,parts } from '../engine/reg.mjs';
import { motor,bearing,psu,loc } from '../engine/std.mjs';
import { PI,I,fy,ZF,ZB,sg,mirX,nuts,rodAt,lm8,AX_X,AX_Z,strokes } from './i3.mjs';
export const ZCF=152, ZCR=-158, CD=22, ZMF=ZCF+11, ZMR=ZCR-11, C0=0.4, cy=(v)=>fy(v+C0); // inner faces of the front and rear corners, middle of their depth
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), O='porange';
// threaded rod along an axis: a plain core with thread rings that stay light to draw
export const thread=(r,l,p=1.5)=>{ const pr=[[0,0]]; const n=Math.floor(l/(p*2)); pr.push([r*.86,0]); for(let i=0;i<n;i++) pr.push([r,(i+.4)*l/n],[r*.86,(i+.9)*l/n]); pr.push([r*.86,l],[0,l]); return CrossSection&&cs(pr); };
import { Manifold } from '../engine/lib.mjs';
export const trod=(r,l,n=12)=>Manifold.revolve(thread(r,l,r>4.5?2.4:2),n).translate([0,0,-l/2]).transform([1,0,0,0, 0,0,1,0, 0,1,0,0, 0,0,0,1]);
const solid=(g)=>g.volume()<0?g.mirror([0,1,0]):g;
export const bigNut=(af,h,b)=>cham('y',CrossSection.circle(af/2/Math.cos(PI/6),6),-h/2,h/2,.5).subtract(cyl('y',0,0,b,-9,9,18));
export const washer=(R,r,t)=>tube('y',0,0,R,r,-t/2,t/2,28);

// ---- aluminium frame of the MK2 generation (from its drawing). holes: [x,y,r] list
export const PSUH=[[145,80],[145,197]];
export const frameMk2=({src=['dxf'],holes=[],name=true}={})=>{ ctx({asm:'frame',step:1,src,basis:'doc'});
  const px=(L)=>cs(L.map(([a,b])=>[(a-510)*.37,fy((1010-b)*.37)]));
  const out=px([[10,23],[23,10],[997,10],[1010,23],[1010,997],[997,1010],[942,1010],[926,993],[910,993],[899,1004],[121,1004],[110,993],[93,993],[77,1010],[23,1010],[10,997]]);
  const win=px([[158,131],[172,118],[848,118],[861,131],[861,861],[848,874],[796,874],[753,915],[753,956],[748,966],[740,969],[731,966],[726,956],[726,914],[712,901],[591,901],[523,969],[497,969],[428,901],[307,901],[293,915],[293,956],[288,966],[280,969],[271,966],[267,956],[267,914],[226,874],[172,874],[158,861]]);
  const H0=[...sg.flatMap(s=>[[s*165,20,1.5],[s*155,40,1.5],[s*175,40,1.5],[s*155,360,1.5],[s*175,360,1.5],[s*135,6,1.5],[s*45,6,1.5]]),...PSUH.map(([x,y])=>[x,y,2]),...holes];
  P('frame','שלדת אלומיניום','Aluminium frame, 370 x 370 x 6 mm',{d:[0,0,0],k:0,geo:'doc'},[[ext('z',out.subtract(win).subtract(CrossSection.union(H0.map(([x,y,r])=>circ(x,fy(y),r+.1,12)))),ZB,ZF),'pblack']]);
};
// ---- Y stage: four printed corners, two M10 rods along Z, four M8 rods along X, smooth rods, motor, idler, carriage
const px=(a)=>(a-469.5)*.37, pz=(b)=>(b-428.5)*.37, pq=(L)=>cs(L.map(([a,b])=>[px(a),pz(b)]));
const CARR=[[172,139],[180,131],[192,131],[258,199],[680,199],[747,131],[758,131],[766,139],[766,150],[658,258],[658,312],[739,393],[739,464],[658,545],[658,600],[766,707],[766,718],[758,726],[747,726],[680,658],[258,658],[192,726],[180,726],[172,718],[172,707],[226,653],[226,600],[199,572],[199,469],[226,442],[226,415],[199,388],[199,285],[226,258],[226,204],[172,150]];
const WIN=[[[285,226],[653,226],[545,334],[393,334]],[[285,631],[653,631],[545,523],[393,523]],[[307,361],[361,361],[415,415],[415,442],[361,496],[307,496],[253,442],[253,415]],[[577,361],[604,361],[658,415],[658,442],[604,496],[577,496],[523,442],[523,415]]];
const BR=[[-85,-35.5],[-85,34.5],[85,0]];
export const BEDH=sg.flatMap(a=>sg.map(b=>[a*104.4,b*104.6]));
export const CARY=cy(52.6), BEDY=CARY+12;
export const yStage=({src=['man','git'],step=4,clamp='ubolt',m=O,zc=6,endstop=true,motorDist=true,ct=6,old=false}={})=>{
  ctx({asm:'y',step,src,basis:'doc'});
  const corner=(()=>{ const sec=cs(old?[[-9,1],[-8,0],[8,0],[9,1],[9,45],[7,47],[-7,47],[-9,45]]:[[-9,0],[9,0],[9,45],[5,49],[-5,49],[-9,45]]); // local: x, height, z from the inner face outwards
    return ext('z',sec,0,CD).subtract(U(cyl('x',10,11,4.2,-20,20,20),cyl('x',30,11,4.2,-20,20,20),cyl('z',0,20,5.3,-9,40,24),cyl('z',0,20,11.2,-9,1.4,28),cyl('z',0,20,11.2,CD-1.4,40,28),cyl('z',0,47,4.05,-1,10,20),box(-20,20,41,43,4.5,8))); })();
  const cM=sg.flatMap(s=>[mat(T(s*85,cy(0),ZCF)),mat(T(s*85,cy(0),ZCR),RY(PI))]);
  P('y-corner','פינת ציר Y','Y-corner',{d:[1,0,0],k:20,geo:'doc'},[[corner,m]],cM.map((M,i)=>M));
  parts.at(-1).d=[0,0,1]; parts.at(-1).local=true;
  P('rod-m10','מוט הברגה M10','M10 threaded rod',{d:[1,0,0],k:4,spec:'M10',basis:'doc'},[[solid(trod(5,370,14)),'blackox']],sg.map(s=>mat(T(s*85,cy(20),(ZCF+ZCR)/2),AX_Z)));
  const zs10=[ZCF-6.4,ZCF+CD+4.6,ZCR+6.4,ZCR-CD-4.6,ZF+6.3,ZB-6.3,ZB-15];
  P('nut-m10','אום M10','M10 nut',{d:[0,0,1],k:8,spec:'M10n'},[[bigNut(17,8,5),'blackox']],sg.flatMap(s=>zs10.map(z=>mat(T(s*85,cy(20),z),AX_Z))));
  P('washer-m10','דסקית M10','M10 washer',{d:[0,0,1],k:7,spec:'M10w'},[[washer(10,5.2,2),'blackox']],sg.flatMap(s=>[ZCF-1.2,ZCF+CD-.4,ZCR+1.2,ZCR-CD+.4,ZF+1.1,ZB-1.1].map(z=>mat(T(s*85,cy(20),z),AX_Z))));
  const m8=[[10,ZMF],[30,ZMF],[10,ZMR],[30,ZMR]];
  P('rod-m8','מוט הברגה M8','M8 threaded rod',{d:[0,-1,0],k:6,spec:'M8'},[[solid(trod(4,212,14)),'blackox']],m8.map(([h,z])=>mat(T(0,cy(h),z),AX_X)));
  // motor holder sits on both rear rods, idler on the upper front rod
  const Zm=ZMR+29, Ym=cy(29), mx=11, xF=[mx,mx+10]; // holder from x=mx to mx+10, motor behind it
  const nx=(h,z)=>[...sg.flatMap(s=>[s*(94+5),s*(76-5)]),...(z===ZMR?[xF[0]-5,xF[1]+5]:h===30?[-9.5-5.2,9.5+5.2]:[])];
  P('nut-m8','אום M8','M8 nut',{d:[0,1,0],k:9,spec:'M8n'},[[bigNut(13,6.5,4),'blackox']],m8.flatMap(([h,z])=>nx(h,z).map(x=>mat(T(x,cy(h),z),AX_X))));
  P('washer-m8','דסקית M8','M8 washer',{d:[0,-1,0],k:7,spec:'M8w'},[[washer(8,4.2,1.6),'blackox']],m8.flatMap(([h,z])=>nx(h,z).map(x=>mat(T(x+(Math.abs(x)>50?(Math.abs(x)>85?-1:1)*Math.sign(x)*4.1:(x>(z===ZMR?mx+5:0)?-1:1)*4.1),cy(h),z),AX_X))));
  const hold=ext('x',CrossSection.union([stad([ZMR,cy(10)],[ZMR,cy(30)],8,28),cs([[ZMR,cy(6)],[ZMR+13,cy(8)],[ZMR+21,cy(20)],[ZMR+21,cy(38)],[ZMR+9,cy(50)],[ZMR+3,cy(38)],[ZMR,cy(36)]]),circ(Zm-15.5,Ym-15.5,5.5,20),circ(Zm-15.5,Ym+15.5,5.5,20)]).subtract(circ(Zm,Ym,13.4,40)),...xF).subtract(U(cyl('x',cy(10),ZMR,4.2,0,99,20),cyl('x',cy(30),ZMR,4.2,0,99,20),...sg.map(s=>U(cyl('x',Ym+s*15.5,Zm-15.5,1.7,0,99,12),cyl('x',Ym+s*15.5,Zm-15.5,3.4,0,mx+3,16)))));
  P('y-motor-holder','תושבת מנוע Y','Y-motor',{d:[0,0,-1],k:26,geo:'doc'},[[endstop?U(hold,box(mx-12,mx+.1,cy(37),cy(40.6),Zm-8,Zm+3)):hold,m]]);
  motor('y-motor','מנוע ציר Y','Y axis motor',{d:[1,0,0],k:40},mat(T(xF[1]+.05,Ym,Zm),RX(PI),RZ(PI/2),RY(PI/2)),{len:38,shaft:24});
  S('y-motor-screw','בורג מנוע Y','Y motor screw','M3*10',sg.map(s=>[[mx+3,Ym+s*15.5,Zm-15.5],[-1,0,0]]),{parent:'y-motor-holder'});
  P('y-pulley','גלגל שיניים GT2-16','GT2-16 pulley, Y axis',{d:[-1,0,0],k:44},[[U(gear('x',Ym,Zm,5.1,16,-3.6,3.6,2.55,.7),tube('x',Ym,Zm,6.8,2.55,-4.6,-3.5,24),tube('x',Ym,Zm,6.8,2.55,3.5,10,24)),'alu']]);
  S('y-pulley-grub','בורג עצירה לגלגל Y','Y pulley set screw','M3*4',[[[6.8,Ym+6.8,Zm],[0,1,0]],[[6.8,Ym,Zm+6.8],[0,0,1]]],{head:'grub',parent:'y-pulley',specBasis:'est'});
  if(motorDist) P('y-distance','מרווח מנוע Y','Y-motor-distance',{d:[0,0,1],k:27,geo:'doc'},[[box(xF[1]+24,xF[1]+34,cy(1.5),cy(37),ZMR-1,ZMR+7.6).subtract(U(cyl('x',cy(10),ZMR,4.6,0,99,20),cyl('x',cy(30),ZMR,4.6,0,99,20))),m]]);
  if(old){ P('y-endstop','מפסק גבול Y','Y endstop',{d:[0,1,0],k:30,basis:'photo'},[[U(box(-38,-25,cy(34.2),cy(40.4),ZMR-8,ZMR+8),box(-36,-34.6,cy(40.4),cy(41.8),ZMR-7,ZMR+7)),'black']]);
    P('y-endstop-zip','אזיקון מפסק Y','Zip tie, Y endstop',{d:[0,1,0],k:31},[[U(box(-1.2,1.2,cy(24.4),cy(25.6),ZMR-9.4,ZMR+9.4),box(-1.2,1.2,cy(24.4),cy(41.6),ZMR+8.2,ZMR+9.4),box(-1.2,1.2,cy(24.4),cy(41.6),ZMR-9.4,ZMR-8.2),box(-1.2,1.2,cy(40.5),cy(41.6),ZMR-9.4,ZMR+9.4)),'black']],[T(-33,0,0),T(-28,0,0)]); }
  if(endstop){ P('y-endstop','מפסק גבול Y','Y endstop',{d:[0,1,0],k:30},[[U(box(mx-11.6,mx-1,cy(40.8),cy(46.6),Zm-10,Zm+6),box(mx-9,mx-7.6,cy(46.6),cy(48),Zm-9,Zm+5)),'black']]);
    S('y-endstop-screw','בורג מפסק Y','Y endstop screw','M2*12',sg.map(s=>[[mx-11.6,cy(43.6),Zm-2+s*4.75],[-1,0,0]]),{parent:'y-endstop'}); }
  // idler
  const Zi=ZMF-20, Yi=cy(30);
  P('y-idler','תושבת גלגלת Y','Y-idler',{d:[0,0,1],k:26,geo:'doc'},[[ext('x',cs([[ZMF+8,Yi-8],[ZMF+8,Yi+3],[ZMF+3,Yi+8],[Zi-3,Yi+8],[Zi-8,Yi+3],[Zi-8,Yi-3],[Zi-3,Yi-8]]),-9.5,9.5).subtract(U(cyl('x',Yi,ZMF,4.3,-20,20,24),cyl('x',Yi,Zi,1.7,-20,20,14),box(-5.5,5.5,Yi-20,Yi+20,Zi-30,Zi+11))),m]]);
  P('y-idler-housing','גלגלת עם מסב 623h, ציר Y','623h bearing with housing, Y axis',{d:[0,1,0],k:28,spec:'623h'},[[tube('x',0,0,7.6,5.05,-4.4,4.4,30).subtract(tube('x',0,0,9,6.3,-3.4,3.4,30)),'alu']],[T(0,Yi,Zi)]);
  P('y-idler-bearing','מסב 623, ציר Y','623 bearing, Y axis',{d:[0,1,0],k:28.5,spec:'623'},bearing(5,1.5,4),[mat(T(2,Yi,Zi),RZ(PI/2))]);
  S('y-idler-screw','בורג גלגלת Y','Y idler screw','M3*25',[[[10,Yi,Zi],[1,0,0]]],{parent:'y-idler'});
  P('washer-m3','דסקית M3','M3 washer',{d:[1,0,0],k:29,spec:'M3w'},[[washer(3.5,1.6,.5),'zinc']],[mat(T(9.76,Yi,Zi),AX_X),mat(T(-9.76,Yi,Zi),AX_X)]);
  nuts('y-idler-nut','M3nN','גלגלת Y','Y idler',[[[-11.5,Yi,Zi],[-1,0,0]]],{parent:'y-idler',d:[-1,0,0],k:27});
  const loop=CrossSection.hull([circ(Zm,Ym,6.6,28),circ(Zi,Yi,7.7,28)]).subtract(CrossSection.hull([circ(Zm,Ym,5.2,28),circ(Zi,Yi,6.35,28)])).subtract(rect(zc-14,zc+14,Ym+2,Ym+20));
  P('y-belt','רצועת שיניים Y','GT2 belt, Y axis',{d:[0,-1,0],k:16},[[ext('x',loop,-3,3),'rubber']]);
  // smooth rods, bearings, carriage
  rodAt('y-rod','מוט ציר Y','Y smooth rod, 8 x 330 mm',4,330,{d:[0,1,0],k:14,spec:'8x330 mm',geo:'doc'},sg.map(s=>mat(T(s*85,cy(47),(ZCF+ZCR)/2),AX_Z)));
  P('y-rod-zip','אזיקון מוט Y','Zip tie, Y rod to corner',{d:[0,1,0],k:22},[[U(box(-10,10,41.2,42.2,-1.2,1.2),box(9,10,41.2,48,-1.2,1.2),box(-10,-9,41.2,48,-1.2,1.2),H(box(-10,-9,47,48,-1.2,1.2),box(-3,-2,51.4,52.2,-1.2,1.2)),H(box(9,10,47,48,-1.2,1.2),box(2,3,51.4,52.2,-1.2,1.2)),box(-3,3,51.3,52.2,-1.2,1.2)),'black']],sg.flatMap(s=>[T(s*85,cy(0),ZCF+6.3),T(s*85,cy(0),ZCR-6.3)]));
  P('foot','לבד לפינה','Felt pad',{d:[0,-1,0],k:21},[[ext('y',rect(-8.6,8.6,-10,10,2),-3,-.02),'white']],sg.flatMap(s=>[T(s*85,cy(0),ZMF),T(s*85,cy(0),ZMR)]));
  ctx({asm:'bed',step:step+1,src,basis:'doc'});
  const sl=BR.map(([x,z])=>rect(x-5,x+5,z-15.4,z+15.4,3.4));
  const sec=pq(CARR).subtract(CrossSection.union([...WIN.map(pq),...sl,...BEDH.map(([x,z])=>circ(x,z,1.7,12)),...[-20.5,20.5].map(z=>circ(0,z,1.7,12)),...BR.flatMap(([x,z])=>clamp==='zip'?sg.flatMap(a=>sg.map(b=>rect(x+a*9.4-.9,x+a*9.4+.9,z+b*6-1.5,z+b*6+1.5))):[circ(x-10,z,1.7,12),circ(x+10,z,1.7,12)])]));
  P('y-carriage','עגלת ציר Y','Y carriage plate',{d:[0,0,0],k:0,geo:'doc'},[[ext('y',sec.translate([0,zc]),CARY,CARY+ct),'pblack']]);
  P('y-bearing','מסב לינארי LM8UU, ציר Y','LM8UU linear bearing, Y axis',{d:[0,-1,0],k:4,spec:'LM8UU',geo:'doc'},lm8(),BR.map(([x,z])=>mat(T(x,cy(47),z+zc),AX_Z)));
  if(clamp==='zip') P('y-bearing-zip','אזיקון 2.5x100, מסב Y','Zip tie 2.5 x 100, Y bearing',{d:[0,-1,0],k:8,spec:'2.5x100 mm'},[[U(path([[9.4,8,0],[9.4,0,0],[8.4,-4.2,0],[5.4,-7.6,0],[0,-9.1,0],[-5.4,-7.6,0],[-8.4,-4.2,0],[-9.4,0,0],[-9.4,8,0]],.75,{n:6}),box(-9.8,9.8,CARY-cy(47)+ct+.05,CARY-cy(47)+ct+1.2,-1.2,1.2),box(8.8,10,0,CARY-cy(47)+ct+1.2,-1.2,1.2),box(-10,-8.8,0,CARY-cy(47)+ct+1.2,-1.2,1.2),box(8.6,12.4,-1,3,-2.2,2.2)),'black']],BR.flatMap(([x,z])=>sg.map(s=>T(x,cy(47),z+zc+s*6))));
  if(clamp==='ubolt'){ P('u-bolt','בורג U 3x20x16','U-shaped bolt, 3 x 20 x 16',{d:[0,-1,0],k:8,spec:'3x20x16'},[[U(path([[10,9,0],[10,0,0],[9.2,-4.6,0],[6,-8.2,0],[0,-9.5,0],[-6,-8.2,0],[-9.2,-4.6,0],[-10,0,0],[-10,9,0]],1.5,{n:8}),cyl('y',10,0,1.5,8,15,12),cyl('y',-10,0,1.5,8,15,12)),'zinc']],BR.map(([x,z])=>T(x,cy(47),z+zc)));
    nuts('u-bolt-nut','M3nN','בורג U','U-shaped bolt',BR.flatMap(([x,z])=>sg.map(s=>[[x+s*10,CARY+ct+1.4,z+zc],[0,1,0]])),{d:[0,1,0],k:3}); }
  const tb=Ym+5.8; // belt holder under the carriage
  if(old) P('y-belt-holder','מחזיק רצועה Y','Y-belt-holder',{d:[0,-1,0],k:14,geo:'doc'},[[U(box(-8,8,CARY-4,CARY-.05,zc-25,zc+25),box(-8,8,tb-9.5,CARY-3.9,zc-16.5,zc+16.5)).subtract(U(box(-4,9,tb-1.2,tb+.3,zc-30,zc+30),...[...Array(16)].map((_,i)=>box(-4,9,tb-2,tb-1.1,zc-15.6+i*2,zc-14.5+i*2)),box(-4,9,tb-12,tb-1,zc-2,zc+2),...sg.map(s=>cyl('y',0,zc+s*20.5,1.7,0,999,12)))),m]]); else P('y-belt-holder','מחזיק רצועה Y','Y-belt-holder',{d:[0,-1,0],k:14,geo:'doc'},[[U(box(-6.5,6.5,CARY-10,CARY-.05,zc-26,zc+26),box(-6.5,6.5,tb-8.4,CARY-9.9,zc-15,zc+15)).subtract(U(box(-3.4,9,tb-1.2,tb+1.4,zc-30,zc+30),...sg.map(s=>U(cyl('y',0,zc+s*20.5,1.8,0,999,12),cyl('y',0,zc+s*20.5,3.6,0,CARY-6,16))),...sg.map(s=>tube('x',tb-1,zc+s*7,5.6,2.6,-3.4,9,24)))),m]]);
  S('y-belt-holder-screw','בורג מחזיק רצועה','Y-belt-holder screw',old?'M3*10':'M3*12',sg.map(s=>[[0,old?CARY-4.55:CARY-6,zc+s*20.5],[0,-1,0]]),{parent:'y-belt-holder',...(old?{}:{})}); if(old) P('belt-washer','דסקית M3','M3 washer, belt holder',{d:[0,-1,0],k:15,spec:'M3w'},[[washer(3.5,1.6,.5),'zinc']],sg.map(s=>T(0,CARY-4.27,zc+s*20.5)));
  return {Zm,Ym,Zi,xF};
};
// ---- MK42 heatbed on four soldered spacers
export const bedMk42=({src=['bed'],step=6,zc=6,pei=true,coverM='pblack',name='MK42',thick=2.2,spring:spr0=false}={})=>{
  ctx({asm:'bed',step,src,basis:'doc'}); const y0=BEDY, x1=114, z1=112;
  P('bed-spacer','עמודון מרווח של המשטח','Heatbed spacer',{d:[0,-1,0],k:6,basis:'photo'},[[ext('y',CrossSection.circle(3.6,6),0,5.95).subtract(cyl('y',0,0,1.5,-1,9,10)),'zinc']],BEDH.map(([x,z])=>T(x,CARY+6.02,z+zc)));
  S('bed-screw','בורג משטח חימום','Heatbed screw','M3*8',BEDH.map(([x,z])=>[[x,CARY,z+zc],[0,-1,0]]),{parent:'y-carriage',head:'pan'});
  const sec=cs([[-x1,-z1+8],[-x1+8,-z1],[x1-8,-z1],[x1,-z1+8],[x1,z1-8],[x1-8,z1],[-x1+8,z1],[-x1,z1-8]].map(([a,b])=>[a,b+zc]));
  const line=(x0,x2,za,zb)=>box(x0,x2,y0+thick+.01,y0+thick+.08,za+zc,zb+zc);
  P('heatbed','משטח חימום '+name,'Heatbed '+name,{d:[0,1,0],k:8,basis:'photo'},[[ext('y',sec,y0,y0+thick),'black'],[U(...[-75,-25,25,75].flatMap(v=>[line(v-.25,v+.25,-105,105),line(-105,105,v-.25,v+.25)]),line(-105.4,-104.8,-105,105),line(104.8,105.4,-105,105),line(-105,105,-105.4,-104.8),line(-105,105,104.8,105.4)),'white']]);
  if(pei) P('pei','יריעת PEI','PEI sheet',{d:[0,1,0],k:20,basis:'photo'},[[ext('y',rect(-x1+4,x1-4,-z1+4+zc,z1-4+zc,4),y0+thick+.12,y0+thick+1),'smoke']]);
  // terminals and their cover at the rear edge
  const cz=-z1+zc; P('bed-cover','כיסוי כבל המשטח','Heatbed-cable-cover',{d:[0,-1,0],k:14,geo:'doc'},[[U(rbox(-17.5,17.5,y0-8.6,y0-.06,cz-1,cz+20,1.4,.6),cyl('z',0,y0-4.6,6,cz-12,cz-.9,8)).subtract(U(box(-14.6,14.6,y0-6.4,y0,cz+1.4,cz+17.8),cyl('z',0,y0-4.6,3.6,cz-20,cz+3,20),cyl('y',0,cz+13,1.7,0,999,12))),coverM]]);
  P('bed-lug','נעל כבל למשטח','Heatbed cable terminal',{d:[0,-1,0],k:11},[[U(cyl('y',0,0,4,-1,-.05,18),box(-2,2,-1,-.05,-9,-2)).subtract(cyl('y',0,0,1.6,-3,2,10)),'copper']],sg.map(s=>T(s*9,y0,cz+13)));
  S('bed-lug-screw','בורג נעל כבל','Heatbed cable screw','M3*10',sg.map(s=>[[s*9,y0+thick,cz+13],[0,1,0]]),{parent:'heatbed',head:'flat'});
  nuts('bed-lug-nut','M3nN','נעל כבל המשטח','Heatbed cable',sg.map(s=>[[s*9,y0-2.8,cz+13],[0,-1,0]]),{parent:'bed-lug',d:[0,-1,0],k:12});
  S('bed-cover-screw','בורג כיסוי כבל','Heatbed cable cover screw','M3*10',[[[0,y0+thick,cz+13],[0,1,0]]],{parent:'heatbed',head:'flat'});
  nuts('bed-cover-nut','M3n','כיסוי כבל המשטח','Heatbed cable cover',[[[0,y0-7.4,cz+13],[0,1,0]]],{parent:'bed-cover',d:[0,-1,0],k:15});
  P('bed-therm','חיישן חום של המשטח','Heatbed thermistor',{d:[0,-1,0],k:9},[[U(cyl('y',0,zc,1.6,y0-1.4,y0-.02,12),path([[0,y0-.8,zc],[4,y0-.8,zc-30],[2,y0-.8,zc-70],[1,y0-3,cz+3],[.5,y0-4.4,cz-6]],.6,{n:6})),'wire']]);
  return {out:[0,y0-4.6,cz-12],top:y0+thick+(pei?1:0)};
};
// ---- 12 V 240 W supply, upright behind the right leg
export const psu12=({src=['bed'],step=8,yPart=true,cover='nodrill'}={})=>{ ctx({asm:'psu',step,src,basis:'doc'});
  const x0=139.5,x1=189.5,y0=fy(60),y1=fy(275),z0=ZB-114,z1=ZB-.1;
  psu('psu','ספק כוח 12 וולט 240 ואט','12 V 240 W power supply',{d:[1,0,0],k:1},mat(T(x0,(y0+y1)/2,(z0+z1)/2),RZ(-PI/2),RY(PI/2)),{w:z1-z0-.4,d:y1-y0,h:x1-x0-1.4,spec:'M3*6'});
  S('psu-frame-screw','בורג ספק לשלדה, M4','PSU to frame screw, M4','M4*10',PSUH.map(([x,y])=>[[x,fy(y),ZF],[0,0,1]]),{parent:'psu',head:'pan'});
  P('psu-bottom','כיסוי ספק כוח','PSU-cover',{d:[0,-1,0],k:20,geo:'doc'},[[U(box(x0-2,x1+2,fy(26),fy(28.4),z0-2,z1),box(x1+.1,x1+2.2,fy(26),fy(91),z0-2,z1),box(x0-2.2,x0-.1,fy(26),fy(58),z0-2,z1),box(x0-2,x1+2,fy(26),fy(91),z0-2.2,z0-.1),box(x0-2,x1+2,fy(26),fy(58),z1-2.4,z1)).subtract(U(box(x0+10,x0+32,fy(33),fy(53),z0-9,z0+3),cyl('x',fy(80),z0+20,1.7,x1-5,x1+9,12),cyl('x',fy(80),z1-20,1.7,x1-5,x1+9,12))),'pblack']]);
  S('psu-bottom-screw','בורג כיסוי ספק','PSU cover screw','M3*10',[z0+20,z1-20].map(z=>[[x1+2.2,fy(80),z],[1,0,0]]),{parent:'psu-bottom',specBasis:'est'});
  P('power-inlet','שקע חשמל ומפסק','Mains inlet with switch',{d:[0,0,-1],k:24,basis:'photo'},[[box(x0+10.2,x0+31.8,fy(33.2),fy(52.8),z0-4,z0+20).subtract(U(box(x0+13,x0+29,fy(35.4),fy(43.6),z0-8,z0+10))),'black'],[U(...[-5,0,5].map(d=>box(x0+20.2+d,x0+21.8+d,fy(38),fy(41.4),z0-1,z0+9.9))),'zinc'],[box(x0+14,x0+28,fy(45.2),fy(50.6),z0-5.6,z0-4.01),'red']]);
  P('psu-lug','נעל כבל לספק','Cable terminal for the PSU',{d:[0,-1,0],k:22},[[U(box(-3.6,3.6,-1,0,-4,4),cyl('y',0,0,2.6,-3,-1,12)),'copper']],[34,46,58,70].map(z=>T(x0+18,y0-1,z0+z)));
  if(yPart){ const yx=cy(20); // clamps on the right M10 rod, two screws into the cover
    P('psu-y-part','תומך ספק לציר Y','PSU-Y-part',{d:[0,-1,0],k:16,geo:'doc'},[[U(box(72,100,cy(6),cy(34),ZB-62,ZB-50),H(box(98,100,cy(6),cy(22),ZB-62,ZB-50),box(134,142,cy(10),cy(24),ZB-62,ZB-50)),box(134,175,cy(10),cy(25),ZB-62,ZB-38)).subtract(U(cyl('z',85,yx,5.2,-999,999,28),...[-56,-44].map((d,i)=>cyl('y',146+i*20,ZB-50,1.7,0,999,12)))),'pblack']]);
    S('psu-y-screw','בורג תומך הספק','PSU-Y-part screw','M3*18',[146,166].map(x=>[[x,cy(10),ZB-50],[0,-1,0]]),{parent:'psu-y-part'});
    nuts('psu-y-nut','M3n','תומך הספק','PSU-Y-part',[146,166].map(x=>[[x,fy(29.8),ZB-50],[0,1,0]]),{parent:'psu-bottom',d:[0,1,0],k:21}); }
  return {out:[x0+18,fy(27),z0+52]};
};
// ---- two hooks on the top bar carry one spool between them
export const spoolArms=({src=['bed'],step=17,m='pblack',x=[-38,38],plain=false}={})=>{ ctx({asm:'spool',step,src,basis:'doc'}); const yt=fy(370), sy=yt+113, sz=ZB-48;
  const pro=cs([[ZF+.1,yt+.1],[ZF+4,yt+.1],[ZF+4,yt+4],[ZB-3,yt+4],[ZB-10,yt+20],[sz+13,sy-3],[sz+9,sy+10],[sz,sy+13],[sz-9,sy+10],[sz-13,sy-2],[ZB-22,yt+16],[ZB-9,yt-38],[ZB-5,yt-45.5],[ZF+4,yt-45.5],[ZF+4,yt-40.1],[ZB-.1,yt-40.1],[ZB-.1,yt+.1]]);
  const tri=(t)=>{ const a=[ZB-13,yt+26],b=[sz,sy-14]; return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]; };
  const arm=plain?ext('x',cs([[ZF+.1,yt+.1],[ZF+3,yt+.1],[ZF+3,yt+3],[ZB-1,yt+3],[sz+14,sy-6],[sz+10.6,sy+8],[sz+4,sy+13],[sz-4,sy+13],[sz-10.6,sy+7],[sz-11.6,sy-4],[ZB-17,yt+19],[ZB-5,yt-45.5],[ZF+3,yt-45.5],[ZF+3,yt-40.1],[ZB-.1,yt-40.1],[ZB-.1,yt+.1]]),0,8).add(cyl('x',sy,sz,8,-12,.1,28)):ext('x',pro.subtract(CrossSection.union([0,.2,.4,.6,.8,1].map(t=>CrossSection.circle(5.6,4).rotate(10).translate(tri(t))))),0,10).add(cyl('x',sy,sz,7.4,-10,0.1,24)).subtract(cyl('x',sy,sz,4.4,-20,20,20));
  P('spool-arm','זרוע מחזיק הגליל','Spool holder arm',{d:[1,0,0],local:true,k:6,geo:'doc'},[[arm,m]],[T(x[1],0,0)]);
  P('spool-arm-l','זרוע מחזיק הגליל, שמאלית','Spool holder arm, left',{d:[-1,0,0],k:6,geo:'doc'},[[mirX(arm),m]],[T(x[0],0,0)]);
  return {sy,sz};
};
// lowers every part so that the pads stand on the desk
export const lower=(d)=>{ const M=T(0,-d,0); for(const p of parts) p.at=p.at.map(A=>mat(M,A)); };
// ---- control board in its two part box behind the left leg (miniRAMBo)
import { pcb } from '../engine/std.mjs'; import { ZA,XS } from './i3.mjs'; import { cable } from '../engine/std.mjs';
export const ramboBox=({src=['ein'],step=14,m='pblack'}={})=>{ ctx({asm:'elec',step,src,basis:'doc'});
  const xi=-134.4, xo=-172.4, y0=fy(56), y1=fy(174), z0=ZB-92, z1=ZB-.05, by=(y0+y1)/2+1, bz=(z0+z1)/2-1;
  const EM=mat(T(xi-7,by,bz),RZ(PI/2)), eh=[[-47,-30.5],[47,-30.5],[-47,30.5],[47,30.5]];
  const vent=(a,b)=>U(...[0,1,2].flatMap(r=>[...Array(11)].map((_,i)=>box(a,b,y0+20+r*28,y0+42+r*28,z0+12+i*6,z0+15+i*6))));
  P('rambo-base','קופסת לוח האם','RAMBo-cover-base',{d:[0,0,0],k:0,geo:'doc'},[[U(box(xo,xi,y0,y1,z0,z1).subtract(U(box(xo-1,xi-2.2,y0+2.2,y1-2.2,z0+2.2,z1-2.2),box(xi-9,xi+3,y0+12,y1-13,z0+20,z1-20),box(xo-1,xo+26,y1-9,y1+3,z0+14,z0+64),box(xo-1,xo+20,y0+24,y0+58,z0-3,z0+4),box(xo-1,xo+24,y0-1,y0+4,z0+24,z0+70))),...eh.map(([x,z])=>cyl('x',by+x,bz+z,4.4,xi-6.9,xi-2,16)),box(xi-13,xi-2,y0+2,y0+10,z1-8,z1-2),box(xi-13,xi-2,y1-10,y1-2,z1-8,z1-2)).subtract(U(...eh.map(([x,z])=>cyl('x',by+x,bz+z,1.65,xi-9,xi+1,12)),cyl('z',-137.1,fy(68),1.6,z1-9,z1+1,12),cyl('z',-137.1,fy(162),1.6,z1-9,z1+1,12))),m]]);
  P('rambo','לוח האם miniRAMBo','miniRAMBo board',{d:[-1,0,0],k:10},pcb(103,68,{holes:eh,chips:[[10,2,14,14,1.6],[-14,-22,6,6,1.2],[-2,-22,6,6,1.2],[10,-22,6,6,1.2],[22,-22,6,6,1.2],[34,6,8,8,1.2]],
    blacks:[[-22,-30,9,6,7],[-8,-30,9,6,7],[6,-30,9,6,7],[20,-30,9,6,7],[-45,-8,9,22,10],[-45,14,9,16,10],[-28,27,18,8,10]],conns:[[2,28,12,6,7],[18,28,12,6,7],[32,28,8,6,7]],tall:[[46,-10,11,12,10.6]],caps:[[-28,-16,5,9],[-28,2,5,9]],fill:44,seed:11}),[EM]);
  P('rambo-fuse','נתיך','Blade fuse',{d:[-1,0,0],k:12,basis:'photo'},[[U(box(-2.2,2.2,3,11.6,-6,6),box(-1.6,1.6,1.7,3,-5,5)),'orange']],[-19,-13].map(x=>mat(EM,T(x,0,12))));
  P('rambo-fuse-b','נתיך 15 אמפר','Blade fuse, 15 A',{d:[-1,0,0],k:12,basis:'photo'},[[U(box(-2.2,2.2,3,11.6,-6,6),box(-1.6,1.6,1.7,3,-5,5)),'blue']],[mat(EM,T(-7,0,12))]);
  S('rambo-screw','בורג לוח האם','miniRAMBo board screw','M3*10',loc(EM,eh.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'rambo'});
  nuts('rambo-nut','M3n','קופסת לוח האם','RAMBo-cover-base',loc(EM,eh.map(([x,z])=>[[x,-3.6,z],[0,1,0]])),{parent:'rambo-base',d:[1,0,0],k:3});
  S('rambo-frame-screw','בורג קופסה לשלדה','RAMBo-cover-base to frame screw','M3*10',[68,162].map(y=>[[-137.1,fy(y),ZF],[0,0,1]]),{parent:'rambo-base'});
  P('rambo-door','דלת קופסת לוח האם','RAMBo-cover-doors',{d:[-1,0,0],k:30,geo:'doc'},[[box(xo-16,xo-.05,y0+3,y1-3,z0,z1-7.6).subtract(U(box(xo-13.8,xo+1,y0+5.2,y1-5.2,z0+2.2,z1-9.8),vent(xo-18,xo-12))).add(cyl('x',y1-12,z0+7,4,xo-15,xo-.1,18)).subtract(cyl('x',y1-12,z0+7,1.65,xo-20,xo+1,12)),m]]);
  S('rambo-door-screw','בורג סגירת הדלת','RAMBo-cover-doors screw','M3*40',[[[xo-16,y1-12,z0+7],[-1,0,0]]],{parent:'rambo-door'});
  nuts('rambo-door-nut','M3nS','דלת הקופסה','RAMBo-cover-doors',[[[xo+18,y1-12,z0+7],[1,0,0]]],{parent:'rambo-base',d:[0,0,-1],k:31});
  const hin=(top)=>{ const y=top?y1-19:y0+3.1; return P('rambo-hinge-'+(top?'top':'bottom'),'ציר דלת '+(top?'עליון':'תחתון'),'RAMBo-cover-hinge-'+(top?'top':'bottom'),{d:[-1,0,.3],k:34,geo:'doc'},[[U(box(xo-9,xo+1,y,y+16,z1-3.4,z1),cyl('y',xo-10,z1-4,3.4,y,y+16,20)).subtract(cyl('z',xo-7.7,top?fy(162):fy(68),1.6,z1-9,z1+1,12)),m]]); };
  hin(false); hin(true);
  S('rambo-hinge-screw','בורג ציר הדלת','RAMBo-cover-hinge screw','M3*10',[[-180.1,fy(68)]].map(([x,y])=>[[x,y,ZF],[0,0,1]]),{parent:'rambo-hinge-bottom'});
  return {top:[xo+13,y1-2,z0+30],rear:[xo+10,y0+41,z0+1],bot:[xo+12,y0+2,z0+46],y0,y1,z0,z1,xo,xi};
};
// ---- display on two plates that clip on the front M8 rods
import { lcd2004 } from './i3parts.mjs';
export const lcdOnRods=({src=['lcd'],step=13,name,m=O,x=[-60,60],knobM=O,old=false,ms=m}={})=>{ const LM=mat(T(0,cy(24.4),ZMF+58.5),RX(PI/4)); lcd2004(LM,{src,step,screwBoard:old?0:2,name,m,knobM});
  const under=box(-99,99,-70,-13.02,-99,99).transform([...LM.elements]);
  const side=ext('x',cs([[ZMF-3,cy(.6)],[ZMF+70,cy(.6)],[ZMF+75,cy(5.6)],[ZMF+34,cy(46.6)],[ZMF+20,cy(31.4)],[ZMF+8,cy(31.4)],[ZMF+4,cy(37)],[ZMF-3,cy(37)]]),0,5).subtract(U(cyl('x',cy(10),ZMF,4.1,-1,9,20),cyl('x',cy(30),ZMF,4.1,-1,9,20),box(-1,9,cy(7.6),cy(12.4),ZMF-9,ZMF),box(-1,9,cy(27.6),cy(32.4),ZMF-9,ZMF),
    ext('x',CrossSection.circle(14,6).translate([ZMF+32,cy(15)]),-1,9),ext('x',CrossSection.circle(5,6).translate([ZMF+14,cy(7.4)]),-1,9),ext('x',CrossSection.circle(5,6).translate([ZMF+14,cy(23.4)]),-1,9),ext('x',CrossSection.circle(5,6).translate([ZMF+50,cy(7.6)]),-1,9)));
  if(old){ const side2=ext('x',cs([[ZMF-4,cy(1)],[ZMF-3,cy(0)],[ZMF+72,cy(0)],[ZMF+79,cy(6)],[ZMF+37,cy(48.6)],[ZMF+20,cy(33)],[ZMF+8,cy(33)],[ZMF+3,cy(36)],[ZMF-4,cy(34.6)]]),-5,5).subtract(U(cyl('x',cy(10),ZMF,4.2,-9,9,20),cyl('x',cy(30),ZMF,4.2,-9,9,20),box(-9,9,cy(7),cy(13),ZMF-9,ZMF),box(-9,9,cy(27),cy(33),ZMF-9,ZMF),cyl('x',cy(18.6),ZMF+30.6,14,-9,9,40),cyl('x',cy(9.4),ZMF+51,5.6,-9,9,24)));
    x.forEach((v,i)=>P('lcd-support-'+'lr'[i],'תמיכת מסך '+['שמאלית','ימנית'][i],'LCD-support, '+['left','right'][i],{d:[0,-.4,-1],k:20,geo:'doc'},[[side2.translate([v,0,0]).intersect(under),ms]]));
    P('lcd-zip','אזיקון תמיכת מסך','Zip tie, LCD-support',{d:[0,0,-1],k:26},[[U(box(-1.2,1.2,-5.4,-4.4,-5.4,9),box(-1.2,1.2,4.4,5.4,-5.4,9),box(-1.2,1.2,-5.4,5.4,-5.4,-4.4),box(-1.2,1.2,-5.4,5.4,8,9),box(-2,2,4.6,8.4,-3,1)).translate([6.4,0,0]),'black']],x.flatMap(v=>[10,30].map(h=>T(v,cy(h),ZMF)))); }
  else x.forEach((v,i)=>P('lcd-support-'+'ab'[i],'תמיכת מסך '+'AB'[i],'LCD-support-'+'AB'[i],{d:[0,-.4,-1],k:20,geo:'doc'},[[side.translate([v-2.5,0,0]).intersect(under),m]]));
  return LM; };
