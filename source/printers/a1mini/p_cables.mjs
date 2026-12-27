import { path,cyl,box,rbox,U,T,mat,THREE,tube } from '../../engine/lib.mjs';
import { P,ctx } from './reg.mjs';
import { NLR,M,XA } from './p_ams.mjs';
import { hubPos,NZ } from './p_head.mjs';
import { HX } from './p_x.mjs';
ctx({asm:'cable',step:16,src:['unbox','intro']});
const top=(m,y)=>new THREE.Vector3(0,y,0).applyMatrix4(m).toArray();
const ends=[...NLR[0],...NLR[1]].map(m=>[top(m,46),top(m,56),top(m,86)]);
// longer tubes go to the far feeder
const order=[2,3,0,1];
[0,1,2,3].forEach((i,n)=>{ const [a,b,c]=ends[i], [hx,hz]=hubPos[order.indexOf(i)]; const f=(i-1.5)*9, L=i<2?580:700;
  P('ptfe-'+(i+1),`צינור PTFE לערוץ ${i+1} (${L} מ״מ)`,`PTFE tube, channel ${i+1}, ${L} mm`,{d:[0,.25,-1],k:20+n,note:'קוטר חוץ 4 מ״מ, קוטר פנים 2.5 מ״מ. חלוקת האורכים בין הערוצים היא הערכה'},
  [path([[HX+hx,341,NZ+hz],[HX+hx,362,NZ+hz],[HX+12+hx*2,412+f*.5,NZ+10+hz*2],[HX+(c[0]-HX)*.38,487+f,46+f*.8+hz],[HX+(c[0]-HX)*.72,470+f,c[2]*.62+20+f*.5],[c[0]-10,c[1]+62,c[2]+20],[c[0],c[1]+8,c[2]+6],b,a],2,{n:6}),'ptfe']); });
const e0=new THREE.Vector3(0,-44,-62).applyMatrix4(M).toArray(), e1=new THREE.Vector3(0,-70,-66).applyMatrix4(M).toArray();
P('ams-cable','כבל 4 פינים של ה-AMS lite','AMS lite 4-pin cable',{d:[0,0,-1],k:22,src:['amsb','unbox']},[[path([e0,e1,[XA-4,60,-140],[XA-40,6,-150],[205,4,-90],[150,5,10],[134,22,44],[118,31,47]],2.2,{n:8}),'black'],[rbox(105.3,119,25.6,36.4,41.6,52.4,1.6,.5,'x'),'black']]);
