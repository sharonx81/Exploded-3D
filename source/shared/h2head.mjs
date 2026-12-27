// Toolhead of the H2D / H2D Pro (two hotends, one switching extruder); pieces are shared with the H2C and H2S heads.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm,parts } from '../engine/reg.mjs';
import { pcb,slots,loc,carriage,bearing,canMotor,blower,fan,rail } from '../engine/std.mjs';
import { R,W,ZBL,at,flatMotor } from './h2util.mjs';
import { RAILM } from './h2xy.mjs';
const PI=Math.PI, M='maintenance/';
export const h2dSources={
  head:[W+M+'disassemble-and-install-h2d-toolhead','מדריך פירוק ראש ההדפסה'], extr:[W+'troubleshooting/extruder-assembly','מדריך פירוק האקסטרודר'], extu:[W+M+'replace-dual-extruder-unit','מדריך יחידת האקסטרודר הכפולה'], idl:[W+M+'replace-dual-extruder-idlers-and-filament-sensor','מדריך זרועות הלחיצה'], servoM:[W+M+'replace-extruder-servo-motor','מדריך מנוע האקסטרודר'], hallb:[W+M+'replace-extruder-hall-sensor-board','מדריך חיישן ההחלפה'],
  heatas:[W+M+'hotend-heating-assembly','מדריך מכלול החימום'], flow:[W+M+'replace-flow-blocker','מדריך חוסם הזרימה'], quick:[W+M+'replace-quick-change-tool-interface','מדריך ממשק הכלי המהיר'], lift:[W+M+'replace-2004-lifting-motor-unit','מדריך מנוע ההרמה'], hfan:[W+M+'replace-cooling-fan-for-hotend','מדריך מאוורר ההוטאנד'], thb:[W+M+'replace-H2D-TH-board','מדריך לוח TH'], pfan:[W+M+'replace-part-cooling-fan','מדריך מאוורר קירור החלק'], tcam:[W+M+'replace-toolhead-camera','מדריך מצלמת הראש'],
};
export const b=(x0,x1,y0,y1,z0,z1)=>box(x0,x1,R+y0,R+y1,z0,z1), rb=(x0,x1,y0,y1,z0,z1,r=1,c=.4,ax='y')=>rbox(x0,x1,R+y0,R+y1,z0,z1,r,c,ax), cz=(x,y,r,z0,z1,n=20)=>cyl('z',x,R+y,r,z0,z1,n), rz=(x0,x1,y0,y1,r)=>rect(x0,x1,R+y0,R+y1,r);
export const ZN=28, HP=12.5;
export const headTubes=({ch,bx1})=>{ P('tube-right','צינור PTFE לאקסטרודר הימני','PTFE tube to right extruder',{d:[0,1,0],k:28,src:['chain','xaxis']},[path([[bx1+4,ch[0],-196],[20,ch[0]+1,-194],[84,ch[0]+1,-170],[116,ch[0]+2,-110],[112,ch[0]+4,-50],[78,ch[0]+5,0],[40,ch[0]+4,24],[17,ch[0]-1,ZN+1],[HP,R+80,ZN]],2,{n:10}),'ptfe']);
  P('tube-left','צינור PTFE לאקסטרודר השמאלי','PTFE tube to left extruder',{d:[0,1,0],k:29,src:['chain','xaxis']},[path([[bx1+4,566,-196],[14,564,-190],[64,564,-160],[88,565,-116],[84,574,-74],[64,589,-34],[30,597,6],[2,595,25],[-HP,R+80,ZN]],2,{n:10}),'ptfe']); };

// ---- what every H2 head has: carriage, bracket, belt clamps, grey shell, boards, part fan, duct
export function headCore(o={}){
asm('head','ראש ההדפסה');
ctx({asm:'head',step:5,src:['head']});
carriage('head-carriage','עגלת מסילת X','Toolhead rail carriage',{asm:'head',step:5,src:['head'],d:[0,0,0],k:0,basis:'doc'},RAILM(R,0),{w:27,l:45,h0:3,h1:13,rw:12,hx:10,hz:10}); Object.assign(parts.find(p=>p.id==='head-carriage-balls'),{d:[0,-1,0],k:1.5,local:true}); Object.assign(parts.find(p=>p.id==='head-carriage-cap'),{k:1,d:[0,0,-1]});
let fr=ext('z',rz(-31,31,-46,66,4),13.05,17.6).add(U(b(-31,-28,24,66,-26,14),b(28,31,24,66,-26,14),b(-31,31,-46,-43,17,20),b(-31,-28,-46,-30,10,18),b(28,31,-46,-30,10,18)));
fr=fr.subtract(U(cz(0,31.5,18.4,5,30,40),cz(0,55,11,5,30,30),b(-20,-5,-47,-13,5,30),ext('z',rz(-22,22,-26,-16,2),5,30),b(-9,9,-46,-30,5,16)));
P('head-frame','שלד ראש ההדפסה','Toolhead carriage frame',{d:[0,0,1],k:4},[fr,'black']);
S('head-frame-screw','בורג חיבור הראש למסילה','Carriage screw','M3*6',[[-10,-10],[10,-10],[-10,10],[10,10]].map(([a,c])=>[[a,R+c,17.6],[0,0,1]]),{parent:'head-frame',qtyBasis:'est',specBasis:'est',basis:'est'});
for(const [k,he,s] of [['l','שמאלי',-1],['r','ימני',1]]){ const x=(a,c)=>s>0?[a,c]:[-c,-a];
  P('belt-base-'+k,'בסיס קיבוע רצועה '+he,'Belt fixing base',{d:[s,0,-.4],k:8,src:['xybelt']},[U(b(...x(30,41),-29,29,-27,-21.5),b(...x(28.2,31.2),24,30,-27,-10)),'dark']);
  P('belt-block-'+k,'בלוק קצה רצועה '+he,'Belt fixing block',{d:[s,0,.3],k:6,src:['xybelt']},[[b(...x(31.4,41),15.8,28.4,-21.3,-4).subtract(b(...x(30.6,50),17.3,26.7,ZBL-.7,ZBL+1.5)),'black'],[b(...x(31.4,41),-27.4,-14.8,-21.3,-4).subtract(b(...x(30.6,50),-25.7,-16.3,ZBL-.7,ZBL+1.5)),'black']]);
  S('belt-base-screw-'+k,'בורג קיבוע רצועה '+he,'Belt fixing base screw','M3*8',[[36,-22],[33.4,11],[36,24]].map(([p,y])=>[[s*p,R+y,-27],[0,0,-1]]),{parent:'belt-base-'+k,src:['xybelt']}); }
// grey shell
let sh=soft('z',rz(-34,34,-33,71,8),-50,17.5,1.2,.3).subtract(U(ext('z',rz(-31.6,31.6,-60,68.6,6),-60,40),b(-50,50,-60,34,-28,40),H(b(-50,50,34,36,-26,10),b(-50,50,54,56,-26,-14))));
sh=sh.subtract(U(...[-1,1].map(s=>H(cyl('y',s*18,-36,2.6,R+60,R+90,14),cyl('y',s*18,-4,2.6,R+60,R+90,14))),cyl('y',0,-36,6,R+60,R+90,20),cyl('y',HP,ZN-12,1,0,1)));
P('head-shell','מעטפת אפורה לראש','Toolhead middle frame shell',{d:[0,1,-.2],k:12,basis:'photo'},[sh,'dark']);
S('head-shell-screw','בורג המעטפת','Middle frame screw','BT2.6*8',[[-29,62],[29,62]].map(([x,y])=>[[x,R+y,17.6],[0,0,1]]),{parent:null,d:[0,0,1],k:13,basis:'est'});
P('chain-head-clip','תפס השרשרת לראש','Cable chain toolhead bracket',{d:[0,1,0],k:16,src:['chain']},[U(cyl('y',0,-36,5.8,R+66,R+76,20),rb(-7,15,72,84,-43,-29,3,.6)).subtract(rb(-2,20,74,82,-41,-31,2,0)),'black']);
// boards
ctx({asm:'head',step:5,src:o.thSrc||['thb']});
P('th-board','לוח TH','TH board',{d:[0,0,-1],k:8},pcb(54,64,{holes:[[-24,-29],[24,-29]],chips:[[-4,-6,10,10],[12,6,7,7],[-15,8,6,6]],conns:[[-18,-28,8,5,5],[-6,-28,8,5,5],[8,-28,10,5,5],[-22,-12,5,10,5],[23,-12,5,10,5],[23,6,5,12,5],[-22,24,5,8,4],[-8,28,8,5,4],[6,28,8,5,4]],caps:[[17,-18,3,6],[-12,20,3,6]],fill:26}),[mat(T(0,R+8,-37),RX(-PI/2))]);
S('th-board-screw','בורג לוח TH','TH board screw','BT2.6*8',[[-24,-21],[24,-21]].map(([x,y])=>[[x,R+y,-38.6],[0,0,-1]]),{parent:'th-board',head:'pan'});
P('th-link-board','לוח חיבור האקסטרודר','Extruder connection board',{d:[0,0,-1],k:14},pcb(46,24,{holes:[[-20,8],[20,8]],chips:[[0,0,6,5,1.2]],conns:[[-12,-7,9,4,2.6],[10,-7,9,4,2.6]],fill:8}),[mat(T(0,R+46,-45.4),RX(-PI/2))]);
S('th-link-screw','בורג לוח החיבור','Extruder connection board screw','M1.6*4',[[-20,54],[20,54]].map(([x,y])=>[[x,R+y,-47],[0,0,-1]]),{parent:'th-link-board',head:'pan',m:'zinc'});
P('th-fpc','כבל FPC בין הלוחות','TH board FPC cable',{d:[0,0,-1],k:12},[[b(-7,7,30,31.4,-45,-40).add(b(-7,7,30,38,-45.3,-44.5)),'orange']]);
P('th-foam','ספוג למחבר','Connector foam pad',{d:[0,0,-1],k:17,src:['heatas']},[b(-22,-10,44,52,-49.6,-47.1),'foam']);
// part cooling fan and its cover
ctx({asm:'head',step:5,src:['pfan','intro']});
const FM=new THREE.Matrix4().makeBasis(new THREE.Vector3(0,-1,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(1,0,0)).setPosition(0,R+34,-51);
blower('part-fan','מאוורר קירור החלק','Part cooling fan',{asm:'head',step:5,src:['pfan','intro'],d:[0,0,-1],k:22,basis:'doc'},FM,{R:23.5,th:13,w:26,out:14,m:'black',blades:22});
let pc=soft('z',rz(-34,34,-11,71,8),-69,-50.3,3,.2).subtract(U(ext('z',rz(-31.8,31.8,-20,68.8,6),-66.6,-40),cz(0,34,20.5,-80,-60,40)));
pc=pc.add(U(cz(0,34,22.4,-68.4,-66.7,40).subtract(cz(0,34,20.5,-80,-60,40)))).add(U(...[[-27,63],[27,63]].map(([x,y])=>cz(x,y,3.6,-67.5,-50.6,14))));
P('part-fan-cover','מכסה אפור למאוורר','Part cooling fan cover',{d:[0,0,-1],k:32},[pc,'dark']);
P('part-fan-grille','טבעת כניסת אוויר','Fan intake ring',{d:[0,0,-1],k:36,basis:'photo'},[U(tube('z',0,R+34,20.3,17.6,-68.2,-66.9,40),...[...Array(12)].map((_,i)=>box(9,18,-.5,.5,-67.8,-66.9).rotate([0,0,i*30]).translate([0,R+34,0])),cz(0,34,9.4,-67.8,-66.9,24)),'black']);
S('part-fan-screw-long','בורג ארוך למאוורר','Part fan long screw','BT3*20',[[-27,63],[27,63]].map(([x,y])=>[[x,R+y,-69],[0,0,-1]]),{parent:'part-fan-cover',src:['pfan']});
S('part-fan-screw-short','בורג קצר למאוורר','Part fan short screw','BT2.6*8',[[-28,-6],[28,-6]].map(([x,y])=>[[x,R+y,-69],[0,0,-1]]),{parent:'part-fan-cover',src:['pfan']});
const D=(i)=>{ const q=i*1.8, r=i?1.5:3; const arm=(s)=>U(H(b(s*39-7.5+q,s*39+7.5-q,-56+q,-30-q,-44,-30),b(s*40-7+q,s*40+7-q,-60+q,-30-q,24,30)),H(b(s*40-7+q,s*40+7-q,-60+q,-30-q,24,30),rb(s*40-7+q,s*40+7-q,-63+q,-32-q,37-q,40-q,r,.4))); return U(H(b(-33+q,33-q,-50+q,-12+(i?6:0),-67+q,-48),b(-33+q,33-q,-54+q,-34-q,-46,-34-q)),arm(1),arm(-1)); };
let du=D(0).subtract(D(1)).subtract(U(b(-13,13,-13,-9,-64,-50),...[-1,1].flatMap(s=>[b(s*33-4,s*33+4,-60,-52,14,36)]),b(-31,31,-80,30,-28,60)));
P('part-duct','תעלת אוויר של מאוורר החלק','Part cooling fan air duct',{d:[0,-1,0],k:26},[du,'black']);
S('part-duct-screw','בורג תעלת האוויר','Air duct screw','BT3*8',[[[-47,R-42,8],[-1,0,0]],[[47,R-42,8],[1,0,0]],[[-24,R-38,-67],[0,0,-1]],[[24,R-38,-67],[0,0,-1]]],{parent:'part-duct'});
}
// ---- one quick-swap hotend of the A1/H2 kind. axis (x,z), y0 = world height of the nozzle tip
export function hotend(ids,he,en,o,L,{store,sockM='black'}={}){ // L: [[x,tipY,z],...]
  const A=L.map(([x,y,z])=>T(x,y,z)), n=(k)=>ids+'-'+k;
  P(n('sink'),he+': גוף קירור',en+' heat sink',{...o,k:20,parent:undefined},[U(...[...Array(8)].map((_,i)=>rbox(-8.6,8.6,28+i*2.1,29.2+i*2.1,-7.4,8.4,1,.1)),cyl('y',0,0,4.4,25,45.6,16),rbox(-8.6,8.6,22.2,27.9,-7.4,8.8,1,.4)).subtract(cyl('y',0,0,2.6,0,60,12)),'black'],A);
  P(n('label'),he+': תווית נחיר',en+' nozzle label',{...o,k:23,d:[0,0,1],parent:n('sink'),basis:'photo'},[[box(-7,7,23,27.2,8.82,9),'chip'],[U(box(-5,-3.6,23.8,26.4,9,9.1),box(1,1.5,23.8,26.4,9,9.1),box(2.4,5.6,24.2,24.7,9,9.1),box(2.4,5.6,25.5,26,9,9.1)),'label']],A);
  P(n('break'),he+': צינור מעבר חום',en+' heat break',{...o,k:21,d:[0,-1,0],parent:n('sink')},[tube('y',0,0,2.55,1,15,45,14),'steel'],A);
  P(n('body'),he+': גוף נחושת',en+' melt zone body',{...o,k:22,d:[0,-1,0],parent:n('sink')},[H(cyl('y',0,0,5.2,5,19,22),box(-5.4,5.4,6,18.6,-5.2,-3)).subtract(U(cyl('y',0,0,2.6,14.98,30,14),cyl('y',0,0,1,0,20,10))),'copper'],A);
  P(n('nozzle'),he+': נחיר 0.4 מ״מ',en+' 0.4 mm nozzle',{...o,k:24,d:[0,-1,0],parent:n('body')},[cone('y',0,0,.7,3.4,0,3.2,16).add(ext('y',CrossSection.circle(3.7,6),3.2,4.98)).subtract(cyl('y',0,0,.4,-2,8,8)),o.nozzleM||'steel'],A);
  P(n('magnet'),he+': מגנט',en+' holding magnet',{...o,k:24,d:[0,0,-1],parent:n('sink')},[rbox(-4,4,23,27,-7.38,-5.7,.8,.2),'magnet'],A);
  P(n('sock'),he+': גרב סיליקון',en+' silicone sock',{...o,k:26,d:[0,-.5,1],parent:n('body')},[[H(rbox(-9.4,9.4,8,21.8,-3,8.6,3,1,'z'),cyl('y',0,0,4.6,1.6,8,20)).subtract(U(H(box(-6.2,6.2,6.6,23,-8,6.4),cyl('y',0,0,4.2,3.4,8,18)),cyl('y',0,0,3.75,0,10,18))),sockM],[U(...[-3,0,3].map(p=>path([[p-.7,12.6,8.72],[p+.7,14,8.72],[p-.7,15.6,8.72],[p+.7,17,8.72]],.35,{n:5,seg:8})),box(-5,5,10,11,8.61,8.8)),'orange']],A);
}
// heating assembly plate for a hotend (left: 4 screws, right: 3)
export const heater=(id,he,en,o,x,dy,scr,spec,k0=8)=>{ const y=(v)=>R+dy+v;
  P(id+'-base',he+': בסיס קרמי',en+' ceramic base',{...o,k:k0},[rbox(x-8.6,x+8.6,y(-45),y(-22),18.1,20.6,2,.3,'z').subtract(U(cyl('z',x,y(-36),2.4,10,30,14))),'ceramic']);
  P(id+'-plate',he+': גוף חימום ומוליך נחושת',en+' heating plate',{...o,k:k0+1,parent:id+'-base'},[[box(x-7,x+7,y(-60),y(-46),20.4,22.7),'copper'],[box(x-6,x+6,y(-58),y(-48),18.6,20.3),'white']]);
  P(id+'-clip',he+': תפס קפיצי',en+' hotend latch',{...o,k:k0+30,basis:'doc'},[path([[x-8.8,y(-46),20],[x-9.7,y(-50),26],[x-9.4,y(-53),35],[x,y(-54),38.4],[x+9.4,y(-53),35],[x+9.7,y(-50),26],[x+8.8,y(-46),20]],.8,{n:6,seg:22}),'zinc']);
  P(id+'-wires',he+': חוטי חימום',en+' heater wires',{...o,d:[0,0,-1],k:k0+2},[path([[x,y(-52),18.4],[x-2,y(-54),12],[x-3,y(-46),0],[x-4,y(-36),-26],[x-4,y(-20),-41]],1,{n:6}),'ptfe']);
  S(id+'-screw','בורג '+he,en+' screw',spec,scr.map(([a,c])=>[[x+a,y(c),20.6],[0,0,1]]),{...o,d:undefined,k:undefined,parent:id+'-base',head:'pan',m:'zinc'}); };

export function dualHead(o={}){
headCore(o); const HO={asm:'head',step:5,basis:'doc'};
const LX=-HP, RXx=HP, up=2.2; // the left hotend is lifted, the right one prints
// ---- hot side
heater('heat-left','מכלול חימום שמאלי','Left hotend heating assembly',{...HO,src:['head','heatas'],d:[0,0,1]},LX,up,[[-5.6,-25.4],[5.6,-25.4],[-5.6,-41],[5.6,-41]],'M2.5*7',8);
if(!o.rightHot) heater('heat-right','מכלול חימום ימני','Right hotend heating assembly',{...HO,src:['head','heatas'],d:[0,0,1]},RXx,0,[[-5.6,-26],[5.6,-26],[0,-42]],'M3*10',8);
ctx({asm:'head',step:5,src:['heatas','head']});
P('wind-blocker','לוחית חוסמת רוח','Wind blocker',{d:[-1,0,0],k:20},[b(-22.4,-21.9,-42,-18,12,36).add(b(-22.4,-20,-24,-18,12,12.6)),'zinc']);
P('cable-sheet','לוחית חוסמת כבלים','Cable blocker sheet',{d:[-1,0,0],k:22},[b(-23,-22.5,-40,-20,8,26),'black']);
S('wind-blocker-screw','בורג חוסם הרוח','Wind blocker screw','M1.6*4',[[-24,16],[-38,16]].map(([y,z])=>[[-23,R+y,z],[-1,0,0]]),{parent:'cable-sheet',head:'pan',m:'zinc'});
P('insulating-sheet','לוחית בידוד','Insulating sheet',{d:[0,0,1],k:7},[b(3,22,-46,-20,17.62,18.05),'gold']);
// lifting drive
ctx({asm:'head',step:5,src:['lift','head']});
const LM=mat(T(0,R-34,-9),RX(PI/2)); flatMotor('lift-motor','מנוע הרמה 2004','2004 lifting motor',{asm:'head',step:5,src:['lift','head'],d:[0,0,-1],k:4,basis:'doc'},LM,{r:10,len:5.4,shaft:7,sr:1,pinion:[2,6,2.6,10]});
P('lift-gearbox','תיבת הילוכים להרמה','Lifting motor gearbox',{d:[0,0,-1],k:2},[rb(-22,16,-46,-22,-8.6,2,3,.5,'z').subtract(U(cz(0,-34,3.4,-20,20,16),rb(-20,14,-44,-24,-7,.6,2,0,'z'))).add(U(cz(-12,-34,1.6,-7.2,.7,10))),'dark']);
P('lift-gear','גלגל שיניים להרמה','Lifting gear',{d:[0,0,-1],k:3,basis:'est'},[U(gear('z',-12,R-34,8.8,30,-6,-3.4,1.65,.7),gear('z',-12,R-34,3.4,10,-3.45,.4,1.65,.7)),'cream']);
P('lift-motor-cover','מכסה מנוע ההרמה','Lifting motor cover',{d:[0,0,-1],k:12},[cz(0,-34,11.6,-18.6,-16.6,32).add(tube('z',0,R-34,11.6,10.4,-16.7,-12,32)),'black']);
S('lift-motor-screw','בורג מנוע ההרמה','Lifting motor gearbox screw','M2.5*5',[[-19,-25],[13,-25],[13,-43]].map(([x,y])=>[[x,R+y,-8.6],[0,0,-1]]),{parent:'lift-gearbox',m:'zinc'});
P('rocker-arm','זרוע נדנוד','Rocker arm',{d:[0,-1,0],k:14},[H(cz(-12,-34,4.4,2.6,4.6,16),cz(2,-52,3,2.6,4.6,14)).add(H(cz(2,-52,3,2.6,4.6,14),b(-2,6,-67,-65,2.6,4.6))),'zinc']);
P('lift-washer','דסקית גרפיט','Graphite washer',{d:[0,0,1],k:15},[tube('z',-12,R-34,4,1.7,2.05,2.5,18),'black']);
P('flow-blocker','חוסם זרימה','Flow blocker',{d:[0,-1,0],k:18,src:['flow','intro']},[[U(b(LX-6,LX+7,-65,-64.2,20,34),b(LX+1,LX+16,-65.8,-65,4,24),b(LX+12,LX+17,-66,-52,3,4.4)),'zinc'],[rb(LX-5,LX+5,-64.18,-62.9,23,33,1.5,.3),'rubber']]);
P('blocker-magnet-bracket','תושבת מגנט לחוסם','Nozzle blocker magnet bracket',{d:[0,-1,-.2],k:16,src:['lift']},[[rb(-6,12,-50.4,-46.4,-6,2,1,.3).add(b(-6,-3.6,-56,-46.6,-4,0)),'black'],[b(4,9,-51.6,-50.5,-4,0),'magnet']]);
S('blocker-magnet-screw','בורג תושבת המגנט','Magnet bracket screw','M2.5*2',[[-2,-3],[10,-3]].map(([x,z])=>[[x,R-50.4,z],[0,-1,0]]),{parent:'blocker-magnet-bracket',head:'pan',m:'zinc',src:['lift']});
S('flow-blocker-screw','בורג חוסם הזרימה','Flow blocker screw','M2.5*8',[[[2,R-52,4.6],[0,0,1]]],{parent:'flow-blocker',d:[0,-1,.4],k:20,m:'zinc',src:['flow']});
S('flow-blocker-screw-b','בורג קטן לחוסם','Flow blocker sheet screw','M1.6*2',[[[LX+14.5,R-60,4.4],[0,0,1]]],{parent:'flow-blocker',d:[0,-1,.4],k:19,m:'zinc',head:'pan',src:['flow']});
P('lift-rail','מסילת הרמת הנחיר','Nozzle lifting rail',{d:[0,0,1],k:5,src:['head','intro']},[ext('y',cs([[LX-2.5,13.2],[LX+2.5,13.2],[LX+1.8,15],[LX+2.5,16.6],[LX-2.5,16.6],[LX-1.8,15]]),R-44,R-14),'steel']);
P('lift-block','עגלת הרמה','Lifting rail carriage',{d:[0,0,1],k:6,basis:'photo'},[b(LX-6,LX+6,-38,-22,14,18.05).subtract(b(LX-2.7,LX+2.7,-60,0,10,16.8)),'zinc']);
S('lift-rail-screw','בורג מסילת ההרמה','Lifting rail screw','M2*5',[[-17,0],[-41,0]].map(([y])=>[[LX,R+y,16.6],[0,0,1]]),{parent:'lift-rail',basis:'est',m:'zinc',head:'flat'});
P('lift-hall','חיישן הול להרמה','Lifting Hall sensor',{d:[0,0,-1],k:10,src:['thb']},[[b(-20,-12,-21.8,-18,-10,-8.8),'pcb'],[path([[-16,R-20,-10],[-20,R-24,-24],[-18,R-22,-38]],.8,{n:6}),'black']]);
// hotend cooling fan with ducts
ctx({asm:'head',step:5,src:['hfan','head']});
fan('hotend-fan','מאוורר ההוטאנד','Hotend cooling fan',{asm:'head',step:5,src:['hfan','intro'],d:[0,0,-1],k:6,basis:'doc'},mat(T(0,R-32,-20.2),RX(-PI/2)),{size:28,th:7,blades:7,m:'black',mr:'dark'});
P('hotend-fan-bracket','תושבת מאוורר ההוטאנד','Hotend fan bracket',{d:[0,0,-1],k:9},[rb(-26,26,-47,-16,-29.6,-27.4,3,.4,'z').subtract(cz(0,-32,12.8,-40,-20,30)),'black']);
S('hotend-fan-screw','בורג מאוורר ההוטאנד','Hotend fan screw','M2.5*8',[[-23,-20],[23,-20]].map(([x,y])=>[[x,R+y,-29.6],[0,0,-1]]),{parent:'hotend-fan-bracket'});
for(const [k,he,s] of [['left','שמאלית',-1],['right','ימנית',1]]) P('hotend-duct-'+k,'תעלת אוויר '+he+' להוטאנד','Hotend fan air duct ('+k+')',{d:[s,0,0],k:24},[(s>0?b(24,30.6,-44,-18,4,38).subtract(b(20,28.8,-42,-20,2,36)):b(-30.6,-24,-44,-18,4,38).subtract(b(-28.8,-20,-42,-20,2,36))),'black']);
S('hotend-duct-screw','בורג תעלת ההוטאנד','Hotend air duct screw','M2*5',[[[-30.6,R-22,10],[-1,0,0]],[[30.6,R-22,10],[1,0,0]],[[30.6,R-40,10],[1,0,0]]],{parent:'hotend-duct-right',head:'pan',m:'zinc',src:['head','tcam']});
// sensors and cameras
ctx({asm:'head',step:5,src:['head','tcam','thb']});
P('eddy-left','חיישן זרמי ערבולת שמאלי','Left eddy sensor',{d:[0,-1,0],k:30},[[tube('y',LX,ZN,8.4,6.2,R-15.6,R-14.4,26),'copper'],[path([[LX-8,R-15,ZN-3],[-27,R-26,16],[-29,R-28,-6],[-24,R-20,-34]],.8,{n:6}),'black']]);
P('eddy-right','חיישן זרמי ערבולת ימני','Right eddy sensor',{d:[0,-1,0],k:30},[[tube('y',RXx,ZN,8.4,6.2,R-15.6,R-14.4,26),'copper'],[rb(21.6,29,-17.6,-14.4,18.2,27,1,.3),'black'],[path([[RXx+8,R-15,ZN-3],[27,R-30,8],[28,R-28,-10],[22,R-20,-34]],.8,{n:6}),'black']]);
S('eddy-right-screw','בורג החיישן הימני','Right eddy sensor screw','M2*5',[[[25.4,R-14.4,20.4],[0,1,0]],[[25.4,R-14.4,24.6],[0,1,0]]],{parent:'eddy-right',head:'pan',m:'zinc',specBasis:'est'});
P('toolhead-camera','מצלמת הראש','Toolhead camera',{d:[1,0,.2],k:28},[[rb(48,59,-41,-28,8,22,1.6,.5,'z').add(b(29,48.2,-36,-33,6,9)),'black'],[cyl('y',53.5,14,3.2,R-42.4,R-41.01,18),'glass']]);
S('toolhead-camera-screw','בורג מצלמת הראש','Toolhead camera bracket screw','M2*5',[[[32,R-34.5,9],[0,0,1]],[[38,R-34.5,9],[0,0,1]]],{parent:'toolhead-camera',head:'pan',m:'zinc',src:['tcam']});
P('nozzle-camera','מצלמת הנחיר','Nozzle camera',{d:[0,-1,-.4],k:34},[[rb(-13,13,-62,-52,-31,-24,1.4,.4),'black'],[cyl('z',0,R-57,2.6,-24.05,-22.6,16),'glass'],[path([[0,R-52,-28],[2,R-42,-34],[2,R-26,-42]],1.1,{n:6}),'orange']]);
S('nozzle-camera-screw','בורג מצלמת הנחיר','Nozzle camera screw','BT2*5',[[-10,-57],[10,-57]].map(([x,y])=>[[x,R+y,-31],[0,0,-1]]),{parent:'nozzle-camera',head:'pan',src:['lift']});
P('head-front-cover','מכסה קדמי שקוף','Toolhead front cover',{d:[0,0,1],k:50,src:['head','xaxis']},[soft('z',rz(-37.6,37.6,-15,75,8),30,57,0,4).subtract(U(soft('z',rz(-35.8,35.8,-13.2,73.2,6.6),20,55.2,0,3),b(-19,19,60,90,20,40),b(-40,40,30,60,20,34))),'smoke']);
P('head-front-label','כיתוב במכסה','Front cover lettering',{d:[0,0,1],k:52,basis:'photo'},[U(b(-22,-3,3,4.6,57.02,57.2),b(2,20,3,4.6,57.02,57.2)),'label']);
if(o.enhancedFan) o.enhancedFan();
extruder(o);
hotend('hotend-left','הוטאנד שמאלי','Left hotend',{asm:'ext',step:5,src:['head','intro'],d:[0,-1,.4],basis:'doc',nozzleM:o.nozzleM},[[LX,R-64+up,ZN]]);
if(!o.rightHot) hotend('hotend-right','הוטאנד ימני','Right hotend',{asm:'ext',step:5,src:['head','intro'],d:[0,-1,.4],basis:'doc',nozzleM:o.nozzleM},[[RXx,R-64,ZN]]);
}
// ---- the switching extruder
export function extruder(o={}){
asm('ext',o.extName||'אקסטרודר והוטאנדים');
ctx({asm:'ext',step:5,src:['extr','extu']});
const G=31.5, CM=55;
let rc=ext('z',rz(-30,30,-14,70,5),18.1,21.4).add(ext('z',rz(-30,30,-14,70,5).subtract(rz(-28,28,-12,68,4)),21.3,26)).subtract(U(cz(0,G,5,10,30,20),cz(0,CM,3,10,30,16),b(-20,20,66,74,22,40),b(-18,18,-20,-10,22,40)));
rc=rc.add(U(...[-1,1].flatMap(s=>[cz(s*15,2,3,21.3,24,14),cz(s*26,64,2.8,21.3,37.8,14),cz(s*26,-8,2.8,21.3,37.8,14)])));
P('ext-rear','גוף אחורי של האקסטרודר','Extruder rear cover',{d:[0,0,0],k:0,src:['servoM','hallb']},[rc,'dark']);
S('ext-fix-top','בורג עליון ליחידת האקסטרודר','Extruder fixing screw (top)','BT2.6*8',[[-22,60],[22,60]].map(([x,y])=>[[x,R+y,21.4],[0,0,1]]),{parent:null,d:[0,0,1],k:3,src:['extu']});
S('ext-fix','בורג יחידת האקסטרודר','Extruder fixing screw','M2.5*8',[[-24,34],[24,34],[-8,-8],[8,-8]].map(([x,y])=>[[x,R+y,21.4],[0,0,1]]),{parent:null,d:[0,0,1],k:3,src:['extu']});
canMotor('ext-servo','מנוע סרוו 3513 של האקסטרודר','3513 extruder servo motor',{asm:'ext',step:5,src:['servoM','thb'],d:[0,0,-1],k:4,basis:'doc'},mat(T(0,R+G,18),RX(PI/2)),{r:17.4,len:13,shaft:19,sr:2,m:'zinc'});
S('ext-servo-screw','בורג מנוע האקסטרודר','Extruder servo motor screw','M2.5*8',[[-10,G],[10,G]].map(([x,y])=>[[x,R+y,21.4],[0,0,1]]),{parent:null,d:[0,0,1],k:5,src:['servoM'],m:'zinc',head:'pan'});
P('ext-servo-cable','כבל מנוע האקסטרודר','Servo motor cable',{d:[0,0,-1],k:10},[path([[6,R+G+14,6],[12,R+58,-4],[14,R+50,-30],[16,R+36,-41]],1.3,{n:7}),'black']);
flatMotor('switch-motor','מנוע החלפה 2004','2004 switching motor',{asm:'ext',step:5,src:['hallb','thb'],d:[0,0,-1],k:4,basis:'doc'},mat(T(0,R+CM,18),RX(PI/2)),{r:10,len:5,shaft:10,sr:1,pinion:[3.6,8,2.6,10],m:'zinc'});
P('switch-gears','גלגלי הפחתה','Switch reduction gears',{d:[0,0,1],k:6,basis:'est'},[U(gear('z',9,R+CM+2,6.4,22,22,24,1,.6),gear('z',9,R+CM+2,2.8,10,23.9,27.6,1,.6)),'cream']);
P('ext-hall-board','לוח חיישן הול','Extruder Hall sensor board',{d:[0,0,1],k:4,src:['hallb']},[[b(-20,-9,44,56,21.45,22.6),'pcb'],[U(b(-18,-14,46,49,22.61,23.5),b(-13,-10.6,51,54,22.61,23.3)),'chip'],[b(-19,-13,55.4,66,21.45,21.8),'orange']]);
S('ext-hall-screw','בורג לוח ההול','Hall sensor board screw','ST2*3.5',[[[-11,R+47,22.6],[0,0,1]]],{parent:'ext-hall-board',head:'pan',m:'zinc',src:['hallb']});
P('ext-gear','גלגל הנעה כפול','Dual extruder gear',{d:[0,0,1],k:10,src:['extr','hallb']},[[gear('z',0,R+G,18.2,60,22.4,25.4,2.02,.8),'black'],[U(gear('z',0,R+G,10,34,25.42,33,2.02,.6)).subtract(U(...[...Array(6)].map((_,i)=>{const a=i*PI/3;return cz(6*Math.cos(a),G+6*Math.sin(a),1.9,24,40,10);}))),'steel']]);
P('switch-cam','פיקת החלפה','Extruder switch cam',{d:[0,0,1],k:14,src:['extr','quick']},[H(cz(0,CM,6,28,33,24),cz(3.4,CM-1,3.6,28,33,16)).add(cz(0,CM,3,33,37.6,16)).subtract(cz(0,CM,1.05,20,40,10)),'steel']);
// idler arms
const arm=(s)=>{ let a=U(H(cz(s*15,2,4.6,26,37,18),cz(s*21,G,5.4,26,37,18)),H(cz(s*21,G,5.4,26,37,18),cz(s*13.6,66,5,26,37,18)),rb(s*HP-4.6,s*HP+4.6,58,69,24.4,37,1.4,.3)).subtract(U(cz(s*15,2,1.32,10,50,12),cyl('y',s*HP,ZN,1.2,R-10,R+90,10),cz(s*16.6,G,6.6,27.4,34.6,24),cz(0,G,10.6,10,50,30),cz(0,G,18.6,20,26.6,36),cz(0,CM,7,20,50,24))); return a; };
P('ext-idler-left','זרוע לחיצה שמאלית','Extruder idler (left)',{d:[-1,0,.7],k:18,src:['idl']},[arm(-1),'white']); P('ext-idler-right','זרוע לחיצה ימנית','Extruder idler (right)',{d:[1,0,.7],k:18,src:['idl']},[arm(1),'white']);
P('ext-idler-wheel','גלגל לחיצה','Idler wheel',{d:[0,0,1],k:20,src:['idl']},[gear('z',0,0,5.6,20,28,34,1.55,.6),'steel'],[T(-17.4,R+G,0),T(17.4,R+G,0)]);
P('ext-idler-pin','ציר גלגל הלחיצה','Idler wheel pin',{d:[0,0,1],k:22,basis:'est'},[cyl('z',0,0,1.5,26.3,36.8,12),'steel'],[T(-17.4,R+G,0),T(17.4,R+G,0)]);
S('ext-idler-screw','בורג ציר זרוע הלחיצה','Extruder idler pivot screw','M2.5*19.5',[[-15,2],[15,2]].map(([x,y])=>[[x,R+y,37],[0,0,1]]),{parent:null,d:[0,0,1],k:26,src:['extr','idl'],note:'M2.5x19x5 במדריך'});
P('ext-idler-spring','קפיץ זרועות הלחיצה','Extruder idler spring',{d:[0,0,1],k:24,src:['extr']},[spring('x',R+45.4,31.6,2.6,.5,-9.5,9.5,8),'zinc']);
P('filament-sensor','חיישן פילמנט','Filament sensor board',{d:[0,0,1],k:28,src:['idl']},[[b(-24,24,61,68,37.05,37.8).subtract(b(-7,7,60,70,30,40)),'orange'],[U(b(-19,-15,62,65,37.81,38.6),b(15,19,62,65,37.81,38.6)),'chip']]);
S('filament-sensor-screw','בורג כבל החיישן','Idler FPC screw','BT2*5',[[-10,64],[10,64]].map(([x,y])=>[[x,R+y,37.8],[0,0,1]]),{parent:'filament-sensor',head:'pan',m:'zinc',src:['idl']});
// front cover = quick change tool interface
ctx({asm:'ext',step:5,src:['quick','extr']});
let fc=ext('z',rz(-29,29,8.6,69,5),39,41.6).subtract(U(cz(0,G,5.05,30,50,24),cz(0,CM,4.05,30,50,20),...[-1,1].map(s=>U(ext('z',CrossSection.hull([circ(s*20,R+22,4),circ(s*22,R+40,4)]),30,50),ext('z',CrossSection.hull([circ(s*14,R+60,3),circ(s*22,R+56,3)]),30,50))))).add(U(...[-1,1].flatMap(s=>[b(s*25-1,s*25+1,14,56,41.5,44)])));
P('quick-plate','ממשק כלי מהיר','Quick change tool interface',{d:[0,0,1],k:34},[fc,'alu']);
P('quick-bearing-low','מסב תחתון','Lower bearing',{d:[0,0,1],k:36},bearing(5,2.02,3),[mat(T(0,R+G,38.4),RX(PI/2))]); P('quick-bearing-top','מסב עליון','Upper bearing',{d:[0,0,1],k:36},bearing(4,3.02,3),[mat(T(0,R+CM,38.4),RX(PI/2))]);
S('quick-screw','בורג ממשק הכלי','Quick change interface screw','M2.5*7',[[-26,64],[26,64]].map(([x,y])=>[[x,R+y,41.6],[0,0,1]]),{parent:'quick-plate'});
P('quick-hall','חיישן הול לזיהוי כלי','Interface Hall sensor',{d:[0,0,1],k:38},[[b(-6,6,8,14,41.65,42.4),'pcb'],[b(-2,2,9.6,12.4,42.41,43.2),'chip']]);
P('quick-pin','פין מיקום לכלי','Tool locating pin',{d:[0,0,1],k:40,basis:'photo'},[cyl('z',0,0,2.2,38,48,16,.6),'steel'],[T(0,R+G,3.6),T(0,R+19,3.6)]);
P('ext-guide','מוביל פילמנט','Extruder filament guide',{d:[0,0,1],k:44,src:['extu','extr']},[rb(-28,28,-14,8,38.2,46,4,.6,'z').subtract(U(b(-25,25,-20,5,36,43.6),...[-1,1].map(s=>cyl('y',s*HP,40,1.4,R-20,R+20,10)))).add(U(...[-1,1].map(s=>b(s*HP-3,s*HP+3,-13,4,39,43.7)))),'black']);
S('ext-guide-screw','בורג מוביל הפילמנט','Filament guide screw','M2.5*7',[[-25,-10],[25,-10],[0,4]].map(([x,y])=>[[x,R+y,46],[0,0,1]]),{parent:'ext-guide',src:['extr','servoM']}); S('ext-guide-screw-bt','בורג פלסטיק במוביל','Filament guide plastic screw','BT2*6',[[[0,R-10,46],[0,0,1]]],{parent:'ext-guide',head:'pan',src:['extr','servoM']});
// cutters
ctx({asm:'ext',step:5,src:['extr','idl']});
for(const [k,he,s] of [['left','שמאלי',-1],['right','ימני',1]]){
  P('cutter-lever-'+k,'ידית חיתוך '+he,'Cutter lever ('+k+')',{d:[s,0,0],k:30},[U(H(cz(s*27,-3,4,24,31,18),cz(s*37,10,3,24,31,14)),H(cz(s*37,10,3,24,31,14),cz(s*40,48,2.4,25,30,14)),b(Math.min(s*13,s*27),Math.max(s*13,s*27),-9.4,-6,24.6,30)).subtract(cz(s*27,-3,1.4,10,40,12)),'dark']);
  P('cutter-spring-'+k,'קפיץ פיתול לחותך '+he,'Cutter torsion spring',{d:[s,0,-.2],k:26},[spring('z',s*27,R-3,2.8,.4,31.2,35.4,3),'zinc']);
  P('cutter-blade-'+k,'סכין '+he,'Filament cutter ('+k+')',{d:[s*.3,-1,0],k:32},[ext('z',cs([[s*11,R-9],[s*21,R-9],[s*21,R-11.6],[s*14,R-11.6]]),26,28),'steel']); }
S('cutter-screw','בורג ציר החותך','Cutter screw','M2.5*19.5',[[-27,-3],[27,-3]].map(([x,y])=>[[x,R+y,36],[0,0,1]]),{parent:null,d:[0,0,1],k:29,note:'MG2.5x19x5 במדריך'});
P('ext-coupler','מחבר צינור לאקסטרודר','Extruder PTFE connector',{d:[0,1,0],k:30,src:['head','extu']},[[tube('y',0,ZN,5,2.1,R+69.2,R+76,20),'zinc'],[tube('y',0,ZN,4,2.1,R+76.02,R+79,18),'black']],[T(-HP,0,0),T(HP,0,0)]);
P('ext-lower-tube','צינורית הובלה תחתונה','Lower filament tube',{d:[0,-1,0],k:28,basis:'est'},[tube('y',0,ZN,2,1,R-13,R-2,12),'ptfe'],[T(-HP,0,0),T(HP,0,0)]);
}
