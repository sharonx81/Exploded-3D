// What the H2D Pro and the H2S have of their own: the enhanced toolhead fan and network parts (Pro), the single-nozzle toolhead (H2S).
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm,parts } from '../engine/reg.mjs';
import { pcb,slots,loc,carriage,bearing,canMotor,blower,fan } from '../engine/std.mjs';
import { R,ZBL } from './h2util.mjs'; import { RAILM } from './h2xy.mjs'; import { b,rb,cz,rz,hotend,heater,ZN } from './h2head.mjs';
const PI=Math.PI, W='https://wiki.bambulab.com/en/';
export const proSources={ profan:[W+'h2d/maintenance/enhanced-cooling-fan-installation','מדריך המאוורר המחוזק לראש'], profaq:[W+'h2/manual/h2d-pro-faq','שאלות ותשובות על H2D Pro'], pronews:['https://3dprintingindustry.com/news/bambu-lab-launches-the-h2d-pro-with-new-network-security-features-technical-specifications-and-pricing-242974/','כתבת ההשקה של H2D Pro'] };
export const h2sSources={ sext:[W+'h2s/maintenance/replace-extruder-unit','מדריך יחידת האקסטרודר של H2S'], smot:[W+'h2s/maintenance/replace-extruder-motor','מדריך מנוע האקסטרודר של H2S'], sgear:[W+'h2s/maintenance/replace-extruder-gear-assembly','מדריך גלגלי האקסטרודר של H2S'], shfan:[W+'h2s/maintenance/replace-cooling-fan-for-hotend','מדריך מאוורר ההוטאנד של H2S'],
  spfan:[W+'h2s/maintenance/replace-part-cooling-fan','מדריך מאוורר קירור החלק של H2S'], sxax:[W+'h2s/maintenance/replace-x-axis-assembly','מדריך ציר X של H2S'], sfaq:[W+'h2/manual/h2s-faq','שאלות ותשובות על H2S'], sprod:['https://bambulab.com/en-gb/h2s','דף המוצר של H2S'] };
export const drop=(...ids)=>{ for(const id of ids){ const i=parts.findIndex(p=>p.id===id); if(i<0) throw new Error('drop: '+id); parts.splice(i,1); } };
export const recolor=(map,test)=>{ for(const p of parts) if(test(p)) p.bodies.forEach(q=>{ if(map[q[1]]) q[1]=map[q[1]]; }); };
// a lit home page on the 5-inch screen
export function screenUI(id='screen-glass',x0=-192,x1=-78,y0=514,y1=580,z=256.76){ const p=parts.find(q=>q.id===id), w=x1-x0, h=y1-y0, X=(u)=>x0+u*w, Y=(v)=>y0+v*h, bar=(a,b0,c,d)=>box(X(a),X(b0),Y(c),Y(d),z,z+.12);
  p.bodies.push([U(...[.86,.7,.54,.38,.22].map(v=>rbox(X(.05),X(.09),Y(v)-2.6,Y(v)+2.6,z,z+.12,1,0,'z'))),'uigrey'],[tube('z',X(.4),Y(.56),14.5,12.2,z,z+.12,44).add(rbox(X(.68),X(.92),Y(.14),Y(.28),z,z+.12,2,0,'z')),'uigreen'],[U(bar(.33,.47,.53,.58),bar(.68,.92,.84,.87),bar(.68,.88,.7,.73),bar(.68,.92,.56,.59),bar(.68,.84,.42,.45),bar(.24,.56,.14,.18)),'label']); }
const store='https://store.bambulab.com/products/extruder-unit-h2s';

// ---------------- H2D Pro: a blower built into the toolhead's front cover
export function enhancedFan(){
  drop('head-front-cover','head-front-label'); ctx({asm:'head',step:5,src:['profan','profaq']});
  const o=rz(-37.6,37.6,-15,75,8), legs=b(-24,24,-16,-4,20,70);
  P('enh-cover','כיסוי קדמי עם מאוורר מחוזק','Toolhead enhanced cooling fan cover',{d:[0,0,1],k:54},[soft('z',o,30,60,0,4).subtract(U(soft('z',rz(-35.6,35.6,-13,73,6.4),20,58,0,3),legs,ext('z',CrossSection.hull([circ(0,R+30,17),circ(0,R+29,17)]).subtract(circ(0,R+30,9)),57,62),b(-40,40,30,60,20,34))).add(U(...[0,1,2,3,4,5].map(i=>box(9,18,-.7,.7,57.9,59.4).rotate([0,0,i*60+15]).translate([0,R+30,0])),cz(0,30,9.6,57.9,59.4,30))),'black']);
  const FM=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,1),new THREE.Vector3(-1,0,0)).setPosition(0,R+30,46.4);
  blower('enh-fan','מאוורר מחוזק לראש','Enhanced cooling fan',{asm:'head',step:5,src:['profan','profaq'],d:[0,0,1],k:46},FM,{R:22,th:10,w:26,out:8,blades:24});
  P('enh-plate','לוחית אחורית של המאוורר','Fan rear plate',{d:[0,0,1],k:42,basis:'photo'},[rb(-34,34,44,71,43.4,45.6,3,.3,'z').subtract(U(cz(-8,64,1.1,40,50,10),cz(8,64,1.1,40,50,10),cz(-31,48,1.1,40,50,10),cz(31,48,1.1,40,50,10))),'black']);
  S('enh-screw','בורג מאוורר מחוזק','Enhanced fan screw','BT2*6',[[-8,64],[8,64],[-31,48],[31,48]].map(([x,y])=>[[x,R+y,43.4],[0,0,-1]]),{parent:'enh-plate',basis:'photo',specBasis:'est',head:'pan'});
  P('enh-cable','כבל המאוורר המחוזק','Enhanced fan cable',{d:[0,1,.4],k:48,basis:'photo'},[path([[28,R+72,48],[27,R+82,44],[14,R+92,26],[-6,R+92,4],[-20,R+84,-12],[-22,R+76,-16]],1.7,{n:8}),'black']);
  P('enh-plug','תקע המאוורר','Enhanced fan plug',{d:[0,1,.2],k:50,basis:'photo'},[rb(-27,-17,71.4,84,-20,-12.6,1.4,.4).subtract(cyl('y',-22,-16,1.8,R+70,R+90,10)),'black']);
}
// removable network module: two kill switches and the slot cover (the module itself comes from h2rear)
export function proNetwork(){ ctx({asm:'elec',step:7,src:['profaq','pronews']});
  P('network-switch','מתג ניתוק רשת','Network kill switch',{d:[0,0,-1],k:26,basis:'photo'},[[rbox(-2.6,2.6,-5,5,-258,-256.6,1,.2,'z').subtract(box(-1.7,1.7,-3.8,3.8,-259,-255)),'black'],[rbox(-1.5,1.5,.2,3.6,-259,-256.7,.6,.2,'z'),'red']],[T(-28,455,0),T(-28,443,0)]); }

// ---------------- H2S: one nozzle, one servo extruder
export const singleTubes=({ch,bx1})=>P('tube-head','צינור PTFE לאקסטרודר','PTFE tube to extruder',{d:[0,1,0],k:28,src:['sxax']},[path([[bx1+4,ch[0],-196],[20,ch[0]+1,-194],[84,ch[0]+1,-168],[112,ch[0]+4,-110],[104,592,-50],[64,602,-4],[20,602,20],[0,592,ZN],[0,R+77,ZN]],2,{n:9,seg:60}),'ptfe']);
export function singleHead(o={}){
  asm('head','ראש ההדפסה'); ctx({asm:'head',step:5,src:['sext','sxax']});
  for(const [k,x] of [['left',-14.5],['right',14.5]]) carriage('head-carriage-'+k,'עגלה '+(x<0?'שמאלית':'ימנית')+' של מסילת X','X rail carriage ('+k+')',{asm:'head',step:5,src:['sxax'],d:[0,0,0],k:0,basis:'doc'},mat(RAILM(R,0),T(0,0,0)).premultiply(T(x,0,0)),{w:27,l:27,h0:3,h1:13,rw:12,hx:10,hz:7});
  for(const [k,s] of [['left',-1],['right',1]]){ const q=(e)=>parts.find(p=>p.id==='head-carriage-'+k+e); Object.assign(q('-balls'),{d:[s,-.6,0],k:1.5,local:true}); Object.assign(q('-cap'),{k:1,d:[0,0,-1]}); }
  // carrier plate between the carriages and the plastic middle frame
  let fr=ext('z',rz(-31,31,-34,58,4),13.05,17.4).subtract(U(cz(0,31.5,18.6,5,30,40),b(-17,17,-40,-14,5,30),b(-12,12,50,70,5,30)));
  P('head-plate','לוח נשיאה של הראש','Toolhead carrier plate',{d:[0,0,1],k:4,basis:'photo'},[fr,'black']);
  S('head-plate-screw','בורג לוח הנשיאה','Carrier plate screw','M3*6',[-1,1].flatMap(s=>[-10,10].map(y=>[[s*14.5,R+y,17.4],[0,0,1]])),{parent:'head-plate',basis:'est',note:'המדריך סופר בורג אחד למעלה ושניים למטה בכל עגלה, בלי מידה'});
  const o0=rz(-34,34,-38,68,8), mid=(z0,z1)=>ext('z',o0.subtract(rz(-31.4,31.4,-35.4,65.4,6)),z0,z1);
  let mf=mid(-46,17.9).subtract(U(b(-50,50,-31,31,-29,14),ext('x',cs([[-20,R+36],[10,R+36],[10,R+58]].map(([z,y])=>[z,y])).offset(1.5,'Round',2,12),-50,50),b(-12,12,60,80,-43,-26),...[-1,1].map(s=>H(cyl('y',s*20,-30,2.4,R+60,R+80,12),cyl('y',s*20,6,2.4,R+60,R+80,12)))));
  mf=mf.add(U(...[-1,1].flatMap(s=>[cz(s*27,58,3.4,6,17.9,16),cz(s*27,58,3.4,-46,-34,16)])).intersect(ext('z',o0,-46,18)));
  P('head-shell','מסגרת אמצעית אפורה','Toolhead middle frame',{d:[0,1,-.1],k:10},[mf,'dark']);
  for(const [k,he,s] of [['l','שמאלי',-1],['r','ימני',1]]){ const x=(a,c)=>s>0?[a,c]:[-c,-a];
    P('belt-base-'+k,'מחזיק רצועה '+he,'Belt holder',{d:[s,0,-.4],k:8},[U(b(...x(30,41),-28,28,-27,-21.5),b(...x(28.2,31.2),22,28,-27,-10)),'dark']);
    P('belt-block-'+k,'תפס קצה רצועה '+he,'Belt holder block',{d:[s,0,.3],k:6},[[b(...x(31.4,41),15.8,28.4,-21.3,-4).subtract(b(...x(30.6,50),17.3,26.7,ZBL-.7,ZBL+1.5)),'black'],[b(...x(31.4,41),-27.4,-14.8,-21.3,-4).subtract(b(...x(30.6,50),-25.7,-16.3,ZBL-.7,ZBL+1.5)),'black']]);
    S('belt-base-screw-'+k,'בורג מחזיק רצועה '+he,'Belt holder screw','M3*8',[-22,11,24].map(y=>[[s*(y===11?33.4:36),R+y,-27],[0,0,-1]]),{parent:'belt-base-'+k,specBasis:'est',note:'3 ברגים לכל מחזיק לפי סעיף ההרכבה'}); }
  P('chain-head-clip','תפס השרשרת לראש','Cable chain toolhead bracket',{d:[0,1,0],k:16},[U(cyl('y',0,-36,5.8,R+66,R+76,20),rb(-7,15,72,84,-43,-29,3,.6)).subtract(rb(-2,20,74,82,-41,-31,2,0)),'black']);
  // TH board behind the beam
  ctx({asm:'head',step:5,src:['sext']}); const TB=mat(T(0,R+16,-38.4),RX(-PI/2)), hT=[[-25,-26],[25,-26],[25,44]].map(([x,y])=>[x,y]);
  P('th-board','לוח TH','TH board',{d:[0,0,-1],k:8},pcb(58,96,{holes:[[-24,-42],[24,-42],[24,42]],chips:[[-6,-10,10,10],[12,8,7,7],[-15,12,6,6],[2,26,5,5]],conns:[[-16,-36,16,6,5],[6,-36,8,5,5],[-22,-8,5,14,5],[-22,14,5,8,4],[-14,38,18,6,4],[22,-16,5,12,5]],caps:[[8,-20,4,8]],fill:34}),[TB]);
  S('th-board-screw','בורג לוח TH','TH board screw','BT2*5',loc(TB,[[-24,-42],[24,-42],[24,42]].map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'th-board',head:'pan'});
  P('th-heatsink','גוף קירור על לוח TH','TH board heat sink',{d:[0,0,-1],k:11,basis:'photo'},[b(6,26,24,46,-46,-42).add(U(...[0,1,2,3].map(i=>b(7+i*5,9+i*5,25,45,-48,-45.9)))),'black']);
  P('head-rear-cover','כיסוי אחורי של הראש','Toolhead rear cover',{d:[0,0,-1],k:20,src:['sext','spfan']},[soft('z',o0,-55,-46.1,3,.2).subtract(U(soft('z',rz(-31.4,31.4,-35.4,65.4,6),-52.6,-40,1,0),cz(0,-34,1.4,-60,-40,12),...[0,1,2,3,4,5].map(i=>b(-24,-21.4,-6+i*4,-4+i*4,-60,-50)))),'dark']);
  S('head-rear-screw','בורג הכיסוי האחורי','Toolhead rear cover screw','BT2*6.5',[[-27,58],[27,58]].map(([x,y])=>[[x,R+y,-55],[0,0,-1]]),{parent:'head-rear-cover',src:['smot','sext']});
  // part cooling fan hangs behind the nozzle, its two arms reach around it
  ctx({asm:'head',step:5,src:['spfan','sext']});
  const FY=R-52, FMt=T(0,FY+7.4,-24);
  blower('part-fan','מאוורר קירור החלק','Part cooling fan',{asm:'head',step:5,src:['spfan','sext'],d:[0,-1,-.3],k:20},mat(FMt,RX(PI)),{R:23,th:13,w:26,out:4,m:'black',blades:22});
  const arm=(q)=>U(...[-1,1].map(s=>H(rbox(s*17-7+q,s*17+7-q,R-63+q,R-45-q,-6,2,2,.4,'z'),rbox(s*27-6.5+q,s*27+6.5-q,R-63+q,R-48-q,24,32,2,.4,'z'))), H(rbox(-25+q,25-q,R-63+q,R-45-q,-10,-5,2,.3,'z'),rbox(-24+q,24-q,R-63+q,R-45-q,-6,-1,2,.3,'z')));
  P('part-duct','תעלת אוויר סביב הנחיר','Part cooling fan duct',{d:[0,-1,.2],k:26},[arm(0).subtract(U(arm(1.5),...[-1,1].map(s=>b(s*27-(s>0?9:-2),s*27+(s>0?-2:9),-62,-54,18,30)),b(-10,10,-70,-40,2,40),cyl('y',0,-24,24,R-80,R-30,40))),'black']);
  P('part-fan-cap','כיסוי תחתון למאוורר','Fan lower cover',{d:[0,-1,-.2],k:32,basis:'photo'},[U(soft('y',circ(0,-24,26.4,48),R-63.6,R-60.2,1.4,0),tube('y',0,-24,26.4,24.4,R-60.4,R-45,48)).subtract(U(b(-30,30,-70,-40,-6,20),...[...Array(8)].map((_,i)=>stadY(i)))),'black']);
  S('part-fan-screw-back','בורג אחורי למאוורר','Part fan rear screw','BT2*6.5',[[[0,R-43,-49.6],[0,0,-1]]],{parent:'part-fan-ear',src:['sext','spfan'],note:'משותף גם לכיסוי האחורי'});
  P('part-fan-ear','אוזן אחורית למאוורר','Fan rear ear',{d:[0,-1,-.4],k:18,basis:'photo'},[rb(-5,5,-47,-38.2,-49.6,-46.8,1.4,.2,'z').add(b(-5,5,-47,-45,-49.6,-44)),'black']);
  S('part-fan-screw-side','בורג צד למאוורר','Part fan side screw','BT2*5',[[[-34.4,R-40.6,-8],[-1,0,0]],[[34.4,R-40.6,-8],[1,0,0]]],{parent:'part-fan-tab',src:['spfan','sext']});
  P('part-fan-tab','לשונית צד למאוורר','Fan side tab',{d:[0,-1,0],k:19,basis:'photo'},[[rbox(-34.4,-32,R-50,R-38.2,-12,-4,1,.2,'x').add(b(-34.4,-24,-50,-48,-12,-4)),'black'],[rbox(32,34.4,R-50,R-38.2,-12,-4,1,.2,'x').add(b(24,34.4,-50,-48,-12,-4)),'black']]);
  P('part-fan-cable','כבל מאוורר קירור החלק','Part fan cable',{d:[-.3,-.2,-1],k:14},[path([[-14,R-44,-30],[-18,R-36,-40],[-16,R-26,-45],[-12,R-22,-46.4]],1.1,{n:6}),'black']);
  // extruder
  asm('ext','אקסטרודר והוטאנד'); ctx({asm:'ext',step:5,src:['smot','sext'],store});
  const GX=6.6, GY=15, MX0=-4, MY=38, F=rz(-30,30,-9,61,5);
  let rc=ext('z',F,18,20.6).add(ext('z',F.subtract(F.offset(-2.2,'Round',2,16)),20.5,31)).subtract(U(cz(MX0,MY,6.6,10,30,24),cz(GX,GY,6.1,10,30,24),cyl('y',0,ZN,2.6,R-20,R+80,14),b(-40,-28,18,26,23,29)));
  rc=rc.add(U(...[[-26,56],[26,56],[-26,-4],[25,-4]].map(([x,y])=>cz(x,y,3.3,20.5,31,14)),...[-1,1].map(s=>H(cz(s*24,64,4,18,21,16),cz(s*24,56,4,18,21,16))),cz(-22,-1.5,2.6,20.5,34,14)));
  P('ext-rear','גוף אחורי של האקסטרודר','Extruder rear cover',{d:[0,0,0],k:0},[rc,'dark']);
  S('ext-fix-top','בורג עליון ליחידת האקסטרודר','Extruder unit upper screw','BT3*12',[[-24,64],[24,64]].map(([x,y])=>[[x,R+y,21],[0,0,1]]),{parent:null,d:[0,0,1],k:3});
  S('ext-fix-low','בורג תחתון ליחידת האקסטרודר','Extruder unit lower screw','M2.5*5',[[[-14,R-12.4,21],[0,0,1]],[[15,R-19,21],[0,0,1]]],{parent:'ext-foot',d:[0,0,1],k:6});
  P('ext-foot','רגל האקסטרודר','Extruder lower foot',{d:[0,-1,0],k:4,basis:'photo'},[rb(-30,27,-24,-9.2,18,21,2,.3,'z').subtract(rb(-9.6,9.6,-30,-9,10,30,1,0,'z')),'dark']);
  P('ext-plate','לוח מנוע מתכתי','Extruder motor plate',{d:[0,0,1],k:4,basis:'photo'},[ext('z',CrossSection.hull([circ(MX0,R+MY,13),circ(24,R+MY+5,3.4),circ(GX,R+GY,9.5),circ(-22,R+MY,3.4)]),20.7,22.2).subtract(U(cz(MX0,MY,6.6,10,30,24),cz(GX,GY,5.02,10,30,24),cz(-22,MY,1.3,10,30,10),cz(24,MY+5,1.3,10,30,10))),'alu']);
  canMotor('ext-servo','מנוע סרוו 3513 של האקסטרודר','3513 extruder motor',{asm:'ext',step:5,src:['smot','sprod'],d:[0,0,-1],k:4,basis:'doc'},mat(T(MX0,R+MY,17.9),RX(PI/2)),{r:17.4,len:13,shaft:8,sr:1.5,pinion:[4.6,9.4,5,9],m:'zinc'});
  S('ext-servo-screw','בורג מנוע האקסטרודר','Extruder motor screw','M2.5*8',[[[-22,R+MY,22.2],[0,0,1]],[[24,R+MY+5,22.2],[0,0,1]]],{parent:'ext-plate',src:['smot']});
  P('ext-gear','גלגל שיניים גדול עם ציר','Large extruder gear',{d:[0,0,1],k:10,src:['sgear','smot']},[[gear('z',GX,R+GY,20.2,58,22.6,26,2.02,.8),'black'],[U(gear('z',GX,R+GY,5.5,26,26.02,31.4,2.02,.5),cz(GX,GY,2,18.6,40.6,18)),'steel']]);
  P('ext-bearing','מסב האקסטרודר','Extruder shaft bearing',{d:[0,0,1],k:8,basis:'photo'},bearing(5,2.02,2.6),[mat(T(GX,R+GY,18.9),RX(PI/2)),mat(T(GX,R+GY,34.6),RX(PI/2))]);
  P('ext-bracket','תושבת גלגל הלחיצה','Driven wheel bracket',{d:[-1,0,.5],k:14,src:['sgear','smot']},[H(cz(-16,40,4.2,24,33,16),cz(-7,GY,6,24,33,18)).add(H(cz(-7,GY,6,24,33,18),cz(-15,-2,4,24,33,16))).subtract(U(cz(-7,GY,6.6,26,31.6,22),cz(-15,-2,1.6,10,40,12),cz(-7,GY,1.6,10,40,12),cyl('y',0,ZN,1.6,R-20,R+80,10))),'alu']);
  P('ext-bracket-pin','ציר התושבת','Bracket pivot shaft',{d:[-1,0,.5],k:12,src:['sgear']},[cz(-15,-2,1.5,20.8,34,12),'steel']);
  P('ext-idler-wheel','גלגל לחיצה','Driven wheel',{d:[-.4,0,1],k:18,src:['sgear']},[gear('z',-6.9,R+GY,5.4,22,26.2,31.4,1.6,.5),'steel']); P('ext-idler-pin','ציר גלגל הלחיצה','Driven wheel pin',{d:[-.4,0,1],k:20,basis:'est'},[cz(-6.9,GY,1.55,24.2,33.4,12),'steel']);
  P('ext-spring','קפיץ הלחיצה','Bracket spring',{d:[-1,0,.2],k:22,src:['sgear','smot']},[spring('x',R+37,28.4,2.6,.45,-27,-20.4,6),'zinc']);
  P('ext-spring-cap','כיפת הקפיץ','Spring end cap',{d:[-1,0,.2],k:26,src:['sgear','smot']},[cyl('x',R+37,28.4,3.1,-29.2,-27.1,16,.5),'black']);
  S('ext-side-screw','בורג צד של הקפיץ','Extruder side screw','M3*6',[[[-33.4,R+37,28.4],[-1,0,0]]],{parent:null,d:[-1,0,.2],k:30,src:['sgear'],specBasis:'est'});
  // front cover with its two columns of cooling ribs
  let fc=ext('z',F,31.05,33.4).add(ext('z',F.subtract(F.offset(-2.2,'Round',2,16)),31.05,31.2)).add(U(...[-1,1].flatMap(s=>[0,1,2,3,4,5,6].map(i=>rb(s*20-6.5,s*20+6.5,16+i*4.4,18+i*4.4,33.3,38.6,.6,.2,'z'))),cz(GX,GY,7.4,33.3,37.6,28)));
  fc=fc.subtract(U(cz(GX,GY,5.05,30,37.61,24),cz(0,50,3.6,32.6,40,24),...[[-26,56],[26,56],[-26,-4],[25,-4]].map(([x,y])=>cz(x,y,1.4,20,40,12))));
  P('ext-front','מכסה קדמי עם צלעות קירור','Extruder front cover',{d:[0,0,1],k:34,src:['sgear','smot']},[fc,'dark']);
  S('ext-front-screw','בורג המכסה הקדמי','Extruder front cover screw','M2.5*16',[[-26,56],[26,56],[-26,-4],[25,-4]].map(([x,y])=>[[x,R+y,33.4],[0,0,1]]),{parent:'ext-front',src:['sgear'],specBasis:'est'});
  P('ext-contact','טבעת מגעים לכלים','Module contact ring',{d:[0,0,1],k:40,basis:'photo',src:['sext']},[[cz(GX,GY,10.4,38.4,40.4,36).subtract(cz(GX,GY,2.1,30,50,16)),'black'],[U(cz(GX,GY,8.8,40.41,40.7,36).subtract(U(cz(GX,GY,6.6,40,41,30),...[0,1,2].map(i=>box(-12,12,-.9,.9,40,41).rotate([0,0,i*60+20]).translate([GX,R+GY,0])))),tube('z',GX,R+GY,3.6,2.2,40.41,40.7,20)),'gold']]);
  P('filament-sensor','חיישן פילמנט של האקסטרודר','Extruder filament sensor',{d:[0,1,.6],k:26,src:['sext','sgear']},[[b(-9,20,-7.6,-1.6,33.5,34.7),'pcb'],[b(8,14,-6,-3,34.71,35.6),'chip'],[path([[16,R+61.6,24],[20,R+65,14],[20,R+66.4,-10],[18,R+64,-34]],1,{n:5}),'chip']]);
  S('filament-sensor-screw','בורג חיישן הפילמנט','Filament sensor screw','M2.5*5',[[-5,-4.6],[17,-4.6]].map(([x,y])=>[[x,R+y,34.7],[0,0,1]]),{parent:'filament-sensor',src:['sgear','smot'],specBasis:'est'});
  P('ext-coupler','מחבר צינור לאקסטרודר','Pneumatic connector',{d:[0,1,0],k:30,src:['sgear','sxax']},[[tube('y',0,ZN,5.2,2.1,R+61.2,R+72,20),'dark'],[tube('y',0,ZN,4.4,2.1,R+72.02,R+77,18),'black']]);
  P('cutter-lever','ידית החותך','Filament cutter lever',{d:[1,0,.2],k:28,src:['smot','sgear']},[H(cz(23,-15,4.6,34.8,38,18),cz(33,4,4,30,38,16)).add(H(cz(33,4,4,30,38,16),cz(35,44,3,28,38,14))).subtract(cz(23,-15,1.35,20,50,12)),'dark']);
  S('cutter-lever-screw','בורג ידית החותך','Cutter lever screw','M2.5*16',[[[23,R-15,38],[0,0,1]]],{parent:'cutter-lever',src:['smot','sgear'],specBasis:'est'});
  P('cutter-blade','להב החותך','Filament cutter blade',{d:[.3,-1,.2],k:32,src:['sfaq','smot']},[ext('z',cs([[-2,R-11.4],[20,R-11.4],[20,R-14],[2,R-14]]),27,28.2),'steel']);
  P('cutter-spring','קפיץ החותך','Cutter return spring',{d:[1,0,0],k:24,basis:'est'},[spring('z',23,R-15,2.9,.4,30.6,34.4,3),'zinc']);
  P('eddy','סליל זרמי מערבולת','Eddy current coil',{d:[0,-1,0],k:26,src:['sext']},[[tube('y',0,ZN,8.6,6.2,R-17,R-15.6,28),'copper'],[rb(-20,-9.2,-17,-14.6,22,30,1,.2),'black'],[path([[-19,R-16,24],[-24,R-26,12],[-22,R-28,-14],[-18,R-20,-35]],.9,{n:6}),'black']]);
  S('eddy-screw','בורג הסליל','Eddy current coil screw','BT2*6.5',[[-17.6,28],[-12.4,28]].map(([x,z])=>[[x,R-17,z],[0,-1,0]]),{parent:'eddy',src:['sext','smot']});
  const HO={asm:'ext',step:5,basis:'doc'};
  heater('heat','מכלול חימום ההוטאנד','Hotend heating assembly',{...HO,src:['sext','sxax'],d:[0,0,1]},0,0,[[-5.6,-26],[5.6,-26],[0,-42]],'M2.5*7',8);
  hotend('hotend','הוטאנד','Hotend',{asm:'ext',step:5,src:['sfaq','sext'],d:[0,-1,.4],basis:'doc'},[[0,R-64,ZN]]);
  fan('hotend-fan','מאוורר ההוטאנד','Hotend cooling fan',{asm:'ext',step:5,src:['shfan','sext'],d:[-1,-.2,0],k:20,basis:'doc'},mat(T(-20.6,R-33,30),RZ(PI/2)),{size:25,th:7,blades:7,m:'black',mr:'dark'});
  P('hotend-fan-bracket','תושבת מאוורר ההוטאנד','Hotend fan bracket',{d:[-1,-.2,0],k:16,basis:'photo'},[rbox(-20.4,-18.4,R-46,R-20,17,43,2,.3,'x').subtract(cyl('x',R-33,30,11.4,-30,-10,30)).add(b(-20.4,-13,-46,-44.4,18,38)),'black']);
  S('hotend-fan-screw','בורג מאוורר ההוטאנד','Hotend fan screw','BT2*4',[[-22,20],[-22,40]].map(([y,z])=>[[-20.5,R+y+0,z],[-1,0,0]]),{parent:'hotend-fan-bracket',src:['sext','smot'],k:34});
  ctx({asm:'ext',step:5,src:['sxax','sext']});
  P('toolhead-camera','מצלמת הראש','Toolhead camera',{d:[1,0,.2],k:30},[[rb(34,48,-37,-24,22,36,2,.5,'z').add(b(26,34.2,-33,-29,22,25)),'black'],[cyl('y',41,29,3.2,R-38.4,R-37.01,18),'glass'],[path([[35,R-24,24],[33,R-20,14],[30,R-26,-10],[24,R-22,-35]],1,{n:6}),'chip']]);
  P('toolhead-camera-cover','מכסה מצלמת הראש','Toolhead camera cover',{d:[1,0,.4],k:36},[rb(33.4,48.6,-37.4,-23.4,36.05,37.6,2,.3,'z'),'black']);
  S('toolhead-camera-screw','בורג מצלמת הראש','Toolhead camera screw','M2*5',[[[27.6,R-31,25],[0,0,1]],[[31.6,R-31,25],[0,0,1]]],{parent:'toolhead-camera',head:'pan',m:'zinc',specBasis:'est'});
  P('module-cover','מכסה ממשק הכלים','Module interface cover',{d:[0,0,1],k:54,src:['sext','spfan']},[soft('z',rz(-33,33,-7,66,7),41,52,0,3).subtract(U(soft('z',rz(-31,31,-5,64,5.4),30,50,0,2),b(24,40,-10,50,30,46),ext('z',CrossSection.hull([circ(-13,R+36,11.6,30),circ(0,R+36,11.6,30)]),45,55))),'dark']);
  P('module-window','חלון בכיסוי הראש','Cover window',{d:[0,0,1],k:52,basis:'photo',src:['sext','sprod']},[ext('z',CrossSection.hull([circ(-13,R+36,12.8,30),circ(0,R+36,12.8,30)]),46.4,49.9).subtract(U(cz(1,36,9.2,40,52,30),...[0,1,2,3,4,5].map(i=>b(-23,-9.6,27.2+i*3.2,28.8+i*3.2,40,52)))),'black']);
  P('module-wheel','גלגל מחוון כתום','Orange indicator wheel',{d:[0,0,1],k:50,basis:'photo',src:['sprod']},[[tube('z',1,R+36,8.9,7.2,47,49.2,30).add(U(cz(1,36,2.6,47,49.2,18),...[0,1,2,3,4,5].map(i=>box(2,7.6,-1,1,47,49).rotate([0,0,i*60]).translate([1,R+36,0])))),'orange'],[cz(1,36,8.8,46.5,46.95,30),'label']]);
  P('module-cover-label','כיתוב על המכסה','Cover lettering',{d:[0,0,1],k:56,basis:'photo',src:['sext']},[U(b(-20,-3,2,3.6,52.02,52.2),b(1,19,2,3.6,52.02,52.2)),'label']);
}
const stadY=(i)=>{ const a=i*PI/4+.4; return cyl('y',14*Math.cos(a),-24+14*Math.sin(a),3.4,R-70,R-60,14); };
