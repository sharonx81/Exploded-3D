import { sources } from '../../engine/reg.mjs';
import { SRC } from '../../shared/x1p1/src.mjs'; sources(SRC);
import { frame } from '../../shared/x1p1/frame.mjs'; import { zaxis } from '../../shared/x1p1/z.mjs'; import { xy } from '../../shared/x1p1/xy.mjs'; import { head } from '../../shared/x1p1/head.mjs';
import { elec,aux,shell,front,lines } from '../../shared/x1p1/shell.mjs';
const o={chain:true,spool:true,panels:false,door:false,mcFan:false,chamberFan:false,auxFan:false,frontMat:'graphite',headMat:'white',nozzle:'steel'};
frame(o); zaxis(o); xy(o); head(o); elec({...o,sE:9}); shell({...o,sC:10,sP:14}); front({...o,sF:15,sG:16}); lines({...o,sL:11,sB:16});
export const meta={ name:'P1P', sub:'שלדה פתוחה, בלי AMS', series:'P', first:'pillar-base-screw', cut:[.5,.52,.5], view:[-.5,.32,1], note:'המדפסת נמכרה בלי פאנלים, דלת או AMS, ולכן הם לא מופיעים כאן. המצלמה והתאורה נכללו בחלק מהמכירות והיו תוספת באחרות.' };
export const steps=['','בסיס ועמודים','קורות הביניים','מסגרת עליונה','ציר Z: ברגי הנעה, מוטות ומנוע','עגלות ציר Z','מיטה מחוממת','מערכת CoreXY','מנועים, רצועות ומותחנים','עגלת הראש ודפנות האלקטרוניקה','אקסטרודר והוטאנד ותעלת פסולת','לוחות הראש, כבלים וצינורות','כיסויי הראש','הכיסוי הקדמי של הראש','פאנלים','מסך, מצלמה ותאורה','מחזיק הגליל'];
export const layout=[['frame',[0,0,0]],['bed',[0,-.15,1]],['xy',[0,1,0]],['head',[-.6,.5,1]],['ext',[.6,.3,1]],['elec',[0,.1,-1]],['z',[-1,-.5,.1]],['panels',[1,.1,-.2]],['front',[.1,-.1,1]],['lines',[-.7,1,-.3]]];
