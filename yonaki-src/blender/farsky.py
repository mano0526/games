# つきあたりの 遠景 far0（夜）・far1（昼）の 空だけを ぬく（透け具合 0＝空）。ゲームでは そこに 本物の 空を 描く。
# 使い方：python3 farsky.py yonakiの場所   （far を 撮り直した あとに 1回。元の色は 変えない）
import sys,cv2,numpy as np
from PIL import Image
D=sys.argv[1]+'/t/';I=[np.array(Image.open(D+f'far{i}.webp').convert('RGB')) for i in (0,1)];h,w=I[0].shape[:2]
b=I[1].astype(int);cand=((b.min(2)>205)&(b[...,0]>=b[...,2])).astype(np.uint8)   # 昼の 空＝白っぽい
a=I[0].astype(int);nb=((a[...,2]>a[...,0]*1.25)&(a.max(2)<95)&(a[...,2]>50)).astype(np.uint8);m=cand&nb;m[615:]=0
n,l,st,_=cv2.connectedComponentsWithStats(cv2.dilate(m,np.ones((5,5))),connectivity=4);ok=[k for k in range(1,n) if st[k,4]>900];m=m&np.isin(l,ok).astype(np.uint8)   # 電線で 切れた 空も つなげて、小さい 点は すてる
m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3)));f=cv2.GaussianBlur(cv2.dilate(m,np.ones((3,3))).astype(np.float32),(0,0),.8);A=(255*(1-np.clip(f,0,1))).astype(np.uint8)
print('空の割合',m.mean())
for i in (0,1):Image.fromarray(np.dstack([I[i],A])).save(D+f'far{i}.webp',quality=90,method=6,exact=True)
Image.fromarray(np.hstack([I[0],np.dstack([A]*3),I[1]])).save(sys.argv[2]) if len(sys.argv)>2 else 0
