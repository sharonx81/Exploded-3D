import { sources } from '../../engine/reg.mjs';
import { T } from '../../engine/lib.mjs';
import { h2cSources, inductionHead, vortekRack, shiftBed } from '../../shared/h2c.mjs';
import { parts } from '../../engine/reg.mjs';
import { ams2pro } from '../../shared/ams2pro.mjs';
import { SRC } from '../../shared/h2util.mjs';
import { h2dSources, dualHead, headTubes } from '../../shared/h2head.mjs';
import frame from '../../shared/h2frame.mjs'; import xy,{ bed } from '../../shared/h2xy.mjs'; import rear from '../../shared/h2rear.mjs'; import shell from '../../shared/h2shell.mjs';
import { proSources, enhancedFan, recolor, screenUI } from '../../shared/h2extra.mjs';
sources(SRC); sources(h2dSources); sources(proSources); sources(h2cSources);

const o={ name:'H2C', enhancedFan, rightHot:inductionHead, w:336 };
frame(o); xy(o); rear(o); shell({...o,tubes:headTubes}); bed(o); shiftBed(-8,164); dualHead(o); inductionHead(o);
for(const p of parts) if(p.step>=12) p.step++;                 // the rack comes right after the bed
vortekRack(o); screenUI();
recolor({white:'smokeblack',body:'smokeblack'},p=>['shell','top'].includes(p.asm));
ams2pro({ M:T(0,625.5,-10), steps:[20,21,22] });
export const meta={ name:'H2C', sub:'Vortek עם 7 הוטאנדים · AMS 2 Pro', series:'H', first:'corner-fl-screw', cut:[.5,.5,.5], view:[-.45,.3,1], glow:[0,440,0,300,16], note:'הגוף, הצירים והלוחות משותפים ל-H2D ונבנו לפי מדריכי סדרת H2. המתלה, ההוטאנדים האינדוקטיביים ומכלול החימום נבנו לפי מדריכי H2C. מידות המתלה נמדדו מתמונות, ורוב מידות הברגים שלו הן הערכה. חמישה הוטאנדים במתלה, השישי על הראש, והשביעי הוא השמאלי הקבוע. לא נכללו מודול הלייזר ומודול החיתוך.' };
export const steps=['', 'לוח הבסיס והעמודים', 'שלד עליון', 'ציר Z: ברגי הנעה ומנוע', 'מערכת XY: מוטות, מסילה ורצועות', 'ראש ההדפסה', 'דופן שמאלית ולוחות', 'ספק כוח ושקע', 'חימום התא וסינון', 'מאווררי פליטה ותריסים', 'מאוורר עזר וניקוי נחיר', 'משטח חימום', 'מתלה ההוטאנדים Vortek', 'מסגרת עליונה', 'לוח AP ותאורה', 'מסך, חוצץ וכבלים', 'טבעת הבסיס', 'פאנלים', 'דלת זכוכית', 'רגליות ומכסה עליון','AMS 2 Pro: מארז', 'AMS 2 Pro: הנעה וייבוש', 'AMS 2 Pro: מזינים'];
export const layout=[['frame',[0,0,0]],['air',[1,0,0]],['elec',[-1,0,0]],['xy',[0,1,0]],['z',[-.12,-1,0]],['shell',[1,-1,0]],['bed',[0,-1,0]],['rack',[1,.3,0]],['head',[1,.75,0]],['ext',[-1,.75,0]],['top',[0,1,0]],['ams',[0,1,0]],['amsin',[-.35,1,0]],['amsfeed',[.8,.5,0]],['feed',[-1,.6,0]]];
