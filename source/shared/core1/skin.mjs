// CORE One: side trays, clear covers, door, display
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,spring,grid,sph,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { pcb,loc } from '../../engine/std.mjs';
import { rivet,at,both,mx,sqNut,nyloc,word } from './g.mjs';
const PI=Math.PI, X2=(a,p,q)=>[Math.min(a*p,a*q),Math.max(a*p,a*q)];
// sheet-metal side tray; a = side
export const tray=(G,a,o={})=>{ const {X,zb,zf,base:by,py,tray:D}=G, xf=X-1.6, y0=by+14,y1=py-8,z0=zb+38,z1=zf-42, m=o.mouth||[z0,z1,y0,y1], f=o.floor||[zb+54,zf-80,by+22,py-58]; const pr=(i)=>H(box(...X2(a,xf-.01,xf+(i?6:0)),m[2]+i,m[3]-i,m[0]+i,m[1]-i),box(...X2(a,X-D-(i?0:1.2),X-D+.1),f[2]+i,f[3]-i,f[0]+i,f[1]-i));
  let g=box(...X2(a,xf-1.2,xf),by+1.2,py+10,zb+23.5,zf-23.5).add(pr(0)).subtract(pr(1.2)); return g; };
export const sideRivets=(G)=>{ const {X,zb,zf,base:by,py}=G,L=[]; for(const y of G.rivY||[by+34,by+120,by+210,by+300]) for(const z of [zb+29,zf-29]) L.push([y,z]); for(const z of [zb+90,(zb+zf)/2,zf-90]) L.push([py+3,z]); return L; };
export function sides(G,o={}){ const {X,zb,zf,base:by,py,H:H0,tray:D}=G, SR=o.src||{}, s=[SR.body||'body'], zc=(zb+zf)/2-6;
  asm('panels','פנלים וידיות'); ctx({asm:'panels',step:o.sP||13,src:s}); const pm=o.panelMat||'powder';
  P('side-l','פנל צד שמאלי','Side panel, left',{d:[-1,0,0],k:10},[tray(G,-1,o),pm]); P('side-r','פנל צד ימני עם שקע לגליל','Side panel, right',{d:[1,0,0],k:10},[tray(G,1,o),pm]);
  P('side-rivet','ניט ניילון של פנל הצד','Nylon rivet, side panel',{d:[1,0,0],k:20,local:false},rivet(),at([-1,1].flatMap(a=>sideRivets(G).filter(o.rivets||(()=>true)).map(([y,z])=>[[a*X,y,z],[a,0,0]]))));
  // bottom fixings of each side are three rivets, counted in the 11
  const hd=(a)=>{ const y1=py-9.6; return H(box(...X2(a,X-3,X-10),y1-14,y1-1,zc-62,zc+62),box(...X2(a,X-34,X-36),y1-37,y1-35.4,zc-54,zc+54)).subtract(H(box(...X2(a,X+2,X-13),y1-17,y1-4.4,zc-59,zc+59).subtract(box(...X2(a,X-2,X-5.4),y1-20,y1,zc-70,zc+70)),box(...X2(a,X-31,X-34),y1-42,y1-37.6,zc-51,zc+51))); };
  const hm=o.handleMat||'porange'; P('handle-l','ידית נשיאה שמאלית','Handle, left',{d:[-1,-.2,0],k:30},[hd(-1),hm]); P('handle-r','ידית נשיאה ימנית','Handle, right',{d:[1,-.2,0],k:30},[o.handleRing?hd(1).add(tube('y',X-8,zc,12,9,py-24,py-18,28).intersect(box(X-9,X+9,0,900,zc-20,zc+20))):hd(1),hm]);
  S('handle-l-screw','בורג ידית שמאלית','Left handle screw','M3*5',[-40,40].map(z=>[[-X+18,py-30,zc+z],[-.3,-1,0]]),{parent:'handle-l',head:'pan'});
  S('handle-r-screw','בורג ידית ימנית','Right handle screw','M3*8',[-40,40].map(z=>[[X-18,py-30,zc+z],[.3,-1,0]]),{parent:'handle-r',head:'pan'});
  if(!o.noSpool) (o.spool||spoolHolder)(G,o,s);
  // side filament sensor, inside the chamber behind the right handle
  if(!o.noSensor){ const sx=X-13, sz=-4, y0=py-46; ctx({asm:'panels',step:o.sN||14,src:s});
    P('sfs-base','חיישן פילמנט צדדי: בסיס','Side filament sensor: base',{d:[-1,.2,0],k:14},[rbox(sx-9,sx+9,y0,py-6,sz-17,sz-6,2,.5,'z').add(rbox(sx-9,sx+9,y0,py-6,sz-6.2,sz+3,2,0,'z')).subtract(U(cyl('y',sx,sz,2.1,0,900,14),rbox(sx-7,sx+7,y0+10,py-18,sz-3,sz+9,1,0,'z'))),'pblack']);
    P('sfs-cover','חיישן פילמנט צדדי: מכסה','Side filament sensor: cover',{d:[-1,.2,.6],k:22},[rbox(sx-9,sx+9,y0,py-6,sz+3.02,sz+8,2,.8,'z'),'pblack']);
    P('sfs-lever','מנוף החיישן','Sensor lever',{d:[-1,0,.6],k:18},[rbox(sx+1.5,sx+5.5,y0+12,py-20,sz-2.6,sz+2.6,1,.2,'z'),'porange']);
    P('sfs-ball','כדור פלדה 7 מ״מ','Steel ball 7 mm',{d:[-1,0,.6],k:16},[sph(sx-3,y0+18,sz,3.4,16),'zinc']);
    P('sfs-magnet','מגנט 10x6x2','Magnet 10x6x2',{d:[-1,0,.6],k:19},[box(-1,1,-5,5,-3,3),'magnet'],[T(sx-5.6,y0+14,sz-.4),T(sx+6.4,y0+14,sz-.4)].slice(0,2));
    P('sfs-board','לוח חיישן אינפרא אדום','IR sensor board',{d:[-1,0,-.5],k:20},pcb(14,20,{chips:[[0,4,4,5,3]],conns:[[0,-6,9,5,4]],fill:3}),[mat(T(sx-1,py-26,sz-17.05),RX(-PI/2))]);
    P('collet','קולט לצינור PTFE','PTFE collet',{d:[0,1,0],k:24},[tube('y',0,0,3.6,2.1,0,3,16).add(tube('y',0,0,2.9,2.1,-6,.1,16)).subtract(box(-.4,.4,-7,-2,-5,5)),'black'],[T(sx,py-6,sz),mat(T(sx,y0,sz),RX(PI))]);
    S('sfs-screw-a','בורג חיישן M3x10','Side sensor screw M3x10','M3*10',[[[sx-6.6,y0+4,sz+8],[0,0,1]]],{parent:'sfs-cover',m:'zinc'});
    S('sfs-screw-b','בורג חיישן M3x8','Side sensor screw M3x8','M3*8',[[[sx+6.6,y0+4,sz+8],[0,0,1]],[[sx-6.6,py-10,sz+8],[0,0,1]]],{parent:'sfs-cover',m:'zinc'});
    S('sfs-board-screw','בורג לוח החיישן','Sensor board screw','M2*8',[[[sx+3.6,py-18,sz-18.7],[0,0,-1]]],{parent:'sfs-board',m:'zinc'});
    P('sfs-nut','אום M3nS בחיישן','M3nS nut, side sensor',{d:[-1,0,-.5],k:15},sqNut(),[mat(T(sx-6.6,y0+4,sz-14),RX(PI/2)),mat(T(sx+6.6,y0+4,sz-14),RX(PI/2))]);
    P('side-ptfe','צינור PTFE 45 מ״מ','PTFE tube 45 mm',{d:[1,-.3,0],k:32},[tube('y',sx-4,sz+2,2,1.05,y0-34,y0-3,12),'ptfe']); }
  // smoked covers around the motion system
  if(!o.noSideClear){ ctx({asm:'panels',step:o.sN||14,src:s});
    const cl=(a)=>box(...X2(a,X-4.6,X-1.62),py+11,H0-31.5,zb+24,zf-24).subtract(U([zb+60,zc,zf-60].map(z=>cyl('x',H0-37,z,2.2,-X-5,X+5,10))));
    P('clear-l','כיסוי שקוף שמאלי','Clear side cover, left',{d:[-1,.2,0],k:40},[cl(-1),'smoke']); P('clear-r','כיסוי שקוף ימני','Clear side cover, right',{d:[1,.2,0],k:40},[cl(1),'smoke']);
    P('clear-rivet','ניט של הכיסוי השקוף','Clear cover rivet',{d:[1,0,0],k:44},rivet(),at([-1,1].flatMap(a=>[[py+26,zb+28],[H0-46,zb+28],[py+26,zf-28],[H0-46,zf-28],[H0-22,zc],...(o.clr||[])].map(([y,z])=>[[a*X,y,z],[a,0,0]])))); }
}
export function spoolHolder(G,o,s){ const {X,base:by,py,tray:D,zb,zf}=G, y=o.spoolY||(by+py)/2-14, z=o.spoolZ||(zb+zf)/2-16, x0=X-D+.05;
  const t=cyl('x',y,z,17,x0,x0+66,40).add(cham('x',circ(z,y,22,44),x0+66,x0+72,1.6)).add(cyl('x',y,z,21,x0,x0+4,40)).subtract(U(cyl('x',y,z,14.6,x0+3,x0+69.6,36)));
  P('spool-holder','מחזיק גליל','Spool holder',{d:[1,0,0],k:34},[t,'porange']);
  S('spool-holder-screw','בורג מחזיק הגליל (מבפנים)','Spool holder screw, from inside','M3*8',[[-11,-11],[11,-11],[11,11],[-11,11]].map(([a,b])=>[[x0-1.25,y+a,z+b],[-1,0,0]]),{parent:'side-r',head:'pan'}); }
// flat smoked top cover with a sliding vent
export function topClear(G,o={}){ const {X,zb,zf,H:H0}=G, s=[(o.src||{}).body||'body'], y1=H0-1.55, st=o.sTop||14; ctx({asm:'panels',step:st,src:s});
  const vz=zf-66, sl=(dx=0)=>U([-1,1].flatMap(r=>[...Array(17)].map((_,i)=>ext('y',stad([-120+i*15+dx,vz+r*11-7],[-120+i*15+dx,vz+r*11+7],2.6,10),0,H0+9))));
  P('top-clear','מכסה עליון שקוף','Clear top cover',{d:[0,1,0],k:50},[box(-X+24,X-24,y1-3.2,y1-.05,zb+24,zf-24).subtract(sl()),'smoke']);
  P('vent-slide','כיסוי פתחי אוורור נע','Sliding vent cover',{d:[0,-1,0],k:52},[box(-136,136,y1-6.2,y1-3.25,vz-26,vz+26).subtract(U(sl(7.5),...[-100,0,100].map(x=>ext('y',stad([x-5,vz],[x+5,vz],1.7),0,H0)))),'smokeblack']);
  P('vent-insert','תותב כיסוי האוורור','Vent cover insert',{d:[0,1,0],k:54},[[cyl('y',0,vz,5,y1-.03,y1+2,20,.6).subtract(cyl('y',0,vz,1.6,0,H0+9,10)),'porange']],[-100,0,100].map(x=>T(x,0,0)));
  S('vent-screw','בורג כיסוי האוורור','Vent cover screw','M3*10',[-100,0,100].map(x=>[[x,y1+2,vz],[0,1,0]]),{parent:'vent-insert',head:'pan'});
  P('vent-nut','אום M3nN של כיסוי האוורור','M3nN nut, vent cover',{d:[0,-1,0],k:55},nyloc(),[-100,0,100].map(x=>mat(T(x,y1-6.25,vz),RX(PI))));
  P('top-clear-rivet','ניט של המכסה העליון','Top cover rivet',{d:[0,1,0],k:56},rivet(),at([-1,1].flatMap(a=>[zb+70,zf-110].map(z=>[[a*(X-28),H0,z],[0,1,0]])))); }
// ---- front: seals, magnets, hinges, door, display
export function front(G,o={}){ const {X,zb,zf,base:by,H:H0,py}=G, SR=o.src||{}, s=[SR.trim||'trim'], sD=o.sD||14, z0=zf+1.6;
  asm('front','דלת ומסך'); ctx({asm:'front',step:sD,src:s}); const xo=X-23, yd0=by+1, yd1=H0-23.5;
  P('seal-side','רצועת איטום ארוכה','Door seal, long',{d:[0,0,1],k:4},[rbox(-3,3,yd0+6,yd1-10,zf+.03,zf+1.5,.7,.2),'foam'],[T(-X+36.5,0,0),T(X-36.5,0,0)]);
  P('seal-top','רצועת איטום קצרה','Door seal, short',{d:[0,0,1],k:4},[box(-X+42,X-42,H0-30,H0-25,zf+.03,zf+1.5),'foam']);
  const hy=[by+72,H0-185];
  P('magnet-holder','תושבת מגנט הדלת','Door magnet holder',{d:[0,0,-1],k:6},[rbox(-14,14,-9,9,zf-8,zf-1.55,1.5,.3,'z').subtract(rbox(-10.2,10.2,-3.2,3.2,zf-3.8,zf,.4,0,'z')),'pblack'],[mat(T(X-27.5+7,by+130,0),RZ(PI/2)),mat(T(X-27.5+7,H0-150,0),RZ(PI/2))].map(m=>mat(T(-9,0,0),m)));
  P('door-magnet','מגנט 20x6x2','Magnet 20x6x2',{d:[0,0,1],k:7},[rbox(-10,10,-3,3,zf-3.7,zf-1.6,.4,0,'z'),'zinc'],[by+130,H0-150].map(y=>mat(T(X-29.5,y,0),RZ(PI/2))));
  P('magnet-nut','אום M3nS בתושבת המגנט','M3nS nut, magnet holder',{d:[0,0,-1],k:7},sqNut(),[by+142,H0-138].map(y=>mat(T(X-29.5,y,zf-6),RX(PI/2))));
  S('magnet-screw','בורג תושבת המגנט','Magnet holder screw','M3*5',[by+142,H0-138].map(y=>[[X-29.5,y,zf],[0,0,1]]),{parent:'magnet-holder',head:'pan'});
  // hinges
  const xh=-X+27; P('hinge-in','ציר דלת, חלק פנימי','Inner hinge',{d:[0,0,1],k:10},[U(rbox(xh-10,xh+7,-18,18,zf+.03,zf+2.6,1,.2,'z'),cyl('y',xh-9.5,zf+6,3.6,-18,-6.1,20),cyl('y',xh-9.5,zf+6,3.6,6.1,18,20),box(xh-13,xh-6,-18,-6.1,zf+.03,zf+6),box(xh-13,xh-6,6.1,18,zf+.03,zf+6)).subtract(cyl('y',xh-9.5,zf+6,1.05,-99,99,10)),'pblack'],hy.map(y=>T(0,y,0)));
  P('hinge-out','ציר דלת, חלק חיצוני','Outer hinge',{d:[0,0,1],k:16},[U(cyl('y',xh-9.5,zf+6,3.6,-6,6,20),rbox(xh-10,xh+22,-6,6,zf+4.7+1,zf+8.6,1,.2,'z')).subtract(cyl('y',xh-9.5,zf+6,1.05,-99,99,10)),'pblack'],hy.map(y=>T(0,y,0)));
  P('hinge-pin','פין ציר 2x40','Hinge pin 2x40',{d:[0,1,0],k:14},[cyl('y',xh-9.5,zf+6,1,-19,19,10),'steel'],hy.map(y=>T(0,y,0)));
  S('hinge-in-screw','בורג ציר פנימי','Inner hinge screw','M3*5',hy.flatMap(y=>[-12,12].map(d=>[[xh+2,y+d,zf+2.6],[0,0,1]])).slice(0,2).concat(hy.slice(1).flatMap(y=>[-12,12].map(d=>[[xh+2,y+d,zf+2.6],[0,0,1]]))),{parent:'hinge-in',head:'pan'});
  S('door-screw','בורג הדלת לציר','Door to hinge screw','M3*5',hy.flatMap(y=>[8,18].map(d=>[[xh+d,y,zf+8.6],[0,0,1]])),{parent:'hinge-out',head:'pan'});
  // door leaf and its handle strip
  const leaf=box(-xo,xo,yd0,yd1,z0,z0+4).subtract(U(...hy.map(y=>box(-xo-1,xh+4,y-20,y+20,z0-1,z0+9)))); P('door','דלת שקופה','Door plexi',{d:[0,0,1],k:20},[leaf,o.doorMat||'smoke']);
  P('door-strip','רצועת אחיזה כתומה','Door handle strip',{d:[0,0,1],k:26},[cs([[xo-28,yd0+26],[xo,yd0+2],[xo,yd1-2],[xo-28,yd1-26]]).extrude(1.2).translate([0,0,z0+4.3]).add(box(xo+.05,xo+1.3,yd0+2,yd1-2,z0-.4,z0+5.5)),'porange']);
  P('strip-tape','סרט דו-צדדי','Adhesive strip',{d:[0,0,1],k:24},[box(-4,4,yd0+32,yd1-32,z0+4.02,z0+4.28),'label'],[T(xo-21,0,0),T(xo-8,0,0)]);
  if(o.nameFn) o.nameFn({xo,yd1,z0,zf}); else { const w=word(o.name||'CORE ONE',11,2); P('door-name','שם הדגם על הדלת','Model name on the door',{d:[0,0,1],k:28,basis:'photo'},[ext('z',w.rotate(90),z0+4.02,z0+4.4).translate([-xo+24,yd1-26-w.width,0]),'label']); }
  // bezel and display
  const yb0=G.y0+10;
  P('bezel','מסגרת פח תחתונה','Bezel',{d:[0,-.2,1],k:8},[box(-xo+2,xo-2,yb0,by-1.6,zf+.05,zf+1.25).subtract(U(rbox(-32,32,yb0+6,yb0+24,zf-1,zf+3,2,0,'z'))).add(U(...[-60,60].map(x=>box(x-8,x+8,yb0+10,yb0+18,zf-4,zf+.1)))),'powder']);
  const M=mat(T(o.lcdX||0,by-22,zf+16.5),RX(-.42)); // local: face +Z
  const W=77,Hh=33.5;
  P('lcd-cover','מארז המסך','xLCD front cover',{d:[0,.2,1],k:14},[soft('z',rect(-W,W,-Hh,Hh,8,20),-9,11,0,4).subtract(U(rbox(-W+2,W-2,-Hh+2,Hh-2,-20,8.4,6,0,'z'),rbox(-46,34,-25,25,0,20,2,0,'z'),cyl('z',56,-2,12.6,0,20,28),cyl('z',58,-24.5,5,0,20,6),box(48,64,20,24.4,0,20))),'pblack'],[M]);
  P('lcd-mount','גב המסך','Display mount',{d:[0,0,-1],k:4},[rbox(-W+2.2,W-2.2,-Hh+2.2,Hh-2.2,-13,-9.1,6,.8,'z').add(U(...[-60,60].map(x=>rbox(x-10,x+10,-12,14,-16,-12.9,1,.2,'z')))),'pblack'],[M]);
  P('lcd-board','לוח המסך','xLCD board',{d:[0,0,-1],k:8},pcb(142,56,{conns:[[-50,20,16,7,5],[40,20,12,7,5]],chips:[[20,-8,10,10,1.4],[-30,-6,7,7,1.2],[0,10,6,6,1.2]],holes:[[-64,-22],[64,-22],[-64,22],[64,22]],fill:20}),[mat(M,T(0,0,-2.4),RX(-PI/2))].map(m=>m));
  P('lcd-panel','מסך מגע 3.5 אינץ׳','3.5 inch touch screen',{d:[0,0,1],k:10},[[rbox(-47,37,-27,27,3.4,7.6,1,.2,'z'),'glass'],[box(-40,27,-22,22,7.62,7.9),'glass'],[U(box(-38,-6,8,18,7.92,8.1),box(-38,-6,-6,4,7.92,8.1)),'uigrey'],[box(-2,25,-20,18,7.92,8.1),'orange']],[M]);
  P('lcd-knob','כפתור סיבוב','Knob',{d:[0,0,1],k:18},[cham('z',circ(56,-2,11.6,36),8,21,0,2).add(cyl('z',56,-2,3,1,8.1,14)),'pblack'],[M]);
  P('lcd-encoder','מקודד סיבובי','Rotary encoder',{d:[0,0,1],k:9,basis:'photo'},[[rbox(50,62,-8,4,-.7,4.6,.6,.2,'z'),'zinc'],[cyl('z',56,-2,2.9,4.62,7.9,12),'steel']],[M]);
  P('lcd-reset','כפתור איפוס','Reset button',{d:[0,0,1],k:17},[ext('z',CrossSection.circle(4.6,6).translate([58,-24.5]),3,11.6),'red'],[M]);
  P('lcd-usb','שקע USB','USB socket',{d:[0,0,1],k:9,basis:'photo'},[box(49,63,20.4,24,-.6,8.2).subtract(box(50,62,21,23.4,1,9)),'zinc'],[M]);
  S('lcd-screw','בורג המסך 3x8','Display screw 3x8','M3*8',loc(M,[[-64,-22],[64,-22],[-64,22],[64,22]].map(([x,y])=>[[x,y,-13],[0,0,-1]])),{parent:'lcd-mount',head:'pan'});
  S('bezel-screw','בורג תושבת המסך','Bezel screw','M3*6',[[-60,yb0+30],[60,yb0+30]].map(([x,y])=>[[x,y,zf],[0,0,-1]]).map(([p])=>[[p[0],p[1],zf+.05],[0,0,-1]]),{parent:'bezel',m:'zinc'});
  P('bezel-nut','אום M3nS בתושבת המסך','M3nS nut, bezel',{d:[0,0,1],k:9},sqNut(),[[-60,yb0+30],[60,yb0+30]].map(([x,y])=>mat(T(x,y,zf+3.4),RX(PI/2))));
  P('lcd-cable','כבל המסך','xLCD cable',{d:[0,-1,.3],k:30},[path([[-20,by-34,zf+10],[-16,by-36,zf+4],[-10,by-31,zf-6],[-20,by-26,zf-40],[-90,by-24,40],[-X+44,by-20,-20],[-X+44,by-18,zb+66],[-X+38,by+10,zb+70]],2.2,{n:8}),'black']);
  P('lcd-faston','חיבור הארקה של המסך','Faston connector, display',{d:[0,-1,.3],k:31},[[box(-3,3,by-37,by-29,zf+6,zf+7),'zinc'],[path([[0,by-36,zf+6],[4,by-36,zf],[8,by-31,zf-8],[30,by-26,zf-50],[X-44,by-20,-20],[X-44,by-18,zb+60]],1.1,{n:6}),'green']]);
}
