// CORE One+ and Gen 2: new expansion joints, nozzle wiper, bayonet spool holder, side sensor with switch, snap-on top cover with an automatic vent
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,sph,CrossSection,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { pcb } from '../../engine/std.mjs';
import { both,nyloc,sqNut,word } from './g.mjs';
const PI=Math.PI, U2=(L)=>CrossSection.union(L);
export const joints=({J,yc,Y,G,s})=>{ const z0=G.bedZ;
  P('joint-washer','דסקית PTFE M3','PTFE washer M3',{d:[0,1,0],k:5},[tube('y',0,0,4,1.6,0,.8,16),'ptfe'],J.flatMap(([x,z])=>[T(x,yc+.02,z),T(x,yc+2.3,z)]));
  const c=(i)=>ext('z',rect(-7.5+i,7.5-i,.86+i,9.68-i,3.2-i,16),-6,6); const g=c(0).subtract(c(1.3).scale([1,1,1.2])).subtract(U(cyl('y',0,0,1.4,6,12,10),box(-1.7,1.7,0,2.4,0,9),cyl('y',0,0,1.7,0,2.4,10)));
  P('expansion-joint','מפרק התפשטות דור 2','Expansion joint, Gen 2',{d:[0,1,0],k:7},[g,'steel'],J.map(([x,z])=>mat(T(x,yc,z),RY(Math.atan2(x,z-z0)))));
  S('joint-screw','בורג מפרק התפשטות','Expansion joint screw','M3*6',J.map(([x,z])=>[[x,yc+3.1,z],[0,1,0]]),{parent:'joint-washer',head:'pan',m:'zinc',specBasis:'est'});
  S('bed-screw','בורג המיטה המחוממת','Heatbed screw','M3*4',J.map(([x,z])=>[[x,Y-2.6,z],[0,1,0]]),{parent:'heatbed',head:'flat',m:'zinc'}); };
export function wiper(G,o={}){ const {bedW:w,bedD:d,bedZ:z0,bedY:Y}=G, s=[(o.src||{}).bed||'bed']; ctx({asm:'bed',step:6,src:s}); const zw=z0+d/2+4, x0=w/2-86, x1=w/2-12;
  const pl=U2([rect(x0,x1,zw,zw+14,1.5),cs([[x1-6,zw],[x1+4,zw-2],[x1+22,zw-18],[x1+30,zw-9],[x1+8,zw+14],[x1-6,zw+14]])]);
  P('wiper-holder','מחזיק מגב הנחיר','Nozzle wiper holder',{d:[.3,.2,1],k:30},[ext('y',pl,Y-13,Y-2.4).subtract(U(rbox(x0+2.2,x0+40,Y-5,Y,zw+2.4,zw+11.6,1.6,0,'y'),box(x0+46,x0+58,Y-9,Y,zw-1,zw+9),box(x0+4,x1-10,Y-12,Y-8,zw+11,zw+15),cyl('y',x1+18,zw-6,1.7,0,Y+9,10))),'pblack']);
  P('wiper-pad','כרית מגב הנחיר','Nozzle wiper pad',{d:[0,1,.6],k:33},[U(rbox(x0+2.4,x0+39.8,Y-4.95,Y-3.4,zw+2.6,zw+11.4,1.5,0,'y'),...[...Array(12)].flatMap((_,i)=>[0,1,2].map(j=>rbox(x0+3.2+i*3.02,x0+5.5+i*3.02,Y-3.5,Y-1.1,zw+3.2+j*2.8,zw+5.3+j*2.8,.4,0,'y')))),'rubber']);
  P('wiper-joint','מפרק התפשטות של המגב','Expansion joint, wiper',{d:[0,1,.3],k:32},[U(box(-5.6,5.6,-8.9,-7.6,0,8),box(-5.6,5.6,-3.4,-2.1,0,8),box(-5.6,-4.4,-8.8,-2.2,0,8),box(4.4,5.6,-8.8,-2.2,0,8)).subtract(cyl('y',0,4,1.6,-10,0,10)),'zinc'],[T(x0+52,Y,zw)]);
  S('wiper-joint-screw','בורג מפרק המגב','Wiper joint screw','M3*6',[[[x0+52,Y-7.6,zw+4],[0,1,0]]],{parent:'wiper-joint',head:'pan',m:'zinc'});
  P('wiper-nut','אום M3nN במחזיק המגב','M3nN nut, wiper holder',{d:[0,1,0],k:31},nyloc(),[T(x1+18,Y-6.4,zw-6)]);
  S('wiper-screw','בורג מחזיק המגב','Wiper holder screw','M3*10',[[[x1+18,Y-15.5,zw-6],[0,-1,0]]],{parent:'wiper-holder',m:'zinc'}); }
export function puck(G,o,s){ const {X,base:by,py,tray:D,zb,zf}=G, y=o.spoolY||(by+py)/2-14, z=o.spoolZ||(zb+zf)/2-16, x0=X-D+.05;
  P('spool-puck','בסיס מחזיק הגליל','Puck-universal',{d:[1,0,0],k:33},[U(cyl('x',y,z,30,x0,x0+5,48),cyl('x',y,z,22,x0+4.9,x0+26,44)).subtract(U(cyl('x',y,z,15.5,x0+6,x0+30,36),...[0,1,2,3].map(i=>box(x0+10,x0+30,y+Math.sin(i*PI/2+PI/4)*19-3,y+Math.sin(i*PI/2+PI/4)*19+3,z+Math.cos(i*PI/2+PI/4)*19-3,z+Math.cos(i*PI/2+PI/4)*19+3)))),'pblack']);
  S('spool-holder-screw','בורג בסיס הגליל (מבפנים)','Puck screw, from inside','M3*8',[[-11,0],[11,0],[0,11],[0,-11]].map(([a,b])=>[[x0-1.25,y+a,z+b],[-1,0,0]]),{parent:'side-r',head:'pan'});
  P('spool-oring','טבעת גומי 25x3.5','O-ring 25x3.5 mm',{d:[1,0,0],k:35},[path([...Array(24)].map((_,i)=>[x0+29,y+Math.cos(i*PI/12)*14.4,z+Math.sin(i*PI/12)*14.4]),1.7,{n:8,closed:true}),'rubber']);
  const bar=H(ext('x',stad([-52,0],[52,0],13,20),0,5),ext('x',stad([-50,0],[50,0],10,20),5,7.4)); 
  P('spool-holder','מחזיק גליל בהידוק סיבובי','Spool holder, bayonet',{d:[1,0,0],k:37},[U(cyl('x',y,z,14.8,x0+7,x0+34,36),cyl('x',y,z,24,x0+31,x0+76,44),H(cyl('x',y,z,30,x0+76,x0+79,44),cyl('x',y,z,27,x0+79,x0+82,44)),bar.transform([...mat(T(x0+75.5,y,z),RX(.5)).elements])).subtract(U(cyl('x',y,z,11,x0,x0+70,32),box(x0+80,x0+90,y-9,y+9,z-2.4,z+2.4),box(x0+80,x0+90,y-2.4,y+2.4,z-9,z+9),tube('x',y,z,15,13,x0+27,x0+31.2,30))),'pblack']); }
export const sfsAt=(G)=>[G.X-36,G.py-31,-6];
export const ptfeGen2=(G)=>{ const lb=G.py+59, yP=G.py+22, p2=[60,G.H-68,G.zb+138], ax=G.X-62, az=G.zb+3.2, a=sfsAt(G); return [[0,yP+27,G.ZG],[0,yP+52,G.ZG-1],[-12,lb+42,G.ZG-18],[p2[0]-4,G.H-56,p2[2]+4],[ax-30,G.H-54,az+62],[G.X-34,G.H-74,G.zb+118],[G.X-14,G.py+44,-54],[G.X-13,G.py+8,-14],[a[0]+4,a[1]+4,a[2]],[a[0]-.5,a[1]-.5,a[2]]]; };
export function sensor(G,o={}){ const {X,py}=G, st=o.sN||14, s=[(o.src||{}).body||'body']; ctx({asm:'panels',step:st,src:s});
  const M=mat(T(...sfsAt(G)),RZ(-.79)), D=(d)=>new THREE.Vector3(...d).transformDirection(M).toArray(), W=(p)=>new THREE.Vector3(...p).applyMatrix4(M).toArray(); const Q=(id,he,en,d,k,b,at=[T(0,0,0)],e={})=>P('sfs-'+id,he,en,{d:D(d),k,...e},b,at.map(m=>mat(M,m)));
  const out=cs([[-8,0],[10,0],[20,-16],[17,-44],[6,-66],[-10,-66],[-10,-8]]); // (z,y) outline
  const pl=(a,b,i=0)=>ext('x',cs([[-8,0],[10,0],[20,-16],[17,-44],[6,-66],[-10,-66],[-10,-8]].map(([z,y])=>[y,z])).offset(-i),a,b);
  Q('base','חיישן פילמנט צדדי: גוף','Filament sensor body',[1,.2,0],14,[pl(-9,5).subtract(U(pl(-6,9,2.4),cyl('y',0,0,2.1,-99,9,14))).add(U(cyl('x',-10,13,3.4,-6.1,4.9,16),cyl('x',-40,12,3.4,-6.1,4.9,16),cyl('x',-58,-5,3.4,-6.1,4.9,16))),'pblack']);
  Q('cover','חיישן פילמנט צדדי: מכסה','Filament sensor cover',[-1,.2,0],24,[pl(5.02,7.4),'pblack']);
  Q('lever','מנוף החיישן','Filament sensor lever',[-1,0,0],18,[rbox(-5,3,-50,-14,4.6,9,1.5,.3,'x').add(cyl('x',-46,9,4.4,-5,3,18)).subtract(cyl('x',-46,9,1.6,-9,9,10)),'pblack']);
  Q('ball','כדור פלדה 7 מ״מ','Steel ball 7 mm',[-1,.3,0],16,[sph(0,-24,1,3.4,16),'zinc']); Q('magnet','מגנט 10x6x2','Magnet 10x6x2',[-1,0,.4],19,[box(-3,3,-5,5,-1,1),'magnet'],[T(-1,-24,5.6),T(-1,-20,-6.4)]);
  Q('switch','מתג החיישן','Filament sensor switch',[0,.2,-1],20,[rbox(-5,3,-32,-10,-12.6,-7.6,1.4,.3,'x').add(rbox(-3,1,-24,-16,-17,-12.4,1,.2,'x')),'porange']);
  Q('board','לוח חיישן אינפרא אדום','IR sensor board',[-1,-.2,0],21,pcb(12,18,{chips:[[0,4,4,5,3]],conns:[[0,-5,8,5,4]],fill:3}),[mat(T(2.6,-37,-2),RZ(-PI/2),RY(PI/2))]);
  P('collet','קולט לצינור PTFE','PTFE collet',{d:D([0,1,0]),k:26},[tube('y',0,0,3.6,2.1,0,3,16).add(tube('y',0,0,2.9,2.1,-6,.1,16)).subtract(box(-.4,.4,-7,-2,-5,5)),'black'],[mat(M,T(0,0,0)),mat(M,T(0,-66,0),RX(PI))]);
  const L=(L)=>L.map(([p,q])=>[W(p),D(q)]); S('sfs-screw-a','בורג המנוף M3x10','Sensor lever screw','M3*10',L([[[3.6,-46,9],[1,0,0]]]),{parent:'sfs-lever',m:'zinc'}); P('sfs-washer','דסקית M3 במנוף','M3 washer, lever',{d:D([1,0,0]),k:19},[tube('x',-46,9,3.4,1.6,3.02,3.58,14),'zinc'],[M]);
  S('sfs-screw-b','בורג המכסה M3x8','Sensor cover screw','M3*8',L([[[7.4,-10,13],[1,0,0]],[[7.4,-58,-5],[1,0,0]]]),{parent:'sfs-cover',m:'zinc'}); S('sfs-board-screw','בורג לוח החיישן','Sensor board screw','M2*8',L([[[4.4,-30,-2],[1,0,0]]]),{parent:'sfs-board',m:'zinc'});
  P('sfs-nut','אום M3nS בחיישן','M3nS nut, side sensor',{d:D([-1,0,0]),k:15},sqNut(),[[-10,13],[-58,-5]].map(([y,z])=>mat(M,T(-7,y,z),RZ(PI/2))));
  P('side-ptfe','צינור PTFE 45 מ״מ','PTFE tube 45 mm',{d:[1,-.3,0],k:32},[path([[X-17,py-84,-4],[X-17,py-60,-4],[X-20,py-36,-5]],2,{n:8}),'ptfe']);
  P('sfs-cable','כבל חיישן הפילמנט','Filament sensor cable',{d:[0,.4,-1],k:28},[path([W([-3,-34,-12]),W([-6,-26,-26]),[X-16,py-16,-60],[X-14,py-14,G.pz+20],[X-40,py-20,G.pz+3]],1.4,{n:6}),'black']); }
export function topSnap(G,o={}){ const {X,zb,zf,H:H0}=G, s=[(o.src||{}).trim||'trim'], st=o.sTop||14, b=H0-1.45; asm('lid','מכסה עליון ואוורור'); ctx({asm:'lid',step:st,src:s});
  const vz=zf-64, n=17, sl=(dx,p=0)=>U([-1,1].flatMap(r=>[...Array(n)].map((_,i)=>box(-124+i*15+dx+p,-116+i*15+dx-p,0,H0+9,vz+r*11.5-9.5,vz+r*11.5+9.5)))), xi=[-100,2.5,102.5].map(x=>x);
  P('top-clear','מכסה עליון שקוף','Top cover',{d:[0,1,0],k:10},[box(-X+22.6,X-22.6,b+1.47,b+4.4,zb+22.6,zf-22.6).subtract(U(sl(0),...[[-1,1],[1,1],[-1,-1],[1,-1]].map(([p,q])=>cyl('y',p*(X-29),q>0?zf-29:zb+29,4,0,900,16)),...xi.map(x=>ext('y',stad([x-4,vz],[x+4,vz],2.2,10),0,900)))),'smoke']);
  P('vent-slide','כיסוי אוורור נע','Vent cover',{d:[0,-1,0],k:4},[box(-138,138,b-1.7,b+1.4,vz-24,vz+24).subtract(U(sl(7.5,.4),...xi.map(x=>cyl('y',x,vz,1.7,0,900,10)))),'smokeblack']);
  P('vent-insert','תותב כיסוי האוורור','Insulating insert',{d:[0,1,0],k:14},[cyl('y',0,vz,4.6,b+4.42,b+5.6,18,.3).add(cyl('y',0,vz,2,b+1.45,b+4.5,14)).subtract(cyl('y',0,vz,1.6,0,900,10)),'pblack'],xi.map(x=>T(x,0,0)));
  S('vent-screw','בורג כיסוי האוורור','Vent cover screw','M3*12',xi.map(x=>[[x,b+5.6,vz],[0,1,0]]),{parent:'vent-insert',head:'pan'});
  P('vent-block','ידית האוורור לראש ההדפסה','Vent block',{d:[0,-1,0],k:2},[U(ext('y',stad([-100,vz],[2.5,vz],5.2,16),b-5.2,b-1.75),box(-40,-31,b-5.2,b-1.75,vz-30,vz),H(box(-40,-31,b-6,b-1.8,vz-38,vz-26),box(-39,-32,b-22,b-20,vz-37,vz-32))).subtract(U(cyl('y',-100,vz,1.7,0,900,10),cyl('y',2.5,vz,1.7,0,900,10))),'pblack']);
  P('vent-nut','אום M3nN של כיסוי האוורור','M3nN nut, vent cover',{d:[0,-1,0],k:1},nyloc(),xi.map((x,i)=>mat(T(x,i<2?b-5.25:b-1.75,vz),RX(PI))));
  const lt=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([p,q])=>mat(T(p*(X-39),0,q>0?zf-44:zb+44),RY(q>0?0:PI)));
  P('cover-latch','תפס המכסה העליון','Top cover latch',{d:[0,-1,0],k:6},[U(rbox(-4.5,4.5,b-3.4,b+1.42,-14,12,2,.4,'y'),box(-7,7,b-3.4,b-.2,9,13),cyl('y',0,4,2.4,b+1.3,b+4.3,14),H(box(-6.4,6.4,b-3.4,b-1,11,13),box(-6.4,6.4,b-7,b-5,14,17))).subtract(cyl('y',0,-9,1.4,0,900,10)),'pblack'],lt);
  S('cover-latch-screw','בורג תפס המכסה','Top cover latch screw','M3*8',[[-1,1],[1,1],[-1,-1],[1,-1]].map(([p,q])=>[[p*(X-39),b+4.4,q>0?zf-53:zb+53],[0,1,0]]),{parent:'top-clear',head:'pan'}); }
// door name of the plus models: CORE, ONE in a white box, +
export const plusName=(name2='ONE',plus='+')=>({xo,yd1,z0})=>{ const a=word('CORE',11,2),b=word(name2,9,1.9),h=11, bx=b.width?.5:0; const wa=a.width,wb=b.width+5, tot=wa+3+wb+(plus?13:0); const pl=(q)=>q.rotate(90).translate([-xo+24,yd1-24-tot]);
  const c=rect(5.2,7.4,1.2,9.8).add(rect(2,10.6,4.4,6.6)).translate([wa+3+wb-.6,0]);
  P('door-name','שם הדגם על הדלת','Model name on the door',{d:[0,0,1],k:28,basis:'photo'},[[ext('z',pl(a),z0+4.02,z0+4.4),'porange'],[ext('z',pl(rect(wa+3,wa+3+wb,-1,h+1,1).subtract(b.translate([wa+5.5,1]))),z0+4.02,z0+4.4),'label'],...(plus?[[ext('z',pl(c),z0+4.02,z0+4.4),'porange']]:[])]); };
