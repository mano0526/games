# 雲の立体・雲のならび・海の波・森・地面の細部
import numpy as np,cv2,gzip,os
from PIL import Image
from scipy.ndimage import gaussian_filter as G
P=os.environ['PH'];O=os.environ['TEX'];rng=np.random.default_rng(3)
from scipy.spatial import cKDTree
def worley(n,c,s):
    r=np.random.default_rng(s);p=(np.stack(np.meshgrid(*[np.arange(c)]*3,indexing='ij'),-1).reshape(-1,3)+r.random((c**3,3)))/c
    q=(np.stack(np.meshgrid(*[np.arange(n)]*3,indexing='ij'),-1).reshape(-1,3)+.5)/n
    d,_=cKDTree(p%1,boxsize=1).query(q,workers=-1);return 1-np.clip(d*c/1.0,0,1).reshape(n,n,n)
def perlin(n,c,s):
    r=np.random.default_rng(s);g=r.normal(size=(c,c,c,3));g/=np.linalg.norm(g,axis=-1,keepdims=True)
    t=np.arange(n)*c/n;i=t.astype(int);f=t-i;u=f**3*(f*(f*6-15)+10);o=0
    for a in(0,1):
        for b in(0,1):
            for d in(0,1):
                gg=g[np.ix_((i+a)%c,(i+b)%c,(i+d)%c)];X,Y,Z=np.meshgrid(f-a,f-b,f-d,indexing='ij')
                w=np.einsum('i,j,k->ijk',u if a else 1-u,u if b else 1-u,u if d else 1-u);o=o+w*(gg[...,0]*X+gg[...,1]*Y+gg[...,2]*Z)
    return o
rm=lambda v,a,b,c,d:c+(v-a)/(b-a)*(d-c)
n=128;pf=sum(perlin(n,c,10+c)*a for c,a in((4,1),(8,.5),(16,.25),(32,.12)));pf=np.clip(pf/1.5+.5,0,1)
wf=.6*worley(n,6,1)+.27*worley(n,12,2)+.13*worley(n,24,3)
b=np.clip(rm(np.abs(pf*2-1)*.35+pf*.65,wf-1,1,0,1),0,1);lo,hi=np.percentile(b,(1,99.5));b=np.clip((b-lo)/(hi-lo),0,1)
m=64;d=.55*worley(m,5,4)+.3*worley(m,10,5)+.15*worley(m,20,6);d=(d-d.min())/(d.max()-d.min())
open(f'{O}/cloud.bin','wb').write(gzip.compress((b*255).astype(np.uint8).tobytes()+(d*255).astype(np.uint8).tobytes(),9))
def fbm2(n,f0,o,s,g=.5,ax=1):
    r=np.random.default_rng(s);k=np.fft.fftfreq(n)*n;kx,ky=np.meshgrid(k,k);kk=np.hypot(kx*ax,ky)
    a=np.where((kk>=f0)&(kk<f0*2**o),np.maximum(kk,1)**(-1-g),0);z=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*a).real;z=(z-z.mean())/z.std();return np.clip(z/5+.5,0,1)
w=np.stack([fbm2(1024,3,6,1,.55),fbm2(1024,2,3,2,.9),np.clip(fbm2(1024,2,7,3,.35,.18)*1.5-.35,0,1)],-1);Image.fromarray((w*255).astype(np.uint8)).save(f'{O}/weather.webp',quality=92)
# 海：風速9m/s の波。1枚 = 260m（大波）
N=1024;Lx=260.;k=np.fft.fftfreq(N,1/N)*2*np.pi/Lx;kx,ky=np.meshgrid(k,k);K=np.hypot(kx,ky)+1e-9;V=9.;l=V*V/9.81;wd=np.array((.86,.5));c=(kx*wd[0]+ky*wd[1])/K
Ph=np.exp(-1/(K*l)**2)/K**4*(np.abs(c)**2*.75+.25)*np.exp(-(K*.09)**2)*np.where(c<0,.35,1);Ph[0,0]=0
hh=np.fft.fft2(rng.normal(size=(N,N)))/N*np.sqrt(Ph);h=np.fft.ifft2(hh).real;s=1.;sx=np.fft.ifft2(hh*1j*kx).real;sy=np.fft.ifft2(hh*1j*ky).real
z=np.sqrt((sx**2+sy**2).mean());sg=.16;h*=sg/z;sx*=sg/z;sy*=sg/z
D=[np.fft.ifft2(np.fft.fft2(h)*-1j*a/K).real for a in(kx,ky)]
jx=np.gradient(D[0],Lx/N,axis=1);jy=np.gradient(D[1],Lx/N,axis=0);J=(1+jx*1.3)*(1+jy*1.3);foam=np.clip((np.percentile(J,4)-J)/.25,0,1);print('波高',h.std(),h.max(),'傾き',np.sqrt((sx**2+sy**2).mean()))
Image.fromarray((np.stack([sx/1.2+.5,sy/1.2+.5,h/6+.5],-1).clip(0,1)*255).astype(np.uint8)).save(f'{O}/sea.webp',quality=93)
Image.fromarray((G(foam,.6,mode='wrap')*255).clip(0,255).astype(np.uint8)).save(f'{O}/foam.webp',quality=80)
# 森を 真上から（樹冠を 1本ずつ 積む） 1枚=140m
N=2048;px=140/N;hf=np.zeros((N,N),np.float32);tone=np.full((N,N),.35,np.float32);r=np.random.default_rng(8)
for i in range(2600):
    x,y=r.random(2)*N;con=r.random()<.35;R=(r.uniform(1.7,2.9) if con else r.uniform(2.6,5.2))/px;H=(r.uniform(9,17) if con else r.uniform(8,14));q=int(R*1.2)
    xs=np.arange(int(x)-q,int(x)+q+1);ys=np.arange(int(y)-q,int(y)+q+1);X,Y=np.meshgrid(xs-x,ys-y);rr=np.hypot(X,Y)/R;a=np.arctan2(Y,X);p=r.random(4)*6.28
    ed=1+.13*np.sin(a*5+p[0])+.09*np.sin(a*9+p[1])+.05*np.sin(a*17+p[2]);u=rr/ed
    e=H*(1-u*.85) if con else H-4.2*u**2;e=np.where(u<1,e,-9)
    ix=np.ix_(ys%N,xs%N);old=hf[ix];m_=e>old;hf[ix]=np.where(m_,e,old);tone[ix]=np.where(m_,r.uniform(.55,1.15)*(.72 if con else 1),tone[ix])
le=fbm2(N,90,3,5,.1)-.5;hf+=le*3.2*(hf>1)+(fbm2(N,200,2,6,0)-.5)*1.6*(hf>1);g0=G(hf,1.0,mode='wrap')
ao=np.clip(1-(G(hf,14,mode='wrap')-g0)*.13,.12,1.15)*np.clip(1-(G(hf,4,mode='wrap')-g0)*.22,.3,1.2)
def nz(h,px,k=1):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))/(2*px)*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))/(2*px)*k;q=1/np.sqrt(1+gx**2+gy**2);return -gx*q,-gy*q
nx,ny=nz(g0,px,.55);lum=tone*ao*(1+.5*le);lum/=lum.mean()
out=lambda nme,A,q:Image.fromarray((np.clip(A,0,1)*255).astype(np.uint8)).save(f'{O}/{nme}.webp',quality=q,method=5)
S_=2048
# 0森 1岩肌 2ざれ岩 3草と岩 4砂 5雪：細部 rgb(平均1の 色むら/2)、法線xy＋粗さ
out('d0',np.stack([lum*.96,lum*1.0,lum*.92],-1)/2.5,80);out('e0',np.stack([nx*.5+.5,ny*.5+.5,np.full_like(nx,.92)],-1),82)
for i,f in enumerate(('rock_face_03','aerial_rocks_02','aerial_grass_rock','aerial_sand','snow_field_aerial'),1):
    rd=lambda t:np.asarray(Image.open(f'{P}/{f}_{t}.jpg').convert('RGB').resize((S_,S_),Image.LANCZOS)).astype(np.float32)/255
    c=rd('d')**2.2;c/=c.mean((0,1));bl=np.stack([G(c[...,j],160,mode='wrap') for j in range(3)],-1);c/=bl**.75;nn=rd('n');out(f'd{i}',c/2.5,80);out(f'e{i}',np.stack([nn[...,0],1-nn[...,1],rd('r')[...,0]],-1),84)
for f in sorted(os.listdir(O)):print(f,round(os.path.getsize(f'{O}/{f}')/1e6,2))
