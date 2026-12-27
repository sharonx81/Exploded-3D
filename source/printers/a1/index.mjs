// Bambu Lab A1 Combo (with AMS lite). Shared functions in shared/aseries.mjs; the A1's own numbers are here.
import { sources,P,S,ctx } from '../../engine/reg.mjs';
import { aSeries, combWiper } from '../../shared/aseries.mjs';
import { box,rbox,cyl,U,CrossSection } from '../../engine/lib.mjs';
const W='https://wiki.bambulab.com/en/', A=W+'a1/maintenance/';
sources({
  gloss:[W+'a1/manual/glossary','מילון הרכיבים של A1'], intro:[W+'a1/manual/intro-a1','מבוא ל-A1'], unbox:[W+'a1/manual/unboxing-a1-combo','מדריך פתיחת האריזה של A1 Combo'],
  xax:[A+'x-axis','מדריך ציר X של A1'], zax:[A+'z-axis','מדריך ציר Z של A1'], bot:[A+'bottom-base','מדריך מארז הבסיס של A1'], yax:[A+'y-axis','מדריך ציר Y של A1'],
  ycomp:[A+'guide-for-Replacing-y-axis-components','מדריך החלפת רכיבי ציר Y'], lead:[A+'a1-z-axis-leadscrew-kit-replacement-guides','מדריך בורגי ההנעה'], zmot:[A+'z-motor-replacement-guide','מדריך מנוע Z'],
  ymot:[A+'y-motor-replacement-guide','מדריך מנוע Y'], ybelt:[A+'a1-y-belt-replacement-guide','מדריך רצועת Y'], psu:[A+'power-supply-replacement-guide','מדריך ספק הכוח'], ac:[A+'ac-board-replacement','מדריך לוח המתח'],
  mb:[A+'mainboard-replacement-guide','מדריך לוח האם'], bed:[A+'heatbed','מדריך המיטה המחוממת'], screen:[A+'touchscreen-replacement-guide','מדריך מסך המגע'], kit:[W+'parts-acc/screw-kit-a1','ערכת הברגים של A1'],
  head:[W+'a1-mini/maintenance/toolhead','מדריך ראש ההדפסה (סדרת A1)'], extr:[W+'a1-mini/maintenance/a1-extruder','מדריך האקסטרודר (סדרת A1)'],
  amsc:[W+'ams/maintenance/ams-lite-com','מדריך הפירוק של AMS lite'], amsb:[W+'ams/maintenance/ams-lite-body','מדריך גוף ה-AMS lite'], amsf:[W+'ams/maintenance/ams-lite-feeder','מדריך המזין של AMS lite'], amsn:[W+'ams/maintenance/ams-lite-filament-funnel','מדריך יחידת המשפך'], claw:[W+'ams-lite/squeaky-spool-claw','מדריך תופסן הגליל'],
});
const est={specBasis:'est'};
const b63={spec:'M3*10',o:{code:'B0063',...est,note:'המדריך נותן קוד בורג בלי מידה'}};
const px=(a)=>a.map(([x,y])=>[152-(x-10)*.447,-114+(y-215)*.447]);
const G={
  out:192.5,cw:55,cz:[-108,-64],top:402,H:430,xb:262,xdz:12,zr:-45,XA:350,
  mot:[105,-132],tongue:[-46,67,62],
  st:{beam:1,col:2,slider:2,zdrive:3,plates:4,top:4,feet:9,x:10},
  src:{frame:['zax'],lead:['lead','zax'],intro:['intro'],xaxis:['xax'],feet:['bot']},
  xMount:b63, zMotorScrew:{code:'B0010',src:['zmot']}, zTensScrew:{code:'B00243'}, zAdjScrew:{code:'B00214'}, reinfScrew:{code:'B0023'}, colScrew:{code:'B00299'}, plateScrew:{code:'B00269'}, reinfBottom:{code:'B00270',m:'zinc'},
  b63, xym:{spec:'M3*6',o:{code:'B0011',...est,note:'המדריך נותן קוד בורג בלי מידה'}},
  y:{cx:5,z0:-148,z1:165,sz0:-151,sz1:172,zm:-174,zt:181,zb:20,sw:71,sd:40,mids:[-112,-90,-38,17],ends:[-143,160],st:{rail:5,belt:6},src:{y:['yax'],ymot:['ymot','yax'],ybelt:['ybelt']},
    o:{mid:{code:'B00235',note:'במדריכים מופיעות שתי מידות סמוכות לאותו מקום'},end:{},tension:{code:'B0039',...est},bearing:{code:'B00250',...est},adjust:{code:'B00267',...est},plate:{code:'B0023'}}},
  bed:{w:128.5,d:128.5,cz:20,px:79,pz:28,st:{bed:14},src:{bed:['bed'],plate:['gloss','intro']},o:{note:'כל בורג עובר דרך שרוול סיליקון'},wiper:(b)=>combWiper(b,-105,-70)},
  base:{hx:152,z0:-205,z1:205,chan:0,st:{base:7,bottom:9},src:{base:['bot'],bottom:['bot']},
    rearScrews:px([[33,35],[350,53],[665,35],[29,204],[350,190],[669,207]]), frontScrews:px([[28,352],[178,362],[477,362],[669,354],[209,638],[443,638],[31,908],[242,913],[454,913],[664,908]]),
    tongueCut:[-47,68,63], frameScrews:[[-60,-104,36.4],[70,-104,36.4],[115,-64,40],[-115,-64,40]], ribs:[[-151,-80,-60,-58],[100,151,-52,-50],[-151,-80,188,190],[100,151,-150,-148]],
    feet:{base:[[121.6,-179,45],[-121.6,-179,-45],[122.9,169,-45],[-121.6,169,45]]}, well:[76,132,-40,82], vents:[[-74+0,-15,112,140],[74,132,112,140]].map(([a,b,c,d])=>[a===-74?-132:a,b===-15?-74:b,c,d]), bedCable:-77,rearRight:28,bump:[83.4,127,-160,-110,58],
    cuts:[rbox(-127,-97,10,30,-215,-195,2,0,'z'),rbox(-95,-81,10,30,-215,-195,1,0,'z'),...[48,85].map(x=>box(x-6.8,x+6.8,15,25,-215,-195)),cyl('x',45,120,7.3,140,160,24),box(92,108,15,17,190,210),cyl('x',26,-9,9.2,140,160,24)],
    o:{frame:{code:'B00235'},cover:{code:'B0022'},buckle:{code:'B00240'}}},
  elec:{st:{elec:7,screen:8},src:{psu:['psu'],ac:['ac'],mb:['mb'],screen:['screen']},psuNote:'בתמונת המדריך נראה דגם MORNSUN LM150',
    psu:[-101.6,34.8,100],ac:[-104,30,-18],inlet:[-112,20],mb:[118,32,120,62,146],mbs:{spec:'BT3*8',o:{code:'B0018',...est,note:'המדריך נותן קוד בורג בלי מידה'}},hsx:57,ams:[68,20,72],sockets:[48,85],ant:[149,28,20],
    screen:[194,82,140,.61,90,72],arm:[152,45,120],hinge:{spec:'M3*6',o:{code:'B0026',...est}},o:{psu:{code:'B0020',...est},ac:{code:'B0022'},hs2:{code:'B00222',m:'zinc'}}},
  x:{a0:-205,a1:183,r0:-195,r1:178,xi:-187,xm:217,h:-20,cov:[193.8,247,36,-108],ec:14,name:'A1',pitch:25,st:{beam:10,xmotor:11},src:{x:['xax'],xm:['xax'],purge:['xax','gloss']},cs:{spec:'M3*8',o:{code:'B00268',...est}},rs:{spec:'M3*5',o:{code:'B0035',...est}},
    o:{idler:{code:'B00213'},weight:{...est},holder:{code:'B0022'},purge:{}}},
  headSt:{head:12,ext:13,cover:14}, amsSt:{ams:15,feeder:16,spool:17},
  cable:{st:{cable:18},src:{cable:['unbox','gloss'],bedcable:['bed']},dz:12,loop:575,exit:[151,26,-9],braid:[[224,160,-10],[222,90,-20],[200,44,-14],[170,28,-10]],ptfe:[580,700],ptfeTop:600,
    bed0:[-72,-6,-116],bedPath:[[-72,76,-123],[-72,76,-140],[-72,72,-168],[-72,58,-184],[-72,40,-184],[-72,30,-184]],
    wires:[['y-motor-cable','כבל מנוע Y','Y motor cable',[[-42,26,-151.6],[-54,24,-152],[-60,27,-140],[-60,27,-60],[-56,26,0],[-50,14,24],[-50,8.6,62],[-20,7.6,76],[40,7.6,78],[80,14,72],[92,24,68]],1.6,'wire'],['z-motor-cable','כבל מנוע Z','Z motor cable',[[105,50,-158],[118,44,-159],[131,32,-150],[131,28,-110],[128,28,-50],[112,24,40],[94,24,98]],1.6,'wire'],
      ['dc-wire-red','כבל מתח חיובי','24V positive wire',[[-70,20,17],[-62,14,10],[-49.6,12,30],[-49.6,8.4,66],[-20,7.6,84],[40,7.6,86],[76,12,82],[92,24,76]],1.6,'red'],['dc-wire-black','כבל מתח שלילי','24V negative wire',[[-82,20,17],[-70,9,8],[-49.4,8,34],[-49.4,7.4,72],[-20,7.6,92],[40,7.6,94],[74,12,90],[92,24,94]],1.6,'black'],
      ['ac-wire','כבל רשת פנימי','AC supply wire',[[-112,20,-182],[-114,24,-150],[-120,24,-60],[-130,20,-44]],2,'blue'],['ac-psu-wire','כבל מלוח המתח לספק','AC board to supply wire',[[-134,18,4],[-134,12,12],[-126,12,16],[-120,20,17]],1.8,'blue'],['ams-board-cable','כבל לוח ה-AMS','AMS board cable',[[68,24,-196],[75,27,-180],[75,27,-120],[75,27,-20],[86,24,60],[96,24,112]],1.6,'black']]},
};
const { M }=aSeries(G);
ctx({asm:'base',step:9,src:['intro']});
P('front-label','תווית ירוקה בחזית','Green front label',{d:[0,0,1],k:34,basis:'photo'},[box(118,126,14,44,205.02,205.4),'green']);
export const meta={ name:'A1', sub:'Combo עם AMS lite', series:'A', first:'y-rail-screw', cut:[.4,.5,.5], view:[-.5,.42,1],
  note:'מחזיק הגליל החיצוני וכרטיס הזיכרון לא נכללים. לראש ההדפסה ול-AMS lite שימשו גם מדריכי A1 mini, כי הם משותפים לסדרה. מוטות ציר Z, פנים המנועים והלוחות מוערכים.' };
export const steps=['','קורת הבסיס והמגפיים','עמודי ציר Z','מנוע ורצועת Z','לוחיות חיזוק וקורה עליונה','מסילת Y','מנוע, רצועה ועגלת Y','מארז הבסיס והאלקטרוניקה','מסך מגע','מכסים תחתונים ורגליות','קורת ציר X','מנוע X, מצלמה ומנגב ניקוי','ראש ההדפסה','אקסטרודר','משטח חימום וכיסויי הראש','גוף ה-AMS lite','מזינים','תופסני גלילים','כבלים וצינורות'];
const TILT=new Set(['ams','feeder','spool']);
export const dir=(it,v)=> TILT.has(it.p.asm)&&it.p.id!=='ams-stand' ? v.transformDirection(it.p.kind==='screw'?M:it.m) : v;
export const layout=[['frame',[0,0,0]],['y',[0,-1,.3]],['base',[0,-1,0]],['elec',[-1,-.55,0]],['bed',[0,-.25,1]],['x',[0,.2,1]],['head',[-1,.35,.3]],['ext',[-1,.95,.2]],['ams',[1,0,0]],['feeder',[.25,1,.1]],['spool',[.1,-.2,1]],['cable',[0,1,-.3]]];
