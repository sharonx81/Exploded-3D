import { cs,rect,circ,ext,cham,soft,rbox,cyl,cone,tube,H,path,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { asm,ctx,P,S } from '../../engine/reg.mjs';
import { blower } from '../../engine/std.mjs';
import { bx as box, Un as U, F,mir,PI,word,honey,basis } from './util.mjs';
// enclosure of the XL+: metal hood with clear panels on top of the CoreXY, pleated cover below it
export const enclosure=(o={})=>{ const T0=F.top+.1, YT=895, YF=790, ZF=290, ZB=-359.4, ZK=-120, xo=286;
  const slope=(z)=>YT+(YF-YT)*(z-ZK)/(ZF-ZK), ang=Math.atan2(YT-YF,ZF-ZK); // height of the hood above z on the sloped part
  const prof=(d)=>cs([[ZB+d,T0+d],[ZF-d,T0+d],[ZF-d,YF-d*.88],[ZK-d*.12,YT-d],[ZB+d,YT-d]]);
  const onSlope=(z,lift=0)=>basis([0,slope(z)+lift*Math.cos(ang),z+lift*Math.sin(ang)],[1,0,0],[0,Math.cos(ang),Math.sin(ang)],[0,-Math.sin(ang),Math.cos(ang)]); // local y = outward, z = downhill
  asm('hood','מארז עליון וסינון HEPA'); ctx({asm:'hood',step:17,src:['enc1','encl']});
  const rivet=[[U(cham('y',circ(0,0,3.6,12),0,1.8,0,.7),cyl('y',0,0,1.75,-6,.1,8),cone('y',0,0,1.75,2.3,-5.4,-2.6,8)),'black']];
  // side frames: outer sheet, inward lips
  const sf=U(ext('x',prof(0).subtract(prof(34)),xo-1.6,xo),ext('x',prof(0).subtract(prof(1.6)),xo-34,xo-1.5)).subtract(U(box(200,300,T0-2,T0+1.7,ZB+36,ZF-36)));
  P('hood-side','מסגרת צד ימנית','Enclosure frame, right',{d:[1,.15,0],k:20},[[sf,'powder']]);
  P('hood-side-l','מסגרת צד שמאלית','Enclosure frame, left',{d:[-1,.15,0],k:20},[[sf.mirror([1,0,0]),'powder']]);
  const sp=ext('x',prof(20),xo-4.7,xo-1.7);
  P('hood-side-panel','חלון צד','Clear side panel',{d:[1,0,0],k:14},[[sp,'clear']],[T(0,0,0),T(-2*xo+6.4,0,0)]);
  const rv=[]; const edge=[[ZB+27,T0+27],[ZF-27,T0+27],[ZF-27,YF-24],[ZK-4,YT-27],[ZB+27,YT-27]]; const cnt=[5,3,4,2,2]; edge.forEach((a,i)=>{ const b=edge[(i+1)%5]; for(let k=0;k<cnt[i];k++){ const t=k/cnt[i]; rv.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]); } });
  P('hood-rivet','מסמרת ניילון','Nylon rivet',{d:[1,0,0],k:26,local:false,note:'16 בכל חלון צד'},rivet,rv.map(([z,y])=>mat(T(xo,y,z),RZ(-PI/2)))); 
  P('hood-rivet-l','מסמרת ניילון שמאלית','Nylon rivet, left',{d:[-1,0,0],k:26},rivet,rv.map(([z,y])=>mat(T(-xo,y,z),RZ(PI/2))));
  // back sheet: back wall and flat roof in one bent part
  const fx=30, fy=745, fs=58; let back=U(box(-252,252,T0,YT,ZB,ZB+1.5),box(-252,252,YT-1.5,YT,ZB,ZK)).subtract(U(box(fx-fs,fx+fs,fy-fs,fy+fs,ZB-2,ZB+4),...mir(s=>cyl('z',fx+s*70,fy+30,4,ZB-3,ZB+5,16)),box(-200,-184,600,608,ZB-3,ZB+5)));
  P('hood-back','גב וגג פח','Back panel',{k:0,d:[0,0,0],note:'פח אחד מכופף: גב וחלק ישר של הגג'},[[back,'powder']]);
  const lipSc=(id,he,en,list,par)=>S(id,he,en,'M4*5',list,{parent:par,head:'pan',basis:'doc',specBasis:'doc'});
  lipSc('hood-back-screw','בורג גב המארז','Back panel screw',mir(s=>[610,740,870].map(y=>[[s*256.5,y,ZB],[0,0,-1]]).concat([-330,-240,-150].map(z=>[[s*256.5,YT,z],[0,1,0]]))).flat(),'hood-back');
  // strip across the slope that carries the hinges
  P('hood-support','קורת חיזוק','Frame support',{d:[0,1,.2],k:30},[[U(rbox(-251.9,251.9,-1.5,0,-22,22,2,.2),box(-251.9,251.9,-14,-1.4,20.4,22),box(-251.9,251.9,-14,-1.4,-22,-20.4),...mir(s=>box(s*251.8,s*262,-3.2,-1.7,-20,20))),'powder']],[onSlope(180,0)]);
  { const M=onSlope(180,0), v=M.elements, w=(x,y,z)=>[v[0]*x+v[4]*y+v[8]*z+v[12],v[1]*x+v[5]*y+v[9]*z+v[13],v[2]*x+v[6]*y+v[10]*z+v[14]], up=[v[4],v[5],v[6]]; lipSc('hood-support-screw','בורג קורת חיזוק','Frame support screw',mir(s=>[-14,0,14].map(z=>[w(s*257,0,z),up])).flat(),'hood-support'); }
  // clear roof
  const L=(158-ZK)/Math.cos(ang);
  P('hood-roof','גג שקוף','Clear top panel',{d:[0,1,0],k:36},[[rbox(-254,254,.1,3,-L+8,20,6,.3),'clear']],[onSlope(158,0)]);
  P('hood-roof-rivet','מסמרת גג','Top panel rivet',{d:[0,1,0],k:38,parent:'hood-roof'},rivet,[...mir(s=>[0,1,2,3,4].map(i=>mat(onSlope(158,3),T(s*248,0,-L+26+i*(L-34)/4)))).flat(),...[-125,0,125].map(x=>mat(onSlope(158,3),T(x,0,12)))]);
  // bumpers the open door rests on
  P('hood-bumper','פגוש גומי','Protective bumper 20x10',{d:[0,1,0],k:40,geo:'doc'},[[cyl('y',0,0,10,0,10,24,1),'rubber']],mir(s=>mat(onSlope(150,3.2),T(s*271,-3.1,0))));
  P('hood-bumper-magnet','פגוש מגנטי','Magnetic bumper 22x6',{d:[0,1,0],k:42,geo:'doc',parent:'hood-bumper'},[[cyl('y',0,0,11,10.02,16,28,.8),'magnet']],mir(s=>mat(onSlope(150,3.2),T(s*271,-3.1,0))));
  { const v=onSlope(150,.1).elements, up=[v[4],v[5],v[6]]; S('hood-bumper-screw','בורג פגוש','Bumper screw','M4*16',mir(s=>[[s*271+v[12],v[13]+up[1]*16,v[14]+up[2]*16],up]),{parent:'hood-bumper-magnet',basis:'doc',specBasis:'doc'}); }
  // light under the support
  { const M=onSlope(180,0); P('hood-led','פס תאורה למארז','Enclosure LED strip',{d:[0,-1,0],k:32},[[rbox(-200,200,-5,-1.6,-6,6,1,.3),'alu'],[box(-197,197,-6.4,-5.01,-4.6,4.6),'label'],[U([...Array(20)].map((_,i)=>box(-190+i*20-2.5,-190+i*20+2.5,-6.9,-6.41,-2,2))),'yellow']],[M]);
    P('hood-led-cable','כבל התאורה','LED strip cable',{d:[-1,0,0],k:33},[[path([[-202,slope(180)-6,176],[-246,slope(170)-20,150],[-248,820,40],[-248,846,-110],[-247,850,-340],[-246,700,-353],[-196,604,-353],[-192,596,-366]],1.6,{n:6}),'black']]); }
  // filtration in the back wall
  ctx({asm:'hood',step:17,src:['enc1','encl']});
  const pl=[]; for(let i=0;i<26;i++) pl.push([ -56+i*112/25, i%2?-3.6:3.6 ]);
  const pleat=cs([...pl.map(([u,w])=>[w+.7,u]),...[...pl].reverse().map(([u,w])=>[w-.7,u])]);
  P('hepa','מסנן HEPA','HEPA filter',{k:8,d:[0,0,1]},[[ext('x',pleat,fx-54.5,fx+54.5).translate([0,fy,ZB+8]),'label'],[box(fx-57.6,fx+57.6,fy-57.6,fy+57.6,ZB+1.6,ZB+14).subtract(box(fx-54.6,fx+54.6,fy-56.4,fy+56.4,ZB,ZB+20)),'uigrey']]);
  P('hepa-tab','לשונית שליפה','Filter pull tab',{d:[0,0,1],k:10,basis:'photo'},[[box(fx-8,fx+8,fy-55,fy-46,ZB+12.4,ZB+13.4),'braid']]);
  P('filter-holder','מחזיק מסנן ומאוורר','Filter and fan holder',{d:[0,0,-1],k:10},[[U(rbox(fx-64,fx+64,fy-62,fy+62,ZB-1.7,ZB-.05,3,.2,'z'),...mir(s=>rbox(fx+s*72-8,fx+s*72+8,fy+22,fy+38,ZB-1.7,ZB-.05,2,.2,'z')),...mir(s=>rbox(fx+s*72-8,fx+s*72+8,fy-38,fy-22,ZB-1.7,ZB-.05,2,.2,'z'))).subtract(U(cyl('z',fx,fy,34,ZB-4,ZB+4,40))),'powder']]);
  blower('filter-fan','מפוח סינון','Filtration blower',{d:[0,0,-1],k:16},mat(T(fx-6,fy+4,ZB-1.8),RX(-PI/2)),{R:50,th:27,w:40,out:6});
  S('filter-fan-screw','בורג מפוח','Blower screw','M4*12',[[-44,40],[40,-44]].map(([a,b])=>[[fx-6+a*.98,fy+4+b*.98,ZB-30.2],[0,0,-1]]),{parent:'filter-fan',basis:'doc',specBasis:'doc'});
  P('filter-cover','כיסוי הסינון','Filtration cover',{d:[0,0,-1],k:30},[[U(box(fx-63,fx+63,fy-60,fy+60,ZB-36,ZB-1.75).subtract(box(fx-61.5,fx+61.5,fy-58.5,fy+58.5,ZB-34.5,ZB)),...mir(s=>[30,-30].map(q=>box(fx+s*61.6,fx+s*80,fy+q-8,fy+q+8,ZB-3.3,ZB-1.75)))).subtract(U([...Array(8)].map((_,i)=>box(fx-50+i*13,fx-43+i*13,fy-63,fy-57,ZB-28,ZB-10)))),'powder']]);
  lipSc('filter-cover-screw','בורג כיסוי הסינון','Filtration cover screw',mir(s=>[30,-30].map(q=>[[fx+s*72,fy+q,ZB-3.3],[0,0,-1]])).flat(),'filter-cover');
  P('filter-cable','כבל המפוח','Blower cable',{d:[0,-1,-.4],k:34},[[path([[fx-40,fy-52,ZB-16],[fx-46,fy-66,ZB-14],[-60,640,ZB-8],[-150,606,ZB-6],[-192,598,ZB-6]],1.7,{n:6}),'black']]);
  P('filter-ziptie','אזיקון למפוח','Blower zip tie',{d:[0,0,-1],k:36},[[box(-101,-97,618,628,ZB-10.5,ZB-1).subtract(box(-103,-95,620,626,ZB-9,ZB-2)),'black']]);
  P('encl-board-cover','כיסוי לוח המארז','Enclosure board cover',{d:[0,0,-1],k:20,src:['enc2']},[[box(-240,-160,586,622,ZB-20,ZB-.05).subtract(box(-238.4,-161.6,587.6,620.4,ZB-18.4,ZB+1)).subtract(U([0,1,2].map(i=>box(-232+i*24,-216+i*24,584,589,ZB-15,ZB-5)))),'powder']]);
  P('encl-board','לוח מפצל של המארז','Enclosure splitter',{d:[0,0,-1],k:18,src:['enc2']},[[box(-236,-164,590,618,ZB-11,ZB-9.4),'pcb'],[U([0,1,2].map(i=>box(-232+i*24,-217+i*24,591,599,ZB-17.8,ZB-11.02))),'cream'],[box(-190,-180,604,614,ZB-13,ZB-11.02),'chip']]);
  S('encl-board-screw','בורג המפצל','Splitter screw','M3*6',mir(s=>[[-200+s*31,611,ZB-11],[0,0,-1]]),{parent:'encl-board',basis:'doc',specBasis:'doc',src:['enc2']});
  S('encl-cover-screw','בורג כיסוי הלוח','Board cover screw','M3*10',mir(s=>[[-200+s*37,604,ZB-20],[0,0,-1]]),{parent:'encl-board-cover',basis:'doc',specBasis:'doc',src:['enc2']});
  P('vent-support','תומך פתח האוורור','Vent support',{d:[0,-1,-.5],k:40,src:['enc2']},[[U(box(-226,226,478.5,480,-352,-318).subtract(U([...Array(12)].map((_,i)=>box(-214+i*36,-190+i*36,470,490,-346,-326)))),box(-226,226,462,478.6,-353.5,-352)),'powder']]);
  S('vent-support-screw','בורג תומך האוורור','Vent support screw','M3*8',[[[0,470,-353.5],[0,0,-1]]],{parent:'vent-support',basis:'doc',specBasis:'doc',src:['enc2']});
  P('vent-cover','מכסה אוורור מכופף','Bent vent cover',{d:[0,-1,-.5],k:44,src:['enc2'],note:'נצמד במגנטים וסוגר את פתחי הגב לשמירת חום'},[[box(-222,222,472.4,473.9,-350,-316),'powder']]);
  P('vent-magnet','מגנט ניאודימיום','Neodymium disc magnet',{d:[0,-1,-.5],k:43,parent:'vent-cover',src:['enc2']},[[tube('y',0,0,6,1.75,474,477.4,18),'magnet']],[-180,0,180].map(x=>T(x+18,0,-333)));
  P('vent-washer','דסקית 3.2','3.2 mm washer',{d:[0,1,0],k:45,parent:'vent-cover',src:['enc2']},[[tube('y',0,0,3.6,1.65,477.42,478.1,12),'zinc']],[-180,0,180].map(x=>T(x+18,0,-333)));
  S('vent-screw','בורג מגנט','Vent magnet screw','M3*6',[-180,0,180].map(x=>[[x+18,478.1,-333],[0,1,0]]),{parent:'vent-washer',head:'pan',basis:'doc',specBasis:'doc',src:['enc2']});
  // door: front pane and a bent strip up to the hinges
  asm('door','דלת קדמית מתרוממת'); ctx({asm:'door',step:18,src:['enc1','encl']});
  const dz=ZF+.2, W=235, yb=492, zh=204, bend=[[dz,yb],[dz,YF+2],[zh,slope(zh)+2]]; const off=(t)=>{ const c=Math.cos(ang),s=Math.sin(ang); return [[dz+t,yb],[dz+t,YF+2+t*.9],[zh+t*s,slope(zh)+2+t*c]]; };
  const WW=251, strip=(t0,t1)=>cs([...off(t0),...[...off(t1)].reverse()]);
  P('door-pane','חלון הדלת','Clear door panel',{k:0,d:[0,0,0]},[[U(ext('x',strip(1.7,4.6),-W+6,W-6),...mir(s=>ext('x',strip(1.7,4.6),s>0?W-6.1:-WW+4,s>0?WW-4:-W+6.1).subtract(box(-300,300,400,590,100,400)))),'clear']]);
  const sideStrip=(x0,x1)=>ext('x',strip(4.65,6.2),x0,x1);
  const gus=(x)=>U([yb+30,YF-30].map(y=>box(x-9,x+9,y-14,y+14,dz+4.65,dz+6.2)));
  P('door-frame-r','מסגרת דלת ימנית','Door frame, right',{d:[0,0,1],k:20},[[U(sideStrip(W-24,W),sideStrip(W-.1,WW).subtract(box(200,300,400,586,100,400)),gus(W-27)),'powder']]);
  P('door-frame-l','מסגרת דלת שמאלית','Door frame, left',{d:[0,0,1],k:20},[[U(sideStrip(W-24,W),sideStrip(W-.1,WW).subtract(box(200,300,400,586,100,400)),gus(W-27)).mirror([1,0,0]),'powder']]);
  P('door-frame-bottom','מסגרת תחתונה עם ידית','Door frame, bottom',{d:[0,0,1],k:22},[[U(box(-W+24.2,W-24.2,yb,yb+18,dz+4.65,dz+6.2),box(-60,60,yb+18,yb+34,dz+4.65,dz+6.2),box(-60,60,yb+32.4,yb+34,dz+6.1,dz+20),box(-60,60,yb+20,yb+34,dz+18.4,dz+20)),'powder'],[ext('z',word('PRUSA',7).translate([-14.5,yb+23.4]),dz+20.01,dz+20.4),'uigrey']]);
  { const v=onSlope(zh+10,0); P('door-frame-top','מסגרת דלת עליונה','Door frame, top',{d:[0,.5,1],k:22},[[box(-W+24.2,W-24.2,6.7,8.2,-9,9),'powder']],[v]); }
  const dsc=mir(s=>[yb+44,yb+110,yb+176,yb+240].map(y=>[s*(W-9),y])).flat(), z1=dz+6.2;
  S('door-screw','בורג מסגרת דלת','Door frame screw','M4*8',[...dsc,...mir(s=>[[s*(W-32),yb+9],[s*66,yb+9]]).flat()].map(([x,y])=>[[x,y,z1],[0,0,1]]),{parent:'door-frame-r',head:'pan',basis:'doc',specBasis:'doc'});
  { const v=onSlope(230,0).elements, up=[v[4],v[5],v[6]], q=onSlope(230,8.3).elements; S('door-screw-top','בורג עליון למסגרת','Door frame top screw','M4*8',mir(s=>[[s*(W-9),q[13],q[14]],up]),{parent:'door-frame-r',head:'pan',basis:'doc',specBasis:'doc'}); }
  const nutAt=[...dsc,[-(W-32),yb+9],[W-32,yb+9]];
  P('door-nut','אום M4','M4 nut',{d:[0,0,-1],k:12},[[cyl('z',0,0,4,-3.4,-.1,6).subtract(cyl('z',0,0,2,-9,3,10)),'blackox']],nutAt.map(([x,y])=>T(x,y,dz+1.7)));
  P('door-nut-cover','כיסוי אום','M4 nut cover',{d:[0,0,-1],k:14,parent:'door-nut'},[[cyl('z',0,0,5.4,-6.4,-.05,14,.9).subtract(cyl('z',0,0,4.05,-3.5,1,6)),'rubber']],nutAt.map(([x,y])=>T(x,y,dz+1.7)));
  P('door-foam','רצועת איטום','Foam seal',{d:[0,0,-1],k:16},[[box(W-16,W-10,yb+60,YF-10,dz-2.4,dz+1.65),'foam'],[box(-W+10,-W+16,yb+60,YF-10,dz-2.4,dz+1.65),'foam']].map(([g,m])=>[g,m]));
  P('door-magnet','מגנט הדלת','Front panel magnet',{d:[0,0,-1],k:18},[[cyl('z',0,0,8,-4.4,1.6,20,.6),'magnet']],mir(s=>T(s*(W-28),yb+70,dz)));
  { const M=onSlope(zh,0), w=(m,x,y,z)=>{ const v=m.elements; return [v[0]*x+v[4]*y+v[8]*z+v[12],v[1]*x+v[5]*y+v[9]*z+v[13],v[2]*x+v[6]*y+v[10]*z+v[14]]; }, up=[M.elements[4],M.elements[5],M.elements[6]];
    P('door-hinge','ציר הדלת','Hinge',{d:[0,1,0],k:40},[[U(rbox(-20,20,8.3,12,1,18,2,.6),rbox(-20,-7,8.3,12,-18,1.1,2,.6),rbox(7,20,8.3,12,-18,1.1,2,.6),rbox(-6.6,6.6,8.3,12,-18,-.6,2,.6),cyl('x',12.4,0,3,-20,20,16),box(-20,20,.05,8.4,-18,-4)),'black']],mir(s=>mat(M,T(s*150,0,0))));
    S('door-hinge-screw','בורג ציר הדלת','Hinge screw','M4*12',mir(s=>mir(q=>[9,-11].map(z=>[w(M,s*150+q*12,12,z),up])).flat()).flat(),{parent:'door-hinge',basis:'doc',specBasis:'doc'}); }
  P('door-temp','מד טמפרטורה','Temperature display',{d:[0,0,-1],k:24},[[rbox(150,196,YF-52,YF-24,dz-10,dz+1.65,2,.6,'z'),'black'],[box(154,192,YF-49,YF-33,dz+1.66,dz+1.69),'uigrey']]);
  // pleated cover round the lower half
  asm('bellows','כיסוי אקורדיון'); ctx({asm:'bellows',step:18,src:['encl']});
  const xi=262,xe=275,zi=275,ze=288,z0=38, y0=92,y1=474,n=11, st=(y1-y0)/n; const R=(d,g)=>rect(-(xi+d*(xe-xi))+g,(xi+d*(xe-xi))-g,-200,zi+d*(ze-zi)-g,4,6);
  const zig=(g)=>U([...Array(n)].flatMap((_,i)=>{ const a=y0+i*st; return [H(ext('y',R(0,g),a,a+.02),ext('y',R(1,g),a+st*.5,a+st*.5+.02)),H(ext('y',R(1,g),a+st*.5,a+st*.5+.02),ext('y',R(0,g),a+st-.02,a+st))]; }));
  P('bellows','כיסוי אקורדיון מגנטי','Magnetic bellows cover',{d:[0,0,1],k:10,note:'מתקפל לפתיחה ונצמד במגנטים'},[[zig(0).subtract(U(zig(1.5),box(-400,400,0,700,-300,z0))),'foam']]);
  const band=(ya,yb2,t=1.5)=>box(-xe,xe,ya,yb2,z0,ze-1).subtract(box(-xe+t,xe-t,ya-1,yb2+1,z0-9,ze-1-t));
  let low=band(58,90).subtract(U(...mir(s=>ext('z',honey(s>0?104:-262,s>0?262:-104,62,86,4.6,1.7),ze-6,ze+2))));
  P('bellows-low','מסגרת תחתונה מחוררת','Lower frame with vents',{k:0,d:[0,0,0],basis:'photo'},[[low.add(U(mir(s=>box(s*(xe-14),s*(xe-1.4),58,59.5,z0,ze-3)))),'powder']]);
  P('bellows-top','מסגרת עליונה לאקורדיון','Upper bellows frame',{d:[0,1,0],k:20,basis:'photo'},[[band(475,486),'powder']]);
  const mg=[...mir(s=>[70,150,230].map(z=>[s*(xe-4.2),z,1])).flat(),...[-210,-105,0,105,210].map(x=>[x,ze-5.2,0])];
  P('bellows-magnet','מגנט האקורדיון','Bellows magnet',{d:[0,1,0],k:14,basis:'est',note:'מספר המגנטים הוא הערכה'},[[box(-9,9,-3,3,-1.6,1.6),'magnet']],mg.map(([x,z,r])=>mat(T(x,481,z),r?RY(PI/2):T(0,0,0))));
  P('bellows-magnet-low','מגנט תחתון','Lower bellows magnet',{d:[0,1,0],k:6,basis:'est'},[[box(-9,9,-3,3,-1.6,1.6),'magnet']],mg.map(([x,z,r])=>mat(T(x,86,z),r?RY(PI/2):T(0,0,0))));
  S('bellows-screw','בורג מסגרת האקורדיון','Bellows frame screw','M3*8',mir(s=>[60,150,240].map(z=>[[s*(xe-8),59.5,z],[0,1,0]])).flat(),{parent:'bellows-low',basis:'est',head:'pan'});
};
// tool offset sensor and nozzle wiper beside the bed
export const plusBed=()=>{ ctx({asm:'bed',step:9,src:['blog','plus']}); const Y=F.bedY, z=F.bedZ-203;
  P('offset-bracket','תושבת חיישן היסט','Offset sensor bracket',{d:[0,-.2,-1],k:62},[[U(rbox(-150,-76,Y-12,Y-9,z-14,z+14,3,.5),box(-140,-86,Y-26,Y-9,z+13,z+14.6)),'powder']]);
  P('offset-sensor','חיישן היסט כלים','Tool offset sensor',{d:[0,1,-.3],k:64,note:'חיישן זרמי מערבולת קבוע שמודד את ההיסט של כל ראש'},[[cyl('y',-132,z,11,Y-8.9,Y-3,32,.8),'black'],[U([4,6.4,8.8].map(r=>tube('y',-132,z,r+.5,r-.5,Y-2.99,Y-2.7,28))),'copper']]);
  P('nozzle-wiper','מנגב נחיר','Nozzle wiper',{d:[0,1,-.3],k:64},[[rbox(-108,-82,Y-8.9,Y-5,z-9,z+9,2,.5),'pblack'],[U([...Array(6)].map((_,i)=>box(-106+i*4,-104+i*4,Y-5.1,Y+1.5,z-7,z+7))),'red']]);
  S('offset-screw','בורג תושבת החיישן','Offset bracket screw','M3*8',[-136,-90].map(x=>[[x,Y-20,z+13],[0,0,-1]]),{parent:'offset-bracket',basis:'est'});
  P('offset-cable','כבל חיישן ההיסט','Offset sensor cable',{d:[0,-1,-.4],k:66,basis:'est'},[[path([[-132,Y-13,z+4],[-128,Y-24,z+6],[-60,Y-30,z+14],[-14,Y-33,z+30]],1,{n:5}),'black']]); };
