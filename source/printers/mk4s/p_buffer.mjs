import { T,RY,mat } from '../../engine/lib.mjs';
import { PI } from '../../shared/i3.mjs';
import { buffer,spools } from '../../shared/mmubuf.mjs';
export const BU=buffer({x0:228,zc:30});
export const SP=spools([-2,-1,0,1,2].map(i=>T(i*80,2.02,-345+i*i*9)));
