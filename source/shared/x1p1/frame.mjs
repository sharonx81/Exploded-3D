// X1/P1 chassis: base tray, steel pillars, top frame. Sheet steel is 1.5 mm here.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,spring,grid,CrossSection,Manifold,T,RX,RY,RZ,mat,THREE } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { slots } from '../../engine/std.mjs';
const PI=Math.PI; export const SCR=[[-145,139],[145,139],[0,-155]], ROD=[[-160,112],[160,112],[-30,-160]], ZM=[82,-147];
export function frame(o={}){
  asm('frame','שלדה ובסיס'); ctx({asm:'frame',step:1,src:['xy','zbelt']});
  const wr=o.panels!==false, out=wr?rect(-191.4,191.4,-191.4,191.4,24,40):rect(-193,193,-193,193,24,40); // behind the side panels when the printer has them
  let tray=cham('y',out,5,36,4,1).subtract(ext('y',out.offset(-3),4,32.6));
  // the ribs seen from below: a rim gallery and long diagonals, clear of the belt run
  const rib=(a,b,y0=9,y1=33)=>ext('y',stad(a,b,.9,6),y0,y1);
  const inner=ext('y',rect(-176,176,-176,176,16).subtract(rect(-174.2,174.2,-174.2,174.2,15)),6,33);
  const rim=U([-150,-110,-70,-30,10,50,90,130].flatMap(t=>[rib([t,175],[t,191]),rib([t,-175],[t,-191]),rib([175,t],[191,t]),rib([-175,t],[-191,t])]));
  const dia=U(rib([-100,60],[100,-60],24),rib([-100,-60],[100,60],24),rib([-60,100],[110,0],24),rib([60,100],[-110,0],24),rib([-170,40],[-110,0],24),rib([170,40],[110,0],24),rib([-60,100],[-60,172]),rib([60,100],[60,172]),rib([-168,-60],[-60,-130],24),rib([168,-60],[110,-110],24));
  const wells=U(SCR.map(([x,z])=>tube('y',x,z,25,23.4,10,33,36)),...[[-60,20],[50,70],[40,-50]].map(([x,z])=>tube('y',x,z,11,9.6,20,33,24)));
  tray=tray.add(U(inner,rim,dia,wells).intersect(ext('y',out.offset(-1),4,34)));
  tray=tray.subtract(U(SCR.map(([x,z])=>cyl('y',x,z,9.4,20,40,24)),ROD.map(([x,z])=>cyl('y',x,z,4.1,28,40,16)),cyl('y',...ZM,11.6,20,40,28),
    // finger grips left and right
    rbox(-196,-170,3,20,-50,50,4,0,'x'),rbox(170,196,3,20,-50,50,4,0,'x')));
  tray=tray.add(U(...[-1,1].map(s=>rbox(Math.min(s*168,s*190),Math.max(s*168,s*190),19,22,-52,52,2,.3))));
  P('base','בסיס','Bottom base',{d:[0,-1,0],k:20,basis:'photo'},[tray,'black']);
  P('foot','רגלית גומי','Rubber foot',{d:[0,-1,0],k:26,basis:'photo'},[[cham('y',circ(0,0,15,32),0,5,1.4,.4).add(cyl('y',0,0,6,4.9,9,16)),'rubber']],[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>T(a*166,0,b*166)));
  P('foot-boss','תושבת הרגלית','Foot socket',{d:[0,-1,0],k:24,basis:'photo'},[[tube('y',0,0,16,6.1,5.1,14,28),'dark']],[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>T(a*166,0,b*166)));
  // ---- pillars
  const pil=(sx,sz,w,dp)=>{ // corner at (sx*188, sz*182)
    const X=(a,b)=>[Math.min(sx*a,sx*b),Math.max(sx*a,sx*b)], Z=(a,b)=>[Math.min(sz*a,sz*b),Math.max(sz*a,sz*b)], r=(a,b,c,d)=>rect(...X(a,b),...Z(c,d));
    let s=CrossSection.union([r(188-w,188,180.5,182),r(186.5,188,182-dp,182),r(188-w,189.5-w,164,182),r(176,188,182-dp,183.5-dp)]);
    let g=ext('y',s,36,432); const cut=[];
    for(let y=60;y<310;y+=62) cut.push(rbox(...X(188-w+8,188-w+18),y,y+26,...Z(170,190),4,0,'z'),rbox(...X(180,194),y+12,y+44,...Z(182-dp+12,182-dp+22),4,0,'x'));
    cut.push(rbox(...X(188-w-2,172),322,392,...Z(158,177),1,0,'z')); if(sz<0) cut.push(rbox(...X(180,194),352,366,...Z(150,174),2,0,'x'),rbox(...X(180,194),370,384,...Z(150,174),2,0,'x'),rbox(...X(188-w+4,180),350,386,-190,-176,2,0,'z'));
    return g.subtract(U(cut)); };
  P('pillar-fl','עמוד קדמי שמאלי','Left front pillar',{d:[0,0,0],k:0},[pil(-1,1,34,46),'black']);
  P('pillar-fr','עמוד קדמי ימני','Right front pillar',{d:[0,0,0],k:0},[pil(1,1,34,46),'black']);
  P('pillar-rl','עמוד אחורי שמאלי','Left rear pillar',{d:[0,0,0],k:0},[pil(-1,-1,44,46),'black']);
  P('pillar-rr','עמוד אחורי ימני','Right rear pillar',{d:[0,0,0],k:0},[pil(1,-1,44,46),'black']);
  S('pillar-base-screw','בורג עמוד לבסיס','Pillar to base screw','M3*8',[-1,1].flatMap(a=>[-1,1].flatMap(b=>[[[a*188,46,b*146],[a,0,0]],[[a*188,46,b*172],[a,0,0]],[[a*166,46,b*182],[0,0,b]]])),{parent:'pillar-fl',basis:'photo',specBasis:'est',qtyBasis:'est',head:'pan'});
  // ---- beams under the motion system
  const chan=(L,ax)=>{ const a=box(-L,L,318,319.5,-7,7).add(box(-L,L,318,338,-7,-5.5)).add(box(-L,L,336.5,338,-7,7)); const s=a.subtract(U([-90,-30,30,90].map(x=>rbox(x-14,x+14,324,332,-9,-4,3,0,'z')))); return ax==='x'?s:s.rotate([0,90,0]); };
  ctx({asm:'frame',step:2,src:['xy','left']});
  P('beam-left','קורת ביניים שמאלית','Middle beam (left)',{d:[-1,0,0],k:6},[chan(134,'z').translate([-180.9,0,0]),'black']);
  P('beam-right','קורת ביניים ימנית','Middle beam (right)',{d:[1,0,0],k:6},[chan(134,'z').rotate([0,180,0]).translate([180.9,0,0]),'black']);
  P('beam-rear','קורת ביניים אחורית','Middle beam (rear)',{d:[0,0,-1],k:6,basis:'photo'},[chan(142,'x').translate([0,0,-173.4]),'black']);
  S('beam-screw','בורג קורת ביניים','Middle beam screw','M3*6',[-1,1].flatMap(a=>[-1,1].flatMap(b=>[[[a*188,324,b*140],[a,0,0]],[[a*188,332,b*140],[a,0,0]]])).concat([-1,1].flatMap(a=>[[[a*147.5,322,-182],[0,0,-1]],[[a*147.5,334,-182],[0,0,-1]]])),{parent:'beam-left',basis:'photo',specBasis:'est',qtyBasis:'est',head:'pan'});
  // screw-end holders: carry the top bearing of each lead screw and the rod
  const hold=(i)=>{ const [x,z]=SCR[i],[a,b]=ROD[i]; const s=H(cyl('y',x,z,13,322,334,24),cyl('y',a,b,9,322,334,20)); const arm=i<2?rbox(Math.min(x,Math.sign(x)*179),Math.max(x,Math.sign(x)*179),322,328,z-30,z+2,3,.3):rbox(-44,22,322,328,-171.5,-150,3,.3); return U(s,arm).subtract(U(cyl('y',x,z,8.05,326,340,24),cyl('y',x,z,5,320,340,18),cyl('y',a,b,4.05,318,331,16))); };
  ctx({asm:'frame',step:4,src:['lead']});
  [0,1,2].forEach(i=>P('z-top-holder-'+'lrc'[i],['תושבת עליונה שמאלית של Z','תושבת עליונה ימנית של Z','תושבת עליונה אחורית של Z'][i],'Z top bearing holder',{d:i<2?[0,1,0]:[0,1,0],k:9,basis:'photo'},[hold(i),'dark']));
  S('z-top-holder-screw','בורג תושבת עליונה','Z top holder screw','M3*8',[[-172,334,122],[172,334,122],[-172,334,134],[172,334,134],[-38,334,-166],[14,334,-166]].map(([x,y,z])=>[[x,328,z],[0,1,0]]),{parent:'z-top-holder-l',basis:'est',specBasis:'est'});
  // ---- top frame, one bent and welded ring
  ctx({asm:'frame',step:3,src:['xy']});
  const ro=rect(-190.6,190.6,-184.6,184.6,26,40); let ring=ext('y',ro.subtract(ro.offset(-1.6)),396,440).add(ext('y',ro.offset(-.5).subtract(rect(-172,172,-166,166,10)),438.5,440)).add(ext('y',ro.offset(-.5).subtract(rect(-181,181,-175,175,16)),396,397.5));
  ring=ring.subtract(U(slots('z',0,418,1,46,7,1,180,190),slots('z',-90,424,1,20,5,1,180,190),slots('z',96,424,1,16,6,1,180,190),slots('x',0,418,3,34,8,14,-200,200),slots('z',0,416,5,14,14,30,-190,-180,false),grid('y',-150,150,9,178,178,1,1.7,436,442,10),grid('y',-150,150,9,-178,-178,1,1.7,436,442,10)));
  P('top-frame','מסגרת עליונה','Core XY top frame',{d:[0,1,0],k:14},[ring,'black']);
  const cs1=[]; for(const a of [-1,1]) for(const b of [-1,1]) cs1.push([[a*190.6,428,b*150],[a,0,0]],[[a*190.6,408,b*150],[a,0,0]],[[a*150,428,b*184.6],[0,0,b]],[[a*150,408,b*184.6],[0,0,b]]); cs1.push([[158,428,-184.6],[0,0,-1]],[[158,408,-184.6],[0,0,-1]]);
  S('top-frame-screw','בורג מסגרת עליונה','Top frame screw (circled)','M3*6',cs1,{parent:'top-frame',specBasis:'est',note:'המדריך סופר 4, 4, 4 ו-6 ברגים בארבעת העמודים, בלי מידה',head:'pan'});
  S('top-frame-side-screw','בורג צד של המסגרת','Top frame screw (squared)','M3*8',[[[-188,346,146],[-1,0,0]],[[-188,376,146],[-1,0,0]],[[-166,346,182],[0,0,1]],[[188,346,146],[1,0,0]],[[188,376,146],[1,0,0]],[[-188,340,-146],[-1,0,0]],[[-166,340,-182],[0,0,-1]],[[-150,340,-182],[0,0,-1]],[[188,340,-146],[1,0,0]],[[166,340,-182],[0,0,-1]]],{parent:'pillar-fl',specBasis:'est',note:'3, 2, 3 ו-2 ברגים לפי המדריך',head:'pan'});
  S('top-frame-silver','בורג כסוף אחורי','Silver rear pillar screw','M2*5',[[[-178,394,-182],[0,0,-1]],[[178,394,-182],[0,0,-1]]],{parent:'pillar-rl',specBasis:'est',m:'zinc'});
}
