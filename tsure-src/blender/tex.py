# 絵を まとめる：S/tx/名_d.webp（色）・名_n.webp（rg＝でこぼこ、b＝ざらつき）。python3 tex.py [名…]
import os,sys,json,glob;os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np
S=os.environ['S'];T=json.load(open(os.path.dirname(os.path.abspath(__file__))+'/tex.json'));O=S+'/tx';os.makedirs(O,exist_ok=True)
def rd(f,gray=0):
    if f.endswith('.exr'):
        import OpenEXR;c=OpenEXR.File(f).channels();k=[x for x in('RGB','RGBA') if x in c]
        a=c[k[0]].pixels if k else (np.stack([c[x].pixels for x in 'RGB'],2) if 'R' in c else list(c.values())[0].pixels);a=a.astype('f4')
        return a[...,2::-1] if a.ndim==3 else a[...,None].repeat(3,2)
    a=cv2.imread(f,-1).astype('f4')
    if a.max()>2 or a.dtype==np.uint8:a/=65535. if a.max()>300 else 255.
    if a.ndim==2:a=a[...,None].repeat(3,2)
    return a[...,:3]
def lin(a):return np.where(a<.04045,a/12.92,((a+.055)/1.055)**2.4)
def srgb(a):a=np.clip(a,0,1);return np.where(a<.0031308,a*12.92,1.055*a**(1/2.4)-.055)
ROCK=np.array([.235,.262,.295]) # BGR（線形）：あたたかい 灰
def rope(n=512,tone=(.17,.27,.38)):
    y,x=np.mgrid[0:n,0:n]/n;p=(x*3+y*4)%1;h=np.sqrt(np.clip(1-(p*2-1)**2,0,1));r=np.random.default_rng(3);f=cv2.GaussianBlur(r.random((n,n)).astype('f4'),(0,0),1.2);f=(f-f.mean())/f.std();s=cv2.warpAffine(f,np.float32([[1,0,0],[0,1,0]]),(n,n));h2=h*.9+s*.05;c=np.array(tone)*(.35+.75*h[...,None])*(1+.16*s[...,None]);return c,h2
def nor(h,k):
    gx=(np.roll(h,-1,1)-np.roll(h,1,1))*k;gy=(np.roll(h,-1,0)-np.roll(h,1,0))*k;l=np.sqrt(gx*gx+gy*gy+1);return -gx/l*.5+.5,gy/l*.5+.5
for n in sys.argv[1:] or T:
    e=T[n];Z=e.get('sz',1024)
    if 'g' in e:
        c,h=rope(tone=(.17,.27,.38) if e['g']=='rope' else (.05,.06,.42));nx,ny=nor(h.astype('f4'),9);d=c;N=np.stack([np.full_like(h,.85),ny,nx],2);Z=512
    else:
        if 'm' in e:b=glob.glob(f"{S}/ph/m/{e['m']}/textures/*")
        else:b=glob.glob(f"{S}/ph/t/{e['t']}/*")
        f=lambda *k:next((x for q in k for x in b if q in os.path.basename(x)),None)
        d=lin(rd(f('diff','col'))[...,:3]);nn=rd(f('nor'));ro=rd(f('rough','arm'))[...,1]
        d=cv2.resize(d,(Z,Z),interpolation=cv2.INTER_AREA);nn=cv2.resize(nn,(Z,Z),interpolation=cv2.INTER_AREA);ro=cv2.resize(ro,(Z,Z),interpolation=cv2.INTER_AREA)
        if 'm' in e and e.get('rock',1):
            u=d.reshape(-1,3);u=u[u.sum(1)>.02];m=u.mean(0);k=(ROCK/m)**.72;g=d.mean(2,keepdims=True);d=(g+(d-g)*e.get('sat',.86))*k
        if 'gray' in e:g=d.mean(2,keepdims=True);d=np.repeat(e['gray']*(.55+.45*g/g.mean()),3,2)
        if 'k' in e:d=d*np.array(e['k'])[::-1]
        N=np.stack([np.clip(ro,0,1),nn[...,1],nn[...,2]],2)
    cv2.imwrite(f'{O}/{n}_d.webp',(srgb(cv2.resize(d.astype('f4'),(Z,Z)))*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite(f'{O}/{n}_n.webp',(np.clip(cv2.resize(N.astype('f4'),(Z,Z)),0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,86])
    print(n,os.path.getsize(f'{O}/{n}_d.webp')//1024,os.path.getsize(f'{O}/{n}_n.webp')//1024,flush=True)
