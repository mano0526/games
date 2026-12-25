# 共通：形づくり・雑音・書き出しの道具
import numpy as np, os, sys
OUT=os.environ.get('HARI_OUT','/tmp/hari_out'); os.makedirs(OUT,exist_ok=True)
def fnoise(n,beta=1.8,ax=1.0,ay=1.0,seed=0,lo=0,hi=1e9):
    """つなぎ目のない雑音（周波数でつくる）。ax,ay で のびる向きを変える"""
    r=np.random.default_rng(seed)
    f=np.fft.fftfreq(n)*n; fx,fy=np.meshgrid(f,f)
    k=np.sqrt((fx*ax)**2+(fy*ay)**2); k[0,0]=1
    a=k**(-beta/2*1.0); a[(k<lo)|(k>hi)]=0; a[0,0]=0
    s=np.fft.ifft2(np.fft.fft2(r.standard_normal((n,n)))*a).real
    return (s-s.mean())/s.std()
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def mix(a,b,t):
    if np.ndim(t)==2: t=t[...,None]
    return a*(1-t)+b*t
def normal(h,scale):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*.5*scale; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5*scale
    n=np.stack([-dx,dy,np.ones_like(h)],-1); n/=np.linalg.norm(n,axis=-1,keepdims=True); return n*.5+.5
def save(name,a,q=88):
    from PIL import Image
    a=np.clip(a,0,1); im=Image.fromarray((a*255+.5).astype(np.uint8)); im.save(f'{OUT}/{name}.webp',quality=q,method=4); im.save(f'{OUT}/{name}.png',compress_level=1)
def srgb(l): l=np.clip(l,0,None); return np.where(l<.0031308,l*12.92,1.055*np.maximum(l,1e-9)**(1/2.4)-.055)
def lin(c): c=np.asarray(c,float); return np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4)
# ---- 藁：まがった筒をたくさん。戻り値 verts,faces(quads),色,uv
def straws(P,D,L,R,rng,seg=5,sides=6,bend=.12,flat=None,gn=None):
    """P 中心, D 向き, L 長さ, R 太さ"""
    n=len(P); D=D/np.linalg.norm(D,axis=1,keepdims=True)
    up=np.tile([0,0,1.],(n,1)); A=np.cross(D,up); A/=np.maximum(np.linalg.norm(A,axis=1,keepdims=True),1e-6); B=np.cross(A,D)
    t=np.linspace(-.5,.5,seg+1)
    ba=rng.normal(0,bend,(n,1)); bb=rng.normal(0,bend*.6,(n,1)); kink=rng.uniform(-.4,.4,(n,1)); ka=rng.normal(0,bend*1.2,(n,1))*(rng.random((n,1))<.35)
    c=P[:,None]+D[:,None]*(t[None,:,None]*L[:,None,None])+A[:,None]*((ba*(t**2-.08)+ka*np.maximum(t-kink,0))*L[:,None])[...,None]+B[:,None]*((bb*(t**2-.08))*L[:,None])[...,None]
    ang=np.arange(sides)/sides*2*np.pi; rot=rng.uniform(0,6.28,(n,1)); fl=np.ones(n) if flat is None else flat
    ca=np.cos(ang)[None]; sa=np.sin(ang)[None]*fl[:,None]
    u=ca*np.cos(rot)-sa*np.sin(rot); v=ca*np.sin(rot)+sa*np.cos(rot)
    rr=R[:,None]*(1-.18*np.abs(t)[None]*2)
    V=c[:,:,None]+(A[:,None,None]*u[:,None,:,None]+B[:,None,None]*v[:,None,:,None])*rr[:,:,None,None]
    V=V.reshape(-1,3)
    base=(np.arange(n)*(seg+1)*sides)[:,None,None]; i=np.arange(seg)[None,:,None]; j=np.arange(sides)[None,None]; j2=(j+1)%sides
    a=base+i*sides+j; b=base+i*sides+j2
    F=np.stack([a,b,b+sides,a+sides],-1).reshape(-1,4)
    tt=np.broadcast_to(t[None,:,None],(n,seg+1,sides)).reshape(-1); aa=np.broadcast_to((np.arange(sides)/sides)[None,None],(n,seg+1,sides)).reshape(-1)
    idx=np.repeat(np.arange(n),(seg+1)*sides)
    return V,F,idx,tt,aa
