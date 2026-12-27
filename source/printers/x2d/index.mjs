import { T } from '../../engine/lib.mjs';
import { sources,SRC,parts } from '../../engine/reg.mjs';
const W='https://wiki.bambulab.com/en/p2s/maintenance/', X='https://wiki.bambulab.com/en/x2d/', c=' (מדריך P2S, מבנה משותף)';
sources({ xintro:[X+'manual/x2d-intro','X2D: מבוא והיכרות עם החלקים'], xscrews:['https://wiki.bambulab.com/zh/filament-acc/acc/screw-kit-x2d','X2D: רשימת הברגים'], auxe:[X+'maintenance/replace-auxiliary-extruder','X2D: החלפת אקסטרודר העזר'], flow:[X+'maintenance/replace-flow-blocker-assembly','X2D: מנגנון חסימת הזרימה'],
  bed:[W+'replace-heatbed','משטח מחומם'+c], mc:[W+'replace-mc-and-ac-boards','לוחות MC ו-AC'+c], extr:[W+'replace-extruder-components','חלקי האקסטרודר'+c], th:[W+'replace-th-boards-and-fpc-cable','לוחות ראש ההדפסה'+c], xaxis:[W+'replace-x-axis-assembly-and-toolhead-carriage','ציר X וגררת הראש'+c], left:[W+'replace-left-side-panel','פאנל צד שמאלי'+c], right:[W+'replace-right-side-panel','פאנל צד ימני'+c], airflow:[W+'replace-adaptive-airflow-switching-unit','P2S/X2D: יחידת זרימת האוויר'] });
Object.assign(SRC,{ intro:SRC.xintro, screws:SRC.xscrews, rear:SRC.airflow, psu:SRC.mc, yrod:SRC.xintro, chain:SRC.xintro, tube:SRC.xintro, heat:SRC.xscrews, house:SRC.xscrews, fcover:SRC.xintro, mcx:SRC.xintro });
const o={ id:'x2d', name:'X2D', body:'smokeblack', front:'smokeblack', base:'smokeblack' };
const { chassis }=await import('../../shared/p2x/chassis.mjs'), { motion }=await import('../../shared/p2x/motion.mjs'), { rear }=await import('../../shared/p2x/rear.mjs'), { skin }=await import('../../shared/p2x/skin.mjs'), { headcore }=await import('../../shared/p2x/headcore.mjs'), { ams2pro }=await import('../../shared/ams2pro.mjs');
chassis(o); motion(o); headcore(o); await import('./p_head.mjs'); rear(o); skin(o);
(await import('../../shared/h2extra.mjs')).screenUI('screen-glass',-60,60,7,71,10.6); await import('./p_aux.mjs');
// counts read only in the P2S guides are an estimate here
const p2=['bed','mc','extr','th','xaxis','left','right'];
for(const p of parts) if(p.kind==='screw'&&p.src?.some(k=>p2.includes(k))) p.qtyBasis='est';
const A=(k)=>k.startsWith('ams'); // steps of the AMS come after the X2D's own
ams2pro({ M:T(0,479.8,-15), steps:[15,16,17] });
for(const p of parts) if(p.id==='ams-link-tube'||p.id==='ams-link-cable') p.step=17;
export const meta={ glow:[0,400,-20,240,12], name:'X2D', sub:'Combo עם AMS 2 Pro', series:'X', first:'panel-back-st', cut:[.5,.5,.5], view:[-.6,.3,1], note:'לא נכללים גלילי פילמנט, אריזה וכלי עבודה. השלדה משותפת ל-P2S, ולכן חלק מכמויות הברגים נלקחו מהמדריכים שלו. הפנים של מחמם התא ושל מאוורר הפליטה הוא הערכה.' };
export const steps=['','בסיס, רגליות ורצועת ציר Z','ברגי הנעה ומוטות של ציר Z','שלדת הפלדה','המשטח המחומם','מנועים, גלגלות ורצועות CoreXY','גררות Y ומוטות X','גררת הראש והאקסטרודר','שני הוטאנדים, חותכים וחסימת זרימה','לוחות הראש, מצלמה, שרשרת ומכסה','דופן פנימית, מחמם תא וזרימת אוויר','ספק כוח ולוחות','פאנלים, מכסה עליון וחוצץ כפול','אקסטרודר עזר, מאוורר פליטה וחזית','חזית: מסך, דלת ומצלמה','AMS 2 Pro: מארז ומכסה','AMS 2 Pro: גלגלות, רכזת וייבוש','AMS 2 Pro: ארבעה מזינים וחיבור למדפסת'];
for(const p of parts) if(p.asm==='front') p.step=14;
steps[13]='אקסטרודר עזר ומאוורר פליטה';
export const layout=[['frame',[0,0,0]],['front',[-1,0,0]],['air',[1,0,0]],['xy',[0,1,0]],['amsin',[0,1,0]],['amsfeed',[0,1,0]],['bed',[-1,.95,0]],['elec',[1,.62,0]],['z',[-1,1.9,0]],['head',[1,2.2,0]],['aux',[1,3.2,0]],['ams',[-1,2.9,0]]];
