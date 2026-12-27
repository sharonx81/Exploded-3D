# joins the two halves along the laser: mix.py L.png R.png out.png  '{"l":[x,y,scale],"r":[x,y,scale],"tan":.24,"gap":10,"S":1400,"c":[.5,.44]}'   (x,y = where the laser crosses each picture, 0..1)
import sys,json,numpy as np
from PIL import Image
o=json.loads(sys.argv[4]); S=o['S']; cx,cy=o['c'][0]*S,o['c'][1]*S; yy,xx=np.mgrid[0:S,0:S].astype(np.float32); d=((xx-cx)+(yy-cy)*o['tan'])/np.hypot(1,o['tan'])   # signed distance from the laser
def half(f,p,side):
    im=pop(Image.open(f).convert('RGBA'),1.2,1.12 if side<0 else 1.06); n=int(im.width*o['z']*p[2]); im=im.resize((n,n),Image.LANCZOS); nx=1/np.hypot(1,o['tan']); g=side*o['gap']
    c=Image.new('RGBA',(S,S)); c.paste(im,(round(cx+g*nx-p[0]*n),round(cy+g*o['tan']*nx-p[1]*n))); a=np.array(c).astype(np.float32); m=np.clip(side*d-o['gap']+.5,0,1); a[...,3]*=m
    e=np.exp(-np.maximum(side*d-o['gap'],0)/(S*.0075)); k=(e*.95)[...,None]; a[...,:3]=a[...,:3]*(1-k)+np.array([255,214,96])*k       # the cut edge glows
    warm=np.exp(-np.maximum(side*d-o['gap'],0)/(S*.05))[...,None]*.38; a[...,:3]=np.clip(a[...,:3]+np.array([255,170,40])*warm*.6,0,255); return Image.fromarray(a.astype(np.uint8))
def pop(im,sat,gain):
    a=np.array(im).astype(np.float32); g=a[...,:3].mean(2,keepdims=True); a[...,:3]=np.clip((g+(a[...,:3]-g)*sat)*gain,0,255); return Image.fromarray(a.astype(np.uint8))
L=sys.argv; r=half(sys.argv[1],o['l'],-1); r.alpha_composite(half(sys.argv[2],o['r'],1)); r.save(sys.argv[3])
