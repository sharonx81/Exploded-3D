// Original Prusa MINI+ (covers MINI)
import { sources } from '../../engine/reg.mjs';
sources({
  kit:['https://help.prusa3d.com/wp-content/uploads/generated/original-prusa-mini-kit-assembly_1215_en_2025-03-25.pdf','מדריך הרכבה MINI+'],
  semi:['https://help.prusa3d.com/guide/building-your-mini_177717','מדריך חיבור MINI+ מורכבת חלקית'],
  blog:['https://blog.prusa3d.com/november2020_40870/','בלוג Prusa: מה חדש ב-MINI+'],
  git:['https://github.com/prusa3d/Original-Prusa-MINI','קובצי השרטוטים והחלקים המודפסים של Prusa'],
});
import './asms.mjs'; import './p_base.mjs'; import './p_col.mjs'; import './p_arm.mjs'; import './p_ext.mjs'; import './p_head.mjs'; import './p_misc.mjs';
import { repaint,pockets } from '../../shared/i3.mjs';
repaint(/motor-(front|rear)$/,'alu','pblack'); pockets();
export const meta={ name:'MINI+', sub:'קומפקטית, זרוע אחת', series:'MINI', first:'plate-front-screw', cut:[.5,.45,.5], view:[-.42,.3,1],
  note:'מכסה גם את ה-MINI. ב-MINI+ חיישן המשטח הוא SuperPINDA במקום M.I.N.D.A, ומסבי המשטח מוחזקים בתופסנים חדשים. חיישן החוט הוא תוספת לבחירה. הגליל להמחשה בלבד, וספק הכוח החיצוני אינו מוצג.' };
export const steps=['','פרופילים, לוחיות וציר Y','משטח החימום','עמוד Z','קופסת האלקטרוניקה','גררת Z וזרוע X','מכבש','ראש ההדפסה','','מסך','חיישן חוט','מחזיק גליל','כבלים'];
export const layout=[['base',[0,0,0]],['bed',[0,1,0]],['elec',[1,0,0]],['col',[1,.8,0]],['arm',[0,1,0]],['ext',[0,.2,-1]],['head',[-1,.3,0]],['lcd',[0,-.3,1]],['fs',[1,.4,0]],['spool',[1,0,0]],['cable',[-.5,1,0]]];
