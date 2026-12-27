// What is the A2L's own below the bed: boxed beam with rear legs and braces, wide Y rail, base housing, and the extra boards.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,belt,grid,sph,CrossSection,Manifold,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx,asm,parts } from '../../engine/reg.mjs';
import { motor,bearing,pcb,slots,loc } from '../../engine/std.mjs';
import { ribs,mx,STORE } from '../../shared/aseries.mjs';
const PI=Math.PI;
const est={specBasis:'est'}, N='מיקום ומספר הברגים לפי תמונות המדריך; המדריך לא נותן מידה';
export const BEAM={top:33,zr:-195,zf:-75.2};
// ---------- frame: runs at the end of the shared frame()
export function extraFrame(G,{xc,xi,hw,zc,dz,tz,tb,COL,bosses,we,c0,c1}){
  const {top:bt,zr,zf}=BEAM, [mxx,mz]=G.mot; const st=G.st, src=['frame'];
  ctx({asm:'frame',step:st.beam,src});
  const X=205;
  // box: roof, rear floor, walls. The columns' boots stand in its front corners
  let bx=U(box(-X,X,bt-1.6,bt,zr,zf),box(-X,X,4,5.4,zr,c0-6.6),box(-X,X,4,bt,zr,zr+1.4),box(-xi+2,xi-2,6.4,bt,zf-1.4,zf),box(-X,-X+1.4,4,bt,zr,c0-6.4),box(X-1.4,X,4,bt,zr,c0-6.4)).add(ribs('y',[[[-150,zr+30],[-40,zr+30],8],[[-20,zr+30],[70,zr+30],8],[[-130,zc+14],[-30,zc+14],7],[[30,zc+14],[100,zc+14],7]],bt-.1,bt+.3));
  bx=bx.subtract(U(...[1,-1].map(s=>box(s>0?xi-2.2:-X-9,s>0?X+9:-xi+2.2,0,bt+9,c0-6.2,zf+9)),rbox(mxx-23,mxx+23,bt-9,bt+9,mz-23,mz+23,3,0),rbox(mxx-21,mxx+21,0,9,c0-36,c0+9,3,0),cyl('y',mxx+16,zc+4,3,bt-9,bt+9,12),cyl('y',mxx+16,zc+16,3,bt-9,bt+9,12)));
  P('beam-box','קורת הבסיס הסגורה','Frame lower beam',{d:[0,.6,-1],k:18,basis:'doc'},[bx,'zinc']);
  S('beam-box-screw','בורג צד של קורת הבסיס','Frame lower beam edge screw','M3*6',[1,-1].flatMap(s=>[c0-14,c0-50].map(z=>[[s*(X-7),4,z],[0,-1,0]])),{parent:'beam-box',m:'zinc',basis:'photo',specBasis:'est'});
  // legs and braces
  const leg=(()=>{ // right side, world coordinates
    let g=U(rbox(188,224,1.5,46,-237,-197,7,1),H(rbox(208,224,1.5,38,-205,-197.5,2,.4),rbox(208,224,1.5,38,c0-9,c0-5,2,.4)));
    const lo=rbox(188,221,32,62,-236,-206,8,1), hi=U(cyl('z',202,342,14,c0-14,c0-.15,28,1.2),box(188.2,215.8,322,342,c0-13,c0-.15));
    g=U(g,H(lo,hi));
    const cav=H(rbox(192,216,36,60,-231,-210,5,0),rbox(192.4,211.6,300,316,c0-10.5,c0-2,3,0)); g=g.subtract(cav);
    g=g.subtract(U(...[0,1,2,3].map(i=>box(191+i*8,197+i*8,-1,28,-233,-219)),...[0,1,2,3].map(i=>box(191+i*8,197+i*8,-1,28,-216,-201)),cyl('y',215.6,c0-50,3,-1,14,14)));
    return g; })();
  ctx({asm:'frame',step:st.brace,src});
  P('brace-right','תומכת אלכסונית ורגל אחורית, ימין','Rear brace and foot (right)',{d:[.35,0,-1],k:30,basis:'photo',note:'השם במדריך לא מופיע; נראית בתמונות'},[leg,'dark']);
  P('brace-left','תומכת אלכסונית ורגל אחורית, שמאל','Rear brace and foot (left)',{d:[-.35,0,-1],k:30,basis:'photo'},[mx(leg),'dark']);
  S('brace-screw','בורג התומכת האלכסונית','Rear brace screw','M4*16',[1,-1].flatMap(s=>[343,321].map(y=>[[s*202,y,c0-9],[0,0,-1]])),{parent:'brace-right',basis:'photo',specBasis:'est',access:6});
  S('brace-foot-screw','בורג הרגל האחורית','Rear foot screw','M3*10',[1,-1].flatMap(s=>[[212,c0-22],[212,c0-44]].map(([x,z])=>[[s*x,1.5+3,z],[0,-1,0]])),{parent:'brace-right',basis:'est',access:3.2});
  // floor plate of the front half
  ctx({asm:'frame',step:st.plates,src:['zbelt']});
  const cvS=CrossSection.union([rect(-we,we,c0+2,c1-2,19,28),rect(-xi+12,xi-12,c0-6,c1+6,3)]); const lip=cs([[-88,c1+5.9],[88,c1+5.9],[72,c1+20],[-72,c1+20]]);
  P('beam-cover','לוחית הבסיס של השלד','Frame base plate',{d:[0,-1,0],k:40},[ext('y',cvS,4,5.3).add(ext('y',lip,4,5.3)).add(ext('y',stad([-124,zc],[124,zc],12).subtract(stad([-124,zc],[124,zc],10.6)),5.2,5.7)).add(U(...[1,-1].map(s=>tube('y',s*(xi-14),zc,6.6,5.6,5.2,5.7,20)))),'zinc']);
  S('column-screw','בורג ארוך בלוחית הבסיס','Frame base plate long screw','M3*18',[1,-1].flatMap(s=>bosses.map(([x,z])=>[[s*(xc+x),4,zc+z],[0,-1,0]])),{parent:'beam-cover',...est,note:'המדריך: 8 ברגים ארוכים ו-10 קצרים, בלי מידה'});
  S('base-plate-screw','בורג קצר בלוחית הבסיס','Frame base plate short screw','M3*6',[-122,-41,41,122].flatMap(x=>[[[x,4,c1+3.4],[0,-1,0]],[[x,4,c0-3.4],[0,-1,0]]]).concat([-xi+15,xi-15].map(x=>[[x,4,c0-3.4],[0,-1,0]])),{parent:'beam-cover',...est,note:'המדריך: 8 ברגים ארוכים ו-10 קצרים, בלי מידה'});
  ctx({asm:'frame',step:st.feet,src:['bottom']});
  P('beam-pad','פס גומי קדמי בשלד','Frame front rubber strip',{d:[0,-1,0],k:44,basis:'photo'},[ext('y',stad([-60,c1+13],[60,c1+13],3.6),.6,3.95),'rubber']);
  P('beam-foot','רגלית גומי של השלד','Frame rubber foot',{d:[0,-1,0],k:44,basis:'photo'},[rbox(-13,13,.4,3.95,-18,18,5,.6),'rubber'],[T(184,0,c0-32),T(-184,0,c0-32)]);
  // granular dampers inside the top beam
  ctx({asm:'frame',step:st.top,src:['blog']});
  const y0=G.top+2.8,y1=G.H-2.8; P('damper','משכך רעידות גרגרי','Granular damper',{d:[0,0,-1],k:25,note:'המקור מזכיר שני משככים בשלד; מקומם וצורתם מוערכים'},[[box(-45,45,y0,y1,-tz+3,-2).subtract(box(-43,43,y0+1.2,y1-1.2,-tz+4.2,-3.2)),'dark'],[U([...Array(24)].map((_,i)=>sph(-40+(i%12)*7.2,y0+3.8+(i>11?4.6:0),-tz/2-.4+(i%2?2:-2),2.2,8))),'zinc']],[T(-95,0,zc),T(95,0,zc)]);
}
// ---------- wide Y rail
export function yaxisL(G){
  const Y=G.y,{z0,z1,zm,zt,zb,st,src,ry}=Y; asm('y','ציר Y'); ctx({asm:'y',step:st.rail,src:src.y});
  const o=(c)=>c, sym=(a,b,c,d,r=0)=>[rect(a,b,c,d,r),rect(-b,-a,c,d,r)];
  const rs=CrossSection.union([rect(-64,64,35,46.6,1),...sym(24.5,31,40,50.4,2),...sym(57.5,65.6,38,52.6,1.6)]).subtract(CrossSection.union([rect(-15,15,36.1,45,1),...sym(17,30,36.6,44.8,1),...sym(33,47,36.6,44.8,1),...sym(49.4,62,36.6,44.8,1),circ(66.5,49.5,4.03,24),circ(-66.5,49.5,4.03,24)])).add(CrossSection.union([-40,40].flatMap(x=>[circ(x,40.6,2.5,12)])));
  P('y-rail','מסילת Y','Y-axis Guide Rail',{d:[0,0,0],k:0,note:'פרופיל אלומיניום רחב; החתך הפנימי מוערך'},[ext('z',rs,z0,z1),'alu']);
  P('y-shaft','מוט פלדה במסילת Y','Y rail steel shaft',{d:[0,1,0],k:3,basis:'photo'},[cyl('z',0,49.5,4,z0-3,z1+14,20,.5),'steel'],[T(-66.5,0,0),T(66.5,0,0)]);
  S('y-rail-screw','בורג מסילת Y לשלד','Y rail to frame screw','M3*23',Y.mids.flatMap(z=>[-54,54].map(x=>[[x,46.6,z],[0,1,0]])),{parent:'y-rail',src:['frame'],...est,note:'המדריך מראה 10 ברגים שמחברים את הבסיס לשלד, 8 מהם דרך המסילה; המידה לפי ה-A1'});
  S('y-rail-end-screw','בורג מסילת Y למארז הבסיס','Y rail to base housing screw','M3*14',Y.ends.flatMap(z=>[-54,54].map(x=>[[x,46.6,z],[0,1,0]])),{parent:'y-rail',m:'zinc',...est,note:'10 ברגים לפי המדריך, בלי מידה'});
  // motor: body to the right, wide pulley, outer bearing support
  ctx({asm:'y',step:st.belt,src:src.y});
  const zf=z0-.1; const side=(x0,x1)=>U(box(x0,x1,ry-20,ry+20,zm-20,zf-1),box(x0,x1,36.4,46,zf-1.2,zf));
  const hp=U(side(14.4,16).subtract(cyl('x',ry,zm,11.3,9,20,28)),side(-16,-14.4).subtract(cyl('x',ry,zm,8.4,-20,-9,28)),box(-16,16,ry-20,ry-18.4,zm-20,zf-1),box(-16,16,ry-20,ry+20,zm-20,zm-18.4),box(-46,-14.4,36.2,45.4,zf-1.6,zf),box(14.4,46,36.2,45.4,zf-1.6,zf));
  P('y-motor-holder','תושבת מנוע Y','Y motor holder',{d:[0,0,-1],k:6,basis:'photo'},[hp,'zinc']);
  S('y-motor-holder-screw','בורג תושבת מנוע Y','Y motor holder screw','M3*10',[[-40,40.6],[40,40.6]].map(([x,y])=>[[x,y,zf-1.6],[0,0,-1]]),{parent:'y-motor-holder',basis:'photo',specBasis:'est',m:'zinc'});
  motor('y-motor','מנוע Y','Y-Axis Motor',{asm:'y',step:st.belt,src:src.y,d:[1,0,0],k:10},mat(T(16.05,ry,zm),RZ(PI/2)),{len:48,shaft:33,pulley:[4.6,27.4,8],pd:[0,0,-1]});
  S('y-motor-screw','בורג מנוע Y','Y motor screw','M3*6',[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>[[14.4,ry+a*15.5,zm+b*15.5],[-1,0,0]]),{parent:'y-motor-holder',head:'pan',...est,note:N});
  P('y-bearing-support','תושבת מסב לציר המנוע','Motor shaft bearing support',{d:[-1,0,0],k:12,basis:'photo'},[[cham('x',CrossSection.hull([circ(zm,ry,9.6,28),circ(zm-14,ry,4,14),circ(zm+14,ry,4,14)]),-19.6,-16.05,.5).subtract(cyl('x',ry,zm,6.5,-30,-9,24)),'black'],[tube('x',ry,zm,6.45,2.6,-19.4,-15.4,24),'steel']]);
  S('y-bearing-support-screw','בורג תושבת המסב','Bearing support screw','M3*6',[-14,14].map(z=>[[-19.6,ry,zm+z],[-1,0,0]]),{parent:'y-bearing-support',m:'zinc',basis:'photo',specBasis:'est'});
  P('y-belt','רצועת Y הרחבה','Y-Axis Belt',{d:[0,1,0],k:14},[belt('x',[zm,ry],[zt,ry],8.1,1.5,-10.5,10.5),'rubber']);
  // tensioner
  const f=z1+.1; let tn=U(rbox(-30,30,35.6,55,f,f+3.4,2,.4,'z'),box(-29,29,35.6,38,f+3,zt+17),box(-29,-26.6,37.6,56,f+3,zt+17),box(26.6,29,37.6,56,f+3,zt+17),box(-29,29,37.6,50,zt+14.6,zt+17),box(-17,-14,37.6,52,f+3,zt+15),box(14,17,37.6,52,f+3,zt+15),rbox(-46,46,37.4,45.4,f,f+3,2,.4,'z')).subtract(U(box(-13.9,13.9,36.4,60,f-1,zt+13),...[1,-1].map(s=>ext('x',stad([zt-3,ry],[zt+2,ry],2.7,14),s>0?13:-18,s>0?18:-13))));
  P('y-tensioner','מותחן Y','Y-Axis Tensioner',{d:[0,0,1],k:16},[tn,'black']);
  S('y-tensioner-screw','בורג מותחן Y','Y-Axis Tensioner screw','M3*10',[[-40,40.6],[40,40.6],[-22,41],[22,41]].map(([x,y])=>[[x,y,f+(Math.abs(x)>30?3:3.4)],[0,0,1]]),{parent:'y-tensioner',...est,note:'4 ברגים לפי המדריך, בלי מידה'});
  P('y-idler','גלגלת מותחן Y','Y-Axis Tensioner Pulley',{d:[0,1,1],k:18,parent:'y-tensioner'},[U(tube('x',ry,zt,7.9,4.62,-11.4,11.4,28),tube('x',ry,zt,9.2,4.62,-12.4,-11.4,28),tube('x',ry,zt,9.2,4.62,11.4,12.4,28)),'zinc']);
  P('y-idler-bearing','מסב גלגלת Y','Y pulley bearing',{d:[1,0,0],k:19,parent:'y-idler',basis:'est'},bearing(4.6,2.05,3),[mat(T(8.8,ry,zt),RZ(-PI/2)),mat(T(-11.8,ry,zt),RZ(-PI/2))]);
  P('y-idler-shaft','ציר גלגלת Y','Y tensioner shaft',{d:[-1,0,0],k:20,parent:'y-tensioner',basis:'est'},[cyl('x',ry,zt,2.02,-19,19,14,.3),'steel']);
  P('y-tension-plate','לוחית הידוק המותחן','Tensioner spacer plate',{d:[0,1,0],k:22,parent:'y-tensioner'},[box(-29,29,56.05,57.4,zt+4,zt+13),'zinc']);
  S('y-tension-screw','בורג מתיחת Y','Y tension screw','M3*8',[-27.8,27.8].map(x=>[[x*.93,57.4,zt+8.5],[0,1,0]]),{parent:'y-tension-plate',...est,note:'2 ברגים לפי המדריך, בלי מידה'});
  P('y-tension-spring','קפיץ מתיחה של Y','Y tension spring',{d:[0,-1,0],k:24},[path([[-7,32.4,z1-46],[-12,33,z1-10],[-20,33.8,z1+2],[-22,36,zt+2]],.8,{n:6}).add(path([[7,32.4,z1-46],[12,33,z1-10],[20,33.8,z1+2],[22,36,zt+2]],.8,{n:6})).add(path([[-7,32.4,z1-46],[-4.6,32.4,z1-48.3],[0,32.4,z1-48.6],[4.6,32.4,z1-48.3],[7,32.4,z1-46]],.8,{n:6})),'steel']);
  P('y-spring-hook','וו של קפיץ המתיחה','Y tension spring hook',{d:[0,-1,0],k:26,basis:'photo'},[U(box(-16,16,33.4,34.9,z1-43,z1-35),box(-3,3,30.6,33.5,z1-47.6,z1-46.2),box(-4,4,33.4,34.6,z1-47.6,z1-42.9)),'zinc']);
  S('y-spring-hook-screw','בורג וו הקפיץ','Spring hook screw','M3*6',[-11,11].map(x=>[[x,33.4,z1-39],[0,-1,0]]),{parent:'y-spring-hook',basis:'photo',specBasis:'est'});
  // slider
  const sw=83,sd=47.5; const X1=(g)=>U(g,mx(g));
  let sl=ext('y',rect(-sw,sw,zb-sd,zb+sd,5),57,58.6).add(ribs('y',[[[-52,zb-26],[-14,zb],5],[[-14,zb],[-52,zb+26],5],[[52,zb-26],[14,zb],5],[[14,zb],[52,zb+26],5],[[-14,zb-7],[14,zb-7],4],[[-14,zb+7],[14,zb+7],4]],58.5,60)).add(X1(U(box(sw,sw+1.6,57,80,zb-40,zb+40),box(sw-1,sw+1.6,57,58.6,zb-40,zb+40),box(sw,sw+18,78.4,80,zb-40,zb+40),box(sw+4,sw+14,79.9,81,zb-24,zb+24).subtract(box(sw+5.4,sw+12.6,79,82,zb-22.6,zb+22.6)))));
  sl=sl.subtract(U(...[-1,1].map(q=>box(-11.3,11.3,50,62,zb+q*22-3.9,zb+q*22+3.9)),...[1,-1].flatMap(s=>[-1,1].map(q=>box(s*sw-4,s*sw+4,62,75,zb+q*20-8,zb+q*20+8)))));
  P('y-slider','עגלת ציר Y','Heatbed bracket (Y slider)',{d:[0,1,0],k:30,basis:'photo'},[sl,'zinc']);
  const BP=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[a*76.6,zb+b*36]);
  const vg=[[Manifold.revolve(cs([[5.1,0],[8.8,0],[8.8,1],[6.4,3.5],[8.8,6],[8.8,7],[5.1,7]]),32).transform([1,0,0,0, 0,0,-1,0, 0,1,0,0, 0,0,0,1]),'steel'],[tube('y',0,0,5.05,2.03,.2,6.8,18),'zinc'],[tube('y',0,0,7.2,5,6.95,7.25,24),'red']];
  P('y-track-bearing','מסב מסילת Y','Y-axis Track Bearing',{d:[0,-1,0],k:24,basis:'photo'},vg,BP.map(([x,z])=>T(x,46,z)));
  P('y-bearing-holder','תושבת מסב ירוקה','Track bearing holder',{d:[0,1,0],k:32,basis:'photo',note:'חלק פלסטיק ירוק שנראה בתמונות בכל פינה של העגלה'},[U(cham('y',CrossSection.hull([circ(0,0,9,24),circ(-13,0,3.5,14),circ(-4,-14,3.5,14)]),58.7,62,.5),tube('y',0,0,5.4,2,61.9,65,20)).subtract(cyl('y',0,0,2,50,70,14)),'green'],BP.map(([x,z],i)=>mat(T(x-Math.sign(x)*3.4,0,z),RY([0,PI/2,-PI/2,PI][i]))));
  S('y-bearing-screw','בורג מסב Y','Y track bearing screw','M4*20',BP.map(([x,z])=>[[x-Math.sign(x)*3.4,65,z],[0,1,0]]),{parent:'y-bearing-holder',head:'pan',basis:'photo',specBasis:'est'});
  P('y-slider-foam','רפידת ספוג בעגלת Y','Slider foam pad',{d:[0,1,0],k:33,basis:'photo'},[box(-10,10,58.7,64,-21,21),'foam'],[T(-60,0,zb),T(60,0,zb)]);
  P('y-belt-clamp','תפס רצועת Y','Y-Axis Belt clamp',{d:[0,1,0],k:26},[U(ext('y',stad([-23,0],[23,0],5),58.7,60.3),...[...Array(6)].map((_,i)=>box(-13,13,60.2,61.2,-4.4+i*1.6,-3.5+i*1.6)),box(-11,11,56,58.8,-3.6,3.6)),'zinc'],[T(0,0,zb-22),T(0,0,zb+22)]);
  S('y-belt-clamp-screw','בורג תפס הרצועה','Y-Axis Belt clamp screw','M3*6',[-22,22].flatMap(z=>[-20,20].map(x=>[[x,60.3,zb+z],[0,1,0]])),{parent:'y-belt-clamp',...est,note:'4 ברגים לפי המדריך, בלי מידה'});
}
// ---------- base housing
export function baseL(G){
  const B=G.base,F=G.frameInfo,{hx,z0,z1,top,st,src}=B, tr=89; asm('base','מארז הבסיס'); ctx({asm:'base',step:st.base,src:src.base});
  const zi0=z0+2.6, za=BEAM.zr-1.6, zb=BEAM.zf+1.6, zfr=G.y.zt+18.5; // beam zone za..zb
  const pocket=(y0,y1,g=1.4)=>U(...[1,-1].flatMap(s=>[box(s>0?186-g:-hx-9,s>0?hx+9:-186+g,y0,y1,-237.6-g,za+.02),box(s>0?204.6:-hx-9,s>0?hx+9:-204.6,y0,y1,za-1,zb-50)]));
  const colp=U(...[1,-1].map(s=>{ const a=F.xc-F.hw-4.6; return box(s>0?a:-hx-9,s>0?hx+9:-a,-1,199,G.cz[0]-6,G.cz[1]+7); }));
  let hs=soft('y',rect(-hx,hx,z0,z1,22,24),4.5,top,0,5).subtract(soft('y',rect(-hx+2.4,hx-2.4,z0+2.4,z1-2.4,19.6,24),3,top-2.4,0,3)).subtract(box(-tr,tr,48,top+9,zi0+.4,zfr));
  // trough: floor on the beam's level in the middle, lower at the motor and at the tensioner, terraces for the PSU's height
  const sec=(y,x1=69)=>cs([[-tr-2.2,top-.6],[-tr,top-.6],[-tr,44],[-x1,44],[-x1,y+1.4],[x1,y+1.4],[x1,44],[tr,44],[tr,top-.6],[tr+2.2,top-.6],[tr+2.2,42.4],[x1+2.2,42.4],[x1+2.2,y],[-x1-2.2,y],[-x1-2.2,42.4],[-tr-2.2,42.4]]);
  const zr0=G.y.z0-1.2, [mxx,mzz]=G.mot, zr1=G.y.z1+4;
  hs=U(hs,ext('z',sec(20.6),zi0-.6,zr0),ext('z',sec(33.5),zr0-.01,zr1),ext('z',sec(29),zr1-.01,zfr),box(-71,71,20.6,44,zr0-1.6,zr0),box(-tr-2.2,tr+2.2,29,top-1,zfr-.1,zfr+2),box(-71,71,29,44,zr1-.1,zr1+1.8),
    box(-hx+2,-tr-2,34.6,36.2,za-1.6,zb+1.6),box(tr+2,hx-2,34.6,36.2,za-1.6,zb+1.6), // ledge that rests on the beam
    ...[za-1.6,zb].flatMap(z=>[box(-hx+2,-tr-1,5,36,z,z+1.6),box(tr+1,hx-2,5,36,z,z+1.6)]));
  // the rail lies on the beam through a window; ribs, tubes, bosses
  hs=hs.subtract(U(box(-61,61,30,34.95,za+2,zb-2),box(-26,26,28,36.8,G.y.z1-51,zr1+2),box(-31,31,35,45,zr1-1,zr1+2),box(-17,70,22.2,45,zr0-2,zr0+.1),box(-47,47,35.5,46,zr0-2,zr0+.1),box(mxx-22,mxx+22,22,60,mzz-22,mzz+22))); const bs=[...B.rear,...B.front];
  hs=U(hs,...bs.map(([x,z])=>cyl('y',x,z,3.8,4.6,Math.abs(x)>tr+4?top-3:Math.abs(x)>66?42.6:z<-200?20.8:33.6,14)),...B.frameScrews.map(([x,z,y])=>tube('y',x,z,5,1.6,34.7,y,16)),...B.ribs.map(([a,b,c,d])=>box(a,b,44,top-2,c,d)));
  // pocket walls for the legs and columns
  hs=hs.subtract(U(pocket(-1,58,0),colp,...[1,-1].map(s=>box(s>0?186:-hx-9,s>0?hx+9:-186,57,80,-239,-198)))).add(U(...[1,-1].flatMap(s=>{ const q=(a,b,c,d,e,f)=>s>0?box(a,b,c,d,e,f):box(-b,-a,c,d,e,f); return [q(183.6,185.2,6.6,60,-239,za),q(183.6,hx-1.6,6.6,60,-240.6,-239),q(183.6,hx-1.6,58.1,59.7,-240.6,za),q(202.6,204.2,34.8,60,za,G.cz[0]-7)]; })));
  hs=hs.subtract(U(box(-F.xi-6,F.xi+6,0,33.35,za,zb),box(-206.2,206.2,0,33.35,za,G.cz[0]-5.6),box(-90,90,0,9,zb-2,G.cz[1]+27),...B.frameScrews.map(([x,z,y])=>cyl('y',x,z,3.4,y,top+3,16)),...(B.cuts||[])));
  P('base-housing','מארז הבסיס','Base Housing',{d:[0,0,0],k:0},[hs,'body']);
  S('base-housing-screw','בורג חיבור המארז לשלד','Base housing to frame screw','M3*14',B.frameScrews.map(([x,z,y])=>[[x,y,z],[0,1,0]]),{parent:'base-housing',access:.2,src:['frame'],...est,note:'2 מתוך 10 הברגים שבמדריך'});
  // Y cover with its two slots
  P('y-cover','מכסה עליון של ציר Y','Y-Axis Top Cover',{d:[0,1,0],k:30,step:st.bottom,src:['frame']},[U(ext('y',rect(-79,79,zi0+1,zfr-.6,4),top-2.2,top-.1),...[[zi0+1,zi0+22],[zfr-24,zfr-.6]].map(([a,b])=>rbox(-tr+.8,tr-.8,top-2.2,top-.1,a,b,2,.2)),...[-72,72].map(x=>box(x-1,x+1,top-6,top-2,zi0+8,zfr-8)),ribs('y',[[[-40,zfr-34],[40,zfr-34],5]],top-.2,top+.3)),'body']);
  S('y-cover-screw','בורג המכסה העליון','Y-Axis Top Cover screw','BT3*8',[-1,1].flatMap(q=>[zi0+12,zfr-12].map(z=>[[q*(tr-6),top-.1,z],[0,1,0]])),{parent:'y-cover',basis:'est',step:st.bottom});
  P('z-connector-cover','מכסה מחבר מנוע Z','Z motor connector cover',{d:[0,1,0],k:28,step:st.bottom,src:['frame']},[rbox(112.4,159.6,top-1.9,top-.1,-215.6,-159.4,3,.3).add(U(box(114,116,top-7,top-1.8,-200,-180),box(156,158,top-7,top-1.8,-200,-180))),'body']);
  P('z-motor-plug','מחבר מנוע Z','Z motor connector',{d:[0,1,0],k:26,basis:'photo',step:st.bottom,src:['frame']},[[rbox(124,140,54,62,-190,-182,1,.3),'white'],[path([[126,56,-168],[128,57,-176],[131,58,-183]],1.4,{n:6}),'black']]);
  P('bed-cable-gland','מוביל כבל המיטה','Heatbed cable gland',{d:[0,0,-1],k:12,basis:'photo'},[U(tube('z',B.gland[0],B.gland[1],8.4,3.8,z0-13,z0-.05,20),tube('z',B.gland[0],B.gland[1],10.4,3.8,z0-3,z0-.06,20),...[0,1,2].map(i=>tube('z',B.gland[0],B.gland[1],9.2,3.8,z0-12+i*3,z0-10.6+i*3,18))),'rubber']);
  P('rear-cap','כיפה לבנה בגב הבסיס','White cap at the rear',{d:[0,0,-1],k:12,basis:'photo',note:'נראית ליד כבל המיטה; המקורות לא מסבירים מה תפקידה'},[cham('z',circ(B.gland[0]-24,B.gland[1]+3,10,28),z0-34,z0-.05,1.6,0),'white']);
  // ---- bottom covers
  ctx({asm:'base',step:st.bottom,src:src.bottom});
  const plate=(s)=>ext('y',s,2.2,4.4).add(ext('y',s.offset(-3,'Round',2,16).subtract(s.offset(-4.4,'Round',2,16)),4.4,6.6));
  const ol=rect(-hx+1.2,hx-1.2,z0+1.2,z1-1.2,20,24), zc1=G.cz[1]+6.6;
  const front=ol.intersect(rect(-999,999,zc1+.8,999)).subtract(cs([[-90,zc1-9],[90,zc1-9],[90,zc1+7],[74,zc1+21.4],[-74,zc1+21.4],[-90,zc1+7]]));
  const rear=ol.intersect(CrossSection.union([rect(-183,183,-999,za-.4),rect(-999,999,-999,-241.4)]));
  const Lf=B.feet.map(([x,z,a])=>mat(T(x,0,z),RY(a*PI/180))), fh=B.feet.map(([x,z,a])=>ext('y',stad([0,-9],[0,9],7),1,3).rotate([0,a,0]).translate([x,0,z]));
  const [h0,h1,h2,h3]=B.hatch,[k0,k1,k2,k3]=B.hatch2;
  P('bottom-cover-front','מכסה תחתון קדמי','Front bottom cover',{d:[0,-1,0],k:21},[plate(front).subtract(U(...fh,...B.vents.map(([a,b,c,e])=>grid('y',a,b,12,c,e,16,1.75,1,9)),grid('y',-46,46,17,B.fine[0],B.fine[1],9,.9,1,2.9,5),box(h0,h1,1,9,h2,h3),box(k0,k1,1,9,k2,k3),cyl('y',-18,B.eye,5.4,1,9,20),cyl('y',18,B.eye,5.4,1,9,20))),'dark']);
  P('bottom-cover-rear','מכסה תחתון אחורי','Rear bottom cover',{d:[0,-1,0],k:20},[plate(rear),'dark']);
  P('tensioner-hatch','מכסה מותחן Y','Y-Axis Tensioner cover',{d:[0,-1,0],k:24},[rbox(h0+.3,h1-.3,2.2,4,h2+.3,h3-.3,3,.2).add(box((h0+h1)/2-8,(h0+h1)/2+8,3.9,8,h2+1,h2+2.4)),'dark']);
  P('cable-hatch','מכסה קטן בתחתית','Small bottom hatch',{d:[0,-1,0],k:24,basis:'photo'},[rbox(k0+.3,k1-.3,2.2,4,k2+.3,k3-.3,3,.2),'dark']);
  S('bottom-cover-front-screw','בורג המכסה התחתון הקדמי','Front bottom cover screw','BT3*8',B.front.slice(0,10).map(([x,z])=>[[x,2.2,z],[0,-1,0]]),{parent:'bottom-cover-front',...est,note:'10 ברגים זהים ו-2 שונים לפי המדריך; המידה לפי ה-A1'});
  S('bottom-cover-odd-screw','בורג שונה במכסה התחתון','Front bottom cover screw (different)','M3*10',B.front.slice(10).map(([x,z])=>[[x,2.2,z],[0,-1,0]]),{parent:'bottom-cover-front',...est,note:'המדריך מסמן 2 ברגים בכחול כשונים, בלי מידה'});
  S('bottom-cover-screw','בורג המכסה התחתון האחורי','Rear bottom cover screw','BT3*8',B.rear.map(([x,z])=>[[x,2.2,z],[0,-1,0]]),{parent:'bottom-cover-rear',...est,note:'5 ברגים לפי המדריך; המידה לפי ה-A1'});
  P('base-foot','רגלית גומי בבסיס','Base rubber foot',{d:[0,-1,0],k:30,basis:'photo'},[ext('y',stad([0,-9],[0,9],6.8),.4,3),'rubber'],Lf);
  // ground wires on the beam window
}
// ---------- boards and covers that only the A2L has
export function elecExtra(G,{mM}){
  const E=G.elec,[mx0,my,mz,mw,md]=E.mb; ctx({asm:'elec',step:E.st.elec,src:['mb']});
  const ho=(pts,r,a,b)=>U(pts.map(([x,z])=>cyl('y',x,z,r,a,b,6)));
  // perforated cover of the mainboard, notched for the heatsink plate
  const y0=my-15; let cv=rbox(mx0-mw/2-1.6,mx0+mw/2+1.6,y0,my-.2,mz-md/2-1.6,mz+md/2+1.6,3,.8).subtract(rbox(mx0-mw/2-.2,mx0+mw/2+.2,y0+1.4,my+9,mz-md/2-.2,mz+md/2+.2,2,0));
  const pts=[]; for(let i=0;i<9;i++) for(let j=0;j<16;j++){ const x=mx0-mw/2+9+i*8+(j%2)*4, z=mz-md/2+10+j*7; if(x<mx0+mw/2-6&&!(x<mx0+26&&z>mz-2&&z<mz+50)) pts.push([x,z]); }
  cv=cv.subtract(U(ho(pts,2,y0-1,y0+3),box(mx0-mw/2-9,mx0+26,y0-1,my-1.7,mz-1,mz+49)));
  cv=cv.subtract(box(mx0+mw/2-4,mx0+mw/2+9,my-9.5,my+9,mz-24,mz-6));
  P('mainboard-cover','כיסוי חסין אש של לוח האם','Mainboard fireproof cover',{d:[0,-1,0],k:14},[cv,'dark']);
  P('cable-block','תושבת מחבר כבל הראש','Toolhead cable bracket',{d:[0,-1,0],k:12,basis:'photo'},[rbox(mx0-6,mx0+34,my-16,my-2,mz-md/2-40,mz-md/2-3,2,.6).subtract(U(box(mx0+4,mx0+24,my-17,my-6,mz-md/2-50,mz-md/2+1))),'dark']);
  P('toolhead-plug','מחבר כבל ראש ההדפסה','Toolhead cable plug (base end)',{d:[0,-1,0],k:15},[[rbox(mx0+4.4,mx0+23.6,my-17,my-6.2,mz-md/2-34,mz-md/2-4,3,.8),'black'],[box(mx0+9,mx0+19,my-12.5,my-9,mz-md/2-4,mz-md/2+1),'zinc']]);
  S('toolhead-plug-screw','בורג מחבר כבל הראש','Toolhead cable plug screw','M2.5*8',[-3,31].map(a=>[[mx0+a,my-16,mz-md/2-14],[0,-1,0]]),{parent:'cable-block',...est,note:'2 ברגים לפי המדריך, מפתח 1.5'});
  // AC board cover and its heatsink
  const [ax,ay,az]=E.ac; ctx({asm:'elec',step:E.st.elec,src:['ac']});
  const p2=[]; for(let i=0;i<11;i++) for(let j=0;j<6;j++){ const x=ax-38+i*7+(j%2)*3.5,z=az-18+j*7; if(!(x>ax+14&&z<az+2)) p2.push([x,z]); }
  P('ac-cover','כיסוי מחורר של לוח המתח','AC board cover',{d:[0,-1,0],k:14},[rbox(ax-46,ax+46,ay-21,ay-.2,az-27,az+27,3,.8).subtract(U(rbox(ax-44.4,ax+44.4,ay-19.6,ay+9,az-25.4,az+25.4,2,0),ho(p2,2,ay-22,ay-18),box(ax+17,ax+43,ay-23,ay-18,az-24,az))),'dark']);
  P('ac-heatsink','גוף קירור של לוח המתח','AC board heatsink',{d:[0,-1,0],k:16,basis:'photo'},[U(box(ax+18,ax+42,ay-19,ay-17,az-23,az-1),...[...Array(7)].map((_,i)=>box(ax+18.4+i*3.7,ax+19.8+i*3.7,ay-25,ay-18.9,az-23,az-1))),'zinc']);
  // 4/6-pin connection board
  P('conn6','שקע 6 פינים','6-pin socket',{asm:'elec',d:[0,0,-1],k:9,basis:'photo',src:['mb']},[[rbox(-10,10,-6,6,-3.4,-.06,1.6,.4,'z').add(box(-8.6,8.6,-4.8,4.8,-.1,3.2)).subtract(box(-7.4,7.4,-3.6,3.6,-9,2.4)),'black'],[U([...Array(6)].map((_,i)=>box(-5.4+i*2,-4.6+i*2,-1.6,1.6,-1.6,2.6))),'gold']],[T(E.six,E.ams[1],G.base.z0)]);
  // ground wires that end on the Y rail
  P('ground-wire','כבל הארקה','Ground wire',{d:[0,-1,0],k:18,src:['y']},[path([[0,0,0],[-14,-1.4,4],[-38,-3,8],[-62,-4,2],[-84,-6,-8]],1.5,{n:6}).add(tube('y',0,0,3.6,1.6,-.6,.6,14)),'yellow'],[T(-14,32.4,-20),T(-14,32.4,2)]);
  S('ground-screw','בורג הארקה','Ground wire screw','M3*6',[-20,2].map(z=>[[-14,31.8,z],[0,-1,0]]),{parent:'ground-wire',src:['y'],...est,note:'2 ברגים לפי המדריך, מפתח 2.0'});
}
// ---------- X motor box: adapter board, cable plug, clip with rollers, Hall cable, wiper cover
export function xExtra(G,{c0,c1,Yt,Yb,w}){
  const Y0=235,{xm,cov,a0,a1}=G.x,zb=cov[3]; ctx({asm:'x',step:G.x.st.xmotor,src:['xasm']});
  const bM=T(xm+1,Y0+23.4,(zb-60)/2+1), ho=[[-18,-17],[18,-17],[18,14]];
  P('x-adapter','לוח מתאם בתיבת מנוע X','X motor box adapter board',{d:[.4,1,0],k:22},pcb(44,42,{holes:ho,chips:[[-6,-6,6,6],[8,4,4,4]],conns:[[-14,4,10,6,5],[2,-16,14,6,4]],fill:12}),[bM]);
  S('x-adapter-screw','בורג לוח המתאם','X adapter board screw','M2.5*5',loc(bM,ho.map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'x-adapter',specBasis:'est',note:'3 ברגים לפי המדריך, מפתח 1.5'});
  P('x-cable-plug','מחבר כבל הראש בגב התיבה','Toolhead cable plug (motor box end)',{d:[0,0,-1],k:34},[[ext('z',stad([xm-4,Y0-22],[xm+14,Y0-22],6),zb-10,zb-2.25).add(cyl('z',xm+5,Y0-22,4.6,zb-20,zb-9,18)),'black']]);
  S('x-cable-plug-screw','בורג מחבר הכבל','Toolhead cable plug screw','M3*12',[xm-4,xm+14].map(x=>[[x,Y0-22,zb-10],[0,0,-1]]),{parent:'x-cable-plug',specBasis:'est',note:'2 ברגים לפי המדריך, מפתח 2.0'});
  P('x-clip','תפס עם גלגלונים בצד התיבה','Side clip with rollers',{d:[1,0,0],k:30,basis:'photo',note:'נראה בתמונות; תפקידו לא מוסבר במקורות שנקראו'},[U(cyl('x',Y0+4,-84,12,c1+.05,c1+2,32),rbox(c1+1.9,c1+4,Y0-14,Y0+22,-91,-77,2,.4,'x'),...[-14,18].flatMap(y=>[box(c1+3.9,c1+10,Y0+y,Y0+y+4,-91,-89.4),box(c1+3.9,c1+10,Y0+y,Y0+y+4,-78.6,-77)])),'white']);
  P('x-clip-roller','גלגלון','Clip roller',{d:[1,0,0],k:32,parent:'x-clip',basis:'photo'},[[cyl('z',0,0,2.6,-88.8,-79.2,16,.3),'black'],[tube('z',0,0,3.1,2.62,-86,-82,16),'steel']],[-12,20].map(y=>T(c1+7.4,Y0+y,0)));
  P('hall-cable','כבל חיישן הול של מנגב הניקוי','Hall effect cable',{d:[0,-1,0],k:6},[path([[w-4,186,-14],[w-3,200,-30],[a0-9,216,-44],[a0-6,Y0-9,-49],[a0-1,Y0-8.6,-50.4],[a0+14,Y0-8.6,-50.6],[a0+60,Y0-8.6,-50.6],[a1-30,Y0-8.6,-50.6],[a1+4,Y0-6,-51]],.8,{n:6,seg:44}),'black']);
  P('purge-sensor','לוח חיישן הול במנגב הניקוי','Purge wiper Hall sensor',{d:[0,1,0],k:17,basis:'doc',src:['purge']},[[box(w+14,w+34,173,174.4,-8,4),'pcb'],[box(w+20,w+25,174.42,176,-4,0),'chip'],[box(w+28,w+33,174.42,178,-6,2),'cream']]);
  P('purge-cover','מכסה מנגב הניקוי','Purge wiper cover',{d:[-1,0,0],k:16,src:['purge']},[cham('x',stad([-12,188],[14,188],10.5,24),w-17,w-14.05,1.2,0),'dark']);
}
export function headExtra(G){
  const h=G.x.h; ctx({asm:'head',step:G.headSt.cover,src:['cutb']});
  P('cut-adapter','לוח מתאם למודול החיתוך','Cutting module adapter board',{d:[0,.3,-1],k:3},pcb(38,24,{holes:[[-15,8],[15,8]],chips:[[-4,2,5,5,1]],conns:[[6,-6,16,5,3]],fill:8}).map(([g,m])=>[g.rotate([180,0,0]).subtract(cyl('y',0,-1,6.4,-9,9,20)),m]),[T(h,301,-47)]);
  S('cut-adapter-screw','בורג לוח המתאם','Cutting module adapter board screw','BT2*5',[-15,15].map(x=>[[h+x,299.4,-55],[0,-1,0]]),{parent:'cut-adapter',basis:'est'});
}
