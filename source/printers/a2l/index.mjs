// Bambu Lab A2L Combo (with AMS lite). Shares functions with the A1 (shared/aseries.mjs); what is its own is in p_low.mjs.
import { sources,P,S,ctx } from '../../engine/reg.mjs';
import { aSeries, combWiper } from '../../shared/aseries.mjs';
import { stad,box,rbox,cyl,U,ext,path,tube,spring,grid,T } from '../../engine/lib.mjs';
import { extraFrame,yaxisL,baseL,elecExtra,xExtra,headExtra } from './p_low.mjs';
const W='https://wiki.bambulab.com/en/', A=W+'a2l/maintenance/replace-';
sources({
  frame:[A+'printer-frame','מדריך השלד של A2L'], zbelt:[A+'z-belt','מדריך רצועת Z של A2L'], bottom:[A+'bottom-cover','מדריך המכסה התחתון של A2L'], y:[A+'y-belt','מדריך ציר Y של A2L'], mb:[A+'mainboard','מדריך לוח האם של A2L'],
  bed:[A+'heatbed-unit','מדריך המיטה המחוממת של A2L'], thb:[A+'toolhead-block','מדריך גוף ראש ההדפסה של A2L'], ext:[A+'extruder-unit','מדריך האקסטרודר של A2L'], xasm:[A+'x-axis-assembly','מדריך ציר X של A2L'], purge:[A+'purge-wiper','מדריך מנגב הניקוי של A2L'],
  blog:['https://blog.bambulab.com/bambu-lab-a2l-creative-playground-extra-large','הבלוג של Bambu Lab על A2L'],
  servo:[A+'extruder-unit','מדריך האקסטרודר של A2L'], cutb:[A+'toolhead-block','מדריך גוף ראש ההדפסה של A2L'], ac:[A+'heatbed-unit','מדריך המיטה המחוממת של A2L'],
  gloss:[W+'a1/manual/glossary','מילון הרכיבים של A1'], intro:[W+'a1/manual/intro-a1','מבוא ל-A1'], unbox:[W+'a1/manual/unboxing-a1-combo','מדריך פתיחת האריזה של A1 Combo'], xax:[W+'a1/maintenance/x-axis','מדריך ציר X של A1'], zax:[W+'a1/maintenance/z-axis','מדריך ציר Z של A1'], lead:[W+'a1/maintenance/a1-z-axis-leadscrew-kit-replacement-guides','מדריך בורגי ההנעה של A1'],
  head:[W+'a1-mini/maintenance/toolhead','מדריך ראש ההדפסה (סדרת A1)'], extr:[W+'a1-mini/maintenance/a1-extruder','מדריך האקסטרודר (סדרת A1)'],
  amsc:[W+'ams/maintenance/ams-lite-com','מדריך הפירוק של AMS lite'], amsb:[W+'ams/maintenance/ams-lite-body','מדריך גוף ה-AMS lite'], amsf:[W+'ams/maintenance/ams-lite-feeder','מדריך המזין של AMS lite'], amsn:[W+'ams/maintenance/ams-lite-filament-funnel','מדריך יחידת המשפך'], claw:[W+'ams-lite/squeaky-spool-claw','מדריך תופסן הגליל'],
});
const e=(n)=>({specBasis:'est',note:n||'המדריך לא נותן מידה'}); const b63={spec:'M3*10',o:e()};
const fx=([x,y])=>[x-400,446-y];
const G={
  out:222,cw:50,cz:[-130,-84],top:486,H:505,xb:300,xdz:-9,zr:-66,XA:408,tall:true,bootH:74,rod:{r:4,R:7.5,at:16.5},
  mot:[125,-146], st:{beam:1,col:2,slider:2,zdrive:3,plates:4,top:4,brace:5,feet:10,x:11},
  src:{frame:['zbelt','frame'],lead:['lead'],intro:['intro'],xaxis:['frame'],feet:['bottom']},
  xMount:{spec:'M3*10',o:e('6 ברגים לפי המדריך, בלי מידה')}, zMotorScrew:{basis:'est'}, zTensScrew:{basis:'est'}, zAdjScrew:{...e('2 ברגים לפי המדריך, בלי מידה')}, colScrew:{},
  extraFrame:(f)=>extraFrame(G,f), b63, xym:{spec:'M3*6',o:e()},
  fnY:yaxisL, fnBase:baseL,
  y:{cx:0,ry:46,z0:-213,z1:214,zm:-239,zt:230,zb:10,mids:[-82,-113,-167,-200],ends:[203,118,34,-50,-185],st:{rail:6,belt:7},src:{y:['y']}},
  bed:{w:168,d:165,cz:10,px:94,pz:37,dy:10,plateMat:'graphite',topFix:'M4*12',round:8,locX:.88,holes:[[94,106],[94,-106],[-94,106],[-94,-106]],bedMat:'black',st:{bed:15},src:{bed:['bed'],plate:['gloss']},o:e('4 ברגים לפי המדריך, בלי מידה'),
    extra:({at,cz,w,d,y3,y4})=>{
      const L=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[a*94,cz+b*106]);
      S('bed-level-screw','בורג פילוס ידני','Manual levelling screw','M4*14',L.map(([x,z])=>[[x,y4,z],[0,1,0]]),{d:[0,1,0],k:18,parent:null,head:'flat',m:'zinc',...e('4 ברגי פילוס ידני מסומנים על המיטה, בלי מידה')});
      P('bed-level-spring','קפיץ פילוס','Levelling spring',{d:[0,1,0],k:4,basis:'est'},[spring('y',0,0,3.6,.5,83.3,y3,1.6),'steel'],L.map(([x,z])=>T(x,0,z)));
      const ln=(a,b,c,f)=>box(a,b,y4,y4+.03,cz+c,cz+f); P('bed-print','הדפס על פני המיטה','Printed marks on the bed',{d:[0,1,0],k:19,basis:'photo'},[U(ln(-84,-30,-106.4,-105.6),ln(30,84,-106.4,-105.6),ln(-84,-30,105.6,106.4),ln(30,84,105.6,106.4),ln(-92,-40,-.4,.4),ln(40,92,-.4,.4),ln(-92.4,-91.6,-30,30),ln(91.6,92.4,-30,30),ln(-18,18,-78,-74),...[...Array(4)].map((_,i)=>ln(-40,40,-68+i*4,-67+i*4)),...[...Array(4)].map((_,i)=>ln(-36,36,46+i*4,47+i*4)),...[...Array(10)].map((_,i)=>ln(-38+i*7.6,-34+i*7.6,-3,3))),'label']);
    },
    wiper:(b)=>{ combWiper(b,-102,-64); ctx({asm:'bed',step:15,src:['bed']}); const {cz,d,y3,y4}=b;
      P('nozzle-wipe-plate','לוחית פלדה לניגוב הנחיר','Nozzle wiping plate',{d:[0,.4,-1],k:18,basis:'photo'},[[rbox(-22,22,y3-4,y4-1.2,cz-d-13,cz-d-.1,1.5,.4),'white'],[rbox(-20,20,y4-1.15,y4+.3,cz-d-12.4,cz-d-1,1.4,.2),'zinc']]);
      S('nozzle-wipe-screw','בורג לוחית הניגוב','Nozzle wiping plate screw','M2.5*6',[-13,13].map(x=>[[x,y4+.3,cz-d-6.8],[0,1,0]]),{parent:'nozzle-wipe-plate',head:'flat',basis:'photo',specBasis:'est'}); }},
  base:{hx:206,z0:-264,z1:264,top:72,mat:'body',st:{base:8,bottom:10},src:{base:['y','frame'],bottom:['bottom']},
    front:[[204,191],[333,189],[468,189],[597,192],[202,386],[599,387],[334,473],[466,473],[201,513],[598,513],[354,288],[449,288]].map(fx), rear:[[-196,-255],[0,-245],[196,-255],[-176,-214],[176,-214]],
    frameScrews:[[136,-84,46],[-136,-84,46]], ribs:[[-203,-91,-52,-50],[-203,-91,222,224],[91,203,-52,-50],[91,203,100,102],[91,203,-219.8,-218]], feet:[[-172,224,-45],[172,224,45],[-47,183,0],[47,183,0]],
    hatch:[-31,31,138,237], hatch2:[140,175,128,175], vents:[[-153,-81,128,218],[84,139,128,218]], fine:[78,124], eye:-27, gland:[-90,38],
    cuts:[rbox(-181,-149,18,42,-275,-255,2,0,'z'),rbox(-149,-133,18,42,-275,-255,1,0,'z'),...[[136,6.8],[162,8.8]].map(([x,q])=>box(x-q,x+q,19,29,-275,-255)),cyl('x',46,150,7.3,190,215,24),cyl('x',52,-172,3.7,195,215,18),cyl('z',-90,38,4,-275,-255,18),grid('z',62,112,10,50,64,3,1.7,-275,-255),grid('x',196,240,9,24,56,6,1.6,195,215),ext('z',stad([146,31],[156,31],2.7,16),255,275),box(112.6,159.4,60,80,-215.4,-159.6)]},
  elec:{st:{elec:8,screen:9},src:{psu:['mb'],ac:['ac'],mb:['mb'],screen:['mb']},psuNote:'קיימות כמה גרסאות של הספק',
    psu:[-138,41.4,132],ac:[-138,40,-20],inlet:[-165,30],mb:[146,38,185,88,130],mbs:{n:4,spec:'M2.5*8',o:e('4 ברגים לפי המדריך, מפתח 1.5')},hsx:30,ams:[150,24,54],amsEn:'4/6-pin Connection Board',sockets:[136],six:162,ant:[203,44,30],
    screen:[262,98,172,.61,98,80],armMat:'white',arm:[206,46,150],hinge:{spec:'M3*6',o:{basis:'est'}},o:{psu:{basis:'est'},ac:{basis:'est'},hs2:{m:'zinc',basis:'photo',specBasis:'est'}},extra:(x)=>elecExtra(G,x)},
  x:{a0:-244,a1:216,r0:-232,r1:212,xi:-226,xm:252,h:-20,cov:[225.8,281,33,-112],ec:14,name:'A2',nameL:true,emblem:false,pitch:25,st:{beam:11,xmotor:12},src:{x:['xasm'],xm:['xasm'],purge:['purge']},cs:{spec:'M3*8',o:{basis:'est'}},rs:{spec:'M3*5',o:{basis:'est'}},
    o:{idler:{basis:'est'},weight:e('2 ברגים לפי המדריך, בלי מידה'),holder:e('3 ברגים לפי המדריך, בלי מידה'),purge:e('בורג אחד לפי המדריך, בלי מידה')},extra:(x)=>xExtra(G,x)},
  servo:true, headExtra:()=>headExtra(G), headSt:{head:13,ext:14,cover:15}, amsSt:{ams:16,feeder:17,spool:18},
  cable:{short:true,st:{cable:19},src:{cable:['xasm','thb'],bedcable:['bed']},dz:-9,loop:620,exit:[0,0,0],braid:[],ptfe:[580,700],ptfeTop:650,
    bed0:[49,4,-163],bedPath:[[49,86,-170],[49,88,-205],[44,92,-250],[14,98,-296],[-40,86,-318],[-82,58,-312],[-90,38,-292],[-90,38,-262]],
    wires:[['toolhead-cable','כבל ראש ההדפסה אל הבסיס','Toolhead cable to the base',[[257,278,-140],[257,274,-162],[256,220,-196],[250,130,-204],[238,72,-190],[222,54,-176],[206,52,-172],[192,46,-166]],3.4,'black','doc'],
      ['y-motor-cable','כבל מנוע Y','Y motor cable',[[62,46,-214],[72,40,-206],[78,40,-190],[80,39,-140],[80,39,-60],[84,38,40],[98,32,150]],1.6,'wire','doc'],['z-motor-cable','כבל מנוע Z','Z motor cable',[[126,50,-172],[122,60,-168],[100,60,-150],[94,50,-120],[95,39,-60],[104,34,60],[118,33,112]],1.6,'wire','doc'],
      ['dc-wire-red','כבל מתח חיובי','24V positive wire',[[-116,30,47],[-104,20,40],[-80,24,42],[0,27,46],[74,27,50],[96,28,100],[112,31,116]],1.6,'red','doc'],['dc-wire-black','כבל מתח שלילי','24V negative wire',[[-126,30,47],[-108,14,34],[-80,20,36],[0,23,40],[78,23,44],[100,25,96],[118,31,116]],1.6,'black','doc'],
      ['ac-wire','כבל רשת פנימי','AC supply wire',[[-165,34,-242],[-160,46,-226],[-150,48,-150],[-150,46,-80],[-156,37,-46]],2,'blue'],['ac-psu-wire','כבל מלוח המתח לספק','AC board to supply wire',[[-170,28,6],[-172,18,22],[-164,20,36],[-156,30,47]],1.8,'blue'],
      ['screen-ribbon','כבל המסך','Touch screen cable',[[194,46,150],[192,40,156],[190,33,166],[182,32,170]],1.8,'orange','doc'],['heatbed-signal','כבל חיישן המיטה','Heatbed signal cable',[[-90,38,-262],[-92,40,-246],[-96,48,-200],[-98,50,-120],[-98,48,-70],[-108,34,-44]],1.6,'black','doc']]},
};
const { M }=aSeries(G);
export const meta={ name:'A2L', sub:'Combo עם AMS lite', series:'A', first:'y-rail-screw', cut:[.42,.5,.5], view:[-.5,.42,1],
  note:'המדריכים של A2L נותנים את מיקום הברגים ומספרם אבל לא את מידותיהם, ולכן כמעט כל המידות מוערכות. ראש ההדפסה וה-AMS lite נשענים גם על מדריכי סדרת A1. מודול החיתוך, מחזיק הגליל החיצוני וכרטיס הזיכרון לא נכללים.' };
export const steps=['','קורת הבסיס והמגפיים','עמודי ציר Z','מנוע ורצועת Z','לוחית הבסיס והקורה העליונה','תומכות אלכסוניות','מסילת Y','מנוע, רצועה ועגלת Y','מארז הבסיס והאלקטרוניקה','מסך מגע','מכסים תחתונים ורגליות','קורת ציר X','מנוע X, מצלמה ומנגב ניקוי','ראש ההדפסה','אקסטרודר','משטח חימום וכיסויי הראש','גוף ה-AMS lite','מזינים','תופסני גלילים','כבלים וצינורות'];
const TILT=new Set(['ams','feeder','spool']);
export const dir=(it,v)=> TILT.has(it.p.asm)&&it.p.id!=='ams-stand' ? v.transformDirection(it.p.kind==='screw'?M:it.m) : v;
export const layout=[['frame',[0,0,0]],['y',[0,-1,.3]],['base',[0,-1,0]],['elec',[-1,-.55,0]],['bed',[0,-.25,1]],['x',[0,.2,1]],['head',[-1,.35,.3]],['ext',[-1,.95,.2]],['ams',[1,0,0]],['feeder',[.25,1,.1]],['spool',[.1,-.2,1]],['cable',[0,1,-.3]]];
