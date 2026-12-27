// AMS 2 Pro (372 x 280 x 226 mm), used by the P2S, X2D and H-series Combos.
//   import { ams2pro } from '../../shared/ams2pro.mjs';
//   ams2pro({ M:T(0,478,0), steps:[14,15,16] });
// M: local frame -> printer. Local: origin at the centre of the underside, y up, +z its front (feeder side).
// steps: [case, drive + hub + dryers, feeders]. Registers three assemblies: ams, amsin, amsfeed (put them in your layout; the case opens up/down, ~330 mm tall when apart).
// pre: id prefix if a printer carries two.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,sph,CrossSection,Manifold,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P as P0,S as S0,ctx,asm,sources } from '../engine/reg.mjs';
import { bearing,pcb,canMotor,slots,loc,blower } from '../engine/std.mjs';
import { word } from './letters.mjs';
const PI=Math.PI, W='https://wiki.bambulab.com/en/ams-2-pro/';
export const ams2pro=({M=T(0,0,0),steps=[1,1,1],pre=''}={})=>{
sources({ a2dis:[W+'maintenance/disassembly-and-assembly','AMS 2 Pro: פירוק והרכבה'], a2feed:[W+'maintenance/replace-feeder-unit','AMS 2 Pro: החלפת מזין'], a2clean:[W+'maintenance/disassembly-and-cleaning-of-ams-2-pro-feeder-unit','AMS 2 Pro: פירוק וניקוי מזין'], a2heat:[W+'maintenance/replace-heating-unit','AMS 2 Pro: החלפת יחידת ייבוש'], a2frame:[W+'maintenance/replace-main-frame','AMS 2 Pro: החלפת השלדה'], a2hub:[W+'maintenance/replace-internal-hub-unit','AMS 2 Pro: החלפת הרכזת'], a2lid:[W+'maintenance/replace-top-lid-bottom-cover','AMS 2 Pro: החלפת מכסה ותחתית'], a2intro:[W+'manual/intro-and-connection-guide','AMS 2 Pro: היכרות עם החלקים'] });
const p=(k)=>pre+k, dW=(o)=>{ const r={...o,parent:o.parent&&p(o.parent)}; if(!o.parent) delete r.parent; return r; };
const P=(id,he,en,o,b,at=[T(0,0,0)])=>P0(p(id),he,en,dW(o),b,at.map(m=>mat(M,m)));
const S=(id,he,en,spec,list,o={},Ms=[T(0,0,0)])=>S0(p(id),he,en,spec,Ms.flatMap(m=>loc(mat(M,m),list)),dW(o));
// spool cradle: centre and radius
const CZ=-25, CY=121, CR=102.5, SX=[-125,-42,42,125], ROW=[[58,51.6],[-107.7,51.6]];
// ================= case =================
asm(p('ams'),'AMS 2 Pro: מארז ומכסה');
ctx({asm:p('ams'),step:steps[0],src:['a2lid','a2dis']});
const body=(i)=>U(soft('y',rect(-183+i,183-i,-137+i,137-i,15-i,24),i?i+.2:3,i?140:109,3,0));
const wallCut=U(rbox(-24,24,24,56,-150,-130,3,0,'z'),cyl('y',148,100,7,-1,9,20));
const ribsX=[-1,1].flatMap(s=>[...Array(8)].map((_,i)=>box(s>0?178.5:-181,s>0?181:-178.5,6,104,-108+i*29,-105.6+i*29)));
const ribsZ=[...Array(11)].filter((_,i)=>Math.abs(i-5)>0).map((i,k)=>k).map((_,k)=>{ const q=[-150,-120,-90,-62,-34,34,62,90,120,150][k]; return box(q-1.2,q+1.2,6,104,-135,-132.6); });
P('ams-bottom','תחתית שקופה למחצה','AMS 2 Pro bottom cover',{d:[0,0,0],k:0},[U(body(0).subtract(body(2.6)),...ribsX,...ribsZ,box(-166,166,5.5,8,-131,-129)).subtract(wallCut),'smoke']);
P('ams-foot','בסיס תחתון','Bottom cover foot',{d:[0,-1,0],k:4,basis:'photo'},[U(rbox(-172,172,0,2.95,-126,126,12,.8)).subtract(U(rbox(-160,160,-1,1.6,96,112,3,0),rbox(-160,160,-1,1.6,-112,-96,3,0),box(-32,32,-1,4,-26,26),cyl('y',148,100,7,-1,9,20))),'dark']);
P('ams-vent-patch','רשת אוורור בתחתית','Underside vent patch',{d:[0,-1,0],k:6,basis:'photo'},[box(-32,32,.6,2.9,-26,26).subtract(slots('y',0,0,13,46,2.2,4.4,-1,4,true)),'black']);
P('ams-strip','פס סיליקון בולם זעזועים','Shock-proof silicone strip',{d:[0,-1,0],k:8},[rbox(-159.5,159.5,-1.4,1.55,-7.6,7.6,3,.5).subtract(slots('y',0,0,24,9,2,12.6,-2,-.6,true)),'rubber'],[T(0,0,104),T(0,0,-104)]);
const ring=(o,i,r)=>rect(-o[0],o[0],-o[1],o[1],r,24).subtract(rect(-i[0],i[0],-i[1],i[1],r-4,24));
P('ams-rim','מסגרת עליונה כהה','Dark upper rim',{d:[0,1,0],k:10,basis:'photo'},[U(soft('y',rect(-186,186,-140,140,17,24),102,122,1.6,2.4).subtract(ext('y',rect(-183.1,183.1,-137.1,137.1,14.4,24),90,109.02)).subtract(ext('y',rect(-176,176,-130,130,11,24),100,130))),'black']);
P('ams-gasket','טבעת איטום מגומי','Sealing rubber ring',{d:[0,1,0],k:12},[ext('y',ring([179.5,133.5],[177,131],13),122.02,124.2),'rubber']);
const lp=[]; for(let k=0;k<=9;k++){ const a=k/9*PI/2; lp.push([12+122*Math.cos(a),126+98.5*Math.sin(a)]); } lp.push([-92,224.5]); for(let k=1;k<=4;k++){ const a=PI/2+k/4*PI/2; lp.push([-92+42*Math.cos(a),182.5+42*Math.sin(a)]); } lp.push([-134,126]);
const lidS=(i)=>{ const s=cs(lp); return (i?s.offset(-i,'Round',2,24):s); };
const trap=(i)=>cs([[-184+i,120],[184-i,120],[174-i,216],[168-i,226-i],[-168+i,226-i],[-174+i,216]]);
const lidO=(i,yb)=>ext('x',i?CrossSection.union([lidS(i),lidS(i).translate([0,-6])]):lidS(0),-190,190).intersect(ext('z',trap(i),-150,150)).subtract(box(-200,200,90,yb,-200,200));
P('ams-lid','מכסה עליון מעוגל','AMS 2 Pro top lid',{d:[0,1,0],k:30},[lidO(0,131).subtract(lidO(2.4,100)),'smoke']);
P('ams-lid-frame','מסגרת תחתית של המכסה','Lid lower frame',{d:[0,1,0],k:28,basis:'photo'},[lidO(0,100).subtract(box(-200,200,130.98,300,-200,200)).subtract(lidO(4.2,100)).subtract(box(-200,200,100,124.2,-200,200)),'dark']);
P('ams-latch','תפס המכסה','Lid latch',{d:[0,0,1],k:32,parent:'ams-lid-frame',basis:'photo'},[U(rbox(-15,15,125,133,130,138.6,3,.8),rbox(-9,9,117,126,136,139,2,.4,'z')),'dark']);
P('ams-hinge-left','ציר שמאלי של המכסה','Left hinge',{d:[0,0,-1],k:20},[U(rbox(-140,-104,113,122,-146,-140.02,2,.4,'x'),tube('x',126,-143.5,5,2.05,-136,-108,20)),'black']);
P('ams-hinge-right','ציר ימני של המכסה','Right hinge',{d:[0,0,-1],k:20},[U(rbox(104,140,113,122,-146,-140.02,2,.4,'x'),tube('x',126,-143.5,5,2.05,108,136,20)),'black']);
P('ams-hinge-knuckle','אוזן ציר במכסה','Lid hinge knuckle',{d:[0,0,-1],k:24,basis:'photo'},[U(tube('x',126,-143.5,5,2.05,-12,12,20),box(-12,12,127.4,137,-140.4,-134.4)),'dark'],[T(-94,0,0),T(94,0,0)]);
P('ams-hinge-rod','מוט ציר מתכת','Metal hinge rod',{d:[0,0,-1],k:26},[cyl('x',126,-143.5,2,-150,150,14,.4),'steel']);
S('ams-hinge-screw','בורג ציר המכסה','Lid hinge screw','BT3*8',[-134,-110,110,134].map(x=>[[x,117.5,-146],[0,0,-1]]),{parent:'ams-hinge-left',specBasis:'est',note:'המדריך מציין 4 ברגים בלי מידה'});
P('ams-name','כיתוב הדגם','Model name',{d:[0,0,1],k:14,basis:'photo'},[ext('z',word('AMS 2 PRO',8,1.1).translate([88,86]),137.02,137.5),'label']);
P('ams-seal-pad','רפידת סיליקון בפינת התחתית','Silicone pad',{d:[0,1,0],k:6,basis:'doc'},[rbox(-9,9,8.2,10.6,-5,5,2,.4),'rubber'],[T(-160,-2.6,118),T(160,-2.6,118)].map((m,i)=>mat(m,T(i?-8:0,0,0))));
// rear port plate
ctx({asm:p('ams'),step:steps[0],src:['a2intro','a2dis']});
P('ams-port-plate','לוחית חיבורים אחורית','Rear port plate',{d:[0,0,-1],k:30,basis:'photo'},[[rbox(-26,26,22,58,-138.6,-137.02,3,.3,'z').subtract(U(box(-19,-5,29,37,-150,-130),box(-19,-5,43,51,-150,-130),cyl('z',11,40,6.4,-150,-130,24))),'black']]);
P('ams-port','שקע Bambu Bus של 6 פינים','6-pin Bambu Bus port',{d:[0,0,-1],k:26},[[box(-6.8,6.8,-3.8,3.8,-7,0).subtract(box(-5.6,5.6,-2.6,2.6,-8,-1.4)),'cream'],[U([...Array(6)].map((_,i)=>box(-4.6+i*1.75,-4+i*1.75,-.3,.3,-6,-1.5))),'gold']],[T(-12,33,-130.4),T(-12,47,-130.4)]);
P('ams-release','לחצן שחרור צינור ה-PTFE','PTFE release button',{d:[0,0,-1],k:34},[[tube('z',11,40,6,2.6,-144,-131,24),'dark']]);
P('ams-release-spring','קפיץ לחצן השחרור','Release button spring',{d:[0,0,-1],k:28},[[spring('z',11,40,4.6,.4,-130.6,-120,5),'zinc']]);
P('ams-release-sleeve','בית סיליקון שחור','Black silicone housing',{d:[0,0,-1],k:24},[[tube('z',11,40,7.6,5.6,-129.8,-119,24),'rubber']]);
// air vent module (rear left) and air intake (front right)
const flapUnit=(id,he,en,m,spec,o)=>{ const at=[m];
  P(id,he,en,{...o,k:14},[[rbox(-30,30,0,12,-15,15,3,.5).subtract(U(box(-27.6,-4,1.6,14,-12.6,12.6),box(-2,27.6,1.6,14,-12.6,12.6),slots('y',-16,0,5,20,2.4,4.6,-1,3,true),cyl('y',-24.6,11.6,1,9,13,8))),'black']],at);
  P(id+'-flap',he+': תריס',en+' damper',{...o,k:15,parent:id,basis:'photo'},[[U(box(-26,-6,4,5.4,-11.4,11.4),cyl('x',5.6,0,1.6,-3.6,2,10)),'dark']],at);
  P(id+'-motor',he+': מנוע',en+' actuator motor',{...o,k:16,parent:id},[[cyl('x',7,-4,4.6,6,20,20,.4),'zinc'],[cyl('x',7,-4,.8,20,24,8),'steel'],[gear('x',7,-4,3,10,20.6,24,.85,.7),'yellow']],at);
  P(id+'-gear',he+': תמסורת',en+' gear train',{...o,k:17,parent:id,basis:'photo'},[[U(gear('x',7,6.6,6,22,21,23.6,1,.8),gear('x',7,6.6,2.8,10,17,20.9,1,.6)),'orange'],[cyl('x',7,6.6,.95,14,26.5,8),'steel']],at);
  P(id+'-board',he+': לוח קטן',en+' board',{...o,k:18,parent:id,basis:'photo'},pcb(26,8,{conns:[[-7,0,8,5,4]],chips:[[5,0,4,4,1]],fill:4}),[mat(m,T(13,12.02,-8))]);
  S(id+'-screw','בורג '+he,en+' screw',spec,loc(m,[[[-33.5,2.4,0],[0,1,0]],[[33.5,2.4,0],[0,1,0]]]),{parent:id,basis:'doc'});
  P(id+'-ear',he+': אוזן הידוק',en+' mounting ear',{...o,k:13.5,parent:id,basis:'photo'},[[rbox(-4.2,3.4,0,2.4,-5,5,2,.3),'black']],[mat(m,T(-33.4,0,0)),mat(m,T(33.4,0,0),RY(PI))]); };
flapUnit('ams-intake','יחידת כניסת אוויר','Air intake actuator module',mat(T(150,2.7,88),RY(PI/2)),'BT2*4',{d:[0,1,0]});
flapUnit('ams-airvent','יחידת פליטת אוויר','Air vent module',mat(T(-100,40,-134.3),RX(PI/2)),'BT2*6',{d:[0,0,1]});
P('ams-power-board','לוח כוח','Power board',{d:[0,0,1],k:14,src:['a2dis']},pcb(78,40,{conns:[[-28,-12,12,7],[-28,4,8,6],[4,14,18,7]],caps:[[20,-10,4.6,9],[30,-10,4.6,9]],tall:[[6,-8,13,13,6]],chips:[[-10,2,7,7],[24,8,6,6]],holes:[[-35,16],[35,16],[35,-16]],fill:18}),[mat(T(102,41,-133.8),RX(PI/2))]);
S('ams-power-screw','בורג לוח הכוח','Power board screw','BT2*5',[[-35,16],[35,16],[35,-16]].map(([x,z])=>[[102+x,41-z,-132.2],[0,0,1]]),{parent:'ams-power-board',basis:'doc',src:['a2dis']});
P('ams-lead','צמת כבלים לאורך הדופן','Wall cable lead',{d:[0,1,0],k:16,basis:'photo'},[[path([[60,30,-126],[20,16,-124],[-30,14,-124],[-62,22,-126]],1.5,{n:6}),'black'],[path([[146,30,-126],[170,20,-124],[177.7,10,-104],[177.7,6,-40],[177.7,6,60],[172,9,74]],1.4,{n:6}),'black']]);
// ================= frame, rollers, hub, dryers =================
asm(p('amsin'),'AMS 2 Pro: גלגלות, רכזת וייבוש');
ctx({asm:p('amsin'),step:steps[1],src:['a2frame','a2dis']});
const a0=-74*PI/180,a1=47*PI/180, arc=(r)=>[...Array(33)].map((_,i)=>{ const a=a0+(a1-a0)*i/32; return [CZ+r*Math.sin(a),CY-r*Math.cos(a)]; });
const zF=CZ+CR*Math.sin(a1), yF=CY-CR*Math.cos(a1);
const sheet=cs([...arc(CR),[66,yF+3],[66,18.2],[133,18.2],[133,24],[135,24],[135,16],[64,16],[64,yF-1],...arc(CR+2.2).reverse()]);
let fr=ext('x',sheet,-175,175);
const rimW=(x)=>ext('x',cs([...arc(CR+1),[66,yF+3],[66,17],[120,17],[106,44],[66,yF+24],[30,64],[-60,60],[-126,96]]),x,x+2);
fr=U(fr,rimW(-175),rimW(173),box(-175,175,88,97,-129,-123.4),...[-150,-64,64,150].map(x=>box(x-2,x+2,60,97,-131,-121)),...[-83.5,0,83.5].map(x=>ext('x',cs([...arc(CR-5),...arc(CR+1).reverse()]),x-3,x+3)));
const rol=(x,z,y,l)=>rbox(x-l/2,x+l/2,y-10.5,y+12,z-10.5,z+10.5,3,0,'x');
fr=fr.subtract(U(...SX.flatMap(x=>ROW.map(([z,y])=>rol(x,z,y,64))),...SX.map(x=>rbox(x-14,x+14,10,30,78,122,6,0)),...SX.map(x=>rbox(x*1.02-8,x*1.02+8,19.4,37,60,70,2,0,'z')),box(131,164,10,30,68,130),
  H(box(-26,26,20,80,-126,-122),box(-14,14,14,40,-62,-58)),...[-1,1].flatMap(s=>[grid('y',s*42-14,s*42+14,6,-96,-78,4,2,0,80,6),grid('y',s*125-14,s*125+14,6,-96,-78,4,2,0,80,6),grid('y',s*142-9,s*142+9,4,14,32,4,1.8,0,60,6)])));
P('ams-frame','שלדה ראשית עם ארבע עריסות','Main frame unit',{d:[0,0,0],k:0,src:['a2frame']},[fr,'black']);
S('ams-frame-screw','בורג השלדה הראשית','Main frame unit screw','BT3*8',[[-168,18.2,126],[168,18.2,126]].map(q=>[q,[0,1,0]]),{parent:'ams-frame',basis:'doc',src:['a2frame','a2dis']});
const divS=cs([[-62,30],[52,30],[70,64],[60,108],[22,132],[-22,132],[-70,104],[-86,64]]);
P('ams-divider','מחיצה בין הגלילים','Spool divider',{d:[0,1,0],k:20,basis:'photo'},[[cham('x',divS.offset(-2,'Round',2,16),-1.8,1.8,.5).subtract(U(cyl('x',CY,CZ,CR+.6,-5,5,64).subtract(cyl('x',CY,CZ,CR+.4,-6,6,4)).intersect(box(-9,9,0,1,0,1)),rbox(-5,5,84,90,-18,14,2.6,0,'x'))).subtract(ext('x',cs([[-200,-10],[200,-10],...arc(CR-5).reverse().map(q=>q)]).intersect(rect(-120,70,-10,60)),-5,5)),'black']],[T(-83.5,0,0),T(83.5,0,0)]);
// rollers
ctx({asm:p('amsin'),step:steps[1],src:['a2dis']});
const row=(k,xs)=>xs.map(x=>T(x,ROW[k][1],ROW[k][0]));
const act=row(0,SX), drv=[...row(1,SX),T(-125,ROW[0][1]-20,ROW[0][0]-26),T(125,ROW[0][1]-20,ROW[0][0]-26)];
const shaftP=(id,he,en,at,d,active)=>{ const rub=active?'rubber':'dark';
  P(id+'-shaft',he+': ציר',en+' shaft',{d,k:10},[[cyl('x',0,0,2.5,-31,31,14,.4),'steel']],at);
  P(id+'-sleeve',he+': שרוול',en+' sleeve',{d,k:12,parent:id+'-shaft'},[[U(tube('x',0,0,8,2.52,-24,24,20),...[-22,-7,7,22].map(x=>tube('x',0,0,8.7,7.5,x-1.6,x+1.6,20))),rub]],at);
  P(id+'-bearing',he+': מסב',en+' bearing',{d:[1,0,0],k:14,parent:id+'-shaft'},bearing(5,2.55,3),at.map(m=>mat(m,T(24.4,0,0),RZ(-PI/2))));
  P(id+'-bearing-b',he+': מסב שני',en+' second bearing',{d:[-1,0,0],k:14,parent:id+'-shaft'},bearing(5,2.55,3),at.map(m=>mat(m,T(-24.4,0,0),RZ(PI/2)))); };
shaftP('ams-active','ציר תמיכה מונע','Active support shaft',act,[0,1,0],true);
P('ams-active-gear','גלגל שיניים של הציר המונע','Active support shaft gear',{d:[1,0,0],k:16,parent:'ams-active-shaft'},[[gear('x',0,0,7,22,27.6,30.6,2.52,1),'orange']],act);
shaftP('ams-driven','ציר תמיכה נגרר','Driven support shaft',drv.slice(0,4),[0,1,0],false);
shaftP('ams-driven-low','ציר תמיכה נגרר קדמי','Front driven support shaft',drv.slice(4),[0,1,0],false);
// hub
ctx({asm:p('amsin'),step:steps[1],src:['a2hub','a2dis']});
const HZ=-92;
P('ams-hub','רכזת פילמנט פנימית','Internal filament hub unit',{d:[0,-.5,-1],k:20},[[H(rbox(-20,20,26,46,-122,-112,3,.6),rbox(-26,26,20,34,-78,-66,3,.6)).subtract(U(...[-19,-7,7,19].map((x,i)=>path([[x,27,-60],[x*.8,29,-86],[11*.6+x*.1,36,-112],[11,40,-126]],2.2,{n:8})),cyl('y',4,-100,8.6,30,60,24))),'black']]);
P('ams-hub-cover','מכסה הרכזת','Hub cover',{d:[0,1,0],k:22,parent:'ams-hub',basis:'photo'},[[H(rbox(-18,18,28,48,-120,-112,2,.3),rbox(-23,23,24,36.2,-78,-68,2,.3)).subtract(U(H(rbox(-20,20,26,46.03,-122,-112,3,.6),rbox(-26,26,20,34.03,-78,-66,3,.6)),cyl('y',4,-100,9,30,60,24))),'dark']]);
canMotor(p('ams-hub-motor'),'מנוע הרכזת','Hub brushless motor',dW({asm:p('amsin'),step:steps[1],src:['a2hub'],d:[1,0,0],k:24,parent:'ams-hub'}),mat(M,T(28,26,-103),RZ(PI/2)),{r:16,len:20,shaft:8,sr:1.5,pinion:[2.4,6.4,5,16],m:'blackox'});
P('ams-hub-wheel','גלגל הזנה של הרכזת','Hub extrusion wheel',{d:[0,1,0],k:25,parent:'ams-hub'},[[U(gear('y',4,-100,7,26,31,36,1.6,.7),gear('y',4,-100,8.2,26,36.6,40,1.6,.9)),'steel']]);
P('ams-hub-bearing','מסב הרכזת','Hub bearing',{d:[0,1,0],k:26,parent:'ams-hub'},bearing(5,1.6,3),[T(4,40.4,-100)]);
P('ams-hub-encoder','מקודד מגנטי','Magnetic rotary encoder',{d:[0,1,0],k:28,parent:'ams-hub'},[[cyl('y',4,-100,3,43.6,46,16),'magnet']]);
P('ams-hub-board','לוח חיישני Hall','Hall sensor board',{d:[0,-1,0],k:22,parent:'ams-hub'},pcb(44,22,{conns:[[14,6,10,5,4]],chips:[[-18,-5,3,3,1],[-6,-5,3,3,1],[6,-5,3,3,1],[18,-5,3,3,1],[-8,5,5,5,1]],fill:8}),[mat(T(0,17.6,-82),RX(PI))]);
S('ams-hub-screw','בורג הרכזת','Filament hub screw','BTG2*11',[[-22,20,-72],[22,20,-72],[-16,26,-117]].map(q=>[q,[0,-1,0]]),{parent:'ams-hub',basis:'doc',spec:'BTG2*11*4',src:['a2hub','a2dis']});
S('ams-hub-motor-screw','בורג מנוע הרכזת','Hub motor screw','M2*4',[[27,34,-103],[27,18,-103]].map(q=>[q,[-1,0,0]]),{parent:'ams-hub-motor',basis:'doc',specBasis:'est',note:'המדריך מציין 2 ברגים בלי מידה'});
// PTFE tubes from the feeders to the hub, under the cradles
const ty=(z)=>CY-Math.sqrt(Math.max(0,(CR+6)**2-(z-CZ)**2));
const tb=(x0,x1,k)=>path([[x0,32.6,83],[x0,32.4,68],[x0*k,28,57.5],[x0*k*.72,22,40],[x0*k*.36+x1*.4,11.4,0],[x0*.1+x1*.86,12.6,-38],[x1,25,-64],[x1,27,-70]],2,{n:8,seg:40});
P('ams-tube-long','צינור PTFE ארוך (חריצים 1 ו-4)','PTFE tube, slots 1 and 4',{d:[0,-1,0],k:12},[[tb(-127.5,-19,.84),'ptfe']],[T(0,0,0),mat(RZ(0),T(0,0,0))].slice(0,1));
P('ams-tube-long-r','צינור PTFE ארוך (חריץ 4)','PTFE tube, slot 4',{d:[0,-1,0],k:12},[[tb(127.5,19,.84),'ptfe']]);
P('ams-tube-short','צינור PTFE קצר (חריץ 2)','PTFE tube, slot 2',{d:[0,-1,0],k:12},[[tb(-42.8,-7,.96),'ptfe']]);
P('ams-tube-short-r','צינור PTFE קצר (חריץ 3)','PTFE tube, slot 3',{d:[0,-1,0],k:12},[[tb(42.8,7,.96),'ptfe']]);
// mainboard
ctx({asm:p('amsin'),step:steps[1],src:['a2dis']});
const MB=mat(T(0,14.6,100),RX(PI)), mbh=[[-108,17],[108,17]];
P('ams-mainboard','לוח ראשי של ה-AMS','AMS 2 Pro mainboard',{d:[0,-1,0],k:20},pcb(224,42,{conns:[...[...Array(9)].map((_,i)=>[-92+i*21,-15,14,6,5]),...[...Array(8)].map((_,i)=>[-80+i*21,15,11,5,5])],chips:[[-60,0,9,9],[0,-1,11,11],[52,0,8,8],[84,1,6,6]],caps:[[-90,0,3.4,6],[-34,1,3.4,6],[30,1,3.4,6]],holes:mbh,fill:44}),[MB]);
S('ams-mainboard-screw','בורג הלוח הראשי','Mainboard screw','BT2*5',mbh.map(([x,z])=>[[x,13,100-z],[0,-1,0]]),{parent:'ams-mainboard',basis:'doc'});
P('ams-mainboard-clip','תפס הלוח הראשי','Mainboard clip',{d:[0,-1,0],k:18,basis:'doc'},[[U(box(-4,4,10.6,15.9,-1.4,0),box(-4,4,10.4,11.6,-1.4,2)),'black']],[-88,-44,0,44,88].map(x=>T(x,0,122.6).multiply(RY(PI))));
P('ams-humidity','חיישן לחות','Humidity sensor',{d:[0,0,1],k:16,src:['a2intro']},pcb(12,16,{chips:[[0,2,3,3,1]],conns:[[0,-4,7,4,3]]}),[mat(T(0,30,67),RX(PI/2))]);
P('ams-rfid','אנטנת RFID','RFID coil',{d:[0,1,0],k:14,src:['a2dis']},[[box(-1,1,40,104,-52,36).subtract(ext('x',rect(-47,31,45,99,8),-2,2)).subtract(cyl('x',0,0,1,-2,2,6)),'pcb'],[ext('x',rect(-50,34,42,102,9).subtract(rect(-48.6,32.6,43.4,100.6,8)),1.02,1.5),'copper']],[T(-86.4,0,0),T(86.4,0,0)].map((m,i)=>i?m:mat(m,RY(0))));
P('ams-ribbon','כבל שטוח אל הרכזת','Flat cable to the hub',{d:[0,-1,0],k:16,basis:'photo'},[[path([[14,9,82],[12,12,40],[9,10.6,-20],[12,12.6,-52],[12,14.5,-70]],1.7,{n:6}),'black']]);
P('ams-dry-cable','כבל יחידת הייבוש','Drying unit cable',{d:[0,-1,0],k:22,basis:'photo'},[[path([[104,8.6,85],[122,9,74],[126,9,60]],1.2,{n:6}),'red'],[path([[98,8.6,85],[117,9,72],[122,9,60]],1.2,{n:6}),'black']],[T(0,0,0)]);
P('ams-dry-cable-l','כבל יחידת הייבוש השמאלית','Left drying unit cable',{d:[0,-1,0],k:22,basis:'photo'},[[path([[-92,8.6,85],[-122,9,74],[-126,9,60]],1.2,{n:6}),'red'],[path([[-88,8.6,83],[-117,9,72],[-122,9,60]],1.2,{n:6}),'black']],[T(0,0,0)]);
// dryers
ctx({asm:p('amsin'),step:steps[1],src:['a2heat','a2dis']});
const dSec=(i)=>rect(-112+i,51-i,4.6+i,52-i,8-i*.5,16).subtract(circ(CZ,CY,CR+3.4+i,96));
const dry=(s)=>{ const X=(a,b)=>s>0?[a,b]:[-b,-a], sid=s>0?'right':'left', h=s>0?'ימנית':'שמאלית', id='ams-dryer-'+sid, bx=(a,b,...r)=>box(...X(a,b),...r);
  const foot=(i)=>{ const o=rect(...X(88+i,172-i),-112+i,51-i,12,16), l=rect(...X(58+i,110-i),-112+i,-56-i,10,16); return CrossSection.union([o,l]); };
  let b=ext('x',dSec(0),-180,180).intersect(ext('y',foot(0),0,90)).subtract(ext('x',dSec(1.8),-180,180).intersect(ext('y',foot(1.8),0,90)));
  const inn=[rol(s*125,...ROW[0],64),rol(s*125,...ROW[1],64),rol(s*125,ROW[0][0]-26,ROW[0][1]-20,64)], full=ext('x',dSec(0),-180,180).intersect(ext('y',foot(0),0,90));
  b=U(b,U(...inn.map(q=>{ const c=q.boundingBox(); return box(c.min[0]-1.6,c.max[0]+1.6,c.min[1]-1.6,c.max[1],c.min[2]-1.6,c.max[2]+1.6); })).intersect(full)).subtract(U(inn));
  b=b.subtract(U(cyl('y',s*138,28,15,0,6.6,32),bx(118,160,8,60,-96,-78),bx(66,100,20,60,-98,-78)));
  P(id,'יחידת ייבוש '+h,`Heating unit (${sid})`,{d:[0,-1,0],k:30},[[b,'black']]);
    blower(p(id+'-fan'),'מפוח ייבוש '+h,`Drying blower (${sid})`,dW({asm:p('amsin'),step:steps[1],src:['a2heat'],d:[0,-1,0],k:32,parent:id}),mat(M,T(s*138,19.2,28),RY(PI/2),RX(PI)),{R:21,th:11,w:18,out:4,blades:16});
  P(id+'-fan-grille','רשת המפוח '+h,`Blower grille (${sid})`,{d:[0,-1,0],k:38,parent:id,basis:'photo'},[[U(tube('y',s*138,28,14.8,12.8,4.8,6.3,32),tube('y',s*138,28,8,6.6,4.8,6,24),...[0,60,120].map(a=>box(-13,13,4.8,6,-.7,.7).rotate([0,a,0]).translate([s*138,0,28]))),'dark']]);
  P(id+'-ptc','גוף חימום PTC '+h,`PTC heater (${sid})`,{d:[0,-1,0],k:34,parent:id},[[U([...Array(15)].map((_,i)=>bx(112+i*3.6,113+i*3.6,7,12.4,-42,-18))),'alu'],[bx(110,164,9.2,10.4,-43,-17),'ceramic'],[U(bx(107,109.9,8.4,11.2,-40,-34),bx(107,109.9,8.4,11.2,-26,-20)),'copper']]);
  P(id+'-ntc','חיישן חום NTC '+h,`NTC sensor (${sid})`,{d:[0,-1,0],k:35,parent:id},[[path([[s*140,9,-48],[s*150,9,-52],[s*152,8.6,-62]],.8,{n:6}),'wire'],[sph(s*140,9,-48,1.6,10),'ceramic']]);
  S(id+'-screw','בורג יחידת ייבוש '+h,`Heating unit screw (${sid})`,'BT2*8',[[s*166,6.4,44],[s*166,6.4,-104],[s*66,6.4,-104],[s*94,6.4,-4]].map(q=>[q,[0,-1,0]]),{parent:id,basis:'doc'});
  P(id+'-boss','עמוד בורג ביחידת הייבוש '+h,`Heating unit screw boss (${sid})`,{d:[0,-1,0],k:31,parent:id,basis:'est',noThumb:true},[[tube('y',0,0,3.4,.8,6.4,15,14),'black']],[[166,44],[166,-104],[66,-104],[94,-4]].map(([x,z])=>T(s*x,0,z))); };
dry(1); dry(-1);
P('ams-desiccant','שקית סופח לחות','Desiccant pack',{d:[0,1,0],k:22,src:['a2dis']},[[H(box(-26,26,21,22,-18,18).translate([0,-20,0]),box(-20,20,0,6,-12,12)),'label']],[T(-42,24,-24+18),T(42,24,-6)].map((m,i)=>T(i?42:-42,20.4,-25)));
// ================= feeders =================
asm(p('amsfeed'),'AMS 2 Pro: ארבעה מזינים');
ctx({asm:p('amsfeed'),step:steps[2],src:['a2clean','a2feed']});
const F=SX.map(x=>T(x*1.02,18.6,0));   // feeder frame: x centred, y from its underside, z as in the case (72..134)
const f=(id,he,en,o,b,sub)=>P('ams-f-'+id,he,en,o.parent?{...o,parent:'ams-f-'+o.parent}:o,b,sub?F.flatMap(m=>sub.map(q=>mat(m,q))):F);
const D=(i)=>CrossSection.union([circ(0,112,19-i,26),rect(-19+i,19-i,76+i,112)]);
const cup=U(soft('y',D(0),0,42,5,0).subtract(soft('y',D(2),2,60,3,0)),box(-19,-16.4,38,50,76,96),box(16.4,19,38,50,76,96),box(-17.5,17.5,32,34,78,84),box(-8,8,8,20,74,78));
f('base','גוף המזין','Feeder unit base',{d:[0,0,0],k:0},[cup.subtract(U(cyl('z',0,14,3.4,70,80,16),box(-6,6,2,9,70,80))),'body']);
const cz=106, up=(i)=>CrossSection.hull([rect(77+i,130.9-i,42,44),circ(104,62,26.6-i,40),circ(88,70,9-i,20)]);
let cov=ext('x',up(0),-19,19).subtract(ext('x',up(1.6),-17.4,17.4)).subtract(U(box(-40,40,30,42.4,60,140),box(-9.5,7.5,66,120,78,100),cyl('y',9.5,83.6,5.9,60,120,20)));
f('cover','מכסה עליון שקוף','Feeder upper cover',{d:[0,1,0],k:40},[cov,'smoke']);
const covS=[[-19,46,84],[19,46,84],[-19,46,123],[19,46,123]];
S('ams-f-cover-screw','בורג מכסה המזין','Feeder upper cover screw','BT2*6',covS.map(q=>[q,[Math.sign(q[0]),0,0]]),{parent:'ams-f-cover',basis:'doc',specBasis:'est',note:'המדריך מציין 4 ברגים בלי מידה'},F);
f('cover-post','עמוד הברגה למכסה','Cover screw post',{d:[0,1,0],k:12,basis:'photo'},[[rbox(-3.4,3.4,-3.6,3.6,-3.2,3.2,1.2,0,'x').subtract(cyl('x',0,0,.8,-9,9,8)),'body']],covS.map(([x,y,z])=>T(Math.sign(x)*13.6,y,z)));
S('ams-f-mount-screw','בורג המזין לשלדה','Feeder unit screw','BT2*8',[[[-14.6,33.6,72.2],[0,0,-1]],[[14.6,33.6,72.2],[0,0,-1]]],{d:[0,0,-1],k:30,parent:'ams-f-base',basis:'doc',src:['a2feed','a2dis']},F);
f('mount','אוזן חיבור לשלדה','Feeder mounting ear',{d:[0,0,-1],k:10,basis:'photo'},[[rbox(-4,4,27.6,39.6,72.2,75.98,1.4,.3,'z'),'body']],[T(-14.6,0,0),T(14.6,0,0)]);
F.forEach((m,i)=>canMotor(p(`ams-f-motor${i+1}`),`מנוע מזין ${i+1}`,`Feeder ${i+1} motor`,dW({asm:p('amsfeed'),step:steps[2],src:['a2clean'],d:[0,1,0],k:14}),mat(M,m,T(0,31,111)),{r:15,len:20,shaft:17,sr:1.2,m:'zinc'}));
f('board','לוח עגול של המנוע','Motor board',{d:[0,-1,0],k:4},[[ext('y',circ(0,111,15.4,32).subtract(circ(0,111,3,14)),7.6,9),'pcb'],[box(-7,7,2.6,7.58,97.6,102.4),'cream'],[U(box(-3,3,6.4,7.58,115,120),box(6,9,6.6,7.58,108,111)),'chip']]);
f('worm','חלזון','Worm gear',{d:[0,1,0],k:18},[[U(tube('y',0,111,3,1.22,33,47,16),...[...Array(5)].map((_,i)=>tube('y',0,111,4.6,1.22,34+i*2.6,35.4+i*2.6,12))),'steel']]);
const gx=(z,y)=>[z,y];
f('gear-big','גלגל שיניים גדול','Large helical gear',{d:[0,1,0],k:20},[[U(gear('x',60,113,11.5,34,-3,3,2,1.2),gear('x',60,113,5.4,16,3.02,8,2,.9)).subtract(U([0,1,2,3,4].map(k=>cyl('x',60+7.6*Math.cos(k*1.257),113+7.6*Math.sin(k*1.257),1.7,-4,4,10)))),'orange']]);
f('gear-mid','גלגל שיניים אמצעי','Second gear',{d:[0,1,0],k:22},[[U(gear('x',70,98,10.6,32,3.2,7.8,2,1),gear('x',70,98,4.6,14,7.9,12,2,.8)),'orange']]);
f('gear-out','גלגל הינע לציר התמיכה','Support shaft drive gear',{d:[0,1,0],k:24},[[gear('x',55,87,8,24,8,12,2,1),'orange']]);
f('drive','גלגל אחיזה מפלדה','Filament drive wheel',{d:[0,1,0],k:23},[[gear('x',70,98,5.6,30,-4,3.1,2,.4),'steel']]);
f('pin','ציר גלגלים','Gear shaft',{d:[0,1,0],k:26,basis:'photo'},[[cyl('x',0,0,1.95,-16.6,16.6,12,.3),'steel']],[T(0,60,113),T(0,70,98),T(0,55,87)]);
f('gear-bearing','מסב הגלגל המניע','Drive wheel bearing',{d:[-1,0,0],k:27},bearing(4.6,2,2.6),[mat(T(-10.4,70,98),RZ(PI/2)),mat(T(-10.4,60,113),RZ(PI/2))]);
f('idler-arm','זרוע הידוק עם ידית לבנה','Idler arm with white lever',{d:[0,1,0],k:30},[[U(H(cyl('x',82,103,4.2,-7,7,16),cyl('x',84,86,3.6,-7,7,16)).subtract(box(-4.4,4.4,70,95,94,110)),rbox(-3,3,84,99,84,90,1.4,.4),rbox(-9,3.4,96,100,81,94,2,.8)),'label']]);
f('idler','גלגלת הידוק','Idler bearing',{d:[0,1,0],k:31},bearing(5.4,1.6,4),[mat(T(2,81,99),RZ(PI/2))]);
f('idler-cap','כיסוי צד לגלגלת','Idler cap',{d:[-1,0,0],k:33},[[tube('x',81,99,3.4,1.6,0,1.6,14),'label']],[T(-4.2,0,0),T(2.6,0,0)]);
f('idler-pin','פין גלגלת ההידוק','Idler pin',{d:[-1,0,0],k:32,basis:'photo'},[[cyl('x',81,99,1.55,-6.6,6.6,10),'steel']]);
f('spring','קפיץ הידוק','Pressure spring',{d:[0,1,0],k:28},[[spring('y',-8,92,2.6,.4,62,79,6),'zinc']]);
f('funnel','משפך כניסה','Filament funnel',{d:[0,1,0],k:29},[[cone('y',9.5,83.6,2.4,5,74,82,20).add(cyl('y',9.5,83.6,2.6,64,74.1,16)).subtract(U(cone('y',9.5,83.6,1.3,4,74.9,82.1,20),cyl('y',9.5,83.6,1.3,50,77,12))),'body']]);
f('bushing','תותב קרמי נגד שחיקה','Ceramic anti-wear bushing',{d:[0,1,0],k:34,src:['a2intro']},[[tube('y',9.5,83.6,5.6,4.1,82.02,84.2,20),'ceramic']]);
f('outlet','מחבר יציאה ל-PTFE','PTFE outlet connector',{d:[0,0,-1],k:14,basis:'photo'},[[tube('z',0,14,3.3,2.05,66.5,84,16).add(tube('z',0,14,5,2.05,77.9,80,16)),'black']]);
f('sensor','לוח חיישן פילמנט','Filament sensor board',{d:[-1,0,0],k:25},[[box(-15.4,-14.2,48,66,90,104),'pcb'],[box(-14.18,-12.6,54,58,95,99),'chip'],[box(-14.18,-10,60,65,92,100),'cream']]);
f('cable','כבל המזין, 9 גידים','Feeder cable, 9 wires',{d:[0,0,-1],k:16},[[path([[-3,5,97],[-5,4.4,86],[-3,5.4,77],[-3,4.6,67]],1.5,{n:7}),'black'],[box(-8,2,1.4,6.6,60,66.4),'cream']]);
};
