# GPTの絵 → ゲームの ドット絵：背景ぬき・ます目に ちぢめる・色を まとめる
import sys,numpy as np
from PIL import Image
from scipy.ndimage import label
src,out,H,N=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
a=np.asarray(Image.open(src).convert('RGB')).astype(float)
bg=(a[...,0]>170)&(a[...,2]>170)&(a[...,1]<110)
m=~bg;l,n=label(m);sz=np.bincount(l.ravel());m=np.isin(l,[i for i in range(1,n+1) if sz[i]>400])
ys,xs=np.where(m);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
# もとの絵の ドットの 目（大きさ s と はじまり）を さがす：色の かわり目が ますの 境に そろう 所
LIM=(float(sys.argv[5]),float(sys.argv[6])) if len(sys.argv)>6 else ((y1-y0)/116,(y1-y0)/88)  # 1ドットの 大きさの はんい（合わない時は 手で）
def fit(ax,t0,t1):
    d=np.abs(np.diff(a,axis=ax)).sum(2);d[d<60]=0;e=d.sum(1-ax);L=len(e);C=np.concatenate([[0],np.cumsum(e)]);R=[]
    for p in np.arange(*LIM,.01):
        for f in np.arange(0,p,.5):
            b=np.arange(f,L-2,p).astype(int);R.append((( e[b]+e[np.minimum(b+1,L-1)]+e[np.maximum(b-1,0)]).sum()/len(b),p,f))
    return sorted(R)[::-1]
ry,rx=fit(0,y0,y1),fit(1,x0,x1)
def tab(R):
    o={}
    for v,p,f in R: 
        k=round(p,2)
        if v>o.get(k,(0,0))[0]: o[k]=(v,f)
    return o
ty,tx=tab(ry),tab(rx);s=max(ty,key=lambda k:ty[k][0]/ry[0][0]+tx.get(k,(0,0))[0]/rx[0][0]);oy,ox=ty[s][1]+1,tx[s][1]+1
y0=oy+np.floor((y0-oy)/s+.3)*s;x0=ox+np.floor((x0-ox)/s+.3)*s;H=int(round((y1-y0)/s));W=int(round((x1-x0)/s))
# 色を まとめる（ふちの まざり色は 数えない）
inner=m.copy()
P=a[m];q=Image.fromarray(P.reshape(1,-1,3).astype('uint8')).quantize(64,kmeans=3);pal=np.array(q.getpalette()[:192]).reshape(-1,3).astype(float);c=np.bincount(np.asarray(q).ravel(),minlength=len(pal))
c=c[:len(pal)].astype(float);ok=[i for i in range(len(pal)) if c[i]>len(P)*.0006 and not(pal[i][0]>90 and pal[i][2]>pal[i][1]*1.6 and pal[i][0]>pal[i][1]*1.5 and pal[i][2]>90)]
keep=[max(ok,key=lambda i:c[i])]
while len(keep)<N:  # 広さ と 色の 遠さ の 両方で えらぶ
    g=[(min(np.abs(pal[i]-pal[k]).sum() for k in keep)*c[i]**.25,i) for i in ok];b=max(g)
    if min(np.abs(pal[b[1]]-pal[k]).sum() for k in keep)<34: break
    keep.append(b[1])
pal=pal[keep]
o=np.zeros((H,W,4),'uint8')
for y in range(H):
    for x in range(W):
        ya,yb=y0+(y+.2)*s,y0+(y+.8)*s;xa,xb=x0+(x+.2)*s,x0+(x+.8)*s
        A=a[int(ya):int(yb)+1,int(xa):int(xb)+1].reshape(-1,3);M=m[int(ya):int(yb)+1,int(xa):int(xb)+1].ravel()
        if M.mean()<.5: continue
        d=((A[M][:,None]-pal[None])**2).sum(2).argmin(1);o[y,x,:3]=pal[np.bincount(d).argmax()];o[y,x,3]=255
Image.fromarray(o).save(out);print(W,H,'色',len(pal),'もとの1ドット',round(s,2),[tuple(int(v) for v in p) for p in pal])
