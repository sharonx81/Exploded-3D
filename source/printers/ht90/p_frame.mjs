import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,cone,tube,U,H,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { inst,mir,bx } from '../../shared/xl/util.mjs';
import { PI,TW,OUT,inn,towerBox,band,H0,FLOOR,CEIL,arcZ,RT,A } from './g.mjs';
asm('frame','שלד ושלושה מגדלים');
ctx({asm:'frame',step:1,src:['shop','belts']});
// black extrusion 80 x 40 with the rail rib in the middle and a belt groove on each side
const prof=(()=>{ const L=[rect(-14,-6.5,-13,9),rect(6.5,14,-13,9),rect(-7,7,0,9)]; const slot=(x,z,rot)=>CrossSection.union([rect(-3,3,-2.6,1),rect(-6,6,-7,-2.5)]).rotate(rot).translate([x,z]);
  for(const s of [-1,1]) L.push(slot(s*27,8,0),slot(s*40,-18,-90*s),slot(s*20,-40,180),rect(s*27-7,s*27+7,-33,-14,1.5),rect(s*9-7.5,s*9+7.5,-33,-17,1.5)); return rect(-40,40,-40,8,1.5).subtract(CrossSection.union(L)); })();
const top=956, tower=ext('y',prof,16,top).subtract(U(box(-14.5,14.5,74,118,-13.5,9),box(-14.5,14.5,CEIL+4,top+1,-13.5,9),box(-9.3,9.3,117,127,-2,5.2),box(-5.3,5.3,117,127,-12.3,5.2)));
P('tower','פרופיל מגדל','Tower extrusion',{d:[0,0,0],k:0,basis:'photo'},[[tower,'smokeblack']],TW);
P('base-plate','לוח בסיס','Base plate',{d:[0,-1,0],k:20,basis:'est'},[[ext('y',inn(4).subtract(CrossSection.union([0,1,2,3,4,5,6].flatMap(i=>[-1,1].map(s=>stad([s*60-14,-60+i*16],[s*60+14,-60+i*16],2.4,10))))),H0,H0+2.5).subtract(U(...TW.map(M=>U(...[-1,1].map(s=>cyl('y',s*20,-20,2.8,0,30,10))).transform([...M.elements])))),'powder']]);
inst(TW,()=>S('tower-foot-screw','בורג תחתית מגדל','Tower bottom screw','M5*16',mir(s=>[[s*20,H0,-20],[0,-1,0]]),{parent:'base-plate',basis:'est',specBasis:'est',head:'pan'}));
const F=[[150,-150],[-150,-150],[165,150],[-165,150]];
P('foot','רגלית גומי','Rubber foot',{d:[0,-1,0],k:30,parent:'base-plate',basis:'photo'},[[cham('y',circ(0,0,14,24),0,12,2,0).subtract(U(cyl('y',0,0,6,-1,5,16),cyl('y',0,0,2.4,0,13,10))),'rubber']],F.map(([x,z])=>T(x,0,z)));
S('foot-screw','בורג רגלית','Foot screw','M4*12',F.map(([x,z])=>[[x,5,z],[0,-1,0]]),{parent:'foot',basis:'est',specBasis:'est',head:'pan'});
P('rear-spine','כיסוי שדרה אחורי','Rear spine cover',{d:[0,0,-1],k:36,basis:'est'},[[box(-43.8,43.8,H0+.2,1037,-264.6,-262.8),'powder']]);
S('rear-spine-screw','בורג כיסוי אחורי','Rear spine screw','M4*8',[60,300,540,780,1010].map(y=>[[0,y,-264.6],[0,0,-1]]),{parent:'rear-spine',head:'pan',basis:'est',specBasis:'est'});
// chamber floor and ceiling
ctx({asm:'frame',step:2,src:['shop','belts','rails']});
const inner=inn(22).subtract(towerBox(1)), hole=(M,L)=>U(...L.map(([x,z,r])=>cyl('y',x,z,r,-2000,2000,14))).transform([...M.elements]);
const deckH=[[-34,20],[34,20]];
P('floor','רצפת התא','Chamber floor',{d:[0,-1,.0],k:10,basis:'photo'},[[U(ext('y',inner.subtract(circ(0,0,150,64)),FLOOR,FLOOR+2.5),ext('y',circ(0,8,196,72).subtract(circ(0,8,193,72)).subtract(towerBox(1)).intersect(inner),FLOOR+2.4,FLOOR+9)),'powder']]);
P('ceiling','תקרת התא','Chamber ceiling',{d:[0,1,0],k:10,basis:'photo'},[[ext('y',inner.subtract(CrossSection.union([rect(-52,52,-46,58,3),circ(-11,-138,12,24),circ(23,-142,9,24),circ(90,-96,20,28),circ(-90,-96,20,28)])),CEIL,CEIL+2.5),'powder']]);
P('ceiling-insulation','בידוד מעל התקרה','Ceiling insulation',{d:[0,1,0],k:12,parent:'ceiling',basis:'est'},[[ext('y',inner.offset(-10,'Miter',4).subtract(CrossSection.union([rect(-62,62,-56,68,3),rect(-50,50,-146,-60),circ(90,-96,30,28),circ(-90,-96,30,28),circ(-122,71,40,24),circ(122,71,40,24),circ(0,-141,60,24),...A.map(a=>rect(-39,39,-RT+7,-RT+39).rotate(-a*180/PI))])),CEIL+2.6,CEIL+10),'foam']]);
inst(TW,()=>{
  P('deck-bracket','זווית חיבור למגדל','Tower corner bracket',{d:[0,0,1],k:18,parent:'tower',local:true,basis:'photo'},[[U(...mir(s=>U(bx(s*21,s*38,FLOOR-22,FLOOR,8,11),bx(s*21,s*38,FLOOR-3,FLOOR,8,30)))).subtract(U(...mir(s=>U(cyl('z',s*27,FLOOR-13,2.2,0,40,10),cyl('y',s*29.5,21,1.8,0,300,10))))),'zinc'],[U(...mir(s=>U(bx(s*21,s*38,CEIL+2.5,CEIL+16,8,11),bx(s*21,s*38,CEIL+2.5,CEIL+5.5,8,26)))).subtract(U(...mir(s=>U(cyl('z',s*27,CEIL+10.5,2.2,0,40,10),cyl('y',s*29.5,19,1.8,900,1000,10))))),'zinc']]);
  S('deck-bracket-screw','בורג זווית','Bracket screw','M4*8',mir(s=>[[[s*27,FLOOR-13,11],[0,0,1]],[[s*27,CEIL+10.5,11],[0,0,1]]]).flat(),{parent:'deck-bracket',head:'pan',basis:'est',specBasis:'est'});
  S('floor-screw','בורג רצפת התא','Floor screw','M3*8',mir(s=>[[s*29.5,FLOOR+2.5,21],[0,1,0]]),{parent:'floor',head:'pan',basis:'photo',specBasis:'est'});
  S('ceiling-screw','בורג תקרת התא','Ceiling screw','M3*8',mir(s=>[[s*29.5,CEIL,19],[0,-1,0]]),{parent:'ceiling',head:'flat',basis:'photo',specBasis:'est'});
});
// more screws seen round the floor and ceiling
const ring=(r,L)=>L.map(a=>[r*Math.sin(a*PI/180),r*Math.cos(a*PI/180)]);
S('floor-rim-screw','בורג היקף הרצפה','Floor rim screw','M3*8',ring(176,[-105,-140,-160,160,140,105,-20,20,0]).map(([x,z])=>[[x,FLOOR+2.5,z],[0,1,0]]),{parent:'floor',head:'pan',basis:'photo',specBasis:'est',qtyBasis:'est'});
S('ceiling-rim-screw','בורג היקף התקרה','Ceiling rim screw','M3*8',ring(178,[-100,-140,140,100,-22,22]).map(([x,z])=>[[x,CEIL,z],[0,-1,0]]),{parent:'ceiling',head:'flat',basis:'photo',specBasis:'est',qtyBasis:'est'});
// door guides, light strips, lower skirt, upper front
ctx({asm:'frame',step:3,src:['door','rails','shop']});
const guide=(s)=>{ const x0=191,x1=212; let c=rect(x0,x1,175.5,200,1.5).subtract(band(295,301.6,203.5)); if(s<0) c=c.mirror([1,0]); const sl=U(...[...Array(17)].map((_,i)=>box(x0-3,x0+3.5,150+i*46,184+i*46,178,181.5).transform(s<0?[-1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]:[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]))); return ext('y',c,H0+2.5,1036).subtract(sl); };
P('door-guide-r','מסילת הדלת, ימין','Door guide, right',{d:[1,0,.6],k:40,basis:'photo'},[[guide(1),'black']]);
P('door-guide-l','מסילת הדלת, שמאל','Door guide, left',{d:[-1,0,.6],k:40,basis:'photo'},[[guide(-1),'black']]);
for(const s of [1,-1]) S('door-guide-screw-'+(s>0?'r':'l'),'בורג מסילת הדלת','Door guide screw','M3*10',[60,250,440,630,820,1000].map(y=>[[s*207.6,y,200],[0,0,1]]),{parent:'door-guide-'+(s>0?'r':'l'),head:'flat',basis:'est',specBasis:'est'});
P('light-strip','פס תאורה','Light strip',{d:[0,0,1],k:44,basis:'photo'},[[box(-3.5,3.5,160,925,0,1.2),'cream'],[U(...[...Array(32)].map((_,i)=>box(-1.8,1.8,170+i*24,174+i*24,1.2,2.2))),'label']],[mat(T(166.5,0,150),RY(-PI/3)),mat(T(-166.5,0,150),RY(PI/3))]);
P('skirt','חזית תחתונה','Lower front skirt',{d:[0,0,1],k:45,basis:'photo'},[[ext('y',band(297,300,189.5),H0+2.5,FLOOR+2).add(ext('y',band(280,299,189.5),FLOOR-.6,FLOOR+2)).add(ext('y',band(284,299,189.5),H0+2.5,H0+4.5)),'powder']]);
S('skirt-screw','בורג חזית תחתונה','Skirt screw','M3*8',[-150,-60,60,150].map(x=>[[x,H0+4.5,arcZ(x,290)],[0,1,0]]),{parent:'skirt',head:'pan',basis:'est',specBasis:'est'});
P('warning-label','מדבקת אזהרות','Warning label',{d:[0,0,1],k:50,parent:'skirt',basis:'photo'},[[box(-9,9,0,40,0,.4),'label'],[box(-9,9,32,40,.4,.7),'yellow'],[U(...[0,1,2].map(i=>box(1,7,4+i*9,10+i*9,.4,.6))),'orange']],[mat(T(166,42,arcZ(166,300)),RY(Math.asin(166/300)))]);
P('front-top','חזית עליונה קבועה','Upper front fascia',{d:[0,0,1],k:46,basis:'photo'},[[ext('y',band(290,292.5,189),CEIL+3,1036).add(ext('y',band(276,291,189),CEIL+3,CEIL+5)),'powder']]);
S('front-top-screw','בורג חזית עליונה','Fascia screw','M3*8',[-150,-60,60,150].map(x=>[[x,CEIL+5,arcZ(x,283)],[0,1,0]]),{parent:'front-top',head:'pan',basis:'est',specBasis:'est'});
// door open/closed sensor on the lower front
P('door-sensor','חיישן סגירת הדלת','Door sensor',{d:[0,1,1],k:52,parent:'skirt',src:['book'],basis:'doc'},[[rbox(-10,10,0,12,0,9,1.4,.4),'black'],[rbox(-3,3,12,14,2,7,1,.3),'zinc']],[T(-120,FLOOR+2,arcZ(120,286))]);
