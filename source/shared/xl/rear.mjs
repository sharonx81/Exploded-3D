import { cs,rect,circ,ext,cham,soft,rbox,cyl,cone,tube,H,path,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { asm,ctx,P,S } from '../../engine/reg.mjs';
import { pcb,slots,cable,fan } from '../../engine/std.mjs';
import { bx as box, Un as U, F,mir,PI,word } from './util.mjs';
export const rear=(o={})=>{ asm('rear','גב ואלקטרוניקה'); const plus=o.plus, zp=F.zr-1.6; // panel z range zp..zr
  ctx({asm:'rear',step:6,src:['core']});
  let pn=ext('z',rect(-262,262,58,438,4),zp,F.zr).subtract(U(...[-26,26].flatMap(x=>[0,1,2,3,4,5,6].map(i=>box(x-3,x+3,130+i*26,142+i*26,zp-2,F.zr+2))),rbox(-34,34,300,322,zp-3,F.zr+3,4,0,'z')));
  P('rear-panel','פאנל אחורי','Rear panel',{k:0,d:[0,0,0]},[[pn,'powder']]);
  P('rear-letters','כיתוב על הפאנל','Front lettering',{d:[0,0,1],k:20,basis:'photo'},[[ext('z',word('PRUSA',15).translate([-54,392]),F.zr+.02,F.zr+.4),'label'],[ext('z',word(plus?'XL+':'XL',15).translate([20,392]),F.zr+.02,F.zr+.4),'porange']]);
  S('rear-panel-screw','בורג פאנל אחורי','Rear panel screw','M3*8',mir(s=>[90,175,260,345,420].map(y=>[[s*250,y,zp],[0,0,-1]])).flat(),{parent:'rear-panel',head:'pan',basis:'doc',specBasis:'doc'});
  // three louvred boxes: two supplies and a spare cover
  const xs=[-150,0,150], y0=112,y1=352,dz=38;
  ctx({asm:'rear',step:6,src:['core','up5']});
  const boxG=(()=>{ let g=box(-56,56,y0,y1,zp-dz,zp-.02).subtract(box(-54.6,54.6,y0+1.4,y1-1.4,zp-dz+1.4,zp+1)); const L=[]; for(const u of [-30,0,30]) L.push(U([...Array(15)].map((_,i)=>box(u-10,u+10,(y0+y1)/2+30+(i-7)*9.6-1.6,(y0+y1)/2+30+(i-7)*9.6+1.6,zp-dz-2,zp-dz+3)))); g=g.subtract(U(L)); return g.add(U(mir(s=>[y0+14,y1-14].map(y=>box(Math.min(s*54.7,s*66),Math.max(s*54.7,s*66),y-7,y+7,zp-1.4,zp-.02))).flat())); })();
  P('psu-cover','כיסוי ספק מחורץ','PSU cover',{d:[0,0,-1],k:40,note:'שלוש תיבות מחורצות: שני ספקים ותיבה נוספת'},[[boxG,'powder']],xs.map(x=>T(x,0,0)));
  S('psu-cover-screw','בורג כיסוי ספק','PSU cover screw','M3*10',xs.flatMap(x=>mir(s=>[y0+14,y1-14].map(y=>[[x+s*61,y,zp-1.4],[0,0,-1]])).flat()),{parent:'psu-cover',head:'pan',basis:'doc',specBasis:'doc'});
  const pw=[-150,150];
  P('psu','ספק כוח','Power supply',{d:[0,0,-1],k:26},[[box(-51,51,y0+6,y1-14,zp-34,zp-2).subtract(U(box(-49.8,49.8,y0+20,y1-15.2,zp-32.8,zp-3.2),box(-49.8,49.8,y0,y0+21,zp-32.8,zp-3.2))),'zinc']],pw.map(x=>T(x,0,0)));
  P('psu-board','מעגל הספק','PSU board',{d:[0,0,-1],k:28,parent:'psu',basis:'est'},pcb(94,196,{caps:[[-28,-60,9,20],[-28,-34,9,20],[30,40,5,14],[30,56,5,14],[30,72,5,14]],tall:[[0,0,36,44,22],[-4,-66,22,30,18]],chips:[[34,-40,8,34,16],[-36,34,6,40,18]],fill:18}),pw.map(x=>mat(T(x,(y0+y1)/2+4,zp-5),RX(-PI/2))));
  P('psu-terminal','מהדקי הספק','PSU terminal block',{d:[0,0,-1],k:30,parent:'psu',basis:'est'},[[box(-40,40,y0+7,y0+19,zp-24,zp-8).subtract(U([...Array(7)].map((_,i)=>box(-37.6+i*11,-30+i*11,y0+6,y0+17,zp-26,zp-16)))),'black']],pw.map(x=>T(x,0,0)));
  S('psu-screw','בורג ספק','PSU screw','M3*6',pw.flatMap(x=>[[-40,y0+30],[40,y0+30],[-40,y1-30],[40,y1-30]].map(([a,y])=>[[x+a,y,F.zr],[0,0,1]])),{parent:'psu',head:'pan',basis:'doc',specBasis:'doc'});
  P('psu-cable-cover','כיסוי כבלי ספק','PSU cable cover',{d:[0,0,-1],k:42},[[rbox(-30,30,y0-26,y0-.5,zp-26,zp-.02,3,.6,'z').subtract(rbox(-28,28,y0-30,y0+3,zp-24,zp+1,2,0,'z')),'pblack']],xs.map(x=>T(x,0,0)));
  S('psu-cable-cover-screw','בורג כיסוי כבלים','Cable cover screw','M3*8',xs.flatMap(x=>mir(s=>[[x+s*25,y0-13,zp-26],[0,0,-1]])).slice(0,6),{parent:'psu-cable-cover',head:'pan',basis:'doc',specBasis:'doc'});
  // bottom strip with switch and inlet (left when seen from behind = +X)
  ctx({asm:'rear',step:6,src:['core','up5']});
  P('rear-strip','כיסוי ניהול כבלים תחתון','Rear cable management, lower',{d:[0,0,-1],k:44},[[box(-240,240,59,85,zp-20,zp-.02).subtract(U(box(-238.6,238.6,60.4,83.6,zp-18.6,zp+1),box(178,226,62,82,zp-30,zp-10))),'powder']]);
  S('rear-strip-screw','בורג כיסוי תחתון','Lower cover screw','M3*4',[-225,-80,70,165].map(x=>[[x,72,zp-20],[0,0,-1]]),{parent:'rear-strip',head:'pan',basis:'doc',specBasis:'doc'});
  P('power-switch','מתג הפעלה','Power switch',{d:[0,0,-1],k:48},[[rbox(180,196,62.4,81.6,zp-21.4,zp-3,1.4,.4,'z').subtract(box(182.4,193.6,64.6,79.4,zp-23,zp-18)),'black'],[box(182.6,193.4,64.8,79.2,zp-20.6,zp-18.01).subtract(box(180,195,72,80,zp-22,zp-19.8)),'red']]);
  P('power-inlet','שקע חשמל IEC','IEC power inlet',{d:[0,0,-1],k:48},[[rbox(200,225,62.4,81.6,zp-21.4,zp-2,1.4,.4,'z').subtract(rbox(203,222,64.6,79.4,zp-23,zp-6,2,0,'z')),'black'],[U([207,212.5,218].map(x=>box(x-1,x+1,70,75,zp-17,zp-5.9))),'zinc']]);
  P('rating-label','תווית נתונים','Rating label',{d:[0,0,-1],k:50,basis:'photo'},[[box(100,150,63,81,zp-20.4,zp-20.02),'label']]);
  S('switch-cover-screw','בורג כיסוי המתג','Switch cover screw','M3*8',[[[233,72,zp-20],[0,0,-1]]],{parent:'rear-strip',basis:'doc',specBasis:'doc'});
  P('psu-wire','חוט ספק','PSU wiring',{d:[0,0,-1],k:34,basis:'est'},[[U([-3,0,3].map(q=>path([[-150+q,y0+14,zp-15],[-150+q,y0-6,zp-13],[-140,80,zp-12+q*.6],[-20,72+q,zp-11],[130,72+q,zp-10],[172,72+q,zp-9]],1.1,{n:6}))),'black'],[U([-3,3].map(q=>path([[q,y1-20,zp-10],[q,y0+4,zp-14],[q*2,86,zp-13]],1.4,{n:6}))),'red']]);
  // buddy box
  ctx({asm:'rear',step:6,src:['core','ext']}); const by0=354,by1=429,bx=88,bz=44;
  P('buddy-box','תיבת הלוח הראשי','XL buddy box',{d:[0,0,-1],k:30},[[box(-bx,bx,by0,by1,zp-bz,zp-.02).subtract(box(-bx+1.4,bx-1.4,by0+1.4,by1+2,zp-bz-2,zp-1.42)).add(U(mir(s=>[by0+14,by1-10].map(y=>box(s*bx-(s>0?0:9),s*bx+(s>0?9:0),y-5,y+5,zp-1.42,zp-.02))))),'powder']]);
  P('xlbuddy','לוח ראשי XLBuddy','XLBuddy board',{d:[0,0,-1],k:36},pcb(164,68,{chips:[[-6,2,14,14,1.4],[40,14,8,8,1.2],[56,14,8,8,1.2],[-46,12,8,8,1.2],[-62,12,8,8,1.2],[18,-14,8,8,1.2]],conns:[[-70,-26,10,8],[-54,-26,12,8],[-36,-26,12,8],[-8,-27,22,7],[18,-27,12,7],[40,-26,14,8],[60,-26,12,8]],blacks:[[72,22,14,12,9]],tall:[[-28,24,16,16,12]],caps:[[4,24,5,10],[18,24,5,10],[30,-6,5,10]],holes:[[-78,-30],[78,-30],[-78,30],[78,4]],fill:60}),[mat(T(0,(by0+by1)/2+1,zp-10),RX(-PI/2))]);
  S('xlbuddy-screw','בורג לוח ראשי','Main board screw','M3*6',[[-78,-30],[78,-30],[-78,30],[78,4]].map(([x,z])=>[[x,(by0+by1)/2+1-(-z)*0+z*1,zp-11.6],[0,0,-1]]),{parent:'xlbuddy',basis:'photo',specBasis:'est',m:'zinc'});
  P('splitter','לוח מפצל','Splitter board',{d:[0,0,-1],k:40,src:['core','up5'],note:'מחלק את המתח והתקשורת לחמשת הראשים'},pcb(150,34,{conns:[-60,-36,-12,12,36].map(x=>[x,2,16,10,8]),blacks:[[62,0,14,20,10]],caps:[[-70,-10,3,6]],holes:[[-71,13],[71,13]],fill:24}),[mat(T(0,by0+22,zp-30),RX(-PI/2))]);
  P('buddy-cover','כיסוי תיבת הלוח הראשי','XL buddy box cover',{d:[0,0,-1],k:60},[[U(box(-bx-1.6,bx+1.6,by0-1.6,by1+1.6,zp-bz-1.6,zp-bz),...mir(s=>box(s>0?bx+.1:-bx-1.6,s>0?bx+1.6:-bx-.1,by0,by1,zp-bz-.1,zp-bz+14))).subtract(U(mir(s=>[by0+18,by1-18].map(y=>box(s*70-2,s*70+2,y-5,y+5,zp-bz-4,zp-bz+1))))),'powder']]);
  S('buddy-cover-screw','בורג כיסוי הלוח','Buddy box cover screw','M3*6',mir(s=>[by0+15,by1-21].map(y=>[[s*70,y,zp-bz-1.6],[0,0,-1]])).flat(),{parent:'buddy-cover',basis:'doc',specBasis:'est'});
  P('rear-upper','כיסוי ניהול כבלים עליון','Rear cable management, upper',{d:[0,.4,-1],k:64},[[U(box(-250,250,441,476,-356,-354.4),box(-250,250,441,442.6,-354.5,-338),...mir(s=>rbox(s*262-14,s*262+14,446,478,-356,-334,4,1,'z').subtract(rbox(s*262-10,s*262+10,450,470,-360,-330,3,0,'z')))),'powder']]);
  S('rear-upper-screw','בורג כיסוי עליון','Upper cable cover screw','M3*5',[-190,-70,70,190].map(x=>[[x,460,-356],[0,0,-1]]),{parent:'rear-upper',head:'pan',basis:'doc',specBasis:'doc'});
  if(plus) fan('elec-fan','מאוורר לאלקטרוניקה','Electronics fan',{d:[0,0,-1],k:44,src:['blog'],note:'תוספת של XL+'},mat(T(-60,by1-26,zp-31),RX(-PI/2)),{size:40,th:10});
  // wiring from the box to motors, bed and screen
  P('rear-loom-l','צמה אחורית שמאלית','Rear loom, left',{d:[0,0,-1],k:46,basis:'photo'},[[U([-3,0,3].map(q=>path([[-60+q,by1-14,zp-18],[-66+q,by1+3,zp-22],[-120,444+q,zp-7],[-216,448+q,zp-7],[-250,462+q,zp-20],[-256+q,484,zp-24]],1.2,{n:6}))),'wire']]);
  P('rear-loom-r','צמה אחורית ימנית','Rear loom, right',{d:[0,0,-1],k:46,basis:'photo'},[[U([-3,0,3].map(q=>path([[60+q,by1-14,zp-18],[66+q,by1+3,zp-22],[120,444+q,zp-7],[216,448+q,zp-7],[250,462+q,zp-20],[256+q,484,zp-24]],1.2,{n:6}))),'braid']]);
};
