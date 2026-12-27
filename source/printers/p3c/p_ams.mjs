// AMS 3P: open lower frame that stands on the printer, drum with a curved lid, seven slots, orange feeding funnels, tubes to the PrintTools.
import { cs,rect,circ,stad,ext,cham,soft,cyl,cone,tube,U,H as HU,gear,path,spring,grid,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,ctx,asm } from '../../engine/reg.mjs';
import { pcb,slots,loc } from '../../engine/std.mjs';
import { word } from '../../shared/letters.mjs';
import { box,rbox,PI,PX,stroke,arc,I } from './c.mjs';
const Y0=540.6, SE=771;
const Sv=cs([[243,Y0],[236,600],[231,672],[234,706],[245,746],[248,SE],[-287,SE],[-287,732],[-278,694],[-256,660],[-240,632],[-236,596],[-243,Y0]]);
const Fv=cs([[200,Y0],[197,600],[189,680],[188,706],[192,742],[196,SE],[-196,SE],[-192,742],[-188,706],[-189,680],[-197,600],[-200,Y0]]);
const Bd=(i)=>ext('x',i?Sv.offset(-i,'Round',2,24):Sv,-260,260).intersect(ext('z',i?Fv.offset(-i,'Round',2,24):Fv,-330,330)).intersect(ext('y',rect(-206+i,206-i,-290+i,252-i,30-i,40),400,900));
asm('ams','AMS 3P: מארז, מכסה וחלונות');
ctx({asm:'ams',step:15,src:['amsrep','ams3p']});
const body=Bd(0), inn=U(Bd(3),Bd(3).intersect(box(-300,300,Y0,Y0+9,-300,300)).translate([0,-6,0])), usbH=cyl('x',556,232,9,-230,-150,24);
const sideOp=cs([[196,566],[190,664],[196,716],[214,752],[-262,752],[-262,726],[-246,690],[-222,662],[-206,632],[-200,590],[-206,566]]).offset(-4,'Round',2,20);
const frontOp=cs([[-158,Y0+7],[158,Y0+7],[148,694],[-148,694]]).offset(-9,'Round',2,24).offset(9,'Miter');
let fr=body.subtract(inn).add(body.subtract(ext('y',rect(-181,181,-222,222,16,24),530,560)).intersect(box(-300,300,Y0,Y0+5,-300,300)));
fr=fr.subtract(U(ext('x',sideOp,150,260),ext('x',sideOp,-260,-150),ext('z',frontOp.offset(-8,'Round',2,24).offset(8,'Round',2,24),150,300),rbox(-120,120,572,628,-300,-200,12,0,'z'),box(-300,300,SE-4,800,-300,300),usbH,rbox(182.6,195.4,530,547,-103.6,-88.4,1,0)));
P('ams-frame','מסגרת תמיכה','AMS supporting frame',{d:[0,0,0],k:0,basis:'doc'},[fr,'smokeblack']);
const FX=[[186,-170],[186,150],[-186,-170],[-186,150]];
S('ams-frame-screw','בורג קיבוע ה-AMS למדפסת','AMS fixing screw','M2*8',FX.map(([x,z])=>[[x,Y0+5,z],[0,1,0]]),{parent:'ams-frame',basis:'doc',specBasis:'est',src:['amsrep']});
P('ams-pin','פין מיקום','Positioning pin',{d:[0,-1,0],k:14,basis:'doc',src:['amsrep']},[[cyl('y',0,0,2.4,TY(0),Y0-.02,14,.4),'steel']],[[186,-190],[186,176],[-186,-190],[-186,176]].map(([x,z])=>T(x,0,z)));
function TY(){ return 536.1; }
P('ams-front-pane','חלון קדמי כהה','Tinted front window',{d:[0,0,1],k:20,basis:'photo'},[[Bd(3.1).subtract(Bd(5.2)).intersect(ext('z',cs([[-162,Y0+6],[162,Y0+6],[152,702],[-152,702]]),190,300)),'smoke']]);
S('ams-pane-screw','בורג החלון הקדמי','Front window screw','BT2*5',[[-156,560],[156,560],[-150,697],[150,697]].map(([x,y])=>[[x,y,y>600?226:230.6],[0,0,-1]]),{parent:'ams-front-pane',basis:'est'});
P('ams-name','כיתוב הדגם','Model name',{d:[0,0,1],k:26,basis:'photo'},[[ext('z',word('AMS 3P',8.4,1.1).translate([96,726]),236,250).subtract(ext('x',Sv.offset(.05,'Miter'),-300,300)).intersect(ext('x',Sv.offset(.5,'Miter'),-300,300)),'label']]);
// magnetic side windows
const swin=(s)=>Bd(-2.2).subtract(Bd(-.1)).intersect(box(s*150,s*230,550,SE-8,-300,300)).intersect(ext('x',Sv.offset(-11,'Round',2,24),-300,300)).subtract(U(usbH,rbox(s*180,s*220,715,749,-263,-249,3,0,'x')));
for(const [s,k,h] of [[-1,'left','שמאלי'],[1,'right','ימני']]) { const X=(a,b)=>s>0?[a,b]:[-b,-a];
  P('ams-side-'+k,'חלון צד מגנטי '+h,`Magnetic side panel (${k})`,{d:[s,0,0],k:40,basis:'doc',step:17},[[swin(s),'smoke']]);
  P('ams-side-handle-'+k,'ידית חלון הצד '+h,`Side panel handle (${k})`,{d:[s,0,0],k:44,basis:'doc',step:17},[[HU(rbox(...X(191.5,200),716,748,-262,-250,3,.6,'x')).intersect(box(-300,300,0,900,-300,300)),'smokeblack']]);
  P('ams-side-magnet-'+k,'מגנט חלון הצד '+h,`Side panel magnet (${k})`,{d:[s,0,0],k:32,basis:'photo',step:17},[[cyl('x',0,0,3.6,-1.4,1.4,16),'zinc']],[[190.4,739,216],[191,739,-268],[187.8,640,206],[193.6,612,-214]].map(([x,y,z])=>T(s*(x-4.5),y,z)));
  P('ams-truss-'+k,'חיזוק משולשים בצד '+h,`Triangular side brace (${k})`,{d:[s,0,0],k:20,basis:'photo'},[[ext('x',CrossSection.union([stroke([[150,712],[90,648],[20,712],[-50,648],[-120,712]],6),stroke([[186,712],[-226,712]],6),stroke([[100,648],[-60,648]],6)]),...X(180,182.4)),'black']]);
  S('ams-truss-screw-'+k,'בורג החיזוק '+h,`Side brace screw (${k})`,'BT3*8',[[712,176],[712,-216],[712,20]].map(([y,z])=>[[s*182.4,y,z],[s,0,0]]),{parent:'ams-truss-'+k,basis:'est'});
  // lid hinge at the rear
  P('ams-hinge-'+k,'זרוע ציר המכסה '+h,`Lid hinge arm (${k})`,{d:[s,0,0],k:50,basis:'photo',step:17},[[U(rbox(...X(197.2,201.4),774,792,-252,-150,6,.6,'x'),cyl('x',783,-236,6,...X(190,197.3),20)),'smokeblack']]);
  S('ams-hinge-screw-'+k,'בורג זרוע הציר '+h,`Hinge arm screw (${k})`,'BT3*8',[[783,-170],[783,-196]].map(([y,z])=>[[s*201.4,y,z],[s,0,0]]),{parent:'ams-hinge-'+k,basis:'est'});
  P('ams-lid-arm-'+k,'זרוע תמיכה פנימית למכסה '+h,`Inner lid support arm (${k})`,{d:[s,0,0],k:46,basis:'photo',step:17},[[ext('x',CrossSection.hull([circ(-250,784,7,18),circ(-214,866,5,18)]),...X(186.4,189)),'orange']]);
}
P('ams-rear-cover','מכסה אחורי עם מעבר כבל','Rear cover with cable pass',{d:[0,0,-1],k:30,basis:'photo'},[[Bd(-2).subtract(Bd(-.05)).intersect(rbox(-126,126,566,634,-300,-200,10,0,'z')).subtract(U(cyl('z',90,600,8,-250,-230,20),slots('z',-40,600,14,30,3,7,-250,-230,true))).intersect(box(-300,300,0,900,-300,0)),'black']]);
S('ams-rear-screw','בורג המכסה האחורי','Rear cover screw','BT3*8',[[-119,573],[119,573],[-119,627],[119,627]].map(([x,y])=>[[x,y,-241.6],[0,0,-1]]),{parent:'ams-rear-cover',basis:'est'});
P('ams-usb','יציאת USB עגולה','Round USB port',{d:[-1,0,0],k:48,basis:'photo'},[[U(cyl('x',556,232,8.6,-203.4,-196,24,.5).subtract(box(-206,-198,551,561,229.4,234.6))),'graphite'],[box(-201.5,-198.6,552,560,231,233),'label']]);
P('ams-gasket','אטם בין ה-AMS למדפסת','Base gasket',{d:[0,-1,0],k:18,basis:'est'},[[ext('y',rect(-179.6,179.6,-204,220.6,14,24).subtract(rect(-176.6,176.6,-201,217.6,13,24)),539.6,Y0+3),'rubber']]);
// lid
const Ls=cs([[247,SE+3],[248,800],[241,842],[222,884],[190,914],[146,930],[90,935],[-168,935],[-218,928],[-258,904],[-281,864],[-287,820],[-287,SE+3]]), Lf=rect(-196,196,SE+3-60,935,46,40).intersect(rect(-196,196,SE+3,935));
const Ld=(i)=>ext('x',i?Ls.offset(-i,'Round',2,30):Ls,-260,260).intersect(ext('z',i?Lf.offset(-i,'Round',2,40):Lf,-330,330)).intersect(ext('y',rect(-196+i,196-i,-289+i,250-i,34-i,36),600,1000));
P('ams-lid','מכסה שקוף מעוקל','Curved transparent lid',{d:[0,1,0],k:70,basis:'doc',step:17},[[Ld(0).subtract(U(Ld(2.6),Ld(2.6).translate([0,-3,0]),cyl('x',783,-236,6.4,-230,230,20))),'smoke']]);
P('ams-seam','פס תחתון של המכסה','Lid bottom trim',{d:[0,1,0],k:66,basis:'photo',step:17},[[ext('y',rect(-196.6,196.6,-287.6,248.6,34,36).subtract(rect(-190,190,-281,242,30,36)),SE-3.9,SE+2.9),'smokeblack']]);
P('ams-handle','ידית המכסה','Lid handle',{d:[0,0,1],k:60,basis:'photo',step:17},[[U(rbox(-98,98,SE-9,SE+9,252,264,8,2,'z'),rbox(-88,88,SE-3,SE+2.8,248.7,253,1,.1)),'smokeblack']]);
S('ams-handle-screw','בורג ידית המכסה','Lid handle screw','BT3*8',[-80,-27,27,80].map(x=>[[x,SE-3.9,244.4],[0,-1,0]]),{parent:'ams-seam',basis:'est'});
S('ams-seam-screw','בורג פס המכסה','Lid trim screw','BT2*8',[-1,1].flatMap(s=>[-190,-60,70,190].map(z=>[[s*193.2,SE-3.9,z],[0,-1,0]])),{parent:'ams-seam',basis:'est'});
P('ams-lid-hall','מגנט לזיהוי המכסה','Lid position magnet',{d:[1,0,0],k:52,basis:'est',step:17},[[cyl('x',790,200,3,190,192.9,14),'zinc']]);
// ===== inside =====
asm('amsin','AMS 3P: משפכים, גלגלות ולוחות');
ctx({asm:'amsin',step:16,src:['ams3p','amsrep']});
const FZ=142, RZc=-166, floor=[[240,766],[238,748],[222,732],[190,723],[96,723],[58,734],[46,756],[44,796],[-52,796],[-62,756],[-76,734],[-112,723],[-216,723],[-256,734],[-276,752],[-280,766]];
let tub=ext('x',stroke(floor,2.6),-184,184);
const fl=cs(floor); tub=U(tub,...[-1,1].map(s=>ext('x',fl.offset(1.2,'Miter'),s>0?181.6:-184,s>0?184:-181.6)));
const gr=(x,z)=>grid('y',x-28,x+28,9,z-11,z+11,4,2,715,730);
tub=tub.subtract(U(gr(-92,-196),gr(0,-196),gr(-92,-126),...[-138,-46,46,138].map(x=>cyl('y',x,204,4.8,715,736,16)),rbox(-9,9,715,730,-168,-150,2,0),box(-160,160,790,800,-20,12),...[-1,1].map(s=>ext('x',cs([[-60,800],[60,800],[60,799],[-60,799]]),0,1))));
P('ams-tub','מגש התוף','Drum tray',{d:[0,0,0],k:0,basis:'photo'},[[tub,'black']]);
S('ams-tub-screw','בורג מגש התוף','Drum tray screw','BT3*8',[-1,1].flatMap(s=>[-206,-116,96,186].map(z=>[[s*174,724.3,z],[0,1,0]])),{parent:'ams-tub',basis:'est'});
const ridge=ext('x',cs([[42,797.4],[40,812],[22,828],[-30,828],[-48,812],[-50,797.4]]),-180,180).subtract(ext('x',cs([[39.4,790],[37.6,811],[21,825.6],[-29,825.6],[-45.6,811],[-47.4,790]]),-177.6,177.6));
const FFx=[-138,-46,46,138], RFx=[-92,0,92], ff=FFx.map(x=>mat(T(x,820,31),RX(50*PI/180))), rf=RFx.map(x=>mat(T(x,828.1,-20),RX(-8*PI/180)));
P('ams-ridge','גשר מרכזי לכניסות הפילמנט','Central feeding ridge',{d:[0,1,0],k:10,basis:'photo'},[[ridge.subtract(U(...FFx.map(x=>cyl('y',0,0,6.4,-20,20,20).rotate([50,0,0]).translate([x,820,31])),...RFx.map(x=>cyl('y',x,-20,6.4,800,840,20)))),'smokeblack']]);
S('ams-ridge-screw','בורג הגשר המרכזי','Ridge screw','BT3*10',[-1,1].flatMap(s=>[-26,18].map(z=>[[s*170,828,z],[0,1,0]])),{parent:'ams-ridge',basis:'photo',specBasis:'est'});
P('ams-funnel','משפך הזנה כתום','Orange feeding funnel',{d:[0,1,0],k:20,basis:'doc'},[[U(cyl('y',0,0,6.1,-9,1,20),cyl('y',0,0,8.4,1,3,24),cyl('y',0,0,5,3,14,20),cone('y',0,0,5,9.6,14,22,26),cyl('y',0,0,9.6,21.98,23.4,26)).subtract(U(cyl('y',0,0,2.2,-20,20,14),cone('y',0,0,2.2,8.2,14.4,23.6,24),box(-9,9,6,10.4,3.4,9))),'orange']],[...ff,...rf]);
P('ams-funnel-seal','טבעת אטימה למשפך','Funnel seal ring',{d:[0,1,0],k:16,basis:'est'},[[tube('y',0,0,8.2,6.42,.1,.98,24),'rubber']],[...ff,...rf].map(m=>mat(m,T(0,-1.06,0))).slice(0,0).concat([...ff,...rf].map(m=>mat(m,T(0,-7,0)))));
// RFID coil dividers
const ring=(ro,ri)=>CrossSection.intersection([circ(0,0,ro,48).subtract(circ(0,0,ri,48)),rect(-120,120,-74,120)]);
P('ams-divider','מחיצה שקופה עם סליל זיהוי','Clear divider with detection coil',{d:[0,1,0],k:26,basis:'doc'},[[ext('x',ring(92,82),-4,4).subtract(ext('x',ring(89.6,84.4),-2.4,5)),'clear'],[ext('x',CrossSection.union([ring(88.6,87.8),ring(86.9,86.1)]),-1.6,1.6),'copper']],[...[-92,0,92].map(x=>T(x,804,FZ)),...[-138,-46,46].map(x=>T(x,804,RZc))]);
P('ams-divider-foot','רגל המחיצה','Divider foot',{d:[0,1,0],k:22,basis:'photo'},[[rbox(-7,7,724.4,744,-9,9,2,.5).subtract(box(-4.1,4.1,729.6,750,-12,12)),'black']],[...[-92,0,92].flatMap(x=>[-46,46].map(z=>T(x,0,FZ+z*.9))),...[-138,-46,46].flatMap(x=>[-46,46].map(z=>T(x,0,RZc+z*.9)))]);
S('ams-divider-screw','בורג רגל המחיצה','Divider foot screw','BT2*8',[...[-92,0,92].flatMap(x=>[-46,46].map(z=>[x,FZ+z*.9])),...[-138,-46,46].flatMap(x=>[-46,46].map(z=>[x,RZc+z*.9]))].map(([x,z])=>[[x,721.7,z],[0,-1,0]]),{parent:'ams-divider-foot',basis:'est'});
P('ams-roller','מוט גלגלת לגלילים','Spool roller bar',{d:[0,1,0],k:14,basis:'photo'},[[cyl('x',0,0,6,-181,181,20,.6),'black'],[cyl('x',0,0,2.4,-183.4,183.4,12).subtract(cyl('x',0,0,6,-181,181,20)),'steel']],[[743,FZ+78],[743,FZ-78],[743,RZc+78],[743,RZc-78]].map(([y,z])=>T(0,y,z)));
P('ams-tpu-cap','פקק כניסת TPU','TPU bypass cap',{d:[0,1,0],k:12,basis:'doc'},[[U(cyl('y',0,0,4.4,718,724.3,16),cyl('y',0,0,6.4,724.4,727,20),HU(cyl('y',0,0,4,727,731,14),box(-9,9,727.4,730.6,-2,2))),'white']],FFx.map(x=>mat(T(x,728.6,204),RX(-.274),T(0,-724.3,0))));
P('ams-humidity','חיישן טמפרטורה ולחות','Temperature and humidity sensor',{d:[0,1,0],k:12,basis:'doc'},[[rbox(-8.6,8.6,722,725.6,-167.4,-150.6,1.8,.3).subtract(U(...[-4,0,4].map(x=>box(x-1,x+1,724,727,-164,-154)))),'black'],[rbox(-6,6,719,721.98,-164,-154,.6,.1),'pcb']]);
// tube guide below the ridge
const rx=[0,1,2,3,4,5,6].map(i=>(i-3)*23);
P('ams-guide','תושבת מובילי הצינורות','PTFE tube bracket',{d:[0,-1,0],k:20,basis:'doc'},[[U(rbox(-90,90,676,712,-46,10,5,.6).subtract(U(rbox(-87.6,87.6,678.4,720,-43.6,7.6,4,0),...rx.map(x=>cyl('z',x,694,5.2,0,20,18)),...rx.map(x=>cyl('y',x,-20,3,660,680,12)))),...[-1,1].map(s=>rbox(s*90,s*106,708,712,-30,-6,2,.2))),'black']]);
S('ams-guide-screw','בורג תושבת הצינורות','Tube bracket screw','BT3*8',[-1,1].flatMap(s=>[-25,-11].map(z=>[[s*100,708,z],[0,-1,0]])),{parent:'ams-guide',basis:'est'});
P('ams-guide-ring','טבעת כתומה למוביל הצינור','Orange tube ring',{d:[0,0,1],k:24,basis:'photo'},[[U(tube('z',0,694,5.1,2.3,2,10,20),cone('z',0,694,5.1,9.4,10.02,14,22).subtract(U(cone('z',0,694,2.3,7.6,11,14.1,22),cyl('z',0,694,2.3,0,20,14)))),'orange']],rx.map(x=>T(x,0,0)));
const src=[...FFx.map((x,i)=>[x,811,20,i]),...RFx.map((x,i)=>[x,814,-19,i])];
P('ams-inner-tube','צינור פנימי מהמשפך לתושבת','Inner tube to the bracket',{d:[0,-1,0],k:12,basis:'est'},[U(...src.map(([x,y,z],i)=>{ const o=[0,2,4,6,1,3,5][i]; return path([[x,y,z],[x*.9+rx[o]*.1,790,z>0?6:-26],[x*.35+rx[o]*.65,752,-16-i%2*8],[rx[o],722,-22],[rx[o],698,-14],[rx[o],694,1.8]],2,{n:7}); })),'ptfe']);
// the five tubes to the PrintTools with their black support strips
const tc=['#'], tools=[[PX[0],486.1,192],[PX[1],486.1,192],[0,469.1,8],[PX[3],486.1,192],[PX[4],486.1,192]];
const route=(i)=>{ const [x,y,z]=tools[i], a=rx[i+1]; return i===2?[[a,694,14.4],[a,686,34],[a*.9,650,50],[0,580,40],[0,520,14],[0,y,z]]:[[a,694,14.4],[a*1.02,690,60],[a+(x-a)*.4,660,116],[a+(x-a)*.75,600,168],[x,540,190],[x,y,z]]; };
P('ams-tube','צינור PTFE אל ה-PrintTool','PTFE tube to a PrintTool',{d:[0,0,1],k:34,basis:'doc'},[U(...[0,1,2,3,4].map(i=>path(route(i),2,{n:8,seg:30}))),'ptfe']);
P('ams-tube-strip','רצועת תמיכה וכבל לאורך הצינור','Tube support strip and cable',{d:[0,0,1],k:28,basis:'photo'},[U(...[0,1,2,3,4].map(i=>path(route(i).slice(0,5).map(([x,y,z])=>[x+4.4,y+.4,z-2.4]),1.4,{n:6,seg:26}))),'black']);
P('ams-tube-clip','תפס צינור','Tube clip',{d:[0,0,1],k:40,basis:'photo'},[[rbox(-3.6,7.4,-3,3,-4.2,3.4,1.4,.3).subtract(U(cyl('y',0,0,2.05,-9,9,14),cyl('y',4.4,-2.2,1.45,-9,9,10))),'black']],[0,1,3,4].flatMap(i=>{ const r=route(i); return [2,3].map(j=>{ const p=r[j],a=r[j-1],b=r[j+1]; const an=Math.atan2(-(b[2]-a[2]),a[1]-b[1]); return mat(T(...p),RX(-(-an))); }); }));
// boards
const BR=mat(T(0,720.4,-206),RX(PI));
P('ams-control','לוח בקרת הכלים','Tool control board',{d:[0,-1,0],k:30,basis:'doc'},pcb(96,54,{chips:[[0,0,11,11,1.4],[24,8,7,7],[-22,-6,6,8]],conns:[[-36,-20,14,6,5],[-12,-21,16,6,5],[14,-21,12,6,5],[42,0,6,16,5]],holes:[[-43,-22],[43,-22],[-43,22],[43,22]],fill:28}),[mat(BR,T(-70,4,0))]);
S('ams-control-screw','בורג לוח בקרת הכלים','Tool control board screw','BT2*5',loc(mat(BR,T(-70,4,0)),[[-43,-22],[43,-22],[-43,22],[43,22]].map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'ams-control',basis:'est'});
P('ams-bridge','לוח גישור','Bridge board',{d:[0,-1,0],k:30,basis:'doc'},pcb(58,40,{chips:[[0,4,8,8]],conns:[[-18,-14,14,6,5],[10,-14,16,6,5]],holes:[[-25,15],[25,15]],fill:14}),[mat(BR,T(52,4,0))]);
S('ams-bridge-screw','בורג לוח הגישור','Bridge board screw','BT2*5',loc(mat(BR,T(52,4,0)),[[-25,15],[25,15]].map(([x,z])=>[[x,1.6,z],[0,1,0]])),{parent:'ams-bridge',basis:'est'});
P('ams-vent-box','קופסת אוורור מתחת לתוף','Vent box under the drum',{d:[0,-1,0],k:40,basis:'photo'},[[soft('y',rect(-128,92,-262,-104,12,20),692,719.6,6,.2).subtract(U(soft('y',rect(-125.6,89.6,-259.6,-106.4,10,20),694.4,730,5,.1),slots('y',30,-130,5,22,2.4,4.6,680,700,true))).intersect(Bd(4)),'graphite']]);
S('ams-vent-screw','בורג קופסת האוורור','Vent box screw','BT3*8',[[-110,-238],[74,-238],[-110,-116],[74,-116]].map(([x,z])=>[[x,692,z],[0,-1,0]]),{parent:'ams-vent-box',basis:'est'});
P('ams-main-cable','כבל לוח הבקרה אל המדפסת','Control board cable to the printer',{d:[1,0,0],k:40,basis:'doc'},[[path([[100,706,-196],[130,700,-160],[168,676,-120],[176,620,-100],[182,570,-96],[189,552,-96]],2.2,{n:7}),'black'],[rbox(184,194,540.8,552,-102,-90,1,.3),'black']]);
P('ams-coil-cable','כבלי סלילי הזיהוי','Coil cables',{d:[0,-1,0],k:26,basis:'est'},[[path([[92,719,130],[96,714,60],[100,712,-60],[60,713,-110],[20,712,-184]],1.1,{n:5}),'label'],[path([[-92,719,130],[-96,714,60],[-112,712,-60],[-100,713,-110],[-90,712,-178]],1.1,{n:5}),'black']]);
