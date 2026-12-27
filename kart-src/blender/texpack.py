# 素材の絵を ゲーム用に 縮める： python texpack.py [名前,…]  → kart/t/名前_d.webp（色）・名前_n.webp（R,G＝向き B＝ざらつき A なし）・葉の板
import cv2,numpy as np,sys,os
S=os.environ.get('S','/tmp/claude-0/s/237236506202/scratchpad');PH=S+'/ph/t/';OUT=os.path.dirname(os.path.abspath(__file__))+'/../../kart/t/'
R={'asphalt_track':1024,'castle_brick_07':1024,'leafy_grass':1024,'rock_face_03':1024}
only=sys.argv[1].split(',') if len(sys.argv)>1 else None
from concurrent.futures import ThreadPoolExecutor
def one(t):
    n=R.get(t,1024);P=PH+t+'/';rs=lambda f:cv2.resize(cv2.imread(P+f),(n,n),interpolation=cv2.INTER_AREA).astype(np.float32)
    d=rs('diff.jpg');ao=rs('ao.jpg')/255 if os.path.exists(P+'ao.jpg') else 1;d=d*(1-.55*(1-ao))
    # 大きな 色むらを 弱めて くり返しを 目立たなくする
    sm=cv2.resize(d,(32,32),interpolation=cv2.INTER_AREA);lo=cv2.resize(cv2.GaussianBlur(np.tile(sm,(3,3,1)),(0,0),4.5),(3*n,3*n),interpolation=cv2.INTER_LINEAR)[n:2*n,n:2*n];d=np.clip(d/(lo+1e-3)*(lo*.35+d.mean((0,1))*.65),0,255)
    cv2.imwrite(OUT+t+'_d.webp',d,[cv2.IMWRITE_WEBP_QUALITY,84]);nr=rs('nor.jpg');ro=rs('rough.jpg')[...,1] if os.path.exists(P+'rough.jpg') else np.full((n,n),200.)
    cv2.imwrite(OUT+t+'_n.webp',np.stack([ro,nr[...,1],nr[...,2]],-1),[cv2.IMWRITE_WEBP_QUALITY,88])
L=[t for t in sorted(os.listdir(PH)) if os.path.exists(PH+t+'/diff.jpg') and (not only or t in only)]
with ThreadPoolExecutor(4) as e: list(e.map(one,L))
if not only or 'leaf' in only:
    for k in('oak','lin','fir'):
        im=cv2.imread(f'{S}/w/fol/{k}_c.png',-1).astype(np.float32);a=im[...,3:]/255;c=im[...,:3]
        # ふちの 外へ 色を のばす
        w=a.copy();f=c*a
        for s in(2,5,12): b=cv2.GaussianBlur(f,(0,0),s);bw=cv2.GaussianBlur(w[...,0],(0,0),s)[...,None];f=np.where(w>.02,f,b*.999);w=np.where(w>.02,w,bw)
        c=np.clip(f/(w+1e-4),0,255);o=np.concatenate([c,im[...,3:]],-1).astype(np.uint8);cv2.imwrite(OUT+k+'.webp',o,[cv2.IMWRITE_WEBP_QUALITY,82])
print(sum(os.path.getsize(OUT+f) for f in os.listdir(OUT))//1000,'KB',len(L))
