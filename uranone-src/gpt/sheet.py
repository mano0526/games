# 4つの ポーズの 1枚絵（2×2）→ 4つの ドット絵。sheet.py 元.png 立ち姿.png（toru.py の 結果。色を そろえる） 出力の頭 [1ドットの 大きさ]
import sys,numpy as np
from PIL import Image
from scipy.ndimage import label
src,ref,out=sys.argv[1:4]
a=np.asarray(Image.open(src).convert('RGB')).astype(float);h,w=a.shape[:2]
bg=(a[...,0]>150)&(a[...,2]>150)&(a[...,1]<a[...,0]*.55)&(a[...,1]<a[...,2]*.55);l,n=label(~bg);sz=np.bincount(l.ravel())
r=np.asarray(Image.open(ref).convert('RGBA'));pal=np.unique(r[r[...,3]>0][:,:3],axis=0).astype(float)
# まざり色（紫みの ふち）は 使わない ＋ 口の 赤
pal=np.array([p for p in pal if not(p[0]>p[1]*1.8+20 and p[2]>p[1]*1.8+20)]+[[150,40,60]])
B=[[],[],[],[]]
for i in range(1,n+1):
    if sz[i]<150: continue
    ys,xs=np.where(l==i);B[(ys.mean()>h/2)*2+(xs.mean()>w/2)].append(i)
s=float(sys.argv[4]) if len(sys.argv)>4 else None
if not s:  # 立ち姿と 同じ 高さに なる 大きさから、色の かわり目に 合う 所を さがす
    e=np.abs(np.diff(a,axis=0)).sum(2);e[e<60]=0;e=e.sum(1);m=np.isin(l,B[0]);H=np.ptp(np.where(m)[0])+1;g=H/r.shape[0];R=[]
    for p in np.arange(g*.88,g*1.12,.005):
        for f in np.arange(0,p,.4):
            b=np.arange(f,h-2,p).astype(int);R.append(((e[b]+e[np.maximum(b-1,0)]).mean(),p))
    s=max(R)[1]
for k,b in zip(('wind','hit','guard','hurt'),B):
    m=np.isin(l,b);ys,xs=np.where(m);y1,x0=ys.max()+1,xs.min();H=int(np.ceil((y1-ys.min())/s));W=int(np.ceil((xs.max()+1-x0)/s));y0=y1-H*s;o=np.zeros((H,W,4),'uint8')
    for y in range(H):
        for x in range(W):
            Y=slice(max(0,int(y0+(y+.15)*s)),int(y0+(y+.85)*s)+1);X=slice(int(x0+(x+.15)*s),int(x0+(x+.85)*s)+1);M=m[Y,X].ravel()
            if M.size and M.mean()>=.5:
                d=((a[Y,X].reshape(-1,3)[M][:,None]-pal[None])**2).sum(2).argmin(1);o[y,x,:3]=pal[np.bincount(d).argmax()];o[y,x,3]=255
    Image.fromarray(o).save(f'{out}_{k}.png');print(k,W,H,round(s,2))
