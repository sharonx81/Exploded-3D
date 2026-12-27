// H3C: sources, coordinates, and a helper that corrects parts made by the H2 family modules to what the H3C guides say.
import { screwGeom } from '../engine/lib.mjs';
import { parts } from '../engine/reg.mjs';
const W='https://wiki.bambulab.com/en/h3c/', M=W+'maintenance/', main=[W+'manual/main-components','מבוא לרכיבי ה-H3C'], kit=[M+'replace-screws-kit','ערכת הברגים של ה-H3C'];
export const SRC3={ main, kit, unbox:[W+'manual/unboxing-h3c-ams-combo','מדריך הפתיחה של ה-H3C'], dock:[M+'replace-dock-assembly','מדריך מתלה הכלי'], tool:[M+'replace-printtool','מדריך ה-PrintTool'], chamber:[M+'replace-chamber','מדריך תא ה-AMS 3H'],
  xhead:[M+'replace-tool-head-with-x-axis-assembly','מדריך ראש וציר X'], ecb:[M+'replace-extruder-connection-board','מדריך לוח חיבור האקסטרודר'], servo2521:[M+'replace-2521-extruder-servo-motor','מדריך מנוע האקסטרודר 2521'], lock:[M+'replace-toollock-assembly','מדריך מנגנון הנעילה'], rack:[M+'replace-swaptek-rack','מדריך מתלה SwapTek'],
  back:[M+'replace-back-panel','מדריך הפאנל האחורי'], airr:[M+'replace-adaptive-airflow-assembly-right','מדריך יחידת האוויר הימנית'], ams3:[M+'replace-ams3','מדריך החלפת AMS 3H'], auxl:[M+'replace-auxiliary-part-cooling-fan-duct-left','מדריך מאוורר העזר השמאלי'],
  flow3:['https://wiki.bambulab.com/en/ams3/manual/workflow-and-features','מבוא ל-AMS 3H'], fgear:['https://wiki.bambulab.com/en/ams3/maintenance/replace-feeder-gear-set','מדריך גלגלי ההזנה של AMS 3H'],
  // keys used by the shared H2 chassis, drive and bed modules, pointed at the H3C pages
  ring:main, feet:main, idler:main, side:kit, zax:main, ztens:kit, zmot:kit, bed:main, intro:main };
export const YA3=484.5, YB3=515.5, TX3=169, TOPY=616;     // belt heights (A = right motor, low), tensioner x, top of the body
export const TZ=198, HZ=30, TIP=436, PIT=41;              // tool axis in the rack, tool axis on the head, nozzle height, dock pitch
export const DX=(i)=>(i-4)*PIT;
const get=(id)=>{ const p=parts.find(q=>q.id===id); if(!p) throw new Error('no part '+id); return p; };
export const respec=(id,spec,{head='cap',m='blackox',...o}={})=>{ const p=get(id), g=screwGeom(spec,head); Object.assign(p,{spec,bodies:[[g.g,m]],screw:{...g,g:undefined}},o); };
export const basis=(b,ids)=>ids.forEach(id=>{ const p=get(id); p.basis=b; delete p.specBasis; delete p.qtyBasis; });
// digits 1 to 9 as strokes in (u,v), for the tool numbers
import { CrossSection,circ } from '../engine/lib.mjs';
const G={1:[[.2,.8],[.6,1],[.6,0]],2:[[0,1],[1,1],[1,.5],[0,.5],[0,0],[1,0]],3:[[0,1],[1,1],[1,0],[0,0]],4:[[0,1],[0,.45],[1,.45]],5:[[1,1],[0,1],[0,.55],[1,.55],[1,0],[0,0]],6:[[1,1],[0,1],[0,0],[1,0],[1,.5],[0,.5]],7:[[0,1],[1,1],[.4,0]],8:[[0,0],[1,0],[1,1],[0,1],[0,0]],9:[[0,0],[1,0],[1,1],[0,1],[0,.5],[1,.5]]}, X2={3:[[.2,.5],[1,.5]],4:[[.8,1],[.8,0]],8:[[0,.5],[1,.5]]};
export const digit=(n,u,v,h,w=.8)=>CrossSection.union([G[n],X2[n]||[]].flatMap(pl=>pl.slice(1).map((b,i)=>CrossSection.hull([pl[i],b].map(([a,c])=>circ(u+(a-.5)*h*.58,v+c*h,w/2,6))))));
