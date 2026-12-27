import { cs,rect,circ,ext,cham,soft,rbox,cyl,cone,tube,H,path,spring,gear,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { asm,ctx,P,S } from '../../engine/reg.mjs';
import { motor,rail,carriage,bearing,idler,slots } from '../../engine/std.mjs';
import { bx as box, Un as U, F,mir,PI,beamX,beamZ,beltLine,ribbon,honey,word,inst } from './util.mjs';
export const XY={ zb:75, yA:545, yB:560, bw:9, xm:264, zm:-336, xi2:248, zf:300, r:8 };
export const corexy=(o={})=>{ asm('xy','מסגרת ומערכת CoreXY'); const {zf,zr,dy0,dy1,top,zback}=F, yc=(dy0+dy1)/2, {zb,yA,yB,bw,xm,zm,xi2,r}=XY;
  ctx({asm:'xy',step:10,src:['core']});
  P('xy-rear','פרופיל אחורי עליון','CoreXY rear extrusion',{k:0,d:[0,0,0],basis:'photo'},[[beamX(-239.98,239.98,yc,zr+20),'black']]);
  P('xy-side','פרופיל צד עליון','CoreXY side extrusion',{d:[1,0,0],k:20,basis:'photo'},[[beamZ(-300,283,260,yc),'black']]);
  P('xy-side-l','פרופיל צד עליון, שמאלי','CoreXY side extrusion, left',{d:[-1,0,0],k:20,basis:'photo'},[[beamZ(-300,283,-260,yc),'black']]);
  S('xy-frame-screw','בורג חיבור מסגרת עליונה','CoreXY frame screw','M4*16',mir(s=>[-256,-232].map(z=>[[s*280,yc,z],[s,0,0]])).flat(),{parent:'xy-side',basis:'est'});
  // Y rails lie on the side extrusions
  mir(s=>{ const n=s<0?'l':'r',he=s<0?'שמאלית':'ימנית'; rail('y-rail-'+n,'מסילת Y '+he,'Y linear rail '+n,{d:[0,1,0],k:24,basis:'photo'},T(s*254,dy1,0),{a0:-250,a1:274,w:12,h:8,pitch:60,spec:'M3*8'}); carriage('y-car-'+n,'עגלת Y '+he,'Y carriage '+n,{d:[0,1,0],k:26,basis:'photo'},T(s*254,dy1,0),{z:zb+8,w:27,l:45,h1:13}); });
  // rear corners
  ctx({asm:'xy',step:11,src:['core','xyp']});
  mir(s=>{ const n=s<0?'l':'r', he=s<0?'שמאלי':'ימני', yb=s<0?yA:yB; motor('xy-motor-'+n,'מנוע XY '+he,'XY motor '+n,{d:[0,-1,0],k:40},T(s*xm,536,zm),{len:40,shaft:s<0?20:36,pulley:s<0?[yA-536-1.2,yA-536+bw+1.2,r]:[yB-536-1.2,yB-536+bw+1.2,r],pd:[0,1,0]}); });
  const backShell=(()=>{ let g=rbox(-25,25,488,580,-23,40,3,1); g=g.subtract(U(box(-21.6,21.6,480,535.9,-21.4,21.4),box(-22,22,541.5,577,-20,45),box(-40,40,540,572,-14,60).intersect(box(-40,22,540,572,-14,60)),cyl('y',0,0,12,530,545,28),box(14,40,498,528,-15,15),...[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>cyl('y',a*15.5,b*15.5,1.7,520,560,10)),box(-40,40,480,527,21.3,60))); return g; })();
  P('xy-back','גב CoreXY מודפס, ימני','CoreXY back, right',{d:[1,0,-.6],k:44},[[backShell,'pblack']],[T(xm,0,zm)]);
  P('xy-back-l','גב CoreXY מודפס, שמאלי','CoreXY back, left',{d:[-1,0,-.6],k:44},[[backShell.mirror([1,0,0]),'pblack']],[T(-xm,0,zm)]);
  S('xy-motor-screw','בורג מנוע XY','XY motor screw','M3*8',mir(s=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[s*xm+a*15.5,541.5,zm+b*15.5],[0,1,0]])).flat(),{parent:'xy-back',basis:'doc',specBasis:'doc'});
  S('xy-back-screw','בורג גב CoreXY','CoreXY back screw','M3*35',mir(s=>[[s*(xm+21),577,zm+34],[s*(xm-19),577,zm+34]].map(p=>[p,[0,1,0]])).flat(),{parent:'xy-back',basis:'doc',specBasis:'doc'});
  S('xy-back-axle','ציר גלגלת אחורית','Rear pulley axle screw','M5*30',mir(s=>[[s*xi2,577,zm],[0,1,0]]),{parent:'xy-back',basis:'photo',specBasis:'est'});
  P('xy-nut','אום M3nN','M3nN nut',{d:[0,-1,0],k:50,note:'אומים בחלקים המודפסים, מספרן מהמדריך'},[[cyl('y',0,0,3.2,0,2.4,6).subtract(cyl('y',0,0,1.5,-1,4,10)),'zinc']],mir(s=>[T(s*(xm+21),542,zm+34),T(s*(xm-19),542,zm+34)]).flat());
  const pul=(id,he,en,at,k,step=11)=>P(id,he,en,{d:[0,1,0],k,step,basis:'doc'},[[U(tube('y',0,0,r-.75,4.2,0,bw,28),tube('y',0,0,r+1.6,4.2,-1.2,0,28),tube('y',0,0,r+1.6,4.2,bw,bw+1.2,28)),'alu'],[tube('y',0,0,4.18,2.55,-1.2,bw+1.2,16),'steel']],at);
  pul('xy-idler-rear','גלגלת אחורית','Rear belt pulley',[T(-xi2,yB,zm),T(xi2,yA,zm)],46);
  pul('xy-idler-front','גלגלת מותחן קדמית','Front tensioner pulley',[T(-xm,yA,XY.zf),T(xm,yB,XY.zf)],46,12);
  const ycp=[[-xi2,yA,zb+8],[xi2,yA,zb-8],[xi2,yB,zb+8],[-xi2,yB,zb-8]]; pul('xy-idler-car','גלגלת עגלת Y','Y carriage pulley',ycp.map(p=>T(...p)),46,10);
  P('xy-oring','טבעת גומי','O-ring',{d:[0,1,0],k:47,step:12,note:'במדריך: שתי טבעות לכל גלגלת קדמית וחמש לכל פינה אחורית'},[[tube('y',0,0,7,5.6,0,1.15,18),'rubber']],[...mir(s=>[T(s*xm,(s<0?yA:yB)-2.4,XY.zf),T(s*xm,(s<0?yA:yB)+bw+1.25,XY.zf)]).flat(),...mir(s=>[0,1.2,2.4].map(q=>T(s*xi2,(s<0?yB:yA)+bw+1.25+q,zm)).concat([0,1.2].map(q=>T(s*xi2,(s<0?yB:yA)-2.4-q,zm)))).flat()]);
  // belts: A at the lower level, B at the upper one
  ctx({asm:'xy',step:13,src:['belt','core']}); const bh=o.plus?bw:bw;
  const LA=[[-xm,-zm,r,1],[-xi2,-(zb-0)-0,0,0]];
  // (u,v)=(x,-z): run clockwise/counter as the belt goes: rear-left motor, front-left, Y-left, Y-right, rear-right
  const line=(s)=>beltLine([[s*-xm,-zm,r,s],[s*-xm,-XY.zf,r,s],[s*-xi2,-(zb+8),r,s*-1].map((v,i)=>v),[s*xi2,-(zb-8),r,s],[s*xi2,-zm,r,s]].map(([u,v,q,t])=>[u,v,q,t]));
  const fix=(s)=>{ // walk: motor(rear) -> front idler -> Y carriage near -> Y carriage far -> rear far
    const L=[[s*-xm,-zm,r,s*1],[s*-xm,-XY.zf,r,s*1],[s*-xi2,-(zb+8),r,s*-1],[s*xi2,-(zb-8),r,s*1],[s*xi2,-zm,r,s*1]]; return beltLine(L); };
  const bg=(s,y)=>ext('y',ribbon(fix(s).map(([u,v])=>[u,-v]),1.5),y,y+bh);
  P('belt-a','רצועה תחתונה','Lower belt',{d:[0,1,0],k:60,note:o.plus?'רצועת 1.5GT ב-XL+':'רצועת GT2'},[[bg(1,yA),'umber']]);
  P('belt-b','רצועה עליונה','Upper belt',{d:[0,1,0],k:62},[[bg(-1,yB),'umber']]);
  // front corners with the tensioners
  ctx({asm:'xy',step:12,src:['xyp','core']});
  const fc=(()=>{ let g=cham('x',rect(283.2,F.zf+17,488,582,3),-28,24,1.6); g=g.subtract(U(box(-25,21,528,578,270,F.zf+9),box(-25,21,491,524.5,287,F.zf+14.5).subtract(box(-25,21,504,507,287,F.zf+15)),cyl('z',0,498,4.2,F.zf,F.zf+20,6),cyl('y',0,300,2.6,500,600,14))); return g; })();
  P('xy-front','פינה קדמית עם מותחן, ימנית','CoreXY front, right',{d:[.5,0,1],k:48},[[fc,'pblack']],[T(xm,0,0)]);
  P('xy-front-l','פינה קדמית עם מותחן, שמאלית','CoreXY front, left',{d:[-.5,0,1],k:48},[[fc.mirror([1,0,0]),'pblack']],[T(-xm,0,0)]);
  P('xy-front-cap','מכסה פינה קדמית','CoreXY front cap',{d:[0,0,1],k:52,basis:'photo'},[[rbox(-18,18,530,576,322.05,324.6,3,.8,'z'),'pblack']],mir(s=>T(s*(xm+2)-s*4,0,0)));
  P('xy-tension-block','גוש מותחן','Tensioner block',{d:[0,1,0],k:45,basis:'photo'},[[rbox(-11,11,528.2,539,288,F.zf+8.8,1.6,.5).subtract(cyl('y',0,300,2.55,520,545,14)),'pblack']],mir(s=>T(s*xm,0,0)));
  S('xy-tension-axle','ציר גלגלת קדמית','Front pulley axle screw','M5*40',mir(s=>[[s*xm,578,XY.zf],[0,1,0]]),{parent:'xy-front',basis:'photo',specBasis:'est'});
  S('xy-tension-screw','בורג מתיחה','Tensioner screw','M3*30',mir(s=>[[s*xm,498,F.zf+12],[0,0,1]]),{parent:'xy-front',basis:'doc',specBasis:'est'});
  S('xy-front-screw','בורג פינה קדמית','CoreXY front screw','M3*10',mir(s=>[[s*(xm+10),515,F.zf+14.5],[s*(xm-10),515,F.zf+14.5]].map(p=>[p,[0,0,1]])).flat(),{parent:'xy-front',basis:'doc',specBasis:'doc'});
  P('xy-bracket','זווית חיבור קדמית','Fixing bracket',{d:[0,-1,0],k:51},[[U(box(-9,9,483.6,485.9,262,282.9),box(-9,9,478,485.9,280.6,282.9)),'zinc']],mir(s=>T(s*xm,0,0)));
  S('xy-bracket-screw','בורג זווית','Fixing bracket screw','M3*10',mir(s=>[[s*xm,483.6,270],[0,-1,0]]),{parent:'xy-bracket',head:'pan',m:'zinc',basis:'doc',specBasis:'doc'});
  P('xy-bracket-rear','זווית חיבור אחורית','Rear fixing bracket',{d:[0,-1,0],k:51},[[U(box(-10,10,483.6,485.9,-299,-268),box(-10,10,470,485.9,-301.3,-299)).subtract(cyl('z',0,476,1.7,-310,-290,10)),'zinc']],mir(s=>T(s*xm,0,0)));
  S('xy-bracket-rear-screw','בורג זווית אחורית','Rear bracket screw','M3*10',mir(s=>[[s*xm,483.6,-274],[0,-1,0]]),{parent:'xy-bracket-rear',head:'pan',m:'zinc',basis:'doc',specBasis:'doc'});
  S('xy-bracket-rear-screw8','בורג זווית אחורית, קצר','Rear bracket screw, short','M3*8',mir(s=>[[s*xm,483.6,-290],[0,-1,0]]),{parent:'xy-bracket-rear',head:'pan',m:'zinc',basis:'doc',specBasis:'doc'});
  // Y carriages: printed base and top hold two pulleys each
  ctx({asm:'xy',step:10,src:['xyp']});
  P('y-carriage-base','בסיס עגלת Y','Y carriage base',{d:[0,-1,0],k:43},[[rbox(-36,17,539.2,542.6,zb-24,zb+40,3,.5).subtract(U(cyl('y',0,zb+8,2.6,500,600,14),cyl('y',0,zb-8,2.6,500,600,14))),'pblack']],[T(xi2,0,0),mat(T(-xi2,0,0)).multiply(T(0,0,0))].map((m,i)=>i?mat(T(-xi2+19,0,0),T(0,0,0)):m));
  P('y-carriage-top','כיסוי עגלת Y','Y carriage top',{d:[0,1,0],k:52},[[U(rbox(-36,17,572.2,574.8,zb-24,zb+40,3,.6),box(-36,-20,542.7,572.3,zb+18,zb+40)).subtract(U(cyl('y',0,zb+8,2.6,500,600,14),cyl('y',0,zb-8,2.6,500,600,14),box(-60,-19,547,567,zb+17.9,zb+38.1))),'pblack']],[T(xi2,0,0)]);
  P('y-carriage-top-l','כיסוי עגלת Y, שמאלי','Y carriage top, left',{d:[0,1,0],k:52},[[U(rbox(-17,36,572.2,574.8,zb-24,zb+40,3,.6),box(20,36,542.7,572.3,zb+18,zb+40)).subtract(U(cyl('y',0,zb+8,2.6,500,600,14),cyl('y',0,zb-8,2.6,500,600,14),box(19,60,547,567,zb+17.9,zb+38.1))),'pblack']],[T(-xi2,0,0)]);
  S('y-carriage-screw10','בורג עגלת Y','Y carriage screw','M3*10',mir(s=>[[s*(xi2+6-10),542.6,zb+18],[s*(xi2+6+10),542.6,zb+18],[s*(xi2+6+10),542.6,zb-2]].map(p=>[p,[0,1,0]])).flat(),{parent:'y-carriage-base',basis:'doc',specBasis:'doc'});
  S('y-carriage-screw30','בורג ארוך לעגלת Y','Y carriage long screw','M3*30',mir(s=>[[s*(xi2+13),574.8,zb-19],[s*(xi2-31),574.8,zb-19],[s*(xi2+13),574.8,zb+35],[s*(xi2-31),574.8,zb-8]].map(p=>[p,[0,1,0]])).flat(),{parent:'y-carriage-top',basis:'doc',specBasis:'doc'});
  S('y-carriage-axle','ציר גלגלת בעגלה','Y carriage pulley axle','M5*35',ycp.map(([x,y,z])=>[[x,574.8,z],[0,1,0]]),{parent:'y-carriage-top',basis:'photo',specBasis:'est'});
  // covers
  ctx({asm:'xy',step:15,src:['xyp']});
  const sideSec=cs([[230,top],[287,top],[287,489],[285.4,489],[285.4,top-1.6],[231.6,top-1.6],[231.6,top-7],[230,top-7]]);
  P('xy-cover-side','כיסוי צד עליון','CoreXY side cover',{d:[1,.7,0],k:70},[[ext('z',sideSec,-292,283),'powder']]);
  P('xy-cover-side-l','כיסוי צד עליון, שמאלי','CoreXY side cover, left',{d:[-1,.7,0],k:70},[[ext('z',sideSec,-292,283).mirror([1,0,0]),'powder']]);
  S('xy-cover-screw','בורג כיסוי צד','Side cover screw','M3*6',mir(s=>[-250,0,240].map(z=>[[s*287,506,z],[s,0,0]])).flat(),{parent:'xy-cover-side',head:'pan',basis:'doc',specBasis:'doc'});
  const mesh=(()=>{ let s=rect(-238,238,488,582,4); const L=[]; for(let i=0;i<5;i++) L.push(honey(-232+i*93.2,-232+i*93.2+91.2-0,500,574,6,1.8)); return ext('z',s.subtract(CrossSection.union(L)),zback,zback+1.6).add(U(box(-238,238,480,489.5,zback,zback+1.6),box(-238,238,480,481.6,zback,zback+26))); })();
  P('xy-rear-mesh','רשת כוורת אחורית','Rear honeycomb cover',{d:[0,.3,-1],k:72,basis:'photo'},[[mesh,'powder']]);
  S('xy-rear-mesh-screw','בורג כיסוי אחורי','Rear cover screw','M3*6',[-226,0,226].flatMap(x=>[494,577].map(y=>[[x,y,zback],[0,0,-1]])),{parent:'xy-rear-mesh',head:'pan',basis:'doc',specBasis:'doc'});
  // LED strips under the side beams
  P('led-strip','פס תאורה','LED strip',{d:[0,-1,0],k:30,step:14,src:['xyp']},[[box(-5,5,483.2,485.9,42,256),'alu'],[box(-4,4,481.4,483.19,44,254),'label'],[U([...Array(16)].map((_,i)=>box(-2,2,480.6,481.38,48+i*13,52+i*13))),'yellow']],mir(s=>T(s*250,0,0)));
  P('led-clip','תופסן פס תאורה','LED strip clip',{d:[0,-1,0],k:31,step:14,basis:'est'},[[U(box(-7,-5.1,480,489,-4,4),box(5.1,7,480,489,-4,4),box(-7,7,480-.0,480.5,-4,4)),'pblack']],mir(s=>[60,150,240].map(z=>T(s*250,0,z))).flat());
  // side Wi-Fi antenna, rear left
  P('wifi-holder','תושבת אנטנה','Wi-Fi antenna holder',{d:[-1,.2,-.4],k:74,src:['ext']},[[rbox(-303,-289.2,540,566,-330,-306,2,.8).subtract(cyl('y',-296,-318,3.3,550,570,16)),'pblack']]);
  P('wifi-antenna','אנטנת Wi-Fi','Wi-Fi antenna',{d:[0,1,0],k:76,parent:'wifi-holder',src:['ext']},[[U(cyl('y',-296,-318,3.2,552,574,16),cham('y',circ(-296,-318,4.6,16),574,668,1.4)),'black'],[tube('y',-296,-318,5,3.3,566.1,570,6),'gold']]);
  S('wifi-screw','בורג תושבת האנטנה','Antenna holder screw','M3*10',[-325,-311].map(z=>[[-303,546,z],[-1,0,0]]),{parent:'wifi-holder',basis:'doc',specBasis:'doc'});
};
