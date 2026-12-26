# 写し取り素材を ゲーム用に まとめる： *_c＝色＋(さびの割合 or 高さ)、*_n＝法線xy・ざらつき・陰
import cv2,sys,json,os,numpy as np
from concurrent.futures import ThreadPoolExecutor
S=os.environ['TS']; HERE=os.path.dirname(os.path.abspath(__file__)); O=f'{S}/tp'; os.makedirs(O,exist_ok=True); J=json.load(open(f'{HERE}/mats.json')); L={}
for k,v in J.items(): L[v[0]]=max(v[1],L.get(v[0],0))
R4=('cobblestone_floor_08','concrete_floor_damaged_01','broken_brick_wall')
def one(n):
    r='4k' if n in R4 else '2k'; rd=lambda m,f=1:cv2.imread(f'{S}/tex/{n}/{m}_{r}.jpg',f)
    c=rd('c').astype(np.float32)/255; nn=rd('n'); ro=rd('r',0); a=rd('a',0); h=rd('h',0); H,W=c.shape[:2]
    if L[n]:   # 塗った鉄：塗りの所を 灰色にそろえ、さびの割合を A へ
        l=(c**2.2); y=l.mean(2); sat=(l[...,2]-l[...,0])/(l[...,2]+.02)
        if n=='rusty_metal_04': m=np.clip((sat-.30)/.30,0,1); m=np.maximum(m,np.clip((.13-y)/.06,0,1))
        else: m=np.clip((sat-.52)/.22,0,1)
        p=y[m<.2]; med=np.median(p); g=np.clip(y/med*.62,0,1.0); g=.62+(g-.62)*.7; q=l*(1-0)*1.0; q=q*np.array([.62,.78,.95])/np.maximum(1,1) if n=='rusty_metal_sheet' else q
        o=q*m[...,None]+g[...,None]*(1-m[...,None]); c=np.clip(o,0,1)**(1/2.2); al=m*255; print(n,'さび',m.mean())
    else: al=h if h is not None else np.full((H,W),128,np.uint8); lo,hi=np.percentile(al,[1,99]); al=np.clip((al.astype(np.float32)-lo)/(hi-lo+1e-3),0,1)*255
    A=np.dstack([c*255,al]).round().clip(0,255).astype(np.uint8); cv2.imwrite(f'{O}/{n}_c.png',A); B=np.dstack([ro,nn[...,1],nn[...,2],a if a is not None else np.full((H,W),255,np.uint8)]); cv2.imwrite(f'{O}/{n}_n.png',B)
    s=cv2.resize(A,(1024,1024),interpolation=cv2.INTER_AREA); cv2.imwrite(f'{O}/{n}_1k.png',s); sc=cv2.resize(cv2.dilate(A,None) if 0 else A,(512,512),interpolation=cv2.INTER_AREA)
NW=[n for n in L if not os.environ.get('NEW') or n in os.environ['NEW'].split(',')]
with ThreadPoolExecutor(4) as e: list(e.map(one,NW))
