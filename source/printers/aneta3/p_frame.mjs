import { cs,rect,circ,stad,ext,cham,box,rbox,cyl,tube,U,CrossSection,T,RX,RY,RZ,mat } from '../../engine/lib.mjs';
import { P,S,asm,ctx } from '../../engine/reg.mjs';
import { W,D,H,t,XC,XL,XR,YR,YS,ZS,ZZ,ZRX,DK,PI,acm,round,uni,insert,nut,toY,word } from './c.mjs';
asm('frame','שלד');
const iW=W-t, iD=D-t, DY=DK-3;                        // inner faces, middle of the deck
const TY=[343,188,32], TT=9;                          // screwed tabs of the side panels, seen from front and rear
const TOPT=[[79.5,iD],[-54,34.5],[-iD,-97.5]], TOPS=[120,-10,-128]; // tabs of the top plate over the sides, and their screws
const DT=[[23,53],[-98,-68]], DSZ=-28;                // tabs of the deck in the sides, and the screw between them
const RT=[[-41,33]], RSX=[52,-104], FSX=[-98,92];     // deck: tab in the rear wall, screws from the rear and from the front
export const UP={y0:283,y1:289,tab:[XC-22,XC+22],scr:[XC,XC+44,XC-44]};   // upper Z plate
const feet=(h)=>cs([[-h+62,-1],[-h+71,9],[h-71,9],[h-62,-1]]);

// front and rear panels: section (x,y). They own the corners except at the side panels' tabs
const corners=uni(TY.flatMap(y=>[rect(-W-1,-iW+.05,y-TT-.05,y+TT+.05),rect(iW-.05,W+1,y-TT-.05,y+TT+.05)]));
const rods=uni(circ(XL,YR,4.05,24),circ(XR,YR,4.05,24));
const win=round(cs([[-110,337],[108,337],[108,73],[79,73],[79,83],[-73,83],[-73,71],[-110,71]]),5);
const fr=rect(-W,W,0,H).subtract(uni(corners,rods,feet(W),win,rect(-71,3,14,62,1),circ(21,36,4.2,20),circ(25,60.5,4.6,20),circ(24,13.5,2.9,16)));
ctx({asm:'frame',step:12,src:['man','pev']});
P('front-panel','לוח קדמי','Front panel',{d:[0,0,1],k:20,note:'לוח אלומיניום-פלסטיק: ליבה עם ציפוי שחור משני הצדדים'},acm('z',fr,iD,D));
P('front-name','שם היצרן על הלוח','Maker name on the panel',{d:[0,0,1],k:21,parent:'front-panel',basis:'photo',note:'אותיות פשוטות במקום הלוגו המקורי'},[ext('z',word('Anet',15,1.5).translate([-138,33]),D,D+.3),'label']);
const re=rect(-W,W,0,H).subtract(uni(corners,rods,feet(W),RT.map(([a,b])=>rect(a-.05,b+.05,DK-t-.05,DK+.05)),UP.tab.map(x=>rect(x-13.05,x+13.05,UP.y0-.05,UP.y1+.05)),stad([80,238],[80,275],2,12),stad([-104,239],[-104,253],1.8,12),stad([-111,239],[-111,253],1.8,12),circ(-20,211,4.3,20),
  circ(-35,218,1.6,10),circ(-5,218,1.6,10),circ(-20,195,1.6,10),circ(95,297,1.6,10),circ(115,297,1.6,10)));
ctx({asm:'frame',step:4,src:['pev']});
P('rear-panel','לוח אחורי','Rear panel',{d:[0,0,-1],k:20},acm('z',re,-D,-iD));

// side panels: section (z,y)
const side=(right)=>{ const own=uni(TY.flatMap(y=>[rect(iD-.1,D,y-TT,y+TT),rect(-D,-iD+.1,y-TT,y+TT)])); const topc=uni(TOPT.map(([a,b])=>rect(a-.05,b+.05,H-t-.05,H+1)));
  const cut=[topc,circ(ZS,YS,8.02,32),circ(-ZS,YS,8.02,32),feet(iD),DT.map(([a,b])=>rect(a-.05,b+.05,DK-t-.05,DK+.05)),round(rect(-111,96,77,324),7)];
  if(right) cut.push(rect(36,70,31,44,1),rect(-147,-99,23,51,2)); else cut.push(rect(-26,-13,38,45,1));
  return rect(-iD,iD,0,H).add(own).subtract(uni(cut)); };
P('side-right','לוח ימני','Right panel',{d:[1,0,0],k:21,src:['man','pev']},acm('x',side(true),iW,W));
P('side-left','לוח שמאלי','Left panel',{d:[-1,0,0],k:21},acm('x',side(false),-W,-iW));
// top plate: section (x,z)
ctx({asm:'frame',step:14,src:['pev','man']});
const top=rect(-iW,iW,-iD,iD).add(uni(TOPT.flatMap(([a,b])=>[rect(-W,-iW+.1,a,b),rect(iW-.1,W,a,b)]))).subtract(round(rect(-106,106,-118,116),8));
P('top-panel','לוח עליון','Top panel',{d:[0,1,0],k:22},acm('y',top,H-t,H));
// deck
ctx({asm:'frame',step:1,src:['pev','man']});
const deck=rect(-iW,iW,-iD,iD).add(uni(DT.flatMap(([a,b])=>[rect(-W,-iW+.1,a,b),rect(iW-.1,W,a,b)]),RT.map(([a,b])=>rect(a,b,-D,-iD+.1)))).subtract(uni(circ(XC,ZZ,11.3,32),circ(XC-ZRX,ZZ,4.05,20),circ(XC+ZRX,ZZ,4.05,20),round(rect(124,142,-150,-112),4),rect(-86,45,146,D),circ(100,-40,2.2,10),circ(30,20,2.2,10)));
P('deck','רצפת תא ההדפסה','Deck',{d:[0,0,0],k:0,basis:'photo'},acm('y',deck,DK-t,DK));

// joining screws and their nuts
const J=[]; const N=[]; const add=(list,p,o)=>{ list.push([p,o]); N.push(toY(p.map((v,i)=>v-o[i]*(t+5)),o)); };
const sA=[],sT=[],sD=[];
for(const s of [1,-1]) for(const y of TY) for(const z of [iD+3,-iD-3]) add(sA,[s*W,y,z],[s,0,0]);
for(const s of [1,-1]) for(const z of TOPS) add(sT,[s*(W-3),H,z],[0,1,0]);
for(const s of [1,-1]) add(sD,[s*W,DY,DSZ],[s,0,0]);
for(const x of RSX) add(sD,[x,DY,-D],[0,0,-1]);
const sF=[]; for(const x of FSX) add(sF,[x,DY,D],[0,0,1]);
ctx({asm:'frame',step:4,src:['pev','imho'],basis:'photo'});
S('wall-screw','בורג פינה','Corner screw','M3*16',sA,{parent:'side-right',head:'pan',m:'zinc',specBasis:'est'});
S('deck-screw','בורג רצפה','Deck screw','M3*16',sD,{parent:'rear-panel',head:'pan',m:'zinc',specBasis:'est'});
S('deck-front-screw','בורג רצפה קדמי','Front deck screw','M3*16',sF,{parent:'front-panel',head:'pan',m:'zinc',step:12,specBasis:'est'});
S('top-screw','בורג לוח עליון','Top panel screw','M3*16',sT,{parent:'top-panel',head:'pan',m:'zinc',step:14,specBasis:'est'});
P('wall-insert','תותב הברגה','Threaded insert',{d:[0,-1,0],k:3,basis:'est',note:'הברגים נתפסים בתוך עובי הלוחות, האופן המדויק לא נראה בתמונות'},[insert(),'gold'],N);
