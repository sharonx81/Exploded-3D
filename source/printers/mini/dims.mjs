// Original Prusa MINI+. zs = height above the floor of the Z-bottom box, as in Prusa's own files; y() puts it in the world.
export const PI=Math.PI, y=(zs)=>zs+3.5;
export const RODX=60.25, EXL=-38.85, EXR=81.15, EH=131;           // Y rods, Y extrusions, half length
export const CX=132.15, CZ=-37, ZEX=176.2;                          // lead screw, column plane, Z extrusion
export const ZL=112.15, ZR=152.15;                                  // Z rods
export const PLATE=y(49.6);                                         // underside of the Y carriage
export const CB=y(203);                                             // underside of the Z carriage
export const XRZ=-21, XLO=CB+10, XHI=CB+44, XM=CB+28;               // X rods and belt centre
export const NX=-6, HS=CB+3, TIP=HS-18;                             // nozzle x, heatsink underside, nozzle tip
export const box_=(xs,ys)=>[CX+xs,CZ-ys];
