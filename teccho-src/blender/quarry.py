# 白根石材 第三採場：切り出した 大理石の 段々（0・3・6m）。まん中に 橋、赤い杭の 中は 発破で ふきとぶ
from map import *
import lib
from yard import concr,lowb,pend
from sig import sig
x3=np.array([1.,0,0]); y3=np.array([0,1.,0]); GRN=(.07,.22,.17)
XB,YB=31.,22.; H1,H2=3.,6.; WH=(1.10,1.19,1.40); WG=(.98,1.07,1.27); GD=(1.62,1.68,1.80); DU=(1.05,1.03,1.0)
r5=np.random.default_rng(55)
# 北の 段の ふち（x0,x1,y）。南は 点対称
EDGE=[(-31,-8,9.),(-8,12,12.),(12,31,9.)]
def nz2(x,y,s=0):
    v=0
    for k,(f,g) in enumerate(((.23,1.),(.61,.55),(1.37,.3),(3.1,.16),(6.7,.09))): v=v+g*np.sin(x*f*1.13+y*f*.71+k*2.1+s)*np.cos(y*f*1.31-x*f*.43+k*1.3+s*.7)
    return v
def face(p0,p1,z0,z1,mat='marb',tint=WH,drill=0,amp=.03,step=.5,sd=0,bat=0.,lm=True):
    """石の 切り口。進む向き p0→p1 の 右が わが 表。drill＝ならんだ 穴の あと"""
    p0=np.array([*p0,0.]); p1=np.array([*p1,0.]); L=np.linalg.norm(p1-p0); u=(p1-p0)/L; n=np.cross(u,z3); H=z1-z0; nu=max(2,int(L/(.075 if drill else step))+1); nv=max(2,int(H/(.75 if drill else step))+1); a=np.linspace(0,L,nu); b=np.linspace(0,H,nv); A,B=np.meshgrid(a,b)
    d=amp*nz2(A*1.7+p0[0],B*2.+p0[1],sd)
    if drill: d=d-.035*(np.abs(((A+.0)/.30)%1-.5)<.14)*(B>H*.0); d[-1]-=.03
    d=np.where((B>H-1e-6),np.minimum(d,0)-.02,d); d[:,0]*=0; d[:,-1]*=0
    P=p0+u*A[...,None]+z3*(z0+B)[...,None]+n*(d-bat*B)[...,None]; q=1+.10*nz2(A*.6+p0[0]*3,B*.9+sd); E=np.where(B>H-1e-6,.5,.1); patch(mat,P,np.stack([A+p0[0]*.37+sd,B+z0+sd*.7],-1),np.asarray(tint)*np.clip(q,.72,1.2)[...,None] if 0 else tuple(np.asarray(tint)*r5.uniform(.92,1.04)),E,lm=(L,H) if lm else None)
def flat(x0,x1,y0,y1,z,mat='marb',tint=WG,st=1.2,amp=0.,lm=True,sd=0):
    X,Y=np.meshgrid(np.linspace(x0,x1,max(2,int((x1-x0)/st)+1)),np.linspace(y0,y1,max(2,int((y1-y0)/st)+1))); Z=z+amp*nz2(X*2,Y*2,sd); patch(mat,np.stack([X,Y,Z],-1),np.stack([X+sd,Y],-1),tint,0,np.broadcast_to(z3,(*X.shape,3)) if amp==0 else None,(x1-x0,y1-y0) if lm else None)
def mblk(x,y,z,w,d,h,a=0,drill=1,no=None,col=True):      # 切り出した 石。まわりに 穴の あと
    with at(T(x,y,z,a)):
        c=[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)]; t=WH if r5.random()<.7 else (1.0,1.05,1.16); sd=r5.uniform(0,40); k=int(r5.integers(0,4))
        for i in range(4): face(c[i],c[(i+1)%4],0,h,drill=drill and (i+k)%4<2,amp=.014,step=.6,sd=sd+i*3,tint=t)
        X,Y=np.meshgrid(np.array([-w/2,-w/2+.03,*np.linspace(-w/2,w/2,max(3,int(w/.6)+1))[1:-1],w/2-.03,w/2]),np.array([-d/2,-d/2+.03,*np.linspace(-d/2,d/2,max(3,int(d/.6)+1))[1:-1],d/2-.03,d/2])); Z=h-.022*((np.abs(X)>w/2-.02)|(np.abs(Y)>d/2-.02)); X=X*(1-.02/w*2*((np.abs(X)>w/2-.02))); patch('marb',np.stack([X,Y,Z],-1),np.stack([X+sd,Y+sd],-1),t,np.where(Z<h-.01,.6,.05),None,(w,d))
        if no: sig(f'k{no}',(w*.22,-d/2-.02,h*.55),x3,z3,min(.6,h*.5),min(.6,h*.5),.006,(.75,.10,.06)); sig(f'k{no}',(-w*.22,d/2+.02,h*.55),-x3,z3,min(.6,h*.5),min(.6,h*.5),.006,(.75,.10,.06))
        col and solid((0,0,h/2),(w,d,h))
    if z<.01 or abs(z-H1)<.01:      # 枕木の 上に のっている
        with at(T(x,y,z,a)): pass
import itertools
_V=nrm(np.array([v for v in itertools.product((-1,0,1),repeat=3) if any(v)],float))
def chunk(x,y,z,s,flatz=.7):      # 割れた 石：でこぼこの かたまり
    from scipy.spatial import ConvexHull
    V=_V[r5.permutation(26)[:11]]*r5.uniform(.7,1.05,(11,1))*np.array([1,r5.uniform(.6,1),flatz*r5.uniform(.7,1)])*s; h=ConvexHull(V); F=[]
    for t,e in zip(h.simplices,h.equations): a,b,c=V[t]; F.append(t if np.dot(np.cross(b-a,c-a),e[:3])>0 else t[::-1])
    a=r5.uniform(0,6.28); R=np.array([[math.cos(a),-math.sin(a),0],[math.sin(a),math.cos(a),0],[0,0,1]]); V=V@R.T; F=np.array(F); P=V[F].reshape(-1,3); fn=nrm(np.cross(P[1::3]-P[0::3],P[2::3]-P[0::3])).repeat(3,0); up=np.abs(fn[:,2:])>.6; U=np.where(up,P[:,:2],np.c_[P[:,0]+P[:,1],P[:,2]])+x
    mesh('marb',P+np.array([x,y,z+s*flatz*.35]),np.arange(len(P)).reshape(-1,3),U,tuple(np.array(WH)*r5.uniform(.72,1.02)),.05,fn)
def heap(x,y,z,R,h,n=46):      # ずり山：かくれられる
    for _ in range(n): a=r5.uniform(0,6.28); q=R*r5.random()**.6; s=r5.uniform(.12,.42)*(1.25-q/R*.7); chunk(x+math.cos(a)*q,y+math.sin(a)*q*.8,z+h*(1-(q/R)**1.4)*.72-.05,s)
    X,Y=np.meshgrid(np.linspace(-1,1,11),np.linspace(-1,1,11)); q=np.hypot(X,Y).clip(0,1); patch('rub',np.stack([x+X*R*1.12,y+Y*R*.92,z-.02+h*.8*(1-q**1.5)],-1),np.stack([X*R,Y*R],-1),(1.35,1.36,1.38),0,None,(2*R,2*R)); solid((x,y,z+h*.46),(R*1.35,R*1.0,h*.92)); solid((x,y,z+.18),(R*1.95,R*1.52,.36))
def litter(x0,x1,y0,y1,z,n,s0=.03,s1=.14):
    for _ in range(n): chunk(r5.uniform(x0,x1),r5.uniform(y0,y1),z-.02,r5.uniform(s0,s1)**1.)
def both(f):      # 点対称に 2つ
    f(); 
    with at(T(0,0,0,math.pi)): f()
GH=2.6      # 坑道の 天井
VD=[(-25.2,-22.6,8.92,17.8),(-25.2,-13.,15.,17.8),(-13.,2.4,13.6,20.7),(-1.1,1.1,11.92,13.6),(2.4,14.,17.9,20.5),(14.,26.6,12.4,20.5),(26.6,30.4,14.8,17.4),(28.2,30.4,8.92,17.4)]      # 口・通路・広間（北がわ。南は 点対称）
PL=[(-10.6,-8.6,15.4,17.6),(-3.4,-1.2,15.6,17.8),(17.,19.2,15.2,17.4),(23.,25.,14.4,16.6)]      # 切り残した 柱
HL=[(-8.4,-6.,18.3,20.3),(19.8,22.,12.6,14.7)]      # 天井の 穴
OPN=[(-25.2,-22.6),(-1.1,1.1),(28.2,30.4)]
rg=np.random.default_rng(77)
def inr(x,y,R): return any(a<x<b and c<y<d for a,b,c,d in R)
def void(x,y): return inr(x,y,VD) and not inr(x,y,PL)
def front(x): return next(y for a,b,y in EDGE if a<=x<=b)
def cells(y1):
    X=sorted({-31.,31.,-8.,12.,*[q for R in VD+PL+HL for q in R[:2]]}); Y=sorted({9.,12.,y1,*[q for R in VD+PL+HL for q in R[2:]]}); return X,Y
def rects(X,Y,on):      # ますを 大きい 四角に まとめる
    G=[[on((a+b)/2,(c+d)/2) for c,d in zip(Y,Y[1:])] for a,b in zip(X,X[1:])]; O=[]
    for j in range(len(Y)-1):
        i=0
        while i<len(X)-1:
            if not G[i][j]: i+=1; continue
            k=i
            while k<len(X)-1 and G[k][j]: k+=1
            m=j+1
            while m<len(Y)-1 and all(G[q][m] for q in range(i,k)): m+=1
            for q in range(i,k):
                for w in range(j,m): G[q][w]=False
            O.append((X[i],X[k],Y[j],Y[m])); i=k
    return O
def rock():      # 当たり：坑道の まわりの 石と、天井の 板
    X,Y=cells(YB+1.); Y=[y for y in Y if y in(9.,12.) or y>12.1]
    for a,b,c,d in rects(X,Y,lambda x,y:y>front(x) and not void(x,y)): solid(((a+b)/2,(c+d)/2,H1/2),(b-a,d-c,H1))
    for a,b,c,d in rects(X,Y,lambda x,y:y>front(x) and void(x,y) and not inr(x,y,HL)): solid(((a+b)/2,(c+d)/2,(H1+GH)/2),(b-a,d-c,H1-GH))
def gallery():
    X,Y=cells(YB+1.); V=lambda x,y:void(x,y); out=lambda x,y:y<front(x)-.09
    xc=[(a+b)/2 for a,b in zip(X,X[1:])]; yc=[(a+b)/2 for a,b in zip(Y,Y[1:])]; W=[]
    for i in range(1,len(X)-1):
        for s in(1,-1):      # s=1：右が あいている
            run=None
            for j,y in enumerate(yc+[None]):
                ok=y is not None and V(xc[i] if s>0 else xc[i-1],y) and not V(xc[i-1] if s>0 else xc[i],y) and not out(xc[i-1] if s>0 else xc[i],y+.001 if y>9.5 else 99)
                if ok and run is None: run=Y[j]
                if not ok and run is not None: W.append(((X[i],run),(X[i],Y[j])) if s>0 else ((X[i],Y[j]),(X[i],run))); run=None
    for j in range(1,len(Y)-1):
        for s in(1,-1):
            run=None
            for i,x in enumerate(xc+[None]):
                a_,b_=(yc[j],yc[j-1]) if s>0 else (yc[j-1],yc[j]); ok=x is not None and V(x,a_) and not V(x,b_) and not out(x,b_)
                if ok and run is None: run=X[i]
                if not ok and run is not None: W.append(((X[i],Y[j]),(run,Y[j])) if s>0 else ((run,Y[j]),(X[i],Y[j]))); run=None
    for k,(p,q) in enumerate(W):      # 少し 前へ 出す（でこぼこの へこみから むこうが 見えないように）
        u=nrm(np.subtract(q,p).astype(float)); n=np.array([u[1],-u[0]])*.075; e=u*(.075 if 1 else 0); p,q=p-e+n,q+e+n; face(tuple(p),tuple(q),-.03,GH+.03,'marb',tuple(np.array(WH)*rg.uniform(.80,.92)),drill=k%3==0,amp=.018,step=.5,sd=k*2.3)
    F=rects(X,Y,V)
    for k,(a,b,c,d) in enumerate(F): flat(a,b,c,d,.004,'dirt',(1.15,1.2,1.3),1.0,sd=k)
    for k,(a,b,c,d) in enumerate(rects(X,Y,lambda x,y:V(x,y) and not inr(x,y,HL))): pan((a,c,GH),(1,0,0),(0,1,0),b-a,d-c,'marb',tuple(np.array(WG)*.82),(0,0,-1),(),1.0)
    for a,b,c,d in HL:      # 穴の ふち
        for p,q in(((a,c),(a,d)),((b,d),(b,c)),((a,d),(b,d)),((b,c),(a,c))): face(p,q,GH,H1,amp=0,step=.6,tint=WH)
    a,b,c,d=HL[0]; rungs((-7.2,d),(0,-1),0,H1); climb((-7.2,d-.45,0),(-7.2,d+.45,H1)); railing((a-.1,c-.1,H1),(a-.1,d+.1,H1)); railing((b+.1,c-.1,H1),(b+.1,d+.1,H1))
    a,b,c,d=HL[1]; mblk(20.9,13.9,0,1.9,1.5,1.45,0,1); railing((a-.1,c-.1,H1),(a-.1,d+.1,H1)); railing((a-.1,d+.1,H1),(b+.1,d+.1,H1))
    mblk(-4.9,14.5,0,1.9,1.2,1.1,.02,0); mblk(-11.6,19.5,0,1.5,1.7,1.5,0,1); mblk(-.4,19.4,0,2.4,1.5,1.1,.03,1); mblk(15.4,13.6,0,1.7,1.6,1.5,0,0); mblk(20.6,19.2,0,2.6,1.4,1.1,-.03,1); mblk(7.8,20.0,0,1.8,.7,1.1,0,0); mblk(-18.6,15.35,0,1.8,.7,1.1,0,0)
    for x,y in((-23.9,12.4),(-20.,16.4),(-15.4,16.4),(5.2,19.2),(10.8,19.2),(28.4,16.1),(29.3,12.4)): box((x,y,GH-.05),(.12,1.0,.09) if abs(x)>22 and y<14 else (1.0,.12,.09),'steel',DK,.008,lm=False); box((x,y,GH-.105),(.08,.94,.02) if abs(x)>22 and y<14 else (.94,.08,.02),'lampw',(2.2,2.35,2.5),.003,lm=False)
    for x,y in((-5.2,17.),(20.8,17.9)): glamp(x,y,GH,620)
    t=[(-23.2,9.2),(-23.2,15.4),(-13.2,15.4),(-9.6,18.2),(-4.8,18.6),(2.6,20.),(14.,20.),(20.4,17.9),(26.6,17.),(30.,17.),(30.,9.2)]      # 灯りの 線
    for p,q in zip(t,t[1:]): n=max(1,int(np.hypot(q[0]-p[0],q[1]-p[1])/2.6)); P=[np.array([p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n,GH-.03]) for k in range(n+1)]; [tube(catenary(u,v,.07,6),.008,'black',(.04,.04,.04),5) for u,v in zip(P,P[1:])]
    for a,b,c,d in VD:
        for _ in range(int((b-a)*(d-c)*1.5)):
            x,y=rg.uniform(a,b),rg.uniform(c,d); e=min(x-a,b-x,y-c,d-y)
            if e<.45 and void(x,y) and y>9.4: chunk(x,y,-.02,rg.uniform(.03,.13))
def glamp(x,y,z,e):      # 坑道の 灯り：白っぽい 作業灯
    K=[1.,.80,.56]; lamp(x,y,z-.40,0,.02,-1,K,e,84,'hang'); seg((x,y,z),(x,y,z-.2),.008,'black',(.02,.02,.02),6); tube([(x,y,z-.18),(x,y,z-.22),(x,y,z-.32)],[.03,.10,.21],'steel',(.12,.17,.15),22); tube([(x,y,z-.25),(x,y,z-.32),(x,y,z-.36)],[.035,.055,.02],'lampw',K,12)
def cut(p,q,ops):      # 口を 除いた のこり
    O=[(p,q)]
    for a,b in ops: O=[w for u,v in O for w in((u,min(v,a)),(max(u,b),v)) if w[1]-w[0]>.02]
    return O
def benches():
    e=EDGE
    for i,(a,b,y) in enumerate(e):      # 段の 切り口：4〜7m ごとに 少しずつ ずれる
        xs=[a]; 
        while xs[-1]<b-7: xs.append(xs[-1]+r5.uniform(3.6,6.2))
        xs.append(b); of=[r5.uniform(-.07,.07) for _ in xs[1:]]
        for j,(p,q) in enumerate(zip(xs[:-1],xs[1:])): o=of[j]; [face((u,y-o),(v,y-o),0,H1,drill=j%2,sd=j*5+i) for u,v in cut(p,q,OPN)]; [face((max(p,u),y-o),(min(q,v),y-o),GH,H1,amp=0,sd=j*5+i) for u,v in OPN if min(q,v)-max(p,u)>.02]; j and face(*(((p,y-of[j-1]),(p,y-o)) if of[j-1]>o and 0 else ((p,y-min(o,of[j-1])),(p,y-max(o,of[j-1])))),0,H1,step=.5,amp=0)
        flat(a,b,y-.02,y+1.5,H1,sd=i*7); pan((a,y+1.5,H1),(1,0,0),(0,1,0),b-a,YB-y-1.5,'dirt',GD,(0,0,1),[(u-a,v-a,c-y-1.5,d-y-1.5) for u,v,c,d in HL if a<u<b],1.4)
        f=.5
    rock(); gallery(); face((-8,9),(-8,12),0,H1,amp=.02,sd=3)
    X=[(12,12),(12,9)]; face(X[0],X[1],0,H1,amp=.02,sd=4)
    # 上の 段（6m）
    face((-31,15.6),(-17,15.6),H1,H2,drill=1,sd=9); face((-17,15.6),(-17,YB),H1,H2,sd=11); solid((-24,(15.6+YB+1)/2,H1+(H2-H1)/2),(14,YB+1-15.6,H2-H1)); flat(-31,-17,15.58,YB,H2,sd=31)
    stairs((-12.3,20.4,H1),(-16.95,20.4,H2),1.3); mblk(-18.4,14.75,H1,2.6,1.7,1.5,0)      # 階段／石を ふみ台に よじのぼる
    railing((-17.1,15.75,H2),(-17.1,19.6,H2)); mblk(-24.,16.3,H2,2.8,.9,1.0,0,0)
    # 下から 段へ：土の 坂・階段・はしご・ふみ石
    a,b,w=12.4,23.4,3.3; y=9-w/2; X,V=np.meshgrid(np.linspace(a,b,14),np.linspace(y-w/2,y+w/2,6)); Z=(X-a)/(b-a)*H1; patch('dirt',np.stack([X,V,Z+.012*nz2(X*3,V*3)],-1),np.stack([X,V],-1),GD,0,None,(b-a,w)); ramp((a,y,0),(b,y,H1),w)
    A=np.array([[(x,y-w/2,(x-a)/(b-a)*H1*t) for x in np.linspace(a,b,14)] for t in np.linspace(0,1,4)]); patch('marb',A,A[...,[0,2]],WG,0,np.broadcast_to(-y3,A.shape),(b-a,H1*.7))
    face((b,y-w/2),(27.6,y-w/2),0,H1,drill=1,sd=21); face((27.6,y-w/2),(27.6,9),0,H1,sd=22); flat(b,27.6,y-w/2,9.05,H1,sd=40); solid(((b+27.6)/2,y,H1/2),(27.6-b,w,H1)); [chunk(x,y-w/2+r5.uniform(-.05,.25),(x-a)/(b-a)*H1,r5.uniform(.12,.26)) for x in np.arange(a+1.2,b,.62)]
    stairs((-1.6,11.15,0),(-6.6,11.15,H1),1.4); box((-7.32,11.15,H1-.03),(1.4,1.6,.06),'plate',(1,1,1),.005); solid((-7.35,11.15,H1-.05),(1.45,1.7,.1))
    rungs((-27.4,9.),(0,-1),0,H1); climb((-27.4,8.55,0),(-27.4,9.45,H1)); mblk(-20.4,8.05,0,2.8,1.8,1.5,0,1,2)
    for u,v in((-30.9,-28.1),(-26.7,-22.),(-18.8,-14.)): railing((u,9.2,H1),(v,9.2,H1))
    # 段の 上の 石
    mblk(-10.6,14.6,H1,2.9,1.6,1.5,.04,1,3); mblk(-3.2,17.6,H1,2.7,1.7,1.5,-.05,1,1); mblk(5.4,14.2,H1,2.8,1.5,1.1,.03,0); mblk(9.6,18.8,H1,2.8,1.7,1.6,.1,1,5); mblk(9.7,18.8,H1+1.6,2.2,1.5,1.2,-.04,0); mblk(17.2,12.6,H1,2.6,1.6,1.5,1.5,1,4); mblk(27.4,16.4,H1,2.9,1.8,1.5,.02,1); mblk(27.3,18.6,H1,2.9,1.8,1.5,-.03,1,6)
    heap(1.6,20.4,H1,1.9,1.1); heap(21.4,20.6,H1,2.1,1.3)
    # 下の 石：通り道を 3本に 分ける
    mblk(-20.6,1.2,0,1.8,3.6,2.4,0,1,7); mblk(-14.2,4.6,0,3.,1.7,1.5,.05,1,4); mblk(-12.6,-2.4,0,1.7,2.9,1.5,.06,1); mblk(-8.3,3.4,0,1.7,2.8,1.1,-.04,0); mblk(-15.6,-6.6,0,2.8,1.6,1.5,-.03,1,8); mblk(-24.8,5.4,0,2.8,1.7,1.5,.1,1); mblk(-25.6,-4.4,0,1.7,2.9,1.5,.02,0)
    heap(-9.6,-6.6,0,1.7,1.05,38)
    for i,(a_,b_,y_) in enumerate(EDGE): litter(a_+.2,b_-.2,y_-1.2,y_-.1,0,int((b_-a_)*3.0)); litter(a_,b_,y_-3.4,y_-.6,0,int((b_-a_)*1.2),.02,.07)
    litter(-30,30,14,21.8,H1,90,.03,.12); litter(-30.5,-17.5,16,21.8,H2,26,.03,.12)
def center():      # まん中：2つの 大きな 石と、その上を わたる 橋
    for s in(-1,1):
        with at(T(0,0,0,0 if s>0 else math.pi)):
            mblk(2.75,1.75,0,2.3,3.4,1.55,0,1,1); mblk(2.75,1.75,1.55,2.3,3.4,H1-1.55,0,1); mblk(2.75,-1.75,0,2.3,3.4,1.5,0,1)      # 半分は ひくい：よじのぼって 上へ
            for y0,y1 in((3.5,12.1),):
                for q in(-.62,.62): ibeam((q,y0-3.6,H1-.16),(q,y1,H1-.16),.12,.20,'steel',(.42,.36,.22))
                n=int((y1-y0+3.5)/.24)
                for i in range(n): box((r5.uniform(-.02,.02),(i+.5)*.24,H1-.03),(1.72,.225,.05),'plank',tuple(np.array((.95,.9,.82))*r5.uniform(.7,1.05)),.006,yaw=r5.uniform(-.01,.01),lm=False)
                solid((0,y1/2,H1-.06),(1.7,y1,.12))
                railing((.84,3.6,H1),(.84,12.,H1)); railing((-.84,.1,H1),(-.84,12.,H1))
            for y in(6.6,): 
                for q in(-.7,.7): seg((q,y,0),(q*.95,y,H1-.2),.055,'steel',(.42,.36,.22),10); solid((q,y,1.4),(.14,.14,2.8))
                bar((-.8,y,H1-.32),(.8,y,H1-.32),.12,.12,'steel',(.42,.36,.22)); seg((-.7,y,.3),(.7,y,2.5),.02,'steel',DK,6)
            box((1.22,1.75,H1-.03),(.9,3.2,.05),'plank',(.8,.76,.7),.01,lm=False); solid((1.24,1.75,H1-.05),(.9,3.3,.1))
def saw(x,y,a):      # ワイヤーソー：石を 切る 機械
    Y=(.86,.55,.05)
    with at(T(x,y,0,a)):
        for q in(-.45,.45): bar((-2.2,q,.07),(2.2,q,.07),.08,.14,'steel',DK)
        for q in np.arange(-2.,2.1,.5): bar((q,-.62,.02),(q,.62,.02),.16,.05,'plank',(.5,.45,.4))
        box((-.2,0,.62),(1.5,.8,.85),'paint',Y,.03,lm=False,step=.6); box((-.95,0,.95),(.5,.55,.5),'paint',(.25,.27,.28),.02,lm=False); [box((-.2+k*.16,-.41,.6),(.05,.02,.5),'black',(.03,.03,.03),.004,lm=False) for k in range(-3,4)]
        for r,w,cx,cz in((.42,.10,.85,.98),(.20,.08,1.75,.62)):
            t=np.linspace(0,2*math.pi,25); tube([(cx+math.cos(q)*r,.0,cz+math.sin(q)*r) for q in t],.035,'steel',(.4,.4,.4),8); [seg((cx,0,cz),(cx+math.cos(q)*r,0,cz+math.sin(q)*r),.018,'steel',(.4,.4,.4),6) for q in t[:-1:4]]; seg((cx,-.12,cz),(cx,.12,cz),.05,'steel',DK,10); bar((cx,.1,0),(cx,.1,cz),.07,.07,'steel',Y)
        tube([(.85,0,1.41),(2.2,.02,1.2),(3.6,.05,.95),(4.4,.05,.3)],.009,'black',(.05,.05,.05),6); tube([(.85,0,.55),(2.4,.0,.42),(4.4,.05,.12)],.009,'black',(.05,.05,.05),6); solid((-.1,0,.6),(2.3,.95,1.2))
def derrick(x,y):      # 三脚の 起重機
    K=(1,1,1)
    with at(T(x,y,H1)):
        mblk(0,0,0,2.2,2.2,1.0,0,0); lattice((0,0,1.),(0,0,12.),.7,.5,22); 
        for dx,dy in((6.2,3.9),(-5.6,4.2)): lattice((dx,dy,.1),(0,0,11.6),.4,.3,16); box((dx,dy,.2),(.9,.9,.4),'conw',(.9,.9,.9),.02); solid((dx,dy,.5),(.7,.7,1.4)); solid((dx*.88,dy*.88,1.6),(.5,.5,1.4))
        e=np.array([-9.5,-10.6,10.6]); lattice((0,0,1.7),e,.6,.35,24); [tube(catenary(a_,b_,.12,9),.014,'black',(.04,.04,.04),6) for a_,b_ in(((0,0,12.),e),((.2,0,12.),e-z3*.3),((0,0,11.8),e*.62+np.array([0,0,1.7*.38])))]
        for q in(-.06,.06): seg(e+x3*q,(e[0]+q,e[1],3.2),.011,'black',(.04,.04,.04),6)
        box((e[0],e[1],3.05),(.26,.16,.42),'paint',(.8,.5,.05),.03,lm=False); t=np.linspace(-.5,3.8,12); tube([(e[0]+math.cos(q)*.11,e[1],2.72+math.sin(q)*.11) for q in t],.03,'steel',DK,8)
def tier(line,z0,z1,setb,lv,drill,seed,skip=()):      # 1段の 崖：line＝(p,q) の ならび（p→q の 右が 表）。となりとの ずれは ぴったり ふさぐ
    O=[r5.uniform(-.16,.16)*(1+lv*.8) for _ in line]; n0=None
    for j,(p,q) in enumerate(line):
        if j in skip: continue
        p,q=np.array(p,float),np.array(q,float); u=(q-p)/np.linalg.norm(q-p); n=np.array([u[1],-u[0]]); o=O[j]; m='cliff' if r5.random()<.22+.22*lv else 'marb'; zt=z1+(r5.uniform(-.7,.9) if lv==2 else 0)
        face(p+n*o,q+n*o,z0,zt,m,WH if m=='marb' else (1.12,1.18,1.34),(j+lv)%3==0 and lv<1,.05 if m=='marb' else .13,.7,j*3+lv+seed,.0,lm=lv<1)
        if j and j-1 not in skip:
            w=O[j-1]
            if abs(w-o)>.03: hi,lo=max(w,o),min(w,o); face(*((p+n*hi,p+n*lo) if w>o else (p+n*lo,p+n*hi)),z0,z1,amp=0,step=2,lm=False)
def walls5():      # まわりの 崖：上へ 段々に つづく
    for s in(-1,1):
        xs=np.arange(-XB-1,XB+1.1,6.2)
        with at(T(0,0,0,0 if s>0 else math.pi)):
            for lv,(yy,z0,z1) in enumerate(((YB,H1,8.6),(YB+3.2,8.6,14.2),(YB+7.5,14.2,20.5))):
                tier([((p,yy),(q,yy)) for p,q in zip(xs,xs[1:])],z0,z1,0,lv,1,lv*7); lv<2 and flat(-XB-1,XB+1,yy-.4,yy+(3.6,4.8)[lv],z1-.03,tint=WG,st=3,lm=False)
            ys=[YB+1,15,9,3.2,-3.2,-9,-15,-YB-1]
            tier([((XB,p),(XB,q)) for p,q in zip(ys,ys[1:])],0,6.4,0,0,1,31,(3,) if s>0 else ()); tier([((XB+3.6,p),(XB+3.6,q)) for p,q in zip(ys,ys[1:])],6.4,11.6,0,1,0,37,(2,3,4) if s>0 else ())
            if s>0: face((XB,3.2),(XB,-3.2),4.4,6.4,amp=.03,sd=4); [face((XB+3.6,q),(XB+9,q),6.4,11.6,amp=.05,sd=6) if q<0 else face((XB+9,q),(XB+3.6,q),6.4,11.6,amp=.05,sd=6) for q in(-9,9)]
            flat(XB-.3,XB+(3.8 if s<0 else 12),-YB-4,YB+4,6.38,tint=WG,st=3,lm=False)
    # 東の 搬出口：鉄の 門
    for q in(-3.1,3.1): box((XB+.1,q,2.2),(.5,.4,4.4),'conw',(.9,.9,.88),.03); 
    for s in(-1,1):
        for z in(.2,1.6,3.0): bar((XB+.1,s*.05,z),(XB+.1,s*2.9,z),.06,.06,'steel',(.35,.36,.36))
        corr((XB+.05,.05 if s>0 else -2.9,.2),y3,z3,2.85,2.9,'corr',(.20,.33,.30),nv=3)
    with at(T(XB-.02,0,3.72,-math.pi/2)): box((0,-.03,0),(5.6,.06,.9),'paint',(.10,.24,.22),.01,lm=False); sig('co',(0,-.066,0),x3,z3,5.3,.66,.004)
    solid((XB+.3,0,4),(.6,2*YB+3,8)); solid((-XB-.3,0,4),(.6,2*YB+3,8)); [solid((0,s*(YB+.4),7),(2*XB+2,.8,9)) for s in(-1,1)]
    # 遠い 山はだ：ぐるりと 1まわり
    t=np.linspace(0,2*math.pi,180); v=np.linspace(0,1,10); A,V=np.meshgrid(t,v); hh=17+7*np.sin(A*2+.6)+5*np.sin(A*5+1.)+3*np.sin(A*11)+2*np.sin(A*23+2); R0=58+V*34+3*np.sin(A*17+V*5)+2*np.sin(A*37-V*9); Z=2+hh*V**.8*(1+.06*np.sin(A*41+V*13)); P=np.stack([np.cos(A)*R0*1.12,np.sin(A)*R0,Z],-1); P[:,-1]=P[:,0]
    with at(lm=False,far=True): patch('cliff',P[:,::-1],np.stack([A*62/2.4,V*40/2.4],-1)[:,::-1],(.62,.74,.92),0,None,None)
def blastzone(x,y,R=5.2):      # 赤い杭の 輪
    n=14
    P=[]
    for i in range(n):
        a=i/n*2*math.pi; p=np.array([x+math.cos(a)*R,y+math.sin(a)*R,0.])
        if p[1]>11.6 or(p[1]>8.7 and(p[0]<-7.8 or p[0]>11.6)): P.append(None); continue
        seg(p,p+z3*1.0,.022,'paint',(.75,.07,.04),8); box(p+z3*1.0,(.05,.05,.05),'paint',(.95,.95,.9),.01,lm=False); P.append(p)
    for a,b in zip(P,P[1:]+P[:1]):
        if a is None or b is None: continue
        tube(catenary(a+z3*.86,b+z3*.86,.12,7),.008,'rope',(.9,.25,.15),5); m=(a+b)/2+z3*.70; u=nrm(b-a); mesh('paint',[m-u*.10,m+u*.10,m-z3*.22],[[0,1,2],[2,1,0]],np.zeros((3,2)),(.85,.10,.05),0,[z3]*3)
    for q in np.arange(-3,3.1,1.0):      # 火薬を つめた 穴と 導火線
        seg((x+q,11.88,.9),(x+q,11.6,.9),.03,'black',(.02,.02,.02),8); tube([(x+q,11.62,.9),(x+q+.1,11.4,.3),(x+q*.6,10.9,.03),(x,10.2,.03)],.007,'paint',(.85,.5,.05),5)
    with at(T(x-1.2,y-R-.25,0,0)): [seg((q,0,0),(q,0,1.75),.025,'steel',DK,8) for q in(-.62,.62)]; box((0,-.03,1.42),(1.5,.03,.5),'paint',(.8,.55,.08),.004,lm=False); sig('blast',(0,-.05,1.42),x3,z3,1.46,.37,.003); solid((0,0,1.4),(1.5,.06,.6),0,1)
P5=lambda n,*a,o=None:PROP.append((n,T(*a),o))
S5=lambda x,y,z,w,d,h,a=0:solid((x,y,z+h/2),(w,d,h),a)
def build():
    flat(-XB,XB,-12.2,12.2,0,'dirt',GD,1.3,0); solid((0,0,-.25),(64,46,.5))
    [flat(x0,x1,y0,y1,.012,'rub',(1.30,1.31,1.33),1.2,.008,sd=k) for k,(x0,x1,y0,y1) in enumerate(((-29,-22,-2,3),(22,29,-3,2),(9,14,-3,2.5),(-14,-9,-2.5,3)))] if 0 else None
    both(benches); center(); walls5(); blastzone(6.,8.2)
    with at(T(0,0,0,math.pi)): blastzone(6.,8.2)
    derrick(23.4,16.2); container(-23.6,-18.4,H1,.02,6.06,GRN,'KAIRYU','id1')
    saw(-6.2,-1.2,.5); saw(16.4,.6,2.7)
    # 6m の 段の 小屋の かわりに 水の タンクと 資材
    P5('portable_generator',-28.4,17.6,H2,.3); S5(-28.4,17.6,H2,.8,.6,.6,.3); P5('metal_tool_chest',28.6,-17.8,H2,2.8); S5(28.6,-17.8,H2,.7,.5,1.0,2.8); P5('covered_car',26.4,-3.8,0,1.5); S5(26.4,-3.8,0,4.2,1.8,1.5,1.5)
    P5('utility_box_01',-29.6,8.4,0,0); S5(-29.6,8.4,0,.55,.45,1.1); P5('industrial_storage_cart',12.6,-13.8,H1,.3); S5(12.6,-13.8,H1,1.5,1.,1.3,.3); P5('hand_truck',-6.4,13.2,H1,1.2)
    for x,y,a,z in((-29.,1.,1.57,0),(29.,-.6,1.57,0),(-22.6,-7.4,.05,0),(22.4,3.8,1.5,0),(14.6,-16.6,.1,H1),(-14.2,18.2,.1,H1)): concr(x,y,a,z)
    for x,y,z,a in((-17.2,-8.2,0,.1),(17.4,4.4,0,-.1),(-20.6,11.4,H1,.2),(20.4,-11.2,H1,.1),(28.6,12.2,H1,.3),(-28.4,-12.4,H1,-.2)): crate(x,y,z,1.15,a)
    for x,y,z in((-20.2,12.9,H1),(28.2,-11.8,H1)): pallets(x,y,.2,5) if z==0 else None
    Bk=lambda n,x,y,z=0,a=0:BRK.append(dict(m=n,p=[x,y,z],a=a))
    for a in(('Barrel_01',-18.4,-3.2),('Barrel_01',18.6,3.0),('Barrel_02',-18.9,-2.5),('Barrel_02',19.1,2.4),('Barrel_01',-13.2,12.6,H1),('Barrel_01',13.6,-12.4,H1),('Barrel_02',24.6,12.8,H1),('Barrel_02',-24.8,-12.6,H1),('small_lpg_tank',-9.6,-1.8),('small_lpg_tank',14.6,2.6),('metal_jerrycan_green',-27.4,17.4,H2,.4),('plastic_crate_01',27.6,-18.4,H2,.3),('cardboard_box_01',-26.6,-15.8,H1,.4)): Bk(*a)
    for x,y,z,a,dx,dy in((-12.9,8.3,0,-.6,.6,-.7),(12.9,-8.3,0,2.5,-.6,.7),(-29.6,11.2,H1,-.5,1,-.2),(29.6,-11.2,H1,2.6,-1,.2),(-16.6,-16.,H1,.8,.6,.6),(16.6,17.,H1,-2.3,-.6,-.7)): P5('flood_lights',x,y,z,a,o='stand'); S5(x,y,z,.35,.35,1.6); lamp(x,y,z+1.95,dx,dy,-.12,WARM if z else COLD,210,66)
def _m(p): return [-p[0],-p[1]]
CFG=dict(map='quarry',lift=[[-25.4,30.6,-20.9,-12.,-.1,2.62,1.5,.012],[-30.6,25.4,12.,20.9,-.1,2.62,1.5,.012]],light='noon',b=[-30.7,30.7,-21.8,21.8],bx=[-31.5,31.5,-22.6,22.6],sb=[-34,34,-26,26],nb=[-30.5,30.5,-21.5,21.5],sea=[900,900,901,901,-30],pz=[.5,2.0,4.2,7.2],grid=[-31.,32,-22.,23,2.1],nh=6.4,q=0,top=12.5,rain=0,wet=0,fog=.0034,sq=0,shed=[300,301,300,301,-1,1],env=[[-10,3.0,.5],[12,5.0,-15]],
 sp=[[[-30,-23.4,-7.6,7.6,0]],[[23.4,30,-7.6,7.6,0]]],spm=[[-30,-20,-14.8,-10.4,H1],[20,30,10.4,14.8,H1],[-30,-20,-21,-16.4,H1],[20,30,16.4,21,H1]],
 zone=[['A',-14.,H1,-12.4,3.4],['B',0,0,0,3.6],['C',14.,H1,12.4,3.4]],site=[['A',14.6,H1,-15.2],['B',13.2,0,2.6]],flag=[],water=[(900,900,901,901,-30)],gr=[[-31,-22,31,22,'g',0]],
 blast=dict(p=[[6.,-8.2],[-6.,8.2]],r=5.2,top=2.4,every=40.,warn=6.5,smoke=9.))
