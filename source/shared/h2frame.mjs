// H2 body: chassis, bottom ring and the Z drive.
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,path,spring,CrossSection,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P,S,ctx,asm } from '../engine/reg.mjs';
import { motor,bearing,idler,linBearing,leadScrew,pulley,loc } from '../engine/std.mjs';
import { R,HX,ZF,ZB,BZ,FL,FR,RR,ZM,beltLine,ribbon,hexa,at } from './h2util.mjs';
const PI=Math.PI;
const INS=rect(-242.6,242.6,-248.6,248.6,34.6,30);
export const BY=300;                                  // top of the heatbed magnet in the assembled pose
export default function frame(o={}){
asm('frame','שלד ובסיס');
ctx({asm:'frame',step:1,src:['zax','ring']});
// base plate
const bpS=rect(-238,238,-246,246,26), hex=[[-95,95],[95,95],[0,18],[-150,18],[150,18],[-95,-70],[95,-70]].map(([x,z])=>hexa(x*.86+0,z*.95+30,62,PI/6).offset(0,'Round',2,8));
let bp=ext('y',bpS,36,38).add(ext('y',bpS.subtract(rect(-236.4,236.4,-244.4,244.4,24)),37,52)).subtract(U(ext('y',CrossSection.union(hex),35,36.8),box(-20,20,30,60,-232,-160),cyl('y',ZM[0],ZM[1],12,30,45),...[FL,FR].map(([x,z])=>cyl('y',x,z,9,30,45)),...[[208,173],[-208,173]].map(([x,z])=>cyl('y',x,z,4,30,45)),box(60,190,45,60,-250,-240),box(-150,-60,45,60,-250,-240)));
P('base-plate','לוח בסיס מפלדה','Steel base plate',{d:[0,0,0],k:0,note:'חריטות משושה כמו בתמונת התחתית'},[bp,'black']);
// pillars
const pil=(sx,sz)=>{ const s=CrossSection.union([rect(0,34,26,34,2),rect(26,34,0,34,2),rect(2,12,14,28,1),rect(14,28,2,12,1)]).subtract(CrossSection.union([rect(4,10,16,25),rect(16,25,4,10)])); return ext('y',s,38.02,470).transform([sx,0,0,0, 0,1,0,0, 0,0,sz,0, 206*sx,0,210*sz,1]).intersect(ext('y',INS,0,600)); };
P('pillar-fl','עמוד קדמי שמאלי','Front pillar (left)',{d:[-1,0,1],k:2,basis:'photo',src:['idler']},[pil(-1,1),'dark']);
P('pillar-fr','עמוד קדמי ימני','Front pillar (right)',{d:[1,0,1],k:2,basis:'photo',src:['idler']},[pil(1,1),'dark']);
P('pillar-rl','עמוד אחורי שמאלי','Rear pillar (left)',{d:[-1,0,-1],k:2,basis:'photo',src:['idler']},[pil(-1,-1),'dark']);
P('pillar-rr','עמוד אחורי ימני','Rear pillar (right)',{d:[1,0,-1],k:2,basis:'photo',src:['idler']},[pil(1,-1),'dark']);
for(const [k,he,sx,sz] of [['fl','קדמי שמאלי',-1,1],['fr','קדמי ימני',1,1],['rl','אחורי שמאלי',-1,-1],['rr','אחורי ימני',1,-1]]) S('pillar-'+k+'-screw','בורג עמוד '+he,'Pillar screw','M4*10',[[sx*212,sz*232],[sx*227,sz*214]].map(([x,z])=>[[x,36.8,z],[0,-1,0]]),{parent:'pillar-'+k,basis:'est'});
// side cross bars
P('cross-bar','קורת צד','Side crossbeam',{d:[1,0,0],k:3,local:true,src:['side','idler'],basis:'doc'},[rbox(228,240,292,308,-204,204,1.5,.6,'z').subtract(U(box(226,237,295,305,-198,198),...[-150,0,150].map(z=>cyl('x',300,z,2,220,250,10)))),'black'],[T(0,0,0),RY(PI)]);
S('cross-bar-screw','בורג קורת צד','Crossbeam screw','M3*8',[1,-1].flatMap(s=>[-201,201].map(z=>[[s*240,300,z],[s,0,0]])),{parent:'cross-bar',basis:'est'});
// ---- gantry (upper chassis)
ctx({asm:'frame',step:2,src:['idler']});
const tri=(ax,a,b,y0,y1,n,t0,t1)=>{ const w=(b-a)/n,L=[]; for(let i=0;i<n;i++){ const p=a+i*w; L.push(cs(i%2?[[p+5,y0],[p+w-5,y0],[p+w/2,y1]]:[[p+5,y1],[p+w-5,y1],[p+w/2,y0]]).offset(-1.5,'Round',2,10).offset(1.5,'Round',2,10)); } const u=CrossSection.union(L); return ax==='z'?ext('z',u,t0,t1):ext('x',u,t0,t1); };
const sideB=()=>{ let g=rbox(231,241,470,542,-202,202,2,.6,'x').subtract(U(box(229,238,475,537,-196,196),...(o.tri?[tri('z',-192,192,477,536,o.tri,226,244)]:[tri('x',-190,190,502,534,9,226,244),box(226,244,482,494,-120,120)]))); return g.add(U(...[-100,0,100].map(z=>box(236,241,474,540,z-2,z+2)))); };
P('gantry-side-right','קורת צד עליונה ימנית','Upper side beam (right)',{d:[1,.35,0],k:6,basis:'photo'},[sideB(),'black']);
P('gantry-side-left','קורת צד עליונה שמאלית','Upper side beam (left)',{d:[-1,.35,0],k:6,basis:'photo'},[sideB().mirror([1,0,0]),'black']);
P('gantry-rear','קורה אחורית עליונה','Upper rear beam',{d:[0,.35,-1],k:6,basis:'photo'},[rbox(-202,202,456,542,-246,-236,2,.6,'z').subtract(U(box(-196,196,461,508,-243,-230),box(-196,196,512,537,-243,-230),tri('z',-190,190,463,505,8,-250,-230),tri('z',-190,190,514,535,10,-250,-230),...(o.ya?[box(o.tx-15,o.tx+15,o.ya-9,o.ya+9,-250,-230),box(-o.tx-15,-o.tx+15,o.yb-9,o.yb+9,-250,-230)]:[...(o.ya?[box(o.tx-15,o.tx+15,o.ya-9,o.ya+9,-250,-230),box(-o.tx-15,-o.tx+15,o.yb-9,o.yb+9,-250,-230)]:[box(121,151,513,531,-250,-230),box(-151,-121,470,488,-250,-230)])]))).add(U(box(-3,3,458,540,-246,-238),box(-90,-86,458,540,-246,-238),box(86,90,458,540,-246,-238))),'black']);
if(o.front!==false) P('gantry-front','קורה קדמית עליונה','Upper front beam',{d:[0,.35,1],k:6,basis:'photo'},[rbox(-202,202,490,542,229,239,2,.6,'z').subtract(U(box(-196,196,494,538,225,236),tri('z',-190,190,497,535,10,220,250))).add(box(-3,3,492,540,231,239)),'black']);
const pA=o.ya?[o.ya-6.7,o.ya+6.7]:[512,533], pB=o.yb?[o.yb-6.7,o.yb+6.7]:[469,490], bh=o.boss||10.6, hi=o.ya?[Math.max(o.ya,o.yb)-6.7,Math.max(o.ya,o.yb)+6.7]:pA, lo=o.ya?[Math.min(o.ya,o.yb)-6.7,Math.min(o.ya,o.yb)+6.7]:pB;
const cor=(sx,sz)=>{ const o=soft('y',rect(202,243,198,248,14),462,543,1,1).subtract(U(ext('y',rect(205.5,239.5,201.5,244.5,11),466,539.4),box(196,232,...hi,190,232),box(196,232,...lo,190,232),cyl('z',212,R,5.05,190,226,20),box(196,206,466,540,190,240),box(196,236,466,540,190,204))).add(U(rbox(205.6,226,R-bh,R+bh,203,224,2,.4),cyl('y',219,213,4.5,533.2,542,16),cyl('y',219,213,4.5,463,468.8,16),box(205.6,239.4,500,503,224,244.4))).subtract(U(cyl('z',212,R,5.05,190,222,20),cyl('y',219,213,2.55,455,550,14))); return o.scale([sx,1,sz]).intersect(ext('y',INS,0,600)); };
for(const [k,he,sx,sz] of [['fl','קדמית שמאלית',-1,1],['fr','קדמית ימנית',1,1],['rl','אחורית שמאלית',-1,-1],['rr','אחורית ימנית',1,-1]]){
  P('corner-'+k,'פינת שלד '+he,'Chassis corner',{d:[sx,.35,sz],k:5,basis:'photo'},[cor(sx,sz),'black']);
  S('corner-'+k+'-screw','בורג פינה '+he,'Chassis corner screw','M4*12',[[[sx*242.6,474,sz*207],[sx,0,0]],[[sx*242.6,538,sz*207],[sx,0,0]],[[sx*207,474,sz*248],[0,0,sz]],[[sx*207,538,sz*248],[0,0,sz]]],{parent:'corner-'+k,basis:'est',...(o.cornerHead?{head:o.cornerHead}:{})}); }
// Y rods are part of the XY system. Bottom ring
ctx({asm:'frame',step:15,src:['ring']});
let rg=soft('y',rect(-246,246,-255,255,42),7,40,3,.6).subtract(U(ext('y',rect(-239,239,-248,248,34),9.5,50),ext('y',rect(-228,228,-238,238,26),-5,50)));
rg=rg.add(U(...[-1,1].flatMap(s=>[-1,1].map(t=>cyl('y',s*217,t*222,15,9,35.8,28))),...[...Array(15)].flatMap(()=>[])));
const ribs=U(...[...Array(13)].flatMap((_,i)=>{const p=-180+i*30; return [box(p-.8,p+.8,9.4,30,-248.5,-238),box(p-.8,p+.8,9.4,30,238,248.5),...(Math.abs(p)>70?[box(-239.5,-228,9.4,30,p-.8,p+.8),box(228,239.5,9.4,30,p-.8,p+.8)]:[])];}));
const hnd=(s)=>H(box(s*232-7,s*232+7,20,35.9,-62,62),box(s*196-3,s*196+3,30,35.9,-44,44)).subtract(H(box(s*232-14,s*232+14,8,30,-50,50),box(s*206-2,s*206+2,26,31,-38,38)));
rg=rg.add(U(ribs,hnd(1),hnd(-1))).subtract(U(H(box(222,260,-2,16,-58,58),box(222,260,16,24,-46,46)),H(box(-260,-222,-2,16,-58,58),box(-260,-222,16,24,-46,46)),...[-1,1].flatMap(s=>[-1,1].map(t=>cyl('y',s*217,t*222,2,0,50,12)))));
P('bottom-ring','טבעת בסיס מפלסטיק','Enclosure plastic bottom ring',{d:[0,-1,0],k:20},[rg,'black']);
S('bottom-ring-handle-screw','בורג ידית הטבעת','Bottom ring handle screw','M3*6',[[1,-34],[1,34],[-1,-34],[-1,34]].map(([s,z])=>[[s*200,30.6,z],[0,-1,0]]),{parent:'bottom-ring'});
S('bottom-ring-side-screw','בורג צד של הטבעת','Bottom ring inner side screw','BT2*5',[[0,1],[95,1],[-95,1],[0,-1],[95,-1],[-95,-1]].map(([x,t])=>[[x,28,t*240],[0,-1,0]]),{parent:'bottom-ring',head:'pan',note:'המיקום לאורך הדופן הוא הערכה'});
ctx({asm:'frame',step:18,src:['feet','ring']});
const ft=at([[-217,0,-222],[217,0,-222],[-217,0,222],[217,0,222]]);
P('foot','רגלית נגד רעידות','Anti-vibration foot',{d:[0,-1,0],k:30},[[cham('y',circ(0,0,19,40),0,8.9,1.4,.4).subtract(U(cyl('y',0,0,6.2,-1,5.4,24),cyl('y',0,0,1.7,0,12,12),tube('y',0,0,15,12,-1,1.2,36))),'rubber']],ft);
P('foot-washer','דסקית רגלית','Foot washer (M3x3.2x10x0.5)',{d:[0,-1,0],k:31,parent:'foot',spec:'3.2*10*0.5'},[[tube('y',0,0,5,1.6,4.85,5.35,20),'zinc']],ft);
S('foot-screw','בורג רגלית','Foot screw','M3*21.5',[[-217,-222],[217,-222],[-217,222],[217,222]].map(([x,z])=>[[x,4.85,z],[0,-1,0]]),{parent:'foot-washer',head:'pan'});

// =============== Z drive ===============
asm('z','ציר Z');
ctx({asm:'z',step:3,src:['zax','ztens']});
const pts=[FL,FR,RR], rods=[[-208,173],[208,173],[0,-178]];
const blk=soft('y',cs([[-112,-242],[34,-242],[34,-178],[-20,-160],[-112,-180]]).offset(-4,'Round',2,16).offset(4,'Round',2,16),12,35.9,1.4,.2);
P('z-block','גוף הנעה אחורי','Rear Z drive housing',{d:[0,0,0],k:0,basis:'photo'},[blk.subtract(U(ext('y',CrossSection.hull([circ(RR[0],RR[1],24,40),circ(-10,-206,20)]),10,33),ext('y',CrossSection.hull([circ(...ZM,14,30),circ(-50,-206,12)]),10,33),ext('y',rect(-64,-8,-238,-182,3),10,32),box(-12,-6,20,32,-190,-168),cyl('y',0,-215,9,0,50),cyl('y',...ZM,11.4,0,50),cyl('y',0,-178,5,14,50))).add(cyl('y',0,-178,9,12.5,18,24)),'black']);
S('z-block-screw','בורג גוף ההנעה','Rear Z housing screw','M3*8',[[28,-184],[28,-237],[-106,-237]].map(([x,z])=>[[x,18,z],[0,-1,0]]),{parent:'z-block',basis:'photo',specBasis:'est',access:8});
const seat=(sx)=>U(ext('y',CrossSection.hull([circ(sx*185,205,17,28),circ(sx*208,173,9,24),circ(sx*196,226,7),circ(sx*168,190,7)]),38.1,44),cyl('y',sx*185,205,12.5,44,56,30),cyl('y',sx*208,173,8,44,60,24)).subtract(U(cyl('y',sx*185,205,8.05,45,70,26),cyl('y',sx*185,205,5,30,70,20),cyl('y',sx*208,173,5.02,40,70,20)));
P('z-seat-left','תושבת בורג Z שמאלית','Lead screw seat (left)',{d:[0,-1,0],k:4},[seat(-1),'black']); P('z-seat-right','תושבת בורג Z ימנית','Lead screw seat (right)',{d:[0,-1,0],k:4},[seat(1),'black']);
P('z-seat-rear','תושבת בורג Z אחורית','Lead screw seat (rear)',{d:[0,-1,0],k:4},[U(rbox(-17,17,38.1,44,-232,-168,4,.4),cyl('y',0,-215,12.5,44,56,30),cyl('y',0,-178,8,44,60,24)).subtract(U(cyl('y',0,-215,8.05,45,70,26),cyl('y',0,-215,5,30,70,20),cyl('y',0,-178,5.02,40,70,20))),'black']);
const seatScr=[[-1,196,224],[-1,169,191],[-1,170,216],[-1,212,162]].map(([s,x,z])=>[s*x,z]);
for(const [k,L] of [['left',seatScr],['right',seatScr.map(([x,z])=>[-x,z])],['rear',[[-13,-228],[13,-228],[-13,-172],[13,-172]]]]) S('z-seat-'+k+'-screw','בורג תושבת Z','Lead screw seat screw','M3*5',L.map(([x,z])=>[[x,36,z],[0,-1,0]]),{parent:'z-seat-'+k,qtyBasis:'doc',m:'blackox'});
P('z-bearing','מסב בורג Z','Lead screw bearing',{d:[0,-1,0],k:6,basis:'est'},bearing(8,4.02,5),pts.map(([x,z])=>T(x,46,z)));
const LS=leadScrew(5,20,460,{p:5.5,e0:36,e1:8,re:4}); P('lead-screw','בורג הנעה Z','Z-axis lead screw',{d:[0,1,0],k:8},[LS,'steel'],pts.map(([x,z])=>T(x,0,z)));
P('z-rod','מוט הולכה Z','Z-axis linear rod',{d:[0,1,0],k:8},[cyl('y',0,0,5,41,460,20,.6),'zinc'],rods.map(([x,z])=>T(x,0,z)));
P('z-top-block-left','גוש קיבוע עליון שמאלי','Top fixing block (left)',{d:[0,1,0],k:14},[rbox(-232,-(o.topX||172),456,467,162,217,4,.6).subtract(U(cyl('y',-185,205,5.2,440,464),cyl('y',-208,173,5.02,440,464))),'black']);
P('z-top-block-right','גוש קיבוע עליון ימני','Top fixing block (right)',{d:[0,1,0],k:14},[rbox(o.topX||172,232,456,467,162,217,4,.6).subtract(U(cyl('y',185,205,5.2,440,464),cyl('y',208,173,5.02,440,464))),'black']);
P('z-top-block-rear','גוש קיבוע עליון אחורי','Top fixing block (rear)',{d:[0,1,0],k:14},[rbox(-15,15,456,467,-236,-168,4,.6).subtract(U(cyl('y',0,-215,5.2,440,464),cyl('y',0,-178,5.02,440,464))),'black']);
S('z-top-block-screw','בורג גוש עליון','Top fixing block screw','M3*6',[[-226,210],[-(o.topX?184:178),168],[226,210],[o.topX?184:178,168],[-10,-196],[10,-196]].map(([x,z])=>[[x,467,z],[0,1,0]]),{parent:null,d:[0,1,0],k:16,qtyBasis:'est'});
P('z-pulley','גלגל שיניים Z','Z belt timing pulley',{d:[0,-1,0],k:16},[U(gear('y',0,0,21,66,23,34,4.02,.7),tube('y',0,0,22.2,4.02,21.8,23.02,40),tube('y',0,0,22.2,8,34,35,40)),'black'],at(pts.map(([x,z])=>[x,0,z])));
P('z-pulley-cover','מכסה גלגל Z','Z belt timing pulley cover',{d:[0,-1,0],k:20},[cham('y',circ(0,0,21.6,44),19.6,21.7,.6,0).add(cyl('y',0,0,6,18.4,19.8,20)).subtract(cyl('y',0,0,1.6,15,25,10)),'black'],at(pts.map(([x,z])=>[x,0,z])));
S('z-pulley-cover-screw','בורג מכסה גלגל Z','Timing pulley cover screw','M3*6',pts.map(([x,z])=>[[x,18.4,z],[0,-1,0]]),{parent:'z-pulley-cover'});
const ZL=beltLine([[...FL,21.6,-1],[...FR,21.6,-1],[...RR,21.6,-1],[-44,-203,6.6,1],[...ZM,6.8,-1]],true);
P('z-belt','רצועת Z','Z belt',{d:[0,-1,0],k:26},[ribbon(ZL,1.5,24,33,true),'rubber']);
motor('z-motor','מנוע Z','Z motor',{asm:'z',step:3,src:['zmot'],d:[-.25,1,0],k:30},mat(T(ZM[0],38.2,ZM[1]),RX(PI)),{len:40,shaft:16,pulley:[4,15,6.2],pd:[0,-1,0]});
S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*8',[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,b])=>[[ZM[0]+a*15.5,34,ZM[1]+b*15.5],[0,-1,0]]),{parent:null,d:[0,-1,0],k:27,src:['zmot'],access:22});
P('z-tens-slider','מחליק מותחן Z','Z-axis tensioner slider',{d:[0,-1,0],k:30,src:['ztens']},[rbox(-60,-28,22,32,-234,-196,2,.4).subtract(U(cyl('y',-44,-203,7.4,20,33.5,20),box(-47,-41,20,34,-230,-214))).add(cyl('y',-44,-203,2.4,22,32,12)),'dark']);
P('z-tens-idler','גלגלת מותחן Z','Z tensioner idler',{d:[0,-1,0],k:31,basis:'photo',src:['zax']},idler(6.2,2.42,9),[T(-44,23,-203)]);
P('z-tens-nut','אום מותחן Z','Tensioner nut',{d:[0,-1,0],k:32},[ext('y',CrossSection.circle(3.2,6).subtract(CrossSection.circle(1.25,10)).translate([-44,-222]),26,28.4),'zinc']);
P('z-tens-spring','קפיץ פיתול','Torsion spring',{d:[0,-1,0],k:34},[U(spring('y',-20,-190,5,.7,22,30,4),path([[-15,23,-190],[-22,23,-200],[-30,23,-209]],.7,{n:6}),path([[-15,29.4,-190],[-10,29.4,-182],[-8,29.4,-172]],.7,{n:6})),'zinc']);
P('z-tens-cover','מכסה מותחן Z','Z-axis tensioner cover',{d:[0,-1,0],k:38},[ext('y',CrossSection.hull([circ(-58,-232,4),circ(-30,-232,4),circ(-33,-190,5),circ(-55,-190,5)]),18.6,21.8).subtract(box(-46.4,-41.6,10,30,-230,-214)),'black']);
S('z-tens-cover-screw','בורג מכסה המותחן','Tensioner cover screw','BT2*5',[[-57,-231],[-31,-231],[-44,-189]].map(([x,z])=>[[x,18.6,z],[0,-1,0]]),{parent:'z-tens-cover',m:'zinc',head:'pan'});
S('z-tens-screw','בורג קיבוע המותחן','Tensioner slider screw','M3*6',[[[-44,18.4,-222],[0,-1,0]]],{parent:'z-tens-cover'});
}
