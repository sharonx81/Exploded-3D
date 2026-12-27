import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,sph,path,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { slots,cable } from '../../engine/std.mjs';
import { inst,mir,bx } from '../../shared/xl/util.mjs';
import { PI,H0,H1,FLOOR,CEIL,OUT,inn,towerBox,onWall,nrm,band,RT } from './g.mjs';
const Y0=H0+.2,Y1=H1-2.2;
const half=(s)=>s>0?rect(44.6,400,-400,174.6):rect(-400,-44.6,-400,174.6);
const ringS=(d0,d1,s,g=0)=>inn(d0).subtract(inn(d1)).intersect(half(s)).subtract(towerBox(g||.8));
const cutAt=(deg,y,geo)=>geo.transform([...onWall(deg,y,0).elements]);
const grille=(deg,y,n=7)=>cutAt(deg,y,U(...[-1,0,1,2].map(i=>slots('z',(i-.5)*30+0,0,n,22,2.6,10,150,300)),slots('z',-60+8,5,n-1,20,2.6,10,150,300)));
for(const [s,id,he] of [[1,'right','דופן ימין מחוממת'],[-1,'left','דופן שמאל מחוממת']]){
  asm(id,he); const D=[s,0,-.2], h=s>0?'ימין':'שמאל', Q=(i,a,b,o,g,at)=>P(`${id}-${i}`,`${a}, ${h}`,`${b} ${id}`,o,g,at);
  ctx({asm:id,step:12,src:['shop','blog','tube']});
  // inner shiny wall between the towers
  Q('inner','דופן פנימית לבנה','Inner wall,',{d:[0,0,0],k:0,basis:'photo'},[[ext('y',ringS(19.5,21,s,1.2),FLOOR+3,CEIL-.4).subtract(cutAt(s*85,640,cyl('z',0,0,5.4,100,300,16))),'white']]);
  Q('heater','יריעת חימום לדופן','Wall heater,',{d:D,k:10,basis:'doc',src:['blog']},[[ext('y',ringS(18.2,19.4,s,7).intersect(s>0?rect(60,400,-400,20):rect(-400,-60,-400,20)),190,860).subtract(cutAt(s*85,640,cyl('z',0,0,16,100,300,16))),'orange']]);
  Q('insulation','בידוד תרמי','Thermal insulation,',{d:D,k:16,basis:'est'},[[ext('y',ringS(4,18,s,3),FLOOR+4,CEIL-2).subtract(cutAt(s*85,640,cyl('z',0,0,7,100,300,16))),'foam']]);
  Q('hot-outlet','פתח אוויר חם','Warm air outlet,',{d:[-s*.9,0,.4],k:6,parent:id+'-inner',basis:'est',src:['blog']},[[ext('z',rect(-34,34,-9,9,3).subtract(CrossSection.union([...Array(8)].map((_,i)=>rect(-30+i*7.6,-25.4+i*7.6,-6,6,1.4,8)))),0,1.6),'black']],[onWall(s*120,152,226)]);
  // outer bent sheet
  ctx({asm:id,step:13,src:['shop','vents','tube','spool']});
  let g=ext('y',ringS(0,1.5,s,.1),Y0,Y1).subtract(U(grille(s*112,57),grille(s*112,985,6),cutAt(s*85,640,cyl('z',0,0,6,180,300,20))));
  if(s>0) g=g.subtract(U(cutAt(143,57,U(ext('z',rect(-14.5,14.5,-26,26,3),180,320))),cutAt(155,57,cyl('z',0,0,8.2,180,320,20)),cutAt(62.5,195,U(...mir(q=>cyl('z',0,q*17,1.7,180,320,10))))));
  else g=g.subtract(cutAt(-143,57,U(ext('z',rect(-9,9,8,24,1),180,320),ext('z',rect(-8,8,-10,4,1),180,320),ext('z',rect(-8,8,-26,-12,1),180,320))));
  Q('outer','פח חיצוני לבן','Outer white sheet,',{d:D,k:30,basis:'photo'},[[g,'white']]);
  // eight small clamp pads
  const pads=[[36.5,937],[36.5,118]].flatMap(([a,y])=>[[a+16,y,253.2],[170.4,y,0]]);
  const PM=[937,118].flatMap(y=>[mat(T(s*238.2,y,132.4),RY(s*(Math.PI/2-.487))),mat(T(s*60.5,y,-257.9),RY(s*(PI-.292)))]);
  Q('pad','תפס דופן שחור','Black clamp pad,',{d:D,k:40,parent:id+'-outer',basis:'photo'},[[cham('z',stad([0,-9],[0,9],6.4,20),.1,4,0,1),'black']],PM);
  S(id+'-pad-screw',`בורג תפס דופן, ${h}`,'Panel clamp screw '+id,'M4*14',PM.flatMap(M=>[-9,9].map(y=>{ const e=M.elements; return [[e[12]+e[8]*3.2,e[13]+y,e[14]+e[10]*3.2],[e[8],0,e[10]]]; })),{parent:id+'-pad',basis:'photo',specBasis:'est',head:'pan'});
  S(id+'-edge-screw',`בורג תחתון לדופן, ${h}`,'Panel bottom screw '+id,'M3*8',[[215,-40],[176,-150]].map(([x,z])=>[[s*x,Y1-.0,z],[0,1,0]]).slice(0,0),{parent:id+'-outer',basis:'est'});
}
import { parts } from '../../engine/reg.mjs';
for(const i of ['right-edge-screw','left-edge-screw']){ const k=parts.findIndex(p=>p.id===i); if(k>=0) parts.splice(k,1); }
// right side: inlet with switch, fuse, label, tube grommet
ctx({asm:'right',step:13,src:['vents','lcd','tube']});
const R=(deg,y,r)=>onWall(deg,y,r), n143=nrm(143);
P('inlet','שקע חשמל עם מתג','Power inlet with switch',{d:n143,k:44,parent:'right-outer',basis:'doc'},[[U(cham('z',CrossSection.hull([circ(-13,-24,5,12),circ(13,-24,5,12),circ(-13,20,5,12),circ(13,20,5,12),circ(0,33,6,14)]),1.6,4.4,0,.8),rbox(-13.6,13.6,-25,25,-26,1.7,2,.4,'z')).subtract(U(rbox(-11,11,-22,2,-14,9,3,0,'z'),rbox(-10.4,10.4,7,20.5,-10,9,1.2,0,'z'))),'black'],[U(...[-1,0,1].map(i=>box(-1+i*6,1+i*6,i?-10:-15,i?-4:-9,-13.9,-1))),'zinc'],[box(-5,5,2.6,5.6,1,7),'yellow']],[R(143,57,255.6)]);
P('switch','מתג הפעלה','Power switch',{d:n143,k:48,parent:'inlet',basis:'doc'},[[H(box(-10,10,7.4,20.1,-6,1),box(-10,10,7.4,8.4,-6,7),box(-10,10,19,20.1,-6,4)),'smokeblack'],[box(-1,1,16,18.4,4.9,5.4),'label']],[R(143,57,255.6)]);
S('inlet-screw','בורג שקע החשמל','Inlet screw','M3*10',[[0,33],[0,-24]].map(([x,y])=>{ const e=R(143,57,255.6).elements; return [[e[12]+e[0]*x+e[8]*4.4,57+y,e[14]+e[2]*x+e[10]*4.4],n143]; }),{parent:'inlet',basis:'photo',specBasis:'est',head:'flat'});
P('fuse-holder','בית נתיך','Fuse holder',{d:nrm(155),k:46,parent:'right-outer',basis:'doc'},[[U(cham('z',circ(0,0,10.5,28),1,5,0,1),tube('z',0,0,8,6.2,-36,1.1,20)).subtract(box(-1,1,-7,7,3.6,6)),'black']],[R(155,57,258.4)]);
P('fuse','נתיך','Fuse',{d:nrm(155),k:50,parent:'fuse-holder',basis:'doc'},[[tube('z',0,0,3.1,2.5,-28,-6,14),'glass'],[U(cyl('z',0,0,3.2,-30,-25,14),cyl('z',0,0,3.2,-9,-4,14)),'zinc']],[R(155,57,258.4)]);
P('type-label','תווית נתונים','Rating label',{d:nrm(165),k:42,parent:'right-outer',basis:'photo'},[[box(-20,20,-9,9,0,.3),'label'],[U(box(-17,-2,3,6,.3,.45),box(-17,12,-1,0,.3,.45),box(-17,8,-4,-3,.3,.45)),'dark']],[mat(T(88,58,-250.6),RY(PI-.32))]);
P('grommet','גומיית מעבר לצינורית','Tube grommet',{d:nrm(85),k:44,parent:'right-outer',basis:'photo'},[[U(cham('z',circ(0,0,11,28),0,4,0,1.6),cyl('z',0,0,5.6,-24,.5,20),cyl('z',0,0,9,-28,-22.4,24)).subtract(cyl('z',0,0,2.3,-40,20,14)),'rubber']],[R(85,640,265.4)]);
// left side: network and USB
ctx({asm:'left',step:13,src:['book','vents','shop']});
const LM=R(-143,57,256.6), nl=nrm(-143);
P('ethernet','שקע רשת','Ethernet socket',{d:nl,k:44,parent:'left-outer',basis:'doc'},[[rbox(-8.6,8.6,8.4,23.6,-20,1.4,.6,.2,'z').subtract(U(box(-6,6,10.6,18.4,-14,3),box(-3,3,18,21,-14,3))),'zinc']],[LM]);
P('usb-socket','שקע USB','USB socket',{d:nl,k:44,parent:'left-outer',basis:'doc'},[[rbox(-7.6,7.6,-3.4,3.4,-18,1.4,.6,.2,'z').subtract(box(-6.3,6.3,-2.2,2.2,-14,3)),'zinc'],[box(-5.4,5.4,-.4,1.8,-13.8,-1),'blue']],[mat(LM,T(0,-3,0)),mat(LM,T(0,-19,0))]);
P('wifi-dongle','מתאם Wi-Fi','Wi-Fi dongle',{d:nl,k:50,parent:'usb-socket',basis:'doc'},[[rbox(-7.4,7.4,-3.2,3.2,2,14,1.4,.5,'z'),'black'],[box(-5.6,5.6,-2.1,-.5,-9,2),'zinc']],[mat(LM,T(0,-3,0))]);
// top cap
asm('cap','מכסה עליון');
ctx({asm:'cap',step:14,src:['shop','door']});
const CO=OUT.offset(1.6,'Miter',4);
P('cap','מכסה עליון שחור','Black top cap',{d:[0,0,0],k:0,basis:'photo'},[[U(ext('y',CO,H1-2,H1),ext('y',CO.subtract(OUT.offset(.4,'Miter',4)),H1-7,H1-1.9)).subtract(ext('y',band(296,302,204),H1-10,H1+2)).subtract(box(-44.2,44.2,H1-10,1037.4,-265,-262.4)),'powder']]);
P('cap-insulation','בידוד המכסה','Cap insulation',{d:[0,-1,0],k:10,parent:'cap',basis:'est'},[[ext('y',inn(34).subtract(towerBox(4)),H1-8,H1-2.05),'foam']]);
S('cap-screw','בורג מכסה עליון','Top cap screw','M4*10',[...TWs()].concat([[-120,225],[120,225]].slice(0,0)).map(([x,z])=>[[x,H1,z],[0,1,0]]),{parent:'cap',basis:'est',specBasis:'est',head:'pan'});
function TWs(){ return [0,2*PI/3,-2*PI/3].flatMap(a=>[-1,1].map(q=>{ const x=q*24,z=-RT-22; return [x*Math.cos(a)+z*Math.sin(a),-x*Math.sin(a)+z*Math.cos(a)]; })); }
inst([0,2*PI/3,-2*PI/3].map(a=>mat(RY(a),T(0,0,-RT))),()=>P('cap-post','עמוד תמיכה למכסה','Cap support post',{d:[0,-1,0],k:14,parent:'cap',basis:'est'},[[U(...mir(q=>cyl('y',q*24,-22,5,962,H1-8.1,14).subtract(cyl('y',q*24,-22,1.8,900,H1,10)))),'alu']]));
