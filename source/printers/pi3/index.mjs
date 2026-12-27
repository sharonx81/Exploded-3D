// Original Prusa i3 (2015), 1.75 mm version
import { sources,parts } from '../../engine/reg.mjs';
sources({
  man:['https://help.prusa3d.com/wp-content/uploads/2021/05/Original-Prusa-i3-Plus-1.75-mm-kit-assembly.pdf','מדריך הרכבה Original Prusa i3 Plus 1.75 mm'],
  git:['https://github.com/prusa3d/Original-Prusa-i3','קובצי החלקים המודפסים של Prusa'],
  blog:['https://blog.prusa3d.com/prusa-i3-is-now-1-75-mm_3863/','הבלוג של Prusa: המעבר ל-1.75 מ"מ'],
  ph:['https://en.wikipedia.org/wiki/File:Prusa_i3_metal_frame.jpg','תמונה של Josef Prusa בוויקיפדיה'],
});
import './asms.mjs';
import { pockets } from '../../shared/i3.mjs';
import { frameMk2,yStage,psu12,spoolArms,lcdOnRods,lower } from '../../shared/mk2.mjs';
import { xAxis } from '../../shared/i3x.mjs'; import { spool } from '../../shared/i3parts.mjs'; import { T } from '../../engine/lib.mjs';
import { XB,YL,ZR } from './dims.mjs'; import { FH } from './p_elec.mjs'; import { Y0 } from '../../shared/i3.mjs'; import { filament } from './p_cables.mjs';
frameMk2({src:['man','git'],holes:[...FH.map(([x,y])=>[x,y-Y0,1.5]),[-85,20.5,5.4],[85,20.5,5.4]]});
yStage({src:['man','git'],step:2,clamp:'zip',endstop:false,motorDist:false,old:true});
import './p_z.mjs'; import './p_head.mjs'; import './p_bed.mjs';
xAxis({XB,YL,ZR,st:4,srcX:['man','git'],srcZ:['man'],m5:true,upper:true});
psu12({src:['man','git'],step:14,yPart:false});
lcdOnRods({src:['man','git'],step:13,m:'orange',knobM:'orange',ms:'porange',old:true});
const SP=spoolArms({src:['man','git'],step:17,m:'porange',plain:true,x:[-39,39]});
spool('sp',1,{asm:'spool',d:[0,1,0],k:12},T(0,SP.sy-17,SP.sz),'porange',{w:31});
filament(SP);
pockets(/^(?!heatbed)/); lower(6.4);
for(const p of parts) p.src=p.src?.map(k=>({z:'man',e:'man'})[k]||k);
export const meta={ name:'Original i3', sub:'הדגם הראשון, 2015', series:'i3', first:'frame', cut:[.5,.45,.5], view:[-.42,.3,1],
  note:'גרסת 1.75 מ"מ מאוגוסט 2015, שנקראת גם MK1. ציר Z מונע במוטות הברגה M5 עם צינור גמיש כמצמד, והמשטח האדום מכוון ידנית. הגרסה הראשונה, ממאי 2015, הדפיסה חוט 3 מ"מ עם ראש אחר. הגליל להמחשה בלבד.' };
export const steps=['', 'שלדת אלומיניום', 'ציר Y: מוטות הברגה ופינות', 'עגלת ציר Y', 'ציר X ומסבים', 'אומי M5', 'מנועי Z, מצמדים ומוטות', 'תושבות עליונות', 'עגלת X', 'הראש החם', 'גוף המכבש', 'מאווררים', 'רצועת X', 'מסך', 'ספק כוח', 'משטח החימום והזכוכית', 'קופסת miniRAMBo', 'מחזיק גליל', 'כבלים'];
export const layout=[['frame',[0,0,0]],['bed',[0,-1,0]],['y',[0,-1,0]],['x',[0,1,0]],['spool',[0,1,0]],['z',[-1,.25,0]],['psu',[1,.3,0]],['elec',[-1,-.8,0]],['head',[0,.25,1]],['lcd',[0,-.5,1]],['cable',[0,.2,-1]]];
