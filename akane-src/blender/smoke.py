# 爆発・煙の流体計算（渦を強める 気体の計算）→ 8×8 の連続した絵
import numpy as np,os,sys
from numba import njit,prange
from PIL import Image
K=sys.argv[1];n=int(os.environ.get('N','104'));T=os.environ['TEX'];rng=np.random.default_rng(4 if K=='exp' else 9)
@njit(fastmath=True,inline='always')
def smp(a,x,y,z,n):
    x=min(max(x,0.),n-1.001);y=min(max(y,0.),n-1.001);z=min(max(z,0.),n-1.001);i=int(x);j=int(y);k=int(z);f=x-i;g=y-j;h=z-k
    return ((a[i,j,k]*(1-f)+a[i+1,j,k]*f)*(1-g)+(a[i,j+1,k]*(1-f)+a[i+1,j+1,k]*f)*g)*(1-h)+((a[i,j,k+1]*(1-f)+a[i+1,j,k+1]*f)*(1-g)+(a[i,j+1,k+1]*(1-f)+a[i+1,j+1,k+1]*f)*g)*h
@njit(parallel=True,fastmath=True)
def adv(a,u,v,w,dt):
    n=a.shape[0];o=np.empty_like(a)
    for i in prange(n):
        for j in range(n):
            for k in range(n):
                x=i-.5*dt*u[i,j,k];y=j-.5*dt*v[i,j,k];z=k-.5*dt*w[i,j,k]
                o[i,j,k]=smp(a,i-dt*smp(u,x,y,z,n),j-dt*smp(v,x,y,z,n),k-dt*smp(w,x,y,z,n),n)
    return o
@njit(parallel=True,fastmath=True)
def mac(a,u,v,w,dt):
    f=adv(a,u,v,w,dt);b=adv(f,u,v,w,-dt);n=a.shape[0];o=np.empty_like(a)
    for i in prange(n):
        for j in range(n):
            for k in range(n):
                q=f[i,j,k]+.5*(a[i,j,k]-b[i,j,k]);x=int(min(max(i-dt*u[i,j,k],0),n-2));y=int(min(max(j-dt*v[i,j,k],0),n-2));z=int(min(max(k-dt*w[i,j,k],0),n-2));c=a[x:x+2,y:y+2,z:z+2];o[i,j,k]=min(max(q,c.min()),c.max())
    return o
kx=np.fft.fftfreq(n)*2*np.pi;kz=np.fft.rfftfreq(n)*2*np.pi;KX,KY,KZ=np.meshgrid(kx,kx,kz,indexing='ij');K2=KX**2+KY**2+KZ**2;K2[0,0,0]=1
import scipy.fft as sf
def proj(u,v,w,div=None):
    a,b,c=[sf.rfftn(q,workers=4) for q in(u,v,w)];d=(KX*a+KY*b+KZ*c)
    if div is not None:d=d+1j*sf.rfftn(div,workers=4)
    p=d/K2;return [sf.irfftn(q-k*p,s=u.shape,workers=4).astype(np.float32) for q,k in((a,KX),(b,KY),(c,KZ))]
def vort(u,v,w,e):
    g=lambda a,x:(np.roll(a,-1,x)-np.roll(a,1,x))*.5
    X=g(w,1)-g(v,2);Y=g(u,2)-g(w,0);Z=g(v,0)-g(u,1);m=np.sqrt(X*X+Y*Y+Z*Z);a,b,c=g(m,0),g(m,1),g(m,2);l=np.sqrt(a*a+b*b+c*c)+1e-5;a/=l;b/=l;c/=l
    return u+e*(b*Z-c*Y),v+e*(c*X-a*Z),w+e*(a*Y-b*X)
@njit(parallel=True,fastmath=True)
def lit(d,dx,dy,dz,k):
    n=d.shape[0];o=np.empty_like(d)
    for i in prange(n):
        for j in range(n):
            for q in range(n):
                s=0.;x=float(i);y=float(j);z=float(q)
                for t in range(26):
                    x+=dx*2;y+=dy*2;z+=dz*2
                    if x<0 or y<0 or z<0 or x>n-2 or y>n-2 or z>n-2:break
                    s+=d[int(x),int(y),int(z)]
                o[i,j,q]=np.exp(-s*2*k)
    return o
def frame(d,f,k):
    L=lit(d,-.56,-.42,.71,k*.30);A=sum(lit(d,*q,k*.22) for q in((0,0,1.),(.8,0,.6),(-.8,0,.6),(0,-.9,.44)))/4
    a=1-np.exp(-d*k);tr=np.cumprod(np.concatenate([np.ones((n,1,n)),1-a[:,:-1]],1),1);w=tr*a;al=w.sum(1);q=np.maximum(al,.02)
    return [(w*L).sum(1)/q,(w*A).sum(1)/q,(tr*f).sum(1),al]
X,Y,Z=np.meshgrid(*[np.arange(n)-n/2]*3,indexing='ij');exp=K=='exp'
z0=lambda:np.zeros((n,n,n),np.float32);u,v,w,d,t,fu=z0(),z0(),z0(),z0(),z0(),z0()
from scipy.ndimage import gaussian_filter as G,zoom
nz=G(rng.normal(size=(n,)*3),2.2,mode='wrap');nz/=nz.std();nz2=G(rng.normal(size=(n,)*3),7,mode='wrap');nz2/=nz2.std()
src=[];pp=rng.normal(size=(12 if exp else 8,3));pp/=np.linalg.norm(pp,axis=1,keepdims=True)
for _ in range(60): # 向きを まんべんなく ちらす
    dd=pp[:,None]-pp[None];l=(dd**2).sum(-1)+1e-3;pp+=.03*(dd/l[...,None]**1.5).sum(1);pp/=np.linalg.norm(pp,axis=1,keepdims=True)
for p in pp:
    q=p*rng.uniform(.03,.10)*n;src.append((q,p,rng.uniform(.060,.105)*n*(1 if exp else .82)))
cy=-.10*n if exp else -.05*n;S0=[];steps=3;F=64;o=[]
for q,p,r in src:S0.append((np.clip(1.4-np.sqrt((X-q[0])**2+(Y-q[1])**2+(Z-cy-q[2])**2)/r+nz*.22+nz2*.15,0,1)>.35).astype(np.float32))
for fr in range(F):
    for st in range(steps):
        tt=fr+st/steps;div=None
        if tt<(5 if exp else 7):
            for m,(q,p,r) in zip(S0,src):
                if exp:fu=np.maximum(fu,m*1.6);t=np.maximum(t,m);u+=m*p[0]*1.35;v+=m*p[1]*1.35;w+=m*p[2]*1.35;d=np.maximum(d,m*.5)
                else:d=np.maximum(d,m*.9);t=np.maximum(t,m*.3);u+=m*p[0]*.17;v+=m*p[1]*.17;w+=m*p[2]*.17
        if exp:
            b=np.minimum(fu,.036*(.4+t));fu-=b;t=np.minimum(t+b*2.4,1.6);d+=b*1.05;div=-b*(5. if tt<12 else 2.2)
        w+=t*(.10 if exp else .02);u,v,w=vort(u,v,w,.42 if exp else .30);u,v,w=proj(u,v,w,div);dm=.988 if exp else .965;u*=dm;v*=dm;w*=dm
        u2,v2,w2=[adv(q,u,v,w,1.) for q in(u,v,w)];d,t,fu=[mac(q.astype(np.float32),u,v,w,1.) for q in(d,t,fu)];u,v,w=u2,v2,w2;t*=.982 if exp else .97;d*=.9975
    k=.42 if exp else .34;fl=np.clip((t-.30)*1.5,0,2)**1.6*np.clip(d+fu,0,1)*.30 if exp else d*0;o.append(frame(d.astype(np.float32),fl,k))
    if fr%16==0:print(fr,np.abs(w).max(),d.max(),flush=True)
P=256;A=np.zeros((8*P,8*P,4),np.float32);yy,xx=np.mgrid[0:P,0:P];r=np.hypot(xx-127.5,yy-127.5)/128;ed=np.clip((1-r)/.14,0,1)
for i,q in enumerate(o):
    q=[zoom(a.T[::-1],P/n,order=3) for a in q];y,x=divmod(i,8);ta=1-(max(0,i-44)/20)**2*.9;A[y*P:y*P+P,x*P:x*P+P]=np.stack([q[0],q[1],q[2]*ed,q[3]*ed*ta],-1)
M=A[...,3]>.4
for j in(0,1):A[...,j]/=np.percentile(A[...,j][M],98)
A[...,2]=np.maximum(A[...,2],0);A[...,2]/=A[...,2]+.8
I=(np.clip(A,0,1)*255).astype(np.uint8);Image.fromarray(I[...,:3]).save(f'{T}/{K}_c.webp',quality=86);Image.fromarray(I[...,3]).save(f'{T}/{K}_a.webp',quality=88)
Image.fromarray(np.concatenate([np.repeat(I[...,i:i+1],3,2) for i in(0,2,3)],1)).resize((1800,600)).save(sys.argv[2])
