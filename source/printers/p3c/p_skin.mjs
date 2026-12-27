// Outer panels, rear panel, foam rim; front: cover, screen, glass door.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { pcb,slots,loc } from '../../engine/std.mjs';
import { word } from '../../shared/letters.mjs';
import { box,rbox,PI,W,D,TOP,O,I } from './c.mjs';
const C='anod';
ctx({asm:'frame',step:13,src:['left','backp']});
const LOW=[-196,-120,0,92,176];
const notch=(s)=>ext('x',cs([[-66,0],[66,0],[48,29],[-48,29]]),s>0?150:-210,s>0?210:-150);
const IN=[[330,120],[250,40],[300,-150]], FU=[[100,200],[230,200],[370,200]];
const sp=(s)=>{ const reg=U(box(s*168,s*(W+1),0,TOP+1,0,D+1),box(s*158.2,s*(W+1),0,TOP+1,-D-1,.01));
  let g=ext('y',O(0,64).subtract(O(2.4,64)),10,TOP-.02).add(ext('y',O(0,64).subtract(O(12,64)),TOP-2.4+2.4,TOP+.02)).intersect(reg);
  g=U(g,...LOW.filter(z=>z).map(z=>rbox(s*190,s*204.6,30.2,33,z-6.4,z+6.4,1,.1)),rbox(s*190,s*204.6,30.2,33,-6.4,6.4,1,.1),...IN.concat(FU).map(([y,z])=>cyl('x',y,z,3.8,...(s>0?[201,204.6]:[-204.6,-201]),14)),
    ...[-90,0,90].map(z=>box(s*203.2,s*204.4,60,TOP-60,z-.9,z+.9)),...[[-100,476],[-20,476],[100,476]].map(([z,y])=>rbox(s*202,s*204.4,y-5,y+5,z-8,z+8,1.4,0,'x')));
  return g.subtract(U(notch(s),rbox(s*200,s*210,488,524,-132,64,3,0,'x'),...[508].flatMap(()=>[]))); };
for(const [s,k,h] of [[-1,'left','שמאלי'],[1,'right','ימני']]) { const X=(a,b)=>s>0?[a,b]:[-b,-a], g='פאנל '+h;
  P('panel-'+k,'פאנל צד '+h,`Side panel (${k})`,{d:[s,0,0],k:60,basis:'doc'},[sp(s),C]);
  const sc=(id,he,en,list,o={})=>S(`panel-${id}-${k}`,he+' של '+g,`${en} (${k} panel)`,o.sp||'BT3*8',list,{parent:'panel-'+k,basis:'doc',specBasis:'est',src:['left'],m:o.m||'blackox'});
  sc('shared','בורג משותף למכסה הקדמי','Shared front cover screw',[[[s*172,TOP-.4,236],[0,1,0]]],{sp:'BT3*6'});
  sc('door','בורג ליד הדלת','Screw near the front door',[140,250,360].map(y=>[[s*163,y,233.4],[0,0,-1]]),{sp:'M3*4.5'});
  sc('top','בורג עליון מתחת לספוג','Top screw under the foam',[-150,166].map(z=>[[s*182,TOP,z],[0,1,0]]));
  sc('in','בורג פנימי','Inner screw',IN.map(([y,z])=>[[s*201,y,z],[-s,0,0]]),{sp:'BT3*5'});
  sc('up','בורג בעמוד הקדמי','Front upright screw',FU.map(([y,z])=>[[s*196.8,y,z],[-s,0,0]]),{sp:'M3*4.5'});
  sc('rear','בורג אחורי','Rear screw',[522,357,188,20].map(y=>[[s*166,y,-D],[0,0,-1]]),{sp:'M3*4.5'});
  sc('low','בורג תחתון','Bottom screw',LOW.map(z=>[[s*194,12,z],[0,-1,0]]));
  // service panel high on the side
  P('service-'+k,'פאנל שירות '+h,`Service panel (${k})`,{d:[s,0,0],k:70,src:['rack'],basis:'doc'},[[U(rbox(...X(204.9,206.4),488.6,523.4,-131.4,63.4,3,.3,'x'),rbox(...X(202.6,205),491,521,-129,61,2,.2,'x').subtract(rbox(...X(200,204.4),493,519,-127,59,2,0,'x'))).subtract(U(...[0,1,2,3,4,5].map(i=>rbox(...X(195,210),496,516,(s>0?18:-118)+i*7,(s>0?21.4:-114.6)+i*7,1.6,0,'x')))),C]]);
  S('service-screw-'+k,'בורג פאנל השירות '+h,`Service panel screw (${k})`,'M3*4.5',[[492.4,-127],[519.6,-127],[492.4,59],[519.6,59]].map(([y,z])=>[[s*206.4,y,z],[s,0,0]]),{parent:'service-'+k,basis:'doc',specBasis:'est',src:['rack']});
  // spool pad: a plate over the corner of side and rear panel
  const py=s>0?300:350; P('spool-pad-'+k,'בסיס למחזיק גליל '+h,`Spool holder pad (${k})`,{d:[0,0,-1],k:74,src:['backp','left'],basis:'doc'},[[rbox(...X(134,172),py-11,py+11,-D-6,-D-.02,5,.8,'z'),'graphite']]);
  S('spool-pad-screw-'+k,'בורג בסיס מחזיק הגליל '+h,`Spool holder pad screw (${k})`,'M3*8',[143,163].map(x=>[[s*x,py,-D-6],[0,0,-1]]),{parent:'spool-pad-'+k,basis:'doc',specBasis:'est',src:['backp']});
  P('fix-bracket-'+k,'תושבת קיבוע הרצועה '+h,`Belt fixing bracket (${k})`,{d:[0,0,-1],k:62,src:['xaxis'],basis:'doc'},[[rbox(...X(158.6,175),s<0?434:395,s<0?458:419,-239.6,-235.7,2,.3,'z').subtract(rbox(...X(163,171),s<0?442:403,s<0?450:411,-250,-230,1,0,'z')),'zinc']]);
  S('fix-bracket-screw-'+k,'בורג תושבת הקיבוע '+h,`Belt fixing bracket screw (${k})`,'M3*6',[[161.4,-9],[172.2,-9],[167,9.4]].map(([x,q])=>[[s*x,(s<0?446:407)+q,-239.6],[0,0,-1]]),{parent:'fix-bracket-'+k,basis:'doc',specBasis:'est',src:['xaxis']});
}
P('foam-rim','פס ספוג סביב הפתח העליון','Foam rim',{d:[0,1,0],k:64,basis:'photo'},[[ext('y',rect(-178,178,-206,D-16,18,24).subtract(rect(-169,169,-197,D-25,14,24)),TOP+.02,TOP+3.4).subtract(U(cyl('y',182,-150,8,500,560),cyl('y',-182,-150,8,500,560),cyl('y',182,166,8,500,560),cyl('y',-182,166,8,500,560))),'foam']]);
P('top-socket','שקע בחלק העליון לכבל ה-AMS','Top socket for the AMS cable',{d:[0,1,0],k:62,basis:'doc',src:['amsrep']},[[rbox(182,196,TOP+.02,TOP+3.4,-108,-84,1.4,.3).subtract(box(185,193,TOP+1,TOP+9,-105,-87)),'black']]);
// ===== rear panel =====
ctx({asm:'frame',step:13,src:['backp']});
const ST=[[82,522],[0,522],[-77,522],[-29,248],[-29,141],[-122,161],[-122,102],[0,22],[70,324],[70,166],[122,107],[-153,522],[-153,20]].map(([x,y])=>[x,y]), MT=[[153,357],[153,188],[-153,357],[-153,188],[153,522],[153,20]];
const hole=(x,y)=>cyl('z',x,y,1.5,-260,-240,10);
let rp=rbox(-157.8,157.8,12,TOP-1,-D,-D+2,2,.2,'z').subtract(U(rbox(45,96,179,309,-250,-240,8,0,'z'),rbox(-123,-61,233,331,-250,-240,2,0,'z'),grid('z',57,140,13,110,150,7,2,-250,-240),grid('z',-141,-58,13,110,150,7,2,-250,-240),rbox(105.8,138.2,43.4,97.6,-250,-240,2,0,'z'),
  ...[[1,406],[-1,446]].flatMap(([s,y])=>[rbox(s*135-2.4,s*135+2.4,y-9,y+9,-250,-240,2,0,'z'),cyl('z',s*135,y+15,2.6,-250,-240,12),cyl('z',s*135,y-15,2.6,-250,-240,12)]),...[44,98].map(x=>rbox(x-5,x+5,163,166,-250,-240,1,0,'z')),...ST.filter(q=>q[0]!==70&&q[0]!==122).map(q=>hole(...q)),...MT.map(q=>hole(...q))));
rp=U(rp,...ST.filter(q=>![70,122].includes(q[0])).concat(MT).map(([x,y])=>tube('z',x,y,3.8,1.5,-243.1,-239.4,14)),rbox(-131,-53,225,339,-D-.6,-D+.2,4,.1,'z').subtract(rbox(-123,-61,233,331,-260,-230,2,0,'z')),box(-157.8,-155.8,44,TOP-10,-243.1,-238),box(155.8,157.8,44,TOP-10,-243.1,-238));
P('panel-rear','פאנל אחורי','Rear panel',{d:[0,0,-1],k:60,basis:'doc'},[rp,C]);
S('panel-back-st','בורג הברגה עצמית של הפאנל האחורי','Rear panel self-tapping screw','ST3*4.5',ST.map(([x,y])=>[[x,y,-D],[0,0,-1]]),{parent:'panel-rear',basis:'doc',specBasis:'est'});
S('panel-back-m','בורג מכונה של הפאנל האחורי','Rear panel machine screw','M3*4.5',MT.map(([x,y])=>[[x,y,-D],[0,0,-1]]),{parent:'panel-rear',basis:'doc',specBasis:'est',m:'zinc'});
P('port-cover','לוחית יציאת 6 הפינים','6-pin port plate',{d:[0,0,-1],k:66,basis:'photo'},[[rbox(-122,-62,234,330,-D-1.4,-D+1.2,2,.2,'z').subtract(U(rbox(-104,-80,302,314,-250,-240,1.6,0,'z'),rbox(-110,-74,250,290,-250,-240.4,3,0,'z').intersect(box(-200,0,0,400,-D-.6,-D+.2)))),'black']]);
S('port-cover-screw','בורג לוחית היציאה','Port plate screw','BT2*8',[[-117,325],[-67,325]].map(([x,y])=>[[x,y,-D-1.4],[0,0,-1]]),{parent:'port-cover',basis:'photo',specBasis:'est'});
// ===== front =====
asm('front','חזית: מסך, דלת ומצלמה');
ctx({asm:'front',step:14,src:['left','rack']});
P('front-cover','מכסה קדמי עליון','Front cover',{d:[0,0,0],k:0,basis:'doc'},[[U(ext('y',rect(-167.6,167.6,D-2.6,D,1,8),469,TOP),box(-167.6,167.6,TOP-2.4,TOP,241.9,D-1),box(-167.6,167.6,469,471,236,D-1),...[-150,-90,-30,30,90,150].map(x=>box(x-.9,x+.9,471,532,236.2,D-1)),...[-140,-50,50,140].map(x=>cyl('y',x,239.6,3.2,520,533.2,14))),C]]);
S('front-cover-screw','בורג המכסה הקדמי','Front cover screw','BT3*8',[-140,-50,50,140].map(x=>[[x,TOP,239.6],[0,1,0]]),{parent:'front-cover',basis:'photo',specBasis:'est',qtyBasis:'photo'});
P('front-name','כיתוב הדגם','Model name',{d:[0,0,1],k:20,basis:'photo'},[[ext('z',word('P3C',9,1.2).translate([118,517]),D+.02,D+.4),'black']]);
P('front-upright','פס אנכי בצד הפתח','Door opening strip',{d:[0,0,-1],k:12,basis:'photo'},[[box(-4,3.4,57,468,238.6,240.6).subtract(U(box(-9,9,74,118,230,250),box(-9,9,408,452,230,250))),'graphite']],[T(162,0,0),mat(T(-162,0,479.2),RY(PI))]);
P('front-led','פס תאורה קדמי','Front LED strip',{d:[0,0,-1],k:18,basis:'est'},[[box(-60,60,473,480,234,235.4),'label']]);
// 5 inch screen on a hinge, upper left
{ const M=mat(T(-99,472,257),RX(-3*PI/180)), at=[M], w=67,h=80;
  P('screen-case','גוף המסך','Touchscreen housing',{d:[0,0,1],k:30,basis:'photo'},[[rbox(-w,w,0,h,0,9,7,1,'z').subtract(rbox(-w+2,w-2,2,h-2,2,12,6,0,'z')),'black']],at);
  P('screen-board','לוח המסך','Screen board',{d:[0,0,1],k:32,basis:'est'},pcb(100,54,{conns:[[-36,-18,12,6,3]],chips:[[0,0,14,14],[24,6,8,8],[-24,8,7,10]],fill:18}),[mat(M,T(0,h/2,2.1),RX(PI/2))]);
  P('screen-lcd','פאנל LCD','LCD panel',{d:[0,0,1],k:34,basis:'est'},[[rbox(-61,61,5,h-4,6.4,9.0,2,.2,'z'),'zinc']],at);
  P('screen-glass','זכוכית מגע 5 אינץ׳','5-inch touch glass',{d:[0,0,1],k:36,src:['p3c','manual']},[[rbox(-w+.4,w-.4,.4,h-.4,9.02,10.6,6.6,.4,'z'),'glass']],at);
  P('screen-cover','מכסה אחורי של המסך','Screen rear cover',{d:[0,0,-1],k:26,basis:'photo'},[[rbox(-w+6,w-6,8,h-6,-4,-.02,5,1.2,'z'),'graphite']],at);
  S('screen-cover-screw','בורג מכסה המסך','Screen rear cover screw','BT2*5',loc(M,[[-54,14],[54,14],[-54,66],[54,66]].map(([x,y])=>[[x,y,-4],[0,0,-1]])),{parent:'screen-cover',basis:'est'});
  P('screen-hinge','ציר המסך','Screen hinge',{d:[0,0,-1],k:16,basis:'photo'},[[U(rbox(-132,-66,500,512,229,233.8,2,.3,'z').intersect(box(0,1,0,1,0,1)),box(-124,-74,502,512,245.02,247.6),cyl('x',507,248,2.8,-120,-78,18)),'black']]);
  S('screen-hinge-screw','בורג ציר המסך','Screen hinge screw','BT2*5',[[-118,509],[-80,509]].map(([x,y])=>[[x,y,D-2.6],[0,0,-1]]),{parent:'screen-hinge',basis:'est'});
  P('screen-cable','כבל שטוח למסך','Screen flat cable',{d:[0,0,-1],k:14,basis:'est'},[[box(-105,-93,484,500,240,240.5).add(box(-105,-93,484,484.6,226,240.5)),'wire']]); }
// door
P('door-glass','דלת זכוכית כהה','Tinted glass door',{d:[0,0,1],k:24,src:['manual','left'],basis:'doc'},[[rbox(-165,165,58.5,467,D-3,D+1.4,5,.5,'z'),'smoke']]);
P('door-frame','מסגרת שחורה לדלת','Black door border',{d:[0,0,1],k:22,basis:'photo'},[[ext('z',rect(-164,164,59.5,466,4,12).subtract(rect(-151,151,70,455,4,12)),D-3.8,D-3.02),'black']]);
P('door-handle','ידית הדלת','Door handle',{d:[0,0,1],k:30,basis:'photo'},[[U(rbox(147,161,262,374,D+4,D+13,6,1.4,'z'),cyl('z',154,280,4,D+1.42,D+5,16),cyl('z',154,356,4,D+1.42,D+5,16)),'smokeblack']]);
S('door-handle-screw','בורג ידית הדלת','Door handle screw','M3*8',[[154,280],[154,356]].map(([x,y])=>[[x,y,D-3.8],[0,0,-1]]),{parent:'door-handle',basis:'est'});
P('door-hinge','ציר מתכת לדלת','Metal door hinge',{d:[-1,0,0],k:26,basis:'doc'},[[U(rbox(-157.4,-142,-17,17,D-8.6,D-5.5,1.6,.3,'z'),rbox(-167.4,-160,-17,17,D-9.2,D-6.6,1.2,.3,'z'),box(-160.5,-156,-17,17,D-8.6,D-6.6),cyl('y',-161,D-6.6,2.2,-19,19,16)),'zinc']],[T(0,96,0),T(0,430,0)]);
S('door-screw','בורג הדלת הקדמית','Front door screw','M3*6',[96,430].flatMap(y=>[-10,10].map(q=>[[-150,y+q,D-8.6],[0,0,-1]])),{parent:'door-hinge',basis:'doc',specBasis:'est'});
S('hinge-screw','בורג הציר העליון','Upper hinge screw','M3*6',[-10,10].map(q=>[[-165.6,430+q,D-9.2],[0,0,-1]]),{parent:'door-hinge',basis:'doc',specBasis:'est'});
S('hinge-screw-low','בורג הציר התחתון','Lower hinge screw','M3*6',[-10,10].map(q=>[[-165.6,96+q,D-9.2],[0,0,-1]]),{parent:'door-hinge',basis:'photo',specBasis:'est'});
P('door-magnet','מגנט הדלת','Door magnet',{d:[0,0,-1],k:20,basis:'est'},[[box(-3,3,-8,8,D-8,D-3.9),'zinc']],[T(153,130,0),T(153,410,0)]);
P('door-gasket','אטם הדלת','Door gasket',{d:[0,0,-1],k:16,basis:'photo'},[[ext('z',rect(-149,149,72,453,3,8).subtract(rect(-147,147,74,451,3,8)),D-5.4,D-3.82),'rubber']]);
