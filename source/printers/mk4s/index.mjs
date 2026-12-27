// Original Prusa MK4S with MMU3
import { sources } from '../../engine/reg.mjs';
import { THREE } from '../../engine/lib.mjs';
const G='https://help.prusa3d.com/wp-content/uploads/generated/';
sources({
  frame:[G+'original-prusa-mk4s-kit-assembly_2167_guide_707740_en_2026-05-06.pdf','מדריך הרכבה MK4S: שלדה וספק כוח'],
  x:[G+'original-prusa-mk4s-kit-assembly_2167_guide_707767_en_2026-09-25-112751.pdf','מדריך הרכבה MK4S: צירי X ו-Z והראש'],
  up:[G+'original-prusa-i3-mk3-mk3s-mk3s-to-mk4s-mk3-9s-upgrade_2176_guide_734431_en_2026-05-06.pdf','מדריך שדרוג ל-MK4S'],
  up2:[G+'original-prusa-i3-mk3-mk3s-mk3s-to-mk4s-mk3-9s-upgrade_2176_guide_734439_en_2026-05-06.pdf','מדריך שדרוג ל-MK4S: אלקטרוניקה'],
  y:[G+'original-prusa-i3-mk3-mk3s-mk3s-to-mk3-9-upgrade_2071_guide_529796_en_2026-05-06.pdf','מדריך שדרוג: ציר Y ומשטח חימום'],
  lcd:[G+'original-prusa-i3-mk3-mk3s-mk3s-to-mk3-9-upgrade_2071_guide_529780_en_2026-05-06.pdf','מדריך שדרוג: מסך xLCD'],
  mmu:[G+'mmu3-for-core-one-kit_2207_en_2026-05-15.pdf','מדריך הרכבה MMU3'],
  spool:[G+'mmu3-for-core-one-assembled_1876_en_2026-02-25.pdf','מדריך MMU3: מחזיקי גלילים'],
  buffer:['https://help.prusa3d.com/guide/8a-cassette-buffer-assembly_381796','מדריך MMU3: מאגר הקלטות'],
  mount:['https://help.prusa3d.com/guide/10a-mk4-s-mk3-9-s-setup-and-calibration_426826','מדריך MMU3: התקנה על MK4S'],
  dxf:['https://www.prusa3d.com/page/open-source-at-prusa-research_236812/','קוד פתוח ב-Prusa: שרטוטי השלדה'],
  spec:['https://www.prusa3d.com/product/original-prusa-mk4s-3d-printer-5/','דף המוצר MK4S'],
});
import { asm } from '../../engine/reg.mjs';
import './asms.mjs';
import { frame34,yAxis,zAxis,repaint,pockets } from '../../shared/i3.mjs';
frame34(); yAxis({carrBasis:'doc'}); zAxis({src:['x'],step:7});
import './p_x.mjs'; import './p_head.mjs'; import './p_bed.mjs'; import './p_elec.mjs';
import { MM } from './p_mmu.mjs'; import './p_buffer.mjs'; import './p_cables.mjs';
pockets(); repaint(/^psu(-cover)?$/,'zinc','pblack'); repaint(/motor.*-(front|rear)$/,'alu','pblack'); repaint(/^xbuddy-(box|cover)$/,'powder','pblack');
export const meta={ name:'MK4S', sub:'עם MMU3 לחמישה צבעים', series:'i3', first:'frame-screw-f', cut:[.42,.42,.67], view:[-.42,.3,1],
  note:'מכסה גם את ה-MK4. ב-MK4S חדשים מערכת הקירור ההיקפית, נחיר הזרימה הגבוהה ורכיב ה-NFC. הגלילים להמחשה בלבד, וצורות החלקים המודפסים הן הערכה לפי תמונות.' };
export const steps=['', 'שלדה ופרופילים', 'לוחיות קדמית ואחורית', 'ספק כוח ורגליות', 'ציר Y', 'משטח החימום', 'קופסת xBuddy', 'מנועי Z ומוטות', 'תושבות עליונות', 'קצות X ומסבים', 'עגלת X', 'מנוע X ורצועה', 'ראש Nextruder', 'קירור וכיסויים', 'מסך xLCD', 'יחידת MMU3', 'מאגר הקלטות', 'גלילים, כבלים וצינורות'];
export const dir=(it,v)=> it.p.asm==='mmu' && !it.p.world ? v.transformDirection(MM) : v;
export const layout=[['frame',[0,0,0]],['bed',[0,-1,0]],['y',[0,-1,0]],['x',[0,1,0]],['mmu',[0,1,0]],['z',[-1,.25,0]],['psu',[1,.3,0]],['elec',[-1,-.8,0]],['buffer',[1,-.8,0]],['head',[0,.25,1]],['lcd',[0,-.5,1]],['spool',[0,-1,0],110],['cable',[0,.2,-1]]];
