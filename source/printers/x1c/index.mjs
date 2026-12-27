import { sources } from '../../engine/reg.mjs';
import { SRC } from '../../shared/x1p1/src.mjs'; sources(SRC);
import { frame } from '../../shared/x1p1/frame.mjs'; import { zaxis } from '../../shared/x1p1/z.mjs'; import { xy } from '../../shared/x1p1/xy.mjs'; import { head } from '../../shared/x1p1/head.mjs';
import { elec,aux,shell,front,lines } from '../../shared/x1p1/shell.mjs'; import { ams1 } from '../../shared/ams1.mjs';
const o={ams:true,chain:true,buffer:true,amsY:457,lidar:true,lidarSrc:['x1p'],touch:true,touchSrc:['x1p'],apLeft:true,metal:true,hardGear:true,handle:'white',panelMat:'silver',frontMat:'silver'};
frame(o); zaxis(o); xy(o); head(o); elec({...o,sE:9}); aux({...o,sA:10}); shell({...o,sC:10,sP:14}); front({...o,sF:15,sG:16}); lines({...o,sL:11,sB:18}); ams1({y:457,z:-22,s1:17,s2:18});
export const meta={ name:'X1 Carbon', sub:'Combo עם AMS', series:'X', first:'pillar-base-screw', cut:[.5,.52,.5], view:[-.42,.3,1], glow:[0,388,20,230,12], note:'שלדה, צירים ולוחות משותפים לסדרות X1 ו-P1 לפי המדריכים. פאנלים מאלומיניום, לידאר ומסך מגע לפי דף המוצר; הצורה הפנימית של הלידאר היא הערכה.' };
export const steps=['','בסיס ועמודים','קורות הביניים','מסגרת עליונה','ציר Z: ברגי הנעה, מוטות ומנוע','עגלות ציר Z','מיטה מחוממת','מערכת CoreXY','מנועים, רצועות ומותחנים','עגלת הראש ודפנות האלקטרוניקה','אקסטרודר והוטאנד, אוורור ותעלת פסולת','לוחות הראש, כבלים וצינורות','כיסויי הראש','הכיסוי הקדמי של הראש','פאנלים','מסך מגע, לוח ראשי, מצלמה ודלת','מכסה זכוכית','מנגנון ה-AMS','מעטפת ה-AMS וחיבורים'];
export const layout=[['frame',[0,0,0]],['bed',[0,-.15,1]],['xy',[0,1,0]],['head',[-.6,.5,1]],['ext',[.6,.3,1]],['elec',[0,.1,-1]],['air',[-1,.45,-.1]],['z',[-1,-.5,.1]],['panels',[1,.1,-.2]],['front',[.1,-.1,1]],['lines',[-.7,1,-.3]],['ams',[0,1,0]],['amsf',[1,.9,0]]];
