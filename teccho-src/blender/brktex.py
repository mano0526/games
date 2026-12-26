# 割れ口の 絵（t/brk.webp）：岩壁の写し取り（marble_cliff_04、CC0）から 割れ目の 多い所を 切りとる。R,G＝面の向き B＝明るさ。python brktex.py ../../teccho
import sys,numpy as np
from PIL import Image,ImageFilter
O=sys.argv[1];C=Image.open(O+'/t/marble_cliff_04_c.avif').convert('RGB');N=Image.open(O+'/t/marble_cliff_04_n.avif').convert('RGB')
k=C.width/2048;b=[int(v*k) for v in(470,760,1210,1500)]
c=np.asarray(C.crop(b).convert('L').resize((512,512),Image.LANCZOS)).astype(float);n=np.asarray(N.crop(b).resize((512,512),Image.LANCZOS))
l=np.asarray(Image.fromarray(c.astype('uint8')).filter(ImageFilter.GaussianBlur(60))).astype(float)
c=np.clip(c/l*150,0,255)
o=np.dstack([n[...,0],n[...,1],c]).astype('uint8');Image.fromarray(o).save(O+'/t/brk.webp',quality=86,method=6)
