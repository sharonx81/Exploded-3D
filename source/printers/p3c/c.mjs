// P3C: printer body 413 x 490 x 540 mm, AMS 3P on top (935 mm in all). Common numbers.
import { rect } from '../../engine/lib.mjs';
export { box,rbox,stroke,arc,mx,PI,I } from '../../shared/p2x/c.mjs';
export const W=206.5, D=245, TOP=536;
export const RU=457, RL=397, BA=446, BB=407;       // X rods, upper and lower belt (heights)
export const GZ=-14, YR=176, YY=427;               // gantry z, Y rod x and height
export const BED=196, BZ=12, DECK=36;
export const ZS=[[-159,143],[159,143],[0,-150]], ZR=[[-159,170],[159,170],[16,-180]];
export const O=(i,n=48)=>rect(-W+i,W-i,-D+i,D-i,30-i,n); // body outline, i mm inside the skin
export const PX=[0,1,2,3,4,5,6].map(i=>(i-3)*37);        // seven docks
