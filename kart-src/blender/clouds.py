# 積雲を 光線で たどって 描く（天球の 上半分）： python clouds.py 名前 覆い 太陽の高さ度 種  → kart/t/sky_名前.webp（R 日の当たり G 空の光 B 0 A 濃さ）
import numpy as np,sys,cv2,os,math
from numba import njit,prange
nm,cov,el,seed=sys.argv[1],float(sys.argv[2]),float(sys.argv[3]),int(sys.argv[4]);W=int(os.environ.get('W','2048'));Hh=W//4;OUT=os.path.dirname(os.path.abspath(__file__))+'/../../kart/t/'
r=np.random.default_rng(seed);n=64
def per(f):
    g=r.random((f,f,f)).astype(np.float32);x=np.arange(n)/n*f;i=x.astype(int);t=x-i;t=t*t*(3-2*t);j=(i+1)%f
    a=g[i]*(1-t[:,None,None])+g[j]*t[:,None,None];a=a[:,i]*(1-t[None,:,None])+a[:,j]*t[None,:,None];return a[:,:,i]*(1-t)+a[:,:,j]*t
def wor(f):
    p=r.random((f,f,f,3));q=np.stack(np.meshgrid(*[np.arange(n)/n*f]*3,indexing='ij'),-1);b=q.astype(int);o=np.full((n,n,n),9.)
    for dx in(-1,0,1):
        for dy in(-1,0,1):
            for dz in(-1,0,1):
                c=b+[dx,dy,dz];pp=p[c[...,0]%f,c[...,1]%f,c[...,2]%f]+c;o=np.minimum(o,((pp-q)**2).sum(-1))
    return 1-np.clip(np.sqrt(o),0,1)
A=(.6*per(4)+.3*per(8)+.1*per(16));B=(.55*wor(5)+.3*wor(10)+.15*wor(20));D=(.6*wor(8)+.4*wor(16));A,B,D=[x.astype(np.float32) for x in(A,B,D)]
cv=np.asarray(per(8),np.float32)[:, :,0]*.6+per(16)[:,:,0].astype(np.float32)*.4;cv=(cv-cv.min())/np.ptp(cv)
@njit(fastmath=True)
def s3(T,x,y,z):
    n=64;x=(x%1.)*n;y=(y%1.)*n;z=(z%1.)*n;i=int(x)%n;j=int(y)%n;k=int(z)%n;u=x-int(x);v=y-int(y);w=z-int(z);a=(i+1)%n;b=(j+1)%n;c=(k+1)%n
    return ((T[i,j,k]*(1-u)+T[a,j,k]*u)*(1-v)+(T[i,b,k]*(1-u)+T[a,b,k]*u)*v)*(1-w)+((T[i,j,c]*(1-u)+T[a,j,c]*u)*(1-v)+(T[i,b,c]*(1-u)+T[a,b,c]*u)*v)*w
@njit(fastmath=True)
def s2(T,x,y):
    n=64;x=(x%1.)*n;y=(y%1.)*n;i=int(x)%n;j=int(y)%n;u=x-int(x);v=y-int(y);a=(i+1)%n;b=(j+1)%n
    return (T[i,j]*(1-u)+T[a,j]*u)*(1-v)+(T[i,b]*(1-u)+T[a,b]*u)*v
B0,B1=1000.,4300.
@njit(fastmath=True)
def den(A,B,D,cv,x,y,z,cov,fine):
    h=(y-B0)/(B1-B0)
    if h<0 or h>1: return 0.
    c=s2(cv,x/19000,z/19000);c=(c-(1-cov))/max(cov,.05)
    if c<=0: return 0.
    c=min(1.,c*1.9);top=.25+.75*c;hh=h/top
    if hh>1: return 0.
    pr=min(1.,hh/.07)*(1-hh**2.2);b=.35*s3(A,x/5200,y/5200,z/5200)+.65*s3(B,x/3300,y/3300,z/3300);d=b-(1-.72*c*pr)
    if d<=0: return 0.
    if fine: d-=(1-s3(D,x/620,y/620,z/620))*.13*(1-min(1.,d*3))
    return max(0.,min(1.,d*5.5))
@njit(parallel=True,fastmath=True)
def rend(A,B,D,cv,W,H,cov,sx,sy,sz):
    o=np.zeros((H,W,4),np.float32)
    for j in prange(H):
        e=((H-.5-j)/H)**1.35*math.pi/2+.012
        for i in range(W):
            a=(i+.5)/W*2*math.pi;ce=math.cos(e);dx,dy,dz=ce*math.sin(a),math.sin(e),ce*math.cos(a)
            t0=B0/dy;t1=B1/dy;L=min(t1-t0,14000.);n=72 if t0<30000 else 0;st=L/72
            T=1.;lit=0.;am=0.;t=t0+st*((i*.7548776+j*.5698402)%1.);mu=dx*sx+dy*sy+dz*sz;ph=.72+.9*max(0.,mu)**10
            for q in range(n):
                x,y,z=dx*t,dy*t,dz*t;d=den(A,B,D,cv,x,y,z,cov,True)
                if d>.004:
                    s=0.
                    for k in range(1,7):
                        l=28.*k*k*.62;s+=den(A,B,D,cv,x+sx*l,y+sy*l,z+sz*l,cov,k<3)*28*k*.95
                    be=max(math.exp(-s*.0085),.74*math.exp(-s*.0016));pw=1-.55*math.exp(-d*6);al=1-math.exp(-d*st*.016);h=(y-B0)/(B1-B0)
                    lit+=T*al*be*pw*ph;am+=T*al*(.62+.6*min(1.,h*2.2));T*=1-al
                    if T<.01: break
                t+=st
            f=min(1.,max(0.,(30000-t0)/12000));al=1-T;o[j,i,0]=lit/max(al,1e-3);o[j,i,1]=am/max(al,1e-3);o[j,i,3]=al*f
    return o
e=math.radians(el);o=rend(A,B,D,cv,W,Hh,cov,0.,math.sin(e),math.cos(e));o[...,:2]=np.clip(o[...,:2],0,1.25)/1.25
al=o[...,3:];c=o[...,:3]*al
for s in(3,12): b=cv2.GaussianBlur(c,(0,0),s);w=cv2.GaussianBlur(al,(0,0),s)[...,None];c=np.where(al>.02,c,b/np.maximum(w,1e-3)*np.maximum(al,1e-3))
rgb=np.where(al>1e-3,c/np.maximum(al,1e-3),.6);im=np.clip(np.concatenate([rgb[...,[2,1,0]],al],-1)*255,0,255).astype(np.uint8)
cv2.imwrite(OUT+f'sky_{nm}.webp',im,[cv2.IMWRITE_WEBP_QUALITY,88]);np.save('/tmp/sk.npy',o)
sky=np.linspace(0,1,Hh)[:,None,None]*np.array([.9,.72,.5])+np.linspace(1,0,Hh)[:,None,None]*np.array([.75,.38,.16]);v=(rgb[...,:1]*1.05*np.array([.85,.95,1.])+rgb[...,1:2]*.33*np.array([1.,.8,.7]))*al+sky*(1-al);cv2.imwrite('/tmp/sk.jpg',np.clip(v,0,1)**(1/2.2)*255)
