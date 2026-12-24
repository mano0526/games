"""自作テクスチャ：アスファルト・路面マップ・空・落書き・看板・水の輪など。numpyとPILだけ。"""
import numpy as np, os, sys, math, random
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter, map_coordinates
import bpy
from paths import *
FD=bpy.utils.resource_path('LOCAL')+'/datafiles/fonts/'
rng=np.random.default_rng(7); random.seed(7)

def fbm(n,beta=2.0,seed=0,m=None):
    """つなぎ目のない1/f雑音（周波数空間で作る）"""
    r=np.random.default_rng(seed); m=m or n
    fy=np.fft.fftfreq(m)[:,None]*m; fx=np.fft.rfftfreq(n)[None]*n
    f=np.sqrt(fx*fx+fy*fy); f[0,0]=1
    a=(r.normal(size=f.shape)+1j*r.normal(size=f.shape))/f**(beta/2+.5); a[0,0]=0
    x=np.fft.irfft2(a,(m,n)); x-=x.mean(); return x/x.std()
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def save(n,a,g=False):
    a=np.clip(a,0,1)
    Image.fromarray((a*255+.5).astype('u1')).save(GEN+n+'.png')
def save16(n,a): Image.fromarray((np.clip(a,0,1)*65535).astype('<u2')).save(GEN+n+'.png')
def nrm(h,s):
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s; dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s
    l=np.sqrt(dx*dx+dy*dy+1); return np.dstack([-dx/l*.5+.5,dy/l*.5+.5,1/l*.5+.5])

def cells(n,k,seed):
    r=np.random.default_rng(seed); p=r.random((k,2))*n
    q=np.concatenate([p+[i*n,j*n] for i in(-1,0,1) for j in(-1,0,1)]); t=cKDTree(q)
    yy,xx=np.mgrid[0:n,0:n]; d,i=t.query(np.dstack([xx,yy]).reshape(-1,2),k=2,workers=-1)
    return d[:,0].reshape(n,n),d[:,1].reshape(n,n),(i[:,0]%k).reshape(n,n)

def asphalt(n=4096):
    # 2m四方。砕石（大小2種）＋アスファルトの膜＋細かいざらつき
    r=np.random.default_rng(3)
    d1,d2,i=cells(n,75000,1); e=(d2-d1); hv=r.random(75000)[i]
    big=ss(0,7,e)*(.45+.55*hv)
    d1,d2,j=cells(n,260000,2); s2=ss(0,4,d2-d1)*(.3+.7*r.random(260000)[j])
    lo=fbm(n,2.2,5); fi=fbm(n,.6,6)
    h=.62*big+.28*s2+.05*fi+.10*lo; h=gaussian_filter(h,.8,mode='wrap'); h=(h-h.min())/(h.max()-h.min())
    tone=r.random(75000)[i]; warm=r.normal(size=75000)[i]
    g=.040+.060*big*tone**3+.012*lo+.01*fi
    col=np.dstack([g*(1.03+.05*warm),g*(1.0+.01*warm),g*(.95-.05*warm)])
    col=np.clip(col,.008,.5)**(1/2.2)
    save('asphalt_col',col); save16('asphalt_h',h)
    save('asphalt_nor',nrm(gaussian_filter(h,1,mode='wrap'),7))

def line_noise(p,amp,step=.12):
    out=[]; 
    for (x0,y0),(x1,y1) in zip(p,p[1:]):
        L=math.hypot(x1-x0,y1-y0); k=max(2,int(L/step))
        for a in range(k): t=a/k; out.append((x0+(x1-x0)*t+random.gauss(0,amp),y0+(y1-y0)*t+random.gauss(0,amp)))
    out.append(p[-1]); return out

SZ=56.0; HW=7.0     # 路面マップの一辺(m) と 道路の半幅
def roadmap(n=8192):
    k=n/SZ; P=lambda x,y:((x+SZ/2)*k,(SZ/2-y)*k)
    W=Image.new('L',(n,n)); Y=Image.new('L',(n,n)); T=Image.new('L',(n,n)); C=Image.new('L',(n,n)); A=Image.new('L',(n,n))
    w,y,t,c,a=[ImageDraw.Draw(x) for x in(W,Y,T,C,A)]
    def rect(d,x0,y0,x1,y1,v=255): p,q=P(min(x0,x1),max(y0,y1)),P(max(x0,x1),min(y0,y1)); d.rectangle([p,q],fill=v)
    for s in(-1,1):
        for ax in(0,1):
            R=(lambda d,x0,y0,x1,y1,v=255:rect(d,x0,y0,x1,y1,v)) if ax==0 else (lambda d,x0,y0,x1,y1,v=255:rect(d,y0,x0,y1,x1,v))
            i=-HW+.45
            while i<HW-.4: R(w,i,s*8.2,i+.55,s*11.2); i+=1.12       # 横断歩道（はしご型）
            side=-s if ax==0 else s
            R(w,min(0.15*side,(HW-.3)*side),s*12.4,max(.15*side,(HW-.3)*side),s*12.95)   # 停止線
            for q in(-.16,.06): R(y,q,s*13.2,q+.10,s*SZ/2)       # 中央の黄線2本
            for l in(-1,1):
                yy=13.2
                if True:
                    R(w,l*3.5-.05,s*13.2,l*3.5+.05,s*20); yy=23
                    while yy<SZ/2: R(w,l*3.5-.05,s*yy,l*3.5+.05,s*(yy+3)); yy+=9
    # 左折矢印
    for s in(-1,1):
        x=1.75*(-s); yb=17*s
        pts=[(-.07,0),(-.07,1.5),(-.55,1.5),(-.55,1.15),(-1.05,1.62),(-.55,2.1),(-.55,1.78),(.12,1.78),(.12,0)]
        w.polygon([P(x+px*(-s),yb+(-s)*(py-1)) for px,py in pts],fill=255)
    # タールの補修線・舗装の切りはぎ
    for q in range(46):
        x0,y0=random.uniform(-26,26),random.uniform(-26,26); an=random.choice([0,math.pi/2])+random.gauss(0,.35); L=random.uniform(2,9)
        p=[(x0,y0)]
        for _ in range(5): an+=random.gauss(0,.3); p.append((p[-1][0]+math.cos(an)*L/5,p[-1][1]+math.sin(an)*L/5))
        t.line([P(*z) for z in line_noise(p,.018)],fill=random.randint(150,255),width=int(k*random.uniform(.04,.09)),joint='curve')
    for q in range(130):
        x0,y0=random.uniform(-27,27),random.uniform(-27,27); an=random.uniform(0,6.3); p=[(x0,y0)]
        for _ in range(random.randint(4,14)): an+=random.gauss(0,.55); p.append((p[-1][0]+math.cos(an)*.32,p[-1][1]+math.sin(an)*.32))
        c.line([P(*z) for z in line_noise(p,.022,.05)],fill=255,width=random.choice([1,2,2,3]))
    for (x0,y0,x1,y1) in((-6.2,-6,-3.1,2.4),(1.2,3.2,4.9,5.3),(3.7,-22,6.6,-15.5),(-3.2,14,-.6,25),(-2,-3.6,.4,-1.9)):
        rect(a,x0,y0,x1,y1,150+random.randint(0,80)); t.rectangle([P(x0,y1),P(x1,y0)],outline=200,width=int(k*.05))
    f=lambda im,b=0:np.asarray(im.filter(ImageFilter.GaussianBlur(b)) if b else im,dtype='f4')/255
    N1=fbm(n,1.3,11); N2=fbm(n,.5,12); N3=fbm(n,2.4,13)
    wear=ss(-1.5,.6,N1*.75+N2*.55+N3*.3+.55)
    yy,xx=np.mgrid[0:n,0:n].astype('f4'); X=xx/k-SZ/2; Yy=SZ/2-yy/k
    # タイヤの通り道：塗装が薄く、わだちに水
    def tr(u): return sum(np.exp(-((np.abs(u)-m)/.22)**2) for m in(1.0,2.55,4.45,6.0))
    trk=np.where(np.abs(Yy)>HW,tr(X),0)+np.where(np.abs(X)>HW,tr(Yy),0)
    inner=(np.abs(X)<HW+4)&(np.abs(Yy)<HW+4); trk=np.where(inner,.45*(tr(X)+tr(Yy)),trk)
    paint=wear*(1-.42*np.clip(trk,0,1)*ss(-1,1,N1))
    save('road_marks',np.dstack([f(W,1.2)*paint,f(Y,1.2)*paint,np.maximum(f(T,1.5),0)]))
    gut=np.exp(-((HW-np.minimum(np.abs(X),np.abs(Yy)))/.55)**2)*((np.maximum(np.abs(X),np.abs(Yy))>HW)|1)
    pud=N3*.55+fbm(n,3.0,21)*.75+.42*np.clip(trk,0,1)+.9*gut-.30*(f(A,3)>.2)-.1
    pud=gaussian_filter(pud,2)
    oil=ss(.5,2.6,fbm(n,1.8,31)+.75*np.where((np.abs(np.abs(X)-1.75)<.5)|(np.abs(np.abs(X)-5.2)<.5),1,0))
    save('road_state',np.dstack([np.clip(pud*.2+.5,0,1),f(C,.7),f(A,2)])); save('road_oil',oil)

def sky(w=4096):
    h=w//2; el=(np.pi/2-(np.arange(h)+.5)/h*np.pi)[:,None]; az=((np.arange(w)+.5)/w*2*np.pi-np.pi)[None]
    # Blenderの正距円筒：画像の中央=-Y…配置時に回して +Y に夕日を置く
    def dirs(): 
        c=np.cos(el); return c*np.cos(az),c*np.sin(az),np.sin(el)*np.ones_like(az)
    x,y,z=dirs()
    r=np.random.default_rng(5); sv=np.array([math.cos(.02),0,math.sin(.02)]); cs=np.clip(x*sv[0]+z*sv[2],-1,1)
    up=np.clip(z,0,1)
    # 日没直後：上は深い青、地平は橙〜紫。雲は低く、底だけ夕日で燃える
    top=np.array([.016,.034,.095]); mid=np.array([.085,.10,.215]); hor=np.array([1.25,.36,.10]); hor2=np.array([.24,.13,.20])
    warm=np.clip((x+.55)/1.55,0,1)**1.5
    H=hor2+(hor-hor2)*warm[...,None]; a=np.exp(-up*8.5)[...,None]; b=np.exp(-up*2.6)[...,None]
    c=top+(mid-top)*b+(H-mid*.6)*a
    c+=np.array([3.0,1.0,.26])*np.exp(-(1-cs)*22)[...,None]*.75+np.array([7,2.6,.8])*np.exp(-(1-cs)*380)[...,None]
    N=4096; f1=fbm(N,2.1,41); f2=fbm(N,1.6,42)
    def lay(f,sc,ox=0.):
        zz=np.maximum(z,.0)+.09; return map_coordinates(f,[((y/zz*sc)*N/8+N/2),((x/zz*sc+ox)*N/8)],order=1,mode='wrap')
    d=lay(f1,.55)+.30*lay(f2,1.7); dl=lay(f1,.55,.06)+.30*lay(f2,1.7,.06)
    cov=ss(-.15,1.25,d); lit=np.clip(.45+(d-dl)*1.2,0,1.5)
    under=np.array([.032,.040,.078]); glow=np.array([2.3,.50,.20])
    prox=(np.clip((x+.25)/1.25,0,1)**1.8*np.exp(-up*2.0))[...,None]
    cc=under*(1.1+.5*b)+glow*prox*lit[...,None]*.9+np.array([.16,.055,.10])*lit[...,None]*np.exp(-up*1.5)[...,None]*.55
    k=(cov*ss(-.01,.06,z))[...,None]*.88; c=c*(1-k)+cc*k
    c=np.where((z<0)[...,None],np.array([.03,.03,.035]),c).astype('f4')
    im=bpy.data.images.new('sky',w,h,float_buffer=True,alpha=False); px=np.ones((h,w,4),'f4'); px[...,:3]=c[::-1]
    im.pixels.foreach_set(px.ravel()); im.file_format='HDR'; im.filepath_raw=GEN+'sky.hdr'; im.save(); bpy.data.images.remove(im)

def font(sz,bold=True): return ImageFont.truetype(FNT[1 if bold else 0],sz)
FNT=[None,None]
def find_fonts():
    import glob
    c=glob.glob('/usr/share/fonts/**/*.ttf',recursive=True)
    b=[x for x in c if 'Bold' in x and 'Mono' not in x and 'Serif' not in x and 'Oblique' not in x and 'Italic' not in x] or c
    d=sorted(glob.glob(FD+'*')); FNT[0]=FNT[1]=(b[0] if b else [x for x in d if 'Inter' in x or 'Sans' in x][0]); print('font',FNT)

def graffiti(n=(4096,1536)):
    """落書き。スプレーの吹きむら・たれ・ふちどり・重ね描き。言葉は創作のタグ名だけ"""
    W,H=n; base=Image.new('RGBA',n,(0,0,0,0))
    def spray_text(txt,cx,cy,size,fill,edge,rot,hi=None,sk=.25):
        nonlocal base
        L=Image.new('L',n); f=font(size); x=cx; d=ImageDraw.Draw(L)
        for ch in txt:
            t=Image.new('L',(size*2,size*2)); ImageDraw.Draw(t).text((size//2,size//3),ch,font=f,fill=255,stroke_width=size//11,stroke_fill=255)
            t=t.transform(t.size,Image.AFFINE,(1,sk+random.uniform(-.12,.12),-sk*size,random.uniform(-.12,.12),random.uniform(.82,1.0),0),Image.BICUBIC).rotate(rot+random.uniform(-9,9),Image.BICUBIC)
            w=d.textlength(ch,font=f); L.paste(255,(int(x),int(cy+random.uniform(-.08,.08)*size)),t); x+=w*.86
        a=np.asarray(L,'f4')/255; a=gaussian_filter(a,size*.02)
        ny=gaussian_filter(rng.normal(size=(H,W)),60)*60*size*.10; nx=gaussian_filter(rng.normal(size=(H,W)),60)*60*size*.10
        yy,xx=np.mgrid[0:H,0:W]; a=map_coordinates(a,[yy+ny,xx+nx],order=1)
        body=ss(.42,.58,a); out=ss(.02,.16,gaussian_filter(a,size*.035)); sp=gaussian_filter(out,size*.10)
        im=np.asarray(base,'f4')/255
        def over(al,col):
            nonlocal im
            al=al[...,None]; im=np.concatenate([im[...,:3]*(1-al)+np.array(col)*al,np.maximum(im[...,3:],al)],-1)
        over(sp*.35*(rng.random((H,W))>.45),edge); over(out,edge)
        g=np.clip((yy-cy)/size-.1,0,1)[...,None]; c0,c1=[np.array(q) for q in fill]; cc=c0*(1-g)+c1*g
        al=(body*(.90+.1*np.clip(gaussian_filter(rng.normal(size=(H,W)),3)*3,-1,1)))[...,None]
        im=np.concatenate([im[...,:3]*(1-al)+cc*al,np.maximum(im[...,3:],al)],-1)
        if hi:
            e=np.clip(body-np.roll(np.roll(body,int(size*.03),0),int(size*.03),1),0,1); over(ss(.3,.8,gaussian_filter(e,1.5))*.9,hi)
        base=Image.fromarray((np.clip(im,0,1)*255).astype('u1'),'RGBA')
        dr=ImageDraw.Draw(base)
        for _ in range(9):
            px,py=random.randint(int(cx),int(min(x,W-1))),random.randint(int(cy+size*.6),int(cy+size*1.1)); py=min(py,H-2)
            if base.getpixel((min(px,W-1),py))[3]>200:
                ln=random.randint(40,260); dr.line([(px,py),(px,py+ln)],fill=tuple(int(q*255) for q in edge)+(230,),width=random.randint(3,7)); dr.ellipse([px-5,py+ln-5,px+5,py+ln+7],fill=tuple(int(q*255) for q in edge)+(230,))
    def tag(cx,cy,s,col,w):
        d=ImageDraw.Draw(base); x,y=cx,cy; pts=[]
        for i in range(60): x+=s*.05+random.gauss(0,s*.05); y=cy+math.sin(i*.95+random.random()*.6)*s*.28*random.uniform(.5,1.2); pts.append((x,y))
        from scipy.interpolate import splprep,splev
        tck,_=splprep(np.array(pts[::2]).T,s=0); q=np.array(splev(np.linspace(0,1,900),tck)).T
        for i,(a,b) in enumerate(q): r=w*(.7+.4*math.sin(i*.02)); d.ellipse([a-r,b-r,a+r,b+r],fill=col)
    tag(200,250,300,(20,20,24,225),8); tag(2500,1200,260,(190,30,35,225),9)
    spray_text('RIOT9',150,520,560,((.05,.55,.62),(.02,.18,.42)),(.02,.02,.03),2,(.9,.95,.95))
    spray_text('VEXA',2050,300,620,((.95,.45,.08),(.75,.06,.20)),(.04,.02,.05),-3,(1,.92,.75))
    spray_text('KOZ',3350,850,360,((.85,.85,.82),(.55,.57,.6)),(.05,.05,.06),4)
    tag(1500,220,240,(235,235,230,220),6); tag(3300,380,280,(25,60,160,225),8); tag(700,1330,220,(20,20,20,230),7)
    a=np.asarray(base,'f4')/255; a[...,3]*=ss(-2.4,-.6,fbm(W,1.2,51,H)*.8+fbm(W,.4,52,H)*.5); save('graffiti',a)

def sign(name,txt,size,fg,bg,sub=None,border=None,fs=.62):
    W,H=size; im=Image.new('RGB',size,bg); d=ImageDraw.Draw(im); s=int(H*fs)
    while d.textlength(txt,font=font(s))>W*.9: s=int(s*.95)
    d.text((W/2,H*(.40 if sub else .5)),txt,font=font(s),fill=fg,anchor='mm')
    if sub: 
        q=int(H*.17)
        while d.textlength(sub,font=font(q))>W*.88: q=int(q*.95)
        d.text((W/2,H*.82),sub,font=font(q),fill=fg,anchor='mm')
    if border: d.rounded_rectangle([H*.04,H*.04,W-H*.04,H*.96],H*.08,outline=border,width=max(2,int(H*.03)))
    im.save(GEN+'sign_'+name+'.png')
def signs():
    sign('mart','NITE OWL MART',(3072,420),(255,250,240),(12,92,58),border=(250,190,40))
    sign('mart2','OPEN 24 HRS   ICE   ATM   LOTTO',(3072,200),(20,30,30),(250,200,60))
    sign('gas','COASTLINE',(2048,360),(255,255,255),(190,22,28))
    sign('street1','MARLOW AVE',(1024,220),(255,255,255),(8,84,52),border=(255,255,255)); sign('street2','W 9TH ST',(1024,220),(255,255,255),(8,84,52),border=(255,255,255))
    sign('oneway','ONE WAY',(900,300),(10,10,10),(245,245,245),border=(10,10,10)); sign('pawn','PAWN & GOLD',(2048,360),(255,214,60),(26,26,34),'CASH LOANS - WE BUY ANYTHING')
    sign('laundry','LUCKY COIN LAUNDRY',(2048,340),(20,60,140),(238,240,240),'WASH  DRY  FOLD')
    sign('plate1','7KRB294',(520,260),(30,40,110),(232,234,236),'SAN LUPO'); sign('plate2','4TNX518',(520,260),(30,40,110),(232,234,236),'SAN LUPO'); sign('plate3','9DVM061',(520,260),(30,40,110),(232,234,236),'SAN LUPO')
    sign('taxi','TAXI',(512,200),(10,10,10),(255,206,40))
    # 料金表
    im=Image.new('RGB',(768,1280),(18,20,24)); d=ImageDraw.Draw(im); d.rectangle([0,0,768,330],fill=(190,22,28)); d.text((384,165),'COASTLINE',font=font(118),fill='white',anchor='mm')
    for i,(a,b) in enumerate((('REGULAR','4.29'),('PLUS','4.49'),('DIESEL','5.09'))):
        d.text((40,430+i*300),a,font=font(70),fill=(230,230,230),anchor='lm'); d.text((728,540+i*300),b,font=font(190),fill=(255,70,30) if i<2 else (60,255,90),anchor='rm')
    im.save(GEN+'sign_price.png')
    # 大型広告
    W,H=2048,1024; g=np.linspace(0,1,H)[:,None,None]; a=np.array([.98,.35,.25])*(1-g)+np.array([.35,.08,.45])*g; im=Image.fromarray((np.broadcast_to(a,(H,W,3))*255).astype('u1')); d=ImageDraw.Draw(im); d.ellipse([1250,220,1850,820],fill=(255,205,90))
    for i in range(7): d.rectangle([1200,560+i*42,1900,560+i*42+6+i*3],fill=tuple(int(q) for q in (a[min(H-1,560+i*42),0]*255)))
    d.text((110,330),'SOLANA',font=font(280),fill='white',anchor='lm'); d.text((120,570),'CITRUS SODA',font=font(130),fill=(255,230,150),anchor='lm'); d.text((120,760),'taste the last light',font=font(74),fill='white',anchor='lm'); im.save(GEN+'sign_bill.png')
def ghost(W=2048,H=1024):
    """れんが壁に残る昔の手描き広告（店名は創作）。明るさ＝塗料の色分け、アルファ＝残り具合"""
    im=Image.new('RGB',(W,H),(38,52,66)); d=ImageDraw.Draw(im); cr=(214,196,158); rd=(150,52,38)
    d.rectangle((26,26,W-26,H-26),outline=cr,width=12); d.rectangle((52,52,W-52,H-52),outline=cr,width=4)
    def tx(s,y,z,c):
        f=font(z); w=d.textlength(s,font=f)
        if w>W-190: f=font(int(z*(W-190)/w)); w=d.textlength(s,font=f)
        d.text(((W-w)/2,y),s,font=f,fill=c)
    tx('KESSLER & SONS',110,250,cr); d.rectangle((52,440,W-52,690),fill=rd); tx('HARDWARE',445,220,cr); tx('PAINT  -  TOOLS  -  ROPE',735,120,cr); tx('EST. 1931',875,84,cr)
    n=fbm(2048,1.7,77)[:H,:W]; m=fbm(2048,1.1,78)[:H,:W]; n=(n-n.mean())/n.std(); m=(m-m.mean())/m.std(); al=np.clip(.52+.20*n+.16*m,0,.9)
    Image.fromarray(np.dstack([np.asarray(im),(al*255).astype('u1')]).astype('u1'),'RGBA').save(GEN+'ghost.png')

def papers():
    for i in range(3):
        im=Image.new('RGB',(512,680),(226,220,204)); d=ImageDraw.Draw(im); random.seed(i)
        d.text((256,60),('THE LUPO POST','DAILY LEDGER','MISSING CAT')[i],font=font(52),fill=(25,25,25),anchor='mm'); d.rectangle([40,110,300,330],fill=(110,108,104))
        for y in range(110,650,13):
            for x0,x1 in((40,245),(265,470)):
                if y<340 and x0<300: x0=320; 
                if x0<x1: d.line([(x0,y),(x1-random.randint(0,30),y)],fill=(95,92,88),width=4)
        a=np.asarray(im,'f4')/255*np.clip(1+.10*fbm(512,2.2,i,680)[...,None],.6,1.1); save(f'paper{i}',a)
def leaf():
    n=512; yy,xx=np.mgrid[0:n,0:n]/n; t=1-yy; hw=.33*np.sin(np.clip(t-.06,0,1)**.8*np.pi/.94**.8)*(1+.05*np.sin(t*70)); m=(np.abs(xx-.5)<hw)|((np.abs(xx-.5)<.012)&(t<.1))
    v=np.exp(-(np.abs(xx-.5)/.008)**2)+.5*np.exp(-(np.abs(((t-np.abs(xx-.5)*.8)*11)%1-.5)/.07)**2)
    N=fbm(n,2,1); c=np.dstack([.36+.07*N,.42+.05*N,.10+.02*N])+.10*v[...,None]; save('leaf',np.dstack([c,m*1.]))
def tread():
    n=1024; yy,xx=np.mgrid[0:n,0:n]/n; h=np.ones((n,n))
    for c in(.22,.41,.59,.78): h*=ss(.012,.022,np.abs(xx-c))
    z=(yy*6+np.abs(xx-.5)*2.2)%1; h*=1-(1-ss(.05,.08,np.abs(z-.5)))*((xx<.21)|(xx>.79)|((xx>.42)&(xx<.58)))
    z2=(yy*18+xx*3)%1; h*=1-.5*(1-ss(.04,.09,np.abs(z2-.5))); save('tread',h)
if __name__=='__main__':
    find_fonts(); want=sys.argv[1:] or ['asphalt','roadmap','sky','graffiti','signs','ghost','papers','leaf','tread']
    import time
    for f in want: t=time.time(); globals()[f](); print(f,round(time.time()-t,1),flush=True)
