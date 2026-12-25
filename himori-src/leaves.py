# 葉のまとめ絵（2048x2048、4x4マス）。葉脈・虫くい・縁の枯れ・色むらまで描く。0..1の(列,行)で参照
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,math,colorsys
from scipy.ndimage import uniform_filter
G=np.random.default_rng(3);C=1024;OUT=2048
def shape_maple(n=7,ser=1):
    th=np.radians([0,42,-42,82,-82,125,-125]);ln=[1,.88,.88,.66,.66,.34,.34];p=[]
    o=sorted(zip(th,ln));
    for i,(t,l) in enumerate(o):
        l*=G.uniform(.92,1.06);m=9
        for k in range(m+1):  # 左の縁
            u=k/m;r=.17+(l-.17)*u;w=.105*l**.5*math.sin(math.pi*min(1,u*.9+.1))**.8*(1-u*.55)*(1+.22*ser*(k%2));p.append((t-math.atan2(w,r),math.hypot(r,w)))
        for k in range(m,-1,-1):
            u=k/m;r=.17+(l-.17)*u;w=.105*l**.5*math.sin(math.pi*min(1,u*.9+.1))**.8*(1-u*.55)*(1+.22*ser*(k%2));p.append((t+math.atan2(w,r),math.hypot(r,w)))
    return [(math.sin(a)*r,math.cos(a)*r) for a,r in p],[(math.sin(t)*l*.95,math.cos(t)*l*.95) for t,l in o]
def lance(w=.13,n=14):
    L=[(-w*math.sin(math.pi*(i/n)**.7),i/n) for i in range(n+1)];return L+[(-x,y) for x,y in L[::-1]],[(0,.96)]
def oval(w=.32,n=14):
    L=[(-w*math.sin(math.pi*(i/n)**.8),i/n) for i in range(n+1)];return L+[(-x,y) for x,y in L[::-1]],[(0,.95)]+[(s*w*.8,y) for y in(.45,.65,.8) for s in(-1,1)]
class Cell:
    def __init__(s):s.a=Image.new('RGBA',(C,C),(0,0,0,0));s.n=np.zeros((C,C,3));s.n[...,2]=1
    def leaf(s,sh,x,y,sz,ang,col,fold=.5,tilt=None,vein=.25,sq=None):
        pts,vs=sh;ca,sa=math.cos(ang),math.sin(ang);sq=G.uniform(.55,1) if sq is None else sq
        T=lambda p:(x+(p[0]*sq*ca+p[1]*sa)*sz,y-(-p[0]*sq*sa+p[1]*ca)*sz)
        P=[T(p) for p in pts];mk=Image.new('L',(C,C),0);ImageDraw.Draw(mk).polygon(P,fill=255)
        x0=max(0,int(min(q[0] for q in P))-2);x1=min(C,int(max(q[0] for q in P))+3);y0=max(0,int(min(q[1] for q in P))-2);y1=min(C,int(max(q[1] for q in P))+3)
        if x1<=x0 or y1<=y0:return
        M=np.asarray(mk.crop((x0,y0,x1,y1)),float)/255;Y,X=np.mgrid[y0:y1,x0:x1];dx,dy=(X-x)/sz,-(Y-y)/sz;u=(dx*ca-dy*sa)/sq;v=dx*sa+dy*ca
        r=np.hypot(u,v);g=np.random.default_rng(int(G.integers(1e9)));nz=np.kron(g.random((M.shape[0]//24+2,M.shape[1]//24+2)),np.ones((24,24)))[:M.shape[0],:M.shape[1]]
        nz=np.asarray(Image.fromarray((nz*255).astype('uint8')).filter(ImageFilter.GaussianBlur(11)),float)/255
        c=np.array(col)[None,None]*(.82+.36*nz[...,None])*(1.08-.2*r[...,None])
        ed=np.clip((nz+r*.55-.92)*4,0,1)[...,None];c=c*(1-ed*.6)+np.array([.30,.17,.07])*ed*.6
        vi=Image.new('L',(C,C),0);d=ImageDraw.Draw(vi)
        for q in vs:d.line([T((0,.0)),T(q)],fill=255,width=max(1,int(sz*.012)))
        V=np.asarray(vi.crop((x0,y0,x1,y1)).filter(ImageFilter.GaussianBlur(.7)),float)/255;c=c+V[...,None]*vein*np.array([.5,.42,.22])
        sd=np.sign(u)*fold;t=(G.uniform(-.35,.35),G.uniform(-.35,.35)) if tilt is None else tilt;nx=sd*ca+t[0];ny=-sd*sa+t[1];n=np.stack([nx+(nz-.5)*.5,ny,np.ones_like(nx)],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)
        # 下の葉に落ちる影
        A=np.asarray(s.a,float)/255;A=A.copy();sm=np.asarray(mk.filter(ImageFilter.GaussianBlur(9)),float)/255;A[...,:3]*=(1-.42*np.roll(sm,(7,3),(0,1)))[...,None]
        R=A[y0:y1,x0:x1];m=(M>.5)[...,None];R[...,:3]=np.where(m,np.clip(c,0,1),R[...,:3]);R[...,3:]=np.maximum(R[...,3:],M[...,None]);s.a=Image.fromarray((np.clip(A,0,1)*255).astype('uint8'));N=s.n[y0:y1,x0:x1];s.n[y0:y1,x0:x1]=np.where(m,n,N)
    def line(s,pts,w,col):
        d=ImageDraw.Draw(s.a);c=tuple(int(v*255) for v in col)+(255,)
        for i in range(len(pts)-1):
            q=w*(1-i/len(pts)*.7);d.line([pts[i],pts[i+1]],fill=c,width=max(2,int(q)));r=q/2;d.ellipse([pts[i+1][0]-r,pts[i+1][1]-r,pts[i+1][0]+r,pts[i+1][1]+r],fill=c)
def hsv(h,s,v,j=.02):
    return np.array(colorsys.hsv_to_rgb((h+G.normal(0,j))%1,min(1,max(0,s+G.normal(0,.06))),min(1,max(0,v+G.normal(0,.06)))))
def maple(red):
    c=Cell();tw=[]
    for k in range(4):
        a=(k-1.5)*.42+G.normal(0,.08);p=[(C/2,C-6)]
        for i in range(9):a+=G.normal(0,.10);p.append((p[-1][0]+math.sin(a)*88,p[-1][1]-math.cos(a)*88))
        c.line(p,9,(.19,.12,.09));tw+=[(q,a) for q in p[2:]]
    G.shuffle(tw)
    for q,a in tw:
        for _ in range(2):
            t=G.normal(0,1.0)+a;h=G.choice([.0,.02,.045,.075],p=[.42,.33,.17,.08]) if red else G.choice([.2,.24,.12],p=[.5,.35,.15]);sz=G.uniform(88,138);x=min(max(q[0]+math.sin(t)*24,sz),C-sz);y=min(max(q[1]-math.cos(t)*24,sz),C-20)
            c.leaf(shape_maple(),x,y,sz,t+G.normal(0,.3),hsv(h,.88 if red else .62,.56 if red else .36),.28)
    return c
def bamboo():
    c=Cell()
    for k in range(5):
        a=(k-2)*.38;p=[(C/2,C-6)]
        for i in range(8):a+=G.normal(0,.06)+a*.03;p.append((p[-1][0]+math.sin(a)*92,p[-1][1]-math.cos(a)*92))
        c.line(p,6,(.32,.36,.14))
        for i,q in enumerate(p[2:]):
            for _ in range(4):t=a+G.normal(0,.9)+(.5 if G.random()<.5 else -.5);c.leaf(lance(G.uniform(.05,.07)),*q,G.uniform(150,235),t,hsv(.22 if G.random()<.85 else .13,.6,.40),.35,sq=1)
    return c
def cedar():
    # 枝1本ぶん：太い軸から小枝が互いちがいに出て、針の葉が毛羽立つ。先へ行くほど短い三角の形（太い指の形にすると 遠くで切り紙に見える）
    c=Cell();d=ImageDraw.Draw(c.a)
    def twig(x,y,a,L,w,dep):
        n=max(4,int(L/16));P=[(x,y)];A=[]
        for i in range(n):a+=G.normal(0,.05)+(.018 if a<0 else -.018)*(dep>0);A.append(a);P.append((P[-1][0]+math.sin(a)*L/n,P[-1][1]-math.cos(a)*L/n))
        c.line(P,w,(.17,.12,.07));tone=G.uniform(.75,1.25)
        for i in range(n):
            u=i/n;q,f=P[i],P[i+1]
            if dep and G.random()<.96:
                for s in(-1,1):
                    if dep==2 and u<.10:continue
                    l=L*((.56 if dep==2 else .44)*(1-u)**.8+.06)*G.uniform(.7,1.15)
                    if l>30 and (i%5==(0 if s<0 else 2) if dep==2 else i%4==(1 if s<0 else 3)):twig(*q,A[i]+s*G.uniform(.62,.92),l,max(2,w*.5),dep-1)
            if dep<2 or u>.6:
                for j in range(6):
                    k=j/6;px,py=q[0]+(f[0]-q[0])*k,q[1]+(f[1]-q[1])*k
                    for s in(-1,1):
                        t=A[i]+s*G.uniform(.35,.85);l=G.uniform(12,21)*(1-.35*u);v=G.uniform(.15,.30)*tone*(1+.35*u);col=hsv(G.uniform(.24,.29),.55,v) if G.random()<.95 else hsv(.08,.55,.28)
                        d.line([(px,py),(px+math.sin(t)*l,py-math.cos(t)*l)],fill=tuple(int(min(1,z)*255) for z in col)+(255,),width=5)
    for a,L,o in((-.80,.66,0),(.80,.66,0),(0,.95,0)):twig(C/2,C-4,a,C*L,9,2)
    n=np.asarray(c.a,float)[...,1]/255;gy,gx=np.gradient(n);c.n=np.stack([-gx*3,gy*3,np.ones_like(gx)],-1);c.n/=np.linalg.norm(c.n,axis=-1,keepdims=True);return c
def shrub():
    c=Cell()
    for k in range(6):
        a=(k-2.5)*.36;p=[(C/2,C-5)]
        for i in range(8):a+=G.normal(0,.1);p.append((p[-1][0]+math.sin(a)*98,p[-1][1]-math.cos(a)*98))
        c.line(p,8,(.2,.14,.09))
        for q in p[1:]:
            for _ in range(5):c.leaf(oval(G.uniform(.2,.27)),*q,G.uniform(70,125),a+G.normal(0,1.1),hsv(.26,.62,.30,.025),.3)
    return c
def fern():
    c=Cell();n=26
    for i in range(n):
        u=i/n;y=C-20-u*(C-70);w=(math.sin(math.pi*(u*.86+.13))**.8)*C*.44
        for s in(-1,1):
            m=16
            for j in range(m):
                v=j/m;x=C/2+s*(12+v*w);yy=y-v*w*.38;l=(1-v)**.7*30*(1.1-u*.5)+7
                for q in(-1,1):c_=hsv(.25,.62,.36-.08*u,.015);d=ImageDraw.Draw(c.a);d.polygon([(x-s*5,yy),(x+s*4,yy+q*l),(x+s*13,yy+q*l*.75),(x+s*11,yy)],fill=tuple(int(k*255) for k in c_)+(255,))
            c.line([(C/2,y),(C/2+s*(12+w),y-w*.38)],4,(.36,.36,.16))
    c.line([(C/2,C-4),(C/2,60)],11,(.36,.28,.13));return c
def susuki():
    c=Cell();d=ImageDraw.Draw(c.a)
    for k in range(17):
        a0=G.normal(0,.34);x,y=C/2+G.normal(0,8),C-330;a=a0*.2;p=[]
        for i in range(34):a+=(a0-a)*.09+.012*np.sign(a0);x+=math.sin(a)*21;y-=math.cos(a)*21;p.append((x,y))
        for i,(px,py) in enumerate(p):
            for _ in range(11):
                t=a0+G.normal(0,.55);l=G.uniform(16,46)*(1-i/44);v=G.uniform(.55,.86);d.line([(px,py),(px+math.sin(t)*l,py-math.cos(t)*l)],fill=(int(v*255),int(v*232),int(v*196),255),width=3)
    c.line([(C/2,C),(C/2,C-340)],11,(.62,.52,.31));return c
def grass():
    c=Cell()
    for k in range(75):
        x=C/2+G.normal(0,120);a=G.normal(0,.18);h=G.uniform(.4,1)*C*.93;p=[];y=C;b=G.normal(0,.05);n=16
        for i in range(n+1):p.append((x,y));a+=b;x+=math.sin(a)*h/n;y-=math.cos(a)*h/n
        w=G.uniform(8,15);col=hsv(.2 if G.random()<.7 else .13,.5,G.uniform(.25,.46));d=ImageDraw.Draw(c.a);L=[(q[0]-w*(1-i/n)**.7,q[1]) for i,q in enumerate(p)];Rr=[(q[0]+w*(1-i/n)**.7,q[1]) for i,q in enumerate(p)];d.polygon(L+Rr[::-1],fill=tuple(int(v*255) for v in col)+(255,))
        d.polygon(L+p[::-1],fill=tuple(int(v*255*.78) for v in col)+(255,))
    return c
def single(red,n=1):
    c=Cell()
    if n==1:c.leaf(shape_maple(),C/2,C*.56,C*.43,0,hsv(.01 if red else .07,.88,.58),.25,sq=1,tilt=(0,0));c.line([(C/2,C*.56),(C/2+30,C*.95)],12,(.42,.12,.07))
    else:
        for i in range(n):c.leaf(shape_maple(),G.uniform(130,C-130),G.uniform(130,C-130),G.uniform(80,120),G.uniform(0,6.28),hsv(G.choice([.0,.03,.07,.1]),.8,G.uniform(.25,.55)),.25)
    return c
def ivy():
    c=Cell()
    for i in range(150):x,y=G.uniform(90,C-90),G.uniform(90,C-90);c.leaf(oval(.36),x,y,G.uniform(55,95),G.uniform(0,6.28),hsv(.27,.6,.27),.3) if math.hypot(x-C/2,y-C/2)<C*.46 else 0
    return c
def run(i,j):
    global G;G=np.random.default_rng(100+i);return j[0](*j[1])
if __name__=='__main__':
    import sys
    from concurrent.futures import ProcessPoolExecutor as E
    jobs=[(maple,(1,)),(maple,(1,)),(bamboo,()),(cedar,()),(shrub,()),(fern,()),(susuki,()),(grass,()),(single,(1,)),(single,(0,)),(single,(1,26)),(ivy,()),(maple,(1,)),(bamboo,()),(shrub,()),(grass,())]
    A=np.zeros((OUT,OUT,4));N=np.zeros((OUT,OUT,3));N[...]=(.5,.5,1);S=OUT//4
    only=[int(v) for v in sys.argv[1:]] or range(len(jobs))  # 番号を付けると その升だけ描き直す（ほかは今の絵のまま）
    if sys.argv[1:]:A=np.asarray(Image.open('../himori/tex/leaf_d.webp').convert('RGBA'),float)/255;N=np.asarray(Image.open('../himori/tex/leaf_n.webp').convert('RGB'),float)/255;A,N=A.copy(),N.copy()
    with E(4) as ex:fs=[(i,ex.submit(run,i,jobs[i])) for i in only];cs=[(i,f.result()) for i,f in fs]
    for i,c in cs:
        a=np.asarray(c.a,float)/255;al=a[...,3:];pm=a[...,:3]*al
        # 透明部分に近い色を広げる（輪かくの黒ずみ防止）
        rgb=pm;w=al.copy();acc=rgb.copy();ww=w.copy()
        for k in(4,12,36,110):
            z=2*k+1;b=uniform_filter(acc,(z,z,1));bw=uniform_filter(ww,(z,z,1));f=ww<.02;acc=np.where(f,b,acc);ww=np.where(f,bw,ww)
        col=acc/np.maximum(ww,1e-4);d=lambda z:z.reshape(S,C//S,S,C//S,-1).mean((1,3))
        y,x=(i//4)*S,(i%4)*S;A[y:y+S,x:x+S,:3]=d(col);A[y:y+S,x:x+S,3:]=d(al);N[y:y+S,x:x+S]=d(c.n)*.5+.5
    Image.fromarray((np.clip(A,0,1)*255).astype('uint8')).save('../himori/tex/leaf_d.webp',quality=90,method=5,exact=True);Image.fromarray((np.clip(N,0,1)*255).astype('uint8')).save('../himori/tex/leaf_n.webp',quality=88)
