import { cs,rect,circ,ext,cham,box,cyl,cone,tube,U,H,sph,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S as S0,ctx } from '../../engine/reg.mjs';
import { motor } from '../../engine/std.mjs';
import { PI,I,fy,ZF,ZA,XS,XR,sg,mirX,nuts,rodAt,NUT } from '../../shared/i3.mjs';
import { trod,washer } from '../../shared/mk2.mjs';
const S=(id,he,en,sp,l,o)=>S0(id,he,en,sp,l,{m:'zinc',...o}), m='porange', yt=fy(51.8);
ctx({asm:'z',step:6,src:['man','git'],basis:'doc'});
// L-shaped bottom bracket: a foot on the frame, a strip along the frame and one along the smooth rod
const bot=U(cham('y',cs([[138,ZF],[192,ZF],[192,ZF+47],[189,ZF+50],[175.5,ZF+50],[172.5,ZF+47],[172.5,ZA-9],[141,ZA-9],[138,ZA-12]]),yt-7,yt,.6),ext('x',cs([[ZF,yt-36],[ZF+7.5,yt-36],[ZF+7.5,yt-7],[ZF,yt-7]]),139,191),H(box(187.2,192,yt-7.1,yt-6.9,ZF,ZF+44),box(187.2,192,yt-29,yt-28,ZF,ZF+8)).intersect(box(187.2,192,0,99,-99,99)))
  .subtract(U(cyl('y',XS,ZA,12,0,99,40),cyl('y',XR,ZA,4.06,yt-6,99,24),...[[1,1],[1,-1],[-1,-1]].map(([a,b])=>cyl('y',XS+a*15.5,ZA+b*15.5,1.65,0,99,10)),...[[165,19.8],[155,39.8],[175,39.8]].map(([x,y])=>cyl('z',x,fy(y),1.65,-99,99,12))));
P('z-bottom-r','תושבת תחתונה ימנית','Z-axis-bottom-right',{d:[0,0,1],k:10,geo:'doc'},[[bot,m]]);
P('z-bottom-l','תושבת תחתונה שמאלית','Z-axis-bottom-left',{d:[0,0,1],k:10,geo:'doc'},[[mirX(bot),m]]);
S('z-bottom-screw','בורג תושבת תחתונה','Z-axis-bottom screw','M3*10',sg.flatMap(s=>[[165,19.8],[155,39.8],[175,39.8]].map(([x,y])=>[[s*x,fy(y),ZF+7.5],[0,0,1]])),{parent:'z-bottom-r'});
sg.forEach(s=>motor(s<0?'z-motor-l':'z-motor-r',s<0?'מנוע Z שמאלי':'מנוע Z ימני','Z axis motor '+(s<0?'left':'right'),{d:[0,-1,0],k:24},mat(T(s*XS,yt-7.05,ZA),RY(PI)),{len:34,shaft:24}));
const mh=sg.flatMap(s=>[[1,1],[1,-1],[-1,-1]].map(([a,b])=>[s*(XS+a*15.5),ZA+b*15.5]));
S('z-motor-screw','בורג מנוע Z','Z motor screw','M3*10',mh.map(([x,z])=>[[x,yt+.55,z],[0,1,0]]),{parent:'z-bottom-r'});
P('z-motor-washer','דסקית M3','M3 washer, Z motor',{d:[0,1,0],k:26,spec:'M3w'},[[washer(3.5,1.6,.5),'zinc']],mh.map(([x,z])=>T(x,yt+.28,z)));
// threaded rod pushed into a hose coupling, heat shrink over it
const y0=yt+3.4;
P('z-hose','צינור גמיש כמצמד','Hose coupling',{d:[0,1,0],k:34},[[tube('y',0,0,4.1,2.52,y0,y0+30,20),'green']],sg.map(s=>T(s*XS,0,ZA)));
P('z-shrink','שרוול מתכווץ למצמד','Heat shrink over the coupling',{d:[0,1,0],k:36},[[tube('y',0,0,4.9,4.15,y0-1,y0+38,20),'rubber']],sg.map(s=>T(s*XS,0,ZA)));
const L=304, yb=yt+17.4; P('z-lead','מוט הברגה M5','M5 threaded rod',{d:[0,1,0],k:32,spec:'M5'},[[trod(2.5,L,12),'blackox']],sg.map(s=>T(s*XS,yb+L/2,ZA)));
// top
ctx({asm:'z',step:7,src:['man','git'],basis:'doc'}); const y9=fy(369.8);
const tp=U(ext('z',cs([[146,y9-16],[190,y9-16],[190,y9],[148,y9],[146,y9-2]]),ZF,ZF+8),cham('y',cs([[174.5,ZF],[190.5,ZF],[190.5,ZF+35],[187.5,ZF+38],[177.5,ZF+38],[174.5,ZF+35]]),y9-5,y9,.5),H(box(185.6,190.5,y9-12,y9-5.1,ZF,ZF+8),box(185.6,190.5,y9-5.2,y9-5.1,ZF,ZF+26)))
  .subtract(U(cyl('y',XR,ZA,4.08,0,y9-1.3,24),box(XR-20,XR,0,y9-1.3,ZA-.8,ZA+.8).intersect(box(173,XR,0,999,-99,99)),...sg.map(s=>cyl('z',165+10*s,fy(359.8),1.65,-99,99,10)),...sg.map(s=>cyl('z',165+10*s,fy(359.8),3.1,ZF+4,99,18)),box(150,170,y9-3,y9+1,ZF+6,ZF+9)));
P('z-top-r','תושבת עליונה ימנית','Z-axis-top-right',{d:[0,1,0],k:40,geo:'doc'},[[tp,m]]);
P('z-top-l','תושבת עליונה שמאלית','Z-axis-top-left',{d:[0,1,0],k:40,geo:'doc'},[[mirX(tp),m]]);
S('z-top-screw','בורג תושבת עליונה','Z-axis-top screw','M3*10',sg.flatMap(s=>[155,175].map(x=>[[s*x,fy(359.8),ZF+4],[0,0,1]])),{parent:'z-top-r'});
rodAt('z-rod','מוט ציר Z','Z smooth rod, 8 x 320 mm',4,320,{d:[1,0,0],local:true,k:20,spec:'8x320 mm',basis:'photo'},sg.map(s=>mat(T(s*XR,yt-5.9+160,ZA),s<0?RY(PI):I)));
nuts('z-end-nut','M5n','קצה מוט ההברגה','Z threaded rod end',sg.map(s=>[[s*XS,yb+L-10.6,ZA],[0,1,0]]),{d:[0,1,0],k:44});
P('z-cap-nut','אום סגורה M5','Closed M5 nut',{d:[0,1,0],k:46,spec:'M5nC'},[[U(ext('y',CrossSection.circle(4.62,6),0,4),cyl('y',0,0,3.9,3.9,6,20),sph(0,6,0,3.9,16).intersect(box(-9,9,6,20,-9,9))).subtract(cyl('y',0,0,2.55,-1,7,16)),'zinc']],sg.map(s=>T(s*XS,yb+L-6.8,ZA)));
// clamps on the smooth rods, the left one carries the endstop
const hol=ext('y',CrossSection.union([circ(0,0,10.5,44),rect(-10.5,10.5,0,10.5),rect(-10.5,10.5,0,11)]),yt+.1,yt+42).subtract(U(cyl('y',0,0,4.05,0,999,24),box(0,20,yt+.5,999,-.5,.5),box(-.5,.5,yt+.5,999,-8,0),box(-8,0,yt+.5,999,-.5,.5),...sg.map(s=>cyl('z',s*4.75,yt+36,.9,2,99,10))));
P('z-endstop-holder','מחזיק מפסק Z','Z-endstop-holder',{d:[0,1,0],k:30,geo:'doc'},[[hol,m]],[mat(T(-XR,0,ZA),RY(-PI/2)),mat(T(XR,0,ZA),RY(PI/2))]);
const EM=mat(T(-XR,0,ZA),RY(-PI/2));
P('z-endstop','מפסק גבול Z','Z endstop',{d:[-1,0,0],k:38,basis:'photo'},[[U(box(-10,10,yt+33,yt+39.4,11.1,17),box(-9,8,yt+39.4,yt+40.8,12,16)),'black']],[EM]);
S('z-endstop-screw','בורג מפסק Z','Z endstop screw','M2*12',sg.map(s=>[[-XR-17,yt+36,ZA+s*4.75],[-1,0,0]]),{parent:'z-endstop'});
