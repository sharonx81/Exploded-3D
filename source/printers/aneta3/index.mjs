// Anet A3 (2017), for the nostalgia corner. Frame of reference: GUIDE.md.
import { sources, parts } from '../../engine/reg.mjs';
sources({
  man:['https://www.manualslib.com/manual/3558491/Anet-A3-S.html','מדריך ההפעלה של Anet A3-S'],
  plex:['https://www.plexishop.it/pdf/ANET%20A3.pdf','מדריך Anet A3, עותק PDF'],
  pev:['https://pevly.com/anet-a3-review/','סקירת Anet A3 של Pevly, עם תמונות'],
  imho:['https://reviewsimho.wordpress.com/2018/09/08/anet-a3-review-fully-assembled-3d-printer-2/','סקירת Anet A3 של IMHO Reviews, עם תמונות'],
});
import './p_frame.mjs'; import './p_z.mjs'; import './p_xy.mjs'; import './p_head.mjs'; import './p_elec.mjs';
// the motors of this machine have black caps and a darker middle
for(const p of parts) if(/-motor-(front|rear)$/.test(p.id)) p.bodies=p.bodies.map(([g,m])=>[g,m==='alu'?'black':m]); else if(/-motor-stator$/.test(p.id)) p.bodies=p.bodies.map(([g,m])=>[g,m==='black'?'gunmetal':m]);
export const meta={ name:'Anet A3', sub:'גרסת 2017, לוחות אלומיניום', series:'נוסטלגיה', first:'wall-screw', cut:[.433,.5,.618], view:[.62,.27,1],
  note:'זו גרסת לוחות האלומיניום-פלסטיק השחורים. הייתה גם גרסת אקריליק, והמדריך הרשמי שנמצא הוא של A3-S, באותן מידות חיצוניות. חלק שמסומן כנראה בתמונה מופיע במדריך או בתמונות של סוקרים שקנו את המדפסת. לא נמצאה רשימת ברגים, ולכן גודל כל הברגים הוא הערכה. המידות החיצוניות לקוחות מהמדריך והשאר נמדדו מתמונות. כבל החשמל והכלים שבקופסה לא נכללים.' };
export const steps=['', 'רצפה ומנוע Z','מוטות ובורג Z','זרועות המשטח','לוחות צד וגב','צירים ורצועות Y','בלוקים נעים','מוטות ומנוע X','עגלת הראש','אקסטרודר ונחיר','מאווררים','אלקטרוניקה','לוח קדמי ומסך','משטח חימום','לוח עליון','כבלים וצינור','מחזיק החוט'];
export const layout=[['frame',[0,0,0]],['y',[0,1,0]],['x',[0,1,0]],['head',[-1,.25,0]],['ext',[-.75,1,0]],['fans',[1,.1,0]],['z',[-.32,-1,0]],['bed',[.42,-1,0]],['elec',[.42,-1,0]],['screen',[0,-1,.2]],['cable',[.8,.75,0]],['spool',[-1,-.12,0]]];
