// Rear liners with the electronics, covers, door, screen, fans, chute, lines. Options say which printer.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { fan,blower,pcb,pcbScrews,psu,loc,slots,cable } from '../../engine/std.mjs';
const PI=Math.PI, one=[T(0,0,0)];
export function elec(o={}){
  const st=o.store||{};
  asm('elec','אלקטרוניקה'); ctx({asm:'elec',step:o.sE||9,src:['psu','ac','mc']});
  const tub=(x0,x1)=>rbox(x0,x1,37,304,-179,-146,6,1,'z').subtract(rbox(x0+2.2,x1-2.2,39.2,301.8,-181,-148.2,4,0,'z')).add(U([-1,0,1].map(k=>{const c=(x0+x1)/2+k*48; return box(c-.8,c+.8,39,302,-150.6,-148);}),[90,142,190,250].map(y=>box(x0+2,x1-2,y-.8,y+.8,-150.6,-148))));
  let L=tub(-179,-27).subtract(rbox(-110,-49,196,310,-150,-140,4,0,'z')), R=tub(27,179).subtract(U(rbox(57,107,30,82,-150,-140,4,0,'z'),...(o.chamberFan===false?[]:[cyl('z',112,236,38,-160,-140,48)])));
  P('liner-left','דופן פנימית שמאלית','Rear inner shield (left)',{d:[0,0,0],k:0,basis:'doc'},[L,'black']);
  P('liner-right','דופן פנימית ימנית','Rear inner shield (right)',{d:[0,0,0],k:0,basis:'doc'},[R.add(rbox(55,109,37,84,-148,-122,4,1,'z').subtract(rbox(57,107,30,82,-150,-124,3,0,'z'))),'black']);
  S('liner-screw','בורג הדופן הפנימית','Inner shield screw','BT3*8',[[-170,296],[-120,296],[-36,296],[-170,44],[-36,44],[170,296],[120,296],[36,296],[170,44]].map(([x,y])=>[[x,y,-146],[0,0,1]]),{parent:'liner-left',src:['xym'],specBasis:'est',note:'9 ברגים לפי המדריך'});
  // LRS-100-24 power supply: terminals towards the middle, back to the liner
  const M=mat(T(-111,90,-151)).multiply(T(0,0,0)); M.elements.splice(0,12,0,-1,0,0,0,0,-1,0,1,0,0,0);
  psu('psu','ספק כוח 24V','Power module',{asm:'elec',step:o.sE||9,src:['psu'],d:[0,0,-1],k:8},M,{w:97,d:129,h:28,store:st.psu,spec:'M3*5'});
  S('psu-screw','בורג ספק הכוח','Power module screw','M3*6',[[[-70,120,-146],[0,0,1]],[[-146,62,-146],[0,0,1]]],{parent:'liner-left',specBasis:'est'});
  const MA=mat(T(-107,165,-152),RX(-PI/2)), hA=[[-59,-20],[59,-20],[50,20]];
  P('ac-board','לוח AC','AC board',{d:[0,0,-1],k:8,src:['ac'],store:st.ac},pcb(128,46,{tall:[[40,8,34,16,15]],blacks:[[-50,0,14,30,10]],caps:[[-18,-12,4,9],[-6,-14,3,8],[2,-14,3,8]],chips:[[-30,6,9,18,12],[14,-8,22,12,12]],conns:[[52,-10,8,10,6]],holes:hA,fill:14}),[MA]);
  pcbScrews('ac-screw','בורג לוח AC','AC board screw','BT2*6',{parent:'ac-board',specBasis:'est',src:['ac']},MA,hA);
  P('ac-cover','כיסוי מגן ללוח AC','AC board protective cover',{d:[0,0,-1],k:14,src:['ac']},[[rbox(-176,-142,146,188,-172,-154.2,2,.4,'z').subtract(U(rbox(-174.6,-143.4,147.4,186.6,-170.6,-150,1.4,0,'z'),...[-168,-159,-150].map(x=>cyl('z',x,152,2.2,-175,-165,12)))),'smoke']]);
  P('ac-choke','סליל סינון','AC filter choke',{d:[0,0,-1],k:10,basis:'photo'},[[tube('z',-94,168,8.4,4.4,-173,-166.2,24),'copper'],[tube('z',-94,168,7,5.8,-173.6,-173.05,20),'green']]);
  // main control board, upright beside the chute
  const MM=mat(T(-144,248,-152),RX(-PI/2)), hM=[[-28,-46],[28,-46],[-28,46],[28,46]];
  P('mc-board','לוח בקרה ראשי','MC board',{d:[0,0,-1],k:8,src:['mc'],store:st.mc},pcb(62,98,{conns:[[-22,-34,8,14,7],[-22,-16,8,10,7],[-10,-42,14,6,7],[8,-42,12,6,7],[24,-30,8,12,7],[24,-12,8,12,7],[-22,40,10,8,7]],blacks:[[-24,22,10,16,10]],chips:[[0,-20,12,12,1.4],[-8,-4,6,6,1.2],[8,-4,6,6,1.2]],caps:[[-6,8,4,9],[4,8,4,9],[14,8,4,9]],holes:hM,fill:30}),[MM]);
  pcbScrews('mc-screw','בורג לוח ה-MC','MC board screw','BT2*6',{parent:'mc-board',specBasis:'est',src:['mc']},MM,hM);
  P('mc-heatsink','גוף קירור לדרייברים','Driver heat sink',{d:[0,0,-1],k:12,src:['mc','kit'],store:st.mc},[[box(-154,-117,206,234,-157.6,-155.4).add(U([...Array(9)].map((_,i)=>box(-153.6+i*4.5,-152.6+i*4.5,206,234,-172,-157.5)))),'alu']]);
  S('mc-heatsink-screw','בורג גוף הקירור','Heat sink screw','M2*5',[[[-151,220,-157.6],[0,0,-1]],[[-120,220,-157.6],[0,0,-1]]],{parent:'mc-heatsink',src:['kit']});
  if(o.mcFan!==false) fan('mc-fan','מאוורר לוח הבקרה','MC board fan',{asm:'elec',step:o.sE||9,src:['kit','mc'],d:[0,0,-1],k:16},mat(T(-137,252,-166),RX(-PI/2)),{size:40,th:10,store:st.mcfan,spec:'BT2*12'});
  P('ams-if-board','לוח ממשק AMS','AMS interface board',{d:[0,0,-1],k:9,src:['xym','mc'],store:st.amsif},pcb(26,30,{blacks:[[0,6,18,12,12]],conns:[[-4,-9,12,6,6]],holes:[[-10,-3]],fill:6}),[mat(T(-10+-150,320-0,-152),RX(-PI/2)).multiply(T(0,0,0))].map(m=>mat(T(50,288,-168),RX(-PI/2))));
  // power inlet with switch and fuse
  P('inlet','שקע חשמל ומתג','Power switch assembly',{d:[0,0,-1],k:18,src:['kit'],basis:'photo',store:st.inlet},[[rbox(136,166,52,110,-191.6,-189.7,2,.4,'z').add(rbox(138,164,54,108,-189.8,-160,2,.3,'z')).subtract(U(rbox(140,162,57,74,-195,-166,2,0,'z'),rbox(141,161,90,105,-195,-180,1,0,'z'))),'black']]);
  P('inlet-switch','מתג הפעלה','Power switch',{d:[0,0,-1],k:20,basis:'photo'},[[rbox(141.6,160.4,90.6,104.4,-193.4,-180.4,1.4,.8,'z'),'red']]);
  P('inlet-pins','פיני השקע','Inlet pins',{d:[0,0,-1],k:19,basis:'photo'},[[U(box(144,146,64,68,-187,-164),box(156,158,64,68,-187,-164),box(150,152,60,64,-187,-164)),'zinc']]);
  P('inlet-fuse','נתיך','Fuse',{d:[0,0,-1],k:21,basis:'photo'},[[rbox(142,160,78,86,-192.6,-191.65,1,.2,'z'),'dark'],[cyl('x',82,-176,2.4,142,160,12),'glass']]);
  S('inlet-screw','בורג השקע','Power switch assembly screw','BT3*8',[[[151,114.5,-187],[0,0,-1]],[[151,47.6,-187],[0,0,-1]]],{parent:'liner-right',basis:'photo',specBasis:'est',qtyBasis:'est'});
  // wiring in the liners
  ctx({asm:'elec',step:o.sE||9,src:['psu','bed']});
  P('ac-wires','חוטי רשת מהשקע','AC input wires',{d:[0,-1,0],k:22},[[path([[145,60,-164],[120,46,-160],[60,41.5,-166],[20,41,-170],[-20,41.5,-170],[-34,60,-172],[-37.6,100,-172],[-36,150,-168],[-60,190.4,-166],[-120,190,-166],[-150,186,-164]],2.6,{n:8}),'black'],[path([[157,60,-164],[122,50.6,-164],[60,46.4,-170],[20,46,-172],[-20,46.4,-172],[-31,64,-174],[-36,74,-174],[-40,76,-172]],1.4,{n:6}),'yellow']]);
  P('xt30-cable','כבל מתח ללוח הבקרה','XT30 power cable',{d:[0,0,-1],k:23},[[path([[-40,58,-172],[-33,66,-176],[-32,120,-177],[-40,192,-176],[-104,194,-176],[-112,206,-172],[-116,226,-160]],1.7,{n:6}),'red'],[path([[-40,64,-172],[-30,72,-176],[-29,120,-177],[-36,197,-176],[-101,199,-176],[-109,209,-172],[-114,231,-160]],1.7,{n:6}),'black'],[rbox(-119,-112,222,235,-161,-155.6,1,.3,'z'),'yellow']]);
  P('bed-harness','צמת כבלי המיטה','Heatbed cable harness',{d:[1,0,0],k:24,src:['bed']},[[path([[2,150,-164],[6,196,-168],[14,250,-172],[4,292,-174],[-14,280,-176],[-22,230,-176],[-24,190,-172],[-60,188,-160]],3.8,{n:10}),'braid']]);
}
export function aux(o={}){ // chamber fans and filter
  const st=o.store||{}; asm('air','אוורור וסינון'); 
  if(o.auxFan!==false){ ctx({asm:'air',step:o.sA||10,src:['aux','kit']}); const m=T(-178.6,196,-6); m.elements.splice(0,12,0,1,0,0,1,0,0,0,0,0,-1,0);
    blower('aux-fan','מאוורר עזר לקירור','Auxiliary part cooling fan',{asm:'air',step:o.sA||10,src:['aux','gloss'],d:[1,0,0],k:6},m,{R:44,th:22,w:46,out:10,store:st.aux,blades:26});
    P('aux-duct','פתח יציאת האוויר','Aux fan outlet duct',{d:[1,.6,0],k:12,basis:'photo'},[[H(box(-178,-155.4,250.2,254,-50,40),box(-172,-150,268,272,-62,52)).subtract(H(box(-176.4,-157,249,254,-48.4,38.4),box(-170.4,-151.6,268,273,-60.4,50.4))).add(U([-36,-12,12,36].map(z=>box(-168,-156,255,270,z-.7,z+.7)))),'black']]);
    S('aux-screw','בורג מאוורר העזר','Aux fan screw',o.metal?'M3*12':'BT3*12',[[[-154,232,-44],[1,0,0]],[[-154,160,34],[1,0,0]],...(o.metal?[[[-154,160,-44],[1,0,0]]]:[])],o.metal?{parent:'aux-ear',src:['x1left'],specBasis:'est'}:{parent:'aux-ear',src:['aux','kit']});
    P('aux-ear','אוזן חיבור מאוורר העזר','Aux fan ear',{d:[1,0,0],k:4,basis:'photo'},[[tube('x',0,0,5,1.7,-172,-154,18),'black']],[T(0,232,-44),T(0,160,34),...(o.metal?[T(0,160,-44)]:[])]);
    P('aux-cable','כבל מאוורר העזר','Aux fan cable',{d:[1,0,0],k:5},[[path([[-172,170,-40],[-174,120,-90],[-176,110,-138],[-172,190,-142],[-150,300.6,-142]],1.4,{n:6}),'black']]); }
  if(o.chamberFan!==false){ ctx({asm:'air',step:o.sA||10,src:['kit']}); 
    P('air-duct','תעלת אוורור התא','Chamber air duct',{d:[0,0,-1],k:4},[[rbox(68,156,118,280,-164,-148.4,5,.6,'z').subtract(U(cyl('z',112,236,37,-170,-140,48),rbox(72,152,122,190,-170,-150.4,4,0,'z'))).add(U(tube('z',62,196,4,1.6,-152.4,-148.4,14),tube('z',74,114,4,1.6,-152.4,-148.4,14),tube('z',150,114,4,1.6,-152.4,-148.4,14))),'black']]);
    S('air-duct-screw','בורג תעלת האוורור','Air duct screw','BT2*6',[[62,196],[74,114],[150,114]].map(([x,y])=>[[x,y,-152.4],[0,0,-1]]),{parent:'air-duct'});
    fan('chamber-fan','מאוורר ויסות טמפרטורת התא','Chamber temperature regulator fan',{asm:'air',step:o.sA||10,src:['kit','mc'],d:[0,0,-1],k:10},mat(T(112,236,-164.2),RX(-PI/2)),{size:80,th:14,blades:9,store:st.cfan});
    if(o.filter!==false) P('carbon-filter','מסנן פחם פעיל','Activated carbon air filter',{d:[0,0,-1],k:12},[[rbox(73.4,150.6,123.4,188.6,-163,-150.8,3,.6,'z').subtract(grid('z',82,142,7,130,182,6,4.2,-170,-161,6)),'white'],[U([...Array(7)].map((_,i)=>box(80+i*9.6,83+i*9.6,127,185,-160.9,-151.5))).intersect(grid('z',82,142,7,130,182,6,4.1,-161,-150,6)),'foam']]);
    if(o.hepa){ ctx({asm:'air',step:o.sA||10,src:['x1ep','x1efaq']}); P('hepa-filter','מסנן HEPA H12','H12 HEPA filter',{d:[0,0,1],k:6},[[rbox(73,151,196,276,-147.9,-141,2,.4,'z').subtract(rbox(77,147,200,272,-150,-140,1,0,'z')),'white'],[U([...Array(18)].map((_,i)=>box(77.6+i*3.86,79.2+i*3.86,200.4,271.6,-147,-142)))
      ,'label']]);
      P('pre-filter','מסנן מקדים G3','G3 pre-filter',{d:[0,0,1],k:12},[[rbox(74,150,197,275,-140.9,-138.6,2,.3,'z'),'foam']]);
      P('filter-frame','מסגרת המסננים','Filter frame',{d:[0,0,1],k:16,basis:'est'},[[rbox(70,154,193,279,-138.5,-135.6,3,.6,'z').subtract(U(grid('z',82,142,7,206,266,7,4.3,-145,-130,6))),'black']]); } }
  if(o.heater){ ctx({asm:'air',step:o.sA||10,src:['x1efaq','x1ep'],store:st.heater}); const D=[1,0,.1];
    P('heater-housing','יחידת חימום התא: מעטפת','Chamber heating module housing',{d:D,k:20,basis:'est',note:'במקור כתוב שהיחידה מותקנת במפעל ושהיא של 380W; המיקום והצורה הם הערכה'},[[rbox(153,177,104,226,-62,34,4,.8,'x').subtract(U(rbox(155,180,106,224,-60,32,3,0,'x'),slots('x',-14,112,9,4,70,6.4,150,160,true),slots('x',-14,190,5,4,70,6.4,150,160,true))),'black']]);
    P('heater-ptc','גוף חימום 380W','380 W heating element',{d:D,k:26,basis:'est'},[[box(160,172,112,170,-52,24).subtract(U([...Array(18)].map((_,i)=>box(158,174,115,167,-50.4+i*4.1,-47.6+i*4.1)))),'alu'],[box(160,172,109.4,111.9,-52,24).add(box(160,172,170.1,172.6,-52,24)),'ceramic']]);
    fan('heater-fan','מאוורר יחידת החימום','Heating module fan',{asm:'air',step:o.sA||10,src:['x1efaq'],basis:'est',d:D,k:30},mat(T(161,199,-38),RZ(-PI/2)),{size:40,th:10});
    P('heater-fuse','נתיך תרמי','Thermal cut-off',{d:D,k:28,basis:'est'},[[cyl('z',166,177,3,-10,6,14,.6),'white']]);
    P('heater-sensor','חיישן טמפרטורת התא','Chamber temperature sensor',{d:D,k:27},[[cyl('x',216,14,2.4,156,168,12,.8),'copper']]);
    P('heater-back','גב יחידת החימום','Heating module back plate',{d:D,k:36,basis:'est'},[[rbox(177.1,178.3,104,226,-62,34,4,.1,'x'),'zinc']]);
    P('heater-wires','כבלי יחידת החימום','Heating module cable',{d:D,k:24,basis:'est'},[[path([[168,112,-56],[172,98,-70],[174,92,-120],[170,96,-141],[160,120,-143]],1.9,{n:8}),'red'],[path([[164,112,-56],[168,95,-72],[170,88,-120],[165,92,-141],[154,120,-143]],1.9,{n:8}),'black']]);
    S('heater-screw','בורג יחידת החימום','Heating module screw','M3*6',[[110,-56],[110,28],[220,-56],[220,28]].map(([y,z])=>[[178.3,y,z],[1,0,0]]),{parent:'heater-back',basis:'est'}); }
}
export function shell(o={}){
  const st=o.store||{}, mP=o.panelMat||'black', full=o.panels!==false;
  asm('panels','פאנלים, דלת וכיסויים'); ctx({asm:'panels',step:o.sP||12,src:['left','kit']});
  if(full){
    const ro=rect(-194.5,194.5,-194.5,194.5,27,40), ri=ro.offset(-(o.metal?1.6:2.6));
    const Wd=o.metal?1.6:2.6; const side=(s)=>{ const clip=s<0?rect(-200,-166,-200,200):rect(166,200,-200,200), core=ro.subtract(ri).intersect(clip); let g=ext('y',core.intersect(rect(-200,200,-192.8,200)),7,452).subtract(rbox(s<0?-200:170,s<0?-170:200,3,20.4,-50,50,4,0,'x'));
      const X=(a,b)=>[Math.min(s*a,s*b),Math.max(s*a,s*b)]; const ribs=U([-120,-60,0,60,120].map(z=>box(...X(190.4,192.2),44,312,z-.8,z+.8)),[90,160,230].map(y=>box(...X(190.4,192.2),y-.8,y+.8,-150,150)));
      if(o.metal) g=g.add(box(...X(186.2,193.2),37,39,-150,150)).add(box(...X(180,193.4),449.6,452,-170,146)); else g=g.add(ribs).add(box(...X(180,191),449.6,452,-170,146)); if(o.sideVent) g=g.subtract(slots('x',-60,300,8,3,40,7,...X(185,200),false)); return g; };
    const mt=!!o.metal; const nm=o.metal?['פאנל אלומיניום שמאלי','פאנל אלומיניום ימני','aluminium']:['פאנל פלסטיק שמאלי','פאנל פלסטיק ימני','plastic'];
    P('panel-left',nm[0],`Left ${nm[2]} panel`,{d:[-1,0,0],k:20,store:st.panel},[side(-1),mP]);
    P('panel-right',nm[1],`Right ${nm[2]} panel`,{d:[1,0,0],k:20,store:st.panel},[side(1),mP]);
    if(mt){ // the X1 Carbon guide: 4 on the front pillar, 4 at the rear, 1 on the upper beam, 2 different ones at the bottom
      const HM=(s)=>[[s*182,330,165],[s*182,250,165],[s*182,150,165],[s*182,70,165],[s*182,360,-165],[s*182,270,-165],[s*182,180,-165],[s*182,90,-165],[s*176,404,0]].map(p=>[p,[-s,0,0]]);
      S('panel-screw','בורג פאנל צד','Side panel screw','M3*4',[...HM(-1),...HM(1)],{parent:'panel-left',src:['x1left'],specBasis:'est',note:'בכל צד 4 בעמוד הקדמי, 4 מאחור ואחד בקורה העליונה, לפי המדריך של הפאנל השמאלי'});
      S('panel-bottom-screw','בורג תחתון של פאנל צד','Side panel bottom screw','M3*6',[-1,1].flatMap(s=>[-60,60].map(z=>[[s*180,42,z],[-s,0,0]])),{parent:'panel-left',src:['x1left'],specBasis:'est',note:'שני ברגים שונים מהאחרים'});
      P('panel-foam','פס ספוג לפאנל','Panel foam strip',{d:[0,0,0],k:0,src:['x1epw']},[[box(-1.2,1.2,-9,9,-110,110),'foam']],[T(-187.4,232,0),T(187.4,232,0)].map((m,i)=>i?m:m));
    } else {
    const H12=(s)=>[[s*176,404,-120],[s*176,404,0],[s*176,404,110],[s*182,330,165],[s*182,250,165],[s*182,150,165],[s*182,70,165],[s*176,328,40],[s*182,280,-165],[s*182,100,-165],[s*180,42,-60],[s*180,42,60]].map(p=>[p,[-s,0,0]]);
    S('panel-screw','בורג פאנל צד','Side panel screw','BT3*6',[...H12(-1),...H12(1)],{parent:'panel-left',note:'12 ברגים בכל פאנל',d:undefined});
    S('panel-rear-screw','בורג אחורי של פאנל צד','Side panel rear screw','ST3*4.5',[-1,1].flatMap(s=>[70,170,270,370].map(y=>[[s*176,y,-192.8],[0,0,-1]])),{parent:'panel-left',head:'pan'});
    S('panel-top-screw','בורג עליון של פאנל צד','Side panel top screw','ST2*3.5',[-1,1].flatMap(s=>[-150,-55,40,136].map(z=>[[s*184,452,z],[0,1,0]])),{parent:'panel-left',head:'flat'});
    }
  }
  // rear panel
  ctx({asm:'panels',step:o.sP||12,src:['rear','kit']});
  let rp=rbox(-172,172,38,o.panels===false?338:446,-190.6,-189.4,5,0,'z').subtract(U(rbox(-109,-50,196,288,-195,-185,6,0,'z'),grid('z',-166,-124,9,196,296,20,2,-195,-185,8),rbox(135,167,51,111,-195,-185,1,0,'z'),rbox(38,62,277,299,-195,-185,2,0,'z'),
    ...(o.chamberFan!==false?[grid('z',78,146,12,202,270,12,2.2,-195,-185,8)]:[]))).add(rbox(-60,54,296,336,-191.6,-190.5,5,.4,'z').subtract(rbox(-57,51,299,333,-193,-190,4,0,'z')));
  if(o.panels!==false) rp=rp.subtract(U(rbox(-180,-150,346,394,-195,-180,2,0,'z'),rbox(150,180,346,394,-195,-180,2,0,'z')));
  P('rear-panel','פאנל אחורי ממתכת','Metal rear panel',{d:[0,0,-1],k:22,store:st.rear},[rp,o.rearMat||'black']);
  S('rear-screw-c','בורג פאנל אחורי ST3','Rear panel screw C','ST3*4.5',[[-166,o.panels===false?332:440],[166,o.panels===false?332:440],[-168,186],[168,186],[-166,46],[166,46],[0,46],[-20,322],[14,322]].map(([x,y])=>[[x,y,-190.6],[0,0,-1]]),{parent:'rear-panel',head:'pan'});
  S('rear-screw-a','בורג פאנל אחורי BT3','Rear panel screw A','BT3*5',[[-80,293],[-80,190.6],[151,120],[60,318]].map(([x,y])=>[[x,y,-190.6],[0,0,-1]]),{parent:'rear-panel',head:'pan'});
  S('rear-screw-b','בורג פאנל אחורי M3','Rear panel screw B','M3*4.5',[[[-3,316,-190.6],[0,0,-1]]],{parent:'rear-panel',head:'pan'});
  // purge chute and wiper
  ctx({asm:'panels',step:o.sC||10,src:['chute','gloss']});
  const co=(g)=>H(rbox(-108+g,-51-g,300,333+g*3,-156+g,-116-g,4,0),rbox(-108+g,-51-g,199+g,285-g,-189.2-g*2,-186,4,0,'z')).subtract(box(-200,200,190,400,-300,-189.2-g*3));
  P('chute','תעלת פסולת הפילמנט','Excess chute',{d:[0,1,.6],k:6,store:st.chute},[co(0).subtract(co(1.8)),'clear']);
  S('chute-screw','בורג תעלת הפסולת','Excess chute screw','BT2*8',[[[-111,300,-143.6],[0,0,1]],[[-48,300,-143.6],[0,0,1]]],{parent:'chute',specBasis:'est',src:['chute','chain']});
  P('chute-ear','אוזן התעלה','Chute ear',{d:[0,1,.6],k:5,basis:'photo'},[[rbox(-3.4,3.4,-6,6,-145.8,-143.6,1.6,.2,'z').subtract(cyl('z',0,0,1.1,-160,-140,10)),'clear']],[T(-111,300,0),T(-48,300,0)]);
  S('nozzle-wiper-screw','בורג המנגב','Nozzle wiper screw','BT2*5',[[[-43,331,-148],[0,1,0]],[[-31,331,-148],[0,1,0]]],{parent:'nozzle-wiper',src:['acc'],specBasis:'est'});
  P('nozzle-wiper','מנגב הנחיר','Nozzle wiper',{d:[0,1,.4],k:10},[[rbox(-46,-28,322,331,-150,-122,2,.4),'black'],[rbox(-41,-33,330.9,337,-146,-126,1.4,.5),'white']]);
}
export function front(o={}){
  const st=o.store||{}; asm('front','דלת, מסך וחזית'); ctx({asm:'front',step:o.sF||13,src:['kit','xy']});
  const ro=rect(-194.5,194.5,-194.5,194.5,27,40), mF=o.frontMat||o.panelMat||'black';
  const wrap=o.panels===false, fw=wrap?194.4:165.4;
  let fc=wrap?ext('y',ro.subtract(ro.offset(-2.6)).intersect(rect(-200,200,140,200)),393.6,452):rbox(-fw,fw,393.6,452,191.9,194.5,1,.3,'z');
  fc=fc.add(wrap?ext('y',ro.offset(-1).subtract(rect(-170,170,-150,172,12)).intersect(rect(-200,200,150.2,200)),449.6,452):box(-fw,fw,449.6,451.9,172,192.4)).add(box(-160,160,393.7,395.7,184,192.4)).add(U([-150,150].map(x=>box(x-5,x+5,437,449.8,183.6,192))));
  fc=fc.subtract(rbox(-120,-90,430,440,188,200,2,0,'z'));
  P('front-cover','כיסוי קדמי','Front cover',{d:[0,0,1],k:10,store:st.fcover},[fc,mF]);
  S('front-cover-screw','בורג כיסוי קדמי','Front cover screw','ST3*4.5',[[[-150,441,183.6],[0,0,-1]],[[150,441,183.6],[0,0,-1]]],{parent:'front-cover',head:'pan'});
  S('front-cover-inner-screw','בורג פנימי של הכיסוי','Front cover inner screw','BT3*5',[[[0,393.7,188],[0,-1,0]]],{parent:'front-cover'});
  const AT=o.apLeft?(()=>{ const m=T(-182.6,418,38); m.elements.splice(0,12,0,0,1,0,1,0,0,0,0,1,0,0); return m; })():mat(T(-4,418,181.4),RX(-PI/2)), AD=o.apLeft?[.2,1,0]:[0,1,.3], AH=[[-48,-12],[56,-12],[56,12],[-30,12]];
  P('ap-board','לוח ראשי (AP)','AP board',{d:AD,k:5,src:[o.apLeft?'x1ap':'xy'],store:st.ap},pcb(128,34,{conns:[[-46,6,12,6,6],[8,-9,5,12,6],[24,8,8,6,5]],tall:[[-57,0,13,15,7]],chips:[[-20,0,12,12,1.5],[-2,4,8,8,1.3],[38,-4,10,10,1.3]],blacks:[[48,8,16,7,5]],caps:[[14,8,3,5]],holes:AH,fill:26}),[AT]);
  pcbScrews('ap-screw','בורג לוח ה-AP','AP board screw',o.apLeft?'M3*6':'M3*4',{parent:'ap-board',...(o.apLeft?{}:{specBasis:'est'}),src:o.apLeft?['x1ap','acc']:['xy'],head:'pan'},AT,AH);
  if(o.apLeft){
    P('ap-shield','קירור ומיגון ללוח ה-AP','AP board shield',{d:AD,k:8,basis:'photo'},[[rbox(-30,8,2.4,3.6,-13,13,2,.2).add(U([...Array(7)].map((_,i)=>box(-28+i*5.6,-26.6+i*5.6,3.5,8,-12,12)))),'alu']],[AT]);
    P('ap-cover','מכסה לוח ה-AP','AP board cover',{d:[0,1,0],k:16,src:['x1ap'],basis:'doc'},[[rbox(-180,-150,441.4,448.6,-34,108,3,.8).subtract(rbox(-178.4,-148,440,446.8,-32,106,2,0)),'black']]);
    P('usb-retainer','תפס כבל USB-C','USB-C cable retainer',{d:AD,k:9,src:['x1ap']},[[rbox(-4,14,7.4,9,-16,-5,2,.3).subtract(cyl('y',-1,-12.6,1.6,0,20,10)),'zinc']],[AT]);
    S('usb-retainer-screw','בורג תפס ה-USB','Cable retainer screw','M3*6',loc(AT,[[[-1,9,-12.6],[0,1,0]]]),{parent:'usb-retainer',src:['x1ap','x1eap']});
  }
  if(o.lan){ ctx({asm:'front',step:o.sF||13,src:['x1eap','x1ep','x1efaq']}); const LT=T(-182.6,418,-84); LT.elements.splice(0,12,0,0,1,0,1,0,0,0,0,1,0,0); const LH=[[-26,12],[26,-12]];
    P('lan-board','לוח ממשק רשת','Network interface board',{d:[.2,1,-.1],k:5},[...pcb(62,34,{tall:[[-22,-4,16,16,13.4]],conns:[[20,-10,8,5,4]],chips:[[2,-4,7,7,1.2],[14,6,5,5,1]],holes:LH,fill:16}),[rbox(-3,3,1.6,5,7,12,.6,0).add(rbox(9,15,1.6,5,7,12,.6,0)),'dark']],[LT]);
    P('lan-switch','מתג ניתוק רשת','Network kill switch',{d:[.2,1,-.1],k:9},[[rbox(-1.4,1.4,5.1,8,8,11,.5,.2),'white']],[mat(LT),mat(LT,T(12,0,0))]);
    P('lan-shield','מגן לוח הרשת','Network interface board shielding sheet',{d:[.2,1,-.1],k:12},[[rbox(-29,29,16.4,17.2,-15,15,2,.1).subtract(U(rbox(-5,17,10,20,5,14,1,0),cyl('y',26,-12,3,10,20,14),cyl('y',-26,12,3,10,20,14))),'zinc']],[LT]);
    S('lan-screw','בורג לוח הרשת','Network interface board screw','M2*5',loc(LT,LH.map(([a,b])=>[[a,1.6,b],[0,1,0]])),{parent:'lan-board'});
    P('lan-cable','כבל לוח הרשת','Network interface board cable',{d:[.2,1,0],k:10},[[path([[-176,408,-60],[-172,404,-46],[-172,403,-30],[-177,408,-12]],1.2,{n:6}),'black']]);
    ctx({asm:'front',step:o.sF||13,src:['kit','xy']}); }
  P('sd-card','כרטיס microSD','microSD card',{d:[0,1,0],k:14,src:['gloss']},[[rbox(-12,-1,434,449,176.4,177.4,1,.1,'z'),'dark']]);
  P('wifi-antenna','אנטנת WiFi','WiFi antenna',{d:[0,1,.4],k:12,src:['xy'],basis:'doc'},[[rbox(96,140,424,434,188.6,189.4,1,.1,'z').add(path([[100,428,188.4],[80,420,186],[60,424,180],[42,426,178]],.7,{n:6})),'black']]);
  if(o.touch){ // 5-inch touch screen on a tilting mount
    const m=[mat(T(-94,o.sy||449,203),RX(-.3))]; ctx({asm:'front',step:o.sF||13,src:o.touchSrc||['gloss'],store:st.screen});
    P('screen-shell','מעטפת המסך','Touchscreen housing',{d:[-.3,.6,1],k:16},[[soft('z',rect(-66,66,-40,40,7,24),-14,0,5,0).subtract(ext('z',rect(-63.6,63.6,-37.6,37.6,5),-10,1)),'black']],m);
    P('screen-lcd','תצוגת 5 אינץ׳','5-inch display',{d:[-.3,.6,1],k:18},[[box(-58,58,-33,33,-5,-1.5),'dark']],m);
    P('screen-glass','זכוכית המסך','Screen glass',{d:[-.3,.6,1],k:20},[[ext('z',rect(-66,66,-40,40,7,24),.05,1.2),'glass'],[U(...[22,11,0,-11,-22].map(y=>rbox(-55,-49,y-3,y+3,1.25,1.35,1.2,0,'z'))),'uigrey'],[tube('z',-8,2,17,14.6,1.25,1.35,48).add(rbox(26,50,-22,-14,1.25,1.35,2,0,'z')),'uigreen'],[U(box(-17,1,0,4,1.25,1.35),...[20,12,4,-4].map(y=>box(26,50,y-1.2,y+1.2,1.25,1.35)),box(-26,10,-25,-22.6,1.25,1.35)),'label']],m);
    P('screen-board','לוח המסך','Screen board',{d:[-.3,.6,1],k:17,basis:'photo'},pcb(70,44,{chips:[[0,0,12,12,1.2]],conns:[[-24,10,10,5,3]],fill:10}).map(([g,q])=>[g.rotate([90,0,0]).translate([0,0,-6]),q]),m);
    P('screen-mount','ציר המסך','Screen mount',{d:[0,.4,1],k:14,basis:'photo'},[[rbox(-114,-74,414,440,194.6,197,3,.4,'z').add(cyl('x',440,196,5,-110,-78,20)),'black']]);
    S('screen-screw','בורג מעטפת המסך','Screen housing screw','M2*5',loc(m[0],[[-56,-30],[56,-30],[-56,30],[56,30]].map(([x,y])=>[[x,y,-13.6],[0,0,-1]])),{parent:'screen-shell',basis:'photo',specBasis:'est',qtyBasis:'est'});
  } else { // 2.7-inch screen with keys
    const m=[mat(T(-94,446,199.4),RX(-.2))]; ctx({asm:'front',step:o.sF||13,src:['intro','xy','kit'],store:st.screen});
    const flat=(L)=>L.map(([g,q])=>[g.rotate([90,0,0]).translate([0,0,.8]),q]);
    P('screen-shell','מעטפת המסך','Screen housing',{d:[-.3,.4,1],k:16},[[soft('z',rect(-70,70,-19,19,7,24),-3,9,0,2.4).subtract(U(ext('z',rect(-67,67,-16,16,5),-5,6.8),ext('z',rect(-63,20,-13.6,13.6,2),5,20),cyl('z',42,0,12.6,5,20,40),cyl('z',61.5,8.4,3.6,5,20,20),cyl('z',61.5,-8.4,3.6,5,20,20))),'graphite']],m);
    P('screen-lcd','תצוגת 2.7 אינץ׳','2.7-inch display',{d:[-.3,.4,1],k:14},[[box(-64.6,21.6,-15,15,3.6,6.7),'dark'],[ext('z',rect(-62.6,19.6,-13.2,13.2,2),6.75,8.9),'glass'],[U(...[7,0,-7].map(y=>box(-59,-55,y-2,y+2,8.95,9.05)),...[8,2.6].flatMap(y=>[box(-50,-34,y-1,y+1,8.95,9.05),box(-26,-8,y-1,y+1,8.95,9.05)]),box(-50,-20,-4.6,-2.8,8.95,9.05),box(-50,6,-9.4,-7.4,8.95,9.05)),'label']],m);
    P('screen-board','לוח המסך','Screen board',{d:[-.3,.4,1],k:12},flat(pcb(128,30,{chips:[[-20,0,9,9,1.2],[42,0,6,6,1]],conns:[[-54,-6,8,6,3]],fill:12})),m);
    P('screen-dpad','לחצן ניווט','Navigation key',{d:[-.3,.4,1],k:18,basis:'photo'},[[tube('z',42,0,12.2,6.6,4,9.8,40),'anod']],m);
    P('screen-ok','לחצן אישור','OK key',{d:[-.3,.4,1],k:19,basis:'photo'},[[cyl('z',42,0,6.2,4,10.2,28,.6),'dark']],m);
    P('screen-key','לחצן צד','Side key',{d:[-.3,.4,1],k:18,basis:'photo'},[[cyl('z',61.5,0,3.3,4,9.8,20,.4),'anod']],[8.4,-8.4].map(y=>mat(m[0],T(0,y,0))));
    P('screen-clip','תפס המסך','Screen buckle',{d:[-.3,.4,1],k:11},[[rbox(-30,30,-16,16,-4.8,-3.05,2,.3,'z'),'black']],m);
  }
  P('screen-cable','כבל המסך','Screen connector cable',{d:[0,.5,1],k:8,src:['kit'],basis:'photo'},[[path([[-105,418,196],[-105,417,188],[-90,404,187],[-50,412,180]],1.3,{n:6}),'black']]);
  ctx({asm:'front',step:o.sF||13,src:['cam','gloss']});
  P('camera','מצלמת התא','Chamber camera',{d:[1,.2,-.4],k:4,store:st.cam},[[rbox(-150,-134,384,395,162,178,2,.6).subtract(cyl('z',-142,389.4,3.2,156,166,16)),'black'],[cyl('z',-142,389.4,3.1,161.6,165.9,16,.4),'glass']]);
  P('led-bar','תאורת התא','Chamber LED light',{d:[-1,.1,-.4],k:4,src:['gloss','xy'],store:st.led},[[rbox(140,148,172,330,166,177,2,.5,'y'),'alu'],[rbox(138.4,139.9,176,326,167.4,175.6,1,.2,'y'),'label']]);
  S('led-screw','בורג התאורה','LED bar screw','M2*5',[[[144,325,166],[0,0,-1]],[[144,177,166],[0,0,-1]]],{parent:'led-bar',basis:'photo',specBasis:'est'});
  if(o.panels!==false) P('front-bottom','כיסוי קדמי תחתון','Front bottom cover',{d:[0,-.3,1],k:8,basis:'photo'},[[rbox(-165.4,165.4,7,39.6,191.9,194.5,1,.3,'z').add(U([-120,0,120].map(x=>box(x-6,x+6,24,30,190,192)))),mF]]);
  P('front-sill','סף קדמי','Front sill',{d:[0,-.3,1],k:6,basis:'photo'},[[rbox(-165,165,36.3,40.6,176,o.panels===false?194.4:191.8,2,.8).subtract(rbox(-160,160,34,39,178,191,1,0)),'black']]);
  if(o.door!==false){ ctx({asm:'front',step:o.sF||13,src:['door','kit'],store:st.door});
    const HX=[-152,-130], HY=[52,380], hs=HY.flatMap(y=>HX.map(x=>[x,y]));
    P('door','דלת זכוכית קדמית','Front glass door',{d:[.25,0,1],k:26},[[rbox(-164.6,164.6,41.2,392.8,191.4,195.4,5,.5,'z').subtract(U(hs.map(([x,y])=>cyl('z',x,y,3.4,185,205,18)))),'smoke']]);
    P('door-frame','מסגרת כהה בזכוכית','Door printed border',{d:[.25,0,1],k:24,basis:'photo'},[[rbox(-164.6,164.6,41.2,392.8,191.1,191.35,5,0,'z').subtract(rbox(-146,146,62,374,185,200,6,0,'z')),'black']]);
    P('door-pad','כרית סיליקון לדלת','Door silicone pad',{d:[.25,0,1],k:28},[[tube('z',0,0,3.3,1.6,191.5,196.2,18).add(tube('z',0,0,5,1.6,195.5,196.6,20)),'rubber']],hs.map(([x,y])=>T(x,y,0)));
    S('door-screw','בורג דלת הזכוכית','Front door screw','M3*3',hs.map(([x,y])=>[[x,y,196.6],[0,0,1]]),{parent:'door',head:'pan',src:['door','kit']});
    P('door-handle','ידית הדלת','Front door handle',{d:[.25,0,1],k:32,basis:'photo'},[[rbox(130,178,207,222.5,199,208,7.4,2,'z').add(rbox(140,160,210,219.6,195.45,200,3,.2,'z')),o.handle||'white']]);
    P('hinge','ציר דלת','Door hinge',{d:[-.2,0,1],k:16,src:['kit']},[[rbox(-164,-124,-8,8,181,184,2,.4,'z').add(cyl('y',-160.4,186.6,2.6,-8,8,18)),'steel'],[rbox(-160,-124,-6,6,187.2,190.9,2,.4,'z').add(tube('y',-160.4,186.6,4.2,2.65,-5,5,18)),'black']],HY.map(y=>T(0,y,0)));
    S('hinge-lower-screw','בורג ציר תחתון','Lower hinge screw','BT3*8',[[[-141,56.4,181],[0,0,-1]],[[-141,47.6,181],[0,0,-1]]],{parent:'hinge',src:['kit']});
    S('hinge-upper-screw','בורג ציר עליון','Upper hinge screw','ST2*3.5',[[[-141,384.4,181],[0,0,-1]],[[-141,375.6,181],[0,0,-1]]],{parent:'hinge',src:['kit']});
    P('door-magnet','מגנט הדלת','Door magnet',{d:[0,0,1],k:14,basis:'photo',src:['kit']},[[rbox(152,161,-10,10,185,189.8,1,.3,'z'),'magnet']],[T(0,120,0),T(0,300,0)]);
    P('door-seal','גומיית הדלת','Front door rubber strip',{d:[0,0,1],k:18,src:['kit']},[[ext('z',rect(-163,163,42.6,391.4,6).subtract(rect(-160,160,45.6,388.4,4)),189.9,191.05),'rubber']]);
    ctx({asm:'front',step:o.sG||14,src:['kit'],store:st.glass});
    P('top-glass','מכסה זכוכית עליון','Glass cover plate',{d:[0,1,0],k:26},[[rbox(-176,176,452.3,456.3,-186,168,10,.5),'smoke']]);
    P('top-glass-frame','מסגרת המכסה העליון','Top cover printed border',{d:[0,1,0],k:24,basis:'photo'},[[rbox(-176,176,452.02,452.27,-186,168,10,0).subtract(rbox(-160,160,450,455,-170,154,8,0)),'black']]);
    P('top-glass-handle','ידית המכסה העליון','Top cover handle',{d:[0,1,0],k:30,basis:'photo'},[[rbox(-19,19,458.4,467,148,162,6.8,1.6).add(rbox(-9,9,456.35,459,150,160,3,.2)),'white']]);
  }
}
export function lines(o={}){
  const st=o.store||{}; asm('lines','כבלים וצינורות'); ctx({asm:'lines',step:o.sL||11,src:['xy','chain']});
  P('head-cable','כבל ראש ההדפסה','Toolhead cable',{d:[0,1,0],k:4,store:st.hcable},[[path([[10,420,-2],[10,428,-8],[30,432,-60],[60,431,-120],[44,424,-160],[20,400,-172],[-40,342,-176],[-110,312,-176],[-124,296,-170]],2.6,{n:8}),'black']]);
  if(o.chain) { const R=20,L1=100,L2=PI*R,L3=70,N=15, link=(i)=>{ const d=i/(N-1)*(L1+L2+L3); let p,q; if(d<L1){p=[96,430,-166+d];q=0;} else if(d<L1+L2){const a=(d-L1)/R; p=[96-R*(1-Math.cos(a)),430,-66+R*Math.sin(a)]; q=-a;} else {const t=d-L1-L2; p=[56-t*.42,430,-66-t*.9+0]; q=.43;} return mat(T(...p),RY(q)); };
    P('cable-chain','חוליה בשרשרת הכבלים','Cable chain link',{d:[0,1,0],k:8},[[rbox(-6,6,-5.4,5.4,-7.4,7.4,1.4,.4,'z').subtract(rbox(-4.4,4.4,-3.6,3.6,-9,9,1,0,'z')),'black']],[...Array(N)].map((_,i)=>link(i)));
    P('chain-base','בסיס שרשרת הכבלים','Cable chain base',{d:[0,1,-.5],k:6},[[rbox(84,108,421,436,-180,-173,2,.5),'black']]);
    S('chain-screw','בורג שרשרת הכבלים','Cable chain screw','BT2*8',[[[96,436,-176.4],[0,1,0]]],{parent:'chain-base',src:['chain','kit']}); }
  P('ptfe-main','צינור PTFE לראש','PTFE tube to toolhead',{d:[0,1,0],k:12,store:st.ptfe},[[path([[-4,392,53],[-4,428,53],[-14,441,16],[-34,441,-70],[-36,425,-150],[-30,404,-178.4],[-30,390,-192]],2,{n:8}),'ptfe']]);
  P('tube-anchor','מחבר צינור אחורי','PTFE tube coupler',{d:[0,1,-1],k:10,src:['rear','intro']},[[rbox(-42,-18,376,404,-194.6,-186.5,3,.6,'z').subtract(cyl('z',-30,390,2.2,-200,-180,14)),'black'],[tube('z',-30,390,5,2.2,-198,-194.65,20),'blue']]);
  P('tube-clip','תפס צינור','PTFE tube clip',{d:[0,1,0],k:14,src:['chain']},[[tube('y',0,0,4.2,2.15,-3,3,16),'black']],[mat(T(-35.4,433.6,-120),RX(1.2)),mat(T(-27,441,-10),RX(1.45),RZ(.2)),mat(T(-4,420,53))]);
  P('mc-ap-cable','כבל MC-AP','MC-AP cable',{d:[-.4,1,0],k:16,src:['xy']},[[path([[-130,298,-160],[-150,318,-172],[-184,342,-150],[-184.6,391,-100],[-184.6,391,90],[-182,391,150],[-150,406,176],[-60,402,176]],1.8,{n:6}),'black']]);
  P('camera-cable','כבל שטוח של המצלמה','Camera flex cable',{d:[0,.6,1],k:18,src:['cam','xy']},[[path([[-136,390,178],[-120,396,179],[-90,398,178.4],[-56,410,177]],.8,{n:6}),'orange']]);
  P('led-cable','כבל התאורה','LED light cable',{d:[.4,.6,1],k:18,src:['xy']},[[path([[144,331,172],[148,350,176.6],[140,392,178],[90,399.4,178],[30,406,177]],.8,{n:6}),'red']]);
  if(o.buffer){ ctx({asm:'lines',step:o.sB||16,src:['amsf'],store:st.buffer});
    const B=T(0,318,-191.8); const at=[B];
    P('buffer-base','מאגר פילמנט: בסיס','Filament buffer base',{d:[0,0,-1],k:20,basis:'photo'},[[rbox(-52,46,-28,26,-14,0,5,.8,'z').subtract(U(rbox(-50,44,-26,24,-16,-2,4,0,'z'),rbox(-60,-48,2,12,-11,-4,1,0,'x'))),'black']],at);
    P('buffer-slider','מחליק המאגר','Buffer slider',{d:[0,0,-1],k:22,basis:'photo'},[[rbox(-8,16,-12,14,-12,-3,2,.5,'z').subtract(cyl('x',7,-7.6,2.1,-20,30,12)),'body']],at);
    P('buffer-spring','קפיץ המאגר','Buffer spring',{d:[0,0,-1],k:23,basis:'est'},[[spring('x',-6,-8,3.6,.5,16.4,43,8),'steel']],at);
    P('buffer-board','לוח חיישני המאגר','Buffer connection board',{d:[0,0,-1],k:21,basis:'doc'},pcb(40,14,{conns:[[-12,0,10,6,4]],chips:[[4,0,4,4,1]],fill:5}).map(([g,m])=>[g.rotate([-90,0,0]).translate([-22,-17,-2.2]),m]),at);
    P('buffer-cover','מכסה המאגר','Buffer cover',{d:[0,0,-1],k:28,basis:'photo'},[[rbox(-52,46,-28,26,-17,-14.1,5,1,'z').subtract(rbox(-20,30,-4,8,-20,-10,3,0,'z')),'black']],at);
    S('buffer-screw','בורג המאגר','Buffer screw','BT2*8',[[-46,-22],[40,-22],[-46,20],[40,20]].map(([a,b])=>[[a,318+b,-208.8],[0,0,-1]]),{parent:'buffer-cover',basis:'photo',specBasis:'est',qtyBasis:'est'});
    P('ams-cable','כבל AMS','Bambu Bus cable',{d:[0,.3,-1],k:30},[[path([[-124,o.amsY+62,-150],[-128,o.amsY+20,-206],[-152,400,-212],[-156,300,-204],[-150,196,-204],[-110,170,-206],[10,190,-206],[46,240,-206],[50,276,-202],[50,290,-190]],2.6,{n:8}),'black']]);
    P('ptfe-buffer','צינור מהמאגר למדפסת','PTFE tube, buffer to printer',{d:[0,.3,-1],k:31},[[path([[-52,325,-199.4],[-76,330,-204],[-84,360,-208],[-58,386,-206],[-30,390,-203],[-30,390,-198.2]],2,{n:8}),'ptfe']]);
    P('ptfe-ams','צינור מה-AMS למאגר','PTFE tube, AMS to buffer',{d:[0,.3,-1],k:31},[[path([[95,o.amsY+63,-150],[100,o.amsY+56,-196],[118,430,-214],[104,350,-212],[74,326,-204],[47,325,-199.4]],2,{n:8}),'ptfe']]); }
  if(o.spool){ ctx({asm:'lines',step:o.sB||16,src:['kit'],store:st.spool});
    P('spool-holder','מחזיק גליל','Spool holder',{d:[0,0,-1],k:24},[[rbox(-27,21,300,332,-196,-191.7,4,.6,'z').add(H(cyl('z',-3,318,12,-198,-196,28),cyl('z',-3,318,10,-268,-262,28))).add(cyl('z',-3,320,17,-272,-267.9,32,.8)),'black']]);
    S('spool-screw','בורג מחזיק הגליל','Spool holder screw','ST3*8',[[[-22,316,-196],[0,0,-1]],[[16,316,-196],[0,0,-1]]],{parent:'spool-holder',src:['kit']}); }
}
