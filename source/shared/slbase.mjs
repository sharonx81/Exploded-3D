// Original Prusa SL1 / SL1S Speed / Medical One. One machine body, options pick the generation.
import { P,S,asm,ctx,sources } from '../engine/reg.mjs';
import { cs,rect,circ,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,sph,T,RX,RY,RZ,mat,CrossSection } from '../engine/lib.mjs';
import { motor,bearing,rail,carriage,leadScrew,fan,blower,pcb,pcbScrews,psu,slots,cable,loc } from '../engine/std.mjs';
import { word } from './letters.mjs';

const X=112.5, ZF=118.5, ZB=-118.5, CH=28, ZC=15, DECK=157;   // outer size 225 x 237, chamfered front corners, centre of the print display
const oct=(x,z0,z1,c)=>cs([[-x,z0],[x,z0],[x,z1-c],[x-c,z1],[-x+c,z1],[-x,z1-c]]);
const allC=(x,z0,z1,c)=>cs([[-x+c,z0],[x-c,z0],[x,z0+c],[x,z1-c],[x-c,z1],[-x+c,z1],[-x,z1-c],[-x,z0+c]]);
const zip=(pts)=>path(pts,.9,{n:5,curve:false});
// where the slanted front of the tower box stands at height y
const zs=(y)=>-70-20*(y-161)/235;

export default function sl(o){
  const S1=o.gen===1, SP=!S1, MED=!!o.med;      // first generation, or the fast one with the monochrome display
  const body=MED?'white':'powder', lidM=MED?'medgreen':'amber';
  sources({
    base:['https://help.prusa3d.com/guide/2-base-tower_11816','מדריך הרכבה SL1: בסיס ומגדל'],
    cov:['https://help.prusa3d.com/guide/3-covers-platform_11823','מדריך הרכבה SL1: כיסויים ומשטח'],
    ele:['https://help.prusa3d.com/guide/4-electronics-lid_11824','מדריך הרכבה SL1: אלקטרוניקה ומכסה'],
    ...(SP?{ up:['https://help.prusa3d.com/guide/3-upgrading-to-sl1s-speed_236130','מדריך שדרוג SL1 ל-SL1S'], dif:['https://help.prusa3d.com/article/sl1-vs-sl1s-speed_233097','הבדלים בין SL1 ל-SL1S'] }:{}),
    ...(MED?{ med:['https://medical.prusa3d.com/','Medical One, האתר הרשמי'] }:{}),
  });
  if(o.urls) sources(o.urls);
  asm('frame','שלדה'); asm('tilt','מנגנון הטיה'); asm('uv',S1?'אור UV ומחזיר אור':'אור UV ועדשות'); asm('tower','מגדל Z'); asm('plat','משטח הדפסה'); asm('back','ארון המגדל וסינון'); asm('elec','אלקטרוניקה'); asm('touch','מסך מגע'); asm('lcd','צג ההדפסה'); asm('tank','אמבט שרף'); asm('cover','מעטפת תחתונה'); asm('lid','מכסה שקוף');

  // ------------------------------------------------ 1 frame
  ctx({asm:'frame',step:1,src:['base']});
  const zHole=ZC;
  P('bottom-plate','לוח תחתון','Bottom plate',{d:[0,0,0],k:1,basis:'doc'},[[ext('y',oct(109,-115,114,27),9,10.5).subtract(U(cyl('y',0,zHole,63,0,20,64),slots('y',-70,-70,5,34,3,7,0,20),slots('y',70,-70,5,34,3,7,0,20))),'powder']]);
  P('back-plate','לוח אחורי','Back plate',{d:[0,0,-1],k:20,basis:'doc'},[[U(box(-109,109,10.6,156,-117,-115.4),box(-109,-28,10.6,12.1,-115.5,-103),box(28,109,10.6,12.1,-115.5,-103),box(-109,-107.5,10.6,156,-115.5,-104),box(107.5,109,10.6,156,-115.5,-104))
    .subtract(U(box(-99,-80,104,121,-130,-110),box(-76,-62,106,113,-130,-110),grid('z',-74,-40,9,34,84,13,1.9,-120,-110), SP?rbox(44,84,24,48,-130,-110,3,0,'z'):rbox(52,98,26,56,-130,-110,3,0,'z'))),'powder']]);
  const sup=U(box(105.5,107,10.6,156,76,96),box(94,106,10.6,156,94.5,96),box(94,106,10.6,12.1,76,95),box(94,106,154.5,156,76,95)).subtract(U([30,52,74,96,118,140].map(y=>cyl('x',y,84,2,90,120,10))));
  P('support-r','תמיכה ימנית','Right support',{d:[1,0,0],k:22,basis:'doc'},[[sup,'powder']]);
  P('support-l','תמיכה שמאלית','Left support',{d:[-1,0,0],k:22,basis:'doc'},[[sup.mirror([1,0,0]),'powder']]);
  S('frame-screw','בורג שלדה','Frame screw','M3*8',[...[[-70,-110],[70,-110],[-100,-110],[100,-110]].map(([x,z])=>[[x,9,z],[0,-1,0]]),...[[100,82],[-100,82],[100,90],[-100,90]].map(([x,z])=>[[x,9,z],[0,-1,0]])],{specBasis:'doc',qtyBasis:'doc',m:'zinc',parent:'bottom-plate'});
  S('back-screw','בורג לוח אחורי','Back plate screw','M3*5',[[[-90,12.1,-109],[0,1,0]],[[90,12.1,-109],[0,1,0]]],{specBasis:'doc',m:'zinc',parent:'back-plate'});
  P('foot','רגל מתכווננת','Adjustable foot',{d:[0,-1,0],k:30,basis:'doc'},[[cham('y',circ(0,0,13,28),2.2,8.8,.6),'black'],[U(cyl('y',0,0,3,8.7,15,14)),'steel']],[[92,-98],[-92,-98],[76,86],[-76,86]].map(([x,z])=>T(x,0,z)));
  P('foot-pad','רפידת גומי','Rubber pad',{d:[0,-1,0],k:31,basis:'photo'},[[cham('y',circ(0,0,12,28),0,2.18,.4,0),'rubber']],[[92,-98],[-92,-98],[76,86],[-76,86]].map(([x,z])=>T(x,0,z)));
  P('foot-nut','אום נעילה לרגל','Foot lock nut',{d:[0,1,0],k:29,basis:'est'},[[ext('y',CrossSection.circle(5.6,6).subtract(circ(0,0,3.02,14)),10.6,14.4),'zinc']],[[92,-98],[-92,-98],[76,86],[-76,86]].map(([x,z])=>T(x,0,z)));

  // ------------------------------------------------ 2 tower
  ctx({asm:'tower',step:2,src:['base']});
  const c0=12,c1=392;
  P('tower-profile','פרופיל אלומיניום','Tower profile',{d:[0,0,0],k:1,basis:'doc'},[[ext('y',cs([[-30,-114],[30,-114],[30,-62],[26.5,-62],[26.5,-110.5],[-26.5,-110.5],[-26.5,-62],[-30,-62]]),c0,c1).subtract(U([[-15,30],[15,30],[-15,140],[15,140]].map(([x,y])=>cyl('z',x,y,2.2,-120,-108,12)))),'white']]);
  S('tower-screw','בורג המגדל','Tower screw','M4*8',[[-15,30],[15,30],[-15,140],[15,140]].map(([x,y])=>[[x,y,-117],[0,0,-1]]),{specBasis:'doc',qtyBasis:'doc',m:'zinc',parent:'tower-profile'});
  P('tower-washer','דסקית M4','M4 washer',{d:[0,0,-1],k:44,basis:'doc'},[[tube('z',0,0,4.6,2.1,-118.1,-117.05,18),'zinc']],[T(-45,60,0)]);
  for(const [s,he] of [[-1,'שמאלית'],[1,'ימנית']]){
    rail('z-rail-'+(s<0?'l':'r'),'מסילה '+he,(s<0?'Left':'Right')+' Z rail',{d:[0,0,1],k:12,basis:'doc'},mat(T(s*18,0,-110.4),RX(Math.PI/2)),{a0:-385,a1:-78,w:9,h:6.5,pitch:25,spec:'M3*6'});
    carriage('z-car-'+(s<0?'l':'r'),'עגלה '+he,(s<0?'Left':'Right')+' carriage',{d:[0,0,1],k:16,basis:'photo'},mat(T(s*18,0,-110.4),RX(Math.PI/2)),{z:-298,w:15.6,l:42,h0:2.2,h1:10,rw:9,hx:5,hz:9});
  }
  motor('z-motor','מנוע Z','Z motor',{d:[0,-1,0],k:20,basis:'photo'},T(0,58,-85.5),{len:40,shaft:14,basisMain:'photo'});
  S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*10',[[-15.5,-101],[15.5,-101],[-15.5,-70],[15.5,-70]].map(([x,z])=>[[x,61,z],[0,1,0]]),{specBasis:'est',parent:'z-motor-plate',m:'zinc'});
  P('z-motor-plate','מחזיק מנוע Z','Z motor mount',{d:[0,1,0],k:19,basis:'est'},[[ext('y',rect(-26.3,26.3,-110.3,-63,1.5).subtract(circ(0,-85.5,11.4,28)),58.1,61),'alu']]);
  P('coupler','מצמד גמיש','Shaft coupler',{d:[0,0,1],k:18,basis:'photo'},[[cham('y',circ(0,0,9,28),64,88,.6).subtract(U(cyl('y',0,0,2.55,60,75,16),cyl('y',0,0,4.05,75,90,18),...[70,73,76,79,82].map((y,i)=>box(-10,10,y,y+.8,-7+(i%2)*3,12).rotate([0,i*90,0])))),'alu']],[T(0,0,-85.5)]);
  S('coupler-screw','בורג נעילת מצמד','Coupler grub screw','M3*5',loc(T(0,0,-85.5),[[[9,67,0],[1,0,0]],[[9,85,0],[1,0,0]]]),{head:'grub',basis:'est',parent:'coupler'});
  P('z-screw','בורג הנעה','Lead screw',{d:[0,0,1],k:17,basis:'doc'},[[leadScrew(4,76,384,{p:4,e0:14,e1:14}),'steel']],[T(0,0,-85.5)]);
  P('z-top','מחזיק עליון','Top holder',{d:[0,1,0],k:24,basis:'photo'},[[ext('y',rect(-26.3,26.3,-110.3,-66,1.5).subtract(circ(0,-85.5,8.1,28)),374,382),'alu']]);
  P('z-top-bearing','מסב עליון','Top bearing',{d:[0,1,0],k:25,basis:'est'},bearing(8,4.02,5),[T(0,375,-85.5)]);
  S('z-top-screw','בורג מחזיק עליון','Top holder screw','M3*8',[[-24,-100],[24,-100],[-24,-72],[24,-72]].map(([x,z],i)=>[[Math.sign(x)*30,378,z],[Math.sign(x),0,0]]),{basis:'est',parent:'z-top',m:'zinc'});
  // cantilever
  P('cantilever','זרוע נושאת','Cantilever',{d:[0,.35,1],k:26,basis:'doc'},[[U(rbox(-26,26,280,318,-100.2,-93,1.5,.4,'z').subtract(cyl('y',0,-85.5,9.3,270,330,24)),rbox(-22,22,284,312,-93.1,-58,2,.4).subtract(cyl('y',0,-85.5,9.3,270,330,28)),
      H(rbox(-20,20,286,310,-60,-56,2,.3),rbox(-15,15,294,310,-20,-16,2,.3)), H(rbox(-15,15,294,310,-20,-15,2,.3),cyl('y',0,ZC,19,294,310,40,.6))).subtract(U(cyl('y',0,ZC,8.2,280,330,28),H(cyl('y',0,-30,7,280,330,24),cyl('y',0,-46,9,280,330,24)))),'alu']]);
  P('z-nut','אום הנעה','Lead screw nut',{d:[.4,-1,.4],k:27,basis:'est'},[[U(tube('y',0,0,9,4.1,284,306,24),tube('y',0,0,11,4.1,280.2,283.9,28)),'copper']],[T(0,0,-85.5)]);
  S('car-screw','בורג עגלה','Carriage screw','M3*6',[-1,1].flatMap(s=>[-1,1].flatMap(a=>[-1,1].map(b=>[[s*18+a*5,298+b*9,-93],[0,0,1]]))),{basis:'est',parent:'cantilever',m:'zinc'});
  P('knob-body','גוף ידית','Knob body',{d:[0,1,0],k:33,basis:'doc',src:['cov']},[[U(cyl('y',0,ZC,15,311,318,32,.4),cham('y',CrossSection.circle(23,6).offset(3,'Round',2,16).translate([0,ZC]),318,333,1.4)).subtract(U(cyl('y',0,ZC,4.05,300,340,18),ext('y',CrossSection.circle(7.6,6).translate([0,ZC]),326,340))),MED?'dark':'pblack']]);
  P('knob-cover','מכסה ידית','Knob cover',{d:[0,1,0],k:35,basis:'doc',src:['cov']},[[cham('y',CrossSection.circle(23,6).offset(2.2,'Round',2,16).translate([0,ZC]),333.1,336.4,0,1.2),MED?'dark':'pblack']]);
  S('knob-screw','בורג הידית','Knob screw','M8*45',[[[0,326,ZC],[0,1,0]]],{specBasis:'doc',src:['cov'],parent:'knob-body',m:'zinc'});
  P('eccentric','אקסצנטר','Eccentric',{d:[0,-1,0],k:32,basis:'doc',src:['cov']},[[tube('y',0,ZC,8,4.1,286,309.5,28),'steel']]);

  // ------------------------------------------------ platform
  ctx({asm:'plat',step:14,src:['cov']});
  const px=SP?63.5:60, pz=SP?40:34, bl=SP?26:20;
  P('platform','משטח הדפסה','Print platform',{d:[0,-1,0],k:20,basis:'doc',geo:'doc',src:SP?(MED?['med']:['up','dif']):['cov'],note:'שטח ההדפסה לפי המפרט, צורת הגב לפי תמונות'},[[U(SP?H(ext('y',rect(-px,px,ZC-pz,ZC+pz,4),246,250),ext('y',rect(-px+bl,px-bl,ZC-pz+14,ZC+pz-14,3),262,263)):cham('y',rect(-px,px,ZC-pz,ZC+pz,9),246,254,.6), rbox(-30,30,250,268,ZC-21,ZC+21,2.5,.4)),SP?'silver':'white']]);
  P('platform-holder','מחזיק המשטח','Platform holder',{d:[0,1,0],k:21,basis:'doc'},[[U(rbox(-30,30,268.1,280,ZC-21,ZC+21,2.5,.5),rbox(-12,12,279.5,293.8,ZC-13,ZC+13,3,.5)).subtract(U(cyl('y',0,ZC,8.15,284,300,28),cyl('y',0,ZC,3.4,270,300,16),...[[-23,-14],[23,-14],[-23,14],[23,14]].map(([x,z])=>cyl('y',x,ZC+z,4.2,274,290,16)))),'white']]);
  S('platform-screw','בורג מחזיק המשטח','Platform holder screw','M4*10',[[-23,-14],[23,-14],[-23,14],[23,14]].map(([x,z])=>[[x,274,ZC+z],[0,1,0]]),{specBasis:'doc',qtyBasis:'doc',src:['cov'],parent:'platform-holder',m:'blackox'});
  S('platform-side','בורג כוונון','Adjusting screw','M4*25',[[[-30,274,ZC],[-1,0,0]],[[30,274,ZC],[1,0,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'platform-holder',m:'blackox'});
  S('platform-lock','בורג נעילה','Locking screw','M4*8',[[[0,274,ZC+21],[0,0,1]],[[0,274,ZC-21],[0,0,-1]]],{specBasis:'doc',qtyBasis:'doc',parent:'platform-holder',m:'blackox'});

  // ------------------------------------------------ 3 power
  ctx({asm:'elec',step:3,src:['base']});
  if(S1){
    psu('psu','ספק כוח','Power supply',{d:[0,0,1],k:20,basis:'doc'},mat(T(69,88,-114.8),RX(Math.PI/2)),{w:72,d:132,h:32});
    S('psu-screw','בורג ספק כוח','Power supply screw','M3*18',[[45,140],[93,140],[69,18]].map(([x,y])=>[[x,y,-117],[0,0,-1]]),{specBasis:'doc',qtyBasis:'doc',parent:'back-plate',asm:'elec',m:'zinc'});
    P('inlet','שקע חשמל ומתג','Power inlet and switch',{d:[0,0,-1],k:22,basis:'photo'},[[rbox(52.4,97.6,26.4,55.6,-118.4,-115.3,3,.4,'z').subtract(U(rbox(56,78,31,51,-119,-116.6,3,0,'z'),box(82,94,32,50,-119,-116.6))),'black'],[U(box(62,64,37,45,-117.4,-116.4),box(70,72,37,45,-117.4,-116.4),box(66,68,33,40,-117.4,-116.4)),'zinc'],[box(82.6,93.4,32.6,49.4,-118.2,-116.7),'red']]);
  } else {
    P('input-cover','כיסוי כניסת חשמל','Input cover',{d:[0,0,1],k:20,basis:'doc',src:['up']},[[U(rbox(44.3,83.7,24.3,47.7,-117,-113,3,.3,'z'),rbox(38,90,19,53,-115.3,-112.4,3,.3,'z')).subtract(U(cyl('z',56,36,6.1,-130,-100,24),box(68,80,29.5,42.5,-130,-100))),'pblack']]);
    S('input-cover-screw','בורג כיסוי כניסה','Input cover screw','M3*5',[[[41,46,-112.4],[0,0,1]],[[87,26,-112.4],[0,0,1]]],{specBasis:'doc',qtyBasis:'doc',src:['up'],parent:'input-cover',m:'zinc'});
    P('dc-jack','שקע חשמל','Power socket',{d:[0,0,-1],k:21,basis:'doc',src:['up']},[[tube('z',56,36,6,3.4,-118.2,-96,24),'black'],[cyl('z',56,36,1.1,-117,-98,10),'gold'],[tube('z',56,36,9,6.05,-112.3,-109.5,24),'zinc']]);
    P('power-switch','מתג הפעלה','Power switch',{d:[0,0,-1],k:22,basis:'doc',src:['up']},[[box(68.2,79.8,29.7,42.3,-117.6,-98),'black'],[H(box(69.6,78.4,31,36,-118.4,-117.6),box(69.6,78.4,36,41,-119.4,-117.6)),'dark'],[U(box(71,77,31.5,33,-97.9,-90),box(71,77,35.5,37,-97.9,-90),box(71,77,39.5,41,-97.9,-90)),'gold']]);
    // boost board on its holder, on the back wall
    P('boost-holder','מחזיק לוח ההגברה','Boost board holder',{d:[0,0,1],k:23,basis:'doc',src:['up']},[[U(rbox(36,104,64,152,-115.2,-112.8,2,.3,'z'),box(36,38,64,152,-113,-98),box(102,104,64,152,-113,-98),...[[42,70],[98,70],[42,146],[98,146]].map(([x,y])=>cyl('z',x,y,4,-113,-107,16))).subtract(grid('z',50,90,5,84,132,6,4,-120,-100)),'pblack']]);
    const BM=mat(T(70,108,-106.9),RX(Math.PI/2));
    P('boost-pad','רפידה תרמית','Thermal pad',{d:[0,0,1],k:24,basis:'doc',src:['up']},[[box(-20,20,-4.8,-.05,-26,26),'blue']],[BM]);
    P('boost-board','לוח הגברה LED','LED boost board',{d:[0,0,1],k:26,basis:'doc',src:['up']},pcb(62,84,{chips:[[-18,-14,8,8],[16,20,7,7],[-20,14,6,9]],blacks:[[-26,-30,6,14,7],[-26,6,6,18,7]],caps:[[-6,34,4,9],[4,34,4,9]],holes:[[-28,38],[28,38],[-28,-38],[28,-38]],fill:26,m:'pcb'}),[BM]);
    P('boost-coil','סליל','Inductor',{d:[0,0,1],k:27,basis:'photo',src:['up']},[[U(rbox(-7,7,1.7,8,-7,7,2.4,.6)),'dark'],[tube('y',0,0,5.4,3.6,8.02,8.7,24),'silver']],[-24,-6,12].map(z=>mat(BM,T(10,0,z))));
    P('boost-term','מחבר כוח ירוק','Power terminal',{d:[0,0,1],k:28,basis:'photo',src:['up']},[[box(-8,4,1.7,13,29,39).subtract(U(box(-6.8,-2.6,6,14,31,37),box(-1.2,3,6,14,31,37))),'green']],[mat(BM,T(-14,0,-2))]);
    P('boost-fuse','נתיך','Fuse',{d:[0,0,1],k:28,basis:'photo',src:['up']},[[box(-1.6,1.6,1.7,9,-6,6),'red']],[mat(BM,T(0,0,30))]);
    pcbScrews('boost-screw','בורג לוח ההגברה','Boost board screw','M3*5',{specBasis:'doc',qtyBasis:'doc',src:['up'],parent:'boost-board',m:'zinc'},BM,[[-28,38],[28,38],[-28,-38],[28,-38]]);
  }

  // ------------------------------------------------ 4 tilt motor
  ctx({asm:'tilt',step:4,src:['base']});
  P('tilt-holder','מחזיק מנוע ההטיה','Tilt motor holder',{d:[0,-1,0],k:10,basis:'doc'},[[U(box(42,45,10.6,60,63,110),box(42,61,10.6,13.2,63,110)).subtract(U(cyl('x',37,86,11.3,30,60,28),...[[-15.5,-15.5],[15.5,-15.5],[-15.5,15.5],[15.5,15.5]].map(([a,b])=>cyl('x',37+a,86+b,1.7,30,60,12)))),'pblack']]);
  motor('tilt-motor','מנוע הטיה','Tilt motor',{d:[1,0,0],k:20,basis:'doc'},mat(T(45.1,37,86),RZ(Math.PI/2)),{len:36,shaft:14,basisMain:'doc'});
  S('tilt-motor-screw','בורג מנוע ההטיה','Tilt motor screw','M3*10',[[-15.5,-15.5],[15.5,-15.5],[-15.5,15.5],[15.5,15.5]].map(([a,b])=>[[42,37+a,86+b],[-1,0,0]]),{specBasis:'doc',qtyBasis:'doc',parent:'tilt-holder',m:'zinc'});
  S('tilt-holder-screw','בורג מחזיק המנוע','Holder screw','M4*8',[[[53,9,105],[0,-1,0]],[[53,9,67],[0,-1,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'tilt-holder',m:'zinc'});
  P('tilt-crank','ארכובה','Crank',{d:[-1,0,0],k:23,basis:'photo'},[[H(cyl('x',37,86,8,34.5,40.8,24),cyl('x',48,86,5.5,34.5,40.8,20)).subtract(U(cyl('x',37,86,2.55,30,50,16),cyl('x',48,86,1.7,30,50,12))),'alu']]);
  P('tilt-rod','מוט מקשר','Connecting rod',{d:[-1,0,0],k:25,basis:'doc'},[[U(cyl('x',48,86,6,28,34,24),box(29.5,32.5,48,140,83,89),cyl('x',140,86,6,28,34,24)).subtract(U(cyl('x',48,86,1.75,20,40,12),cyl('x',140,86,1.75,20,40,12))),'pblack']]);
  S('rod-grub','בורג נעילת המוט','Connecting rod grub screw','M3*6',[[[37.6,45,86],[0,1,0]]],{head:'grub',specBasis:'est',parent:'tilt-crank'});
  S('rod-pin','ציר המוט','Rod pin','M3*16',[[[27.9,48,86],[-1,0,0]]],{basis:'est',parent:'tilt-rod',m:'zinc'});
  P('rod-washer','דסקית M3','M3 washer',{d:[-1,0,0],k:27,basis:'doc'},[[tube('x',0,0,3.4,1.65,26.9,27.9,16),'zinc']],[T(0,140,86)]);
  P('rod-nut','אום ננעלת M3','M3 nyloc nut',{d:[-1,0,0],k:28,basis:'doc'},[[ext('x',CrossSection.circle(3.2,6).subtract(circ(0,0,1.52,12)),22.8,26.8),'zinc']],[T(0,140,86)]);
  P('optical','חיישן אופטי','Optical IR sensor',{d:[-1,0,0],k:12,basis:'doc'},[[box(20,41.8,14,15.6,99,111),'pcb'],[U(box(22,27,15.7,24,100,110),box(33,38,15.7,24,100,110),box(22,38,15.7,18,100,110)),'black']]);
  S('optical-screw','בורג חיישן','Sensor screw','M3*5',[[[24.6,24,105],[0,1,0]],[[35.4,24,105],[0,1,0]]].map(([p,d])=>[[p[0]+(p[0]<30?15.6:-15.6)*0,p[1],p[2]],d]),{specBasis:'doc',qtyBasis:'doc',parent:'optical',m:'zinc'});
  P('optical-base','תושבת חיישן','Sensor mount',{d:[0,-1,0],k:11,basis:'est'},[[box(20,41.8,10.6,13.95,99,111),'pblack']]);

  // ------------------------------------------------ 5 reflector (first generation) and blower
  ctx({asm:'uv',step:5,src:['base']});
  if(S1){
    const fr=(ax,az,y0,y1,bx,bz)=>H(ext('y',rect(-ax,ax,ZC-az,ZC+az,1),y0,y0+.4),ext('y',rect(-bx,bx,ZC-bz,ZC+bz,1),y1-.4,y1));
    P('reflector','מחזיר אור','Reflector',{d:[0,0,0],k:5,basis:'doc'},[[fr(25,25,60,145,64,38).subtract(fr(23.6,23.6,59.9,145.1,62.6,36.6)),'mirror'],[U(box(-74,-64.05,143.5,145,ZC-14,ZC+14),box(64.05,74,143.5,145,ZC-14,ZC+14)),'silver']]);
    S('reflector-screw','בורג מחזיר האור','Reflector screw','M4*5',[[[-69,143.5,ZC],[0,-1,0]],[[69,143.5,ZC],[0,-1,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'reflector',m:'zinc'});
  }
  P('fan-holder','מחזיק מפוח','Fan holder',{d:[1,0,0],k:20,basis:'doc'},[[U(box(99.5,102,14,114,-58,20),box(82,102,10.6,13.9,-50,12)).subtract(U(cyl('x',74,-20,25,90,110,40),box(90,110,20,28,-46,8))),'pblack']]);
  blower('blower','מפוח ימני','Right blower fan',{d:[-1,0,0],k:22,basis:'doc'},mat(T(99.3,74,-20),RZ(Math.PI/2),RY(Math.PI/2)),{R:30,th:20,w:26,out:9});
  P('blower-gasket','אטם מפוח','Blower gasket',{d:[-1,0,0],k:24,basis:'doc'},[[ext('x',rect(-8,20,115,117.9,1),80,98).subtract(ext('x',rect(-5,17,110,120,1),83,95)),'foam']],[T(0,-1.6,-12)]);
  S('blower-screw','בורג מפוח','Blower screw','M3*20',[[[102,104,-46],[1,0,0]],[[102,44,6],[1,0,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'fan-holder',m:'zinc'});
  P('blower-nut','אום מרובעת M3nS','M3nS nut',{d:[-1,0,0],k:26,basis:'doc'},[[box(-2.75,2.75,-2.75,2.75,-.9,.9).subtract(cyl('z',0,0,1.55,-2,2,12)),'zinc']],[[104,-46],[44,6]].map(([y,z])=>mat(T(84,y,z),RY(Math.PI/2))));
  S('fan-holder-screw','בורג מחזיק מפוח','Fan holder screw','M3*10',[[[90,9,-40],[0,-1,0]],[[90,9,2],[0,-1,0]]],{head:'flat',specBasis:'doc',qtyBasis:'doc',parent:'fan-holder'});
  S('fan-holder-top','בורג חיבור מפוח','Fan bracket screw','M3*5',[[[102,24,14],[1,0,0]],[[102,110,14],[1,0,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'fan-holder',m:'zinc'});

  // ------------------------------------------------ 6 deck and tilt frame
  ctx({asm:'tilt',step:6,src:['base']});
  P('deck','משטח עליון','Top deck',{d:[0,1,0],k:40,basis:'doc'},[[cham('y',oct(X,-117,ZF,CH),DECK,160,.4).subtract(U(ext('y',rect(-84.5,84.5,-46,75,3),150,170),ext('y',rect(-31,31,-120,-60.6),150,170),cyl('y',-98,40,3,150,170,16))),'white']]);
  P('tilt-frame','מסגרת נטויה','Tilt frame',{d:[0,0,0],k:5,basis:'photo'},[[U(ext('y',rect(-83,83,-44,73,3).subtract(rect(-65.5,65.5,ZC-40.5,ZC+40.5,2)),146.2,152),box(33.9,46,135,146.4,80,92).subtract(U(cyl('x',140,86,1.75,30,50,12))),box(33.9,46,142,150,71,82)),'silver']]);
  P('tilt-hinge','ציר הטיה','Tilt hinge',{d:[0,-1,0],k:12,basis:'est'},[[U(box(-9,9,140,146.1,-50,-40),cyl('x',143,-52,4,-9,9,18)).subtract(cyl('x',143,-52,2,-20,20,14)),'steel'],[cyl('x',143,-52,1.98,-14,14,14),'zinc']],[T(-55,0,0),T(55,0,0)]);
  P('deck-seal','אטם המשטח','Deck seal',{d:[0,1,0],k:30,basis:'est'},[[ext('y',rect(-88,88,-49.5,78.5,4).subtract(rect(-84.6,84.6,-46.1,75.1,3)),154.4,156.95),'rubber']]);
  S('deck-screw','בורג המשטח','Deck screw','M3*8',[[-100,-108],[100,-108],[-60,-108],[60,-108],[100,80],[-100,80],[100,90],[-100,90]].map(([x,z])=>[[x,160,z],[0,1,0]]),{specBasis:'doc',qtyBasis:'doc',parent:'deck',m:'zinc'});
  P('resin-sensor','חיישן מפלס שרף','Resin level sensor',{d:[0,-1,0],k:14,basis:'photo'},[[box(-104,-92,151,156.8,33,47),'black'],[box(-101,-95,148.6,150.95,36,44),'cream']]);
  S('resin-sensor-screw','בורג כבל החיישן','Resin sensor screw','M4*6',[[[-98,148.5,40],[0,-1,0]]].map(([p,d])=>[[-98,151,34.6],d]),{specBasis:'doc',qtyBasis:'doc',parent:'resin-sensor',m:'zinc',head:'pan'});
  P('resin-washer','דסקית M4','M4 washer',{d:[0,-1,0],k:15,basis:'doc'},[[tube('y',0,0,4.6,2.1,147.4,148.4,16),'zinc']],[T(-98,0,52)]);

  // ------------------------------------------------ 7 tower box
  ctx({asm:'back',step:7,src:['cov']});
  const front=(x0,x1,t=1.5)=>ext('x',cs([[zs(161),161],[zs(161)-t,161],[zs(396)-t,396],[zs(396),396]]),x0,x1);
  const sheetR=U(front(31.6,111.5),ext('x',cs([[-117,161],[zs(161)-.1,161],[zs(396)-.1,396],[-117,396]]),110,111.5),ext('x',cs([[-104,161],[zs(161)-.1,161],[zs(396)-.1,396],[-104,396]]),30.1,31.7),box(31.6,111,160.2,161.7,-116,-72),box(31.6,111,394.5,396,-117,-91));
  P('sheet-r','דופן מגדל ימנית','Tower sheet, right',{d:[1,0,0],k:20,basis:'doc'},[[sheetR,'powder']]);
  P('sheet-l','דופן מגדל שמאלית','Tower sheet, left',{d:[-1,0,0],k:20,basis:'doc'},[[sheetR.mirror([1,0,0]),'powder']]);
  S('sheet-screw-r','בורג דופן ימנית','Right sheet screw','M3*5',[[[31.7,190,-92],[1,0,0]],[[31.7,280,-97],[1,0,0]],[[31.7,372,-98],[1,0,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'sheet-r',m:'zinc'});
  S('sheet-screw-l','בורג דופן שמאלית','Left sheet screw','M3*5',[[[-31.7,190,-92],[-1,0,0]],[[-31.7,280,-97],[-1,0,0]],[[-31.7,372,-98],[-1,0,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'sheet-l',m:'zinc'});
  P('lid-switch','מתג בטיחות מכסה','Lid safety switch',{d:[0,0,1],k:25,basis:'doc'},[[box(-100,-88,372,386,-109,-97),'black'],[box(-97,-91,379,380,-96.9,-93.4),'steel']]);
  P('covercheck-a','מחזיק מתג עליון','Cover check top',{d:[0,1,0],k:24,basis:'doc'},[[box(-103,-85,386.1,390,-112,-95),'pblack']]);
  P('covercheck-b','מחזיק מתג תחתון','Cover check bottom',{d:[0,-1,0],k:24,basis:'doc'},[[box(-103,-85,367,371.9,-112,-95),'pblack']]);
  S('covercheck-screw','בורג מחזיק מתג','Cover check screw','M3*5',[[[-94,369.5,-112],[0,0,-1]]],{specBasis:'doc',qtyBasis:'doc',parent:'covercheck-b',m:'zinc'});
  P('thermistor','חיישן טמפרטורה','Thermistor',{d:[0,0,1],k:23,basis:'doc'},[[sph(0,0,0,2,12),'red']],[T(-60,260,-88)]);
  // filtration in the right half
  P('filter-housing','בית המסנן','Filtration housing',{d:[0,0,-1],k:26,basis:'doc'},[[rbox(40,104,196,262,-108,-90,3,.4,'z').subtract(U(box(42,102,198,260,-109,-92),cyl('z',72,229,22,-95,-80,40))),'pblack']]);
  P('filter','מסנן פחם','Carbon filter',{d:[0,0,-1],k:27,basis:'doc'},[[box(43,101,199,259,-107,-99).subtract(grid('z',47,97,14,203,255,14,1.3,-110,-90)),'graphite']]);
  P('filter-gasket','אטם מסנן','Filter gasket',{d:[0,0,-1],k:28,basis:'doc'},[[ext('z',rect(41,103,197,261,2).subtract(rect(45,99,201,257,2)),-110,-108.1),'foam'],],[T(0,0,0)]);
  P('filter-gasket2','אטם מאוורר','Fan gasket',{d:[0,0,1],k:25,basis:'doc'},[[ext('z',rect(50,94,207,251,2).subtract(circ(72,229,20,36)),-98.9,-97.4),'foam']]);
  P('filter-lid','מכסה בית המסנן','Filtration housing lid',{d:[0,0,-1],k:30,basis:'doc'},[[rbox(40,104,196,262,-113,-110.1,3,.4,'z').subtract(grid('z',50,94,9,207,251,9,1.9,-120,-100)),'pblack']]);
  fan('filter-fan','מאוורר סינון','Filtration fan',{d:[0,0,1],k:24,basis:'doc'},mat(T(72,229,-97.3),RX(Math.PI/2)),{size:40,th:5});
  P('filter-cover','מכסה מאוורר','Filter fan cover',{d:[0,0,1],k:29,basis:'doc'},[[rbox(50,94,207,251,-89.9,-88,3,.3,'z').subtract(grid('z',59,85,6,216,242,6,2,-100,-80)),'pblack']]);
  S('filter-screw','בורג המסנן','Filter screw','M3*10',[[44,200],[100,200],[44,258],[100,258]].map(([x,y])=>[[x,y,-113],[0,0,-1]]),{head:'flat',specBasis:'doc',qtyBasis:'doc',parent:'filter-lid'});
  S('filter-fan-screw','בורג מכסה המאוורר','Fan cover screw','M3*5',[[[54,247,-88],[0,0,1]],[[90,211,-88],[0,0,1]]],{specBasis:'doc',qtyBasis:'doc',parent:'filter-cover',m:'zinc'});
  P('filter-hinge','ציר המסנן','Filtration hinge',{d:[0,0,-1],k:32,basis:'doc'},[[U(box(48,96,264,266,-116.8,-104),box(48,96,266,284,-116.8,-115),cyl('x',265,-105,2.4,48,96,16)),'pblack']]);
  P('cable-cover','כיסוי כבלים','Cable cover',{d:[0,0,-1],k:31,basis:'doc'},[[U(box(-24,24,165,300,-116.8,-115.2)).subtract(slots('z',0,230,9,30,3,12,-120,-110)),'pblack']]);
  P('rear-cover','כיסוי אחורי','Rear cover',{d:[0,0,-1],k:40,basis:'doc'},[[U(box(-111.5,111.5,161,396.5,ZB,-117.05)).subtract(U(slots('z',72,229,12,44,2.4,5,-125,-110),slots('z',-72,229,12,44,2.4,5,-125,-110))),'powder']]);
  S('rear-screw','בורג כיסוי אחורי','Rear cover screw','M3*5',[[-104,170],[104,170],[-104,388],[104,388]].map(([x,y])=>[[x,y,ZB],[0,0,-1]]),{head:'flat',specBasis:'doc',qtyBasis:'doc',parent:'rear-cover'});
  P('rear-tab','לשונית הברגה','Screw tab',{d:[0,0,1],k:18,basis:'est'},[[box(-6,6,-6,6,-117,-113.4),'zinc']],[[-104,170],[104,170],[-103.8,388.2],[103.8,388.2]].map(([x,y])=>T(x,y,0)));
  S('hinge-screw','בורג ציר המסנן','Filter hinge screw','M3*5',[[60,276],[84,276]].map(([x,y])=>[[x,y,ZB],[0,0,-1]]),{head:'flat',specBasis:'doc',qtyBasis:'doc',parent:'rear-cover'});
  P('hinge-washer','דסקית M3','M3 washer',{d:[0,0,1],k:33,basis:'doc'},[[tube('z',0,0,3.4,1.65,-114.9,-114.2,16),'zinc']],[T(60,276,0),T(84,276,0)]);
  P('hinge-nut','אום ננעלת M3','M3 nyloc nut',{d:[0,0,1],k:34,basis:'doc'},[[ext('z',CrossSection.circle(3.2,6).subtract(circ(0,0,1.52,12)),-114.1,-110.4),'zinc']],[T(60,276,0),T(84,276,0)]);

  // ------------------------------------------------ 8 UV light
  ctx({asm:'uv',step:8,src:S1?['ele']:['up','ele']});
  P('uv-flange','אוגן מודול האור','UV module flange',{d:[0,-1,0],k:30,basis:'photo'},[[U(tube('y',0,zHole,76,50,7.4,8.95,64),tube('y',0,zHole,61,57,8.9,33,56)).subtract(U([...Array(4)].map((_,i)=>box(50,65,14,30,-14,14).rotate([0,i*90+45,0]).translate([0,0,zHole])))),'black']]);
  S('uv-screw','בורג מודול האור','UV module screw','M3*5',[...Array(8)].map((_,i)=>{const a=(i+.5)*Math.PI/4;return [[70*Math.cos(a),7.4,zHole+70*Math.sin(a)],[0,-1,0]];}),{head:'flat',specBasis:'doc',qtyBasis:'doc',src:['ele'],parent:'uv-flange'});
  fan('uv-fan','מאוורר קירור','UV cooling fan',{d:[0,-1,0],k:28,basis:'doc'},mat(T(0,27.4,zHole),RX(Math.PI)),{size:78,th:18,blades:9});
  const hsR=54, fins=(y0,y1,n=22)=>U(cyl('y',0,zHole,17,y0,y1,36),cyl('y',0,zHole,hsR-2,y1-4,y1,48),...[...Array(n)].map((_,i)=>box(12,hsR,y0,y1,-.8,.8).rotate([0,i*360/n,0]).translate([0,0,zHole])));
  if(S1){
    P('uv-heatsink','גוף קירור','Heatsink',{d:[0,-1,0],k:26,basis:'photo'},[[fins(28.5,49,36),'black']]);
    P('uv-board','לוח נורות UV','UV LED board',{d:[0,1,0],k:27,basis:'photo'},[[rbox(-24,24,49.1,51,zHole-24,zHole+24,2,.2),'label']]);
    P('uv-led','נורת UV','UV LED',{d:[0,1,0],k:29,basis:'photo'},[[rbox(-2.6,2.6,51.05,52.4,-2.6,2.6,.5,.2),'uvled'],[sph(0,0,0,2,14).intersect(box(-3,3,0,3,-3,3)).translate([0,52.4,0]),'clear']],[...Array(16)].map((_,i)=>T(-13.5+(i%4)*9,0,zHole-13.5+Math.floor(i/4)*9)));
    S('uv-board-screw','בורג לוח הנורות','LED board screw','M3*6',[[-20,-20],[20,-20],[-20,20],[20,20]].map(([x,z])=>[[x,51,zHole+z],[0,1,0]]),{basis:'est',parent:'uv-board',m:'zinc'});
    P('uv-post','עמודון','Standoff',{d:[0,1,0],k:28,basis:'photo'},[[cyl('y',0,0,3.2,33.2,57,16,.3),'zinc']],[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>T(a*41.5,0,zHole+b*41.5)));
  } else {
    P('uv-heatsink','גוף קירור','Heatsink',{d:[0,-1,0],k:26,basis:'doc'},[[fins(28.5,58,36),'black']]);
    P('uv-plate','לוח נושא','Carrier plate',{d:[0,1,0],k:27,basis:'photo'},[[cham('y',rect(-60,60,zHole-37,zHole+37,3),58.1,63,.4),'black']]);
    P('uv-board','לוח נורות UV','UV LED board',{d:[0,1,0],k:28,basis:'photo'},[[rbox(-57,57,63.1,64.8,zHole-35,zHole+35,2,.2),'label']]);
    const cells=[...Array(12)].map((_,i)=>[-42+(i%4)*28,zHole-23+Math.floor(i/4)*23]);
    P('uv-led','נורת UV','UV LED',{d:[0,1,0],k:29,basis:'est'},[[rbox(-3,3,64.85,66.2,-3,3,.5,.2),'uvled']],cells.map(([x,z])=>T(x,0,z)));
    P('uv-lensframe','מסגרת עדשות','Lens frame',{d:[0,1,0],k:32,basis:'photo'},[[cham('y',rect(-60,60,zHole-37,zHole+37,3),65,112,.5).subtract(U(cells.map(([x,z])=>H(box(x-4,x+4,64,65.2,z-4,z+4),box(x-12.6,x+12.6,104,105,z-10.2,z+10.2)).add(box(x-12.6,x+12.6,104.9,113,z-10.2,z+10.2))))),'black']]);
    P('uv-lens','עדשה','Lens',{d:[0,1,0],k:33,basis:'doc'},[[H(box(-12.4,12.4,105,107,-10,10),box(-9,9,105,111,-7.4,7.4),box(-4,4,105,112.4,-3.6,3.6)),'clear']],cells.map(([x,z])=>T(x,0,z)));
    S('uv-frame-screw','בורג מסגרת העדשות','Lens frame screw','M3*8',[[-56,-33],[56,-33],[-56,33],[56,33]].map(([x,z])=>[[x,58.1,zHole+z],[0,-1,0]]),{basis:'est',parent:'uv-plate',m:'zinc'});
    P('uv-lock','נעילת גוף הקירור','Heatsink holder lock',{d:[1,0,0],k:34,basis:'doc'},[[U(rbox(62,76,66,80,zHole-14,zHole+14,2,.4),box(60.2,63,70,96,zHole-8,zHole+8)).subtract(U(cyl('y',69,zHole-8,2.2,50,99,14),cyl('y',69,zHole+8,2.2,50,99,14))),'porange']]);
    S('uv-lock-a','בורג נעילה','Lock screw','M4*8',[[[69,80,zHole-8],[0,1,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'uv-lock',m:'zinc'});
    S('uv-lock-b','בורג נעילה קצר','Short lock screw','M4*5',[[[69,80,zHole+8],[0,1,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'uv-lock',m:'zinc'});
    S('uv-lock-c','בורג נעילה ארוך','Long lock screw','M3*18',[[[76,73,zHole],[1,0,0]]],{specBasis:'doc',qtyBasis:'doc',parent:'uv-lock',m:'zinc'});
  }

  // ------------------------------------------------ 9 touch screen
  ctx({asm:'touch',step:9,src:['ele']});
  const TM=mat(T(0,113,103.5),RX(-Math.PI/2+.12+Math.PI)); // local up = towards the front
  P('touch-bracket','תושבת מסך מגע','Touchscreen bracket',{d:[0,0,-1],k:10,basis:'doc'},[[U(box(-65,65,-4.5,-1.7,-44.8,44.8).subtract(box(-48,48,-9,0,-30,30)),box(-65,-62.3,-4.5,6,-44,44),box(62.3,65,-4.5,6,-44,44)),'pblack']],[mat(T(0,109.5,104.5),RX(Math.PI/2+.1))]);
  P('touch-panel','מסך מגע','Touchscreen',{d:[0,0,1],k:20,basis:'doc'},[[box(-61.5,61.5,-1.6,2.2,-44.5,44.5),'dark'],[box(-61.5,61.5,2.25,3.6,-44.5,44.5),'glass']],[mat(T(0,109.5,104.5),RX(Math.PI/2+.1))]);
  P('touch-ui','תצוגה','Display picture',{d:[0,0,1],k:22,basis:'photo'},[[U(...[-42,-14,14,42].map(x=>rbox(x-11,x+11,3.65,3.85,-11,11,2,0))),'dark'],[U(...[-42,-14,14,42].map(x=>tube('y',x,-1,4,3,3.86,3.98,20))),MED?'uigreen':'orange']],[mat(T(0,109.5,104.5),RX(Math.PI/2+.1))]);
  P('speaker','רמקול','Speaker',{d:[0,0,-1],k:12,basis:'doc'},[[tube('z',0,0,10,8.4,85,90,28),'dark'],[cone('z',0,0,8.3,3,85.4,88.6,28),'black'],[cyl('z',0,0,5,89,91,20),'magnet']],[T(-46,88,4)]);
  P('antenna','אנטנת Wi-Fi','Wi-Fi antenna',{d:[0,0,-1],k:13,basis:'doc'},[[box(14,48,80,88,94,94.8),'gold']],[T(-8,0,-1)]);
  S('touch-screw','בורג מסך מגע','Touchscreen screw','M4*10',[[[-104,146,84],[-1,0,0]],[[104,146,84],[1,0,0]]].map(([p,d])=>[[Math.sign(p[0])*70,154.6,90],[0,1,0]]),{specBasis:'doc',qtyBasis:'doc',parent:'touch-ear',m:'zinc'});
  P('touch-ear','אוזן תושבת','Bracket ear',{d:[0,0,-1],k:11,basis:'photo'},[[U(box(65.1,76,150,154.6,82,98),box(65.1,68,120,150.1,94,98)),'pblack'],[U(box(-76,-65.1,150,154.6,82,98),box(-68,-65.1,120,150.1,94,98)),'pblack']]);

  // ------------------------------------------------ 10 boards
  ctx({asm:'elec',step:10,src:['ele']});
  const EM=(y,z)=>mat(T(-89,y,z),RZ(Math.PI/2),RY(Math.PI/2));  // local up = left, local x = depth(z), local z = height
  P('board-holder','מחזיק אלקטרוניקה','Electronics holder',{d:[-1,0,0],k:10,basis:'doc'},[[U(box(-84,-82,14,150,-108,46),box(-90,-82,14,16,-108,46),box(-90,-82,148,150,-108,46)).subtract(U(slots('x',-60,84,6,30,4,12,-90,-70),slots('x',-5,84,6,30,4,12,-90,-70))),'pblack']]);
  P('thermal-pad','רפידה תרמית','Thermal pad',{d:[-1,0,0],k:11,basis:'doc'},[[box(-88.9,-84.1,104,124,-40,-16),'blue']]);
  const hA=[[-70,26],[70,26],[-70,-26]], hB=[[-70,26],[70,26],[-70,-26],[70,-26]];
  P('a64-board','לוח A64','PrusA64-SL1 board',{d:[-1,0,0],k:20,basis:'doc'},pcb(150,62,{chips:[[8,-2,16,16],[-14,-2,14,24],[26,-14,11,14],[26,2,11,14],[44,6,9,9]],conns:[[72,2,4,26,3]],blacks:[[-20,27,60,5,8],[44,27,14,5,8]],caps:[[8,20,4,9],[18,20,4,9],[-42,-10,3.6,8]],tall:[[-65,-14,18,16,13],[-52,8,12,12,2.4],[-70,8,8,6,3]],holes:hA,fill:46,m:'pcb'}),[EM(115,-31)]);
  P('a64-sticker','מדבקה אדומה','Red sticker',{d:[-1,0,0],k:22,basis:'photo'},[[box(-32,-16,5,5.2,-30,-20),'red'],[cyl('y',-24,-25,6,1.7,4.95,20),'zinc']],[EM(115,-31)]);
  P('motion-board','בקר תנועה','Motion controller',{d:[-1,0,0],k:20,basis:'doc'},pcb(150,62,{chips:[[0,-4,14,10],[14,8,8,8],[-24,4,8,8]],blacks:[[-40,-27,26,6,9],[0,-27,26,6,9],[34,-27,22,6,9],[-66,10,6,26,9],[-40,27,24,6,9],[38,27,26,6,9]],caps:[[48,-14,5,11],[58,-14,5,11],[50,14,5,11],[-46,-8,4,7],[-34,-8,4,7]],tall:[[62,14,12,12,7]],holes:hB,fill:52}),[EM(47,-31)]);
  P('motion-term','מחבר כוח ירוק','Green power terminal',{d:[-1,0,0],k:22,basis:'photo'},[[box(-6,6,1.7,14,21,30).subtract(U(box(-4.8,-.7,7,15,22.4,28.6),box(.7,4.8,7,15,22.4,28.6))),'green']],[mat(EM(47,-31),T(6,0,0))]);
  P('motion-fuse','נתיך','Fuse',{d:[-1,0,0],k:22,basis:'photo'},[[box(-2,2,1.7,11,18,30),'magenta' in {}?'red':'red']],[mat(EM(47,-31),T(-14,0,0))]);
  S('board-screw','בורג לוחות','Board screw','M3*5',[...loc(EM(115,-31),hA.map(([x,z])=>[[x,1.6,z],[0,1,0]])),...loc(EM(47,-31),hB.map(([x,z])=>[[x,1.6,z],[0,1,0]])),[[-90,60,48.6],[0,0,1]]].slice(0,8),{specBasis:'doc',qtyBasis:'doc',parent:'motion-board',m:'zinc'});
  P('holder-ear','אוזן המחזיק','Holder ear',{d:[-1,0,0],k:9,basis:'est'},[[box(-100,-84.1,52,68,46.1,48.6),'pblack']]);
  P('ethernet','שקע רשת','Ethernet shield',{d:[0,0,-1],k:24,basis:'photo'},[[box(-104,-91,122,137,-118,-108.4).subtract(box(-102.6,-92.4,124,135.4,-119,-110)),'zinc']],[T(4.4,-17.6,0)]);
  P('front-usb','USB קדמי','Front USB',{d:[0,0,-1],k:28,basis:'doc'},[[box(-65,-50,22.5,31.5,96,116.6).subtract(box(-63.6,-51.4,24,30,100,120)),'zinc'],[box(-62,-53,27,28.6,99,115.5),'cream']]);
  P('power-button','לחצן הפעלה','Power button',{d:[0,0,-1],k:28,basis:'doc'},[[U(cyl('z',0,27,8.6,97,116.6,28),tube('z',0,27,8.6,6.8,116.5,119.6,32)),'black'],[cyl('z',0,27,6.6,116.7,119.1,28,.4),MED?'silver':'dark']]);
  P('usb-holder','מחזיק USB ולחצן','USB and button holder',{d:[0,-1,0],k:26,basis:'est'},[[box(-68,-11,12,21.9,96,112).subtract(box(-64,-14,13.5,22.2,97.5,110)),'pblack']]);

  // ------------------------------------------------ 11 print display
  ctx({asm:'lcd',step:11,src:S1?['ele']:['up']});
  const ax=SP?63.5:60, az=SP?40:34;
  P('lcd-frame','מסגרת צג ההדפסה','Print display frame',{d:[0,1,0],k:20,basis:'doc'},[[U(ext('y',rect(-82.5,82.5,-43.5,72.5,3),152.2,159.9),ext('y',rect(-70,70,ZC-44,ZC+44,4),159.8,162.8)).subtract(U(ext('y',rect(-ax-1,ax+1,ZC-az-1,ZC+az+1,1),150,170),ext('y',rect(-ax-3.5,ax+3.5,ZC-az-3,ZC+az+3,1),159.3,170))),S1?'dark':'silver']]);
  P('lcd-panel','צג LCD','Print display panel',{d:[0,1,0],k:24,basis:'doc',geo:'doc',src:S1?['ele']:['dif'],note:S1?'צג צבעוני 5.5 אינץ׳, 2560 על 1440':'צג מונוכרום 5.96 אינץ׳, 2560 על 1620'},[[box(-ax-3,ax+3,159.35,161.6,ZC-az-2.5,ZC+az+2.5),'glass']]);
  P('lcd-glass','זכוכית מגן','Protective glass',{d:[0,1,0],k:26,basis:'photo'},[[box(-ax-3,ax+3,161.65,162.8,ZC-az-2.5,ZC+az+2.5),'smoke']]);
  if(S1) P('lcd-polar','מסכה שחורה','Black mask',{d:[0,1,0],k:28,basis:'est'},[[ext('y',rect(-69.8,69.8,ZC-43.8,ZC+43.8,4).subtract(rect(-ax,ax,ZC-az,ZC+az,1)),162.85,163.1),'black']]);
  else P('lcd-film','סרט מגן כתום','Orange protective foil',{d:[0,1,0],k:28,basis:'photo',note:'בפועל מוסר לפני ההדפסה, מוצג כאן רק כמסגרת'},[[ext('y',rect(-69.8,69.8,ZC-43.8,ZC+43.8,4).subtract(rect(-ax,ax,ZC-az,ZC+az,1)),162.85,163.05),'black']]);
  const lcdN=S1?[[-77,-38],[-77,0],[-77,30],[-77,67],[77,-38],[77,0],[77,30],[77,67],[0,-38],[0,67]]:[[-77,-38],[-77,67],[77,-38],[77,67]];
  S('lcd-screw','בורג צג ההדפסה','Print display screw','M4*14',lcdN.map(([x,z])=>[[x,159.9,z],[0,1,0]]),{head:'flat',specBasis:'doc',qtyBasis:'doc',parent:'lcd-frame',m:'zinc'});
  P('lcd-gasket','אטם הצג','Display gasket',{d:[0,-1,0],k:12,basis:'est'},[[ext('y',rect(-70,70,ZC-46,ZC+46,3).subtract(rect(-66,66,ZC-41,ZC+41,2)),152.02,152.18),'foam']]);
  P('lcd-cable-holder','מחזיק כבל הצג','Display cable holder',{d:[0,-1,0],k:14,basis:'doc',src:['ele']},[[U(rbox(-82,-68,128,146,-12,42,1.5,.3)).subtract(box(-80,-70,126,143,-9,39)),'pblack']]);
  S('lcd-holder-screw','בורג מחזיק הכבל','Cable holder screw','M3*8',(SP?[[[-75,128,-10.6],[0,-1,0]]]:[[[-75,128,-10.6],[0,-1,0]],[[-75,128,40.6],[0,-1,0]]]),{specBasis:'doc',qtyBasis:'doc',parent:'lcd-cable-holder',m:'zinc'});
  P('lcd-flex','כבל שטוח','Display ribbon cable',{d:[0,-1,0],k:10,basis:'photo'},[[U(box(-67.6,-66.7,122,152,2,28),box(-88,-66.7,121,121.9,2,28)),'copper']]);
  if(SP){
    P('lcd-adapter','מתאם צג','Prusa LCD adapter',{d:[0,-1,0],k:16,basis:'doc'},pcb(26,40,{chips:[[0,0,7,7]],conns:[[-9,0,4,28,3]],holes:[[8,-16],[8,16]],fill:10}),[mat(T(-74,118,16),RX(Math.PI))]);
    P('lcd-spacer','מרווח מתאם','LCD adapter spacer',{d:[0,-1,0],k:15,basis:'doc'},[[tube('y',0,0,4.4,1.8,118.05,127.9,18),'porange']],[T(-66,0,32)]);
    P('lcd-washer','דסקית 6BA','6BA washer',{d:[0,-1,0],k:17,basis:'doc'},[[tube('y',0,0,3.6,1.6,115.4,116.2,16),'zinc']],[T(-66,0,32)]);
  }

  // ------------------------------------------------ 12 tank
  ctx({asm:'tank',step:15,src:S1?['ele']:['up']});
  const tX=95, t0=ZC-64, t1=ZC+64, tM=S1?'alu':'pblack', y0=165.6;
  P('tank','אמבט שרף','Resin tank',{d:[0,1,0],k:10,basis:'doc'},[[cham('y',allC(tX,t0,t1,15),y0+.2,y0+38,.6,1).subtract(U(H(ext('y',allC(72,ZC-46,ZC+46,8),y0-1,y0),ext('y',allC(76,ZC-50,ZC+50,9),y0+40,y0+41)),cyl('y',-86,ZC,4.2,150,220,18),cyl('y',86,ZC,4.2,150,220,18))),tM]]);
  P('tank-film','סרט FEP','FEP film',{d:[0,-1,0],k:20,basis:'doc'},[[ext('y',allC(83,ZC-57,ZC+57,10),y0,y0+.18),'fep']]);
  P('tank-frame','מסגרת האמבט','Resin tank frame',{d:[0,-1,0],k:24,basis:'doc'},[[ext('y',allC(83,ZC-57,ZC+57,10).subtract(rect(-72,72,ZC-46,ZC+46,6)),y0-1.8,y0-.02),'steel']]);
  const ring=[]; for(let i=0;i<7;i++) for(const s of [-1,1]) ring.push([-66+i*22,ZC+s*51.5]); for(const s of [-1,1]) for(const z of [-36,-12,12,36]) ring.push([s*77.5,ZC+z]);
  S('tank-torx','בורג Torx למסגרת','Torx screw',S1?'M4*8':'M2.5*8',ring.map(([x,z])=>[[x,y0-1.8,z],[0,-1,0]]),{head:'flat',specBasis:'doc',qtyBasis:'doc',parent:'tank-frame',m:'steel'});
  P('tank-knob','בורג האמבט','Resin tank screw',{d:[0,1,0],k:30,basis:'doc'},[[gear('y',0,0,8.5,22,y0+38.2,y0+50,0,1),S1?'zinc':'pblack'],[U(cyl('y',0,0,4,161,y0+38.3,16),cyl('y',0,0,2.5,152,161.1,14)),'steel']],[T(-86,0,ZC),T(86,0,ZC)]);

  // ------------------------------------------------ 13 lower shell
  ctx({asm:'cover',step:13,src:['ele']});
  const winT=[[-62,157.5],[62,157.5],[62,83],[49,70],[-49,70],[-62,83]];
  const shell=ext('y',oct(X,-115,ZF,CH),7.6,156.8).subtract(U(ext('y',oct(X-1.6,-120,ZF-1.6,CH-.7),9.0,160),ext('y',oct(X-9,-104,ZF-9,CH-4),0,12)));
  P('shell','מעטפת תחתונה','Bottom cover',{d:[0,-.45,1],k:20,basis:'doc',src:MED?['med','ele']:['ele'],note:'מידות חוץ לפי המפרט: 225 על 237 מ״מ'},[[shell.subtract(U(ext('z',cs(winT),110,125),rbox(-66,-49,21.6,32.4,110,125,1,0,'z'),cyl('z',0,27,9,110,125,28),slots('x',-14,74,9,38,3.2,8,105,120),slots('x',30,74,9,38,3.2,8,105,120).intersect(box(90,120,0,150,8,60)))),body]]);
  S('shell-screw','בורג מעטפת','Cover screw','M3*5',[[-106,-60],[-106,0],[-106,60],[106,-60],[106,0],[106,60],[-40,112],[40,112]].map(([x,z])=>[[x,7.6,z],[0,-1,0]]),{head:'flat',specBasis:'doc',qtyBasis:'doc',parent:'shell',m:MED?'zinc':'blackox'});
  P('name','שם הדגם','Model name',{d:[0,0,1],k:22,basis:'photo'},[[ext('z',word(MED?'MEDICAL ONE':S1?'SL1':'SL1S SPEED',6.4,1.35).translate([-62,46]),ZF+.02,ZF+.5),MED?'uigreen':'orange']]);

  // ------------------------------------------------ 14 lid
  ctx({asm:'lid',step:16,src:['ele']});
  const L0=160.6,L1=400,w=3, side=(z)=>cs([[z+1,L0],[ZF,L0],[ZF,L1],[z-19,L1]]);
  const solid=(d,y1)=>ext('y',oct(X-d,-119,ZF-d,CH-d*.41),L0-1,y1).intersect(U(ext('x',cs([[zs(161)+1.2,L0],[ZF+1,L0],[ZF+1,L1],[zs(400)+1.2,L1]]),-120,120)));
  P('lid','מכסה אקרילי','Acrylic lid',{d:[0,1,.35],k:10,basis:'doc',src:MED?['med','ele']:['ele'],note:'גובה כולל 400 מ״מ לפי המפרט'},[[solid(0.6,L1).subtract(ext('y',oct(X-.6-w,-125,ZF-.6-w,CH-1.4),L0-5,L1-w)),lidM]]);
  P('hinge','ציר המכסה','Lid hinge',{d:[0,0,1],k:4,basis:'doc'},[[U(box(-12,12,352,391,-83.6,-81.6),box(-12,12,391.2,393,-83.6,-58),...[-9,9].map(x=>box(x-1,x+1,372,392,-82,-66))),'steel'],[cyl('x',384,-74,2.2,-13,13,14),'zinc'],[spring('x',384,-74,3.6,.7,-7,7,7),'steel']],[T(-84,0,0),T(84,0,0)]);
  S('hinge-lid-screw','בורג ציר המכסה','Lid hinge screw','M4*8',[-84,84].flatMap(x=>[356,364].map(y=>[[x,y,-81.6],[0,0,1]])),{head:'flat',specBasis:'doc',qtyBasis:'doc',parent:'hinge',m:'zinc'});
  P('hinge-clamp','מהדק המכסה','Lid clamp',{d:[0,-1,0],k:5,basis:'photo'},[[rbox(-10,10,389.6,391.1,-66,-46,1.5,.2),'steel'],[cyl('y',0,-52,2.6,386.4,396.95,14),'zinc']],[T(-84,0,0),T(84,0,0)]);

  // ------------------------------------------------ 12 cables
  ctx({asm:'elec',step:12,src:['ele'],basis:'photo'});
  const CD=[[-1,0,0],[-.5,.9,0],[-.5,-.9,0],[-.8,.5,.3],[-.8,-.5,.3]]; let ci=0;
  const C=(id,he,en,pts,r,m,k=40,b='doc')=>P(id,he,en,{d:CD[ci++%5],k,basis:b},[cable(pts,r,m)]);
  C('c-power','כבל חשמל','Power cable',S1?[[60,20,-76],[30,18,-58],[-30,18,-60],[-70,18,-60],[-103,24,-26]]:[[56,36,-95],[52,60,-90],[34,58,-60],[-30,16,-62],[-76,16,-60],[-103,24,-26]],1.8,'black');
  C('c-uv','כבל נורות UV','UV LED cable',[[-22,S1?50:60,ZC+30],[-48,40,62],[-78,26,58],[-98,22,30],[-103,22,12]],1.8,'red');
  C('c-uvfan','כבל מאוורר','UV fan cable',[[-38,20,-22],[-60,17,-40],[-78,17,-46],[-104,18,-40]],1,'blue');
  C('c-tilt','כבל מנוע הטיה','Tilt motor cable',[[80,14.6,92],[30,13,96],[-40,13,84],[-78,14,70],[-97,17,40],[-102,18,6]],1.1,'black');
  C('c-optical','כבל חיישן אופטי','Optical sensor cable',[[20,14.8,105],[-10,15.5,92],[-60,15,80],[-86,19,62],[-104,22,-10]],.9,'yellow');
  C('c-zmotor','כבל מנוע Z','Z motor cable',[[0,24,-63],[-34,18,-66],[-78,20,-96],[-100,22,-90]],1.1,'black');
  C('c-blower','כבל מפוח','Blower cable',[[88,42,-14],[72,26,-34],[20,15,-54],[-60,19,-72],[-103,20,-70]],.9,'red');
  C('c-resin','כבל חיישן שרף','Resin sensor cable',[[-98,147,46],[-94,134,56],[-80,110,60],[-80,40,60],[-97,24,52],[-105,24,28]],.9,'white');
  C('c-panic','כבל הפסקת חשמל','Power panic cable',[[62,S1?26:70,-76],[40,66,-60],[-40,70,-62],[-70,90,-60],[-79,96,-50]],.9,'green');
  C('c-tower','צמת כבלי המגדל','Tower cable bundle',[[-60,258,-88],[-46,240,-100],[-40,200,-104],[-40,162,-104],[-44,150,-104],[-60,146,-104],[-78,140,-100],[-97,136,-100]],1.8,'braid');
  C('c-switch','כבל מתג המכסה','Lid switch cable',[[-94,372,-104],[-80,340,-104],[-50,290,-108],[-37,240,-109],[-37,170,-109]],.9,'black');
  C('c-filter','כבל מאוורר סינון','Filter fan cable',[[50,229,-94],[40,204,-86],[35,172,-90],[35,163,-100]],.9,'black');
  C('c-touch','כבל מסך מגע','Touchscreen cable',[[-40,100,92],[-60,110,80],[-88,120,70],[-104,122,54],[-104,118,44]],1.4,'white');
  C('c-speaker','כבל רמקול','Speaker cable',[[-46,84,88],[-70,82,78],[-94,81,60],[-98,81,0],[-98,81,-60]],.8,'red');
  C('c-antenna','כבל אנטנה','Antenna cable',[[8,84,92],[-30,76,86],[-80,79.5,74],[-94,79,40],[-99,79,-70]],.6,'black');
  C('c-usb','כבל USB ולחצן','USB and button cable',[[-57,27,95.5],[-60,30,84],[-84,36,74],[-103,40,56],[-103,42,46]],1.4,'black');
  if(SP){ C('c-boost-a','כבל הגברה A64','A64 boost cable',[[44,138,-98],[34,130,-62],[-40,128,-60],[-70,126,-58],[-78,122,-70]],1,'white',41); C('c-boost-b','כבל הגברה לבקר','Boost motion cable',[[44,112,-98],[30,96,-58],[-40,80,-60],[-79,64,-60]],1,'black',41); }
  P('zip','אזיקון','Zip tie',{d:[-1,0,0],k:42,basis:'doc'},[[tube('x',0,0,3.6,2.9,-1.2,1.2,14).add(box(-1.6,1.6,2.8,6,-1.8,1.8)),'black']],[[-60,22,-62],[-40,20,-61],[-20,20,-59],[-60,16,80],[-30,14.6,86],[-72,28,60]].map(([x,y,z])=>T(x,y,z)));
}
export const steps=(o)=>['', 'לוח תחתון, לוח אחורי, תמיכות ורגליים', 'מגדל האלומיניום, מסילות ובורג הנעה', o.gen===1?'ספק הכוח':'כניסת החשמל ולוח ההגברה', 'מנוע ההטיה והמוט המקשר', o.gen===1?'מחזיר האור והמפוח':'המפוח ומחזיק המפוח', 'המשטח העליון והמסגרת הנטויה', 'דפנות המגדל, הסינון והכיסוי האחורי', o.gen===1?'מודול אור UV':'מודול אור UV עם עדשות', 'מסך המגע', 'לוחות האלקטרוניקה', 'צג ההדפסה', 'חיווט', 'המעטפת התחתונה', 'משטח ההדפסה', 'אמבט השרף', 'המכסה השקוף'];
export const layout=[['tilt',[0,0,0]],['lcd',[0,1,0]],['tank',[0,1,0]],['uv',[0,-1,0]],['frame',[0,-1,0]],['plat',[0,1,0]],['touch',[0,0,1]],['cover',[0,-1,.35]],['elec',[-1,0,0]],['tower',[1,.25,0]],['back',[1,.1,0]],['lid',[0,1,0]]];
