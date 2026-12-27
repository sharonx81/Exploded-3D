// Original Prusa i3 MK2S (covers MK2)
import { sources,parts } from '../../engine/reg.mjs';
sources({
  man:['https://help.prusa3d.com/wp-content/uploads/generated/original-prusa-i3-mk2s-kit-assembly_384_en_2026-05-12.pdf','מדריך הרכבה MK2S'],
  y:['https://help.prusa3d.com/guide/2-y-axis-assembly_88232','מדריך הרכבה MK2S: ציר Y'],
  bed:['https://help.prusa3d.com/guide/7-psu-heatbed-assembly_93112','מדריך הרכבה MK2S: ספק כוח ומשטח חימום'],
  ein:['https://help.prusa3d.com/guide/8-electronics-assembly_94304','מדריך הרכבה MK2S: אלקטרוניקה'],
  git:['https://github.com/prusa3d/Original-Prusa-i3','קובצי החלקים המודפסים והשלדה של Prusa'],
});
import './asms.mjs';
import { zAxis,pockets,letK } from '../../shared/i3.mjs';
import { frameMk2,yStage,bedMk42,psu12,spoolArms,ramboBox,lcdOnRods,lower } from '../../shared/mk2.mjs';
import { xAxis } from '../../shared/i3x.mjs'; import { headMk2 } from '../../shared/mk2head.mjs';
import { spool } from '../../shared/i3parts.mjs'; import { word } from '../../shared/letters.mjs';
import { T,CrossSection } from '../../engine/lib.mjs';
import { XB,YL,ZR } from './dims.mjs'; import { cablesMk2 } from './p_cables.mjs';
frameMk2({src:['man','git'],holes:[[-180.1,68,1.5],[-137.1,68,1.5],[-180.1,162,1.5],[-137.1,162,1.5],[-180.1,269.5,1.5],[-137.1,269.5,1.5],[-85,20.5,5.4],[85,20.5,5.4]]});
yStage({src:['man','y','git'],step:2,clamp:'ubolt'});
zAxis({src:['man','git'],step:6,m:'porange',R:4,rodL:320,caps:false,cover:true,sm:'zinc'});
xAxis({XB,YL,ZR,st:4,srcX:['man','git'],srcZ:['man']});
const HD=headMk2({YL,ZR,st:8,srcC:['man','git'],src:['man','git']});
const BC=bedMk42({src:['man','bed','git'],step:15}).out, PC=psu12({src:['man','bed','git'],step:14}).out;
lcdOnRods({src:['man','git'],step:13,name:CrossSection.union([word('M',9,1.6),letK(9,1.6).translate([9.2,0]),word('2S',9,1.6).translate([16.8,0])])});
const EB=ramboBox({src:['man','ein','git'],step:16});
const SP=spoolArms({src:['man','bed','git'],step:17});
spool('sp',1,{asm:'spool',d:[0,1,0],k:12},T(0,SP.sy-17,SP.sz),'red',{w:31});
cablesMk2({HD,BC,PC,EB,SP,YL,ZR,step:18,src:['man','ein']});
pockets(); lower(6.4);
for(const p of parts) p.src=p.src?.map(k=>({z:'man',e:'man'})[k]||k);
export const meta={ name:'MK2S', sub:'i3, דור 2', series:'i3', first:'frame', cut:[.5,.45,.5], view:[-.42,.3,1],
  note:'מכסה גם את ה-MK2. ב-MK2 מסבי ציר Y הוחזקו באזיקונים ולא בקשתות U, וקופסת הלוח הייתה אחרת. ב-MK2S שופרו גם המסבים והמוטות החלקים. הגליל להמחשה בלבד.' };
export const steps=['', 'שלדת אלומיניום', 'ציר Y: מוטות הברגה ופינות', 'עגלת ציר Y', 'ציר X ומסבים', 'אום טרפזי', 'מנועי Z ומוטות', 'תושבות עליונות', 'עגלת X', 'הראש החם', 'גוף המכבש', 'מאווררים וחיישן', 'מחזיק הכבלים', 'מסך', 'ספק כוח', 'משטח החימום', 'קופסת miniRAMBo', 'מחזיק גליל', 'כבלים'];
export const layout=[['frame',[0,0,0]],['bed',[0,-1,0]],['y',[0,-1,0]],['x',[0,1,0]],['spool',[0,1,0]],['z',[-1,.25,0]],['psu',[1,.3,0]],['elec',[-1,-.8,0]],['head',[0,.25,1]],['lcd',[0,-.5,1]],['cable',[0,.2,-1]]];
