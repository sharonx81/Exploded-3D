// Prusa Signature Oak: solid oak body, push-to-open side doors, glass door, ribbed panels with brass controls, top panel with quarter-turn locks
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,CrossSection,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { pcb,loc } from '../../engine/std.mjs';
import { hexNut,sqNut,word } from './g.mjs';
const PI=Math.PI, X2=(a,p,q)=>[Math.min(a*p,a*q),Math.max(a*p,a*q)], U2=(L)=>CrossSection.union(L);
export const OAK={W:235,Xi:203,yb:4,H:615,t:32,zB:-246,zF:266,dz:[-195,85],dy:[105,405],c:42,LZ:[-190,-75,40,155]};
const O=OAK, yT=O.H-O.t, yB=O.yb+O.t;
const oct=(i)=>{ const [a,b]=O.dz,[y0,y1]=O.dy,c=O.c-i*.414; return cs([[a+i+c,y0+i],[b-i-c,y0+i],[b-i,y0+i+c],[b-i,y1-i-c],[b-i-c,y1-i],[a+i+c,y1-i],[a+i,y1-i-c],[a+i,y0+i+c]]); };
export const badge=(x,y,z)=>{ const L=[['SIGNATURE',2.7,.62,3],['OAK',2.7,.62,-1.6]]; return [[ext('z',cs([[x-13,y+11],[x+13,y+11],[x+13,y-7],[x+7,y-13],[x-13,y-13]]),z+.02,z+1.1),'gold'],[U(L.map(([s,h,w,dy])=>{ const q=word(s,h,w); return ext('z',q,z+1.11,z+1.35).translate([x-11.4,y+dy,0]); })),'black']]; };
// glued oak staves: seams along u every ~52 mm and short grain lines, as thin inlays. Section in (u,v)
export const grain=(u0,u1,v0,v1,seed=3,{p=52,n=.0011,w=.55}={})=>{ let s=seed*7919+13; const rnd=()=>(s=(s*16807)%2147483647)/2147483647, L=[]; const m=Math.max(1,Math.round((v1-v0)/p)); 
  for(let i=1;i<m;i++){ const v=v0+(v1-v0)*i/m+(rnd()-.5)*8; L.push(rect(u0,u1,v-.28,v+.28)); }
  const k=Math.round((u1-u0)*(v1-v0)*n); for(let i=0;i<k;i++){ const l=Math.min(24+rnd()*110,(u1-u0)*.96),u=u0+rnd()*(u1-u0-l),v=v0+1+rnd()*(v1-v0-2),h=w*(.45+rnd()*.6),b=(rnd()-.5)*l*.02; L.push(cs([[u,v],[u+l*.4,v-h/2+b],[u+l,v+b*2],[u+l*.5,v+h/2+b]])); } return U2(L); };
// quarter-turn lock on the top edge. Local: X along the edge, Y up from the edge, -Z towards the inside of the machine
export function locks(s){ const M=[...O.LZ.map(z=>mat(T(-O.W+18,yT,z),RY(-PI/2))),...O.LZ.map(z=>mat(T(O.W-18,yT,z),RY(PI/2))),mat(T(-62,yT,O.zB+11),RY(PI)),mat(T(62,yT,O.zB+11),RY(PI)),mat(T(0,yT,233.6))]; const o={qtyBasis:'doc',basis:'photo'};
  ctx({asm:'oak',step:14,src:s});
  P('lock-body','נעילת רבע סיבוב של המכסה: גוף','Quarter-turn lock, body',{d:[0,1,0],k:20,...o},[[rbox(-24,24,-24,-1.4,-6,6,2,.3,'y').subtract(U(cyl('z',0,-13,8.2,-7,3,24),box(-15,15,-9,0,-2,2))),'zinc']],M);
  P('lock-cam','נעילת המכסה: דיסקית עם שקע אלן 4 מ״מ','Lock cam, 4 mm hex',{d:[0,1,0],k:22,...o},[[cyl('z',0,-13,8,-5.9,2.8,24).subtract(ext('z',CrossSection.circle(2.3,6).translate([0,-13]),-9,-1)),'steel'],[H(cyl('z',3,-8,2.6,-1.6,1.6,14),cyl('z',11,-4,2.6,-1.6,1.6,14)),'steel']],M);
  ctx({asm:'lid',step:15,src:s});
  P('lock-strike','לוחית נגדית של הנעילה במכסה','Lock strike plate',{d:[0,-1,0],k:6,...o},[[box(-22,22,.04,2,-6,6).subtract(U(box(-13,13,-1,3,-2.6,2.6),cyl('y',-17.5,0,1.9,-1,3,12),cyl('y',17.5,0,1.9,-1,3,12))),'zinc']],M);
  S('strike-screw','בורג עץ של הלוחית הנגדית','Strike plate wood screw','M3*12',M.flatMap(m=>loc(m,[[[-17.5,.05,0],[0,-1,0]],[[17.5,.05,0],[0,-1,0]]])),{parent:'lock-strike',head:'flat',m:'zinc',specBasis:'est',qtyBasis:'est'}); }
export function body(G,o={}){ const SR=o.src||{}, s=[SR.oak||'oak'], sb=[SR.unbox||'unbox'];
  asm('oak','גוף אלון'); asm('lid','מכסה אלון עליון'); ctx({asm:'oak',step:1,src:s});
  const cap=(up)=>cs(up?[[-O.W,yT+.03],[O.W,yT+.03],[O.W-O.t,O.H],[-O.W+O.t,O.H]]:[[-O.W+O.t,O.yb],[O.W-O.t,O.yb],[O.W,yB-.03],[-O.W,yB-.03]]);
  P('oak-bottom','לוח אלון תחתון','Oak bottom panel',{d:[0,-1,0],k:10,basis:'photo'},[[cham('z',cap(false),O.zB,O.zF,1.4).subtract(U([-1,1].flatMap(a=>[-150,-30,90,195].map(z=>cyl('y',a*(O.W-26),z,5.6,0,O.yb+19,20))))),'oak'],[ext('z',grain(O.yb+1.6,yB-1.6,-O.Xi,O.Xi,5,{p:58,n:.0006}).rotate(90).mirror([1,0]).translate([0,0]),O.zF-.2,O.zF+.05).add(ext('z',grain(O.yb+1.6,yB-1.6,-O.Xi,O.Xi,6,{p:58,n:.0006}).rotate(90).mirror([1,0]),O.zB-.05,O.zB+.2)),'oakdark'],[box(-O.Xi+1,O.Xi-1,yB+.25,yB+.55,O.zB+23,225),'pblack']]);
  const side=(a)=>{ let g=box(...X2(a,O.Xi,O.W),yB,yT,O.zB,O.zF).subtract(ext('x',oct(0),...X2(a,O.Xi-1,O.W+1))); g=g.subtract(box(...X2(a,O.Xi+3,O.W-3),yT-1.3,yT+1,O.zB+26,226)); return [[g,'oak'],[ext('x',grain(O.zB+2,O.zF-2,yB+1,yT-1,a>0?11:12).subtract(oct(-1)),...X2(a,O.W-.2,O.W+.05)).add(ext('z',grain(yB+1,yT-1,O.Xi+2,O.W-2,a>0?13:14,{p:90,n:.0009}).rotate(90).mirror([1,0]).mirror([a>0?0:1,0]),O.zF-.2,O.zF+.05)),'oakdark'],[box(...X2(a,O.Xi-.55,O.Xi-.25),yB+.4,yT-.4,O.zB+22.5,225.5).subtract(U(ext('x',oct(0),...X2(a,O.Xi-2,O.Xi+2)),...O.LZ.map(z=>cyl('x',yT-13,z,8.2,...X2(a,O.Xi-2,O.Xi+2),20)))),'pblack']]; };
  P('oak-left','דופן אלון שמאלית','Oak side panel, left',{d:[-1,0,0],k:12,basis:'photo'},side(-1)); P('oak-right','דופן אלון ימנית','Oak side panel, right',{d:[1,0,0],k:12,basis:'photo'},side(1));
  const frameSec=rect(-O.Xi+.05,O.Xi-.05,yB+.05,yT-.05);
  P('oak-back','מסגרת אלון אחורית','Oak rear frame',{d:[0,0,-1],k:14,basis:'photo'},[[ext('z',frameSec.subtract(rect(-168,168,99,548,6)),O.zB,O.zB+22).subtract(box(-G.X+23.2,G.X-23.2,G.base-.2,G.H-30.7,O.zB-1,O.zB+1.75)),'oak'],[ext('z',grain(yB+1,yT-1,-O.Xi+1,O.Xi-1,9).rotate(90).mirror([1,0]).subtract(rect(-184,184,87,560)),O.zB-.05,O.zB+.2),'oakdark'],[ext('z',frameSec.offset(-.4).subtract(rect(-168,168,99,548,6)),O.zB+22.25,O.zB+22.55),'pblack']]);
  const J=[-1,1].flatMap(a=>[-205,-90,30,150,235].map(z=>[a*(O.W-22),z]));
  P('dowel','פין עץ','Wooden dowel',{d:[0,-1,0],k:4,basis:'photo',qtyBasis:'photo'},[cham('y',circ(0,0,4,14),-12,12,1.2),'cream'],[...J.map(([x,z])=>T(x,yB,z)),...[-1,1].flatMap(a=>[-132,-17,98,205].map(z=>T(a*(O.W-22),yT,z))),T(-150,yB,O.zB+11),T(150,yB,O.zB+11),T(-150,yT,O.zB+11),T(150,yT,O.zB+11)]);
  S('oak-joint-screw','בורג חיבור לוח תחתון לדפנות','Bottom to side joint screw','M6*50',[-1,1].flatMap(a=>[-150,-30,90,195].map(z=>[[a*(O.W-26),O.yb+19,z],[0,-1,0]])),{parent:'oak-bottom',basis:'est',specBasis:'est',qtyBasis:'est'});
  S('oak-back-screw','בורג המסגרת האחורית','Rear frame screw','M4*40',[...[-1,1].flatMap(a=>[70,230,390,540].map(y=>[[a*191,y,O.zB],[0,0,-1]])),[[-90,62,O.zB],[0,0,-1]],[[90,62,O.zB],[0,0,-1]]],{parent:'oak-back',head:'pan',basis:'photo',specBasis:'est',qtyBasis:'photo'});
  P('oak-cleat','קורת חיבור פנימית','Inner corner cleat',{d:[0,0,1],k:16,basis:'est'},[box(-9,9,0,150,O.zB+22.4,O.zB+40),'pblack'],[T(-193.6,90,0),T(193.6,90,0),T(-193.6,418,0),T(193.6,418,0)]);
  P('foot','רגלית גומי','Rubber foot',{d:[0,-1,0],k:20,basis:'est'},[cham('y',circ(0,0,14,28),0,O.yb-.03,.8,0),'rubber'],[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>T(a*170,0,b>0?215:-195)));
  ctx({asm:'oak',step:2,src:s});
  P('floor-batten','קורת תמיכה לשלדת המדפסת','Chassis support batten',{d:[0,-.4,0],k:18,basis:'est'},[box(-7.5,7.5,64,G.base-1.55,-200,200),'pblack'],[T(-190.5,0,0),T(190.5,0,0)]);
  S('batten-screw','בורג קורת התמיכה לדופן','Batten screw','M4*30',[-1,1].flatMap(a=>[-160,0,160].map(z=>[[a*183,72,z],[-a,0,0]])),{parent:'floor-batten',basis:'est',specBasis:'est',qtyBasis:'est'});
  S('floor-screw','בורג לוח הבסיס לקורות','Base panel to batten screw','M4*16',[-1,1].flatMap(a=>[-180,-60,60,180].map(z=>[[a*190.5,G.base,z],[0,1,0]])),{parent:'bottom-panel',head:'pan',basis:'est',specBasis:'est',qtyBasis:'est'});
  P('edge-strip','פס שחור על שפת הדופן','Black edge strip',{d:[0,1,0],k:18,basis:'photo'},[box(-12.7,12.7,yT-1.28,yT-.04,O.zB+26.2,225.8).subtract(U(...O.LZ.map(z=>box(-3,3,0,900,z-22,z+22)),...[-132,-17,98,205].map(z=>cyl('y',-6,z,4.3,0,900,14)),...[-132,-17,98,205].map(z=>cyl('y',6,z,4.3,0,900,14)))),'pblack'],[T(-O.W+16,0,0),T(O.W-16,0,0)]);
  locks([SR.top||'top']);
  // ---- top panel: slots at its front, a slide below them that the print head moves
  ctx({asm:'lid',step:15,src:[SR.top||'top']}); const zv=[98,174], ns=33, sl=(dx,w,p=0)=>U([...Array(ns)].map((_,i)=>box((i-16)*11-w/2+dx,(i-16)*11+w/2+dx,0,900,zv[0]+p,zv[1]-p)));
  P('oak-top','מכסה אלון עליון','Oak top panel',{d:[0,1,0],k:20,basis:'photo'},[[cham('z',cap(true),O.zB,O.zF,1.4).subtract(U(sl(0,4.6),box(-196,196,0,yT+14,86,186))),'oak'],[ext('y',grain(O.zB+2,O.zF-2,-O.W+O.t+2,O.W-O.t-2,21).rotate(90).mirror([1,0]).subtract(rect(-181,181,zv[0]-2,zv[1]+2)),O.H-.2,O.H+.05).add(ext('z',grain(yT+1.6,O.H-1.6,-O.Xi,O.Xi,7,{p:58,n:.0006}).rotate(90).mirror([1,0]),O.zF-.2,O.zF+.05)),'oakdark'],[box(-O.Xi+2,O.Xi-2,yT-.55,yT-.25,O.zB+24,225).subtract(box(-196,196,0,900,86,186)),'pblack']]);
  P('vent-plate','מסגרת פתחי האוורור','Vent frame',{d:[0,-1,0],k:8,basis:'photo'},[box(-195.6,195.6,yT+9.6,yT+13.8,86.4,185.6).add(U(box(-195.6,195.6,yT+.3,yT+9.7,86.4,89),box(-195.6,195.6,yT+.3,yT+9.7,183,185.6))).subtract(sl(0,5.4)),'pblack'],[T(0,0,0)]);
  P('vent-slide','מחוון סגירת האוורור','Vent slide',{d:[0,-1,0],k:4,basis:'photo'},[box(-188,184,yT+6.6,yT+9.4,92,180).subtract(U(sl(5.5,5.4),...[-150,0,150].map(x=>ext('y',stad([x-5,95],[x+5,95],1.7),0,900)))),'smokeblack']);
  P('vent-lever','זרוע האוורור לראש ההדפסה','Vent lever',{d:[0,-1,0],k:2,basis:'photo'},[U(rbox(-14,40,yT+2.6,yT+6.4,120,130,2,.3),H(box(-14,-4,yT+2.6,yT+6,120,130),box(-26,-20,yT-26,yT-24,86,90))),'pblack']);
  S('vent-plate-screw','בורג מסגרת האוורור','Vent frame screw','M3*12',[-180,-60,60,180].flatMap(x=>[87.7,184.3].map(z=>[[x,yT+.3,z],[0,-1,0]])),{parent:'vent-plate',m:'zinc',basis:'photo',specBasis:'est',qtyBasis:'est'});
  S('vent-lever-screw','בורג זרוע האוורור','Vent lever screw','M3*8',[[[8,yT+2.6,125],[0,-1,0]],[[32,yT+2.6,125],[0,-1,0]]],{parent:'vent-lever',m:'zinc',basis:'photo',specBasis:'est'});
  P('vent-gasket','רצועת איטום המכסה','Top panel seal',{d:[0,-1,0],k:9,basis:'est'},[box(-188,188,yT-1.4,yT-.36,-3,3),'foam'],[T(0,0,O.zB+34),T(0,0,78)]);
}
export function doors(G,o={}){ const SR=o.src||{}, sb=[SR.unbox||'unbox'], s=[SR.oak||'oak']; asm('panels','דלתות צד, מגירת כלים וגליל'); 
  for(const a of [-1,1]){ const id=a<0?'l':'r', q=a<0?'שמאלית':'ימנית', en=a<0?'left':'right'; ctx({asm:'panels',step:13,src:a<0?sb:s});
    const e=(i,p,r)=>ext('x',oct(i),...X2(a,p,r)), D={d:[a,0,0]};
    P('sdoor-'+id,'דלת צד '+q+' מאלון','Oak push door, '+en,{...D,k:30,basis:'photo'},[[e(1.2,213.2,O.W),'oak'],[ext('x',grain(O.zB+2,O.zF-2,yB+1,yT-1,a>0?11:12).intersect(oct(2)),...X2(a,O.W-.2,O.W+.05)),'oakdark']]);
    P('sdoor-tray-'+id,'מגש פנימי של הדלת ה'+q,'Door inner tray, '+en,{...D,k:22,basis:'photo'},[e(4,208.6,213.15).add(e(10,172,208.7).subtract(e(13,170,208.7))),'pblack']);
    P('sdoor-seal-'+id,'איטום הדלת ה'+q,'Door seal, '+en,{...D,k:18,basis:'est'},[e(4.6,205,208.55).subtract(e(9.4,204,209)),'foam']);
    S('sdoor-tray-screw-'+id,'בורג המגש לדלת ה'+q,'Door tray screw, '+en,'M3*16',[[-170,170],[60,170],[-170,340],[60,340],[-55,122],[-55,388]].map(([z,y])=>[[a*208.6,y,z],[-a,0,0]]),{parent:'sdoor-tray-'+id,head:'pan',basis:'est',specBasis:'est',qtyBasis:'est'});
    const hy=[165,345]; P('sdoor-hinge-'+id,'ציר נסתר בדלת ה'+q,'Concealed hinge, '+en,{d:[a*.6,0,-1],k:26,basis:'est'},[[U(cyl('x',0,-174,13,...X2(a,214,226),28),box(...X2(a,205,213.6),-7,7,-206,-170),box(...X2(a,203.6,206.5),-14,14,-222,-198)),'zinc']],hy.map(y=>T(0,y,0)));
    S('sdoor-hinge-screw-'+id,'בורג הציר בדלת ה'+q,'Hinge screw, '+en,'M4*16',hy.flatMap(y=>[-9.5,9.5].map(k=>[[a*203.6,y+k,-210],[-a,0,0]])),{parent:'sdoor-hinge-'+id,head:'flat',m:'zinc',basis:'est',specBasis:'est',qtyBasis:'est'});
    P('push-latch-'+id,'תפס לחיצה של הדלת ה'+q,'Push-to-open latch, '+en,{d:[-a*.4,0,1],k:24,basis:'est'},[[box(...X2(a,206,228),-9,9,88,104),'black'],[cyl('x',0,81,4,...X2(a,206.2,212.8),16).add(box(...X2(a,206.2,209),-3,3,80,92)),'zinc']],[T(0,255,0)]);
    S('push-latch-screw-'+id,'בורג תפס הלחיצה ה'+q,'Push latch screw, '+en,'M3*16',[[a*206,248.5,98],[a*206,261.5,98]].map(p=>[p,[-a,0,0]]),{parent:'push-latch-'+id,head:'pan',basis:'est',specBasis:'est',qtyBasis:'est'}); }
  // left door: ridges for two spare sheets and the tool organisers
  ctx({asm:'panels',step:13,src:sb}); const xl=-208.5;
  P('sheet-ridge','מסילה ליריעות הדפסה','Print sheet ridge',{d:[1,0,0],k:30,basis:'photo'},[box(xl,xl+15,0,4,-160,50).subtract(U(box(xl+3,xl+6,-1,9,-161,51),box(xl+8,xl+11,-1,9,-161,51))),'pblack'],[T(0,382,0),mat(T(0,168,0))]);
  P('spare-sheet','יריעת הדפסה נוספת','Spare print sheet',{d:[1,0,0],k:34,basis:'photo'},[box(-.4,.4,150,386,-168,58),'pei'],[T(xl+4.5,0,0),T(xl+9.5,0,0)]);
  P('tool-bin','מגירת כלים בדלת','Tool bin in the door',{d:[1,-.3,0],k:38,basis:'photo'},[rbox(xl+16,xl+34,121,165,-150,40,2,.4,'y').subtract(rbox(xl+17.6,xl+32.4,123,170,-148,38,1.4,0,'y')),'pblack']);
  const org=(z0,z1,n)=>rbox(xl+18,xl+32,123.2,172,z0,z1,1.6,.4,'y').subtract(U([...Array(n)].map((_,i)=>cyl('y',xl+25,z0+(i+.5)*(z1-z0)/n,Math.min(4.6,(z1-z0)/n/2-1.4),128,180,14))));
  P('tool-organizer-a','מארגן כלים: פלייר, אלן ונחירים','Tool organiser, pliers and keys',{d:[1,.5,0],k:42,basis:'photo'},[org(-147,-62,7),'pblack']);
  P('tool-organizer-b','מארגן כלים: מברג ומפתחות','Tool organiser, screwdriver',{d:[1,.5,0],k:42,basis:'photo'},[org(-58,-14,3),'pblack']);
  P('tool-organizer-c','מארגן כלים: מברשת נחיר','Tool organiser, nozzle brush',{d:[1,.5,0],k:42,basis:'photo'},[org(-10,36,2),'pblack']);
  // right door: spool holder inside the body
  const y=256,z=-55; ctx({asm:'panels',step:13,src:s});
  P('spool-puck','בסיס מחזיק הגליל','Spool holder base',{d:[-1,0,0],k:30,basis:'photo'},[U(cyl('x',y,z,30,203.6,208.55,48),cyl('x',y,z,22,186,203.7,44)).subtract(cyl('x',y,z,15.4,180,204,36)),'pblack']);
  S('spool-puck-screw','בורג בסיס הגליל','Spool holder screw','M3*12',[[-26,0],[26,0],[0,26],[0,-26]].map(([p,r])=>[[203.6,y+p,z+r],[-1,0,0]]),{parent:'spool-puck',head:'pan',basis:'est',specBasis:'est'});
  P('spool-holder','מחזיק גליל פנימי','Inner spool holder',{d:[-1,0,0],k:36,basis:'photo'},[U(cyl('x',y,z,15,140,203,36),cyl('x',y,z,24.5,146,185.8,44),cyl('x',y,z,30,140,146.1,44)).subtract(cyl('x',y,z,11,145,210,32)),'pblack']); }
export function frontOak(G,o={}){ const SR=o.src||{}, s=[SR.oak||'oak'], sb=[SR.unbox||'unbox'], zf=248, zr=226, W=202.4; asm('front','דלת זכוכית ולוח בקרה'); ctx({asm:'front',step:12,src:s});
  const ribs=(y0,y1)=>{ const g=[]; for(let x=-W+10;x<W-4;x+=15.6) g.push(rect(x-2.6,x+2.6,zf-5,zf+1)); return ext('y',rect(-W,W,zr,zf).subtract(U2(g)),y0,y1); };
  P('ribs-bottom','לוח מחורץ תחתון','Lower ribbed panel',{d:[0,0,1],k:8,basis:'photo'},[ribs(yB+.05,94),'pblack']);
  let up=ribs(500,yT-.4).add(U(box(97,129,500,553,zf-5.1,zf),box(146,176,500,530,zf-5.1,zf))); up=up.subtract(U(box(16.6,90.4,520.6,570.4,zr-1,zf+1),box(4,104,512,576,zr-1,zr+9),cyl('z',110,542.5,4.4,zr-1,zf+1,18),cyl('z',110,522.5,3,zr-1,zf+1,14),rbox(153.4,162.6,517,529,zr-1,zf+1,3,0,'z'),box(100,170,510,556,zr-1,zf-7)));
  P('ribs-top','לוח מחורץ עליון','Upper ribbed panel',{d:[0,0,1],k:8,basis:'photo'},[up,'pblack']);
  const BR=[[-193,50],[-193,74],[193,50],[193,74],[-138,520],[-138,555],[193,520],[193,555]]; P('panel-bracket','זווית הלוח המחורץ','Ribbed panel bracket',{d:[0,0,-1],k:4,basis:'est'},[box(-9,9,-9,9,zr-14,zr-.05).subtract(box(-7,7,-7,7,zr-15,zr-3)),'pblack'],BR.map(([x,y])=>T(x,y,0)));
  S('panel-screw','בורג הלוח המחורץ (מבפנים)','Ribbed panel screw, from inside','M4*16',BR.map(([x,y])=>[[x,y,zr-3.05],[0,0,-1]]),{parent:'panel-bracket',head:'pan',basis:'est',specBasis:'est',qtyBasis:'est'});
  // controls: 3.5 inch touch screen, brass knob, button and USB drive
  P('lcd-panel','מסך מגע 3.5 אינץ׳','3.5 inch touch screen',{d:[0,0,1],k:16,basis:'photo'},[[rbox(16.9,90.1,520.9,570.1,zf-9,zf-2.4,1,.2,'z'),'glass'],[U([0,1,2].flatMap(i=>[0,1].filter(j=>i||!j).map(j=>rbox(26+i*20,38+i*20,531+j*18,543+j*18,zf-2.38,zf-2.2,1.4,0,'z')))),'uigrey'],[rbox(26,38,549,561,zf-2.38,zf-2.2,1.4,0,'z'),'gold']]);
  const lh=[[8,516],[100,516],[8,572],[100,572]];
  P('lcd-board','לוח המסך','xLCD board',{d:[0,0,-1],k:10,basis:'photo'},pcb(98,62,{conns:[[-40,-24,14,7,5],[34,-24,12,7,5]],chips:[[18,8,10,10,1.4],[-24,6,7,7,1.2],[0,-8,6,6,1.2]],holes:lh.map(([x,y])=>[x-54,y-544]).map(([a,b])=>[a,-b]),fill:16}),[mat(T(54,544,zr-4.4),RX(-PI/2)),].map(m=>m));
  S('lcd-screw','בורג לוח המסך','Display board screw','M3*8',lh.map(([x,y])=>[[x,y,zr-6.1],[0,0,-1]]),{parent:'lcd-board',head:'pan',specBasis:'est',basis:'est'});
  P('knob','כפתור סיבוב מפליז','Brass knob',{d:[0,0,1],k:26,basis:'photo'},[[cham('z',circ(110,542.5,10.6,40),zf+.3,zf+7,.2,0).add(cham('z',circ(110,542.5,13,44),zf+7,zf+20,1.6)),'gold']]);
  P('encoder','מקודד סיבובי','Rotary encoder',{d:[0,0,-1],k:12,basis:'est'},[[box(103,117,535.5,549.5,zr-5,zr+3),'zinc'],[cyl('z',110,542.5,3,zr+3.02,zf+10,14),'steel']]);
  P('reset-button','כפתור איפוס מפליז','Brass reset button',{d:[0,0,1],k:24,basis:'photo'},[[cham('z',circ(110,522.5,4.6,24),zf+.1,zf+4,.1,1).add(cyl('z',110,522.5,2.4,zr-2,zf+.2,12)),'gold']]);
  P('usb-socket','שקע USB-C','USB-C socket',{d:[0,0,-1],k:14,basis:'photo'},[rbox(153.8,162.2,518,528,zr-6,zr+8,2.4,0,'z').subtract(rbox(155.6,160.4,519.6,526.4,zr-3,zr+9,1.8,0,'z')),'zinc']);
  P('usb-drive','כונן USB מפליז','Brass USB drive',{d:[0,0,1],k:30,basis:'photo'},[[rbox(152.4,163.6,514,532,zf+.5,zf+16,4.6,.8,'z').add(rbox(156,160,520,526,zr+2,zf+.6,1.5,0,'z')),'gold'],[U([0,1,2,3,4].map(i=>box(152.2,163.8,515.6,530.4,zf+3+i*1.8,zf+3.7+i*1.8))),'amberdeep']]);
  P('lcd-cable','כבל המסך','xLCD cable',{d:[0,0,-1],k:30},[path([[86,528,zr-9],[120,532,zr-20],[180,520,190],[194,496,150],[194,470,40],[193,452,-80],[186,436,-140]],2.6,{n:8}),'black']);
  P('cable-clip','תפס כבל שננעץ בעץ','Cable clip',{d:[-1,0,0],k:32,src:[SR.top||'top']},[tube('z',0,0,5,3.4,-3,3,16).add(cyl('x',0,0,2.2,3.6,10,10)),'black'],[T(193.4,471,48),T(193,455,-60)]);
  // glass door between the ribbed panels
  ctx({asm:'front',step:13,src:s}); const d0=95,d1=499, gz=[241,246];
  P('door','דלת זכוכית','Glass door',{d:[0,0,1],k:34,basis:'photo'},[box(-201.6,201.6,d0,d1,...gz),'smoke']);
  P('door-border','מסגרת שחורה מודפסת על הזכוכית','Printed black border of the glass',{d:[0,0,1],k:33,basis:'photo',noThumb:false},[ext('z',rect(-201.6,201.6,d0,d1).subtract(rect(-186,176,d0+14,d1-14,3)),gz[0]-.3,gz[0]-.02),'black']);
  P('door-seal','איטום הדלת','Door seal',{d:[0,0,1],k:28,basis:'est'},[ext('z',rect(-196,196,d0+3,d1-3,3).subtract(rect(-190,190,d0+9,d1-9,3)),236.6,gz[0]-.32),'foam']);
  P('door-stop','סף הדלת','Door stop frame',{d:[0,0,-1],k:6,basis:'est'},[ext('z',rect(-202.4,202.4,94.4,499.6).subtract(rect(-184,184,d0+17,d1-17)),zr+.2,236.4),'pblack']);
  const hy=[150,444]; P('door-hinge','ציר מתכת של הדלת','Metal door hinge',{d:[-.5,0,-.4],k:20,basis:'est'},[[U(rbox(-199,-172,-13,13,gz[0]-3.4,gz[0]-.35,2,.4,'z'),cyl('y',-198.4,gz[0]-3.6,3.2,-13,13,18)),'dark'],[cyl('y',-198.4,gz[0]-3.6,1.5,-17,17,12),'steel']],hy.map(y=>T(0,y,0)));
  S('door-hinge-screw','בורג ציר הדלת','Door hinge screw','M4*10',hy.flatMap(y=>[-7,7].map(k=>[[-179,y+k,gz[0]-3.4],[0,0,-1]])),{parent:'door-hinge',head:'pan',basis:'est',specBasis:'est',qtyBasis:'est'});
  P('door-catch','ידית הדלת','Door catch',{d:[.4,0,1],k:40,basis:'photo'},[[rbox(184,202,-13,13,gz[1]+.05,gz[1]+9,3,1,'z').subtract(box(181,196,-7,7,gz[1]+3,gz[1]+12)),'pblack']],[T(0,297,0)]);
  S('door-catch-screw','בורג ידית הדלת (מבפנים)','Door catch screw, from inside','M3*10',[289,305].map(y=>[[199,y,gz[0]-.35],[0,0,-1]]),{parent:'door-catch',head:'pan',basis:'est',specBasis:'est',qtyBasis:'est'});
  P('door-magnet','מגנט הדלת','Door magnet',{d:[0,0,-1],k:10,basis:'est'},[box(-3.5,3.5,-10,10,232.6,236.3),'magnet'],[T(194,200,0),T(194,394,0)]);
  // signed plaque on the floor, corner camera holder
  ctx({asm:'front',step:14,src:[SR.prod||'prod']}); const pw=word('250',13,2.2), po=word('SIGNATURE OAK',5,1);
  P('front-sill','מדף קדמי של תא ההדפסה','Chamber front sill',{d:[0,1,0],k:4,basis:'photo'},[box(-202.3,202.3,G.base-6,G.base,G.zf-1.4,zr-.05),'pblack']);
  P('plaque','לוחית פליז ממוספרת וחתומה','Numbered brass plaque',{d:[0,.1,-1],k:5,basis:'photo'},[[rbox(-128,-34,G.base+.05,G.base+2.2,168,206,3,.4),'gold'],[ext('y',pw.mirror([0,1]),G.base+2.22,G.base+2.45).translate([-122,0,199]).add(ext('y',po.mirror([0,1]),G.base+2.22,G.base+2.45).translate([-84,0,196])),'black']]);
  ctx({asm:'front',step:14,src:[SR.top||'top']});
  P('cam-holder','מחזיק פינתי מודפס למצלמה','Printed corner camera holder',{d:[1,.6,-1],k:42},[ext('y',cs([[-201.9,190],[-201.9,225.8],[-166,225.8],[-166,219],[-176,219],[-195,200],[-195,190]]),500,yT-14).add(U(box(-201.9,-196,470,500.1,206,225.8),box(-201.9,-150,yT-17,yT-14,178,225.8))),'pblack']);
  S('cam-holder-screw','בורג מחזיק המצלמה','Camera holder screw','M3*16',[[[-195,536,196],[1,0,0]],[[-170,536,219],[0,0,-1]]],{parent:'cam-holder',head:'pan',specBasis:'est',basis:'est'}); }
// advanced filtration: a box behind the chamber fans
export function filterBox(G,o={}){ const s=[(o.src||{}).prod||'prod'], y0=438,y1=553, z0=-312, z1=G.zb+1.5, w=62; ctx({asm:'rear',step:15,src:s});
  P('filter-gasket','אטם תיבת הסינון','Filter box gasket',{d:[0,0,-1],k:60,basis:'est'},[ext('z',rect(-w,w,y0,y1,4).subtract(rect(-w+5,w-5,y0+5,y1-5,3)),z1-2,z1-.05),'foam']);
  P('filter-tray','בסיס תיבת הסינון','Filter box base',{d:[0,0,-1],k:62,basis:'est'},[ext('z',rect(-w,w,y0,y1,4),z1-16,z1-2.05).subtract(U(ext('z',rect(-w+6,w-6,y0+6,y1-6,3),z1-12,z1),...[...Array(9)].map((_,i)=>box(-44,44,y0+14+i*11,y0+20+i*11,z1-20,z1)))),'pblack']);
  P('filter-hepa','מסנן HEPA','HEPA filter',{d:[0,0,-1],k:66,basis:'est'},[[ext('z',rect(-w+4,w-4,y0+4,y1-4,2).subtract(rect(-w+8,w-8,y0+8,y1-8,1)),z1-38,z1-16.1),'pblack'],[ext('x',cs([...Array(27)].map((_,i)=>[i%2?z1-36:z1-18,y0+9+i*(y1-y0-18)/26]).concat([...Array(27)].map((_,i)=>[(i%2?z1-34.6:z1-16.6),y0+9+i*(y1-y0-18)/26]).reverse())),-w+8.2,w-8.2),'label']]);
  P('filter-carbon','מסנן פחם פעיל','Activated carbon filter',{d:[0,0,-1],k:70,basis:'est'},[[ext('z',rect(-w+4,w-4,y0+4,y1-4,2).subtract(U2([...Array(8)].flatMap((_,i)=>[...Array(8)].map((_,j)=>CrossSection.circle(5.4,6).translate([-45.5+i*13,y0+12+j*13]))))),z1-54,z1-38.1),'dark']]);
  P('filter-cover','מארז תיבת הסינון','Filter box cover',{d:[0,0,-1],k:76,basis:'photo'},[soft('z',rect(-w-2.4,w+2.4,y0-2.4,y1+2.4,5,20),z0,z1-3,3,0).subtract(U(ext('z',rect(-w-.1,w+.1,y0-.1,y1+.1,4),z0+2.4,z1),...[...Array(11)].map((_,i)=>box(-46+i*9,-42.4+i*9,y0-9,y0+3,z0+12,z1-22)))),'powder']);
  S('filter-screw','בורג תיבת הסינון','Filter box screw','M3*12',[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>[[a*(w-3.6),b>0?y1-3.6:y0+3.6,z1-16],[0,0,-1]]),{parent:'filter-tray',basis:'est',specBasis:'est',qtyBasis:'est',m:'zinc'}); }
// parts the shared modules leave out here: rear screws into the oak, plate-to-side screws, splitter board
export const backFix=(s)=>({zb,by,X,py})=>{ S('back-oak-screw','בורג הפנל האחורי לאלון','Back panel to oak screw','M4*20',[by+30,by+120,by+210,by+300,py+40,py+100].flatMap(y=>[[[X-28.5,y,zb+1.55],[0,0,-1]],[[-X+28.5,y,zb+1.55],[0,0,-1]]]),{parent:'back-panel',head:'pan',basis:'photo',specBasis:'est',qtyBasis:'photo'});
  P('corner-key','נועל פינה מפליז','Brass corner fastener',{d:[0,0,-1],k:30,basis:'photo'},[[cyl('z',0,0,4.6,zb-.6,zb+1.5,20).add(cyl('z',0,0,2.6,zb+1.4,zb+16,14)).subtract(box(-5,5,-.8,.8,zb-1,zb+.4)),'gold']],[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>mat(T(a*(X-30),b>0?546:by+11,0),RZ(PI/4*a*b)))); };
export function extras(G){ const {X,py,base:by}=G; ctx({asm:'xy',step:7}); S('xy-oak-screw','בורג לוח CoreXY לדופן האלון','CoreXY plate to oak side screw','M4*16',[-1,1].flatMap(a=>[-150,-20,110].map(z=>[[a*(X-4.5),py+7,z],[-a,0,0]])),{parent:'xy-plate',head:'pan',basis:'est',specBasis:'est',qtyBasis:'est'});
  ctx({asm:'base',step:2}); P('stepper-splitter','לוח מפצל מנועי Z','Stepper splitter',{d:[0,-1,0],k:44},pcb(40,20,{conns:[[-12,-4,9,7,6],[0,-4,9,7,6],[12,-4,9,7,6]],holes:[[-13,6],[13,6]],fill:5}),[mat(T(0,by-6,G.zf-42),RX(PI))]);
  P('spacer-pin','פין מרווח ללוח המפצל','Spacer pin',{d:[0,-1,0],k:42},[cyl('y',0,0,2.6,by-6,by-1.6,12).add(cyl('y',0,0,1.5,by-9.6,by-5.9,10)),'ptfe'],[T(-13,0,G.zf-48),T(13,0,G.zf-48)]); }
