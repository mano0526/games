# 地形データの仕上げ：海岸線・高さの圧縮・色（影とり）・日かげ・陰り・地層の色。使い方 terr.py 名前
import numpy as np,cv2,gzip,json,sys,os
from numba import njit,prange
from PIL import Image
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as DT, label
n=sys.argv[1];S=os.environ['GEO'];O=os.environ['DST']
CF=dict( # 広さm, 高さの基準(これを引く), 太陽の方位(北0東90)・高さ, 高さの絵の大きさ, 色の明るさ, 海
 hako=dict(L=32000,base=0,az=262,el=5.5,N=2048,gain=2.3,sea=1),
 teton=dict(L=40000,base=1900,az=118,el=24,N=2048,gain=1.15,sea=0),
 desert=dict(L=32000,base=-90,az=215,el=47,N=2048,gain=.72,sea=0),
 canyon=dict(L=20000,base=700,az=250,el=33,N=2560,gain=.74,sea=0))[n]
L,N=CF['L'],CF['N'];H=np.load(f'{S}/{n}_h.npy').astype(np.float32);C=np.asarray(Image.open(f'{S}/{n}_c.png')).astype(np.float32)/255;K=H.shape[0]
for i in range(1,6): # 写真の 抜けを うめる
    z=C.max(-1)==0
    if not z.any():break
    b=cv2.blur(C,(9,9));w=cv2.blur((~z).astype(np.float32),(9,9))[...,None];C[z]=(b/np.maximum(w,1e-3))[z]
med=cv2.medianBlur(H,5);bad=np.abs(H-med)>60;H[bad]=med[bad]
sea=np.zeros((K,K),bool)
if CF['sea']:
    r,g,b=C[...,0],C[...,1],C[...,2];lum=C.mean(-1)
    w=(H<3)&(G(lum,1.2)<.155)&(G(b-r,1.2)>.012);lb,k=label(w);sz=np.bincount(lb.ravel());big=np.argsort(sz[1:])[::-1][:1]+1;sea=np.isin(lb,big)
    sea=cv2.morphologyEx(sea.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))>0
    lb,k=label(~sea);sz=np.bincount(lb.ravel());small=np.isin(lb,np.where(sz<12)[0])&~sea;sea|=small
    di,do=DT(~sea),DT(sea);px=L/K
    H=np.where(sea,-np.minimum(do*px*.05,40)-1.2,np.maximum(H,1.6+np.minimum(di*px*.03,2.0)))
    H=np.where(np.minimum(di,do)<3,G(H,1.0),H)
H=np.where(sea,H,G(H,1.6)) if CF['sea'] else H;H-=CF['base'];print(n,'高さ',H.min(),H.max(),'海',sea.mean())
h=cv2.resize(H,(N,N),interpolation=cv2.INTER_AREA).astype(np.float32);px=L/N
q=np.round(h*4).astype(np.int32);d=q.copy();d[:,1:]-=q[:,:-1];e=d.copy();e[1:]-=d[:-1];zz=((e<<1)^(e>>31)).astype(np.uint32)
assert zz.max()<65536;bs=np.concatenate([(zz&255).astype(np.uint8).ravel(),(zz>>8).astype(np.uint8).ravel()]).tobytes()
open(f'{O}/{n}_h.bin','wb').write(gzip.compress(bs,9));print('高さ MB',os.path.getsize(f'{O}/{n}_h.bin')/1e6)
@njit(parallel=True,fastmath=True)
def shadow(h,px,dx,dz,tl,soft,mx):
    n=h.shape[0];o=np.ones((n,n),np.float32)
    for j in prange(n):
        for i in range(n):
            y=h[j,i]+2.0;v=1e9;t=1.0;
            while t<1400:
                X=i+dx*t;Z=j+dz*t
                if X<0 or Z<0 or X>=n-1 or Z>=n-1:break
                a=int(X);b=int(Z);fx=X-a;fz=Z-b
                g=(h[b,a]*(1-fx)+h[b,a+1]*fx)*(1-fz)+(h[b+1,a]*(1-fx)+h[b+1,a+1]*fx)*fz
                r=y+t*px*tl
                if r>mx:break
                q=(r-g)/(t*px)
                if q<v:v=q
                if v<-soft:break
                t+=max(.8,t*.018)
            o[j,i]=min(1,max(0,(v+soft)/(2*soft)))
    return o
@njit(parallel=True,fastmath=True)
def ao(h,px,nd):
    n=h.shape[0];o=np.zeros((n,n),np.float32)
    for j in prange(n):
        for i in range(n):
            s=0.
            for k in range(nd):
                a=2*np.pi*(k+.5)/nd;c=np.cos(a);q=np.sin(a);m=0.;t=1.
                while t<220:
                    x=int(i+c*t);z=int(j+q*t)
                    if x<0 or z<0 or x>=n or z>=n:break
                    v=(h[z,x]-h[j,i])/(t*px)
                    if v>m:m=v
                    t*=1.33
                s+=1/(1+m*m)
            o[j,i]=s/nd
    return o
az,el=np.radians(CF['az']),np.radians(CF['el'])
sh=shadow(h,px,np.sin(az),-np.cos(az),np.tan(el),.05 if CF['el']<12 else .025,h.max()+5);a=ao(h,px,16)
gy,gx=np.gradient(H,L/K)
# 写真に 焼きついた 明暗を うすめる（撮影時の太陽：南東寄り 高さ約60度）
sl=np.hypot(gx,gy);nl=(np.sin(np.radians(62))+(-gx*np.sin(np.radians(140))+gy*np.cos(np.radians(140))*-1*-1)*np.cos(np.radians(62)))/np.sqrt(1+sl**2)
lin=C**2.2;k=np.clip(nl/np.sin(np.radians(62)),.45,1.5)
land=~sea;cor=[np.corrcoef(np.log(lin[land][::97].mean(-1)+.004),np.log(kk[land][::97]))[0,1] for kk in(k,)];print('明暗の相関',cor)
if cor[0]>.05:lin=lin/(k[...,None]**.8)
lin*=CF['gain']/1.0
if n=='hako':
    m=lin.mean(-1,keepdims=True);lin=m+(lin-m)*1.15;lin=lin*np.array([1.0,.97,.9])
lin=lin/(1+lin*.25)
CC=(np.clip(lin,0,1)**(1/2.2)*255).astype(np.uint8);R=4096
Image.fromarray(CC).save(f'{O}/{n}_c.webp',quality=82,method=5)
B=cv2.resize(sea.astype(np.float32),(N,N),interpolation=cv2.INTER_AREA)
Image.fromarray((np.stack([a,sh,B],-1)*255).astype(np.uint8)).resize((2048,2048),Image.BOX).save(f'{O}/{n}_l.webp',quality=88,method=5)
# 高さごとの 平均の色（がけに 使う 地層の色）
lv=np.linspace(h.min(),h.max(),257);cc=cv2.resize(lin,(N,N),interpolation=cv2.INTER_AREA);s2=cv2.resize(sl,(N,N),interpolation=cv2.INTER_AREA);st=[]
steep=s2>np.percentile(s2,70)
for i in range(256):
    m=(h>=lv[i])&(h<lv[i+1])&steep;st.append(cc[m].mean(0) if m.sum()>30 else (st[-1] if st else cc.mean((0,1))))
st=np.array(st);json.dump(dict(L=L,N=N,hmin=float(h.min()),hmax=float(h.max()),az=CF['az'],el=CF['el'],sea=CF['sea'],strata=np.round(st,4).tolist()),open(f'{O}/{n}.json','w'))
p=Image.fromarray(((cc**(1/2.2))*(.35+.65*sh[...,None])*a[...,None]*255).clip(0,255).astype(np.uint8)).resize((900,900));p.save(f'{S}/../shots/t_{n}.jpg')
for f in(f'{n}_c.webp',f'{n}_l.webp'):print(f,os.path.getsize(f'{O}/{f}')/1e6)
