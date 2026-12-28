// A1 mini Combo: the first printer, brought in from its own page. Frame of reference: printer only, see GUIDE.md.
import { sources, SRC as LS } from '../../engine/reg.mjs';
import { SRC } from './src.mjs';
sources(SRC);
import './p_base.mjs'; import './p_yz.mjs'; import './p_x.mjs'; import './p_head.mjs'; import { M } from './p_ams.mjs'; import './p_cables.mjs';
export const meta={ name:'A1 mini', sub:'Combo עם AMS lite', series:'A', first:'corner-plate-screw', cut:[.237,.5,.5],
  theme:{c:'#3d5c56',e:'#14211f',a:'#ff7d5c'},
  note:'מחזיק הגליל הבודד וכרטיס הזיכרון לא נכללים.' };
export const steps=['', 'שלד ציר Y', 'מנוע ורצועה של ציר Y', 'עמוד ציר Z', 'מארז הבסיס', 'ספק כוח ואלקטרוניקה', 'מסילת Y ועגלה', 'זרוע ומסילת X', 'מנוע X ומצלמה', 'ראש ההדפסה', 'אקסטרודר', 'משטח חימום וכיסויי הראש', 'לוחית תחתונה', 'גוף ה-AMS lite', 'מזינים', 'תופסני גלילים', 'כבלים וצינורות'];
const TILT=new Set(['ams','feeder','spool']);
export const dir=(it,v)=> TILT.has(it.p.asm)&&it.p.id!=='ams-stand' ? v.transformDirection(it.p.kind==='screw'?M:it.m) : v;
export const layout=[['y',[0,0,0]],['base',[0,-1,0]],['z',[.35,0,-1]],['x',[0,1,0]],['head',[-.5,1,.25]],['ext',[0,.6,1]],['ams',[1,0,0]],['feeder',[.25,1,.1]],['spool',[.1,-.2,1]],['cable',[0,1,-.3]]];
export * as care from './care.mjs'; // repair guides and maintenance
