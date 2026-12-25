# tex/(1K) から「軽い」画質用の tex0/(半分) を作る。bv/bin/python half.py 元 先
import sys,glob,os
from PIL import Image
a,b=sys.argv[1:3];os.makedirs(b,exist_ok=True);p=q=0;n=0
for f in sorted(glob.glob(a+'/*.webp')):
    im=Image.open(f)
    if max(im.size)<1024: print('そのまま',os.path.basename(f),im.size);continue
    m=im.size[0]*im.size[1]*4*1.333/1e6
    r=im.resize((im.width//2,im.height//2),Image.LANCZOS)
    o=os.path.join(b,os.path.basename(f));r.save(o,quality=84,method=6)
    p+=os.path.getsize(f);q+=os.path.getsize(o);n+=1
print(n,'枚',round(p/1e6,1),'→',round(q/1e6,1),'MB')
