# 材質の絵を 1枚の 縦長の 帯に まとめる： python tex.py 素材置き場 出力先 [大きさ]。 c＝色＋高さ、n＝法線xy＋粗さ＋くぼみの影
import sys,os,numpy as np,cv2
from concurrent.futures import ProcessPoolExecutor as P
from mats import MATS
S,O=sys.argv[1],sys.argv[2];Z=int(sys.argv[3]) if len(sys.argv)>3 else 1024
def rd(n,k,g=0):
    f=f'{S}/tex/{n}/{k}_2k.jpg'
    if not os.path.exists(f): return None
    a=cv2.imread(f,0 if g else 1);return cv2.resize(a,(Z,Z),interpolation=cv2.INTER_AREA).astype('f4')/255
def one(m):
    k,n,sz,ti,sa,br=m;c=rd(n,'c');c=c**2.2;l=(c@np.array([.0722,.7152,.2126],'f4'))[...,None];c=l+(c-l)*sa
    if ti: # むらは 残したまま、大きな 色の かたよりだけ とって 平均を そろえる
        lo=np.stack([cv2.blur(cv2.copyMakeBorder(c[...,i],Z//2,Z//2,Z//2,Z//2,cv2.BORDER_WRAP),(Z//3,Z//3))[Z//2:-Z//2,Z//2:-Z//2] for i in range(3)],-1)
        c=c/np.maximum(lo,.01)*(.65*lo.mean((0,1))+.35*lo);c=c/c.mean()*.25
        g=c.mean((0,1));c=c/(g/g.mean())**.6
    c=np.clip(c*br,0,1)**.5
    h=rd(n,'h',1);h=np.full((Z,Z),.5,'f4') if h is None else h;h=(h-np.percentile(h,1))/max(1e-3,np.percentile(h,99)-np.percentile(h,1));h=np.clip(h,0,1)
    N=rd(n,'n');r=rd(n,'r',1);a=rd(n,'a',1);r=np.full((Z,Z),.6,'f4') if r is None else r;a=np.ones((Z,Z),'f4') if a is None else a
    return k,(np.dstack([c,h])*255).round().astype('u1'),(np.dstack([a,N[...,1],N[...,2],r])*255).round().astype('u1') # BGRA: B=影 G=ny R=nx A=粗さ
if __name__=='__main__':
    os.makedirs(O,exist_ok=True)
    with P(4) as ex: R=list(ex.map(one,MATS))
    # 透ける絵を webp に 入れると 色が 消えるので、色と 高さを 別の絵に
    for i,(k,c,n) in enumerate(R):
        cv2.imwrite(f'{O}/{i}c.webp',c[...,:3],[1003 if 0 else cv2.IMWRITE_WEBP_QUALITY,86]);cv2.imwrite(f'{O}/{i}n.webp',n[...,:3],[cv2.IMWRITE_WEBP_QUALITY,88])
        x=np.zeros((Z,Z,3),'u1');x[...,1]=c[...,3];x[...,2]=n[...,3];cv2.imwrite(f'{O}/{i}h.webp',cv2.resize(x,(Z//2,Z//2),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_WEBP_QUALITY,84])
    print(sum(os.path.getsize(f'{O}/{f}') for f in os.listdir(O))/1e6,'MB')
