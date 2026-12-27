import { U } from '../../engine/lib.mjs'; export const whole=(p)=>p.bodies.length>1?U(p.bodies.map(b=>b[0])):p.bodies[0][0];
