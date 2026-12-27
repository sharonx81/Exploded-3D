import { cs,rect,circ,stad,ext,cham,soft,box,rbox,cyl,cone,tube,U,H,sph,T,RX,RY,RZ,mat,CrossSection } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { pcb,pcbScrews,cable } from '../../engine/std.mjs';
import { inst,mir,bx,word } from '../../shared/xl/util.mjs';
import { PI,BED,FLOOR } from './g.mjs';
asm('bed','מיטה מחוממת על שלושה חיישני עומס');
ctx({asm:'bed',step:8,src:['book','shop','door','belts']});
const PL=cs([[-70,-161],[70,-161],[142,-96],[167,-44],[167,34],[136,102],[84,164],[-84,164],[-136,102],[-167,34],[-167,-44],[-142,-96]]).offset(4,'Round',2,24);
const SH=CrossSection.hull([circ(0,0,154,96).intersect(rect(-160,160,-147,160)),rect(-76,76,140,165,4)]);
const L3=[0,1,2].map(i=>{ const a=(90+i*120)*PI/180; return [118*Math.cos(a),118*Math.sin(a)]; }), fix=[[-40,-152],[40,-152],[0,-153],[-152,34],[152,34],[-112,112],[112,112]];
P('bed-plate','לוח מיטה מאלומיניום','Aluminium bed plate',{d:[0,0,0],k:0,basis:'doc'},[[ext('y',PL,BED-10,BED-2).subtract(U(...fix.map(([x,z])=>cyl('y',x,z,1.7,0,300,10)))),'umber']]);
P('bed-magnet','יריעה מגנטית','Magnetic base',{d:[0,1,0],k:10,parent:'bed-plate',basis:'photo'},[[ext('y',SH,BED-1.98,BED-.6),'black']]);
const pt=(s,h,z,x=0)=>{ const w=word(s,h); return w.mirror([0,1]).translate([x-w.width/2,z]); };
P('sheet','יריעת פלדה עם PEI','Steel sheet with PEI',{d:[0,1,0],k:20,basis:'doc'},[[ext('y',SH.offset(-.4,'Round',2,24).subtract(CrossSection.union([circ(-60,-146,4),circ(60,-146,4)])),BED-.58,BED),'pei'],[ext('y',CrossSection.union([circ(0,0,150.6,96).subtract(circ(0,0,149.6,96)).intersect(SH.offset(-2)),pt('PRUSA PRO',7,160,-20),pt('HT90',7,160,44)]),BED+.01,BED+.12),'label']]);
P('bed-heater','גוף חימום סיליקון','Silicone bed heater',{d:[0,-1,0],k:14,parent:'bed-plate',basis:'est'},[[ext('y',PL.offset(-9,'Round',2,24).subtract(CrossSection.union(L3.map(([x,z])=>circ(x,z,17,24)))),BED-11.6,BED-10.02),'orange']]);
P('bed-insulation','בידוד מתחת למיטה','Bed insulation',{d:[0,-1,0],k:18,parent:'bed-plate',basis:'est'},[[ext('y',PL.offset(-7,'Round',2,24).subtract(CrossSection.union(L3.map(([x,z])=>circ(x,z,17,24)))),BED-16.4,BED-11.62).subtract(U(cyl('x',BED-14,20,2.6,-24,-1,12),box(-3,16,BED-18,BED-11,-74,-56))),'foam']]);
S('bed-fix-screw','בורג נעילת המיטה','Bed locking screw','M3*12',fix.map(([x,z])=>[[x,BED-2,z],[0,1,0]]),{parent:'bed-plate',head:'flat',m:'zinc',basis:'photo',specBasis:'est'});
P('bed-pin','פין יישור ליריעה','Sheet alignment pin',{d:[0,1,0],k:12,parent:'bed-plate',basis:'photo'},[[cyl('y',0,0,2.4,BED-9.9,BED+3,14,.6),'steel']],[T(-60,0,-153),T(60,0,-153)]);
// three loadcells between floor and plate
P('loadcell','חיישן עומס','Load cell',{d:[0,-1,0],k:26,basis:'doc'},[[U(rbox(-32,32,0,8,-6,6,1,.3)).subtract(U(ext('z',CrossSection.union([circ(-7,4,2.8,14),circ(7,4,2.8,14),rect(-7,7,3.4,4.6)]),-8,8),...[-27,-19,19,27].map(x=>cyl('y',x,0,1.7,-1,9,10)))),'alu'],[box(-8,8,8.02,8.6,-4.6,4.6),'label']],L3.map(([x,z],i)=>mat(T(x*.86,FLOOR-9,z*.86),RY(-(90+i*120)*PI/180))));
const LM=L3.map(([x,z],i)=>mat(T(x*.86,FLOOR-9,z*.86),RY(-(90+i*120)*PI/180)));
inst(LM,()=>{
  P('loadcell-post','עמוד בין החיישן למיטה','Load cell post',{d:[0,1,0],k:28,parent:'loadcell',basis:'est'},[[cyl('y',23,0,8,8.05,BED-FLOOR+9-10.05,20,.6).subtract(U(cyl('y',27,0,1.6,0,40,10),cyl('y',19,0,1.6,0,40,10))),'steel']]);
  S('loadcell-screw-top','בורג חיישן עומס למיטה','Load cell to bed screw','M3*20',[19,27].map(x=>[[x,0,0],[0,-1,0]]),{parent:'loadcell',basis:'est',specBasis:'est'});
  P('loadcell-base','כן לחיישן עומס','Load cell base',{d:[0,-1,0],k:30,parent:'loadcell',basis:'est'},[[rbox(-34,-14,-4,-.05,-9,9,1.5,.3).subtract(U(cyl('y',-27,0,1.7,-9,4,10),cyl('y',-19,0,1.7,-9,4,10))),'powder']]);
  S('loadcell-screw-base','בורג חיישן עומס לבסיס','Load cell base screw','M3*14',[-27,-19].map(x=>[[x,8,0],[0,1,0]]),{parent:'loadcell-base',basis:'est',specBasis:'est'});
});
P('bed-thermistor','חיישן חום המיטה','Bed temperature sensor',{d:[0,-1,.4],k:20,parent:'bed-heater',basis:'est'},[[cyl('x',BED-14,20,1.6,-20,-4,10),'steel'],cable([[-20,BED-14,20],[-34,BED-15,22],[-44,FLOOR-10,40],[-50,FLOOR-22,60]],1,'label',6)]);
P('bed-cable','כבל חימום המיטה','Bed heater cable',{d:[0,-1,-.5],k:24,parent:'bed-heater',basis:'est'},[cable([[10,BED-14,-60],[14,FLOOR+6,-90],[20,FLOOR-12,-104],[34,FLOOR-24,-110]],2.4,'black',8),cable([[2,BED-14,-60],[4,FLOOR+6,-92],[10,FLOOR-12,-108],[24,FLOOR-24,-114]],2.4,'red',8)]);
