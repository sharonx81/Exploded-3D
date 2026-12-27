// Z: three lead screws turned by one belt under the base, three sliders, the heatbed on them
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,bearing,leadScrew,pulley,linBearing,idler,cable } from '../../engine/std.mjs';
import { SCR,ROD,ZM } from './frame.mjs';
const PI=Math.PI; export const BY=168; // top of the build plate
export function zaxis(o={}){
  asm('z','ציר Z'); ctx({asm:'z',step:4,src:['lead','gloss']});
  const at=SCR.map(([x,z])=>T(x,0,z));
  P('z-screw','בורג הנעה Z','Z-axis lead screw',{d:[0,1,0],k:10,store:o.store?.lead},[leadScrew(4,8,336,{e0:28,e1:6,re:3.9}),'steel'],at);
  P('z-screw-sleeve','שרוול סיליקון עליון','Silicone sleeve',{d:[0,1,0],k:22},[cham('y',circ(0,0,6.6,20),330.2,341,0,1.4).subtract(cyl('y',0,0,4.02,325,336.2,16)),'rubber'],at);
  P('z-top-bearing','מסב עליון של הבורג','Top bearing',{d:[0,1,0],k:20},bearing(8,4,4),SCR.map(([x,z])=>T(x,326,z)));
  P('z-bottom-bearing','מסב תחתון של הבורג','Bottom bearing',{d:[0,-1,0],k:12},bearing(9.3,4,6),SCR.map(([x,z])=>T(x,29.6,z)));
  P('z-bearing-plate','לוחית מסב תחתון','Bottom bearing retainer',{d:[0,1,0],k:16,basis:'photo'},[[tube('y',0,0,15,5,36.1,39,28).add(U([-1,1].map(s=>cyl('y',s*19,0,5,36.1,39,16)),box(-19,19,36.1,39,-5,5))).subtract(cyl('y',0,0,5,30,45,18)),'dark']],at);
  S('z-bearing-screw','בורג מסב תחתון','Bottom bearing screw','M3*8',SCR.flatMap(([x,z])=>[[[x-19,39,z],[0,1,0]],[[x+19,39,z],[0,1,0]]]),{parent:'z-bearing-plate',specBasis:'est'});
  P('z-washer','דסקית פלסטיק','Plastic washer',{d:[0,1,0],k:14},[tube('y',0,0,7,4,39.2,40.2,18),'white'],at);
  P('z-pulley','גלגל רצועת Z','Z timing pulley',{d:[0,-1,0],k:14},[[pulley(20.4,64,11,4.02,3).subtract(U([0,60,120,180,240,300].map(a=>box(11,16,-1,3,-2,2).rotate([0,a,0])))),'black']],SCR.map(([x,z])=>T(x,12,z)));
  S('z-pulley-screw','בורג גלגל רצועה','Timing pulley screw','M3*5',SCR.flatMap(([x,z])=>[[[x+9,12,z],[0,-1,0]],[[x-9,12,z],[0,-1,0]]]),{parent:'z-pulley',specBasis:'est'});
  const rod=(r,a,b)=>cyl('y',0,0,r,a,b,20,.6);
  P('z-rod','מוט לינארי Z','Z-axis linear rod',{d:[0,1,0],k:24},[rod(4,30,330),'steel'],ROD.map(([x,z])=>T(x,0,z)));
  // drive
  ctx({asm:'z',step:4,src:['zm','zbelt']});
  motor('z-motor','מנוע Z','Z motor',{asm:'z',step:4,src:['zm'],d:[0,1,0],k:30},mat(T(ZM[0],36.2,ZM[1]),RX(PI)),{len:40,shaft:26,pulley:[13.4,24,8.6],store:o.store?.zm});
  S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*8',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[ZM[0]+a*15.5,32.4,ZM[1]+b*15.5],[0,-1,0]]),{parent:null,d:[0,-1,0],k:12,specBasis:'est'});
  const bp=(r)=>CrossSection.hull([...SCR.map(([x,z])=>circ(x,z,20.4+r,40)),circ(...ZM,8.6+r,24)]);
  P('z-belt','רצועת Z','Z timing belt',{d:[0,-1,0],k:16,src:['zbelt'],store:o.store?.zbelt},[ext('y',bp(1.5).subtract(bp(0)),14,21),'rubber']);
  P('z-tensioner-idler','גלגלת המותחן של Z','Z tensioner pulley',{d:[0,-1,0],k:20,basis:'photo'},idler(7,2,9).map(([g,m])=>[g,m]),[T(42,13,-166+0)]);
  P('z-tensioner','מותחן Z','Z tensioner',{d:[0,-1,0],k:22},[rbox(33,51,9,12.4,-176,-134,3,.4).subtract(U(cyl('y',42,-166,1.6,0,20,12),ext('y',stad([42,-150],[42,-142],1.8),0,20))).add(tube('y',42,-166,3.4,1.6,12.3,13.1,16)),'dark']);
  P('z-tensioner-cover','מכסה המותחן','Z tensioner cover',{d:[0,-1,0],k:24},[rbox(28,56,6,8.6,-170,-118,4,.4).subtract(ext('y',stad([42,-150],[42,-140],2.4),0,20)),'dark']);
  P('z-tensioner-spring','קפיץ המותחן','Z tension spring',{d:[0,-1,0],k:23},[[path([[30,10.6,-178],[34,10.4,-170],[52.6,10.4,-160],[54,10.6,-150],[56.4,10.6,-140],[60,10.6,-128]],.7,{n:6}).add(spring('y',55,-154,3.4,.6,9.4,13.6,3,5)),'steel']]);
  S('z-tensioner-screw','בורג המותחן','Z tensioner screw','M3*8',[[[42,6,-146],[0,-1,0]]],{parent:'z-tensioner-cover',specBasis:'est'});
  S('z-tensioner-cover-screw','בורג מכסה המותחן','Z tensioner cover screw','BT2*6',[[[32,6,-124],[0,-1,0]],[[52,6,-124],[0,-1,0]],[[42,6,-167],[0,-1,0]]],{parent:'z-tensioner-cover',specBasis:'est'});
  // sliders
  ctx({asm:'z',step:5,src:['lead','bed'],basis:'photo'}); const y0=BY-40;
  const sup=[[-122,92],[122,92],[0,-118]];
  const sl=(i)=>{ const [x,z]=SCR[i],[a,b]=ROD[i],[p,q]=sup[i]; let g=U(cyl('y',a,b,12.5,y0-14,y0+18,28),cyl('y',x,z,13,y0,y0+10,24),H(cyl('y',a,b,11,y0,y0+9,20),cyl('y',x,z,12,y0,y0+9,20)),H(cyl('y',x,z,9,y0-6,y0+9,16),cyl('y',p,q,11,y0+2,y0+11,20)),H(cyl('y',a,b,9,y0-6,y0+9,16),cyl('y',p,q,11,y0+2,y0+11,20)));
    return g.subtract(U(cyl('y',a,b,7.6,y0-20,y0+24,24),cyl('y',x,z,5.2,y0-20,y0+30,20),cyl('y',p,q,2.2,y0-20,y0+30,14))); };
  [0,1,2].forEach(i=>{ const [x,z]=SCR[i],k='lrc'[i],nm=['שמאלית','ימנית','אחורית'][i];
    P('z-slider-'+k,'עגלת Z '+nm,'Z-axis slider',{d:i===2?[0,0,-1]:[i?1:-1,0,0],k:18,basis:'doc'},[sl(i),'black']); });
  P('z-nut','אום בורג ההנעה','Lead screw nut',{d:[0,1,0],k:26,basis:'doc'},[[tube('y',0,0,5.1,4.1,y0-8,y0+10.2,20).add(tube('y',0,0,11.4,4.1,y0+10.2,y0+13.4,28)),'gold']],at);
  S('z-nut-screw','בורג אום ההנעה','Lead screw nut screw','M3*8',SCR.flatMap(([x,z])=>[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[x+a*5.8,y0+13.4,z+b*5.8],[0,1,0]])),{parent:'z-nut',basis:'doc',specBasis:'est'});
  P('z-lm-bearing','מסב לינארי Z','Z linear bearing',{d:[0,1,0],k:28},linBearing(7.5,4,28),ROD.map(([x,z])=>T(x,y0+2,z)));

  // ================= heatbed
  asm('bed','מיטה מחוממת'); ctx({asm:'bed',step:6,src:['bed','gloss']});
  const b=133, YB=BY-22; // underside
  const sh=rect(-b,b,-b,b,7,20);
  P('bed-tray','מגש המיטה','Heatbed base tray',{d:[0,-1,0],k:6,basis:'photo'},[ext('y',sh,YB+1,YB+16).subtract(U(ext('y',rect(-b+2.4,b-2.4,-b+2.4,b-2.4,5),YB+3,YB+20),...sup.map(([x,z])=>cyl('y',x,z,4.4,0,300,16)))).add(U([-80,-40,0,40,80].flatMap(t=>[box(t-.8,t+.8,YB+2.9,YB+8,-b+3,b-3),box(-b+3,b-3,YB+2.9,YB+8,t-.8,t+.8)])).subtract(U(sup.map(([x,z])=>cyl('y',x,z,10,0,300,16))))),'white']);
  P('bed-insulation','בידוד המיטה','Heatbed insulation',{d:[0,-1,0],k:4,basis:'est'},[ext('y',rect(-126,126,-126,126,5),YB+8.2,YB+12.4).subtract(U(sup.map(([x,z])=>cyl('y',x,z,9,0,300,16)))),'foam']);
  P('bed-heater','שכבת חימום','Heater layer',{d:[0,-1,0],k:2,basis:'est'},[[ext('y',rect(-127,127,-127,127,5),YB+12.6,YB+13.6).subtract(U(sup.map(([x,z])=>cyl('y',x,z,5,0,300,16)))),'orange']]);
  P('heatbed','לוח המיטה','Heatbed aluminium plate',{d:[0,0,0],k:0,store:o.store?.bed},[[ext('y',rect(-b+2.6,b-2.6,-b+2.6,b-2.6,5),YB+16.1-2.4,YB+18.6).subtract(U(sup.map(([x,z])=>cyl('y',x,z,2,0,300,14)))),'alu']]);
  P('bed-rim','מסגרת לבנה','Heatbed front trim',{d:[0,0,1],k:8,basis:'photo'},[rbox(-b,b,YB+5,YB+18.4,b+.1,b+3.4,2,.8,'z'),'white']);
  P('bed-magnet','יריעה מגנטית','Heatbed surface magnet',{d:[0,1,0],k:8},[ext('y',rect(-129,129,-129,129,6),YB+18.7,YB+20.2).subtract(U(sup.map(([x,z])=>cyl('y',x,z,4.4,0,300,18)))),'magnet']);
  S('bed-screw','בורג המיטה','Heatbed screw','M4*28',sup.map(([x,z])=>[[x,YB+18.4,z],[0,1,0]]),{parent:'bed-magnet',head:'flat',qtyBasis:'photo',specBasis:'est',note:'שלושה ברגי פילוס; המדריך מונה שישה ברגים בסך הכול'});
  P('bed-spring','קפיץ פילוס','Leveling spring',{d:[0,-1,0],k:10,basis:'photo'},[[spring('y',0,0,5,.7,y0+11.2,YB+2.9,3,6),'zinc']],sup.map(([x,z])=>T(x,0,z)));
  P('bed-knob','כפתור פילוס','Bed leveling knob',{d:[0,-1,0],k:14},[[cham('y',CrossSection.circle(9,12),y0-16,y0-6,1).subtract(cyl('y',0,0,2,0,300,12)).add(tube('y',0,0,5,2.05,y0-6.1,y0-1,16)),'black']],sup.map(([x,z])=>T(x,0,z)));
  S('bed-holding-screw','בורג נוסף של המיטה','Heatbed holding screw','M3*8',[[-104,-128],[104,-128],[0,128]].map(([x,z])=>[[x,YB+1,z],[0,-1,0]]),{parent:'bed-tray',specBasis:'est',qtyBasis:'est'});
  P('plate-guide','פינת מיקום למשטח','Build plate corner guide',{d:[0,0,-1],k:16,basis:'photo'},[[H(rbox(-9,9,YB+12,YB+25,-3,1,2,.5,'z'),rbox(-6,9,YB+12,YB+25,1,4,2,.5,'z')).subtract(box(-10,6,YB+16,YB+30,1.4,8)),'white']],[mat(T(-124,0,-136.4)),mat(T(124,0,-136.4),RY(0))]);
  P('build-plate','משטח הדפסה PEI','Textured PEI build plate',{d:[0,1,0],k:20,src:['intro'],store:o.store?.plate},[[ext('y',CrossSection.union([rect(-128.5,128.5,-128.5,128.5,6),rect(-34,34,120,137,5)]),YB+20.25,YB+20.95),'pei']]);
  if(o.wiper!==false) P('bed-wiper','מנגב הנחיר על המיטה','Heatbed nozzle wiper',{d:[0,0,-1],k:14,basis:'photo'},[[rbox(-44,-8,YB+13,YB+19.5,-149,-b-.1,2,.4),'black'],[U([...Array(8)].map((_,i)=>box(-42+i*4,-40+i*4,YB+19.4,YB+22.6,-146,-142))),'rubber']]);
  P('bed-cable-block','מחבר כבלי המיטה','Heatbed cable outlet',{d:[1,0,0],k:12,basis:'photo'},[[rbox(b+.2,b+20,YB+3,YB+14,-10,44,5,1),'white']]);
}
