import { sources,parts } from '../../engine/reg.mjs';
import { T } from '../../engine/lib.mjs';
import frame from '../../shared/h2frame.mjs'; import { bed } from '../../shared/h2xy.mjs';
import { SRC3,respec,basis,YA3,YB3,TX3 } from '../../shared/h3base.mjs';
import xy3 from '../../shared/h3xy.mjs';
import head3 from '../../shared/h3head.mjs'; import rack3 from '../../shared/h3rack.mjs'; import { body3,inside3 } from '../../shared/h3body.mjs';
import ams3h from '../../shared/ams3h.mjs';
sources(SRC3);
frame({ ya:YA3,yb:YB3,boss:8.6,tx:TX3,tri:7,topX:180,front:false,cornerHead:'flat' }); xy3(); bed({w:350}); head3(); rack3(); inside3(); body3(); (await import('../../shared/h2extra.mjs')).screenUI('screen-glass',-181,-59,560,630,262.56); ams3h();
// chassis, Z drive and bed come from the H2 family modules: keep as documented or seen only what the H3C pages say or show
const DOC=new Set(['z-rod','lead-screw','z-motor-front','z-belt','bed-magnet','status-light','plate-stop','calib-sticker','wiper-sheet','nozzle-coil','build-plate']);
const SEEN=new Set(['base-plate','pillar-fl','pillar-fr','pillar-rl','pillar-rr','gantry-side-right','gantry-side-left','gantry-rear','bottom-ring','z-top-block-left','z-top-block-right','z-top-block-rear','bed-carrier','front-trim','z-seat-left','z-seat-right','z-seat-rear','foot']);
for(const p of parts) if(['frame','z','bed'].includes(p.asm)) basis(DOC.has(p.id)?'doc':SEEN.has(p.id)?'photo':'est',[p.id]);
const kit={basis:'doc',qtyBasis:'est',src:['kit']};
respec('z-motor-screw','M3*8',{...kit,qtyBasis:'est'}); respec('z-tens-screw','BT3*8',{...kit,head:'pan'}); respec('bed-ground-screw','ST3*3.5',{...kit,head:'pan',m:'zinc',note:undefined});
for(const k of ['left','right','rear']) respec(`z-seat-${k}-screw`,'BT2*5',{...kit,head:'pan',m:'zinc'});
export const meta={ name:'H3C', sub:'מחליף כלים · AMS 3H', series:'H', first:'corner-fl-screw', cut:[.5,.5,.5], view:[.62,.3,1], glow:[0,440,0,300,12], note:'הראש, מתלה SwapTek, תשעת ה-PrintTools, גוף המדפסת וה-AMS 3H נבנו לפי מדריכי ה-H3C ותמונותיהם. מידות הברגים מערכת הברגים הרשמית. השלד, הנעת Z ומשטח החימום מבוססים על מבנה סדרת H2, והפנים של המנועים והלוחות הם הערכה. לא נכללו: מצלמת BirdsEye (תוספת), גלילי פילמנט ומדבקות.' };
export const steps=['', 'לוח הבסיס והעמודים', 'שלד עליון', 'ציר Z: ברגי הנעה ומנוע', 'מערכת XY: מוטות ורצועות', 'ראש ההדפסה', 'דופן ימנית ולוחות', 'ספק כוח ושקע', 'יחידת אוויר אחורית', 'יחידת אוויר ימנית', 'מאוורר עזר וניקוי נחיר', 'משטח חימום', 'מסגרת עליונה', 'לוחות ותאורה', 'מתלה SwapTek', 'טבעת הבסיס', 'פאנלים', 'דלת ומכסה קדמי', 'מסך ורגליות', 'AMS 3H: שלד', 'AMS 3H: תא הגלילים', 'AMS 3H: הזנה', 'תשעה PrintTools'];
export const layout=[['frame',[0,0,0]],['xy',[0,1,0]],['z',[-.12,-1,0]],['bed',[0,-1,0]],['air',[1,0,0]],['elec',[-1,0,0]],['back',[0,0,-1]],['head',[1,.62,0]],['ext',[-1,.62,0]],['shell',[1,-1,0]],['rack',[0,1,0]],['top',[0,1,0]],['tools',[-1,.72,0]],['amsg',[1,.95,0]],['amsf',[0,1,0]],['amsc',[0,1,0]],['amsl',[-1,1.6,0]]];
