// CORE One: base with the Z drive, bent-steel exoskeleton
import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,path,grid,CrossSection,Manifold,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { motor,leadScrew,pcb } from '../../engine/std.mjs';
import { env,bent,rivet,at,both,mx } from './g.mjs';
const PI=Math.PI;
export function base(G,o={}){ const {X,zb,zf,y0,base:by,t}=G, SR=o.src||{};
  asm('base','בסיס ומנועי Z'); ctx({asm:'base',step:1,src:[SR.base||'base']});
  const Z=[[-G.xL,G.zR-2],[G.xL,G.zR-2],[0,G.zS]], R=[[-G.xR,G.zR],[G.xR,G.zR]];
  // bottom panel: a tray turned upside down
  const inn=env(G,1.65); let pan=inn.subtract(env(G,3.15)).intersect(box(-X,X,by-22,by,zb,zf)); pan=pan.add(ext('y',rect(-X+3,X-3,zb+3,zf-3).subtract(U2(G)),by-1.5,by)).intersect(inn);
  const holes=[...Z.map(([x,z])=>cyl('y',x,z,12,by-5,by+5,24)),...R.map(([x,z])=>cyl('y',x,z,8.5,by-5,by+5,20)),...[[-X+36,zb+110],[X-36,zb+110]].map(([x,z])=>cyl('y',x,z,9,by-5,by+5,18)),ext('y',stad([-X+34,zb+60],[-X+34,zb+84],7),by-5,by+5),ext('y',stad([X-34,zb+60],[X-34,zb+84],7),by-5,by+5)];
  P('bottom-panel','לוח הבסיס','Bottom panel',{d:[0,0,0],k:0},[pan.subtract(U(holes)),'powder']);
  // Z motors with threaded rods; the screw is a part of its own
  const yf=by-9.6, L=o.zLen||38, top=G.py-24;
  Z.forEach(([x,z],i)=>motor('z-motor-'+'lrb'[i],['מנוע Z קדמי שמאלי','מנוע Z קדמי ימני','מנוע Z אחורי'][i],'Z motor',{d:[0,-1,0],k:20,...(i?{}:{})},T(x,yf,z),{len:L,shaft:2}));
  P('z-screw','מוט הברגה טרפזי Z','Trapezoid threaded rod',{d:[0,1,0],k:30},[leadScrew(4,yf+2.2,top,{p:4}),'steel'],Z.map(([x,z])=>T(x,0,z)));
  P('z-washer','משטח שיכוך שקוף למנוע','Motor washer pad',{d:[0,-1,0],k:10},[ext('y',rect(-20,20,-20,20,4).subtract(U2c([[0,0,12],[15.5,15.5,1.9],[-15.5,15.5,1.9],[15.5,-15.5,1.9],[-15.5,-15.5,1.9]])),yf+.02,yf+1),'clear'],Z.map(([x,z])=>T(x,0,z)));
  P('z-motor-mount','תושבת מודפסת למנוע Z','Z-motor-mount',{d:[0,-1,0],k:8},[cham('y',rect(-20.5,20.5,-20.5,20.5,5),yf+1.02,by-1.52,.4).add(tube('y',0,0,11.8,8.4,by-1.6,by+1.6,28)).subtract(U(cyl('y',0,0,8.4,0,by+9,28),...[[15.5,15.5],[-15.5,15.5],[15.5,-15.5],[-15.5,-15.5]].map(([a,b])=>cyl('y',a,b,3.1,by-4.6,by+3,14)))),'pblack'],Z.map(([x,z])=>T(x,0,z)));
  const four=(d,y,dir)=>Z.flatMap(([x,z])=>[[1,1],[-1,1],[1,-1],[-1,-1]].map(([a,b])=>[[x+a*d[0],y,z+b*d[1]],[0,dir,0]]));
  S('z-mount-screw','בורג תושבת למנוע','Z motor mount screw','M3*8',four([15.5,15.5],by-4.6,1),{parent:'z-motor-mount',qtyBasis:'doc',m:'zinc'});
  S('z-panel-screw','בורג מנוע Z ללוח הבסיס','Z motor to panel screw','M3*8',Z.flatMap(([x,z])=>[[15.2,0],[-15.2,0],[0,15.2],[0,-15.2]].map(([a,b])=>[[x+a,by,z+b],[0,1,0]])),{parent:'z-motor-mount',m:'zinc'});
  P('z-rod-mount','תושבת מוט חלק (רבע סיבוב)','Rod mount',{d:[0,1,0],k:14},[U(cham('y',CrossSection.circle(9,6),by+.02,by+11,.8),cyl('y',0,0,8.2,by-1.6,by+.1,20),ext('y',stad([-7.4,0],[7.4,0],3.6),by-4.4,by-1.6)).subtract(cyl('y',0,0,4.05,by-2,by+20,18)),'pblack'],R.map(([x,z])=>T(x,0,z)));
  P('z-motor-cable','כבל מנוע Z','Z motor cable',{d:[0,-1,0],k:40,basis:'photo'},[U(path([[-G.xL,by-34,G.zR-26],[-G.xL+14,by-30,60],[-70,by-28,-40],[-40,by-30,zf-70],[-20,by-26,zf-34]],1.5,{n:6}),path([[G.xL,by-34,G.zR-26],[G.xL-20,by-30,90],[60,by-28,60],[14,by-26,zf-34]],1.5,{n:6}),path([[0,by-34,G.zS+24],[16,by-30,-40],[24,by-28,60],[4,by-26,zf-34]],1.5,{n:6})),'braid']);
  if(o.noFrame) return;
  // bottom frame: four bent profiles
  ctx({asm:'base',step:2,src:[SR.base||'base']});
  const w=34, sh=env(G,0).subtract(env(G,t)).intersect(box(-X,X,y0,by-1,zb,zf)); const lip=(q)=>q; 
  const tz={f:[[-X,zf],[X,zf],[X-w,zf-w],[-X+w,zf-w]],r:[[-X,zb],[X,zb],[X-w,zb+w],[-X+w,zb+w]],le:[[-X,zf],[-X,zb],[-X+w,zb+w],[-X+w,zf-w]],ri:[[X,zf],[X,zb],[X-w,zb+w],[X-w,zf-w]]};
  const up={f:box(-X+w+.1,X-w-.1,y0,y0+4,zf-w-.02,zf-w+1.4),r:box(-X+w+.1,X-w-.1,y0,y0+4,zb+w-1.4,zb+w+.02),le:box(-X+w-1.4,-X+w+.02,y0,y0+4,zb+w+.1,zf-w-.1),ri:box(X-w-.02,X-w+1.4,y0,y0+4,zb+w+.1,zf-w-.1)};
  const cut={f:U(rbox(-34,34,24,40,zf-9,zf+3,2,0,'z'),rbox(-70,-52,26,38,zf-9,zf+3,2,0,'z'),rbox(52,70,26,38,zf-9,zf+3,2,0,'z')),r:U(cyl('y',-60,zb+22,3,0,20,14),cyl('y',60,zb+22,3,0,20,14))};
  const nm={f:['פרופיל תחתון קדמי','Front bottom profile',[0,-.35,1]],r:['פרופיל תחתון אחורי','Rear bottom profile',[0,-.35,-1]],le:['פרופיל תחתון שמאלי','Universal bottom profile (left)',[-1,-.35,0]],ri:['פרופיל תחתון ימני','Universal bottom profile (right)',[1,-.35,0]]};
  for(const k of ['f','r','le','ri']){ let g=sh.intersect(ext('y',cs(tz[k]).offset(-.03),0,G.H)).add(up[k]); if(cut[k]) g=g.subtract(cut[k]); P('bot-'+k,nm[k][0],nm[k][1],{d:nm[k][2],k:44},[g,'powder']); }
  S('bot-corner-screw','בורג פינה של המסגרת התחתונה','Bottom frame corner screw','M3*4',[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>[[a*(X-w+7),y0,b>0?zf-w+6:zb+w-6],[0,-1,0]]),{parent:'bot-le',head:'pan'});
  S('bot-panel-screw','בורג מסגרת תחתונה ללוח הבסיס','Bottom frame to panel screw','M3*4',[...both([[[X,by-12,zf-60],[1,0,0]],[[X,by-12,zb+60],[1,0,0]]]),[[-90,by-12,zf],[0,0,1]],[[90,by-12,zf],[0,0,1]],[[-90,by-12,zb],[0,0,-1]],[[90,by-12,zb],[0,0,-1]]],{parent:'bot-le',head:'pan'});
  P('foot','רגלית מונעת רעידות','Anti-vibration foot',{d:[0,-1,0],k:60},[cham('y',rect(0,58,0,15,3).add(rect(0,15,0,58,3)).add(cs([[4,4],[30,4],[4,30]])),0,y0-.02,0),'foam'],[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>mat(T(a*(X-24),0,b>0?zf-24:zb+24),RY(a<0?(b>0?PI/2:0):(b>0?PI:-PI/2)))));
  P('spacer-pin','פין מרווח ללוח המפצל','Spacer pin',{d:[0,1,0],k:46},[U(cyl('y',0,0,2.6,y0+1.5,y0+9,12),cyl('y',0,0,1.5,y0+9,y0+15,10),cone('y',0,0,2.2,1.2,y0+12.2,y0+15.4,10)),'ptfe'],[T(-13,0,zf-26),T(13,0,zf-26)]);
  P('stepper-splitter','לוח מפצל מנועי Z','Stepper splitter',{d:[0,1,0],k:48},pcb(40,20,{conns:[[-12,-4,9,7,6],[0,-4,9,7,6],[12,-4,9,7,6]],holes:[[-13,6],[13,6]],fill:5}),[mat(T(0,y0+9.05,zf-32))]);
  P('bottom-ziptie','אזיקון כבלים בבסיס','Zip tie in the base',{d:[0,-1,0],k:50},[tube('z',0,0,4.4,3.7,-1.3,1.3,12).add(box(-2,2,3.6,7,-2,2)),'black'],[...[60,0,-60].map(z=>T(-X+44,by-12,z)),...[60,0,-60].map(z=>T(X-44,by-12,z))]);
}
const U2=(G)=>CrossSection.union([rect(-26,-14,G.zf-30,G.zf-18,2),rect(14,26,G.zf-30,G.zf-18,2)]);
const U2c=(L)=>CrossSection.union(L.map(([x,z,r])=>circ(x,z,r,16)));
export function posts(G,o={}){ const {X,zb,zf,y0,base:by,t,H:H0,py}=G, SR=o.src||{};
  asm('frame','שלדת פלדה'); const w=34, sh=env(G,0).subtract(env(G,t)), yT=H0-30;
  const post=(a,b)=>{ const zc=b>0?zf:zb; const plan=rect(...(a>0?[X-w,X]:[-X,-X+w]),...(b>0?[zf-w,zf]:[zb,zb+w])).subtract(rect(...(a>0?[X-w-1,X-w+w-6]:[-X+6,-X+w+1]),...(b>0?[zf-w-1,zf-6]:[zb+6,zb+w+1])).offset(-3.2));
    let g=sh.intersect(box(...(a>0?[X-w,X]:[-X,-X+w]),by+.05,yT-.05,...(b>0?[zf-w,zf]:[zb,zb+w])));
    // returns along both openings
    g=g.add(box(...(a>0?[X-w,X-w+t]:[-X+w-t,-X+w]),by+.05,yT-.05,...(b>0?[zf-13,zf-.01]:[zb+.01,zb+13]))).add(box(...(a>0?[X-13,X-.01]:[-X+.01,-X+13]),by+.05,yT-.05,...(b>0?[zf-w,zf-w+t]:[zb+w-t,zb+w])));
    return g; };
  const src=[SR.body||'body']; const nm=(a,b)=>`post-${b>0?'f':'r'}${a>0?'r':'l'}`;
  ctx({asm:'frame',step:o.sR||4,src:[SR.back||'back']});
  P('post-rl','פרופיל אחורי שמאלי','Rear profile (left)',{d:[0,0,0],k:0},[post(-1,-1).subtract(rbox(-X-2,-X+3,430,470,zb+14,zb+26,3,0,'x')),'powder']);
  P('post-rr','פרופיל אחורי ימני','Rear profile (right)',{d:[0,0,0],k:0},[post(1,-1).subtract(rbox(X-3,X+2,430,470,zb+14,zb+26,3,0,'x')),'powder']);
  S('post-rear-screw','בורג פרופיל אחורי לבסיס','Rear profile screw','M3*4',both([[[X-9,by+11,zb+9],[1,0,-1]],[[X,by+11,zb+28],[1,0,0]]]),{parent:'post-rl',head:'pan'});
  ctx({asm:'frame',step:o.sF||12,src});
  P('post-fl','פרופיל קדמי שמאלי','Front profile (left)',{d:[0,0,0],k:0},[post(-1,1).subtract(U(cyl('z',-X+27,py+16,3.4,zf-4,zf+2,14),cyl('z',-X+27,py+28,2.4,zf-4,zf+2,14))),'powder']);
  P('post-fr','פרופיל קדמי ימני','Front profile (right)',{d:[0,0,0],k:0},[post(1,1).subtract(cyl('z',X-27,py+16,3.4,zf-4,zf+2,14)),'powder']);
  S('post-front-screw','בורג פרופיל קדמי','Front profile screw','M3*4',both([[[X,by+11,zf-28],[1,0,0]],[[X-28,by+11,zf],[0,0,1]],[[X,py+4,zf-28],[1,0,0]],[[X-28,py-4,zf],[0,0,1]]]),{parent:'post-fl',head:'pan'});
  // top ring of four profiles
  const tz={f:[[-X,zf],[X,zf],[X-w,zf-w],[-X+w,zf-w]],r:[[-X,zb],[X,zb],[X-w,zb+w],[-X+w,zb+w]],le:[[-X,zf],[-X,zb],[-X+w,zb+w],[-X+w,zf-w]],ri:[[X,zf],[X,zb],[X-w,zb+w],[X-w,zf-w]]}, ts=sh.intersect(box(-X,X,yT,H0,zb,zf));
  const dn={f:box(-X+w+.1,X-w-.1,H0-10,H0,zf-w-.02,zf-w+1.4),r:box(-X+w+.1,X-w-.1,H0-10,H0,zb+w-1.4,zb+w+.02),le:box(-X+w-1.4,-X+w+.02,H0-10,H0,zb+w+.1,zf-w-.1),ri:box(X-w-.02,X-w+1.4,H0-10,H0,zb+w+.1,zf-w-.1)};
  const N={f:['פרופיל עליון קדמי','Top front profile',[0,.6,1]],r:['פרופיל עליון אחורי','Top rear profile',[0,.6,-1]],le:['פרופיל עליון שמאלי','Top left profile',[-1,.6,0]],ri:['פרופיל עליון ימני','Top right profile',[1,.6,0]]};
  ctx({asm:'frame',step:o.sT||12,src});
  for(const k of o.noTopF?['r','le','ri']:['f','r','le','ri']) P('top-'+k,N[k][0],N[k][1],{d:N[k][2],k:10},[ts.intersect(ext('y',cs(tz[k]).offset(-.03),0,H0+1)).add(dn[k]),'powder']);
  S('top-corner-screw','בורג פינה של המסגרת העליונה','Top frame corner screw','M3*4',[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>[[a*(X-w+7),H0,b>0?zf-w+6:zb+w-6],[0,1,0]]),{parent:'top-le',head:'pan'});
  S('top-post-screw','בורג מסגרת עליונה לעמודים','Top frame to post screw','M3*4',both([[[X,yT+5,zf-29],[1,0,0]],[[X,yT+5,zb+29],[1,0,0]],[[X-29,yT+5,zf],[0,0,1]],[[X-29,yT+5,zb],[0,0,-1]]]),{parent:'top-le',head:'pan'});
  P('top-rivet','ניט ניילון למסגרת העליונה','Nylon rivet, top rear profile',{d:[0,0,-1],k:14},rivet(),at([[-90,yT+7,zb],[0,yT+7,zb],[90,yT+7,zb]].map(p=>[p,[0,0,-1]])));
  S('xy-post-screw','בורג מכלול CoreXY לפרופיל האחורי','CoreXY to rear profile screw','M3*4',both([[[X,py+7,zb+26],[1,0,0]],[[X,py+7,zb+18],[1,0,0]]]),{parent:'post-rl',head:'pan',src:[SR.xy||'xy']});
}
