// CORE One: back panel with its pocket, power supply, xBuddy electronics, chamber fans, covers
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { pcb,fan,loc,cable } from '../../engine/std.mjs';
import { rivet,at,both,mx,sqNut,louv,env } from './g.mjs';
const PI=Math.PI;
// grommet: axis Z, groove centred at 0
export const grom=(R,r)=>[[U(tube('z',0,0,R+1.6,r,-3,-.8,24),tube('z',0,0,R+1.6,r,.8,3,24),tube('z',0,0,R-.1,r,-.81,.81,24)),'rubber']];
export function rear(G,o={}){ const {X,zb,H:H0,base:by,pocketX:px,pocketY:pY,pz,py}=G, SR=o.src||{}, s=[SR.back||'back'];
  const zp=zb+1.55, zq=zp+1.5, y0=by+10, xw=[px-3,px-113], fy=o.fanY||(py+H0-30)/2+2; // back sheet between zp and zq
  asm('rear','גב ואלקטרוניקה'); ctx({asm:'rear',step:4,src:s});
  let sheet=ext('z',rect(-X+23.5,X-23.5,by+.1,H0-31),zp,zq).subtract(box(-px,px,y0,pY,zb,zb+9));
  const poc=box(-px-1.3,px+1.3,y0-1.3,pY+1.3,zp,pz).subtract(box(-px,px,y0,pY,zp-1,pz-1.3)); sheet=sheet.add(poc);
  const fx=[-32,32], hex=(x)=>U([...Array(7)].flatMap((_,i)=>[...Array(7)].map((_,j)=>[ (i-3)*8+(j%2?4:0), (j-3)*7])).filter(([a,b])=>Math.hypot(a,b)<26).map(([a,b])=>cyl('z',x+a,fy+b,3.7,zb,zb+6,6)));
  sheet=sheet.subtract(U(...fx.map(hex),
    ext('z',stad([-X+58,pY+38],[-X+58,pY+62],8),zb,zb+8),ext('z',stad([X-58,pY+38],[X-58,pY+62],8),zb,zb+8), // cable holes, upper corners
    cyl('z',0,pY-30,7.7,pz-4,pz+4,20),cyl('z',-52,pY-40,6.6,pz-4,pz+4,18),ext('z',stad([-18,y0+30],[-18,y0+52],6.6),pz-4,pz+4),
    ...[-120,-90,90,120].map(x=>cyl('z',x,H0-60,2.4,zb,zb+6,10))));
  P('back-panel','הפנל האחורי','Back panel',{d:[0,0,0],k:0},[sheet,'powder']);
  if(o.fix) o.fix({zb,by,X,py,H0}); else P('back-rivet','ניט ניילון בפנל האחורי','Nylon rivet, back panel',{d:[0,0,-1],k:30},rivet(),at([[by+30,1],[by+110,1],[by+200,1],[by+290,1],[py+40,1]].flatMap(([y,k])=>[[[X-28,y,zb-.05],[0,0,-1]],[[-X+28,y,zb-.05],[0,0,-1]]]).concat([[[0,by+5,zb+1.45],[0,0,-1]]])));
  if(!o.fix) S('back-selftap','בורג עצמי קודח בפנל האחורי','Self-tapping screw 2.9x6.5','M2.9*6.5',[[[40,by+5,zp],[0,0,-1]]],{parent:'back-panel',head:'pan'});
  P('gr-big','גומיית מעבר 19/16','Grommet 19/16',{d:[0,0,1],k:20},grom(8,6),[T(-X+58,pY+62,zp+.75),T(X-58,pY+62,zp+.75)]);
  P('gr-small','גומיית מעבר 13.5/10','Grommet 13.5/10',{d:[0,0,1],k:20},grom(6.6,5),[T(-52,pY-40,pz-.65),T(-18,y0+52,pz-.65)]);
  P('gr-plug','פקק איטום 15.5','Sealing plug 15.5 mm',{d:[0,0,1],k:20},[[cyl('z',0,pY-30,9.4,pz+.02,pz+1.6,24,.4).add(cyl('z',0,pY-30,7.6,pz-2.6,pz+.1,20,.5)),'rubber']]);
  // ---- power supply: open to +Z side it leans on the pocket floor
  ctx({asm:'rear',step:3,src:s});
  const pw=o.psuW||108, ph=o.psuH||215, pd=44, x1=px-2, x0=x1-pw, yb=pY-10-ph, zF=pz-1.35, zB=zF-pd, cx=(x0+x1)/2;
  P('psu','ספק כוח: מארז','PSU 240 W 24 V: case',{d:[0,0,-1],k:4},[box(x0,x1,yb,yb+ph,zB,zF).subtract(U(box(x0+1.3,x1-1.3,yb-1,yb+ph-1.3,zB+1.3,zF-1.3),louv(cx-24,yb+44,17,9.4,38,4,zB-1,zB+3),louv(cx+24,yb+44,17,9.4,38,4,zB-1,zB+3),box(x0-1,x1+1,yb-1,yb+17,zB-1,zB+30))),'black']);
  P('psu-board','ספק כוח: מעגל','PSU board',{d:[0,-1,0],k:6,basis:'est'},pcb(pw-6,ph-8,{caps:[[-32,-70,9,28],[-10,-70,9,28],[34,30,6,20],[34,46,6,20],[34,62,6,20]],tall:[[-8,-12,44,46,28],[-24,48,30,30,22]],chips:[[36,-34,6,40,24],[-44,10,6,50,24]],fill:22}),[mat(T(cx,yb+ph/2+3,zF-5.4),RX(-PI/2),RY(PI))]);
  P('psu-terminal','ספק כוח: מהדקים','PSU terminal block',{d:[0,-1,0],k:8},[[box(cx-32,cx+32,yb+2,yb+15,zF-22,zF-7).subtract(U([...Array(4)].map((_,i)=>box(cx-29+i*15,cx-17+i*15,yb+1,yb+12,zF-25,zF-13)))),'black']]);
  S('psu-term-screw','בורג מהדק בספק','PSU terminal screw','M4*8',[...Array(4)].map((_,i)=>[[cx-23+i*15,yb+7,zF-13],[0,0,-1]]),{parent:'psu-terminal',specBasis:'est',head:'pan',m:'zinc'});
  P('psu-inlet','שקע חשמל ומתג','Mains inlet and switch',{d:[1,0,0],k:9,basis:'photo'},[[rbox(cx-6,cx+34,yb-24,yb+.0,zF-34,zF-8,2,.4).subtract(U(box(cx-2,cx+20,yb-20,yb-4,zF-36,zF-18))),'black'],[rbox(cx+22,cx+31,yb-20,yb-4,zF-36,zF-34.05,1,.2,'z'),'red']]);
  S('psu-side-screw','בורג הספק לדופן','PSU side screw','M4*6',[[[px+1.3,yb+60,zF-22],[1,0,0]],[[px+1.3,yb+ph-40,zF-22],[1,0,0]]],{parent:'psu',head:'pan',m:'zinc'});
  S('psu-back-screw','בורג הספק והקופסה לגב','PSU and xBuddy box to back panel','M3*4',[[[cx,yb+ph-30,pz],[0,0,1]],[[-px+60,yb+ph-30,pz],[0,0,1]]],{parent:'psu',head:'pan'});
  // ---- xBuddy box and its boards
  const bx0=-px+2, bx1=bx0+(o.boxW||112), by0=pY-10-(o.boxH||236), by1=pY-10, bc=(bx0+bx1)/2, zbx=pz-1.35;
  P('xb-box','קופסת xBuddy','xBuddy box',{d:[0,0,-1],k:4},[box(bx0,bx1,by0,by1,zbx-44,zbx).subtract(U(box(bx0+1.4,bx1-1.4,by0+1.4,by1-1.4,zbx-46,zbx-1.4),cyl('y',bc-20,zbx-24,8,by1-4,by1+4,20),cyl('y',bc+20,zbx-24,8,by1-4,by1+4,20),box(bx0-2,bx0+4,by0+34,by0+120,zbx-34,zbx-10),...[0,1,2,3,4,5].map(i=>box(bx1-8,bx1-4,by0+16+i*36,by0+22+i*36,zbx-4,zbx+3)))),'powder']);
  P('xb-grommet','גומיית מעבר 19/16 בקופסה','Grommet 19/16, xBuddy box',{d:[0,1,0],k:12},grom(8,6),[mat(T(bc-20,by1-.7,zbx-24),RX(PI/2)),mat(T(bc+20,by1-.7,zbx-24),RX(PI/2))]);
  const M1=mat(T(bc-3,by0+76,zbx-8.5),RX(-PI/2),RY(PI)), h1=[[-44,-62],[44,-62],[-44,0],[44,0],[-44,62]]; // board faces the rear (-Z)
  P('xbuddy','לוח הבקרה xBuddy','xBuddy board',{d:[0,0,-1],k:10},pcb(98,136,{blacks:[[-41,36,14,20,14],[-42,8,12,16,12]],conns:[[-26,-60,10,7,6],[-13,-60,10,7,6],[0,-60,10,7,6],[13,-60,10,7,6],[26,-60,10,7,6],[42,-40,7,12,6],[42,-22,7,12,6],[42,20,7,14,6]],chips:[[0,-4,15,15,1.6],[-20,-36,6,6,1.2],[-6,-36,6,6,1.2],[8,-36,6,6,1.2],[22,-36,6,6,1.2],[18,24,9,9,1.4]],caps:[[-18,18,5,12],[-6,34,5,12],[8,34,5,12]],tall:[[-24,56,12,14,10],[-9,56,12,14,10],[6,56,12,14,10],[21,56,12,14,10]],holes:h1,fill:42}),[M1]);
  S('xbuddy-screw','בורג לוח xBuddy','xBuddy board screw','M3*6',loc(M1,h1.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'xbuddy',m:'zinc'});
  const M2=mat(T(bc-3,by0+186,zbx-8.5),RX(-PI/2),RY(PI)), h2=[[-40,-24],[40,-24],[-40,24],[40,24]];
  P('xb-ext','לוח ההרחבה xBuddy','xBuddy extension board',{d:[0,0,-1],k:10},pcb(92,58,{conns:[[-26,-22,10,7,6],[-12,-22,10,7,6],[2,-22,10,7,6],[16,-22,10,7,6],[28,-22,10,7,6],[-22,20,14,8,6],[0,20,14,8,6],[22,20,14,8,6]],chips:[[0,0,9,9,1.4],[-22,0,6,6,1.2]],caps:[[24,2,4,9]],holes:h2,fill:22}),[M2]);
  S('xb-ext-screw','בורג לוח ההרחבה','Extension board screw','M3*6',loc(M2,h2.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'xb-ext',m:'zinc'});
  P('xb-standoff','עמודון ללוח','Board standoff',{d:[0,0,1],k:9,basis:'photo'},[tube('z',0,0,3,1.4,zbx-8.48,zbx-1.42,12),'zinc'],[...loc(M1,h1.map(([x,z])=>[[x,0,z],[0,1,0]])),...loc(M2,h2.map(([x,z])=>[[x,0,z],[0,1,0]]))].map(([p])=>T(p[0],p[1],0)));
  P('thermal-pad','רפידה תרמית','Thermal pad',{d:[0,0,1],k:7},[[U(box(bc-23,bc+17,by0+96,by0+108,zbx-8.45,zbx-6.3),box(bc-33,bc-21,by0+60,by0+72,zbx-8.45,zbx-6.3),box(bc+10,bc+22,by0+60,by0+72,zbx-8.45,zbx-6.3)),'blue']]);
  P('wifi','מודול Wi-Fi','ESP Wi-Fi module',{d:[-1,0,0],k:16},pcb(18,28,{tall:[[0,-4,14,16,3]],conns:[[0,11,12,4,5]],fill:3}),[mat(T(bx0+7,by0+176,zbx-26),RZ(-PI/2))]);
  P('wifi-cover','מכסה Wi-Fi','Wi-Fi cover',{d:[-1,0,-.3],k:18},[soft('x',rect(zbx-42,zbx-12,by0+158,by0+196,4,20),bx0+1.5,bx0+17,0,3).subtract(rbox(bx0,bx0+15,by0+160,by0+194,zbx-40,zbx-14,2,0,'x')),'pblack']);
  S('wifi-screw','בורג מכסה Wi-Fi','Wi-Fi cover screw','M3*12',[[[bx0+17,by0+190,zbx-38],[1,0,0]]],{parent:'wifi-cover',m:'zinc'});
  S('xb-side-screw','בורג קופסת xBuddy לדופן','xBuddy box side screw','M3*6',[[[-px-1.3,by0+40,zbx-30],[-1,0,0]],[[-px-1.3,by1-26,zbx-30],[-1,0,0]]],{parent:'xb-box',m:'zinc'});
  P('xb-ziptie','אזיקון בקופסת xBuddy','Zip tie, xBuddy box',{d:[0,0,-1],k:22},[tube('y',0,0,5.6,4.8,-1.3,1.3,14).add(box(-2,2,-1.8,1.8,-8.6,-5)),'black'],[19,55,127,163].map(y=>T(bx1-8,by0+y,zbx-14)));
  P('power-cable-red','כבלי מתח חיוביים','xBuddy power cables, positive',{d:[0,-1,0],k:30},[U(path([[cx-23,yb+3,zF-16],[cx-26,yb-12,zF-18],[18,by0+2,zF-14],[bc+34,by0+8,zF-20]],1.7,{n:6}),path([[cx-8,yb+3,zF-16],[cx-12,yb-16,zF-20],[14,by0-4,zF-18],[bc+18,by0+8,zF-20]],1.7,{n:6})),'red']);
  P('power-cable-black','כבלי מתח שליליים','xBuddy power cables, negative',{d:[0,-1,0],k:31},[U(path([[cx+7,yb+3,zF-16],[cx+2,yb-20,zF-24],[12,by0-8,zF-24],[bc+4,by0+8,zF-20]],1.7,{n:6}),path([[cx+22,yb+3,zF-16],[cx+8,yb-24,zF-28],[10,by0-12,zF-28],[bc-10,by0+8,zF-20]],1.7,{n:6})),'black']);
  P('panic-cable','כבל זיהוי נפילת מתח','Power panic cable',{d:[0,-1,0],k:33},[path([[cx+34,yb+6,zF-16],[cx+20,yb-22,zF-34],[0,by0-6,zF-34],[bc+30,by0+6,zF-30],[bc+44,by0+20,zF-18]],1,{n:6}),'wire']);
  S('terminal-632','בורג מהדק 6-32','6-32 power terminal screw','M3.5*6',[34,18,4,-10].map(d=>[[bc+d,by0+20,zbx-20.2],[0,0,-1]]),{parent:'xbuddy',head:'pan',m:'zinc',note:'בורג אינצ׳י 6-32, מוצג כ-3.5 מ״מ'});
  P('cable-cover','כיסוי כבלי הספק','PSU cable cover',{d:[0,0,-1],k:36},[rbox(bx1+1,x0-1,yb-30,yb-14,zF-42,zF-1,3,.5,'z').subtract(U(rbox(bx1-3,x0+3,yb-27.6,yb-12,zF-40,zF,2,0,'z'))),'pblack']);
  S('cable-cover-screw','בורג כיסוי כבלי הספק','PSU cable cover screw','M3*10',[[[bx1+7,yb-24,zF-42],[0,0,-1]],[[x0-7,yb-24,zF-42],[0,0,-1]]],{parent:'cable-cover',head:'pan'});
  P('cable-cover-nut','אום M3nS של כיסוי הכבלים','M3nS nut, cable cover',{d:[0,0,1],k:37},sqNut(),[mat(T(bx1+7,yb-24,zF-34),RX(PI/2)),mat(T(x0-7,yb-24,zF-34),RX(PI/2))]);
  P('psu-cover','מכסה חיבורי הספק','PSU cover',{d:[0,-.3,-1],k:40},[rbox(x0,x1,yb-28,yb+16,zB,zF-.1,2,.5,'z').subtract(U(box(x0+2,x1-2,yb-26,yb+18,zB+2,zF+1),box(cx-7,cx+35,yb-30,yb-2,zF-37,zF+1))),'pblack']);
  S('psu-cover-screw','בורג מכסה הספק','PSU cover screw','M3*10',[[[x0+7,yb+10,zB],[0,0,-1]],[[x1-7,yb+10,zB],[0,0,-1]]],{parent:'psu-cover',m:'zinc'});
  S('fe-xb-screw','בורג הארקה בלוח','Earth cable screw on the xBuddy','M3*6',[[[bc-47+3,by0+22,zbx-10.1],[0,0,-1]]],{parent:'xbuddy',m:'zinc'});
  P('fe-washer','דסקית M3w של ההארקה','M3w washer',{d:[0,0,-1],k:12},[tube('z',bc-47+3,by0+22,3.4,1.6,zbx-10.7,zbx-10.12,14),'zinc']);
  // ---- chamber fans
  ctx({asm:'rear',step:4,src:s});
  fx.forEach((x,i)=>fan('chamber-fan-'+'lr'[i],['מאוורר תא שמאלי','מאוורר תא ימני'][i],'Chamber cooling fan',{asm:'rear',step:4,src:s,d:[0,0,1],k:20},mat(T(x,fy,zq+.05),RX(PI/2)),{size:60,th:25,blades:9}));
  const gz=zq+25.1; const hx=[]; for(let i=0;i<14;i++) for(let j=0;j<6;j++){ const x=-61+i*9.4+(j%2?4.7:0),y=fy-20+j*8.1; if(Math.abs(x)<60&&!(Math.abs(Math.abs(x)-32)>21&&Math.abs(y-fy)>19)) hx.push(circ(x,y,4,6)); }
  P('fan-grid','סבכת המאווררים','Fan grid',{d:[0,0,1],k:30},[ext('z',rect(-64,64,fy-30,fy+30,4).add(rect(-9,9,fy-37,fy-29,2)).subtract(CrossSection.union(hx)),gz,gz+2.4),'pblack']);
  S('fan-screw','בורג מאווררי התא','Chamber fan screw','M3*30',[[-56.6,-24.6],[-7.4,24.6],[7.4,-24.6],[56.6,24.6]].map(([x,y])=>[[x,fy+y,gz+2.4],[0,0,1]]),{parent:'fan-grid',m:'zinc'});
  P('chamber-ntc','חיישן טמפרטורת התא','Chamber thermistor',{d:[0,0,1],k:34},[[cyl('y',0,gz+5,1.7,fy-46,fy-34,10,.4),'steel'],[path([[0,fy-34,gz+5],[4,fy-22,gz+4],[30,fy-34,gz-6],[80,fy-20,gz-14],[X-60,pY+58,zq+8]],.9,{n:6}),'black']]);
  P('fan-ziptie','אזיקון חיישן התא','Zip tie, thermistor',{d:[0,0,1],k:36},[tube('y',0,gz+5,3.2,2.3,fy-35.4,fy-32.6,12).add(box(-1.6,1.6,fy-35.4,fy-32.6,gz+8,gz+11)),'black']);
  // ---- covers seen from behind
  ctx({asm:'rear',step:13,src:[SR.body||'body']});
  const zc=zb+2, lx=(x,y0,n)=>U(louv(x-23,y0,n,9.4,38,4,zc-1,zc+3),louv(x+23,y0,n,9.4,38,4,zc-1,zc+3));
  P('xb-cover','מכסה מחורץ של האלקטרוניקה','xBuddy cover',{d:[0,0,-1],k:50},[box(bx0-1,bx1+1,by0-24,by1+2,zc,zc+1.2).add(U(box(bx0-1,bx0+.2,by0-24,by1+2,zc,zbx-44.1),box(bx1-.2,bx1+1,by0-24,by1+2,zc,zbx-44.1))).subtract(lx(bc,by0+34,18)),'powder']);
  S('xb-cover-screw','בורג מכסה האלקטרוניקה','xBuddy cover screw','M3*4',[0,1,2].flatMap(i=>[[[bx0+6,by0-16+i*124,zc],[0,0,-1]],[[bx1-6,by0-16+i*124,zc],[0,0,-1]]]),{parent:'xb-cover',head:'pan'});
  P('back-cover','מכסה אחורי מרכזי','Rear sheet cover',{d:[0,0,-1],k:52},[U(box(bx1+2,x0-2,y0+2,pY-1,zc,zc+1.2),box(bx1+2,bx1+3.2,y0+2,pY-1,zc,zc+30),box(x0-3.2,x0-2,y0+2,pY-1,zc,zc+30),box(bx1+2,x0-2,pY-2.2,pY-1,zc,zc+20)).subtract(U(cyl('z',(bx1+x0)/2,pY-14,8,zc-1,zc+3,20))),'powder']);
  P('psu-front','לוחית מחורצת מול הספק','PSU louvre plate',{d:[0,0,-1],k:51,basis:'photo'},[box(x0-1,x1,y0+2,pY-1,zc,zc+1.2).subtract(U(lx(cx,y0+90,20),box(cx-7,cx+35,yb-26,yb-1,zc-1,zc+3))),'powder']);
  S('back-cover-screw','בורג המכסה האחורי (מבפנים)','Rear cover screw, from inside','M3*4',[[[bx1+14,pY-60,pz],[0,0,1]],[[x0-14,pY-60,pz],[0,0,1]]],{parent:'back-panel',head:'pan'});
  P('back-cover-post','עמודון המכסה האחורי','Rear cover standoff',{d:[0,0,1],k:49,basis:'est'},[tube('z',0,0,3.4,1.5,zc+1.25,pz-1.35,12),'zinc'],[T(bx1+14,pY-60,0),T(x0-14,pY-60,0)]);
  // NFC antenna behind the electronics cover (it reads filament tags and phones)
  P('nfc-cover','מכסה תיבת החשמל עם אנטנת NFC','Electronics box cover with NFC coil',{d:[0,0,-1],k:44},[[box(bx0+3,bx1-3,by1-60,by1-4,zbx-46.4,zbx-44.4).subtract(U(cyl('z',bx0+9,by1-10,1.7,zb,pz,10),cyl('z',bx1-9,by1-10,1.7,zb,pz,10))),'pblack'],[U([0,1,2].map(i=>ext('z',rect(bc-26+i*3,bc+26-i*3,by1-54+i*3,by1-16-i*3,4,8).subtract(rect(bc-25+i*3,bc+25-i*3,by1-53+i*3,by1-17-i*3,3.4,8)),zbx-47,zbx-46.42))),'copper']]);
  S('nfc-screw','בורג מכסה תיבת החשמל','Electronics box cover screw','M3*10',[[[bx0+9,by1-10,zbx-46.4],[0,0,-1]],[[bx1-9,by1-10,zbx-46.4],[0,0,-1]]],{parent:'nfc-cover',m:'zinc'});
}
