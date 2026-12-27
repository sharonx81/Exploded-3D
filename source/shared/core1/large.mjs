// CORE One L / L+: cast AC heatbed with two fans and an LED board, AC box, electronics bay, camera
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,spring,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { pcb,fan,loc } from '../../engine/std.mjs';
import { rivet,at,both } from './g.mjs';
import { mounts } from './bed.mjs';
import { grom } from './rear.mjs';
const PI=Math.PI, U2=(L)=>CrossSection.union(L);
const hexes=(R,p,r)=>U2([...Array(15)].flatMap((_,i)=>[...Array(15)].map((_,j)=>[(i-7)*p+(j%2?p/2:0),(j-7)*p*.87])).filter(([a,b])=>Math.hypot(a,b)<R).map(([a,b])=>CrossSection.circle(r,6).rotate(30).translate([a,b])));
export function bedL(G,o={}){ const {X,zb,zf,bedW:w,bedD:d,bedZ:z0,bedY:Y,xR,xL,zR,zS}=G, SR=o.src||{}, s=[SR.bed||'bed'], zl=zR-2;
  asm('bed','מיטה מחוממת AC'); ctx({asm:'bed',step:5,src:s});
  const yt=Y-20, yf=yt-1.5, yc=yf-.05, yk=yc-1.6, za=z0-d/2, ze=z0+d/2, F=[[0,za+88],[0,za+212]]; // mount floor, carriage, fan centres
  // V-shaped Z carriage
  const arm=(a)=>CrossSection.hull([circ(0,zS+6,17,24),circ(0,zS+6,17,24).translate([a*2,0])]).add(cs(a>0?[[2,zS-8],[22,zS-8],[xL-4,zl-34],[xL-4,zl-8],[xL-34,zl-12]]:[[-2,zS-8],[-xL+34,zl-12],[-xL+4,zl-8],[-xL+4,zl-34],[-22,zS-8]]));
  const V=U2([arm(1),arm(-1),rect(-xL+20,xL-20,ze-30,ze-6),...[-1,1].map(a=>cs([[a*(xL-46),zl-34],[a*(xR-10),zl-26],[a*(xR-2),zl-8],[a*(xL-40),zl-4]].slice(0,4)))])
    .subtract(U2([...[-1,1].flatMap(a=>[circ(a*xL,zl,11.5,24),circ(a*xR,zR,9.5,20),...[.28,.5,.72].map(t=>stad([a*(t*xL),zS+t*(zl-zS)-12],[a*((t+.08)*xL),zS+(t+.08)*(zl-zS)-12],4))]),circ(0,zS,10,24)]));
  P('z-carriage','עגלת Z בצורת V','Z-carriage',{d:[0,0,0],k:0},[ext('y',V,yk,yc).add(U(box(-xL+22,xL-22,yk-13,yk+.1,ze-7.6,ze-6),box(-xL+22,xL-22,yk-9,yk+.1,ze-30,ze-28.6))),'powder']);
  // mount tray under the plate, with two round openings for the fans
  const tw=w/2-3, plan=rect(-tw,tw,za+3,ze-3,5), holes=U2([...F.map(([x,z])=>circ(x,z,29,40)),...F.flatMap(([x,z])=>[rect(x-34,x+34,z-7,z+7),rect(x-7,x+7,z-34,z+34)]),stad([w/2-60,za+40],[w/2-60,za+62],8),stad([20,ze-60],[44,ze-60],6)]);
  P('bed-mount-tray','תושבת המיטה (מגש פח)','Heatbed mount',{d:[0,1,0],k:6},[ext('y',plan.subtract(holes),yf,yt).add(ext('y',plan.subtract(rect(-tw+1.5,tw-1.5,za+4.5,ze-4.5,4)),yf+.01,Y-10.6)),'powder']);
  S('tray-screw','בורג תושבת המיטה לעגלה','Heatbed mount screw','M3*6',[[-w/2+34,ze-18],[w/2-34,ze-18],[0,ze-18],[-52,zS+92],[52,zS+92],[0,za+30]].map(([x,z])=>[[x,yt,z],[0,1,0]]),{parent:'bed-mount-tray',head:'pan',specBasis:'est',qtyBasis:'est'});
  // deflectors that spread the air under the plate
  P('bed-deflector','מסיט אוויר מתחת למיטה','Heatbed air deflector',{d:[0,1,0],k:10,basis:'est'},[ext('y',rect(-46,46,-26,26,4).subtract(hexes(24,8,3.4)),yt+.05,yt+1.2).add(U(...[-1,1].flatMap(a=>[box(a*46-.6,a*46+.6,yt+.05,yt+7,-22,22)]))),'zinc'],F.map(([x,z])=>T(x,0,z)));
  // three spacers with springs, three countersunk screws
  const Q=[[-w/2+34,ze-34],[w/2-34,ze-34],[0,za+20]];
  P('bed-spacer','מרווח המיטה','Heatbed spacer',{d:[0,1,0],k:12},[U(tube('y',0,0,3.6,2.1,yt+.02,Y-8.05,16),tube('y',0,0,6.4,2.1,yt+.02,yt+1.4,20)),'zinc'],Q.map(([x,z])=>T(x,0,z)));
  P('bed-spring','קפיץ המיטה','Heatbed spring',{d:[0,1,0],k:14},[spring('y',0,0,5,.65,yt+1.5,Y-8.1,4),'steel'],Q.map(([x,z])=>T(x,0,z)));
  S('bed-screw','בורג המיטה המחוממת','Heatbed screw','M4*16',Q.map(([x,z])=>[[x,Y-2.3,z],[0,1,0]]),{parent:'heatbed',head:'flat',m:'zinc'});
  ctx({asm:'bed',step:6,src:s});
  // cast plate: magnets sunk in its top, two heater loops below
  const mg=[]; for(let i=0;i<5;i++) for(let j=0;j<5;j++) mg.push([(-2+i)*66+(j%2?0:8*(i-2)/2),za+30+j*(d-60)/4]); const mq=mg.filter(([x,z])=>Q.every(([a,b])=>Math.hypot(x-a,z-b)>14)).concat([[-33,z0+34],[33,z0-34]]);
  P('heatbed','מיטה יצוקה מאלומיניום','Cast aluminium AC heatbed',{d:[0,1,0],k:20},[[ext('y',rect(-w/2,w/2,za,ze,5),Y-8,Y-2.5).subtract(U(...mq.map(([x,z])=>cyl('y',x,z,5.1,Y-5.2,Y,16)),...Q.map(([x,z])=>cyl('y',x,z,2.2,0,Y,12)))),'alu'],[ext('y',rect(-w/2+.6,w/2-.6,za+.6,ze-.6,4.6).subtract(U2([...mq.map(([x,z])=>circ(x,z,5.1,16)),...Q.map(([x,z])=>circ(x,z,4.6,16))])),Y-2.48,Y-2.32),'label']]);
  P('bed-magnet','מגנט המיטה','Heatbed magnet',{d:[0,1,0],k:22,basis:'photo'},[cyl('y',0,0,5,Y-5.15,Y-2.4,16,.2),'magnet'],mq.map(([x,z])=>T(x,0,z)));
  const loop=(i)=>[ext('y',rect(-w/2+i,w/2-i,za+i,ze-i,9,20).subtract(rect(-w/2+i+3,w/2-i-3,za+i+3,ze-i-3,6.4,20)),Y-10.4,Y-8.05),'copper'];
  P('bed-heater-a','לולאת חימום חיצונית 230V','Outer heater loop',{d:[0,1,0],k:17,basis:'est'},[loop(18)]);
  P('bed-heater-b','לולאת חימום פנימית 230V','Inner heater loop',{d:[0,1,0],k:16,basis:'est'},[loop(62)]);
  P('bed-ntc','חיישן טמפרטורת המיטה','Heatbed thermistor',{d:[0,1,0],k:15},[[cyl('y',26,z0+18,3.4,Y-10.4,Y-8.05,14),'pcb'],[path([[26,Y-9.6,z0+18],[30,Y-12,ze-80],[32,yt+2,ze-62],[32,yk-6,ze-58],[26,yk-14,ze-46]],.8,{n:6}),'wire']]);
  P('steel-sheet','יריעת פלדה גמישה 300','Spring steel sheet 300',{d:[0,1,0],k:28,basis:'photo',src:[SR.prod||'prod']},[ext('y',rect(-w/2,w/2,za+2,ze,4).subtract(U2([circ(-w/2+8,za+2,4,14),circ(w/2-8,za+2,4,14)])).add(rect(-32,32,ze-1,ze+7,3)),Y-2.2,Y-1.4),'pei']);
  P('bed-barcode','מדבקת ברקוד של המיטה','Heatbed barcode label',{d:[0,0,1],k:21,noThumb:true},[[box(-22,22,Y-7.4,Y-3,ze+.01,ze+.16),'label'],[U([...Array(11)].map((_,i)=>box(-18+i*3.4,-16.9+i*3.4+(i%3)*.5,Y-6.8,Y-3.6,ze+.17,ze+.24))),'black']]);
  // ---- two 40 mm fans blowing up at the plate, each in a mount that locks with a quarter turn
  ctx({asm:'bed',step:7,src:[SR.fan||'fan']});
  F.forEach(([x,z],i)=>{ const q=i?'קדמי':'אחורי', id=i?'f':'r', dir=i?-1:1; const M=mat(T(x,yf-4,z),RY(i?0:PI));
    const body=rbox(-23.4,23.4,-10,2,-23.4,23.4,2,.4,'y').subtract(U(box(-20.4,20.4,-8.4,3,-20.4,20.4),ext('y',hexes(18,6.6,2.9),-12,0),box(-5,5,-8,-3,-26,-18))).add(U(box(-27.8,-23,2.8,5.0,-6,6),box(23,27.8,2.8,5.0,-6,6),box(-24.6,-22.6,-2,5,-6,6),box(22.6,24.6,-2,5,-6,6),box(8,17,-6,-2,-27,-23.2).subtract(box(10.6,14.4,-9,3,-26,-22.8))));
    P('bed-fan-mount-'+id,'תושבת מאוורר '+q+' (נעילה בסיבוב)','Bed-fan-mount, '+(i?'front':'rear'),{d:[0,-1,0],k:20},[body,'pblack'],[M]);
    fan('bed-fan-'+id,'מאוורר מיטה '+q,'Heatbed fan '+(i?'(FAN 0)':'(FAN 1)'),{asm:'bed',step:7,src:[SR.fan||'fan'],d:[0,1,0],k:22,basis:'photo'},mat(T(x,yf-12.3,z)),{size:40,th:10,blades:7}); });
  const yy=yk-16; P('bed-fan-cable','כבלי מאווררי המיטה','Heatbed fan cables',{d:[.4,-1,0],k:26},[U(path([[F[0][0]+2,yf-9,F[0][1]+26],[8,yy,F[0][1]+40],[14,yy-2,F[1][1]-34],[-32,yy,F[1][1]-26],[-34,yy,F[1][1]+30],[-12,yy-4,ze-40]],1.2,{n:6}),path([[F[1][0]-2,yf-9,F[1][1]-26],[-20,yy-4,F[1][1]-32],[-38,yy-3,F[1][1]+10],[-24,yy-4,ze-38]],1.2,{n:6})),'wire']);
  P('bed-ziptie','אזיקון כבלי המיטה','Zip tie, bed cables',{d:[.6,-1,0],k:40},[tube('z',0,0,4,3.2,-1.2,1.2,12).add(box(-1.8,1.8,3,6.2,-1.8,1.8)),'black'],[T(13,yy-1.6,F[1][1]-40),T(-36,yy-1.6,F[1][1]+12),T(30,yk-15,ze-52)]);
  // ---- LED board under the front edge: status light and the bed's connector board
  ctx({asm:'bed',step:7,src:s}); const yb=yk-15.2, Zf=ze-7, Lw=w/2-16;
  const pl=U2([rect(-Lw,Lw,Zf-24,Zf,2),cs([[-58,Zf-23.5],[-46,Zf-37],[46,Zf-37],[58,Zf-23.5]])]), hl=[-Lw+22,0,Lw-22];
  const led=[...Array(17)].map((_,i)=>-Lw+9+i*(2*Lw-18)/16).filter(x=>hl.every(h=>Math.abs(h-x)>5));
  P('led-panel','לוח הלד והחיבורים של המיטה','Heatbed LED panel',{d:[0,-1,.3],k:44},[[ext('y',pl.subtract(U2(hl.map(x=>circ(x,Zf-12,1.7,12)))),yb,yb+1.6),'label'],[U(...[[-34,20],[-14,10],[4,10],[20,10]].map(([x,q])=>rbox(x-q/2,x+q/2,yb+1.62,yb+8,Zf-36,Zf-29,.6,.2,'y').subtract(box(x-q/2+1,x+q/2-1,yb+3,yb+9,Zf-35,Zf-30)))),'cream'],[U(...led.map(x=>box(x-2.5,x+2.5,yb-1.6,yb-.02,Zf-9,Zf-4)),box(-24,-18,yb-1.2,yb-.02,Zf-22,Zf-16),...[...Array(8)].map((_,i)=>box(-10+i*4,-8.6+i*4,yb-.8,yb-.02,Zf-20,Zf-17))),'cream']]);
  P('led-cover','מכסה חלבי ללוח הלד','LED panel cover',{d:[0,-1,.3],k:50},[U(ext('y',rect(-Lw-2,Lw+2,Zf-25,Zf+1.8,2.4),yb-6,yb-4.6),box(-Lw-2,Lw+2,yb-5,yb+2.4,Zf+.4,Zf+1.8),box(-Lw-2,-Lw-.4,yb-5,yb+1,Zf-25,Zf+1.8),box(Lw+.4,Lw+2,yb-5,yb+1,Zf-25,Zf+1.8),...hl.map(x=>tube('y',x,Zf-12,4,1.7,yb-5,yb-.05,14))).subtract(U(hl.map(x=>cyl('y',x,Zf-12,1.7,0,yb,12)))),'clear']);
  P('led-post','עמודון לוח הלד','LED panel standoff',{d:[0,-1,0],k:42,basis:'est'},[tube('y',0,0,3.4,1.45,yb+1.65,yk-.05,14),'zinc'],hl.map(x=>T(x,0,Zf-12)));
  S('led-screw','בורג לוח הלד','LED panel screw','M3*10',hl.map(x=>[[x,yb-6,Zf-12],[0,-1,0]]),{parent:'led-cover',m:'zinc'});
  // cables: heater and data in a textile sleeve, up to the clamp in the back panel
  ctx({asm:'bed',step:8,src:s}); const cx=Math.min(xL-26,G.pocketX-34);
  P('bed-cable-front','כבלי החימום והבקרה אל לוח הלד','Heater control and data cables',{d:[.3,-1,0],k:30},[U(path([[-34,yb+9,Zf-32],[-30,yb+13,Zf-46],[20,yk-8,Zf-58],[80,yk-8,Zf-80],[w/2-40,yk-8,z0+20],[w/2-30,yk-9,za+90]],2,{n:8}),path([[-14,yb+9,Zf-32],[-8,yb+12,Zf-44],[26,yk-12,Zf-54],[84,yk-12,Zf-76],[w/2-36,yk-12,z0+20],[w/2-28,yk-10,za+90]],1.5,{n:8})),'wire']);
  P('bed-sleeve','שרוול כבלי המיטה','Heatbed cable sleeve',{d:[1,.1,-.4],k:34},[path([[w/2-30,yk-9,za+88],[w/2-26,yk-18,za+50],[w/2-20,yk-60,za+18],[cx+12,yk-92,za+2],[cx+4,yk-60,G.pz+16],[cx,yk+20,G.pz+11],[cx,G.pocketY-90,G.pz+10],[cx,G.pocketY-62,G.pz+9]],6,{n:12}),'braid']);
  P('sleeve-ziptie','אזיקון השרוול לעגלה','Zip tie, sleeve to Z-carriage',{d:[1,-.6,0],k:38},[tube('z',0,0,7.4,6.2,-1.4,1.4,16).add(box(-2,2,6.4,9.6,-2,2)),'black'],[T(w/2-29,yk-10.4,za+80),T(w/2-28,yk-14,za+64)]);
  P('bed-cable-clamp','תפס כבל המיטה','Heatbed-cable-clamp',{d:[0,.2,1],k:44},[rbox(cx-13,cx+13,G.pocketY-66,G.pocketY-26,G.pz+.03,G.pz+15,3,.6,'z').subtract(U(cyl('y',cx,G.pz+9,6.2,0,G.pocketY-46,20),rbox(cx-9,cx+9,G.pocketY-62,G.pocketY-32,G.pz-1,G.pz+11,2,0,'z'))),'pblack']);
  P('bed-clamp-cover','מכסה תפס הכבל (נשלף כלפי מעלה)','Heatbed-cable-clamp cover',{d:[0,.8,1],k:48},[rbox(cx-15.6,cx+15.6,G.pocketY-60,G.pocketY-22,G.pz+4,G.pz+18.4,3,.8,'z').subtract(rbox(cx-13.2,cx+13.2,G.pocketY-70,G.pocketY-24.4,G.pz-3,G.pz+15.4,3,0,'z')),'pblack']);
  S('bed-clamp-screw','בורג תפס הכבל','Heatbed cable clamp screw','M3*8',[-9.6,9.6].map(q=>[[cx+q,G.pocketY-29,G.pz-1.35],[0,0,-1]]),{parent:'bed-cable-clamp',head:'pan'});
  ctx({asm:'bed',step:5,src:s}); mounts(G,{yk,yc,zl,SR,ties:false});
}
export function rearL(G,o={}){ const {X,zb,H:H0,base:by,pocketX:px,pocketY:pY,pz,py}=G, SR=o.src||{}, s=[SR.back||'back'], ac=[SR.ac||'ac'];
  const zp=zb+1.55, zq=zp+1.5, y0=by+8, fy=(py+H0-30)/2+2, zF=pz-1.35, fx=[-32,32], cb=Math.min(G.xL-26,px-34);
  asm('rear','גב, תיבת AC ואלקטרוניקה'); ctx({asm:'rear',step:4,src:s});
  const hx=(x)=>ext('z',hexes(27,8,3.7).translate([x,fy]),zb,zb+6), aw=184, ah=250, x1=px-3, x0=x1-aw, ya=y0+2, yb=ya+ah, zB=zF-56, xc=(x0+x1)/2;
  let sheet=ext('z',rect(-X+23.5,X-23.5,by+.1,H0-31),zp,zq).subtract(box(-px,px,y0,pY,zb,zb+9)).add(box(-px-1.3,px+1.3,y0-1.3,pY+1.3,zp,pz).subtract(box(-px,px,y0,pY,zp-1,pz-1.3)));
  sheet=sheet.subtract(U(...fx.map(hx),ext('z',stad([-X+58,pY+34],[-X+58,pY+52],8),zb,zb+8),ext('z',stad([X-58,pY+34],[X-58,pY+52],8),zb,zb+8),rbox(cb-8,cb+8,pY-60,pY-34,pz-4,pz+4,2,0,'z'),
    ...[ya+60,ya+190].map(y=>H(cyl('x',y,zF-28,3.6,px-1,px+3,14),cyl('x',y+8,zF-28,1.8,px-1,px+3,12))),...[-110,-40,40,110].map(x=>box(x-9,x+9,pY-.1,pY+4,zp+6,zp+9))));
  P('back-panel','הפנל האחורי','Back panel',{d:[0,0,0],k:0},[sheet,'powder']);
  P('back-rivet','ניט ניילון בפנל האחורי','Nylon rivet, back panel',{d:[0,0,-1],k:30},rivet(),at([by+34,by+130,by+230,by+330,py+40].flatMap(y=>[[[X-28,y,zb-.05],[0,0,-1]],[[-X+28,y,zb-.05],[0,0,-1]]]).concat([[[0,by+4,zb+1.45],[0,0,-1]]])));
  S('back-selftap','בורג עצמי קודח בפנל האחורי','Self-tapping screw 2.9x6.5','M2.9*6.5',[[[44,by+4,zp],[0,0,-1]]],{parent:'back-panel',head:'pan'});
  P('gr-big','גומיית מעבר 19/16','Grommet 19/16',{d:[0,0,1],k:20},grom(8,6),[T(-X+58,pY+52,zp+.75),T(X-58,pY+52,zp+.75)]);
  P('serial-plate','לוחית פרטי הדגם','Rating plate',{d:[0,0,-1],k:18,basis:'photo'},[[box(-px+50,-px+100,y0+40,y0+62,zF-.35,zF-.02),'label'],[U([0,1,2].map(i=>box(-px+54,-px+84-i*6,y0+45+i*5,y0+46.4+i*5,zF-.5,zF-.36))),'dark']]);
  // ---- AC box: everything that carries mains voltage in one closed box
  ctx({asm:'rear',step:3,src:ac});
  const sock=[[x1-30,18],[x1-54,20],[x1-94,28],[x1-122,14],[x1-142,14]];
  const cas=box(x0,x1,ya,yb,zB,zF).subtract(U(box(x0+1.4,x1-1.4,ya+1.4,yb-1.4,zB+1.4,zF-1.4),ext('z',hexes(21,7,3.1).translate([x1-42,yb-44]),zB-1,zB+3),...[0,1,2].map(j=>ext('z',U2([...Array(14)].map((_,i)=>CrossSection.circle(3,6).translate([xc-44+i*7+(j%2?3.5:0),ya+28+j*6.4]))),zB-1,zB+3)),rbox(x0-2,x0+3,yb-78,yb-22,zF-43,zF-13,2,0,'x'),...sock.map(([x,q])=>box(x-q/2,x+q/2,yb-3,yb+2,zF-36,zF-22))));
  P('ac-box','תיבת AC: מארז','AC box: case',{d:[0,0,-1],k:14},[cas,'powder']);
  P('ac-lid-line','תיבת AC: דופן פנימית','AC box: inner plate',{d:[0,0,-1],k:8,basis:'est'},[box(x0+2,x1-2,ya+2,yb-2,zF-3.2,zF-1.45),'zinc']);
  const M1=mat(T(xc+26,ya+88,zF-9),RX(-PI/2),RY(PI)), h1=[[-46,-66],[46,-66],[-46,66],[46,66]];
  P('ac-psu-board','ספק כוח 24V בתוך התיבה','24 V supply board',{d:[0,0,-1],k:10,basis:'est'},pcb(100,140,{caps:[[-34,-46,9,28],[-12,-46,9,28],[36,28,6,20],[36,44,6,20],[20,52,6,20]],tall:[[-6,-6,42,40,26],[-26,42,26,24,20]],chips:[[36,-26,6,40,24],[-44,8,6,44,24]],holes:h1,fill:20}),[M1]);
  S('ac-psu-screw','בורג לוח הספק','Supply board screw','M3*6',loc(M1,h1.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'ac-psu-board',specBasis:'est',qtyBasis:'est',m:'zinc'});
  const M2=mat(T(xc-54,ya+84,zF-9),RX(-PI/2),RY(PI)), h2=[[-20,-56],[20,-56],[-20,56],[20,56]];
  P('ac-relay-board','לוח המיתוג של המיטה (230V)','Heatbed AC switching board',{d:[0,0,-1],k:10,basis:'est'},pcb(48,122,{blacks:[[-8,-34,24,20,16],[-8,-8,24,20,16]],tall:[[6,26,26,34,18]],conns:[[-8,50,18,8,8]],chips:[[16,-20,6,10,2]],holes:h2,fill:14,seed:11}),[M2]);
  S('ac-relay-screw','בורג לוח המיתוג','Switching board screw','M3*6',loc(M2,h2.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'ac-relay-board',specBasis:'est',qtyBasis:'est',m:'zinc'});
  P('ac-standoff','עמודון בתיבת ה-AC','AC box standoff',{d:[0,0,-1],k:9,basis:'est'},[tube('z',0,0,3,1.4,zF-8.98,zF-3.25,12),'zinc'],[...loc(M1,h1.map(([x,z])=>[[x,0,z],[0,1,0]])),...loc(M2,h2.map(([x,z])=>[[x,0,z],[0,1,0]]))].map(([p])=>T(p[0],p[1],0)));
  fan('ac-fan','מאוורר תיבת ה-AC','AC box fan',{asm:'rear',step:3,src:ac,d:[0,0,-1],k:12,basis:'photo'},mat(T(x1-42,yb-44,zB+1.45),RX(PI/2)),{size:40,th:10,blades:7});
  S('ac-fan-screw','בורג מאוורר התיבה','AC box fan screw','M3*12',[[16,16],[-16,-16]].map(([a,b])=>[[x1-42+a,yb-44+b,zB],[0,0,-1]]),{parent:'ac-box',m:'zinc',specBasis:'est'});
  P('ac-inlet','שקע חשמל ומתג הפעלה','Mains inlet with power switch',{d:[-1,0,0],k:20,basis:'photo'},[[rbox(x0-3.4,x0-.05,yb-82,yb-18,zF-46,zF-10,3,.4,'x').add(rbox(x0-.1,x0+22,yb-77.6,yb-22.4,zF-42.6,zF-13.4,2,0,'x')).subtract(U(rbox(x0-5,x0+14,yb-76,yb-54,zF-40,zF-16,4,0,'x'),box(x0-5,x0+12,yb-46,yb-26,zF-38,zF-18))),'black'],[H(box(x0-3,x0+8,yb-45.6,yb-26.4,zF-37.6,zF-18.4),box(x0-5.4,x0-3,yb-45.6,yb-37,zF-37.6,zF-18.4)),'red'],[U([[-36,-62],[-20,-62],[-28,-69]].map(([z,y])=>box(x0-2,x0+16,yb+y-1.4,yb+y+1.4,zF+z-1,zF+z+1))),'zinc']]);
  S('ac-lid-screw','בורג סגירת תיבת ה-AC','AC box side screw','M3*6',[[ya+18],[ya+100],[yb-10]].map(([y])=>[[x0,y,zB+8],[-1,0,0]]),{parent:'ac-box',specBasis:'est',head:'pan',m:'zinc'});
  S('ac-hook-screw','בורג שעליו נתלית תיבת ה-AC','AC box hook screw','M3*4',[ya+60,ya+190].map(y=>[[px+1.3,y,zF-28],[1,0,0]]),{parent:'ac-box',head:'pan'});
  S('ac-screw','בורג קיבוע תיבת ה-AC (מבפנים)','AC box fixing screw, from inside','M3*10',[ya+46,ya+206].map(y=>[[x0+22,y,pz],[0,0,1]]),{parent:'ac-box',m:'zinc'});
  const plug=(x,q,h,m)=>[rbox(x-q/2+.6,x+q/2-.6,yb-2.6,yb+h,zF-35.4,zF-22.6,1.4,.3),m]; const [a,b,c,e]=sock, zm=zF-29, yX=pY-46;
  P('ac-cable-psu','כבל בקר ספק הכוח','PSU controller cable',{d:[0,.3,-1],k:40},[plug(a[0],a[1],12,'black'),[path([[a[0],yb+12,zm],[a[0]+4,yb+36,zm],[a[0]-6,pY-30,zm],[xc+10,pY-22,zm-2],[20,pY-26,zm]],2.2,{n:8}),'red']]);
  P('ac-cable-data','כבל נתונים של המיטה','Heatbed data cable',{d:[0,.3,-1],k:44},[plug(b[0],b[1],14,'cream'),[path([[b[0],yb+14,zm],[b[0],yb+30,zm-3],[cb-2,yb+46,zm+6],[cb-3,pY-62,zF-12],[cb-3,pY-52,zF-3]],1.8,{n:8}),'wire']]);
  P('ac-cable-heater','כבל החימום של המיטה 230V','Heatbed heater cable',{d:[0,.3,-1],k:46},[plug(c[0],c[1],20,'cream'),[path([[c[0],yb+20,zm],[c[0],yb+34,zm-2],[c[0]+20,pY-44,zm-6],[cb+2,pY-26,zm],[cb+3,pY-34,zF-16],[cb+3,pY-46,zF-4]],3.2,{n:10}),'black']]);
  P('ac-cable-fe','כבל הארקה ראשי','Main FE cable',{d:[0,.3,-1],k:42},[plug(e[0],e[1],10,'black'),[path([[e[0],yb+10,zm],[e[0]-2,yb+26,zm+6],[e[0]-14,yb+30,zF-10],[e[0]-22,yb+22,zF-3]],1.3,{n:8}),'green']]);
  // ---- electronics across the top of the bay, on standoffs on the back panel
  ctx({asm:'rear',step:4,src:s}); const xb=-px+76, yb2=pY-58, zM=zF-9;
  const N1=mat(T(xb,yb2,zM),RX(-PI/2),RY(PI/2)), g1=[[-44,-62],[44,-62],[-44,0],[44,0],[-44,62]];
  P('xbuddy','לוח הבקרה xBuddy','xBuddy board',{d:[0,0,-1],k:10},pcb(98,136,{blacks:[[-41,36,14,20,14],[-42,8,12,16,12]],conns:[[-26,-60,10,7,6],[-13,-60,10,7,6],[0,-60,10,7,6],[13,-60,10,7,6],[26,-60,10,7,6],[42,-40,7,12,6],[42,-22,7,12,6],[42,20,7,14,6]],chips:[[0,-4,15,15,1.6],[-20,-36,6,6,1.2],[-6,-36,6,6,1.2],[8,-36,6,6,1.2],[22,-36,6,6,1.2],[18,24,9,9,1.4]],caps:[[-18,18,5,12],[-6,34,5,12],[8,34,5,12]],tall:[[-24,56,12,14,10],[-9,56,12,14,10],[6,56,12,14,10],[21,56,12,14,10]],holes:g1,fill:42}),[N1]);
  S('xbuddy-screw','בורג לוח xBuddy','xBuddy board screw','M3*6',loc(N1,g1.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'xbuddy',m:'zinc',specBasis:'est'});
  const N2=mat(T(px-92,pY-40,zM),RX(-PI/2),RY(PI)), g2=[[-40,-24],[40,-24],[-40,24],[40,24]];
  P('xb-ext','לוח ההרחבה xBuddy','xBuddy extension board',{d:[0,0,-1],k:10},pcb(92,58,{conns:[[-26,-22,10,7,6],[-12,-22,10,7,6],[2,-22,10,7,6],[16,-22,10,7,6],[28,-22,10,7,6],[-22,20,14,8,6],[0,20,14,8,6],[22,20,14,8,6]],chips:[[0,0,9,9,1.4],[-22,0,6,6,1.2]],caps:[[24,2,4,9]],holes:g2,fill:22}),[N2]);
  S('xb-ext-screw','בורג לוח ההרחבה','Extension board screw','M3*6',loc(N2,g2.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'xb-ext',m:'zinc',specBasis:'est'});
  P('xb-standoff','עמודון ללוח','Board standoff',{d:[0,0,-1],k:9,basis:'est'},[tube('z',0,0,3,1.4,zM+.02,zF-.02,12),'zinc'],[...loc(N1,g1.map(([x,z])=>[[x,0,z],[0,1,0]])),...loc(N2,g2.map(([x,z])=>[[x,0,z],[0,1,0]]))].map(([p])=>T(p[0],p[1],0)));
  P('board-harness','צמת הכבלים מעל הלוחות','Wiring loom above the boards',{d:[0,.4,-1],k:30,basis:'photo'},[U(path([[px-20,pY-60,zF-30],[px-24,pY-14,zF-30],[60,pY-9,zF-30],[-40,pY-9,zF-32],[-px+18,pY-12,zF-28],[-px+12,pY-60,zF-22]],2.6,{n:8}),path([[40,pY-10,zF-34],[20,pY-24,zF-30],[8,pY-40,zF-20]],1.3,{n:6}),path([[-20,pY-10,zF-34],[-6,pY-26,zF-30],[0,pY-52,zF-18]],1.3,{n:6})),'wire']);
  P('xb-ziptie','אזיקון צמת הכבלים','Zip tie, loom',{d:[0,.4,-1],k:34},[tube('x',0,0,4.6,3.6,-1.3,1.3,14).add(box(-2,2,3.6,7,-2,2)),'black'],[90,20,-60].map(x=>T(x,pY-9.2,zF-30.6)));
  P('wifi','מודול Wi-Fi','Wi-Fi module board',{d:[0,-1,-.2],k:46},pcb(30,22,{tall:[[-4,-2,16,14,3]],conns:[[9,7,8,6,5]],fill:4}),[mat(T(-px+76,pY-146,zF-22),RX(-PI/2),RY(PI))]);
  P('wifi-cover','מארז מודול ה-Wi-Fi','Wi-Fi module housing',{d:[0,-1,-.2],k:50},[rbox(-px+44,-px+104,pY-166,pY-130,zF-34,zF-13,3,1,'z').subtract(U(rbox(-px+46.4,-px+101.6,pY-163.6,pY-126,zF-31.6,zF-10,2,0,'z'))),'pblack']);
  S('wifi-screw','בורג מודול ה-Wi-Fi','Wi-Fi module screw','M3*14',[[[-px+52,pY-136,zF-34],[0,0,-1]]],{parent:'wifi-cover',m:'zinc'});
  P('wifi-header','מחבר 8 פינים ל-Wi-Fi','8-pin header',{d:[0,.2,-1],k:44},[[box(-px+62,-px+72.4,pY-124,pY-119,zF-24,zF-18.6),'black'],[U([0,1,2,3].flatMap(i=>[0,1].map(j=>box(-px+62.9+i*2.54,-px+63.6+i*2.54,pY-131,pY-118,zF-23+j*2.54,zF-22.3+j*2.54)))),'zinc']]);
  // ---- chamber fans
  fx.forEach((x,i)=>fan('chamber-fan-'+'lr'[i],['מאוורר תא שמאלי','מאוורר תא ימני'][i],'Chamber cooling fan',{asm:'rear',step:4,src:s,d:[0,0,1],k:20},mat(T(x,fy,zq+.05),RX(PI/2)),{size:60,th:25,blades:9}));
  const gz=zq+25.1, hh=[]; for(let i=0;i<14;i++) for(let j=0;j<6;j++){ const x=-61+i*9.4+(j%2?4.7:0),y=fy-20+j*8.1; if(Math.abs(x)<60&&!(Math.abs(Math.abs(x)-32)>21&&Math.abs(y-fy)>19)) hh.push(circ(x,y,4,6)); }
  P('fan-grid','סבכת המאווררים','Fan grid',{d:[0,0,1],k:30},[ext('z',rect(-64,64,fy-30,fy+30,4).add(rect(-9,9,fy-37,fy-29,2)).subtract(U2(hh)),gz,gz+2.4),'pblack']);
  S('fan-screw','בורג מאווררי התא','Chamber fan screw','M3*30',[[-56.6,-24.6],[-7.4,24.6],[7.4,-24.6],[56.6,24.6]].map(([x,y])=>[[x,fy+y,gz+2.4],[0,0,1]]),{parent:'fan-grid',m:'zinc'});
  P('chamber-ntc','חיישן טמפרטורת התא','Chamber thermistor',{d:[0,0,1],k:34},[[cyl('y',0,gz+5,1.7,fy-46,fy-34,10,.4),'steel'],[path([[0,fy-34,gz+5],[4,fy-22,gz+4],[30,fy-34,gz-6],[80,fy-20,gz-14],[X-60,pY+50,zq+8]],.9,{n:6}),'black']]);
  P('fan-ziptie','אזיקון חיישן התא','Zip tie, thermistor',{d:[0,0,1],k:36},[tube('y',0,gz+5,3.2,2.3,fy-35.4,fy-32.6,12).add(box(-1.6,1.6,fy-35.4,fy-32.6,gz+8,gz+11)),'black']);
  // ---- electronics cover: four tabs on top, NFC antenna on its inside
  ctx({asm:'rear',step:14,src:s}); const zc=zb+2.2, yc0=yb+3; const cov=U(box(-px+1,px-1,yc0,pY-1,zc,zc+1.3),box(-px+1,px-1,yc0,yc0+1.3,zc,zc+46),...[-110,-40,40,110].map(x=>box(x-8,x+8,pY-3,pY+3.4,zc+4,zc+5.3).add(box(x-8,x+8,pY-3,pY-1.7,zc+.1,zc+5.3)))).subtract(U(box(x0+8,x1+3,yc0-1,yc0+2,zc+14,zc+50),box(-px+42,-px+106,yc0-1,yc0+2,zc+16,zc+50)));
  P('xb-cover','מכסה האלקטרוניקה','Electronics cover',{d:[0,0,-1],k:60},[cov,'powder']);
  P('nfc-antenna','אנטנת NFC','NFC antenna',{d:[0,0,1],k:59},[[ext('z',rect(-px+44,-px+104,yc0+16,yc0+56,4),zc+1.35,zc+2.2),'pcb'],[U([0,1,2].map(i=>ext('z',rect(-px+47+i*3,-px+101-i*3,yc0+19+i*3,yc0+53-i*3,3).subtract(rect(-px+48+i*3,-px+100-i*3,yc0+20+i*3,yc0+52-i*3,2.4)),zc+2.22,zc+2.36))),'copper']]);
  S('xb-cover-screw','בורג מכסה האלקטרוניקה (מבפנים)','Electronics cover screw, from inside','M3*4',[[-4,yc0+18],[x1-10,yc0+18]].map(([x,y])=>[[x,y,pz],[0,0,1]]),{parent:'back-panel',head:'pan'});
  P('xb-cover-post','עמודון מכסה האלקטרוניקה','Electronics cover standoff',{d:[0,0,1],k:58,basis:'est'},[tube('z',0,0,3.4,1.5,zc+1.35,zF-.02,12),'zinc'],[T(-4,yc0+18,0),T(x1-10,yc0+18,0)]);
}
// Buddy3D camera: held by a magnet in the front left corner, above the CoreXY plate
export function camera(G,o={}){ const {X,zf,py}=G, s=[(o.src||{}).cam||'cam']; ctx({asm:'panels',step:o.st||15,src:s});
  const M=mat(T(-X+52,py+62,zf-40),RY(-.62),RX(-.34)); // local -Z looks at the bed
  P('cam-body','מצלמת Buddy3D: גוף','Buddy3D camera body',{d:[.5,.6,0],k:60},[soft('z',rect(-19,19,-15,15,6,20),-9,9,3,3).subtract(U(rbox(-16.6,16.6,-12.6,12.6,-7,10.4,4,0,'z'),cyl('z',0,1,7.2,-12,-5,28))),'pblack'],[M]);
  P('cam-lens','מצלמה: עדשה','Camera lens',{d:[.5,.6,-.6],k:62,basis:'est'},[[tube('z',0,1,7.1,5,-11.4,-4.6,28),'black'],[cone('z',0,1,4.9,3.2,-10.4,-8.8,24),'glass']],[M]);
  P('cam-board','מצלמה: לוח','Camera board',{d:[.5,.6,.4],k:61,basis:'est'},pcb(31,23,{chips:[[-8,2,9,9,1.4],[8,-4,5,5,1.2]],conns:[[8,7,8,5,4]],fill:12}),[mat(M,T(0,0,0),RX(PI/2))]);
  P('cam-back','מצלמה: גב','Camera rear cover',{d:[.5,.6,.8],k:64},[ext('z',rect(-16.4,16.4,-12.4,12.4,4),7,8.95),'pblack'],[M]);
  P('cam-magnet','מגנט המצלמה','Camera magnet',{d:[.5,.6,.8],k:63,basis:'photo'},[cyl('z',0,0,7,4.4,6.9,24,.3),'magnet'],[M]);
  P('cam-antenna','אנטנת המצלמה','Camera antenna',{d:[.3,.8,0],k:66,basis:'photo'},[path([[-X+66,py+76,zf-46],[-X+70,py+92,zf-60],[-X+60,py+84,zf-86]],.8,{n:6}),'black']);
  P('cam-cable','כבל USB-C של המצלמה','Camera USB-C cable',{d:[-.4,-.6,0],k:68},[[path([[-X+48,py+48,zf-40],[-X+34,py+30,zf-46],[-X+19,py+8,zf-60],[-X+18,py-12,zf-90],[-X+17,py-14,60],[-X+17,py-14,-60],[-X+18,py-14,G.zb+60],[-X+30,py-18,G.zb+40]],1.7,{n:8}),'black']]);
}
