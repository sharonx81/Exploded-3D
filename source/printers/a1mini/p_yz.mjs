import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,belt,grid,CrossSection,T,RX,RY,RZ,place,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx,asm,STORE } from './reg.mjs';
import { XB,XC } from './p_base.mjs';
const PI=Math.PI;
// ---- NEMA-17 style stepper. Local: shaft along +Y, front face at y=0, body below.
export const motor=(id,he,en,o,M,{len=38,shaft=20,pulley=null,store,basisMain='doc',size=42}={})=>{
  const s=size/2, sc=size/42, at=[M], base={...o}, ax=(k,r)=>({d:o.d2||o.d,k:o.k+k,basis:r||'est',parent:id+'-front'});
  const sq=(y0,y1,ch)=>cham('y',cs([[-s,-s+ch],[-s+ch,-s],[s-ch,-s],[s,-s+ch],[s,s-ch],[s-ch,s],[-s+ch,s],[-s,s-ch]]),y0,y1,.4*sc);
  const hol=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[a*15.5*sc,b*15.5*sc]);
  const holes=(r,a,b)=>U(hol.map(([x,z])=>cyl('y',x,z,r*sc,a,b,10)));
  const n=(k)=>`${id}-${k}`;
  P(n('front'),he,en,{...base,basis:basisMain,store,note:'החלקים הפנימיים של המנוע הם הערכה'},[[sq(-9*sc,0,4*sc).add(cyl('y',0,0,11*sc,-.5,1.8*sc,28)).subtract(U(cyl('y',0,0,3.4*sc,-20,5),cyl('y',0,0,8*sc,-9.1*sc,-5*sc,24),holes(1.5,-20,5))),'alu']],at);
  const poles=[...Array(8)].map((_,i)=>box(-2.6*sc,2.6*sc,-len+9*sc,-9.02*sc,11.6*sc,17*sc).rotate([0,i*45,0]));
  P(n('stator'),he+': סטטור',en+' stator',{...base,...ax(1)},[[sq(-len+9*sc,-9.02*sc,3*sc).subtract(U(cyl('y',0,0,16.6*sc,-99,9,32),holes(1.6,-99,9))).add(U(poles)),'black'],
    [U([...Array(8)].map((_,i)=>rbox(-4.2*sc,4.2*sc,-len+7.4*sc,-7.4*sc,12.4*sc,15.8*sc,1.4*sc,0,'z').subtract(box(-2.7*sc,2.7*sc,-len+8.9*sc,-8.9*sc,0,30)).rotate([0,i*45,0]))),'copper']],at);
  P(n('rotor'),he+': רוטור',en+' rotor',{...base,...ax(2),parent:n('front')},[[gear('y',0,0,11.2*sc,25,-len+10*sc,-len/2-1,2.55*sc,.7*sc).add(gear('y',0,0,11.2*sc,25,-len/2+1,-10*sc,2.55*sc,.7*sc)),'steel'],[tube('y',0,0,9*sc,2.55*sc,-len/2-.99,-len/2+.99),'magnet']],at);
  P(n('shaft'),he+': ציר',en+' shaft',{...base,...ax(3)},[[cyl('y',0,0,2.5*sc,-len+3*sc,shaft,16,.4),'steel']],at);
  P(n('bearing'),he+': מסב',en+' bearing',{...base,...ax(4)},bearing(7.8*sc,2.55*sc,4*sc),[mat(M,T(0,-9*sc,0)),mat(M,T(0,-len+4.4*sc,0))]);
  P(n('rear'),he+': מכסה אחורי',en+' rear cap',{...base,...ax(5)},[[sq(-len,-len+8.98*sc,4*sc).subtract(U(cyl('y',0,0,8*sc,-len+4.3*sc,0,24),holes(1.6,-99,9))),'alu'],[box(-7*sc,7*sc,-len+1,-len+8*sc,s+.01,s+4*sc),'cream']],at);
  S(n('through'),he+': בורג ארוך',en+' through screw',`M3*${Math.round(len-3)}`,hol.map(([x,z])=>[[x,-len+1.2,z],[0,-1,0]]),{...base,parent:n('rear'),basis:'est',m:'zinc'});
  parts_at_fix(M,n('through'));
  if(pulley){ const [a,b,r]=pulley; P(n('pulley'),he+': גלגל שיניים לרצועה',en+' pulley',{...base,d:o.dp||o.d.map(v=>-v),k:o.k+1,basis:'photo'},[[U(gear('y',0,0,r,20,a+1.2,b-1.2,2.55,.7),tube('y',0,0,r+1.8,2.55,a,a+1.2,24),tube('y',0,0,r+1.8,2.55,b-1.2,b,24)),'black']],at); }
};
import { parts } from './reg.mjs';
const parts_at_fix=(M,id)=>{ const p=parts.find(q=>q.id===id); p.at=p.at.map(m=>mat(M,m)); };
export { parts_at_fix };
export const bearing=(R,r,h)=>[[U(tube('y',0,0,R,R*.82,0,h,20),tube('y',0,0,r+(R-r)*.24,r,0,h,16)),'steel'],[U([...Array(7)].map((_,i)=>{const a=i/7*2*PI,m=(r+(R-r)*.24+R*.82)/2;return cyl('y',m*Math.cos(a),m*Math.sin(a),(R*.82-r-(R-r)*.24)/2.1,h*.2,h*.8,8);})),'zinc'],[tube('y',0,0,R*.815,r+(R-r)*.25,h*.02,h*.14,16),'black']];

// =============== Y axis ===============
asm('y','ציר Y ומשטח החימום');
ctx({asm:'y',step:1,src:['yz']});
const x0=XB-24,x1=XB+24;
const beam=box(x0,x1,8,54,-136,138).subtract(box(x0+1.6,x1-1.6,6,52.4,-140,140)).subtract(U(cyl('x',31.5,114,9.5,x0-3,x0+3,28), rbox(x1-3,x1+3,10,50,-129,-86,2,0,'x'), rbox(XB-12,XB+12,50,56,60,80,3,0),rbox(XB-12,XB+12,50,56,-30,10,3,0),
  ...[-90,-30,30].flatMap(z=>[cyl('x',30,z,4,x0-3,x0+3,16),cyl('x',30,z,4,x1-3,x1+3,16)])));
P('y-frame','קורת הפלדה של ציר Y','Y-axis square steel',{d:[0,0,0],k:0},[beam.add(U(box(x0,x0+10,8,9.6,-136,-100),box(x1-10,x1,8,9.6,-80,138))),'black']);
P('cross-tube','קורת חיבור בין ציר Y לעמוד Z','Y to Z cross tube',{d:[1,0,0],k:2,basis:'photo'},[box(x1+.1,XC-23.1,10,50,-129,-86).subtract(box(x1-9,XC-1,12,48,-127,-88)),'alu']);
const lpl=(z0,z1,xe,s)=>U(box(x1+.2,xe,9,51,z0,z1), box(x1+.15,x1+1.7,9,51,s>0?z0-6:z1,s>0?z0:z1+6));
P('corner-plate-front','לוחית חיבור קדמית','Front joining plate',{d:[0,0,1],k:5,basis:'photo'},[box(x1+.2,XC+20,9,51,-75.8,-74).add(box(x1+.2,XC-24,9,51,-85.9,-75.8).subtract(box(-60,99,10.6,49.4,-86,-75.7))),'black']);
P('corner-plate-rear','לוחית חיבור אחורית','Rear joining plate',{d:[0,0,-1],k:5,basis:'photo'},[box(x1+.2,XC-3,9,51,-131,-129.1),'black']);
S('z-to-y-screw','בורג חיבור עמוד Z','Z-axis screw','M3*8',[[[XC-16,40,-74],[0,0,1]],[[XC+16,40,-74],[0,0,1]],[[XC-16,20,-74],[0,0,1]],[[XC+16,20,-74],[0,0,1]],[[XC-14,42,-131],[0,0,-1]],[[XC-14,18,-131],[0,0,-1]]],{parent:'corner-plate-front',head:'pan',note:'4 מלפנים ו-2 מאחור לפי תמונות המדריך',step:3});
S('corner-plate-screw','בורג לוחית החיבור','Joining plate screw','M3*6',[[[-28,42,-74],[0,0,1]],[[8,42,-74],[0,0,1]],[[-28,18,-74],[0,0,1]],[[8,18,-74],[0,0,1]],[[-28,42,-131],[0,0,-1]],[[14,42,-131],[0,0,-1]],[[-28,18,-131],[0,0,-1]],[[14,18,-131],[0,0,-1]]],{parent:'corner-plate-front',head:'pan',basis:'photo',specBasis:'est',qtyBasis:'est'});
// belt side is the outer (left) side: X = -97..-89
ctx({asm:'y',step:2,src:['yz']});
motor('y-motor','מנוע Y','Y Motor',{asm:'y',d:[1,0,0],d2:[1,0,0],dp:[-1,0,0],k:3},mat(T(x0+1.7,31.5,114),RZ(PI/2)),{len:36,shaft:16,pulley:[4.4,13.4,6],store:STORE.ymotor});
S('y-motor-screw','בורג מנוע Y','Y motor screw','M3*6',[[[x0,47,98.5],[-1,0,0]],[[x0,47,129.5],[-1,0,0]],[[x0,16,98.5],[-1,0,0]]],{parent:'y-motor-pulley',m:'zinc',head:'pan',code:'B00203',note:'בטבלה מופיעים 4, בשלבים ובתמונה 3'});
P('y-belt','רצועת Y','Y Belt',{d:[-1,0,0],k:7,store:STORE.ybelt},[belt('x',[114,31.5],[-126,31.5],6.1,1.4,-96.4,-90.4),'rubber']);
P('y-belt-block-in','תפס רצועה פנימי','Y Belt Block (inner)',{d:[-1,0,0],k:4},[box(-90.2,-87,33,54,0,24).subtract(box(-92,-86,30,36.3,-1,25)),'dark']);
P('y-belt-block-out','תפס רצועה חיצוני','Y Belt Block (outer)',{d:[-1,0,0],k:9},[rbox(-100,-96.6,33,48,0,24,2,.4,'x').add(box(-96.7,-90.3,39.4,44,1,23)),'dark']);
S('y-belt-block-screw','בורג תפס הרצועה','Y Belt Block screw','BT3*8',[[[-100,45,4],[-1,0,0]],[[-100,45,20],[-1,0,0]],[[-100,36,12],[-1,0,0]]],{parent:'y-belt-block-out',code:'B0022'});
// tensioner
P('y-tensioner','מותחן Y','Y-axis Tensioner',{d:[-1,0,0],k:11,store:'https://www.3djake.com/bambu-lab/a1-mini-y-axis-tensioner'},[[rbox(-101,-87,14,49,-137,-116,2,.5,'x').subtract(U(rbox(-98,-88.8,22,41,-140,-110,3,0,'x'),box(-98,-90,40,46,-131,-122))),'dark']]);
P('y-idler','גלגלת מותחן Y','Y tensioner pulley',{d:[0,0,-1],k:12,parent:'y-tensioner',store:'https://www.3djake.com/bambu-lab/a1-mini-x-y-axis-pulley'},[[tube('x',31.5,-126,6,4.6,-97.6,-89.2,24),'zinc']]);
P('y-idler-bearing','מסב גלגלת Y','Y pulley bearing',{d:[0,0,-1],k:13,parent:'y-tensioner',basis:'photo'},bearing(4.55,2.05,2.6),[mat(T(-97.4,31.5,-126),RZ(-PI/2)),mat(T(-92,31.5,-126),RZ(-PI/2))]);
P('y-tension-spring','קפיץ מותחן Y','Y tensioning spring',{d:[0,1,0],k:13,parent:'y-tensioner'},[[spring('z',-94,43,2.4,.45,-131,-122,5),'steel']]);
P('y-spring-hook','וו קפיץ המותחן','Y tensioner spring hook',{d:[0,1,0],k:14,parent:'y-tensioner',basis:'photo'},[path([[-94,44,-122],[-94,50,-121],[-94,56,-122],[-91,60,-122],[-94,63,-122],[-97,60,-122],[-94.6,56.4,-122.6]],.6,{n:6,seg:24}),'steel']);
S('y-tensioner-small-screw','בורג קטן במותחן Y','Y tensioner small screw','M2*5',[[[-98.5,49,-119],[0,1,0]],[[-89.4,49,-119],[0,1,0]]],{parent:'y-tensioner',basis:'photo',specBasis:'est'});
S('y-tensioner-shaft-screw','בורג ציר של מותחן Y','Y tensioner shaft screw','MG4*43.5',[[[x1+2.2,31.5,-126.01],[1,0,0]]],{parent:'y-frame',head:'pan',note:'עובר לרוחב קורת הפלדה'});
P('y-tensioner-nut','אום ציר המותחן','Y tensioner nut',{d:[-1,0,0],k:14},[ext('x',CrossSection.circle(3.9,6).translate([-126,31.5]).subtract(circ(-126,31.5,1.9,12)),-105,-101.1),'blackox']);
P('y-anti-rotation','לוחית מניעת סיבוב','Anti-rotation plate',{d:[-1,0,0],k:15},[rbox(-102.6,-101.1,15,24,-135,-118,2,.2,'x'),'zinc']);
S('y-tension-lock-screw','בורג נעילת מתיחת Y','Y Tensioning Screw','M3*10',[[[-102.6,19,-126],[-1,0,0]]],{parent:'y-anti-rotation',code:'B00208'});
P('y-eddy-coil','סליל זרמי ערבולת של ציר Y','Y-axis Eddy current coil',{d:[0,0,-1],k:16,src:['base','gloss'],step:4},[[rbox(-76,-54,34,54,-148.5,-138,2,.5,'z').subtract(cyl('z',-65,46,5.4,-150,-146.4,20)),'dark'],[tube('z',-65,46,5.2,2.4,-148.3,-146.4,20),'copper']]);
S('y-eddy-coil-screw','בורג סליל Y','Y coil screw','M2.5*14',[[[-71,36.8,-148.5],[0,0,-1]]],{parent:'y-eddy-coil',code:'B0044',src:['base'],step:4});
P('y-rear-cover','מכסה אחורי של ציר Y','Y-axis rear cover',{d:[0,.4,-1],k:20,src:['com'],step:6},[soft('y',rect(-86.6,-37.4,-149.6,-124,5),56,68,0,3).subtract(box(-84,-40,50,65.6,-147,-120)),'body']);
S('y-rear-cover-screw','בורג המכסה האחורי','Y rear cover screw','M2.5*18',[[[-82.4,68,-137],[0,1,0]],[[-41.6,68,-137],[0,1,0]]],{parent:'y-rear-cover',code:'B00228',src:['com'],step:6});
// ---- rail and bed
ctx({asm:'y',step:6,src:['com']});
const rs=cs([[-18,58.2],[18,58.2],[18,60],[15.4,61.2],[15.4,63],[18,64.2],[18,66],[-18,66],[-18,64.2],[-15.4,63],[-15.4,61.2],[-18,60]]).translate([XB,0]);
let rl=ext('z',rs.subtract(CrossSection.union([rect(XB-12,XB-3,59.6,64),rect(XB+3,XB+12,59.6,64)])),-122,128);
const nz=[-104,-34,36,106]; rl=rl.subtract(U(nz.map(z=>cyl('y',XB,z,4.1,62.5,70,20))));
P('y-rail','מסילה לינארית Y','Y-axis Linear Rail',{d:[0,1,0],k:22,store:'https://www.3djake.com/bambu-lab/y-axis-linear-rail',note:'קיימות שתי גרסאות; כאן גרסה 1'},[rl,'alu']);
P('y-rail-track','מסלול פלדה במסילת Y','Y rail steel track',{d:[0,1,0],k:21,basis:'est'},[box(0,1.4,61.25,62.95,-121,127),'steel'],[T(XB+15.42,0,0),T(XB-16.82,0,0)]);
S('y-rail-screw','בורג מסילת Y','Y-axis Linear Rail screw','M4*16',nz.map(z=>[[XB,62.5,z],[0,1,0]]),{parent:'y-rail',m:'zinc',code:'B00224'});
const BZ=12, tip=62; const tips=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[XB+a*tip,BZ+b*tip]);
let br=rbox(XB-31,XB+31,67.4,71,BZ-34,BZ+34,8,.8);
for(const [x,z] of tips){ const sx=Math.sign(x-XB),sz=Math.sign(z-BZ); br=U(br,H(cyl('y',XB+sx*20,BZ+sz*22,9,67.4,70,12),cyl('y',x,z,5,69,72,12)),H(cyl('y',XB+sx*26,BZ+sz*18,1.2,67.4,74,8),cyl('y',x+sx*0,z-sz*4.2,1,69,75.8,8)),H(cyl('y',XB+sx*16,BZ+sz*28,1.2,67.4,74,8),cyl('y',x-sx*4.2,z,1,69,75.8,8)),cyl('y',x,z,5.6,68.6,75.9,18)); }
br=br.subtract(U(rbox(XB-9,XB+5,60,80,BZ-14,BZ+2,2,0),rbox(XB-22,XB-13,60,80,BZ-6,BZ+18,2,0)));
P('y-slider','עגלת ציר Y','Heatbed bracket (Y slider)',{d:[0,1,0],k:26},[br,'black']);
const bzs=[-22,22];
P('y-track-bearing','מסב מסילת Y','Y-axis Track Bearing',{d:[0,1,0],k:24,basis:'doc',qtyBasis:'photo',src:['bearing','com'],store:'https://www.3djake.com/bambu-lab/y-axis-track-bearing',note:'ארבע נקודות עיגון נראות בעגלה'},bearing(5.2,2,4.6),[[1,bzs[0]],[1,bzs[1]],[-1,bzs[0]],[-1,bzs[1]]].map(([a,z])=>T(XB+a*21.4,59.8,BZ+z)));
S('y-bearing-screw','בורג מסב Y','Y track bearing screw','M4*12',[[1,bzs[0]],[1,bzs[1]],[-1,bzs[0]],[-1,bzs[1]]].map(([a,z])=>[[XB+a*21.4,71,BZ+z],[0,1,0]]),{parent:'y-slider',basis:'photo',specBasis:'est'});
P('y-slider-spring','קפיץ תיל בעגלת Y','Slider wire spring',{d:[0,1,0],k:28,basis:'photo',note:'נראה בתמונות; תפקידו לא מוסבר במקורות'},[path([[XB+18,72,BZ+10],[XB+12,73,BZ+2],[XB+5,72,BZ-3],[XB+9,72.6,BZ-9],[XB+13,73,BZ-4],[XB+8,73.6,BZ-1],[XB-2,73,BZ-8],[XB-4,72,BZ-20]],.55,{n:6,seg:30}),'zinc']);
P('connecting-plate','לוחית חיבור הרצועה לעגלה','Connecting Plate',{d:[0,1,0],k:29},[U(box(-92.6,-66,71.2,73,1,23),box(-92.6,-90.6,54,73,3,21),box(-92.6,-90.4,47,54.5,3,21)),'black']);
S('connecting-plate-screw','בורג לוחית החיבור','Connecting Plate screw','M3*4.5',[[[-80,73,6],[0,1,0]],[[-80,73,18],[0,1,0]]],{parent:'connecting-plate',code:'B0042'});
S('connecting-side-screw','בורג צד של לוחית החיבור','Connecting plate side screw','M3*6',[[[-92.6,51,7],[-1,0,0]],[[-92.6,51,17],[-1,0,0]]],{parent:'connecting-plate',specBasis:'est',note:'המדריך מזכיר 2 ברגים בלי מידה'});
ctx({asm:'y',step:11,src:['com']});
const hb=91, bed=(r)=>rect(XB-hb+0,XB+hb,BZ-hb,BZ+hb,r);
P('bed-spring','קפיץ כיוון המיטה','Heatbed adjustment spring',{d:[0,1,0],k:32},[spring('y',0,0,4.6,.55,75.9,80,2.6,6),'zinc'],tips.map(([x,z])=>T(x,0,z)));
S('bed-lock-screw','בורג נעילת המיטה','Heatbed Lock screw','M2.5*5',[tips[0],tips[2],tips[3]].map(([x,z])=>[[x+Math.sign(x-XB)*6,72.6,z],[Math.sign(x-XB),0,0]]),{parent:'y-slider',code:'B0055',head:'pan'});
const bh=U(tips.map(([x,z])=>cyl('y',x,z,2.3,70,95,14)));
P('bed-insulation','בידוד תחתון של המיטה','Heatbed insulation',{d:[0,1,0],k:34,basis:'est'},[ext('y',bed(5).offset(-3),80.05,81).subtract(bh),'foam']);
P('bed-heater','שכבת חימום של המיטה','Heatbed heater layer',{d:[0,1,0],k:35,basis:'est'},[ext('y',bed(5).offset(-2),81.02,82.2).subtract(bh),'orange']);
P('heatbed','לוח המיטה המחוממת','Heatbed',{d:[0,1,0],k:36,store:STORE.bed},[ext('y',bed(6),82.22,85.2).subtract(bh),'alu']);
P('bed-magnet','יריעה מגנטית','Magnetic sheet',{d:[0,1,0],k:37,basis:'doc',src:['gloss'],note:'המילון מציין הצמדה מגנטית של המשטח'},[ext('y',bed(6),85.22,86).subtract(U(tips.map(([x,z])=>cyl('y',x,z,5,80,95,18)))),'magnet']);
S('bed-level-screw','בורג פילוס המיטה','Heatbed Leveling screw','MG4*13',tips.map(([x,z])=>[[x,85.2,z],[0,1,0]]),{parent:'bed-magnet',code:'B00229',head:'flat'});
P('build-plate','משטח הדפסה PEI','Textured PEI build plate',{d:[0,1,0],k:40,src:['gloss','intro'],store:STORE.plate},[ext('y',CrossSection.union([bed(6),rect(XB-26,XB+26,BZ+hb-6,BZ+hb+7,4)]),86.02,86.6),'pei']);
P('nozzle-wiper-base','בסיס מנגב הנחיר','Heatbed nozzle wiper base',{d:[0,0,-1],k:36,src:['gloss','maint'],store:STORE.wiper},[[rbox(-150,-116,79,87.5,BZ-hb-12,BZ-hb-.1,1.5,.4),'black'],[U([...Array(9)].map((_,i)=>box(-148+i*3.6,-146.4+i*3.6,87.4,91,BZ-hb-10,BZ-hb-6))),'rubber']]);
P('nozzle-wiper-metal','מנגב מתכת','Metal nozzle wiper',{d:[0,1,-1],k:38,src:['maint']},[box(-149,-117,87.6,88,BZ-hb-5.4,BZ-hb-1).add(U([...Array(12)].map((_,i)=>box(-148.6+i*2.7,-147.4+i*2.7,87.9,90.6,BZ-hb-3.6,BZ-hb-3)))),'zinc']);
P('bed-cable','כבל המיטה','Heatbed Cable',{asm:'cable',d:[0,0,-1],k:4,step:16,src:['gloss'],store:STORE.bedcable,basis:'doc'},[[rbox(4,26,73.4,79.9,BZ-hb-9,BZ-hb+12,2,.6),'black'],[path([[15,76.6,BZ-hb-8],[15,76,-104],[10,66,-128],[-6,44,-160],[-6,34,-158],[-6,34,-136]],3.4,{n:10}),'black']]);

// =============== Z axis ===============
asm('z','ציר Z');
ctx({asm:'z',step:3,src:['yz']});
const zc=-119.5, cx0=XC-23,cx1=XC+23;
const front=ext('y',rect(cx0,cx1,-98,-76,1.5,16).subtract(CrossSection.union([rect(cx0+2,XC-8,-96,-78.6),rect(XC+8,cx1-2,-96,-78.6),rect(XC-6,XC+6,-96,-80.4)])),8,352);
const shellS=CrossSection.union([rect(cx0,cx1,-138,-104,11,28),rect(cx0,cx1,-118,-98)]).subtract(CrossSection.union([rect(cx0+2,cx1-2,-136,-106,9,28),rect(cx0+2,cx1-2,-118,-98)])).subtract(rect(cx1-4,cx1+2,-122,-111));
P('z-column','עמוד Z','Z-axis column',{d:[0,0,0],k:0,basis:'doc',note:'פרופיל אלומיניום'},[front.add(ext('y',shellS,86,352)),'anod']);
P('z-rail','מסילה לינארית Z','Z-Axis Linear Rail',{d:[0,0,1],k:3,src:['gloss','com']},[ext('y',cs([[XC-6,-76],[XC+6,-76],[XC+6,-72.6],[XC+4.6,-71.6],[XC+4.6,-70.4],[XC+6,-69.4],[XC+6,-68],[XC-6,-68],[XC-6,-69.4],[XC-4.6,-70.4],[XC-4.6,-71.6],[XC-6,-72.6]]),100,338),'steel']);
const zr=[...Array(7)].map((_,i)=>112+i*35.6);
S('z-rail-screw','בורג מסילת Z','Z rail screw','M3*8',zr.map(y=>[[XC,y,-71.2],[0,0,1]]),{parent:'z-rail',m:'zinc',basis:'photo',specBasis:'est',qtyBasis:'est',note:'הברגים נראים בתמונות; המספר המלא והמידה מוערכים'});
const blk=(w,l,h0,h1,hx,hy)=>[[rbox(-w/2,w/2,-l/2+6,l/2-6,h0,h1,.8,.4,'z').subtract(U(box(-6.2,6.2,-l,l,h0-1,h0+4.6),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('z',a*hx,b*hy,1.6,h0-1,h1+1,12)))),'zinc']];
const cap=(w,h0,h1)=>[[rbox(-w/2,w/2,0,6,h0,h1,1,.4,'z').subtract(box(-6.3,6.3,-1,7,h0-1,h0+4.8)),'black']];
P('z-carriage','עגלת מסילה Z','Z rail carriage block',{d:[0,0,1],k:7,basis:'photo'},blk(27,45,-73,-60,10,10),[T(XC,235,0)]);
P('z-carriage-cap','מכסה קצה של עגלת Z','Z carriage end cap',{d:[0,0,1],k:6,basis:'photo'},cap(27,-73,-60.4),[T(XC,235+16.5,0),T(XC,235-22.5,0)]);
P('z-top-cover','מכסה עליון Z','Z-axis Top Cover',{d:[0,1,0],k:12,store:'https://www.3djake.com/bambu-lab/z-axis-top-cover'},[soft('y',CrossSection.union([rect(cx0,cx1,-138,-104,11,28),rect(cx0,cx1,-118,-76,2)]).hull(),352.1,364,0,4).add(rbox(XC-9,XC+9,338.4,356,-76,-69,1.5,.5,'z').subtract(box(XC-6.2,XC+6.2,330,338.5,-80,-60))),'dark']);
S('z-top-cover-screw','בורג המכסה העליון','Z-axis Top Cover screw','M3*12',[[[XC,346,-69],[0,0,1]]],{parent:'z-top-cover',head:'flat'});
P('z-rail-stop','מעצור תחתון של מסילת Z','Z rail lower trim',{d:[0,0,1],k:9,basis:'photo',step:4},[rbox(XC-10,XC+10,64,99.5,-76,-68.6,1.5,.5,'z'),'alu']);
S('z-rail-stop-screw','בורג המעצור התחתון','Z rail lower trim screw','M3*10',[[[XC,80,-68.6],[0,0,1]]],{parent:'z-rail-stop',m:'zinc',basis:'photo',specBasis:'est',step:4});
P('lead-screw','בורג הנעה Z','Z lead screw',{d:[0,0,-1],k:14,basis:'doc',src:['yz','maint']},[[(()=>{const L=[];for(let y=82;y<344;y+=4)L.push(cone('y',XC,zc,3.2,4,y,y+1.6,14),cyl('y',XC,zc,4,y+1.6,y+2.8,14),cone('y',XC,zc,4,3.2,y+2.8,y+4.02,14));return U(...L,cyl('y',XC,zc,3.2,340,349,14,.5),cyl('y',XC,zc,2.6,66,82.2,14));})(),'steel']]);
P('lead-bearing','מסב תחתון של בורג ההנעה','Lead screw bottom bearing',{d:[0,-1,0],k:4,src:['maint']},bearing(8,2.7,5),[T(XC,79.6,zc)]);
P('lead-nut','אום בורג ההנעה','Lead screw nut',{d:[0,0,-1],k:16,src:['intro']},[tube('y',XC,zc,5.4,4.1,228,242,20).add(tube('y',XC,zc,10.4,4.1,242,245.6,24)),'gold']);
P('nut-bracket','תושבת האום','Lead nut bracket',{d:[1,0,0],k:15,basis:'photo'},[rbox(XC-12.6,86,226.6,241.9,-129,-111.4,3,.6).subtract(U(cyl('y',XC,zc,5.5,220,250,20))),'zinc']);
P('z-coupler','מצמד Z','Z-axis Coupler',{d:[0,-1,0],k:6,store:'https://www.3djake.com/bambu-lab/a1-mini-z-axis-coupler'},[cyl('y',XC,zc,9.5,52,77,28,.6).subtract(U(cyl('y',XC,zc,2.6,64.6,80,14),cyl('y',XC,zc,2.55,50,64.6,14),...[60.6,62.2,63.8,66.2,67.8,69.4].map((y,i)=>box(XC-12+(i%2)*5,XC+7+(i%2)*5,y,y+.7,zc-12,zc+12)))),'alu']);
S('z-coupler-grub','בורג שקוע במצמד','Coupler grub screw','M4*4',[[[XC,56,zc-9.4],[0,0,-1]],[[XC-9.4,56,zc],[-1,0,0]],[[XC,73.4,zc-9.4],[0,0,-1]],[[XC-9.4,73.4,zc],[-1,0,0]]],{parent:'z-coupler',head:'grub',specBasis:'est'});
P('z-washer','דסקית המצמד','Coupler washer',{d:[0,-1,0],k:5},[tube('y',XC,zc,5,2.7,77.3,78.8,20),'zinc']);
P('z-motor-bracket','תושבת מנוע Z','Z motor bracket',{d:[0,-1,0],k:9,basis:'photo'},[U(rbox(XC-21,XC+21,46.1,51,zc-21,-98.2,4,.4),rbox(XC-21,XC+21,78.9,85.9,zc-18.3,-98.2,8,.4),...[[-18.6,-14],[18.6,-14],[-18.6,18],[18.6,18],[-7,-17.4],[8,-17.4]].map(([x,z])=>box(XC+x-2.2,XC+x+2.2,50,80,zc+z-2,zc+z+2)))
  .subtract(U(cyl('y',XC,zc,11.2,40,51.5,28),cyl('y',XC,zc,8.05,79.5,90,24),cyl('y',XC,zc,3.4,70,90))),'dark']);
motor('z-motor','מנוע Z','Z Motor',{asm:'z',step:3,src:['yz'],d:[0,-1,0],k:11},T(XC,46,zc),{len:37,shaft:18,store:'https://www.3djake.com/bambu-lab/z-motor'});
S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*6',[[[XC-15.5,51,zc-15.5],[0,1,0]],[[XC+15.5,51,zc-15.5],[0,1,0]],[[XC-15.5,51,zc+15.5],[0,1,0]]],{parent:'z-motor-bracket',step:3});
P('z-trim-cover','כיסוי שיפולי של עמוד Z','Z-axis trim cover',{d:[0,0,-1],k:12,step:4,src:['base']},[ext('y',CrossSection.union([rect(cx0-1.6,cx1+1.6,-141.6,-108,12,28),rect(cx0-1.6,cx1+1.6,-120,-98)]).subtract(CrossSection.union([rect(cx0-.2,cx1+.2,-140.9,-106,11,28),rect(cx0-.2,cx1+.2,-122,-90)])),62.1,88),'body']);
P('spool-quick-plate','לוחית שחרור מהיר למחזיק הגליל','Spool Holder quick-release plate',{d:[0,0,-1],k:14,step:4,src:['base','gloss']},[rbox(XC-12,XC+12,128,164,-143,-138.05,4,1,'z'),'dark']);
S('spool-quick-screw','בורג לוחית השחרור המהיר','Quick-release plate screw','M3*10',[[[XC,136,-143],[0,0,-1]],[[XC,156,-143],[0,0,-1]]],{parent:'spool-quick-plate',code:'B00208',step:4,src:['base']});
// adapter bracket, fixed to the Z carriage
ctx({asm:'z',step:7,src:['com']});
let ab=rbox(XC-24,XC+70,209,261,-60,-57.6,2,.3,'z').subtract(U(ext('z',stad([XC+42,235],[XC+50,235],12.4,28),-70,-50),cyl('z',XC+31.5,219.5,1.7,-70,-50),cyl('z',XC+31.5,250.5,1.7,-70,-50),cyl('z',XC+62.5,219.5,1.7,-70,-50),cyl('z',XC+62.5,250.5,1.7,-70,-50)));
ab=ab.add(U(box(cx1+.2,cx1+2.4,222,248,-125,-57.7),box(XC+24,XC+70,259,261,-72,-57.7)));
P('adapter-bracket','תושבת מתאם','Adapter Bracket',{d:[0,0,1],k:20},[ab,'zinc']);
S('adapter-screw-front','בורג קדמי בתושבת המתאם','Adapter Bracket front screw','M3*6',[[-10,-10],[10,-10],[-10,10],[10,10]].map(([a,b])=>[[XC+a,235+b,-57.6],[0,0,1]]),{parent:'adapter-bracket',m:'zinc',head:'pan',specBasis:'est',note:'המדריך מציין "4 ברגים כסופים" בלי מידה'});
S('adapter-screw-rear','בורג אחורי בתושבת המתאם','Adapter Bracket rear screw','MG3*14',[[[cx1+2.4,240,-117.5],[1,0,0]],[[cx1+2.4,229,-117.5],[1,0,0]]],{parent:'adapter-bracket',code:'B00212'});
export { blk,cap };
