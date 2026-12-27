# 大きく 届いた 4姿の 1枚絵（2×2、背景 #FF00FF）→ 原寸の 4姿 f_名_4.png：chijime.py 元.png 出力.png 1ドットの大きさ [色の数] [かならず 使う色 r,g,b …（紫は 背景と まちがえるので 手で わたす）]
import sys,numpy as np
from PIL import Image
from scipy.ndimage import label
src,out,p,N=sys.argv[1],sys.argv[2],float(sys.argv[3]),int(sys.argv[4]) if len(sys.argv)>4 else 16
a=np.asarray(Image.open(src).convert('RGB')).astype(float);L=len(a)
pk=lambda c:(c[...,0]>c[...,1]*1.55+30)&(c[...,2]>c[...,1]*1.55+30)&(np.abs(c[...,0]-c[...,2])<110)&(c[...,0]+c[...,2]>250)
bg=(a[...,0]>185)&(a[...,2]>185)&(a[...,1]<90);m=~bg;l,n=label(m);z=np.bincount(l.ravel());m=(z>250)[l]&(l>0)
def off(ax):  # ますの はじまり
    d=np.abs(np.diff(a,axis=ax)).sum(2);d[d<90]=0;e=d.sum(1-ax);x=np.arange(len(e))+1;return (np.angle((e*np.exp(2j*np.pi*x/p)).sum())/(2*np.pi)*p)%p
oy,ox=off(0),off(1);P=a[m];P=P[~((np.abs(P-[255,0,255]).sum(1)<330)&pk(P))]
q=Image.fromarray(P.reshape(1,-1,3).astype('uint8')).quantize(96,kmeans=3);pal=np.array(q.getpalette()[:288]).reshape(-1,3).astype(float);c=np.bincount(np.asarray(q).ravel(),minlength=96)[:len(pal)].astype(float)
ok=[i for i in range(len(pal)) if c[i]>len(P)*.0008];k=[max(ok,key=lambda i:c[i])]
while len(k)<N:
    v,i=max((min(np.abs(pal[i]-pal[j]).sum() for j in k)*c[i]**.3,i) for i in ok)
    if min(np.abs(pal[i]-pal[j]).sum() for j in k)<60:break
    k.append(i)
pal=np.vstack([pal[k]]+[[[float(v) for v in s.split(',')]] for s in sys.argv[5:]]);dk=pal.sum(1)<230;Q=int(L/p);o=np.full((Q,Q,3),(255,0,255),'uint8')
idx=((a[:,:,None]-pal[None,None])**2).sum(3).argmin(2)
for y in range(Q):
    for x in range(Q):
        Y=slice(max(0,round(oy+(y+.12)*p)),round(oy+(y+.88)*p));X=slice(max(0,round(ox+(x+.12)*p)),round(ox+(x+.88)*p));M=m[Y,X]
        if M.size and M.mean()>=.5:
            b=np.bincount(idx[Y,X][M],minlength=len(pal))*np.where(dk,1.25,1);o[y,x]=pal[b.argmax()]
Q-=Q%2;Image.fromarray(o[:Q,:Q]).save(out,optimize=True);print(out,Q,len(pal),round(oy,2),round(ox,2))
