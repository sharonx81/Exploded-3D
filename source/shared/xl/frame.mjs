import { cs,rect,circ,ext,cham,soft,rbox,cyl,cone,tube,H,path,sph,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { asm,ctx,P,S } from '../../engine/reg.mjs';
import { bx as box, Un as U, F,beamX,beamY,beamZ,slotSec,mir,PI,word } from './util.mjs';
// base, uprights, floor, slot covers, feet, cable covers
export const frame=(o={})=>{ asm('frame','בסיס ועמודים'); const {by0,by1,zf,zr,zu,zru,dy0}=F, yb=36;
  ctx({asm:'frame',step:1,src:['base']});
  const notch=U(mir(s=>[box(s>0?238:-300,s>0?300:-238,50,70,zu-22,zu+22),box(s>0?238:-300,s>0?300:-238,50,70,-300,zru+22)]).flat());
  let fl=rbox(-252,252,by1,by1+1.6,-235.6,278,3,0).subtract(notch);
  fl=fl.subtract(U(mir(s=>ext('y',rect(s*208-27,s*208+27,zu-34,zu+26,8),50,70)))).subtract(ext('y',rect(-36,36,-236,-210,5),50,70));
  P('floor','רצפת פח','Base sheet',{k:0,d:[0,0,0],basis:'photo',note:'פח הבסיס עם פתחים למנועי ציר Z'},[[fl,'powder']]);
  const fs=[]; for(const s of [-1,1]) for(const z of [-190,-110,95,185]) fs.push([[s*247,by1+1.6,z],[0,1,0]]); for(const x of [-150,0,150]) fs.push([[x,by1+1.6,276],[0,1,0]],[[x===0?60:x,by1+1.6,-230],[0,1,0]]);
  S('floor-screw','בורג רצפה','Base sheet screw','M3*6',fs,{parent:'floor',head:'pan',m:'zinc',basis:'photo',specBasis:'est'});
  P('base-side','פרופיל צד של הבסיס','Base side extrusion',{d:[1,0,0],k:40,basis:'photo'},[[beamZ(zr+40.02,zf-26.02,260,yb),'black']]);
  P('base-side-l','פרופיל צד שמאלי של הבסיס','Base side extrusion, left',{d:[-1,0,0],k:40,basis:'photo'},[[beamZ(zr+40.02,zf-26.02,-260,yb),'black']]);
  P('base-front','פרופיל קדמי של הבסיס','Base front extrusion',{d:[0,0,1],k:42,basis:'photo'},[[beamX(-239.98,239.98,yb,zf-20),'black']]);
  P('base-rear','פרופיל אחורי של הבסיס','Base rear extrusion',{d:[0,0,-1],k:42,basis:'photo'},[[beamX(-239.98,239.98,yb,zr+20),'black']]);
  // corner blocks: printed, front two with a big hex; rear two plain
  const corner=(front)=>{ let g=cham('y',front?cs([[-20,-6],[20,-6],[20,14],[14,20],[-20,20]]):cs([[-20,-14],[-20,20],[20,20],[20,-14],[14,-20],[-20,-20]]),12,front?58:55.9,1.4); g=g.subtract(U(box(-15,15,18,52,front?-2:-15,15).subtract(U(box(-15,15,18,52,3.6,6.4),box(-1.4,1.4,18,52,-15,15))))); return front?g.subtract(U(cyl('z',2,yb,7.2,14,30,6),box(-13,-9,18,54,17.5,30),box(-6,-3.5,18,54,18,30))):g; };
  P('corner-front','פינה קדמית מודפסת','Front corner block',{d:[.7,0,1],k:46,basis:'photo'},[[corner(true),'pblack']],[T(260,0,zf-20)]);
  P('corner-front-l','פינה קדמית שמאלית','Front corner block, left',{d:[-.7,0,1],k:46,basis:'photo'},[[corner(true).mirror([1,0,0]),'pblack']],[T(-260,0,zf-20)]);
  P('corner-rear','פינה אחורית','Rear corner block',{d:[.7,0,-1],k:46,basis:'photo'},[[corner(false),'pblack']],[T(260,0,zr+20)]);
  P('corner-rear-l','פינה אחורית שמאלית','Rear corner block, left',{d:[-.7,0,-1],k:46,basis:'photo'},[[corner(false).mirror([1,0,0]),'pblack']],[T(-260,0,zr+20)]);
  S('corner-screw','בורג פינה','Corner block screw','M8*20',mir(s=>[[s*262,yb,zf-6],[0,0,1]]),{parent:'corner-front',basis:'photo',specBasis:'est'});
  S('corner-side-screw','בורג צד לפינה','Corner side screw','M4*16',mir(s=>[[yb+12,zf-13],[yb,zr+20]].map(([y,z])=>[[s*280,y,z],[s,0,0]])).flat(),{parent:'corner-front',basis:'est'});
  const feet=[[-255,280],[255,280],[-255,-236],[255,-236],[-255,15],[255,15]];
  P('foot','רגלית גומי','Rubber foot',{d:[0,-1,0],k:60,basis:'photo'},[[U(cone('y',0,0,13,15,0,8,28),tube('y',0,0,15,4,7.9,12,28)),'rubber']],feet.map(([x,z])=>T(x,z===280||z===-236?0:4,z)));
  S('foot-screw','בורג רגלית','Foot screw','M4*16',feet.map(([x,z])=>[[x,(z===280||z===-236?0:4)+4,z],[0,-1,0]]),{parent:'foot',basis:'est'});
  // uprights
  ctx({asm:'frame',step:2,src:['base']});
  const up=[[260,zu],[-260,zu],[260,zru],[-260,zru]];
  P('upright','עמוד','Upright extrusion',{d:[0,1,0],k:44,note:'שני עמודים אחוריים ושני עמודים שנושאים את ציר Z'},[[beamY(by1+6,dy0-6,0,0),'black']],up.map(([x,z])=>T(x,0,z)));
  P('upright-plate','לוחית קצה של עמוד','Extrusion end plate',{d:[0,1,0],k:43,parent:'upright',basis:'photo'},[[rbox(-19,19,0,5.9,-19,19,2,.6).subtract(cyl('y',0,0,4.05,-1,9,16)),'black']],up.flatMap(([x,z])=>[T(x,by1+.05,z),T(x,dy0-5.95,z)]));
  P('profile-insert','תותב פרופיל','Profile insert',{d:[0,1,0],k:39,note:'שני תותבים בכל חיבור: למטה בבסיס ולמעלה ב-CoreXY'},[[rbox(-6.6,6.6,0,4.4,-24,24,1.5,.4).subtract(cyl('y',0,0,4.05,-1,9,16)),'zinc']],up.flatMap(([x,z])=>[T(x,by1-8,z),T(x,dy0+3.6,z)]));
  P('align-pin','פין מיישר','Alignment pin',{d:[0,1,0],k:41,basis:'photo'},[[cyl('y',0,0,4,-10,24,16,.6),'steel']],up.flatMap(([x,z])=>[T(x,by1,z),mat(T(x,dy0,z),RX(PI))]));
  S('upright-screw','בורג עמוד','Upright screw','M4*12',up.flatMap(([x,z])=>[-15.8,15.8].flatMap(q=>[[[x,by1+6,z+q],[0,1,0]],[[x,dy0-6,z+q],[0,-1,0]]])),{parent:'upright-plate',basis:'doc',specBasis:'doc'});
  // slot covers: lengths from the manual's cover list
  ctx({asm:'frame',step:16,src:['base','core']});
  const cov=(L)=>[ext('z',CrossSection.union([rect(-6.4,6.4,.02,1.5),rect(-3.9,3.9,-4,.03),rect(-5.4,5.4,-5.4,-3.9)]),-L/2,L/2)];
  const C=(id,he,L,d,at,m='black',step=16,k=70)=>P(id,he,'Extrusion cover '+L+' mm',{d,k,step,geo:'doc',basis:'doc',local:true},[[cov(L)[0],m]],at);
  const oy=(x,y,z,a)=>mat(T(x,y,z),RY(a),RX(PI/2),RZ(0)); // long axis vertical, face to +Z rotated by a
  const out=[0,1,0];
  C('cover-390','כיסוי חריץ כתום 390',390,out,mir(s=>oy(s*260,268,zu+20,0)),'porange');
  C('cover-354','כיסוי חריץ 354',354,out,mir(s=>oy(s*260,270,zru-20,PI)));
  C('cover-243','כיסוי חריץ 243',243,out,mir(s=>[T(s*260,by1,157),mat(T(s*280,yb,130),RZ(-s*PI/2))]).flat());
  C('cover-95','כיסוי חריץ 95',95,out,mir(s=>[T(s*260,by1,-60),T(s*260,by1,-165)]).flat());
  C('cover-430','כיסוי חריץ 430',430,out,[mat(T(0,by1,zf-12),RY(PI/2))].map(m=>mat(T(0,0,-8),m)));
  C('cover-405','כיסוי חריץ 405',405,out,[mat(T(0,by1,zr+20),RY(PI/2))]);
  C('cover-172','כיסוי חריץ 172',172,out,[mat(T(-154,yb,zf),RY(PI/2),RZ(0),RX(0),RZ(PI/2)).multiply(RZ(PI))].map(()=>mat(T(-152,yb,zf),RX(PI/2),RY(0),RY(PI/2))),'black',5);
  C('cover-182','כיסוי חריץ 182',182,out,[mat(T(147,yb,zf),RX(PI/2),RY(PI/2))],'black',5);
  // cable covers of the base
  ctx({asm:'frame',step:5,src:['base']});
  P('frame-rear-cover','כיסוי כבלים אחורי','Frame rear cover',{d:[0,-1,0],k:55},[[rbox(-24,24,0,15,-26,26,3,1).subtract(box(-21,21,3,20,-23,30)),'pblack']],mir(s=>T(s*205,18,-195)));
  S('frame-rear-cover-screw','בורג כיסוי אחורי','Frame rear cover screw','M3*10',mir(s=>[[s*205,18,-213],[0,-1,0]]),{parent:'frame-rear-cover',basis:'doc',specBasis:'doc'});
  P('frame-corner-cover','כיסוי כבלים פינתי','Frame corner cable cover',{d:[0,-1,0],k:55},[[H(box(-20,20,0,13,-14,14),box(12,50,0,13,14,50)).subtract(H(box(-17,17,3,20,-17,11),box(15,47,3,20,14,47))),'pblack']],[T(-214,20,-120)]);
  P('zmotor-bottom-cover','כיסוי תחתון לכבל מנוע Z','Z motor cable bottom cover',{d:[0,-1,0],k:55},[[U(rbox(-28,28,0,3,-27,27,5,.6),tube('y',0,0,16,13.5,2.9,9,28)),'pblack']],mir(s=>T(s*208,12,zu)));
  P('xlcd-bottom-holder','תופסן כבל המסך','xLCD cable bottom holder',{d:[0,-1,0],k:55},[[rbox(-16,16,0,8,-13,13,2,.6).subtract(box(-8,8,3,10,-20,20)),'pblack']],[T(0,42,230)]);
  P('safety-sticker','מדבקת אזהרה','Safety sticker',{d:[0,1,0],k:80,step:1,basis:'photo'},[[box(-19,19,0,.35,-13,13),'yellow'],[U(cyl('y',-9,0,7,.36,.6,3),box(2,16,.36,.6,-8,-6),box(2,16,.36,.6,-3,-1),box(2,13,.36,.6,2,4)),'black']],[T(-205,by1+1.62,245)]);
};
// orange torque details are not part of the machine, left out
