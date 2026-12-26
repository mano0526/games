# 絵の書き出し（AVIF 4:4:4）： 色 *_c、法線xy＋ざらつき *_n、高さ *_h
import cv2,sys,json,os,numpy as np; from PIL import Image; from concurrent.futures import ThreadPoolExecutor as TP
S=os.environ['TS']; HERE=os.path.dirname(os.path.abspath(__file__)); D=sys.argv[1]+'/t'; os.makedirs(D,exist_ok=True); J=json.load(open(f'{HERE}/mats.json')); PM=json.load(open(f'{S}/scene.json'))['pm']
NEW=set(filter(None,os.environ.get('NEW','').split(',')))   # NEW=名前,… なら その絵だけ 書き出す（金属の割合は 全部 はかる）
R4=('cobblestone_floor_08','concrete_floor_damaged_01','broken_brick_wall'); HT=('cobblestone_floor_08','broken_brick_wall','worn_brick_wall','concrete_floor_damaged_01','gravel_floor_02')
def sv(p,a,q,gray=False): a=np.clip(a,0,255).astype(np.uint8); Image.fromarray(a if a.ndim==2 else a[...,::-1]).save(f'{D}/{p}.avif',quality=q,speed=7,subsampling='4:2:0' if gray else '4:4:4')
def base(n):
    c=cv2.imread(f'{S}/tp/{n}_c.png',-1); m=cv2.imread(f'{S}/tp/{n}_n.png',-1)  # m: B=rough G=ny R=nx A=ao
    ao=(m[...,3:].astype(np.float32)/255)**.7; sv(f'{n}_c',c[...,:3]*ao,72 if n in R4 else 76); sv(f'{n}_n',m[...,:3],74 if n in R4 else 78)
    if n in HT: h=cv2.resize(c[...,3],(1024,1024),interpolation=cv2.INTER_AREA); sv(f'{n}_h',cv2.GaussianBlur(h,(0,0),.8),75,True)
def prop(n):
    p=PM[n]; 
    if not p['c']: return
    f=lambda k:cv2.resize(cv2.imread(p[k]),(1024,1024),interpolation=cv2.INTER_AREA) if p.get(k) and p[k]!='None' and os.path.exists(p[k]) else None
    c=f('c'); nn=f('n'); a=f('arm'); nn=np.full((1024,1024,3),(255,128,128),np.uint8) if nn is None else nn; r=a[...,1] if a is not None else np.full((1024,1024),150,np.uint8); mt=a[...,0].mean()/255 if a is not None else 0
    p['metal']=float(mt)
    if not NEW or n in NEW: sv(n+'_c',c,72); sv(n+'_n',np.dstack([r,nn[...,1],nn[...,2]]),74)
def misc():
    a=cv2.imread(f'{S}/tp/decal.png',-1); Image.fromarray(a[...,[2,1,0,3]]).save(f'{D}/decal.webp',quality=88,exact=True)
    if os.path.exists(f'{S}/tp/decal2.png'): Image.fromarray(cv2.imread(f'{S}/tp/decal2.png',-1)[...,[2,1,0,3]]).save(f'{D}/decal2.webp',quality=88,exact=True)
    if NEW: return
    for n,s in(('terlenka','cloth'),('bi_stretch','knit'),('fabric_leather_01','leather')):
        c=cv2.imread(f'{S}/tex/{n}/c_1k.jpg'); nn=cv2.imread(f'{S}/tex/{n}/n_1k.jpg'); r=cv2.imread(f'{S}/tex/{n}/r_1k.jpg',0); g=c.astype(np.float32).mean(2); g=np.clip(g/g.mean()*128,0,255); sv(s+'_d',np.dstack([g,nn[...,1],nn[...,2]]),80)   # B=明るさ G=ny R=nx
if __name__=='__main__':
    L=[n for n in sorted({v[0] for v in J.values()}) if not NEW or n in NEW]
    with TP(4) as e: list(e.map(base,L)); list(e.map(prop,PM))
    misc(); json.dump({k:v.get('metal',0) for k,v in PM.items() if v['c']},open(f'{S}/pmetal.json','w')); os.system(f'du -sh {D}; ls -laS {D} | head -12')
