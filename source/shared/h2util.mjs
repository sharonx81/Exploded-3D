// Common ground of the H2 body (H2D, H2D Pro, H2S, H2C): sources, coordinates, belt helper.
import { cs,ext,U,box,cyl,tube,cham,circ,gear,CrossSection,THREE,T,RX,RY,RZ,mat } from '../engine/lib.mjs';
import { P } from '../engine/reg.mjs';
export const W='https://wiki.bambulab.com/en/h2/';
export const SRC={
  rear:[W+'maintenance/replace-rear-panel','מדריך הפאנל האחורי'], side:[W+'maintenance/replace-side-panel-with-glass-window','מדריך פאנלי הצד'], door:[W+'maintenance/replace-front-glass-door','מדריך דלת הזכוכית'], hinge:[W+'maintenance/replace-front-door-mounting-kit','מדריך צירי הדלת'],
  ring:[W+'maintenance/replace-enclosure-plastic-bottom-ring','מדריך טבעת הבסיס'], feet:[W+'maintenance/replace-anti-vibration-feet','מדריך הרגליות'], vent:[W+'maintenance/replace-automatic-top-vent-kit','מדריך פתח האוורור העליון'], cover:[W+'maintenance/replace-front-cover','מדריך המכסה הקדמי'],
  zax:[W+'replace-z-axis','מדריך ציר Z'], ztens:[W+'maintenance/replace-z-axis-tensioner','מדריך רצועת Z והמותחן'], zmot:[W+'maintenance/replace-z-motor','מדריך מנוע Z'], bed:[W+'maintenance/replace-heatbed-unit','מדריך משטח החימום'],
  idler:[W+'maintenance/replace-regular-idler-pulley','מדריך גלגלי הרצועה'], xybelt:[W+'maintenance/replace-xy-belt','מדריך רצועות XY'], xytens:[W+'maintenance/replace-xy-belt-tensioner','מדריך מותחן XY'], xymot:[W+'maintenance/replace-xy-motor','מדריך מנועי XY'], xaxis:[W+'maintenance/replace-x-axis-assembly','מדריך מכלול ציר X'],
  heat:[W+'maintenance/repalce-right-inner-lining','מדריך הדופן הימנית והחימום'], exh:[W+'maintenance/replace-active-chamber-exhaust','מדריך תריסי הפליטה'], exfan:[W+'maintenance/replace-chamber-exhuast-fan','מדריך מאוורר הפליטה'], filt:[W+'maintenance/replace-air-filter','מדריך מסנן הפחם'], servo:[W+'maintenance/servomotor-replacement','מדריך מנועי הסרוו'], aux:[W+'maintenance/replace-auxiliary-part-cooling-fan','מדריך מאוורר העזר'],
  mc:[W+'maintenance/replace-mc-board','מדריך לוח MC'], ap:[W+'maintenance/replace-ap-board','מדריך לוח AP'], ac:[W+'maintenance/replace-ac-board-for','מדריך לוח AC'], psu:[W+'maintenance/replace-internal-power-supply','מדריך ספק הכוח'], key:[W+'maintenance/replace-power-safety-key-unit','מדריך מפתח הבטיחות'], sock:[W+'maintenance/replace-power-socket','מדריך שקע החשמל'], mcfan:[W+'maintenance/replace-mc-board-fan','מדריך מאוורר לוח MC'], usb:[W+'maintenance/replace-usb-port-board','מדריך לוח ה-USB'], hall:[W+'maintenance/replace-hall-effect-sensor','מדריך חיישני הול'], btn:[W+'maintenance/replace-startpause-button','מדריך כפתור ההפעלה'],
  screen:[W+'maintenance/replace-touchscreen','מדריך המסך'], cam:[W+'maintenance/replace-live-view-camera','מדריך מצלמת התא'], led:[W+'maintenance/replace-top-chamber-led-cover','מדריך תאורת התא'], buf:[W+'maintenance/replace-filament-buffer','מדריך חוצץ הפילמנט'], coup:[W+'maintenance/replace-h2-ptfe-tube-coupler','מדריך מחבר הצינורות'], stop:[W+'maintenance/replace-filament-cutter-stopper','מדריך עוצרי החותך'], wiper:[W+'maintenance/replace-purge-wiper','מדריך מנקה הנחיר'], chute:[W+'maintenance/replace-purge-chute','מדריך מגלשת הפסולת'], chain:[W+'maintenance/replace-cable-chain','מדריך שרשרת הכבלים'],
  intro:[W+'manual/h2d-intro','מבוא ל-H2D'],
};
// ---- coordinates (mm)
export const R=500, NY=R-64, HX=246, ZF=254, ZB=-254, BZ=12;   // rail centre height, nozzle height, half width, front, back, bed centre
export const SX=212, PX=203, ZA=-3, ZBB=-19, ZBL=-11;           // Y rod, slider pulley x, pulley z of belts A and B, belt line
export const YA=R+22, YB=R-21;                                  // belt centre heights
export const FL=[-185,205], FR=[185,205], RR=[0,-215], ZM=[-80,-212];
// belt line around circles [x,z,r,s]; s=1 centre on the left of the way, -1 on the right, r=0 a free end
export const beltLine=(C,closed=false)=>{ const n=C.length, seg=[]; const m=closed?n:n-1;
  for(let i=0;i<m;i++){ const a=C[i],b=C[(i+1)%n]; const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy),k=(b[3]||1)*b[2]-(a[3]||1)*a[2]; const f=Math.atan2(dy,dx)-Math.asin(k/L); const nx=-Math.sin(f),ny=Math.cos(f); seg.push([[a[0]-(a[3]||1)*a[2]*nx,a[1]-(a[3]||1)*a[2]*ny],[b[0]-(b[3]||1)*b[2]*nx,b[1]-(b[3]||1)*b[2]*ny]]); }
  const P=[]; const arc=(c,p,q)=>{ if(!c[2]) return; let a=Math.atan2(p[1]-c[1],p[0]-c[0]), b=Math.atan2(q[1]-c[1],q[0]-c[0]); const s=c[3]||1; if(s>0) while(b<a-1e-6) b+=2*Math.PI; else while(b>a+1e-6) b-=2*Math.PI; const N=Math.max(2,Math.ceil(Math.abs(b-a)/.3)); for(let i=1;i<N;i++){ const t=a+(b-a)*i/N; P.push([c[0]+c[2]*Math.cos(t),c[1]+c[2]*Math.sin(t)]); } };
  for(let i=0;i<m;i++){ P.push(...seg[i]); if(i<m-1||closed) arc(C[(i+1)%n],seg[i][1],seg[(i+1)%m][0]); } return P; };
// ribbon of thickness t along points, extruded along y
export const ribbon=(P,t,y0,y1,closed=false)=>{ const n=P.length,L=[]; for(let i=0;i<(closed?n:n-1);i++){ const a=P[i],b=P[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy); if(l<1e-4) continue; const e=Math.min(.12,l/4),ux=dx/l,uy=dy/l,nx=-uy*t/2,ny=ux*t/2; L.push(cs([[a[0]-ux*e-nx,a[1]-uy*e-ny],[b[0]+ux*e-nx,b[1]+uy*e-ny],[b[0]+ux*e+nx,b[1]+uy*e+ny],[a[0]-ux*e+nx,a[1]-uy*e+ny]])); } return ext('y',CrossSection.union(L).simplify(.01),y0,y1); };
export const MX=(pts)=>pts.map(([a,...r])=>[-a,...r]);
export const hexa=(x,z,r,rot=0)=>cs([...Array(6)].map((_,i)=>{const a=rot+i*Math.PI/3;return [x+r*Math.cos(a),z+r*Math.sin(a)];}));
export const at=(L)=>L.map(p=>T(...p));

// flat pancake motor (2004 class). Local: shaft +Y, front at 0
export const flatMotor=(id,he,en,o,M,{r=10,len=5,shaft=8,sr=1,pinion=null}={})=>{ const k=o.k||50, up=new THREE.Vector3(0,1,0).transformDirection(M).toArray();
  P(id,he,en,o,[[cham('y',circ(0,0,r,36),-len,0,.4).subtract(U(cyl('y',0,0,r-.8,-len+.8,-.8,32),cyl('y',0,0,sr+.1,-9,9,12))),'zinc']],[M]);
  P(id+'-coil',he+': סליל',en+' winding',{...o,k:k+1,parent:id,basis:'est'},[[tube('y',0,0,r-.9,r*.6,-len+.95,-.95,28),'copper']],[M]);
  P(id+'-rotor',he+': רוטור וציר',en+' rotor and shaft',{...o,k:k+2,parent:id,basis:'est'},[[tube('y',0,0,r*.55,sr+.01,-len+1,-1,24),'magnet'],[cyl('y',0,0,sr,-len+.9,shaft,12,.15),'steel']],[M]);
  if(pinion){ const [a,b,pr,t]=pinion; P(id+'-pinion',he+': גלגל שיניים',en+' pinion',{...o,k:k+3,d:up,basis:'est'},[[gear('y',0,0,pr,t,a,b,sr+.02),'steel']],[M]); } };
