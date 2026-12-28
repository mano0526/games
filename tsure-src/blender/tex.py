# 絵を まとめる：S/tx/名_d.webp（色）・名_n.webp（rg＝でこぼこ、b＝ざらつき）。python3 tex.py [名…]
import os,sys,json,glob,math;os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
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
    e=T[n]
    if e.get('skip'):continue
    Z=e.get('sz',1024)
    if e.get('g')=='cloth':
        n_=1024;y,x=np.mgrid[0:n_,0:n_]/n_;r=np.random.default_rng(4);nz=lambda s:(lambda f:(f-f.mean())/f.std())(cv2.GaussianBlur(np.pad(r.random((n_,n_)).astype('f4'),128,mode='wrap'),(0,0),s)[128:-128,128:-128]);w=np.sin(x*n_*.8)*.5+np.sin(y*n_*.8)*.5;h=w*.3+nz(2)*.4
        c=np.array([.045,.05,.36])*(1+.18*nz(60)+.07*nz(2)+.05*w)[...,None];bd=np.minimum(x,1-x);g_=np.array([.10,.32,.62])*(1+.12*nz(8))[...,None];m=((bd>.06)&(bd<.10))|((y>.86)&(y<.885)&(bd>.06));q=np.hypot((x-.5)*1.1,(y-.36)*2.9);L_=lambda cy:np.abs(np.hypot(x-.5,np.maximum(np.abs(y-cy)-.035,0)*2.6)-.12)<.022;ri=L_(.29)|L_(.42);m=m|ri;c=np.where(m[...,None],g_,c);dirt=np.clip(nz(30)*.25+(y-.6)*.9,0,.6)[...,None];c=c*(1-dirt*.6)+np.array([.10,.13,.16])*dirt*.6
        nx,ny=nor(h.astype('f4'),.9);d=c;N=np.stack([np.full_like(h,.92),ny,nx],2)
    elif e.get('g')=='ice':
        n_=1024;r=np.random.default_rng(9);nz=lambda s:(lambda f:(f-f.mean())/f.std())(cv2.GaussianBlur(np.pad(r.random((n_,n_)).astype('f4'),128,mode='wrap'),(0,0),s)[128:-128,128:-128])
        h=np.zeros((n_,n_),'f4')
        for k in range(46):# ひび：折れまがる 細い 線（9まい 分 描いて つなぎ目を なくす）
            p=r.random(2)*n_;a=r.random()*6.28;P=[p.copy()]
            for _ in range(int(r.integers(5,16))):a+=r.normal()*.38;p=p+np.array([math.cos(a),math.sin(a)])*r.uniform(16,60);P.append(p.copy())
            P=np.array(P)
            for ox in(-1,0,1):
                for oy in(-1,0,1):cv2.polylines(h,[np.int32((P+np.array([ox,oy])*n_)*8)],False,float(r.uniform(.35,1)),1 if k%4 else 2,cv2.LINE_AA,3)
        cr=h+cv2.GaussianBlur(h,(0,0),7)*1.6;bl=np.clip(nz(26)*.5+nz(7)*.25,-1.4,1.4);bb_=(nz(1.6)>2.9).astype('f4');bb_=cv2.GaussianBlur(bb_,(0,0),1.1)*2
        t=np.clip(.42+.20*bl,0,1)[...,None];c=np.array([.60,.44,.24])*(1-t)+np.array([.86,.80,.70])*t;c=c+(np.array([.92,.92,.90])-c)*np.clip(cr*.55+bb_*.4,0,.85)[...,None]
        hh=(nz(18)*1.2+nz(5)*.25-cr*.6).astype('f4');nx,ny=nor(hh,.5);d=c;N=np.stack([np.clip(.16+.30*np.clip(cr,0,1)+.10*np.clip(bl,0,1),0,1),ny,nx],2)
    elif 'g' in e:
        c,h=rope(tone=(.17,.27,.38) if e['g']=='rope' else (.05,.06,.42));nx,ny=nor(h.astype('f4'),9);d=c;N=np.stack([np.full_like(h,.85),ny,nx],2);Z=512
    else:
        if 'm' in e:b=glob.glob(f"{S}/ph/m/{e['m']}/textures/*")
        else:b=glob.glob(f"{S}/ph/t/{e['t']}/*")
        f=lambda *k:next((x for q in k for x in b if q in os.path.basename(x)),None)
        d=lin(rd(f('diff','col'))[...,:3]);nn=rd(f('nor'));ro=rd(f('rough','arm'))[...,1]
        d=cv2.resize(d,(Z,Z),interpolation=cv2.INTER_AREA);nn=cv2.resize(nn,(Z,Z),interpolation=cv2.INTER_AREA);ro=cv2.resize(ro,(Z,Z),interpolation=cv2.INTER_AREA)
        if 'm' in e and e.get('rock',1):
            u=d.reshape(-1,3);u=u[u.sum(1)>.02];m=u.mean(0);k=(ROCK/m)**.72;g=d.mean(2,keepdims=True);d=(g+(d-g)*e.get('sat',.86))*k
        if 'des' in e:g=d.mean(2,keepdims=True);d=g+(d-g)*e['des']
        if e.get('white'):g=d.mean(2,keepdims=True);d=np.clip(.62*(g/g.mean())**.55,0,.85)*np.array([.93,.97,1.0])
        if n=='snow':g0=cv2.GaussianBlur(d,(0,0),40);d=np.maximum(d,g0*.93)
        if 'gray' in e:g=d.mean(2,keepdims=True);d=np.repeat(e['gray']*(.55+.45*g/g.mean()),3,2)
        if 'k' in e:d=d*np.array(e['k'])[::-1]
        N=np.stack([np.clip(ro,0,1),nn[...,1],nn[...,2]],2)
        if e.get('leaf'):# 葉：形の外の 色を 内から のばす（ふちが 白くならないように）
            al=cv2.resize(rd(f('alpha','opacity'))[...,1],(Z,Z),interpolation=cv2.INTER_AREA);w=(al>.5).astype('f4')[...,None];q=d*w;ww=w.copy()
            for k in(3,9,27,81):
                a_=cv2.GaussianBlur(q,(0,0),k);b_=cv2.GaussianBlur(ww[...,0],(0,0),k)[...,None];h_=(ww<.5)&(b_>1e-4);q=np.where(h_,a_/np.maximum(b_,1e-4),q);ww=np.where(h_,1,ww)
            im=np.dstack([srgb(np.where(ww>.5,q,d.mean((0,1))))*255,al*255]).astype('u1');cv2.imwrite(f'{O}/{n}_d.webp',im,[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite(f'{O}/{n}_n.webp',(np.clip(N,0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,84]);print(n,'葉',os.path.getsize(f'{O}/{n}_d.webp')//1024,flush=True);continue
    cv2.imwrite(f'{O}/{n}_d.webp',(srgb(cv2.resize(d.astype('f4'),(Z,Z)))*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,84]);cv2.imwrite(f'{O}/{n}_n.webp',(np.clip(cv2.resize(N.astype('f4'),(Z,Z)),0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,86])
    print(n,os.path.getsize(f'{O}/{n}_d.webp')//1024,os.path.getsize(f'{O}/{n}_n.webp')//1024,flush=True)
