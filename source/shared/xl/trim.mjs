import { cs,rect,circ,ext,cham,soft,rbox,cyl,cone,tube,H,path,gear,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { asm,ctx,P,S } from '../../engine/reg.mjs';
import { pcb } from '../../engine/std.mjs';
import { bx as box, Un as U, F,mir,PI,word } from './util.mjs';
export const lcd=(o={})=>{ asm('lcd','מסך xLCD'); const M=mat(T(0,58,F.zf+27),RX(-.75)); // local: +Z is the glass side, +Y up
  const step=5; ctx({asm:'lcd',step,src:['base']}); const w=164,h=74;
  P('lcd-back','גב המסך','xLCD back',{k:0,d:[0,0,0]},[[U(rbox(-w/2,w/2,-h/2,h/2,-15,3,5,1.4,'z').subtract(rbox(-w/2+2.4,w/2-2.4,-h/2+2.4,h/2-2.4,-12.6,6,3.4,.2,'z')),...[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>tube('z',a*(w/2-7),b*(h/2-7),3.6,1.4,-12.7,2,16))).subtract(box(w/2-6,w/2+4,-2,14,-8,0)),'pblack']],[M]);
  P('lcd-front','חזית המסך','xLCD front',{d:[0,0,1],k:40},[[rbox(-w/2,w/2,-h/2,h/2,3.02,11,5,1.6,'z').subtract(U(rbox(-w/2+2.4,w/2-2.4,-h/2+2.4,h/2-2.4,0,9,3.4,.2,'z'),box(-49,31,-24.5,24.5,0,20),cyl('z',58,14,7.4,0,20,24),cyl('z',58,-20,4.4,0,20,18))),'pblack'],[ext('z',word('PRUSA',9).rotate(90).translate([-62,-26]),11.01,11.4),'label'],[ext('z',word(o.plus?'XL+':'XL',9).rotate(90).translate([-62,14]),11.01,11.4),'porange']],[M]);
  P('lcd-board','לוח xLCD','xLCD board',{d:[0,0,1],k:16,basis:'photo'},pcb(140,56,{chips:[[-20,-6,12,12,1.3],[20,6,8,8,1.2]],conns:[[-50,0,8,30,6],[10,-20,20,7,6]],holes:[[-64,-22],[64,-22],[-64,22],[64,22]],fill:30}),[mat(M,T(0,0,-7),RX(PI/2),RZ(PI))]);
  P('lcd-panel','צג מגע 3.5 אינץ׳','Touch display',{d:[0,0,1],k:26,basis:'photo'},[[rbox(-50,32,-25.6,25.6,1,8.4,1.4,.3,'z'),'black'],[box(-47,29,-23,23,8.41,8.7),'glass'],[U(...[0,1,2].flatMap(i=>[0,1].map(j=>rbox(-41+i*23,-23+i*23,-18+j*19,-3+j*19,8.71,8.8,2,0,'z')))),'uigrey']],[M]);
  P('lcd-encoder','מקודד סיבובי','Rotary encoder',{d:[0,0,1],k:28,basis:'photo'},[[U(box(51,65,7,21,-5.3,3),cyl('z',58,14,3.4,2.9,17,16)),'zinc']],[M]);
  P('lcd-knob','כפתור סיבוב','Knob',{d:[0,0,1],k:44,basis:'photo'},[[gear('z',58,14,11,26,12,24,0,.6).subtract(cyl('z',58,14,3.45,8,20,16)),'black']],[M]);
  P('lcd-reset','כפתור איפוס','Reset button',{d:[0,0,1],k:42,basis:'photo'},[[cyl('z',58,-20,4.2,2,12,18,.6),'black'],[tube('z',58,-20,6.2,5.2,11.02,11.4,8),'red']],[M]);
  P('lcd-usb','שקע USB','USB port',{d:[1,0,0],k:30,basis:'photo'},[[box(68,82.4,-1,13,-7.4,-.6).subtract(box(72,84,.4,11.6,-6.4,-1.6)),'zinc']],[M]);
  S('lcd-case-screw','בורג מארז המסך','xLCD case screw','M3*12',[[-1,1],[1,1],[-1,-1],[1,-1]].map(([a,b])=>new Array(1).fill([a*(w/2-7),b*(h/2-7),-15])[0]).map(p=>{ const v=new Array(3).fill(0); const q=M.elements; for(let i=0;i<3;i++) v[i]=q[i]*p[0]+q[4+i]*p[1]+q[8+i]*p[2]+q[12+i]; return [v,[-q[8],-q[9],-q[10]]]; }),{parent:'lcd-back',basis:'est'});
  P('lcd-arm','תומך המסך','xLCD support',{d:[0,-.4,-1],k:30,basis:'photo'},[[U(box(-5,5,24,44,F.zf+.05,F.zf+7),H(box(-5,5,24,44,F.zf+6,F.zf+7),box(-5,5,40,60,F.zf+8,F.zf+10))).subtract(U(cyl('z',0,31,1.7,F.zf-2,F.zf+20,12),cyl('z',0,31,3.4,F.zf+5.4,F.zf+30,14))),'pblack']],mir(s=>T(s*54,0,0)));
  S('lcd-mount-screw','בורג תומך המסך','xLCD mounting screw','M3*10',mir(s=>[[s*54,31,F.zf+5.4],[0,0,1]]),{parent:'lcd-arm',basis:'doc',specBasis:'doc'});
  P('lcd-nut','אום M3nEs','M3nEs nut',{d:[0,0,-1],k:34},[[rbox(-3.9,3.9,-6,6,-2,.8,1,.3,'z').subtract(cyl('z',0,0,1.5,-5,5,10)),'zinc']],mir(s=>T(s*54,31,F.zf-5.6)));
  P('lcd-pe','כבל הארקה למסך','xLCD PE cable',{d:[0,-1,0],k:50,note:'חוט צהוב-ירוק'},[[path([[30,40,F.zf+14],[24,20,F.zf+8],[20,12,F.zf-30],[16,13,F.zf-90],[10,13,F.zf-180]],1.3,{n:6}),'green']]);
  P('lcd-cable','כבל המסך','xLCD ribbon cable',{d:[0,-1,0],k:52},[[path([[-20,44,F.zf+14],[-20,22,F.zf+9],[-14,13,F.zf-26],[-6,13.4,F.zf-75],[-4,13.4,F.zf-300],[-8,13.4,F.zf-520]],2.6,{n:6}),'wire']]);
};
export const panels=(o={})=>{ asm('panels','פאנלים וחיישני פילמנט'); const {zu,zru,xo,dy0}=F, x0=xo+.1, x1=xo+1.6;
  ctx({asm:'panels',step:6,src:['core']});
  // earthing: strip, nut and screw at ten places
  const E=[...mir(s=>[145,285,400].map(y=>[s*240.1,y,zru,s])).flat(),...mir(s=>[[s*240.1,200,zru,s],[s*240.1,375,zru,s]]).flat()].slice(0,10);
  P('earth','מחבר הארקה','Earthing connector',{d:[1,0,0],k:20,local:true},[[U(box(-1,0,-4,14,-5,5),box(-4,0,13,15,-5,5)).subtract(cyl('x',0,0,1.7,-9,9,10)),'zinc']],E.map(([x,y,z,s])=>s>0?mat(T(x-.1,y,z)):mat(T(x+.1,y,z),RY(PI))).map(m=>mat(m,T(-.0,0,0))));
  S('earth-screw','בורג הארקה','Earthing screw','M3*8',E.map(([x,y,z,s])=>[[x-s*1.1,y,z],[-s,0,0]]),{parent:'earth',head:'pan',m:'zinc',basis:'doc',specBasis:'doc',d:undefined});
  P('earth-nut','אום M3nEs להארקה','M3nEs nut, earthing',{d:[-1,0,0],k:22,local:true},[[rbox(-1.6,1.6,-6,6,-3.8,3.8,1,.3,'x').subtract(cyl('x',0,0,1.5,-5,5,10)),'zinc']],E.map(([x,y,z,s])=>s>0?T(x+5.4,y,z):mat(T(x-5.4,y,z),RY(PI))));
  // clips between uprights
  const clip=U(rbox(-7,7,-9,9,0,8,2,.6),box(-3.8,3.8,-6,6,-5,.1)).subtract(U(cyl('z',0,0,1.3,2,12,10),box(-8,8,-1.2,1.2,5,9)));
  P('clip','תופסן כיסוי','Cover clip',{d:[0,0,1],k:18,local:true,src:['core']},[[clip,'pblack']],[...mir(s=>[130,300,440].flatMap(y=>[T(s*260,y,zru+20.05),mat(T(s*260,y,zu-20.05),RY(PI))])).flat(),...mir(s=>[90,230,340,430].map(y=>mat(T(s*(239.9),y,zru-8),RY(-s*PI/2)))).flat()]);
  ctx({asm:'panels',step:16,src:['bed']});
  const zA=zru-20,zB=zu-1;
  const side=ext('x',rect(zA,zB,58,478,3),x0,x1);
  P('side-panel','פאנל צד ימני','Side panel, right',{d:[1,0,0],k:40},[[side,'powder']]);
  P('side-panel-l','פאנל צד שמאלי','Side panel, left',{d:[-1,0,0],k:40},[[side.mirror([1,0,0]),'powder']]);
  const py=[72,170,268,366,464];
  S('side-panel-screw','בורג פאנל צד','Side panel screw','M3*8',mir(s=>py.flatMap(y=>[[[s*x1,y,zA+9],[s,0,0]],[[s*x1,y,zB-9],[s,0,0]]])).flat(),{parent:'side-panel',head:'pan',basis:'doc',specBasis:'doc'});
  P('side-panel-clip','תפס מתכת עליון','Top metal clip',{d:[0,1,0],k:44,src:['bed']},[[U(box(x0+1.62,x1+2.6,468,482,-150,-90),box(x0,x1+2.6,478.05,482,-150,-90)),'zinc']],[T(0,0,0),mat(RY(PI),T(0,0,240))]);
  // side filament sensors
  ctx({asm:'panels',step:17,src:['ext']});
  const fsb=(n)=>rbox(1.8,26,432,476,-24,6,3,1).subtract(U(rbox(4,24,434,462,-22,4,2,.2),...[0,1,2].map(i=>cyl('z',14,442+i*12.4,2.1,-40,20,14)))).add(U([0,1,2].map(i=>tube('z',14,442+i*12.4,4.4,2.1,-23,5,16))));
  P('fs-r','חיישני פילמנט 4 עד 5','Side filament sensors, right',{d:[1,0,.3],k:60},[[fsb(),'pblack'],[U(ext('x',word('4',5).translate([-12,436]),26.02,26.3),ext('x',word('5',5).translate([-12,449]),26.02,26.3)),'label']],[T(xo,0,zru+4)]);
  P('fs-l','חיישני פילמנט 1 עד 3','Side filament sensors, left',{d:[-1,0,.3],k:60},[[fsb().mirror([1,0,0]),'pblack'],[U(['1','2','3'].map((c,i)=>ext('x',word(c,5).mirror([1,0]).translate([12,436+i*12.6]),-26.3,-26.02))),'label']],[T(-xo,0,zru+4)]);
  P('fs-ball','כדורית חיישן פילמנט','Sensor ball',{d:[1,0,0],k:62,parent:'fs-r',basis:'est'},[[cyl('x',0,0,2.4,-1.4,2.6,12,.8),'steel']],mir(s=>[0,1,2].map(i=>T(s*(xo+18.6),442+i*12.4,zru-4))).flat());
  P('fs-board','לוח חיישן פילמנט','Filament sensor board',{d:[1,0,0],k:63,parent:'fs-r',basis:'est'},[[box(-.8,.8,-15,15,-7,7),'pcb'],[U([0,1,2].map(i=>box(-1.8,-.81,-12+i*10,-9+i*10,-2,2))),'chip']],mir(s=>T(s*(xo+22.4),452,zru-6)));
  S('fs-screw','בורג חיישני פילמנט','Filament sensor screw','M3*12',mir(s=>[[s*(xo+26),470,zru-4],[s,0,0]]),{parent:'fs-r',basis:'doc',specBasis:'doc'});
  S('fs-lid-screw','בורג מכסה החיישן','Sensor lid screw','M3*10',mir(s=>[[s*(xo+26),438,zru+6.5],[s*(xo+26),438,zru-16]].map(p=>[p,[s,0,0]])).flat(),{parent:'fs-r',basis:'photo',specBasis:'est'});
  P('fs-nut','אום M3nEs לחיישן','M3nEs nut, sensor',{d:[-1,0,0],k:58},[[rbox(-1.6,1.6,-6,6,-3.8,3.8,1,.3,'x').subtract(cyl('x',0,0,1.5,-5,5,10)),'zinc']],mir(s=>T(s*(xo-6),470,zru)));
  // tubes from the sensors to the docks
  const dk=F.dock, tb=(s,i,x)=>path([[s*(xo+14),442+i*12.4,zru-18],[s*(xo+13),444+i*11,-300],[s*(xo+2),446+i*9,-352-i*3],[s*200,448+i*8,-370-i*3],[(x+s*34),438+i*4,-368-i*2],[x+s*8,434,-357.5],[x+2.5,440,-346],[x+2.5,458,-341]],2,{n:6,seg:26});
  P('fs-tube-l','צינורות PTFE משמאל','PTFE tubes, left',{d:[-.4,0,-1],k:70,basis:'photo'},[[U([0,1,2].map(i=>tb(-1,i,dk[i]))),'ptfe']]);
  P('fs-tube-r','צינורות PTFE מימין','PTFE tubes, right',{d:[.4,0,-1],k:70,basis:'photo'},[[U([0,1].map(i=>tb(1,i,dk[4-i]))),'ptfe']]);
};
export const spools=(o={})=>{ asm('spools','גלילים ומתלים'); ctx({asm:'spools',step:18,src:['ext','up5']}); const {xo,zu,zru}=F;
  // local: axis +X, x=0 on the extrusion
  const at=[[1,385,zu],[1,165,zu],[-1,385,zu],[-1,165,zu],[-1,275,zru+2]]; const Ms=at.map(([s,y,z])=>s>0?T(xo+(z===zu?0:1.6),y,z):mat(T(-xo-(z===zu?0:1.6),y,z),RY(PI)));
  P('spool-base','בסיס מתלה גליל','Spool holder base',{d:[1,0,0],k:20,local:true},[[U(rbox(.05,9,-24,24,-17,17,3,1,'x'),box(-4,.1,-20,20,-3.8,3.8)).subtract(U(cyl('x',0,0,8,3,20,24),cyl('x',14,0,2.1,-9,20,12),cyl('x',14,0,4,5,20,14))),'pblack']],Ms);
  S('spool-base-screw','בורג בסיס מתלה','Spool holder screw','M4*12',at.map(([s,y,z],i)=>[[(xo+(z===zu?0:1.6)+5)*s,y+14,z],[s,0,0]]),{parent:'spool-base',basis:'doc',specBasis:'doc'});
  P('spool-nut','אום M4nEs','M4nEs nut',{d:[-1,0,0],k:18,local:true},[[rbox(-1.8,1.8,-6.5,6.5,-3.8,3.8,1,.3,'x').subtract(cyl('x',0,0,2,-5,5,10)),'zinc']],Ms.map(m=>mat(m,T(-6.6,14,0))));
  P('spool-slider','זרוע מתלה הגליל','Spool holder slider',{d:[1,0,0],k:24,local:true},[[U(cyl('x',0,0,7.8,3.1,84,28),H(cyl('x',5.4,0,9,10,76,20),cyl('x',-4,0,15,10,76,24)).subtract(H(cyl('x',5.4,0,6.6,9,80,16),cyl('x',-4,0,12.6,9,80,20))),tube('x',0,0,17,7,76.1,84,30)),'pblack']],Ms);
  P('spool-knob','כפתור מתלה','Spool holder end',{d:[1,0,0],k:40,local:true,basis:'photo'},[[gear('x',0,0,17,16,84.05,92,0,1.4),'pblack']],Ms);
  // spool: two perforated sides, hub, winding
  const side=(()=>{ const L=[circ(0,0,27,40)]; for(let r=42;r<92;r+=22){ const n=Math.round(2*PI*r/23); for(let i=0;i<n;i++){ const a=(i+(Math.round(r/22)%2)/2)/n*2*PI; L.push(CrossSection.circle(8.6,6).rotate(a*180/PI).translate([r*Math.cos(a),r*Math.sin(a)])); } } return ext('x',circ(0,0,100,56).subtract(CrossSection.union(L)),0,2.6); })();
  P('spool-side','דופן גליל','Spool side',{d:[1,0,0],k:32,local:true,basis:'photo'},[[side,'black']],Ms.flatMap(m=>[mat(m,T(10.4,-11.8,0)),mat(m,T(73,-11.8,0))]));
  P('spool-hub','ליבת גליל','Spool core',{d:[1,0,0],k:30,local:true,basis:'photo'},[[tube('x',0,0,36,27.2,13.05,72.95,40),'cream']],Ms.map(m=>mat(m,T(0,-11.8,0))));
  const cols=[['silver','אפור'],['red','אדום'],['porange','כתום'],['uigreen','ירוק'],['yellow','צהוב']];
  const wound=(()=>{ const pr=[]; const R=92; pr.push([36.1,14]); for(let i=0;i<=22;i++){ const x=14+i*58/22; pr.push([R+(i%2?.7:0),x]); } pr.push([36.1,72]); return ext('x',circ(0,0,R,56).subtract(circ(0,0,36.1,40)),13.2,72.8).add(U([...Array(7)].map((_,i)=>tube('x',0,0,R+.6,R-1,15.4+i*8.4,19.6+i*8.4,48)))); })();
  cols.forEach(([m,he],i)=>P('filament-'+(i+1),'פילמנט '+he,'Filament '+(i+1),{d:[1,0,0],k:31,local:true,basis:'photo',note:'הצבע לדוגמה בלבד'},[[wound,m]],[mat(Ms[i],T(0,-11.8,0))]));
  // strands up to the sensors
  const st=(i,sy,m)=>{ const [s,y,z]=at[i], x=s*(xo+42); return path([[x,y+79,z-14],[x,y+ (y>300?84:120),z-70],[s*(xo+22),442+sy*12.4+4,zru+60],[s*(xo+14),442+sy*12.4,zru+12]],.9,{n:5,seg:16}); };
  [[0,1],[1,0],[2,2],[3,1],[4,0]].forEach(([i,sy])=>P('strand-'+(i+1),'קצה פילמנט '+cols[i][1],'Filament strand '+(i+1),{d:[1,0,0],k:60,local:false,basis:'photo'},[[i===4?path([[-(xo+44),275+79,zru+10],[-(xo+40),400,zru+50],[-(xo+22),430,zru+40],[-(xo+14),442,zru+12]],.9,{n:5,seg:14}):st(i,sy),cols[i][0]]],[T(0,0,0)]) && 0);
};
