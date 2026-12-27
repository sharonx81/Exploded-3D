// What the H2C has of its own: the Vortek hotend rack on the right wall and the induction side of the toolhead.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm,parts } from '../engine/reg.mjs';
import { pcb,linBearing,canMotor,pulley,idler } from '../engine/std.mjs';
import { R } from './h2util.mjs'; import { b,rb,cz,ZN,HP } from './h2head.mjs'; import { word } from './letters.mjs';
const PI=Math.PI, W='https://wiki.bambulab.com/en/h2c/', M_=W+'maintenance/';
export const h2cSources={ cintro:[W+'manual/h2c-intro','מבוא ל-H2C'], indw:[W+'manual/induction-hotend-system-workflow','הסבר על ההוטאנד האינדוקטיבי'], rack:[M_+'replace-induction-hotend-rack-assembly','מדריך מתלה ההוטאנדים'], rframe:[M_+'replace-induction-hotend-rack-frame','מדריך שלד המתלה'],
  dock:[M_+'replace-induction-hotend-dock-assembly','מדריך עמדת העגינה'], rbelt:[M_+'replace-induction-hotend-rack-belt-assembly','מדריך רצועת המתלה'], rboard:[M_+'replace-induction-hotend-rack-control-board','מדריך לוח הבקרה של המתלה'], lact:[M_+'replace-induction-hotend-latch-actuator','מדריך מפעיל התפס'], indh:[M_+'replace-induction-heating-assembly','מדריך מכלול החימום האינדוקטיבי'] };

// ---------------- the swappable induction hotend. L: [x, tip y, z]; its front (+z) carries the two dock holes
export function indHotend(ids,o,L,{he='הוטאנד אינדוקטיבי',en='Induction hotend'}={}){ const A=L.map(p=>T(...p)), n=k=>ids+'-'+k, q=(k,hh,ee,x,bod)=>P(n(k),he+': '+hh,en+' '+ee,{src:['cintro','indw'],basis:'doc',...o,...x},bod,A);
  q('sink','גוף קירור','heat sink',{k:20},[U(box(-7,-3.4,30,46,-6.5,8.5),box(3.4,7,30,46,-6.5,8.5),box(-7,7,30,46,4.6,8.5),rbox(-7,7,30,33.4,-6.5,8.5,1,.3)).subtract(U(...[...Array(4)].flatMap((_,i)=>[box(-9,-4.6,35+i*2.9,36.6+i*2.9,-10,4),box(4.6,9,35+i*2.9,36.6+i*2.9,-10,4)]),cyl('y',0,0,2.6,20,60,14),cyl('z',0,36,1.35,2,12,10),cyl('z',0,42,1.35,2,12,10),box(-3.2,3.2,37.4,40.6,7.6,9))),'black']);
  q('pin','פין אחיזה','grip pin',{k:26,d:[0,1,0]},[U(cyl('y',0,0,2,33.6,51.4,16),cham('y',circ(0,0,3.6,20),51.3,54,.5)).subtract(cyl('y',0,0,1.05,30,60,10)),'steel']);
  q('board','לוח תקשורת אינדוקטיבי','induction communication board',{k:24,d:[0,0,-1],parent:n('sink')},[[box(-6.4,6.4,34,46,-7.6,-6.55),'pcb'],[tube('z',0,41,4.6,2.4,-7.8,-7.61,18),'copper'],[U(box(-5.6,-3,34.6,36,-8,-7.61),box(2,4.4,34.8,36.2,-8,-7.61)),'chip']]);
  q('magnet','מגנט זיהוי','detection magnet',{k:25,d:[0,0,1],parent:n('sink')},[[rbox(-2.9,2.9,37.7,40.3,7.65,8.75,.5,.1),'magnet']]);
  q('break','צינור מעבר חום','heat break',{k:21,d:[0,-1,0]},[tube('y',0,0,2.5,1,11.95,33.5,14),'steel']);
  q('sleeve','שרוול פלדה מתחמם','U-shaped steel sleeve',{k:22,d:[0,-1,0]},[tube('y',0,0,3.2,2.52,12,29.6,18),'zinc']);
  q('insul','שכבת בידוד','insulation layer',{k:23,d:[0,-1,0]},[tube('y',0,0,3.7,3.22,9,29.8,18),'gold']);
  q('ntc','חיישן חום','NTC sensor',{k:22,d:[1,-.4,0],basis:'est'},[path([[0,33.6,-6],[0,31,-4.4],[0,28,-3.84],[0,13,-3.84]],.12,{n:4,seg:8}),'copper']);
  q('nozzle','נחיר 0.4 מ״מ','0.4 mm nozzle',{k:25,d:[0,-1,0]},[cone('y',0,0,.7,3.1,0,3,16).add(cyl('y',0,0,3.1,2.99,11.9,16)).subtract(cyl('y',0,0,.4,-2,14,8)),o.nozzleM||'steel']);
  q('sock','שרוול סיליקון','silicone sleeve',{k:27,d:[0,-1,0]},[U(cyl('y',0,0,4.5,8.6,29.9,24),cham('y',circ(0,0,5.6,26),1.8,8.61,1.6)).subtract(U(cyl('y',0,0,3.98,9,40,20),cyl('y',0,0,3.2,1,10,16))),'black']);
}

// ---------------- toolhead: induction heating assembly, latch and a hotend in place
export function inductionHead(o={}){ const X=HP, z=ZN; ctx({asm:'head',step:5,src:['indh','cintro','indw']});
  P('ih-body','בית מכלול החימום האינדוקטיבי','Induction heating assembly housing',{d:[1,0,1],k:9},[rb(X-9.4,X+9.4,-61,-44,18.1,35,2,.6,'y').subtract(U(cyl('y',X,z,5.9,R-70,R-40,28),b(X-5.9,X+5.9,-70,-40,z,40),b(X-7.6,X+7.6,-59,-46,19.6,24.6))),'black']);
  P('ih-core','ליבה מגנטית','Magnetic core',{d:[1,0,1],k:12,basis:'doc'},[b(X-7.2,X+7.2,-54.6,-50.4,19.8,21.9).add(U(b(X-7.2,X-6.1,-54.6,-50.4,21.8,24.4),b(X+6.1,X+7.2,-54.6,-50.4,21.8,24.4))),'chip']);
  P('ih-coil','סליל השראה','Induction coil',{d:[1,0,1],k:14,basis:'doc'},[U(...[-1,1].map(s=>spring('x',R-52.5,20.85,3.1,.42,X+s*3.2-2.4,X+s*3.2+2.4,5))),'copper']);
  P('ih-bracket','תושבת עליונה של מכלול החימום','Heating assembly bracket',{d:[1,0,1],k:10,basis:'photo'},[U(b(X-8.4,X+8.4,-44,-18,18.1,19.5),b(X-8.4,X-7.2,-44,-18.6,19.4,23.4),b(X+7.2,X+8.4,-44,-18.6,19.4,23.4)),'dark']);
  P('ih-plate','לוחית מתכת צדית','Side retaining plate',{d:[1,0,.3],k:16,basis:'photo'},[b(X+9.45,X+10.4,-60,-45,20,31),'zinc']);
  S('ih-plate-screw','בורג הלוחית הצדית','Side plate screw','M2*5',[[-57,22.4],[-48,22.4]].map(([y,q])=>[[X+10.4,R+y,q],[1,0,0]]),{parent:'ih-plate',specBasis:'est',basis:'photo'});
  S('ih-screw','בורג מכלול החימום','Induction heating assembly screw','M3*12',[-3.6,3.6].map(x=>[[X+x,R-24.5,19.5],[0,0,1]]),{parent:'ih-bracket',head:'flat'});
  P('ih-board','לוח העברת נתונים וחיישני הול','Relay board with Hall sensors',{d:[1,0,1],k:18},[[b(X-6,X+6,-43.6,-34.4,19.55,20.4),'pcb'],[tube('z',X,R-39,3.6,1.8,20.41,20.6,18),'copper'],[U(b(X-5.6,X-4,-43,-41.6,20.41,21.1),b(X+4,X+5.6,-43,-41.6,20.41,21.1),b(X+4,X+5.6,-36.4,-35,20.41,21.1)),'chip']]);
  P('ih-fpc','כבל שטוח של חיישני ההול','Hall effect flat cable',{d:[1,0,0],k:20},[path([[X+6.2,R-39,20],[X+11,R-32,16],[X+12,R-29,2],[X+11,R-24,-14],[X+8,R-18,-34]],.7,{n:6}),'black']);
  P('ih-power','כבלי הזנה לסליל','Induction power cables',{d:[1,0,-.5],k:22},[[[-1,1].map(s=>path([[X+s*3,R-47,18],[X+s*3.2+2,R-45,8],[X+s*3.2+3,R-40,-10],[X+s*4,R-32,-30],[X+s*4,R-27,-35.8]],1.15,{n:7})).reduce((p,q)=>p.add(q)),'black'],[[-1,1].map(s=>tube('z',X+s*4,R-24,2.9,1.6,-39.5,-38.7,16)).reduce((p,q)=>p.add(q)),'zinc']]);
  S('ih-power-screw','בורג כבל ההזנה','Induction power cable screw','M3*6',[-1,1].map(s=>[[X+s*4,R-24,-39.5],[0,0,-1]]),{parent:'ih-power'});
  P('ih-latch','תפס ההוטאנד','Induction hotend latch',{d:[1,0,0],k:30},[[ext('y',rect(X-6.6,47,23.6,33.4,1.4).subtract(CrossSection.union([rect(X-20,X+.01,z-2.4,z+2.4),circ(X,z,2.4,20),rect(29,42,25.8,31.2,1.6),rect(X+6,X+9,20,24.6),rect(X+6,X+9,32.4,40)])),R-13.6,R-12.4),'gunmetal'],[U(b(X-5.6,X-3.6,-12.39,-11.8,24.2,25.2),b(X+3.6,X+5,-12.39,-11.8,24.2,25.2)),'magnet']]);
  P('ih-latch-stop','מגביל לתפס','Latch travel stop',{d:[0,0,1],k:46,basis:'doc'},[b(23,26.4,-17.4,-13.8,33.6,38.15),'black']);
  indHotend('hotend-ind',{asm:'ext',step:5,d:[0,-1,.4],nozzleM:o.nozzleM},[[X,R-64,z]],{he:'הוטאנד ימני אינדוקטיבי',en:'Right induction hotend'});
}

// ---------------- cable chain in a plane x = const: pts are [y,z]
const links=(x,pts,p)=>{ const seg=[]; let L=0; for(let i=0;i<pts.length-1;i++){ const l=Math.hypot(pts[i+1][0]-pts[i][0],pts[i+1][1]-pts[i][1]); seg.push([L,l,i]); L+=l; } const n=Math.floor(L/p), at=[]; for(let j=0;j<n;j++){ const s=(j+.5)*L/n, g=seg.find(q=>s<=q[0]+q[1])||seg.at(-1), u=(s-g[0])/g[1], a=pts[g[2]], c=pts[g[2]+1]; at.push(mat(T(x,a[0]+(c[0]-a[0])*u,a[1]+(c[1]-a[1])*u),RX(Math.atan2(c[1]-a[1],c[0]-a[0])))); } return at; };
const loop=(y0,z0,y1,z1,yb)=>{ const r=(z1-z0)/2, zc=(z0+z1)/2, a=[]; for(let i=0;i<=10;i++){ const t=i/10*PI; a.push([yb-Math.abs(r)*Math.sin(t),zc-r*Math.cos(t)]); } return [[y0,z0],...a,[y1,z1]]; };

// ---------------- Vortek rack. Two carriages hang on one belt, so one rises while the other goes down
export function vortekRack(o={}){ const C=8, XA=186, XB=210, YT=452, YB=276, YA=312, YC=342, rz_=[C-120,C+120], mir=[-1,1];
  asm('rack','מתלה ההוטאנדים Vortek'); ctx({asm:'rack',step:12,src:['rack','rframe','cintro']});
  const bar=(x0,x1,z0,z1,y0,y1,r=1)=>rbox(x0,x1,y0,y1,z0,z1,r,.4), dia=(p,q,w,y0,y1)=>ext('y',CrossSection.hull([circ(p[0],p[1],w,12),circ(q[0],q[1],w,12)]),y0,y1);
  let f=U(bar(176,182,C-128,C+128,YT,YT+8),bar(215,221,C-128,C+128,YT,YT+8),bar(176,221,C-12,C+12,YT,YT+8),...mir.map(s=>bar(176,221,C+s*120-8,C+s*120+8,YT-4,YT+8,2)),...mir.flatMap(s=>[dia([179,C+s*14],[218,C+s*46],2.4,YT,YT+7),dia([218,C+s*46],[179,C+s*78],2.4,YT,YT+7),dia([179,C+s*78],[218,C+s*110],2.4,YT,YT+7)]));
  f=f.add(U(bar(215,221,C-128,C+128,YB,YB+8),...mir.map(s=>bar(176,221,C+s*120-8,C+s*120+8,YB-4,YB+10,2)),...mir.flatMap(s=>[dia([218,C+s*56],[190,C+s*114],2.4,YB,YB+7)]),...mir.map(s=>bar(217,227.6,C+s*70-5.5,C+s*70+5.5,YB,YT+26,1.4)),...mir.map(s=>bar(226,230.9,C+s*70-5.5,C+s*70+5.5,YT+8,YT+26,1))));
  f=f.subtract(U(...rz_.flatMap(z=>[cyl('y',XA,z,4.03,YB-1,YT+6.4,20),cyl('y',XB,z,4.03,YB-1,YT+6.4,20)]),box(181,203,YT-1,YT+4,C-7,C+7)));
  P('rack-frame','שלד המתלה','Hotend rack frame',{d:[0,0,0],k:0,basis:'doc'},[f,'black']);
  S('rack-screw','בורג חיבור המתלה לדופן','Rack mounting screw','M3*6',mir.flatMap(s=>[[[217,YT+18,C+s*70],[-1,0,0]],[[217,300,C+s*70],[-1,0,0]]]),{parent:null,d:[-1,0,0],k:40,specBasis:'est',note:'המדריך נותן ארבעה ברגים בלי מידה'});
  S('rack-height-screw','בורג כיוון גובה','Rack height adjusting screw','M4*8',mir.map(s=>[[222.4,YB,C+s*70],[0,-1,0]]),{parent:'rack-frame',src:['cintro'],specBasis:'est'});
  P('rack-rod','מוט הובלה','Rack guide rod',{d:[0,1,0],k:16,basis:'photo'},[cham('y',circ(0,0,4,24),YB-2,YT+6,.5),'steel'],rz_.flatMap(z=>[T(XA,0,z),T(XB,0,z)]));
  S('rack-rod-screw','בורג מוט ההובלה','Guide rod screw','M3*8',rz_.flatMap(z=>[XA,XB].map(x=>[[x,YT+8,z],[0,1,0]])),{parent:'rack-frame',basis:'photo',specBasis:'est'});
  // carriages
  ctx({asm:'rack',step:12,src:['dock','rbelt','rack']});
  const dA=[-134,-16,106], dB=[-88,34,152];
  const carr=(X,zs,x0,x1,y,z0,z1,xb,cx)=>U(bar(x0,x1,z0,z1,y,y+12,1.4),...rz_.map(z=>U(cyl('y',X,z,8.6,y,y+12,28),box(Math.min(X,x0+1),Math.max(X,x1-1),y+.5,y+11.5,z-5,z+5))),...zs.map(z=>bar(Math.min(cx-8,x0+1),Math.max(cx+8,x1-1),z-2,z+15,y+4,y+12,1.4)),box(Math.min(xb,x0+1),Math.max(xb,x1-1),y+1,y+11,C-11,C+11)).subtract(U(...rz_.map(z=>cyl('y',X,z,7.03,y-1,y+20,26)),box(182.6,201.6,y-1,y+20,C-4.4,C+4.4)));
  P('rack-carriage-a','גשר עמדות 1, 3 ו-5','Lifting carriage of docks 1, 3, 5',{d:[-1,0,0],k:20},[carr(XA,dA,172,178,YA,-141,135,190,181),'black']);
  P('rack-carriage-b','גשר עמדות 2, 4 ו-6','Lifting carriage of docks 2, 4, 6',{d:[-1,.6,0],k:34},[carr(XB,dB,213.6,216.4,YC,-122,168,204,206),'black']);
  P('rack-bearing-a','מסב לינארי של גשר 1-3-5','Linear bearing (docks 1, 3, 5)',{d:[0,-1,0],k:8,parent:'rack-carriage-a',basis:'photo'},linBearing(7,4.03,28),rz_.map(z=>T(XA,YA-1,z)));
  P('rack-bearing-b','מסב לינארי של גשר 2-4-6','Linear bearing (docks 2, 4, 6)',{d:[0,-1,0],k:8,parent:'rack-carriage-b',basis:'photo'},linBearing(7,4.03,28),rz_.map(z=>T(XB,YC-1,z)));
  // docks, numbered from the rear
  const D=[1,2,3,4,5,6].map(i=>i%2?[181,YA+12,dA[(i-1)/2]]:[206,YC+12,dB[i/2-1]]), DA=D.map(p=>T(...p)), pa=(i)=>i%2?'rack-carriage-a':'rack-carriage-b';
  for(const [h,L,nm] of [['a',[0,2,4],'1, 3, 5'],['b',[1,3,5],'2, 4, 6']]){ const at=L.map(i=>DA[i]), c={parent:'rack-carriage-'+h,src:['dock','cintro']}, y0=h==='a'?YA:YC, hs=' ('+(h==='a'?'1, 3, 5':'2, 4, 6')+')';
    P('dock-'+h,'עמדת עגינה להוטאנד'+hs,'Hotend dock'+hs,{...c,d:[0,1,0],k:10},[U(rbox(-7.4,7.4,0,7,0,13,1.4,.4),H(rbox(-5,5,5,9,1,10,1,.2),rbox(-3.6,3.6,18,20,1,6,1,.2)),rbox(-3.6,3.6,18,40,1,6,1,.3),rbox(-5,5,38,54,.6,6,1.6,.4,'z')).subtract(U(box(-3.6,3.6,41,52,3.2,7),box(-2,2,10,37,4.4,8))),'black'],at);
    P('dock-pins-'+h,'פיני עגינה'+hs,'Dock pins'+hs,{...c,d:[0,.5,-1],k:14},[U(...[42,48].map(y=>cyl('z',0,y,1.25,-2.6,3,12).add(cone('z',0,y,.5,1.25,-4.2,-2.59,12)))),'steel'],at);
    P('dock-board-'+h,'חיישן הול ונורית מצב'+hs,'Dock Hall sensor and status light'+hs,{...c,d:[0,.5,1],k:14},[[box(-3.2,3.2,41.4,51.6,3.3,4.2),'pcb'],[box(-1.2,1.2,43,45,4.21,5),'chip'],[box(-1.4,1.4,48,50,4.21,5.2),'label']],at);
    P('dock-plug-'+h,'מחבר העמדה'+hs,'Dock connector'+hs,{...c,d:[0,-.2,1],k:18},[rbox(-3.4,3.4,1.4,5.4,13.05,16.4,.5,.2).subtract(box(-2.6,2.6,2.2,4.6,14,17)),'cream'],at);
    P('dock-mark-'+h,'פס סימון צהוב'+hs,'Dock warning stripe'+hs,{...c,d:[-1,.3,0],k:12,basis:'photo'},[U(...[0,1,2].map(i=>box(-7.52,-7.42,1.2+i*1.8,2.2+i*1.8,7.6,12))),'yellow'],at);
    S('dock-screw-'+h,'בורג עמדת העגינה'+hs,'Dock screw'+hs,'M3*5',L.flatMap(i=>[-5,5].map(x=>[[D[i][0]+x,D[i][1]+7,D[i][2]+10.6],[0,1,0]])),{...c,specBasis:'est',note:'שני ברגים לכל עמדה לפי המדריך, בלי מידה'}); }
  D.forEach((p,i)=>P('dock-number-'+(i+1),'מדבקת מספר '+(i+1),'Dock number sticker '+(i+1),{d:[-1,.3,0],k:14,parent:pa(i+1),src:['dock']},[ext('z',word(''+(i+1),4.6,.8),0,.1).rotate([0,-90,0]).translate([p[0]-7.42,p[1]+1.2,p[2]+2.4]),'label']));
  // hotends on five docks; the sixth is on the toolhead
  const HL=D.filter((_,i)=>i!==3); for(const [h,q] of [['a',[0,2,4]],['b',[1,5]]]) indHotend('rack-hotend-'+h,{asm:'rack',step:12,d:[0,1,0],parent:undefined,nozzleM:o.nozzleM},q.map(i=>[D[i][0],D[i][1]+6,D[i][2]-8.6]),{he:'הוטאנד במתלה '+(h==='a'?'(1, 3, 5)':'(2, 6)'),en:'Hotend in the rack '+(h==='a'?'(1, 3, 5)':'(2, 6)')});
  // belt drive
  ctx({asm:'rack',step:12,src:['rbelt','rboard']}); const px=192, py=258, ty=438;
  canMotor('rack-motor','מנוע סרוו 3513 של המתלה','3513 hotend rack motor',{asm:'rack',step:12,src:['rbelt','cintro'],d:[-.3,-1,0],k:30,basis:'doc'},mat(T(px,py,C-16),RX(PI/2)),{r:17.6,len:27,shaft:24,sr:2,m:'silver'});
  P('rack-motor-plate','תושבת המנוע','Rack motor bracket',{d:[-.3,-1,0],k:24,basis:'photo'},[U(rbox(px-17,212,py-15,YB-.1,C-15.9,C-13.2,2,.3,'z'),box(206.4,210.4,py-15,YB-.1,C-15.9,C-2)).subtract(cyl('z',px,py,6,C-20,C,24)),'black']);
  S('rack-motor-screw','בורג קיבוע המנוע','Rack motor fixing screw','M3*5',[[[206.4,py-10,C-6],[-1,0,0]],[[206.4,py,C-6],[-1,0,0]],[[206.4,py+11,C-6],[-1,0,0]]],{parent:'rack-motor-plate',specBasis:'est'});
  S('rack-tension-screw','בורג מתיחת הרצועה','Belt tension screw','M3*14',[[[202,py-15,C-14.5],[0,-1,0]]],{parent:'rack-motor-plate',specBasis:'est'});
  P('rack-pulley','גלגל שיניים של המנוע','Motor timing pulley',{d:[-.3,-1,.5],k:36},[gear('z',px,py,7,22,C-3.4,C+3.4,2.03,.7).add(U(tube('z',px,py,8.6,2.03,C-4.8,C-3.41,24),tube('z',px,py,8.6,2.03,C+3.41,C+4.8,24))),'alu']);
  P('rack-belt','רצועת המתלה','Hotend rack belt',{d:[0,1,0],k:30},[ext('z',CrossSection.hull([circ(px,ty,8.5,40),circ(px,py,8.5,40)]).subtract(CrossSection.hull([circ(px,ty,7.2,40),circ(px,py,7.2,40)])),C-3,C+3),'rubber']);
  P('rack-belt-bracket','תושבת עליונה של הרצועה','Belt top bracket',{d:[0,1,0],k:40},[U(box(px-12,px+12,YT-3.4,YT-.05,C-7,C+7),...mir.map(s=>ext('z',CrossSection.hull([circ(px,ty,7,24),rect(px-7,px+7,YT-4,YT-2)]),s>0?C+4.6:C-6.6,s>0?C+6.6:C-4.6))).subtract(cyl('z',px,ty,2.03,C-10,C+10,14)),'gunmetal']);
  P('rack-idler','גלגלת עליונה','Belt idler',{d:[0,1,0],k:34},[tube('z',px,ty,7.1,3.4,C-3.4,C+3.4,28).add(tube('z',px,ty,3.39,2.03,C-4,C+4,16)),'alu']);
  P('rack-idler-pin','ציר הגלגלת','Idler pin',{d:[0,1,1],k:38},[cyl('z',px,ty,2,C-6.8,C+6.8,14),'steel']);
  S('rack-belt-screw','בורג תושבת הרצועה','Belt bracket screw','M3*8',[-9,9].map(x=>[[px+x,YT+8,C],[0,1,0]]),{parent:'rack-frame',d:[0,1,0],k:44,specBasis:'est'});
  for(const [h,x,y,s] of [['a',px-7.9,YA,-1],['b',px+7.9,YC,1]]){ const hs=h==='a'?' (1, 3, 5)':' (2, 4, 6)';
    P('rack-clamp-'+h,'בלוק הרמה'+hs,'Lifting block'+hs,{d:[0,-1,0],k:22,parent:'rack-carriage-'+h},[U(box(Math.min(x+s*.7,x+s*4),Math.max(x+s*.7,x+s*4),y-3,y+13,C-4.3,C+4.3),box(Math.min(x-s*3,x+s*4),Math.max(x-s*3,x+s*4),y-9,y-1,C-10,C+10)).subtract(box(x-.8,x+.8,y-20,y+20,C-3.1,C+3.1)),'dark']);
    S('rack-clamp-screw-'+h,'בורג בלוק ההרמה'+hs,'Lifting block screw'+hs,'M2*8',mir.map(q=>[[x,y-9,C+q*7.6],[0,-1,0]]),{parent:'rack-clamp-'+h,specBasis:'est'}); }
  P('rack-home-board','חיישן הול לאיפוס','Homing Hall sensor board',{d:[0,-1,.6],k:26,parent:'rack-carriage-b',src:['rbelt','cintro']},[[box(203,205,YC-15,YC-9.2,C-9,C+9),'pcb'],[box(202,202.98,YC-13.6,YC-11.4,C-1.4,C+1.4),'chip']]);
  P('rack-home-magnet','מגנט איפוס','Homing magnet',{d:[0,-1,0],k:28,parent:'rack-carriage-a',src:['cintro'],basis:'doc'},[box(178.6,181.4,YA-12,YA-9.1,C-2,C+2),'magnet']);
  P('rack-motor-cover','מכסה מגן שקוף למנוע','Rack motor protective cover',{d:[-1,-.6,0],k:44},[rbox(176,205,py-14,YB-2,C+8,C+40,3,1).subtract(U(rbox(177.6,210,py-12.4,YB-3.6,C+6,C+38.4,2,.4))),'smoke']);
  S('rack-motor-cover-screw','בורג מכסה המנוע','Motor cover screw','M3*6',[[-6],[6]].map(([y])=>[[176,py+y+2,C+30],[-1,0,0]]),{parent:'rack-motor-cover',specBasis:'est'});
  // control board in its finned box
  ctx({asm:'rack',step:12,src:['rboard','cintro']});
  const bz0=C-50,bz1=C+50,by0=234,by1=YB-.6;
  P('rack-board-box','בית לוח הבקרה עם צלעות קירור','Control board housing with fins',{d:[0,-1,0],k:16},[rbox(211,219,by0,by1,bz0,bz1,2,.6,'x').subtract(rbox(212.6,230,by0+1.6,by1-1.6,bz0+1.6,bz1-1.6,1.4,0,'x')).add(U(...[...Array(7)].map((_,i)=>box(209.9,211.2,by0+1.5,by1-1.5,bz0+3+i*4.6,bz0+4.8+i*4.6)),...[...Array(8)].map((_,i)=>box(206,211.2,by0+1.5,by1-1.5,C+11+i*4.6,C+12.8+i*4.6)),...[[by0+6,bz0+6],[by1-6,bz0+6],[by0+6,bz1-6],[by1-6,bz1-6]].map(([y,z])=>cyl('x',y,z,2.6,212,215.4,12)))),'gunmetal']);
  P('rack-board','לוח בקרה של המתלה','Hotend rack control board',{d:[1,-1,0],k:30},pcb(34,92,{holes:[[-11.4,-38],[11.4,-38],[-11.4,38],[11.4,38]],chips:[[0,10,9,9],[4,-10,6,6]],conns:[[13,-22,5,9,4],[13,-8,5,9,4],[13,6,5,9,4],[13,20,5,9,4],[-13,14,5,9,4],[-13,-14,5,7,4]],caps:[[-6,-24,2.6,4]],fill:18}),[mat(T(215.45,(by0+by1)/2,C),RZ(-PI/2))]);
  S('rack-board-screw','בורג לוח הבקרה','Control board screw','M3*5',[[11.4,-38],[-11.4,-38],[11.4,38],[-11.4,38]].map(([y,z])=>[[217.05,(by0+by1)/2+y,C+z],[1,0,0]]),{parent:'rack-board',specBasis:'est',head:'pan'});
  P('rack-board-cover','מכסה לוח הבקרה','Control board cover',{d:[1,-1,0],k:44},[soft('x',rect(bz0,bz1,by0,by1,2.4),219.05,227,0,1.6).subtract(rbox(210,225.4,by0+1.6,by1-1.6,bz0+1.6,bz1-1.6,1.4,.2,'x')),'black']);
  S('rack-cover-screw','בורג מכסה הלוח','Control board cover screw','M3*8',[[by0+4,bz0+4],[by1-4,bz0+4],[by0+4,bz1-4],[by1-4,bz1-4]].map(([y,z])=>[[227,y,z],[1,0,0]]),{parent:'rack-board-cover',specBasis:'est',head:'pan'});
  // cable chains
  ctx({asm:'rack',step:12,src:['rack','rboard']});
  const link=[U(box(-5,-3.8,-4.6,4.6,-4,4),box(3.8,5,-4.6,4.6,-4,4),box(-5,5,-2.4,2.4,-4,-3),box(-5,5,-2.4,2.4,3,4)),'black'];
  const pA=loop(YA-1,-64,YB-8,-92,232), pB=loop(YC-1,76,YB-8,104,232);
  P('rack-chain-a','חוליית שרשרת כבלים (1, 3, 5)','Cable chain link (docks 1, 3, 5)',{d:[-1,-.7,-.3],k:34,basis:'photo'},[link],links(181,pA,9.6));
  P('rack-chain-b','חוליית שרשרת כבלים (2, 4, 6)','Cable chain link (docks 2, 4, 6)',{d:[-1,-.7,.3],k:38,basis:'photo'},[link],links(203,pB,9.6));
  const cab=(x,p,z)=>[path([...p.map(([a,c])=>[x,a,c]),[x+6,YB-14,p.at(-1)[1]+(z-p.at(-1)[1])*.3],[213,YB-12,z]],1.7,{n:7,seg:60}),'orange'];
  P('rack-cable-a','כבל עמדות 1, 3 ו-5','Cable of docks 1, 3, 5',{d:[-1,-1,-.3],k:46},cab(181,pA,-46)); P('rack-cable-b','כבל עמדות 2, 4 ו-6','Cable of docks 2, 4, 6',{d:[-1,-1,.3],k:50},cab(203,pB,62));
  P('rack-main-cable','כבל המתלה ללוח הראשי','Rack to MC board cable',{d:[1,-1,-.4],k:54},[path([[222,by0+8,bz0],[226,by0-4,bz0-16],[230,216,bz0-60],[230,208,-150]],1.5,{n:7}),'black']);
  // latch actuator at the rear end
  ctx({asm:'rack',step:12,src:['lact','cintro']});
  const ax=(x0,x1,y0,y1,z0,z1,r=1.4,c=.4)=>rbox(x0,x1,y0,y1,z0,z1,r,c,'x');
  P('latch-act-body','גוף מפעיל התפס','Latch actuator body',{d:[0,1,-1],k:30},[ax(217,230.9,455,488,-168,-128,2).subtract(U(ax(215,227.6,458,484,-164,-133,1.4,0),cyl('y',222,-148,2.3,480,492,16),box(220,225,450,460,-151,-145))),'black']);
  P('latch-act-cover','מכסה מפעיל התפס','Latch actuator cover',{d:[-1,1,-1],k:44,basis:'photo'},[ax(215.4,216.95,455,488,-168,-128,2,.3),'black']);
  P('latch-act-rod','פין דחיפה','Actuator push rod',{d:[-.4,1,-1],k:36},[U(cyl('y',222,-148,2.2,462,490,16),cyl('y',222,-148,3.8,466,468,18),box(220.4,223.6,452,462.1,-150.4,-145.6)),'steel']);
  P('latch-act-spring','קפיץ מפעיל התפס','Actuator spring',{d:[-.7,1,-1],k:40},[spring('y',222,-148,3.4,.4,468.4,479.6,6),'zinc']);
  P('latch-act-board','חיישן מצב הפין','Push rod position sensor',{d:[-.4,.6,-1],k:42},[[box(225.6,226.8,464,480,-142,-134),'pcb'],[box(224.4,225.58,470,473,-140,-136),'chip']]);
  P('latch-act-cable','כבל מפעיל התפס','Latch actuator cable',{d:[0,.2,-1],k:48},[path([[226,462,-136],[228,450,-140],[229,380,-120],[229,310,-80],[224,274,-50]],1,{n:6}),'black']);
  S('latch-act-screw','בורג מפעיל התפס','Latch actuator screw','M3*8',[[484.5,-164],[484.5,-132],[472,-130.6]].map(([y,z])=>[[215.4,y,z],[-1,0,0]]),{parent:'latch-act-cover',specBasis:'est'});
}
// the H2C bed is narrower and sits a little to the left, to leave room for the rack
export function shiftBed(dx,edge){ const keep=new Set(['bed-carrier','z-nut','z-nut-screw','z-lin-bearing','bed-cable','bed-ground-screw']); for(const p of parts) if(p.asm==='bed'&&!keep.has(p.id)) p.at=p.at.map(m=>new THREE.Matrix4().makeTranslation(dx,0,0).multiply(m));
  const c=parts.find(p=>p.id==='bed-carrier'); c.bodies[0][0]=c.bodies[0][0].subtract(box(edge,300,200,320,-190,140)); }
