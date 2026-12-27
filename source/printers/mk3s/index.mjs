// Original Prusa i3 MK3S+ (covers MK3 and MK3S)
import { sources } from '../../engine/reg.mjs';
const G='https://help.prusa3d.com/wp-content/uploads/generated/';
sources({
  man:[G+'original-prusa-i3-mk3s-kit-assembly_1128_en_2026-09-08-112710.pdf','מדריך הרכבה MK3S+: שלדה, צירים ומכבש'],
  x:[G+'original-prusa-i3-mk3s-kit-assembly_1128_guide_167854_en_2026-05-06.pdf','מדריך הרכבה MK3S+: ציר X'],
  ein:[G+'original-prusa-i3-mk3s-kit-assembly_1128_guide_174100_en_2026-05-06.pdf','מדריך הרכבה MK3S+: אלקטרוניקה'],
  lcd:['https://help.prusa3d.com/guide/6-lcd-assembly_172423','מדריך הרכבה MK3S+: מסך'],
  bed:['https://help.prusa3d.com/guide/7-heatbed-psu-assembly_172872','מדריך הרכבה MK3S+: משטח חימום וספק כוח'],
  mk3s:[G+'original-prusa-i3-mk3s-kit-assembly_280_guide_28536_en_2026-05-13.pdf','מדריך הרכבה MK3S: מכבש'],
  mk3:[G+'original-prusa-i3-mk3-kit-assembly_336_guide_65392_en_2026-05-13.pdf','מדריך הרכבה MK3: ציר Y'],
  git:['https://github.com/prusa3d/Original-Prusa-i3','קובצי החלקים המודפסים והשלדה של Prusa'],
});
import './asms.mjs';
import { frame34,yAxis,zAxis,repaint,pockets } from '../../shared/i3.mjs'; import { psuDelta } from '../../shared/i3parts.mjs';
frame34({src:['man','git'],mk4:false}); psuDelta({src:['bed'],step:6});
yAxis({src:['man','mk3','git'],mk3:true,sm:'zinc',carrGeo:'doc'}); zAxis({src:['man','git'],step:7,m:'porange',R:4,rodL:320,caps:false,cover:true,sm:'zinc'});
import './p_x.mjs'; import './p_head.mjs'; import './p_elec.mjs'; import './p_cables.mjs';
import { parts } from '../../engine/reg.mjs';
for(const p of parts) p.src=p.src?.map(k=>({z:'man',e:'man'})[k]||k);
pockets(); repaint(/^psu(-cover)?$/,'zinc','pblack'); repaint(/motor.*-(front|rear)$/,'alu','pblack'); repaint(/^y-carriage$/,'anod','blackox');
export const meta={ name:'MK3S+', sub:'i3, דור 3', series:'i3', first:'frame-screw-f', cut:[.5,.45,.5], view:[-.42,.3,1],
  note:'מכסה גם את ה-MK3 ואת ה-MK3S. ב-MK3 מסבי ציר Y מוחזקים בקשתות U ומחזיקי המוטות באזיקונים, וב-MK3S+ בתופסנים ובברגים. ב-MK3S+ חיישן המשטח הוא SuperPINDA וב-MK3S הוא P.I.N.D.A. הגלילים להמחשה בלבד.' };
export const steps=['', 'שלדה ופרופילים', 'לוחיות קדמית ואחורית', 'רגליות גומי', 'ציר Y', 'משטח החימום', 'ספק כוח', 'מנועי Z ומוטות', 'ציר X ומסבים', 'אום טרפזי ותושבות עליונות', 'מוטות Z', 'גוף המכבש והראש החם', 'עגלת X', 'רצועת X', 'מסך', 'קופסת Einsy', 'מחזיק גלילים', 'כבלים'];
export const layout=[['frame',[0,0,0]],['bed',[0,-1,0]],['y',[0,-1,0]],['x',[0,1,0]],['spool',[0,1,0]],['z',[-1,.25,0]],['psu',[1,.3,0]],['elec',[-1,-.8,0]],['head',[0,.25,1]],['lcd',[0,-.5,1]],['cable',[0,.2,-1]]];
