"""描いた絵（EXR）を ゲーム用の画像に詰める。 python bake.py 描いたフォルダ ../../assets
   明るさは 8 までを 3乗根で 8bit に。奥ほど 夕ぐれの霞を かける"""
import sys,glob,json,os
import numpy as np,OpenEXR
from PIL import Image
I,O=sys.argv[1:3]
def rd(f):
    P={}
    for p in OpenEXR.File(f'{I}/{f}',separate_channels=True).parts:
        for k,c in p.channels.items():P[k.replace('ViewLayer.','')]=c.pixels
    g=lambda c:next(P[k] for k in(f'Combined.{c}',c) if k in P);return np.stack([g(c) for c in'RGBA'],-1).astype('f4'),P.get('Depth.Z')
enc=lambda c:(np.clip(c,0,8)/8)**(1/3)*255
def save(n,a,q=88):Image.fromarray(np.clip(a+.5,0,255).astype('uint8')).save(f'{O}/{n}',quality=q,**({'method':6} if n.endswith('webp') else {'subsampling':0,'optimize':True}));print(n,a.shape,os.path.getsize(f'{O}/{n}')//1024,'KB')
def haze(c,z,A=np.array([1.05,.56,.34])):
    k=1-np.exp(-np.clip(np.minimum(z,60)-14.5,0,None)*.026);k=np.where(z>900,.10,k)[...,None];return c*(1-k)+A*k
b,z=rd('L_back_sky.exr');save('al_back.jpg',enc(haze(b[...,:3],z)),86)
def un(c):return c[...,:3]/np.maximum(c[...,3:],1e-3)
def bleed(c,a,it=24):
    """すき通った所に ふちの色を にじませる（ふちが黒くならないように）"""
    from scipy.ndimage import uniform_filter
    w=(a>.02).astype('f4')[...,None];s=c*w
    for r in(2,6,18):
        f=lambda x:uniform_filter(x.astype('f4'),(2*r+1,2*r+1,1))
        S_,W_=f(s),f(w);k=(w<.5)&(W_>1e-4);s=np.where(k,S_/np.maximum(W_,1e-4),s);w=np.where(k,1,w)
    return s
p,z=rd('L_props_sky.exr');save('al_props.webp',np.concatenate([bleed(enc(un(p)),p[...,3]),p[...,3:]*255],-1),84)
for k in('neon','fire'):
    save(f'al_back_{k}.jpg',enc(rd(f'L_back_{k}.exr')[0][...,:3]),82);save(f'al_props_{k}.jpg',enc(rd(f'L_props_{k}.exr')[0][...,:3]),80)
m=rd('L_mask.exr')[0];save('al_mask.jpg',np.clip(m[...,:3],0,1)*255,80)
# 観客：人ごとに 切り出して 1まいに ならべる
if glob.glob(f'{I}/cw/A23.exr') and glob.glob(f'{I}/cw/B23.exr'):
    PE=np.load(f'{I}/crowd.npy',allow_pickle=True);TAN,ASP,SHY=.62,.476,.0766;F={s:[rd(f'cw/{s}{k:02d}.exr')[0] for k in range(24)] for s in'AB'};h,w=F['A'][0].shape[:2];W=w/.93;H=h/.52
    cells=[];
    for i,q in enumerate(PE):
        v=q['v'].reshape(-1,3);d=v[:,1]+9;u=.5+v[:,0]/d/2/TAN;t=.5+((v[:,2]-1.35)/d/2/TAN-SHY)/ASP;x0,x1=int((u.min()-.05)*W)-3,int((u.max()-.05)*W)+4;y0,y1=int((.62-t.max())*H)-3,int((.62-t.min())*H)+4;x0,y0,x1,y1=max(0,x0),max(0,y0),min(w,x1),min(h,y1);cells.append((i,x0,y0,x1,y1))
    J=[];AW=4096;x=y=rh=0;A=np.zeros((4096,AW,4),'f4')
    for i,x0,y0,x1,y1 in sorted(cells,key=lambda c:c[2]-c[4]):
        cw,ch=x1-x0,y1-y0;fr=[]
        for k in range(24):
            if x+cw+2>AW:x=0;y+=rh+2;rh=0
            c=F['B' if i in(2,4,6) else 'A'][k][y0:y1,x0:x1];A[y:y+ch,x:x+cw]=np.concatenate([bleed(enc(un(c)),c[...,3]),c[...,3:]*255],-1);fr+=[x,y];x+=cw+2;rh=max(rh,ch)
        J.append(dict(i=i,r=[round(float(q),5) for q in(.05+x0/W,.62-y1/H,.05+x1/W,.62-y0/H)],w=cw,h=ch,z=-float(PE[i]['d']),f=fr))
    A=A[:y+rh];save('al_crowd.webp',A,80);json.dump(dict(w=AW,h=A.shape[0],p=J),open(f'{O}/al_crowd.json','w'),separators=(',',':'))
