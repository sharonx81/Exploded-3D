# engine/fade.py <ids..>: melts the outer edge of the ground shadow in the home pictures, so no box shows on the card
import sys, numpy as np
from PIL import Image
for i in sys.argv[1:]:
    p=f'page/thumbs/{i}.webp'; a=np.asarray(Image.open(p).convert('RGBA')).astype(float); h,w=a.shape[:2]
    x=np.minimum(np.arange(w),w-1-np.arange(w))[None,:]; y=(h-1-np.arange(h))[:,None]
    s=lambda d,r:(lambda t:t*t*(3-2*t))(np.clip(d/r,0,1))
    f=s(x-6,130)*s(y-4,70); lum=a[...,:3].max(2); sh=(lum<46)&(a[...,3]<246)
    a[...,3]=np.where(sh,a[...,3]*f,a[...,3]); Image.fromarray(a.round().astype('uint8')).save(p,quality=88,method=6)
