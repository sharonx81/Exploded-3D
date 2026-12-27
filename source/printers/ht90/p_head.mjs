import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,gear,sph,path,spring,T,RX,RY,RZ,mat,place,CrossSection,Manifold,Mesh,THREE } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { canMotor,bearing,pcb,cable,loc } from '../../engine/std.mjs';
import { inst,mir,bx,curve } from '../../shared/xl/util.mjs';
import { PI,A,NOZ,YH,HR,BU,CEIL,YC,TW,RT,BZ } from './g.mjs';
// head frame: nozzle tip at the origin
const by=YH-NOZ, balls=A.flatMap(a=>[-1,1].map(s=>{ const x=s*BU,z=-HR; return [x*Math.cos(a)+z*Math.sin(a),-x*Math.sin(a)+z*Math.cos(a)]; }));
export const head=(id,name,M,ht,steps)=>{
  const o=(k,d,x={})=>({d,k,...x}), Q=(i,he,en,op,b,at=[T(0,0,0)])=>P(id+'-'+i,he,en,op,b,at), par=(x)=>({parent:id+'-'+x});
  asm(id,name); ctx({asm:id,step:steps[0],src:['shop','tube']});
  inst([M],()=>{
    const hull=CrossSection.hull(balls.map(([x,z])=>circ(x,z,8.5,20)));
    Q('plate','לוח ראש מאלומיניום','Aluminium head plate',o(0,[0,0,0],{basis:'doc'}),[[ext('y',hull,30,35).subtract(U(cyl('y',0,8,12.5,0,50,28),box(-15,15,0,60,-26,-6),box(-34,-21,0,60,0,20),box(21,31,0,60,-2,16),...balls.map(([x,z])=>cyl('y',x,z,1.6,0,50,10)))),ht?'alu':'gunmetal']]);
    Q('ball','כדור פלדה של הראש','Head magball',o(30,[0,1,0],{...par('plate'),basis:'doc'}),[[U(sph(0,by,0,5,18),cone('y',0,0,3.4,2.4,35,by-3.6,12),cyl('y',0,0,3.6,35,36.4,6)),'steel']],balls.map(([x,z])=>T(x,0,z)));
    S(id+'-ball-screw','בורג של כדור','Magball screw','M3*8',balls.map(([x,z])=>[[x,30,z],[0,-1,0]]),{...par('plate'),basis:'est',specBasis:'est',head:'flat'});
    // lower shroud with the air channel round the nozzle
    ctx({asm:id,step:steps[0]+0,src:['shop','review']});
    const low=H(ext('y',hull.offset(-.6,'Round',2,16),20,29.9),ext('y',CrossSection.hull([circ(-17,14,7,14),circ(17,14,7,14),circ(-10,-34,8,14),circ(10,-34,8,14)]),4,5));
    Q('shroud-low','כיסוי תחתון ותעלת אוויר','Lower shroud with air channel',o(20,[0,-1,0],{...par('plate'),basis:'photo',src:['review','shop']}),[[low.subtract(U(cyl('x',15,24.4,2,-24,24,12),box(-16,16,14.5,17,18.3,24.4),cyl('y',0,8,11.5,-5,40,28),cone('y',0,8,16,11.5,3,9,28),rbox(-23,23,9,40,-34,-4,4,0),box(-19,19,-2,9,-27,-10),bx(-36,-21,14,34,-3,20),bx(20.5,32,12,34,-3,17),...mir(s=>cyl('x',14,8,3.2,s>0?8:-24,s>0?24:-8,12)))).subtract(U(...balls.map(([x,z])=>cyl('y',x,z,3.4,18,40,12)))),'pblack']]);
    S(id+'-shroud-screw','בורג כיסוי תחתון','Lower shroud screw','M3*12',[[-26,7.5,-24],[26,7.5,-24],[-20,6.5,16],[20,6.5,16]].map(([x,y,z])=>[[x,20.5-(z>0?2:0),z],[0,-1,0]]),{...par('shroud-low'),m:ht?'blackox':'zinc',basis:'photo',specBasis:'est'});
    // hot end
    ctx({asm:id,step:steps[0],src:['shop','review']});
    Q('nozzle',ht?'נחיר Revo עמיד לחום 0.6':'נחיר Revo לזרימה גבוהה 0.4',ht?'Revo high-temperature nozzle 0.6':'Revo high-flow nozzle 0.4',o(40,[0,-1,0],{...par('plate'),basis:'doc'}),[[U(cone('y',0,8,.8,3.2,0,2.6,18),cyl('y',0,8,3.4,2.6,6,6),cyl('y',0,8,3,6,18,18),tube('y',0,8,1.9,1.05,18,33,14)).subtract(cyl('y',0,8,.35,-1,4,8)),ht?'steel':'gold'],[tube('y',0,8,3.2,2.9,7,9,18),ht?'red':'blue']]);
    if(ht) Q('heater','גוש חימום ל-500 מעלות','Heater block, 500 °C',o(34,[0,-1,0],{...par('plate'),basis:'photo'}),[[rbox(-8,10,7.5,18,0,18,1,.6).subtract(U(cyl('y',0,8,3.3,0,30,18),cyl('x',12.6,14.2,2.1,-20,20,12))),'gold'],[cyl('x',12.6,14.2,2,-7,9.4,12),'zinc']]);
    else Q('heater','גוף חימום Revo','Revo heater core',o(34,[0,-1,0],{...par('plate'),basis:'doc'}),[[tube('y',0,8,8,3.25,7.4,17,28),'ceramic'],[tube('y',0,8,8.7,8.05,8,16.4,28),'zinc']]);
    Q('heatsink','גוף קירור','Heat sink',o(32,[0,-.4,1],{...par('plate'),basis:'est'}),[[U(cyl('y',0,8,4.6,18.4,35.8,20),...[...Array(6)].map((_,i)=>cyl('y',0,8,11,20+i*2.6,21.2+i*2.6,28))).subtract(cyl('y',0,8,2,0,60,12)),'alu']]);
    Q('heater-wires','חוטי חימום וחיישן בשרוול','Heater and sensor wires',o(26,[0,0,-1],{...par('plate'),basis:'photo'}),[cable([[-8,12,3],[-15,13,-6],[-18,22,-16],[-17,40,-19],[-15,58,-20]],2.1,ht?'braid':'label',8),cable([[-7.6,13,12],[-17,17,6],[-19.4,28,-11],[-19.6,46,-16],[-17.5,58,-17]],.7,'blue',6)]);
    // extruder: aluminium body, pancake motor, reduction, idler with thumb screw
    ctx({asm:id,step:steps[0],src:['tube','review','shop']});
    Q('extruder','גוף המחלץ','Extruder housing',o(22,[0,1,0],{...par('plate'),basis:'photo'}),[[U(box(-14,15,35.6,70,-8,14),box(-14,15,35.6,42,-24,-8),box(-14,-11,41,70,-24,-8)).subtract(U(cyl('y',0,8,1.4,0,90,10),cyl('z',-7.3,55,5.6,-30,10.5,20),bx(1.9,16,47,64,1.5,14.5),cyl('z',7.3,55,5.5,-9,10,20),cyl('z',-7.3,55,2.6,-30,30,14))),'alu']]);
    Q('drive-gear','גלגל הנעה לפילמנט','Filament drive gear',o(26,[0,0,1],{...par('extruder'),basis:'doc'}),[[gear('z',-6.2,55,5.2,18,4.6,10.2,1.6,.5),'steel'],[cyl('z',-6.2,55,1.58,-22,13.6,12),'steel']]);
    Q('big-gear','גלגל שיניים גדול','Large driven gear',o(18,[0,0,-1],{...par('extruder'),basis:'doc'}),[[gear('z',-6.2,55,14,50,-20.5,-15.5,1.62,1).subtract(U(...[0,60,120,180,240,300].map(a=>cyl('z',-6.2+8.6*Math.cos(a*PI/180),55+8.6*Math.sin(a*PI/180),2.6,-22,-14,12)))),'cream']]);
    Q('drive-bearing','מסב ציר ההנעה','Drive shaft bearing',o(20,[0,0,1],{...par('extruder'),basis:'est'}),bearing(2.55,1.6,2.4),[mat(T(-6.2,55,11),RX(PI/2)),mat(T(-6.2,55,-7.6),RX(PI/2))]);
    Q('idler','זרוע לחץ','Idler arm',o(24,[1,0,0],{...par('extruder'),basis:'photo'}),[[U(rbox(10.4,14.4,44,68,2,13.6,1.4,.4,'x'),box(8.4,12,50,60,2,4),box(8.4,12,50,60,11.4,13.6)).subtract(U(cyl('z',6.4,55,1.5,0,20,10),cyl('x',64.5,8,1.8,0,30,12))),'black'],[gear('z',6.4,55,4.8,16,4.6,10.8,1.5,.5),'steel'],[cyl('z',6.4,55,1.48,2.2,13.4,10),'zinc']]);
    Q('thumb-screw','בורג לחץ ידני','Tension thumb screw',o(30,[1,0,0],{...par('extruder'),basis:'doc'}),[[gear('x',64.5,8,5.4,20,25,31,0,.5),'black'],[cyl('x',64.5,8,1.5,2,25.4,12),'steel']]);
    Q('thumb-spring','קפיץ לחץ','Tension spring',o(28,[1,0,0],{...par('extruder'),basis:'photo'}),[[spring('x',64.5,8,3.1,.5,14.6,24.8,5,5),'zinc']]);
    canMotor(id+'-motor','מנוע מחלץ שטוח','Pancake extruder motor',o(16,[0,0,-1],{...par('extruder'),basis:'doc'}),mat(T(6,55,-24.4),RX(PI/2)),{r:18,len:17,shaft:7,sr:1.6,pinion:[1,6.5,3.2,10],m:'black'});
    S(id+'-motor-screw','בורג מנוע מחלץ','Extruder motor screw','M3*6',[[-9.5,41-2.6],[11.5,38.6]].map(([x,y])=>[[x,y,-8],[0,0,1]]).slice(0,0).concat([[[10.5,38.8,14],[0,0,1]],[[-10.5,38.8,14],[0,0,1]],[[-10.5,67,14],[0,0,1]],[[9,67,14],[0,0,1]]]),{...par('extruder'),basis:'photo',specBasis:'est'});
    // upper shroud that takes the hose, the coupler and the control board
    ctx({asm:id,step:steps[1],src:['tube','shop']});
    const neckO=H(rbox(-21,21,36,44,-9.5,28,5,.5),tube('y',0,18,12.6,1,84,96,28),box(-8,8,60,92,-6,8)), neckI=H(box(-18.8,18.8,30,44,-8.6,25.6),cyl('y',0,18,10.2,80,84,24),box(-14.6,15.6,30,70.4,-8.6,15));
    Q('shroud-top','כיסוי עליון וצוואר הצינור','Upper shroud and hose neck',o(44,[0,1,.35],{...par('plate'),basis:'photo'}),[[neckO.subtract(U(neckI,cyl('y',0,18,9.6,79,97,28),cyl('y',0,1,3.2,60,97,14),box(9.9,40,35,72,0,16),box(-40,40,30,76,-20,-8.9))),'pblack']]);
    S(id+'-shroud-top-screw','בורג כיסוי עליון','Upper shroud screw','M3*10',[[-17,24],[17,24]].map(([x,z])=>[[x,43.8,z],[0,1,0]]),{...par('shroud-top'),basis:'photo',specBasis:'est'});
    Q('coupler','מחבר צינורית','Tube coupler',o(48,[0,1,0],{...par('shroud-top'),basis:'doc'}),[[tube('y',0,1,3.1,2.1,84,98,14).add(tube('y',0,1,4.2,2.1,97,99,16)),'black']]);
    Q('collet-clip','תפס כחול לצינורית','Blue collet clip',o(52,[1,1,0],{...par('coupler'),basis:'doc'}),[[tube('y',0,1,5,3.05,95.4,96.8,16).subtract(box(-8,0,90,99,-1,3)),'blue']]);
    Q('board','לוח חיבורים בראש','Head connection board',o(36,[-1,0,0],{...par('plate'),basis:'photo'}),pcb(24,20,{conns:[[-6,-5,8,5,6],[5,-5,8,5,6]],chips:[[4,5,6,6]],fill:6}),[mat(T(-19.2,58,-17),RZ(PI/2),RY(PI/2))].map(m=>mat(T(-3.2,0,2),m)));
    if(!ht){
      Q('servo','סרוו של מדף האוויר','Air flap servo',o(46,[-1,.4,0],{...par('plate'),basis:'doc',src:['shop','blog']}),[[U(rbox(-33.4,-21.6,21,44,1,18.6,1,.4),cyl('y',-27.5,6,5,44,47,18)),'black'],[U(H(cyl('y',-27.5,6,3,47.2,48.8,12),cyl('y',-27.5,-6,1.8,47.2,48.8,10)),cyl('y',-27.5,6,1.6,46,49,8)),'label']]);
      Q('servo-cover','כיסוי צלעות לסרוו','Ribbed servo cover',o(50,[-1,1,0],{...par('servo'),basis:'photo'}),[[U(rbox(-35,-20.6,50,60,2,18,1,.4),...[0,1,2,3,4].map(i=>box(-35.8,-34.8,50.4,59.4,3.4+i*3,4.8+i*3))).subtract(rbox(-33.6,-22,49,58.6,3.4,16.6,1,0)),'pblack']]);
      Q('flap-link','מוט חיבור למדף','Flap link wire',o(54,[-1,-.3,0],{...par('servo'),basis:'photo'}),[[path([[-27.5,49.4,-6],[-37.4,46,-6.6],[-38,22,-4],[-36,15.5,4]],.7,{n:6}),'steel']]);
      Q('flap','מדף אוויר מהיר','Fast air flap',o(38,[0,-1,.6],{...par('shroud-low'),basis:'doc',src:['shop','blog']}),[[U(cyl('x',15,22.4,1.6,-23,23,10),rbox(-15,15,15,16.4,16.8,22,.6,.2)),'pblack'],[H(cyl('x',15,22.4,2.2,-25,-23.2,10),cyl('x',15.5,12,1.4,-25,-23.2,10)),'black']],[T(0,0,2)]);
    } else {
      Q('dial','חוגת קירור ידנית','Manual cooling dial',o(46,[-1,.4,0],{...par('plate'),basis:'doc',src:['review']}),[[U(gear('y',-27.5,9,7,24,36,44,1.5,.5),cyl('y',-27.5,9,2,20,46,12)),'pblack'],[box(-28,-27,44,44.4,9,15.4),'label']]);
    }
  });
};
export const hose=(pts,r,{pitch=3.2,amp=1.1,n=12}={})=>{ // ribbed air hose: radius swings along the way
  const C=curve(pts), len=C.getLength(), N=Math.round(len/pitch*4), p=[],t=[]; const F=C.computeFrenetFrames(N,false); let nn=F.normals[0].clone(), prev=F.tangents[0];
  for(let i=0;i<=N;i++){ const c=C.getPointAt(i/N), d=C.getTangentAt(i/N); if(i) nn.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(prev,d)); prev=d; const b=new THREE.Vector3().crossVectors(d,nn), R=r+(i%4===1||i%4===2?0:-amp); for(let j=0;j<n;j++){ const a=j/n*2*PI, v=c.clone().addScaledVector(nn,Math.cos(a)*R).addScaledVector(b,Math.sin(a)*R); p.push(v.x,v.y,v.z); } }
  for(let i=0;i<N;i++) for(let j=0;j<n;j++){ const a=i*n+j,b=i*n+(j+1)%n; t.push(a,b,b+n,a,b+n,a+n); }
  const s=p.length/3, c0=C.getPointAt(0), c1=C.getPointAt(1); p.push(c0.x,c0.y,c0.z,c1.x,c1.y,c1.z); for(let j=0;j<n;j++){ t.push(s,(j+1)%n,j); t.push(s+1,N*n+j,N*n+(j+1)%n); }
  return new Manifold(new Mesh({numProp:3,vertProperties:new Float32Array(p),triVerts:new Uint32Array(t)})); };
