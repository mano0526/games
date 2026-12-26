# 潮門ドック：水をぬいた ドックの底(0)・船の中(2.1)・岸(3.4)・甲板(4.6) の 重なった戦場
from map import *
import map as _map
_map.SHIPM='paint'; _map.SHIPC=(.055,.085,.13)   # 遠くの船：外板の模様が レンガに 見えないように
import lib
Q=3.4; D=4.6; H0=2.1; KB=1.95; CY=1.; B=3.6; PX0,PX1,PY0,PY1=-18.5,20.5,-6.,8.; LOW=(.50,.13,.09); TOP=(.10,.20,.24)
def flat(x0,x1,y0,y1,mat,z,st=1.,tint=(1,1,1),dens=1.):
    A,C=np.meshgrid(np.linspace(x0,x1,max(1,int((x1-x0)/st))+1),np.linspace(y0,y1,max(1,int((y1-y0)/st))+1))
    with at(dens=STATE['dens']*dens): patch(mat,np.stack([A,C,A*0+z],-1),np.stack([A,C],-1),tint,0,np.broadcast_to(z3,(*A.shape,3)),(x1-x0,y1-y0))
def pitwall(p0,p1,skip=()):   # 岸壁：右がわが ドック。下は 水あかと 藻
    p0=np.array([*p0,0.]);p1=np.array([*p1,0.]);L=np.linalg.norm(p1-p0);d=(p1-p0)/L;n=np.array([d[1],-d[0],0]);u=np.linspace(0,L,max(2,int(L/.8))+1);v=np.array([0,.15,.5,.85,1.0,1.25,1.7,2.4,3.05]);A,V=np.meshgrid(u,v);k=np.clip((1.15-V+.12*np.sin(A*2.1)+.08*np.sin(A*5.3))/.5,0,1)[...,None];t=(np.array([.82,.81,.78])*(1-k)+np.array([.34,.40,.27])*k).reshape(-1,3)
    patch('conw',p0+A[...,None]*d+V[...,None]*z3,np.stack([A,V],-1),t,0,np.broadcast_to(n,(*A.shape,3)),(L,3.05))
    x=0.
    while x<L-.05:
        l=min(rng.uniform(1.3,1.8),L-x); c=p0+d*(x+l/2)-n*.27; box((c[0],c[1],Q-.17),(l-.012,.62,.36),'granite',[rng.uniform(.72,1.)]*3,.03,skip='b',step=.7,yaw=math.atan2(d[1],d[0])); x+=l
YN,YS=27.,-24.5   # 岸の 北と 南の はし（第19版で 広げた）
def ladder(x,y,nx,ny):   # ドックの 底 ⇄ 岸（本当に のぼれる）
    rungs((x,y+ny*.13),(nx,ny),.25,Q+.02,.9); climb((x,y+ny*.55,0),(x,y-ny*.85,Q)); return
    for s in(-.2,.2): seg((x+ny*s+nx*.12,y+nx*s+ny*.12,.05),(x+ny*s+nx*.12,y+nx*s+ny*.12,Q+.05),.018,'steel',(.42,.24,.12),8)
    for z in np.arange(.3,Q,.3): seg((x-ny*.2+nx*.12,y-nx*.2+ny*.12,z),(x+ny*.2+nx*.12,y+nx*.2+ny*.12,z),.012,'steel',(.42,.24,.12),6)
def ground():
    with at(dens=1.25): flat(PX0,PX1,PY0,PY1,'conc',0)
    with at(dens=1.1): flat(-24,24,YS,PY0-.55,'conc',Q); flat(-24,24,PY1+.55,17.4,'cobble',Q); flat(-24,24,17.4,YN,'conc',Q); flat(-24,PX0-.55,PY0-.55,PY1+.55,'conc',Q)
    solid((0,(YS-6.1)/2,Q/2-.25),(48.4,-6.-YS+.1,Q+.5)); solid((0,(YN+8.1)/2,Q/2-.25),(48.4,YN-8.+.1,Q+.5)); solid((-21.4,1,Q/2-.25),(5.8,14.2,Q+.5)); solid((22.3,1,Q/2-.25),(3.6,14.2,Q+.5))
    pitwall((PX1,PY0),(PX0,PY0)) if 0 else None
    pitwall((PX0,PY1),(PX1,PY1)); pitwall((PX1,PY0),(PX0,PY0)); pitwall((PX0,PY0),(PX0,PY1))
    # 底の みぞと 印
    for y in(PY0+.35,PY1-.35): box((1,y,.012),(38.6,.42,.024),'mesh' if 0 else 'plate',(.8,.8,.8),.004,step=1.2)
    for k in range(-7,9): dquad('lw',(k*2.4,CY,.004),(1,0,0),(0,1,0),1.2,.10,.004,3)
    dquad('DOCK',(-18.5+.006,4.9,2.1),(0,-1,0),z3,3.6,.9,.004,4); dquad('n7',(-15.4,-2.6,.004),(0,-1,0),(1,0,0),1.7,2.0,.004,3)
    for x,y,a,b in((-17.2,-6,0,1),(5.2,-6,0,1),(-5.6,8,0,-1),(19.2,8,0,-1)): ladder(x,y,a,b)
    # 岸の ふちの 線と 係船柱
    for y in(PY0-.95,PY1+.95): dquad('line',(1,y,Q+.004),(1,0,0),(0,1,0),36,.13,.004,30)
    for x,y in((-16.8,-6.9),(-1.5,-6.9),(16,-6.9),(-16,8.9),(1.5,8.9),(13,8.9)):
        with at(T(0,0,Q)): bollard(x,y)
def gate():   # 潮門：海を せきとめる 鋼の箱
    x=PX1; u=np.linspace(PY0,PY1,15); v=np.array([0,.4,.9,1.1,1.8,2.6,3.4]); A,V=np.meshgrid(u,v); k=np.clip((1.2-V+.1*np.sin(A*3))/.5,0,1)[...,None]; t=(np.array([.32,.30,.26])*(1-k)+np.array([.20,.24,.16])*k).reshape(-1,3)
    patch('hull',np.stack([A*0+x,A,V],-1),np.stack([A,V],-1),t,0,np.broadcast_to(np.array([-1.,0,0]),(*A.shape,3)),(14,3.4),flip=True)
    for y in np.arange(PY0+.7,PY1,1.6): box((x-.09,y,1.7),(.18,.05,3.4),'steel',(.30,.27,.23),.006,skip='be',step=1.2); bolts([(x-.18,y+s*.0,z) for s in(0,) for z in np.arange(.3,3.3,.45)],(-1,0,0),'steel',.016,.012)
    for z in(.9,1.9,2.9): box((x-.11,CY,z),(.22,14,.05),'steel',(.30,.27,.23),.006,skip='e',step=1.6)
    box((22.2,CY,Q-.02),(3.4,14.2,.04),'plate',(1,1,1),.006,step=.9)
    for s,y in((-1,-2.6),(1,4.6)):   # 水を入れる 弁
        tube([(x+.02,y,.85),(x-.30,y,.85),(x-.36,y,.85)],[.42,.42,.47],'steel',(.26,.24,.22),24); a=np.linspace(0,2*np.pi,25); mesh('black',[(x-.30,y,.85)]+[(x-.30,y+.40*math.cos(q),.85+.40*math.sin(q)) for q in a[:-1]],[[0,1+(k+1)%24,1+k] for k in range(24)],np.zeros((25,2)),(.02,.02,.02),0,np.tile([[-1.,0,0]],(25,1))); bolts([(x-.36,y+.445*math.cos(q),.85+.445*math.sin(q)) for q in a[::2]],(-1,0,0),'steel',.014,.012)
        with at(T(21.6,y+s*1.6,Q)): tube([(0,0,0),(0,0,.85)],.07,'steel',DK,12); q=np.linspace(0,2*np.pi,28); tube(np.c_[.34*np.cos(q),.34*np.sin(q),np.full(28,.9)],.022,'steel',(.55,.10,.07),8); [seg((0,0,.88),(.34*math.cos(w),.34*math.sin(w),.9),.014,'steel',(.55,.10,.07),6) for w in(0,1.57,3.14,4.71)]; solid((0,0,.5),(.5,.5,1.))
    railing((23.85,-6.4,Q),(23.85,8.4,Q)); railing((20.62,2.3,Q),(20.62,7.9,Q)); railing((20.62,-5.9,Q),(20.62,-.3,Q)); solid((24.0,1.2,Q+1.5),(.2,52,3.2),0,1)
# 船の 口：外板を 切り開いた 所（x の はんい）と、甲板の 穴（階段・はしご）
CUT={-1:((-1.7,1.7),(5.9,7.4)),1:((-8.2,-6.8),(-1.7,1.7))}
HOLE=((-10.3,-7.75,CY-1.88,CY-.85),(.6,3.35,CY-.62,CY+.62),(5.3,6.2,CY+.95,CY+2.1))   # 操舵室へ・船倉から・船首の はしご
AW,FW=B-.3,2.1   # 船尾の 部屋と 船首の 部屋の 半はば
def pan(o,u,v,Lu,Lv,mat,tint,n,holes=(),st=1.6):   # 穴の あいた 平らな面。holes＝(u0,u1,v0,v1)
    o,u,v,n=[np.array(q,float) for q in(o,u,v,n)]; fl=np.dot(np.cross(u,v),n)<0; U=sorted({0,Lu,*[min(max(q,0),Lu) for h in holes for q in h[:2]]}); W=sorted({0,Lv,*[min(max(q,0),Lv) for h in holes for q in h[2:]]})
    for a,b in zip(U[:-1],U[1:]):
        for c,d in zip(W[:-1],W[1:]):
            if any(h[0]-.001<=a and b<=h[1]+.001 and h[2]-.001<=c and d<=h[3]+.001 for h in holes) or b-a<.004 or d-c<.004: continue
            A,V=np.meshgrid(np.linspace(a,b,max(2,int((b-a)/st)+2)),np.linspace(c,d,max(2,int((d-c)/st)+2))); P=o+A[...,None]*u+V[...,None]*v; patch(mat,P,np.stack([P@np.abs(u),P@np.abs(v)],-1),tint,0,np.broadcast_to(n,P.shape),(b-a,d-c),flip=bool(fl))
def wl(ax,c,a,b,z0,z1,t,mat,tint,holes=()):   # まっすぐな 薄い壁（箱と 当たり）。ax 'x'＝x=c の 壁。holes＝(a,b,z0,z1)
    def pc(p,q,u,v):
        if q-p<.02 or v-u<.02: return
        m=((p+q)/2,(u+v)/2); C_=(c,m[0],m[1]) if ax=='x' else (m[0],c,m[1]); s_=(t,q-p,v-u) if ax=='x' else (q-p,t,v-u); box(C_,s_,mat,tint,.012); solid(C_,s_)
    e=a
    for h in sorted(holes): pc(e,h[0],z0,z1); pc(h[0],h[1],z0,h[2]); pc(h[0],h[1],h[3],z1); e=h[1]
    pc(e,b,z0,z1)
def slab(x0,x1,h,z,t):   # 穴を よけた 板の 当たり。h＝半はば
    xs=sorted({x0,x1,*[q for H in HOLE for q in H[:2] if x0<q<x1]})
    for a,b in zip(xs[:-1],xs[1:]):
        H=[H for H in HOLE if H[0]<=a+.001 and b<=H[1]+.001]; R=[(CY-h,CY+h)] if not H else [(CY-h,H[0][2]),(H[0][3],CY+h)]
        for c,d in R: solid(((a+b)/2,(c+d)/2,z),(b-a,d-c,t))
def hb(x):
    if x<-10.5: return B*(1-.16*((-10.5-x)/2)**2)
    return B*(1-max(0,(x-5.)/8.)**2.3) if x>5 else B
def zd(x): return D+1.05*max(0,(x-9.4)/3.6)**1.6
def hull():
    X=np.array(sorted({*np.linspace(-12.5,-1.7,13),*np.linspace(1.7,12.94,16),-5.,5.}))
    def sec(x,z):   # 高さ z での 半はば
        b=hb(x); f=1-.50*max(0,(x-5)/8)*np.clip((D-z)/2.6,0,1)**1.2; bl=np.clip((z-KB)/.55,0,1); return b*f*(.80+.20*math.sqrt(1-(1-bl)**2))
    for sd in(-1,1):
        E=[-12.5,*[q for c in CUT[sd] for q in c],12.94]; SG=[np.array(sorted({a,b,*[q for q in X if a+.05<q<b-.05]})) for a,b in zip(E[::2],E[1::2])]
        for seg_ in SG:
            for zs,t in((np.array([KB,2.0,2.08,2.2,2.35,2.5,2.8,3.1]),LOW),(np.array([3.1,3.5,4.0,4.45]),TOP)):
                P=np.array([[(x,CY+sd*sec(x,z+(zd(x)-D)*np.clip((z-2.5)/2.1,0,1)*0),z+(zd(x)-D)*np.clip((z-2.8)/1.8,0,1)) for x in seg_] for z in zs]); n=np.cross(np.gradient(P,axis=1),np.gradient(P,axis=0)); patch('hull',P,np.stack([P[...,0],P[...,2]],-1),t,0,None,(abs(seg_[-1]-seg_[0]),zs[-1]-zs[0]),flip=sd>0)
        P=np.array([[(x,CY+sd*sec(x,D),4.45+(zd(x)-D)),(x,CY+sd*sec(x,D),zd(x)+.85)] for x in X if x<=12.7]).transpose(1,0,2)   # 舷側の 立ち上がり
        for lo,hi in(((-12.5,-6.85),(-5.15,1.7),(1.7,8.45),(9.95,12.7)) if sd<0 else ((-12.5,1.7),(1.7,6.15),(7.85,12.7))):
            xs=np.linspace(lo,hi,max(3,int((hi-lo)/.9)+1)); O=np.array([[(x,CY+sd*sec(x,D),z*(1) + (zd(x)-D)) for x in xs] for z in(4.45,4.9,5.42)]); I_=O-np.array([0,sd*.05,0]); patch('hull',O,np.stack([O[...,0],O[...,2]],-1),TOP,0,None,(hi-lo,1),flip=sd>0); patch('paint',I_,np.stack([O[...,0],O[...,2]],-1),(.62,.62,.58),0,None,(hi-lo,1),flip=sd<0)
            tube([(x,CY+sd*(sec(x,D)-.025),5.43+(zd(x)-D)) for x in xs],.045,'paint',(.62,.62,.58),8)
            for x in np.arange(lo+.4,min(hi,10),1.15): bar((x,CY+sd*(sec(x,D)-.06),D+.02),(x,CY+sd*(sec(x,D)-.06),5.38),.05,.10,'paint',(.62,.62,.58)); 
            for a,b in zip(xs[:-1],xs[1:]): m=(a+b)/2; solid((m,CY+sd*(sec(m,D)-.05),D+.42),(b-a+.05,.12,.84),math.atan2(sd*(sec(b,D)-sec(a,D)),b-a))
        for sg in SG: tube([(x,CY+sd*(sec(x,3.1)+.01),3.1+(zd(x)-D)*.17) for x in sg],.018,'paint',(.5,.5,.48),6)
        # 切り開いた 所の ふち
        y=CY+sd*B
        for a,b in CUT[sd]:
            if a==-1.7:
                for x in(-1.7,1.7): bar((x,y-sd*.09,H0),(x,y-sd*.09,4.45),.03,.2,'steel',(.28,.18,.12))
                bar((-1.7,y-sd*.09,4.40),(1.7,y-sd*.09,4.40),.2,.10,'steel',(.28,.18,.12)); continue
            for x in(a,b): tube([(x,CY+sd*(sec(x,z)-.03),z) for z in(H0,2.3,2.6,3.0,3.5,4.0,4.43)],.055,'steel',(.28,.18,.12),8)
            tube([(x,CY+sd*(sec(x,4.42)-.03),4.42) for x in np.linspace(a,b,5)],.06,'steel',(.28,.18,.12),8)
            w=AW if x<0 else FW   # 外板と 部屋の かべの あいだ
            for x,n in((a,1.),(b,-1.)): P=np.array([[(x,CY+sd*(w-.02+(sec(x,z)-.02-w+.02)*k),z) for k in(0,.5,1)] for z in(H0,2.6,3.2,3.8,4.45)]); patch('paint',P,P[...,1:],(.46,.24,.13),0,np.broadcast_to(np.array([n,0,0]),P.shape),(.8,2.35),flip=(n*sd)<0)
        # 下ぬりの つぎはぎ
        for x,z,w,h,t in((-9.2,3.75,1.5,1.0,(.50,.24,.10)),(-7.9,3.2,1.1,.7,(.42,.42,.40)),(3.6,3.8,1.7,.9,(.50,.24,.10)),(-3.6,2.95,1.3,.6,(.42,.42,.40))):
            if sd>0 and x==-7.9: continue
            dq=np.linspace(-.5,.5,3); pp=np.array([[(x+a*w,CY+sd*(sec(x+a*w,z+b*h)+.004),z+b*h) for a in dq] for b in dq]); patch('paint',pp,pp[...,[0,2]],t,.0,None,(w,h),flip=sd>0)
        dquad('NORDVIK' if sd<0 else 'OSTMARE',(-8.6 if sd<0 else -3.8,CY+sd*(B+.012),4.05),(-sd,0,0) if 1 else 0,z3,3.0,.62,.004,6)
        solid((-3.35,CY+sd*(B-.12),3.28),(3.3,.24,2.36)); solid((3.35,CY+sd*(B-.12),3.28),(3.3,.24,2.36))
    # 船底と 甲板
    for x0,x1 in((-12.5,0.),(0.,12.9)):
        xs=np.linspace(x0,x1,14); P=np.array([[(x,CY+k*sec(x,KB),KB) for x in xs] for k in(-1,-.5,0,.5,1)]); patch('hull',P,P[...,:2],LOW,0,np.broadcast_to(-z3,P.shape),(x1-x0,5.6),flip=True)
        
    P=np.array([[(-12.5,CY+k*sec(-12.5,z),z) for k in(-1,-.6,0,.6,1)] for z in(KB,2.3,3.1,4.45)]); patch('hull',P,P[...,1:],(.30,.14,.10),0,None,(6,2.5),flip=True); P=P[2:]*1.; P[1,:,2]=5.42; P[0,:,2]=4.45; patch('hull',P,P[...,1:],TOP,0,None,(6,1),flip=True); patch('paint',P+np.array([.05,0,0]),P[...,1:],(.62,.62,.58),0,None,(6,1)); solid((-12.45,CY,D+.42),(.12,6,.84))
    xs=sorted({-12.5,12.9,0.,*[q for H in HOLE for q in H[:2]]})
    for x0,x1 in zip(xs[:-1],xs[1:]):   # 甲板（穴を よける）
        H=[H for H in HOLE if H[0]<=x0+.001 and x1<=H[1]+.001]; q=np.linspace(x0,x1,max(2,int((x1-x0)/.9)+2)); e=lambda x:sec(x,D)-.04
        for lo,hi in(((lambda x:CY-e(x)),(lambda x:CY+e(x))),) if not H else (((lambda x:CY-e(x)),(lambda x:H[0][2])),((lambda x:H[0][3]),(lambda x:CY+e(x)))): P=np.array([[(x,lo(x)+(hi(x)-lo(x))*k,zd(x)) for x in q] for k in np.linspace(0,1,5)]); patch('plate',P,P[...,:2],(.80,.74,.70),0,None,(x1-x0,7 if not H else 3))
    solid((-11.55,CY,(KB+D)/2),(1.9,2*B-.4,D-KB)); solid((9.15,CY,(KB+D)/2),(2.3,5.6,D-KB)); solid((11.2,CY,(KB+D)/2+.2),(1.9,3.2,D-KB+.4)); solid((-1.2,CY,(KB+H0)/2),(18.8,2*B-.2,H0-KB))
    slab(-10.6,-5.05,B,4.52,.16); slab(-5.05,5.05,B,4.52,.16); slab(5.05,8.,B-.15,4.52,.16)
    Hh=(D-H0)/2+H0
    solid((-7.85,CY-(AW+B)/2,Hh),(5.7,B-AW,D-H0)); solid((-9.4,CY+(AW+B)/2,Hh),(2.4,B-AW,D-H0)); solid((-5.9,CY+(AW+B)/2,Hh),(1.8,B-AW,D-H0))
    solid((6.5,CY+(FW+3.42)/2,Hh),(3.,3.42-FW,D-H0)); solid((5.45,CY-(FW+3.5)/2,Hh),(.9,3.5-FW,D-H0)); solid((7.7,CY-(FW+3.2)/2,Hh),(.6,3.2-FW,D-H0))
    # 甲板の 穴の ふち
    for H in HOLE[1:]:
        for y in H[2:]: box(((H[0]+H[1])/2,y+(.03 if y>(H[2]+H[3])/2 else -.03),4.53),(H[1]-H[0]+.12,.06,.17),'steel',(.36,.34,.30),.006,lm=False)
        for x in H[:2]: box((x+(.03 if x>(H[0]+H[1])/2 else -.03),(H[2]+H[3])/2,4.53),(.06,H[3]-H[2],.17),'steel',(.36,.34,.30),.006,lm=False)
    # 船の中
    flat(-5,5,CY-B+.1,CY+B-.1,'plate',H0,.9,(.7,.66,.62),.9)
    GR,BR_=(.56,.60,.55),(.46,.24,.13); DR={-5:(CY-2.5,CY-1.3),5:(CY-.4,CY+.8)}; hh=lambda x0,y0:[(H[0]-x0,H[1]-x0,H[2]-y0,H[3]-y0) for H in HOLE]
    for x,n in((-5,1.),(5,-1.)):
        d=DR[x]; pan((x,CY-B,H0),(0,1,0),z3,2*B,2.35,'paint',GR,(n,0,0),[(d[0]-CY+B,d[1]-CY+B,0,2.0)]); w=AW if x<0 else FW; pan((x-n*.12,CY-w,H0),(0,1,0),z3,2*w,2.35,'paint',GR,(-n,0,0),[(d[0]-CY+w,d[1]-CY+w,0,2.0)])
        for y in d: bar((x-n*.06,y,H0),(x-n*.06,y,H0+2.0),.06,.18,'steel',(.36,.34,.30))
        bar((x-n*.06,d[0],H0+2.0),(x-n*.06,d[1],H0+2.0),.18,.06,'steel',(.36,.34,.30)); 
        for a,b in((CY-B,d[0]),(d[1],CY+B)): solid((x-n*.06,(a+b)/2,Hh),(.13,b-a,D-H0))
        solid((x-n*.06,(d[0]+d[1])/2,H0+2.25),(.13,d[1]-d[0],.5)); box((x-n*.5,d[0]-.04 if x<0 else d[1]+.04,H0+.98),(.78,.05,1.9),'paint',(.20,.30,.30),.02)   # あいた 戸
    pan((-5,CY-B,4.45),(1,0,0),(0,1,0),10,2*B,'paint',(.50,.52,.48),(0,0,-1),hh(-5,CY-B),1.3)
    # 船尾の 機関室
    pan((-10.6,CY-AW,H0),(1,0,0),(0,1,0),5.5,2*AW,'plate',(.7,.66,.62),(0,0,1)); pan((-10.6,CY-AW,4.45),(1,0,0),(0,1,0),5.5,2*AW,'paint',(.50,.52,.48),(0,0,-1),hh(-10.6,CY-AW)); pan((-10.6,CY-AW,H0),(0,1,0),z3,2*AW,2.35,'paint',GR,(1,0,0))
    pan((-10.6,CY-AW,H0),(1,0,0),z3,5.5,2.35,'paint',GR,(0,1,0)); pan((-10.6,CY+AW,H0),(1,0,0),z3,5.5,2.35,'paint',GR,(0,-1,0),[(2.4,3.8,0,2.35)]); pan((-8.2,CY+AW-.02,H0),(1,0,0),(0,1,0),1.4,.34,'plate',(.7,.66,.62),(0,0,1)); pan((-8.2,CY+AW,4.45),(1,0,0),(0,1,0),1.4,.3,'paint',GR,(0,0,-1))
    for x in(-9.9,-8.7,-6.3,-5.6): bar((x,CY-AW+.09,H0),(x,CY-AW+.09,4.45),.02,.17,'steel',(.36,.34,.30)); 
    for x in(-10.2,-7.3,-6.0): ibeam((x,CY-AW,4.36),(x,CY+AW,4.36),.09,.17,'steel',(.36,.34,.30))
    stairs((-7.75,CY-1.365,H0),(-10.3,CY-1.365,D),.98)
    with at(T(-9.6,CY+2.1,H0)): box((0,0,.16),(1.7,1.1,.32),'steel',(.20,.20,.20),.02); box((0,0,.72),(1.45,.8,.82),'paint',(.42,.30,.10),.04); tube([(-.72,0,.75),(-.86,0,.75)],.34,'steel',(.25,.24,.23),24,cap=True); tube([(.3,0,1.1),(.3,0,1.6),(.3,.7,1.9),(.3,1.15,1.9)],.075,'steel',(.42,.22,.12),12); solid((0,0,.6),(1.7,1.1,1.2))
    tube([(-10.58,CY-.15,2.5),(-9.9,CY-.15,2.5)],.12,'steel',(.55,.52,.46),16,cap=True); box((-5.55,CY+2.5,H0+.85),(.62,1.1,1.7),'paint',(.20,.30,.30),.02,col=True); [box((-5.875,CY+2.5+q,H0+1.2),(.02,.3,.3),'glass2',(.05,.06,.07),.004,lm=False) for q in(-.28,.28)]
    # 船首の 倉
    pan((5.1,CY-FW,H0),(1,0,0),(0,1,0),2.9,2*FW,'plate',(.7,.66,.62),(0,0,1)); pan((5.1,CY-FW,4.45),(1,0,0),(0,1,0),2.9,2*FW,'paint',(.50,.52,.48),(0,0,-1),hh(5.1,CY-FW)); pan((8.,CY-FW,H0),(0,1,0),z3,2*FW,2.35,'paint',BR_,(-1,0,0))
    pan((5.1,CY+FW,H0),(1,0,0),z3,2.9,2.35,'paint',BR_,(0,-1,0)); pan((5.1,CY-FW,H0),(1,0,0),z3,2.9,2.35,'paint',BR_,(0,1,0),[(.8,2.3,0,2.35)]); pan((5.9,CY-2.75,H0+.002),(1,0,0),(0,1,0),1.5,.70,'plate',(.7,.66,.62),(0,0,1)); pan((5.9,CY-3.1,4.44),(1,0,0),(0,1,0),1.5,1.05,'paint',BR_,(0,0,-1))
    rungs((5.75,CY+2.0),(0,-1),H0+.2,D+.02,.85); climb((5.75,CY+1.5,H0),(5.75,CY+2.95,D))
    for x,y,z,w,d in((-8.9,CY+.4,4.40,1.6,.26),(-6.3,CY+.9,4.40,1.3,.26),(-6.6,CY-1.9,4.40,1.3,.26),(7.0,CY+.45,4.40,1.3,.26),(6.9,CY-1.3,4.40,1.2,.26)): box((x,y,z+.03),(w+.08,d+.08,.05),'steel',DK,.006,lm=False); box((x,y,z-.005),(w,d,.03),'lampw',(1.,.86,.66),.004,lm=False)
    crate(7.4,CY+1.5,H0,1.0,.1); crate(-5.75,CY+.2,H0,.9,.2)
    fitout()
    for sd in(-1,1):
        for x0,x1 in((-5,-1.7),(1.7,5)): A,V=np.meshgrid(np.linspace(x0,x1,4),np.linspace(H0,4.45,4)); patch('paint',np.stack([A,A*0+CY+sd*(B-.10),V],-1),np.stack([A,V],-1),(.46,.24,.13) if sd<0 else (.56,.60,.55),0,np.broadcast_to(np.array([0,-sd,0.]),(*A.shape,3)),(3.3,2.35),flip=sd<0)
        for x in(-4.4,-3.5,-2.6,2.6,3.5,4.4): bar((x,CY+sd*(B-.19),H0),(x,CY+sd*(B-.19),4.45),.02,.17,'steel',(.36,.34,.30)); bar((x,CY+sd*(B-.27),H0),(x,CY+sd*(B-.27),4.45),.09,.016,'steel',(.36,.34,.30))
    for x in(-4.4,-3.5,-2.6,-1.7,-.6,.6,1.7,2.6,3.5,4.4): [ibeam((x,p,4.35),(x,q,4.35),.09,.19,'steel',(.36,.34,.30)) for p,q in(((CY-B+.2,HOLE[1][2]),(HOLE[1][3],CY+B-.2)) if HOLE[1][0]-.1<x<HOLE[1][1]+.1 else ((CY-B+.2,CY+B-.2),))]
    stairs((3.35,CY,H0),(.6,CY,D),1.05)
    for y in(CY-1.9,CY+2.1): tube([(-4.98,y,4.1),(4.98,y,4.1)],.075,'steel',(.42,.40,.36),14); [box((x,y,4.2),(.05,.19,.12),'steel',DK,.004,lm=False) for x in(-3.4,0,3.4)]
    # 機関（小さなエンジン）：中の 遮蔽物
    with at(T(-3.1,CY+.3,H0)):
        box((0,0,.18),(2.0,1.3,.36),'steel',(.20,.20,.20),.02); box((0,0,.72),(1.7,.85,.75),'paint',(.12,.26,.20),.04); box((0,0,1.18),(1.5,.6,.2),'paint',(.12,.26,.20),.03)
        for k in range(5): box((-.62+k*.31,0,1.33),(.22,.42,.14),'steel',(.40,.40,.38),.02,lm=False); tube([(-.62+k*.31,-.3,1.15),(-.62+k*.31,-.48,1.2),(-.62+k*.31,-.55,1.38)],.04,'steel',(.46,.28,.16),10)
        tube([(-.75,-.55,1.40),(.75,-.55,1.40),(1.0,-.55,1.5),(1.05,-.55,2.3)],.085,'steel',(.42,.22,.12),14); a=np.linspace(0,2*np.pi,33); tube([(.92,0,.75),(1.02,0,.75)],.42,'steel',(.25,.24,.23),28,cap=True); solid((0,0,.72),(2.1,1.35,1.44))
    # かじと 軸（スクリューは 外して 岸に）
    tube([(-12.5,CY,2.55),(-13.2,CY,2.55),(-13.35,CY,2.55)],[.17,.15,.07],'steel',(.55,.52,.46),18,cap=True); box((-13.9,CY,2.7),(.9,.12,1.5),'hull',LOW,.03); tube([(-13.7,CY,3.4),(-13.7,CY,4.4)],.09,'steel',DK,12); box((-13.2,CY,4.35),(1.6,.5,.18),'hull',(.3,.14,.1),.03); solid((-13.9,CY,2.7),(1.,.2,1.5))
def wheel_(c,ax,r,mat='steel',tint=(.55,.10,.07),sp=4,w=.018):   # 手回しの 輪。ax＝軸の 向き
    c=np.array(c,float); ax=nrm(np.array(ax,float)); u=nrm(np.cross(ax,[0,0,1.] if abs(ax[2])<.9 else [1.,0,0])); v=np.cross(ax,u); q=np.linspace(0,2*np.pi,26); tube(c+r*np.cos(q)[:,None]*u+r*np.sin(q)[:,None]*v,w,mat,tint,8); [seg(c,c+r*(math.cos(t)*u+math.sin(t)*v),w*.7,mat,tint,6) for t in np.arange(sp)*2*np.pi/sp]
def coil(x,y,z,r,n=9):
    t=np.linspace(0,2*np.pi*n,30*n); R=r-.045*((t/(2*np.pi))%3)-.02; tube(np.c_[x+R*np.cos(t),y+R*np.sin(t),z+.028+.05*np.floor(t/(2*np.pi)/3)+.004*np.sin(t*1.7)],.026,'rope',(1,1,1),7)
def fitout():   # 部屋ごとの 物：どこに いるか ひと目で 分かるように
    # 機関室：燃料タンク・配管・弁・工具箱
    y=CY-AW+.50; tube([(-7.35,y,3.0),(-7.30,y,3.0),(-7.2,y,3.0),(-5.55,y,3.0),(-5.45,y,3.0),(-5.40,y,3.0)],[.10,.34,.42,.42,.34,.10],'paint',(.50,.16,.09),26)
    for x in(-6.9,-5.85): box((x,y,H0+.27),(.12,.74,.54),'steel',DK,.01); tube([(x,y+.43*math.cos(t),3.0+.43*math.sin(t)) for t in np.linspace(0,2*np.pi,25)],.018,'steel',(.36,.34,.30),6)
    solid((-6.38,y,H0+.66),(2.0,.88,1.34)); wheel_((-7.52,y,3.0),(1,0,0),.17); tube([(-7.35,y,3.0),(-7.52,y,3.0)],.035,'steel',DK,8)
    for k,(z,r,c) in enumerate(((3.98,.055,(.42,.24,.12)),(4.14,.04,(.20,.34,.40)))): tube([(-10.5,CY+AW-.16-k*.02,z),(-8.45,CY+AW-.16-k*.02,z)],r,'paint',c,10); tube([(-10.45,CY-.7,z),(-10.45,CY+AW-.2,z)],r,'paint',c,10); [box((x,CY+AW-.1,z),(.05,.22,r*2+.05),'steel',DK,.004,lm=False) for x in(-10.0,-9.1)]
    tube([(-10.45,CY+.9,3.98),(-10.45,CY+.9,3.2),(-10.3,CY+.9,3.05)],.05,'paint',(.42,.24,.12),10); wheel_((-10.22,CY+.9,3.3),(1,0,0),.14); seg((-10.45,CY+.9,3.3),(-10.22,CY+.9,3.3),.022,'steel',DK,8)
    for k in range(4): tube([(-10.1+k*.33,CY+2.1,H0+1.12),(-10.1+k*.33,CY+2.1,H0+1.30)],[.13,.11],'steel',(.40,.40,.38),14,cap=True); bolts([(-10.1+k*.33+.11*math.cos(q),CY+2.1+.11*math.sin(q),H0+1.17) for q in(0,1.57,3.14,4.71)],(0,0,1),'steel',.016,.02)
    box((-9.0,CY+1.66,H0+.8),(.34,.05,.26),'steel',DK,.01,lm=False); [tube([(-9.08+k*.16,CY+1.64,H0+.82),(-9.08+k*.16,CY+1.62,H0+.82)],.055,'paint',(.8,.8,.76),14,cap=True) for k in(0,1)]
    PROP.append(('metal_tool_chest',T(-10.2,CY+.1,H0,math.pi/2),None)); solid((-10.2,CY+.1,H0+.45),(.55,.8,.9))
    PROP.append(('power_box_01',T(-5.16,CY-.55,H0+1.2,-math.pi/2),None))
    # 操舵室：舵輪・計器台・棚
    with at(T(0,0,D)):
        box((-7.95,CY-.08,.48),(.40,.92,.96),'plank',(.62,.46,.34),.02,uvr=1); box((-7.95,CY-.08,.985),(.46,.98,.05),'paint',(.20,.30,.30),.01); solid((-7.95,CY-.08,.5),(.44,.96,1.)); [tube([(-8.18,CY-.34+k*.26,.72),(-8.195,CY-.34+k*.26,.72)],.085,'steel',(.62,.46,.20),18,cap=True) or tube([(-8.196,CY-.34+k*.26,.72),(-8.20,CY-.34+k*.26,.72)],.07,'paint',(.85,.85,.80),18,cap=True) for k in range(3)]
        tube([(-8.18,CY-.08,1.0),(-8.42,CY-.08,1.0)],.035,'steel',(.62,.46,.20),10,cap=True); wheel_((-8.40,CY-.08,1.0),(1,0,0),.36,'plank',(.60,.40,.26),6,.022); [seg((-8.40,CY-.08+.36*math.cos(t),1.0+.36*math.sin(t)),(-8.40,CY-.08+.49*math.cos(t),1.0+.49*math.sin(t)),.02,'plank',(.60,.40,.26),8) for t in np.arange(6)*math.pi/3]
        box((-9.05,CY+1.80,.95),(1.3,.36,1.9),'plank',(.62,.46,.34),.02,uvr=1); solid((-9.05,CY+1.80,.95),(1.3,.36,1.9)); [box((-9.05+q,CY+1.61,.95),(.60,.03,1.7),'paint',(.30,.36,.36),.012,lm=False) for q in(-.32,.32)]
    # 船首の 倉：ロープ・いかりの 鎖・樽
    coil(5.75,CY-1.55,H0,.44,12); coil(7.45,CY+.3,H0,.36)
    for x,y in((7.62,CY-1.6),): PROP.append(('barrel_03',T(x,y,H0,1.),None)); solid((x,y,H0+.46),(.55,.55,.93))
    for i in range(15):   # 天井から おりる 鎖
        z=4.42-i*.155; c=np.array([7.72,CY-.55,z]); q=np.linspace(0,2*np.pi,15); a=np.array([1.,0,0]) if i%2 else np.array([0,1.,0]); tube(c+np.cos(q)[:,None]*a*.05+np.sin(q)[:,None]*z3*.105,.019,'steel',(.34,.20,.12),7)
    for i in range(26): t=i*.9; r=.10+.012*i; c=np.array([7.62+r*math.cos(t)*.8,CY-.55+r*math.sin(t),H0+.03+.05*(i%3)]); q=np.linspace(0,2*np.pi,13); d=np.array([-math.sin(t),math.cos(t),.15]); e=np.array([math.cos(t),math.sin(t),.6 if i%2 else 0]); tube(c+np.cos(q)[:,None]*d*.10+np.sin(q)[:,None]*e*.05,.019,'steel',(.34,.20,.12),7)
def blocks():   # ばん木：船を ささえる台
    for i,x in enumerate(np.arange(-11.6,10.2,1.55)):
        for y,w in((CY,1.25),)+(((CY-2.15,.95),(CY+2.15,.95)) if i%2==0 and x<7 else ()):
            c=rng.uniform(.8,1.); box((x,y,.52),(.62,w,1.04),'conw',[c*.85]*3,.03,skip='b',step=.6); box((x,y,1.24),(.50,w-.05,.38),'plank',[c*.8]*3,.012,uvr=1,step=.6); box((x,y,1.62),(.46,w-.12,.36),'plank',[c]*3,.012,uvr=1,step=.6); box((x,y,1.875),(.40,w-.2,.14),'plank',[c*.7]*3,.008,uvr=1,lm=False); solid((x,y,KB/2),(.62,w,KB))
    for sd,L_ in((-1,(-10.2,-7.)),(1,(-5.9,6.3))):   # 船腹の つっぱり
        for x in L_: w0=PY0 if sd<0 else PY1; bar((x,CY+sd*(B+.02),3.3),(x,w0,2.6),.18,.18,'plank',(.8,.8,.8)); box((x,w0-sd*.03,2.6),(.5,.06,.5),'plank',(.7,.7,.7),.01,lm=False)
def scaf(sd):    # 切り開いた口への 足場
    y0,y1=(CY-B-1.55,CY-B-.02) if sd<0 else (CY+B+.02,CY+B+1.55); deck(-1.95,1.95,y0,y1,H0,rail='s' if sd<0 else 'n'); o=y0 if sd<0 else y1; ym=(y0+y1)/2; stairs((sd*5.8,ym,0),(sd*1.95,ym,H0),1.15)
    e=-sd*1.95; railing((e,y0+.05,H0),(e,y1-.05,H0))
    for x in(-1.85,1.85):
        for y in(y0+.08,y1-.08): seg((x,y,0),(x,y,H0-.1),.03,'steel',(.46,.46,.44),10); solid((x,y,1.),(.09,.09,2.)); box((x,y,.01),(.16,.16,.02),'steel',DK,.003,lm=False)
    seg((-1.85,o,.2),(1.85,o,1.95),.022,'steel',(.46,.46,.44),8); seg((1.85,o,.2),(-1.85,o,1.95),.022,'steel',(.46,.46,.44),8)
def scaf2(x0,x1,y0,y1,rail,a,b,post,ends):   # 新しい 口への 足場：床と 階段
    deck(x0,x1,y0,y1,H0,rail=rail); stairs(a,b,1.1)
    for p,q in ends: railing((*p,H0),(*q,H0))
    for x,y in post: seg((x,y,0),(x,y,H0-.1),.03,'steel',(.46,.46,.44),10); solid((x,y,1.),(.09,.09,2.)); box((x,y,.01),(.16,.16,.02),'steel',DK,.003,lm=False)
def gang(x,ya,yb):   # 岸(3.4) → 甲板(4.6) の 渡し板
    a=np.array([x,ya,Q]); b=np.array([x,yb,D]); L=np.linalg.norm(b-a); d=(b-a)/L; s=np.array([1.,0,0]); n=np.cross(s,d); n=n if n[2]>0 else -n; w=1.3
    A,C=np.meshgrid(np.linspace(-w/2,w/2,4),np.linspace(0,L,7)); P=a+A[...,None]*s+C[...,None]*d+n*.005; patch('plate',P,np.stack([A,C],-1),(1,1,1),0,np.broadcast_to(n,P.shape),(w,L),flip=np.cross(s,d)[2]<0); P2=P-n*.05; patch('plate',P2,np.stack([A,C],-1),(.8,.8,.8),0,np.broadcast_to(-n,P.shape),(w,L),flip=np.cross(s,d)[2]>0)
    for q in(-1,1): o=s*q*w/2; bar(a+o-n*.06,b+o-n*.06,.05,.16,'steel',(.6,.42,.10)); [seg(a+o+d*t,a+o+d*t+z3*1.0,.02,'steel',(.6,.42,.1),8) for t in np.linspace(.08,L-.08,4)]; [seg(a+o+z3*z,b+o+z3*z,.02,'steel',(.6,.42,.1),8) for z in(1.,.52)]; m=(a+b)/2+o; [solid((x+q*w/2,ya+(yb-ya)*t,Q+(D-Q)*t+.5),(.05,abs(yb-ya)/3,1.),0,3) for t in(1/6,.5,5/6)]
    for t in np.arange(.3,L-.1,.38): bar(a+d*t-s*w/2+n*.02,a+d*t+s*w/2+n*.02,.03,.03,'steel',DK)
    ramp(a-np.array([0,math.copysign(.12,yb-ya),0]),b,w)
def ondeck():
    # 船橋
    with at(T(0,0,D)):
        wl('x',-7.70,CY-2.1,CY+2.1,0,2.42,.1,'paint',WHT,[(CY-.62,CY+.45,1.05,1.72),(CY+.70,CY+1.90,0,2.0)]); wl('x',-11.50,CY-2.1,CY+2.1,0,2.42,.1,'paint',WHT); wl('y',CY-2.05,-11.45,-7.75,0,2.42,.1,'paint',WHT); wl('y',CY+2.05,-11.45,-7.75,0,2.42,.1,'paint',WHT,[(-11.4,-10.2,0,2.0)])
        box((-9.6,CY,2.46),(3.92,4.22,.12),'paint',WHT,.02); railing((-10.25,CY-.80,0),(-7.80,CY-.80,0)); box((-9.6,CY+.5,2.385),(1.7,.26,.03),'lampw',(1.,.86,.66),.004,lm=False)
        box((-9.5,CY,3.55),(3.0,3.6,2.1),'paint',WHT,.05); box((-9.5,CY,4.66),(3.5,4.1,.12),'paint',(.55,.18,.08),.02); solid((-9.6,CY,3.56),(3.9,4.2,2.32)); rungs((-9.65,CY+2.27),(0,1),.25,4.74,.85); climb((-9.65,CY+2.72,0),(-9.65,CY+1.25,4.72)); solid((-10.8,CY,5.6),(.8,.8,1.8))
        for y in np.linspace(CY-1.35,CY+1.35,4): box((-7.985,y,3.8),(.04,.72,.9),'glass2',(.05,.06,.07),.004,lm=False)
        for sd in(-1,1):
            for x in(-10.4,-9.4,-8.5): box((x,CY+sd*1.81,3.8),(.7,.04,.8),'glass2',(.05,.06,.07),.004,lm=False)
            t=np.linspace(0,2*np.pi,19)
            for x in((-10.6,-8.7) if sd<0 else (-8.7,)): tube(np.c_[x+.24*np.cos(t),np.full(19,CY+sd*2.11),1.55+.24*np.sin(t)],.035,'steel',(.5,.45,.35),8); box((x,CY+sd*2.105,1.55),(.36,.02,.36),'glass2',(.05,.06,.07),.004,lm=False)
        box((-7.27,CY+.66,1.0),(.82,.05,1.95),'paint',(.30,.36,.36),.03); solid((-7.27,CY+.66,1.0),(.82,.06,1.95)); tube([(-10.8,CY,4.7),(-10.8,CY,6.6)],.42,'paint',(.55,.18,.08),24,cap=True); tube([(-10.8,CY,6.0),(-10.8,CY,6.35)],.43,'paint',(.7,.7,.66),24); tube([(-8.6,CY,4.7),(-8.6,CY,8.4)],[.07,.04],'paint',WHT,10); bar((-8.6,CY-1.1,7.2),(-8.6,CY+1.1,7.2),.06,.06,'paint',WHT); tube([(-8.6,CY-.9,7.3),(-8.6,CY-.9,8.1)],.012,'steel',DK,6)
        # 船倉の ふた
        box((-1.95,CY,.45),(3.1,3.4,.9),'paint',(.20,.30,.30),.04,step=1.); solid((-1.95,CY,.62),(3.1,3.4,1.24)); box((-1.95,CY,1.10),(3.0,3.4,.26),'paint',(.24,.33,.32),.03,step=1.)   # 半分の ふたを 上へ 重ねた
        for y in(CY-.70,CY+.70): box((1.98,y,.42),(2.9,.08,.84),'paint',(.20,.30,.30),.015,col=True)
        box((3.42,CY,.42),(.08,1.48,.84),'paint',(.20,.30,.30),.015,col=True)
        for x in np.arange(-3.2,-.6,.6): box((x,CY,1.26),(.10,3.44,.07),'paint',(.17,.26,.26),.01,lm=False)
        for sd in(-1,1): [box((x,CY+sd*1.73,.45),(.07,.09,.84),'paint',(.17,.26,.26),.01,lm=False) for x in np.arange(-3.3,-.5,.9)]
        # いかりの 巻きあげ機
        box((9.0,CY,.35),(1.1,2.4,.12),'steel',DK,.02); [box((9.0,CY+s*.95,.6),(.8,.16,.9),'paint',(.20,.30,.30),.03) for s in(-1,0,1)]
        for y in(CY-.48,CY+.48): tube([(9.0,y-.34,.75),(9.0,y-.30,.75),(9.0,y-.29,.75),(9.0,y+.29,.75),(9.0,y+.30,.75),(9.0,y+.34,.75)],[.42,.42,.24,.24,.42,.42],'steel',(.32,.28,.25),22,cap=True)
        solid((9.0,CY,.55),(1.3,2.5,1.1))
        for x,y,z,s,a in((5.6,CY-2.0,0,.95,.2),(-5.4,CY+2.2,0,1.05,.4)): crate(x,y,z,s,a)
        for x in np.linspace(-2.4,-1.5,3): PROP.append(('cement_bag',T(x,CY-1.0,D+1.27,1.5+rng.normal(0,.2)),None))
def screw(x,y,z,yaw):  # 外した スクリュー
    BR=(.62,.40,.17)
    with at(T(x,y,z,yaw)):
        for s in(-1,1): bar((-.9,s*.5,.12),(.9,s*.5,.12),.24,.24,'plank',(.7,.7,.7))
        with at(T(0,0,.28,0,0,0)):
            tube([(0,0,0),(0,0,.1),(0,0,.62),(0,0,.80),(0,0,.86)],[.20,.31,.25,.16,.02],'steel',BR,26)
            for k in range(4):
                with at(T(yaw=k*math.pi/2+.2)):
                    r=np.linspace(.2,1.62,12); c=np.linspace(-1,1,9); w=.60*np.sin(np.clip((r-.05)/1.62,0,1)**.8*math.pi)**.6+.05; pit=np.arctan(.62/r); V=np.array([[(R*math.cos(q*W*math.cos(p)/max(R,.3)),R*math.sin(q*W*math.cos(p)/max(R,.3)),.36+q*W*math.sin(p)) for R,W,p in zip(r,w,pit)] for q in c]); th=(.05*(1-(np.abs(c)**2))[:,None]*(1.05-r/1.62*.8))[...,None]*z3
                    for sg in(1,-1): patch('steel',V+sg*th,np.stack([V[...,0],V[...,1]],-1),BR,np.where(np.abs(c)>.95,.5,0)[:,None],None,(1.4,1.2),flip=sg<0)
        solid((0,0,.45),(1.5,1.5,.9)); solid((0,0,.45),(2.6,.9,.8)); solid((0,0,.45),(.9,2.6,.8))
def shop():  # 岸の 作業場（前が 開いている）
    x0,x1,y0,y1,h=-13.5,-3.5,-14.4,-10.2,3.5
    wall((x0,y0),(x1,y0),Q,Q+h+.55,.3,'brick','plaster',[(6.6,8.2,Q,Q+2.3)]); wall((x1,y0),(x1,y1),Q,Q+h,.3,'brick','plaster',[(1.4,2.9,Q,Q+2.3)]); wall((x0,y1),(x0,y0),Q,Q+h,.3,'brick','plaster',[(1.3,2.8,Q,Q+2.3)])
    for x in(x0+.1,-8.5,x1-.1): ibeam((x,y1,Q),(x,y1,Q+h-.1),.2,.2,'steel',(.30,.34,.34)); solid((x,y1,Q+1.7),(.24,.24,3.4))
    ibeam((x0,y1,Q+h-.1),(x1,y1,Q+h-.1),.18,.28,'steel',(.30,.34,.34)); ibeam((x0,(y0+y1)/2,Q+h+.15),(x1,(y0+y1)/2,Q+h+.15),.14,.22,'steel',(.30,.34,.34))
    v=nrm(np.array([0,-1.,.13])); Lv=5.0; corr((x1+.4,y1+.55,Q+h+.02),(-1,0,0),v,x1-x0+.8,Lv,'corr',(.40,.43,.42),nv=3) ; solid((-8.5,-12.2,Q+h+.3),(10.8,5.,.3))
    box((-10.6,-13.6,Q+.46),(2.6,.8,.08),'plank',(.8,.78,.74),.01,uvr=1); [box((-10.6+a*1.15,-13.6+b*.3,Q+.21),(.08,.08,.42),'steel',DK,.006) for a in(-1,1) for b in(-1,1)]; solid((-10.6,-13.6,Q+.25),(2.6,.8,.5))
    PROP.append(('steel_frame_shelves_03',T(-6.4,-13.9,Q,0),None)); solid((-6.4,-13.9,Q+1.1),(2.4,.7,2.2)); PROP.append(('worn_metal_rack',T(-12.9,-11.2,Q,1.57),None)); solid((-12.9,-11.2,Q+.95),(.6,.92,1.9))
    crate(-8.6,-12.2,Q,1.15,.2); crate(-7.7,-12.9,Q,.9,-.3); hang(-9.8,-12.1,Q+3.35,360); hang(-5.4,-12.1,Q+3.35,300)
def plates(x,y,a,n):  # 鋼板の 山
    with at(T(x,y,Q,a)):
        for s in(-1,1): box((s*1.0,0,.06),(.12,1.5,.12),'plank',(.6,.6,.6),.01,lm=False)
        for k in range(n): box((rng.normal(0,.03),rng.normal(0,.03),.14+k*.042),(3.0,1.5,.036),'plate' if k%3 else 'steel',(.46,.40,.36),.005,yaw=rng.normal(0,.012),step=1.,lm=k==n-1)
        solid((0,0,(.12+n*.042)/2),(3.,1.5,.12+n*.042))
def office():
    x0,x1,y0,y1,h=6.8,15.6,12.6,16.5,3.3
    box(((x0+x1)/2,(y0+y1)/2,Q+h/2),(x1-x0,y1-y0,h),'brickw',(.95,.93,.9),.03,skip='b'); box(((x0+x1)/2,(y0+y1)/2,Q+h+.1),(x1-x0+.5,y1-y0+.4,.2),'conw',(.7,.7,.68),.03,skip='b'); solid(((x0+x1)/2,(y0+y1)/2,Q+1.75),(x1-x0+.5,y1-y0+.4,3.5)); officeroof(x0-.25,x1+.25,y0-.2,y1+.2,Q+3.5)
    for x in(8.2,10.0,13.9): box((x,y0-.01,Q+1.75),(1.2,.06,1.1),'glass2',(.05,.06,.07),.006,lm=False); box((x,y0-.05,Q+1.12),(1.4,.18,.09),'granite',(.8,.8,.8),.01,lm=False); [box((x+q,y0-.045,Q+1.75),(.05,.04,1.1),'paint',WHT,.006,lm=False) for q in(-.58,0,.58)]
    box((11.9,y0-.02,Q+1.05),(1.0,.08,2.1),'paint',(.16,.24,.22),.02); walll(11.9,y0,Q+2.75,0,170); dquad('sign',(6.79,14.4,Q+1.8),(0,-1,0),z3,1.5,.75,.01); PROP.append(('exterior_aircon_unit',T(15.61+.35,14.2,Q+.1,1.57),0)); solid((16.0,14.2,Q+.5),(.5,1.,1.))
def ledge(L,H,mat='brickw',h=.62):   # 屋上の 低い ふち（しゃがむと かくれる）
    for a,b in L:
        a=np.array(a,float); b=np.array(b,float); c=(a+b)/2; d=b-a; l=np.hypot(*d); yw=math.atan2(d[1],d[0]); box((c[0],c[1],H+h/2),(l,.22,h),mat,(.72,.70,.68),.012,yaw=yw,skip='b',col=True); box((c[0],c[1],H+h+.035),(l+.04,.30,.07),'granite',(.7,.68,.65),.015,yaw=yw)
def corners(x0,x1,y0,y1,z0,z1,w,mat='conw'):   # 角の 柱（壁と 壁の つなぎ目を かくす）
    for x in(x0,x1):
        for y in(y0,y1): box((x,y,(z0+z1)/2),(w,w,z1-z0),mat,(.74,.73,.71),.015,step=1.2)
def duct(x,y,H,w,d,h):
    box((x,y,H+h/2+.08),(w,d,h),'paint',(.42,.44,.43),.03,col=True,step=.8); box((x,y,H+h+.14),(w+.14,d+.14,.08),'steel',(.36,.37,.38),.01)
    for i in range(6): box((x,y-d/2-.012,H+.28+i*.13),(w*.8,.03,.05),'steel',DK,.004,lm=False)
def posts(L,z):
    for x,y in L: ibeam((x,y,Q),(x,y,z),.14,.14,'steel',DK); solid((x,y,(Q+z)/2),(.16,.16,z-Q)); box((x,y,Q+.02),(.30,.30,.04),'steel',DK,.006,lm=False)
def officeroof(x0,x1,y0,y1,H):   # 事務所の 屋上：北の 外階段と 西の はしご
    i=.11; ledge([((x0,y0+i),(x1,y0+i)),((x1-i,y0),(x1-i,y1)),((x1,y1-i),(9.5,y1-i)),((8.0,y1-i),(x0,y1-i)),((x0+i,y1),(x0+i,13.8)),((x0+i,12.75),(x0+i,y0))],H); corners(x0+i,x1-i,y0+i,y1-i,H,H+.74,.33); duct(12.6,14.6,H,1.9,1.2,1.1)
    stairs((14.9,17.55,Q),(9.5,17.55,H),1.2); deck(7.9,9.5,y1,18.2,H,rail='wn'); posts(((8.0,18.1),(9.4,18.1)),H-.15)
    rungs((x0-.16,13.27),(-1,0),.25+Q,H+.02,.85); climb((x0-.6,13.27,Q),(x0+.95,13.27,H))
def pump():   # 北西の ポンプ小屋：中を 通れて 屋上へ のぼれる
    x0,x1,y0,y1,h=-19.6,-8.4,19.2,25.4,4.1; H=Q+h+.2
    wall((x0,y0),(x1,y0),Q,Q+h,.3,'brickw','plaster',[(1.6,3.4,Q,Q+2.4),(5.4,7.4,Q+1.1,Q+2.5),(8.2,10.0,Q,Q+2.4)]); wall((x1,y0),(x1,y1),Q,Q+h,.3,'brickw','plaster',[(1.0,2.6,Q+1.1,Q+2.5)]); wall((x1,y1),(x0,y1),Q,Q+h,.3,'brickw','plaster',[(1.0,3.0,Q+1.4,Q+3.0),(4.6,6.6,Q+1.4,Q+3.0),(8.2,10.2,Q+1.4,Q+3.0)]); corners(x0,x1,y0,y1,Q,Q+h,.36); wall((x0,y1),(x0,y0),Q,Q+h,.3,'brickw','plaster',[(3.4,5.0,Q,Q+2.4)])
    box(((x0+x1)/2,(y0+y1)/2,H-.1),(x1-x0+.34,y1-y0+.34,.2),'conw',(.68,.68,.66),.02,step=1.2); solid(((x0+x1)/2,(y0+y1)/2,H-.1),(x1-x0+.3,y1-y0+.3,.2))
    a,b,c,d=x0-.17,x1+.17,y0-.17,y1+.17; i=.11; ledge([((a,c+i),(-15.8,c+i)),((-14.6,c+i),(b,c+i)),((b-i,c),(b-i,23.6)),((b-i,25.0),(b-i,d)),((b,d-i),(a,d-i)),((a+i,d),(a+i,c))],H); corners(a+i,b-i,c+i,d-i,H,H+.74,.33); duct(-17.0,23.4,H,2.2,1.3,1.15); duct(-11.6,21.2,H,1.3,2.0,1.1)
    rungs((-15.2,c-.12),(0,-1),Q+.25,H+.02,.85); climb((-15.2,c-.6,Q),(-15.2,c+.95,H))
    stairs((-7.45,17.6,Q),(-7.45,23.5,H),1.25); deck(b,-6.8,23.5,25.1,H,rail='en'); posts(((-6.9,23.6),(-6.9,25.0)),H-.15)
    for x in(-18.2,-15.7,-12.3,-9.6): box((x,21.6,Q+h-.45),(.30,3.4,.08),'steel',DK,.01,lm=False); box((x,21.6,Q+h-.505),(.24,3.2,.03),'lampw',(1.,.86,.66),.004,lm=False)
    for x in(-17.4,-14.0,-10.6): ibeam((x,y0+.1,Q+h-.09),(x,y1-.1,Q+h-.09),.12,.18,'steel',(.30,.34,.34))
    for x in(-15.7,-12.6):   # ポンプ
        with at(T(x,23.9,Q)):
            box((0,0,.12),(1.7,1.0,.24),'conw',(.75,.75,.74),.02); tube([(-.7,0,.72),(-.68,0,.72),(.1,0,.72),(.12,0,.72)],[.1,.36,.36,.1],'paint',(.12,.26,.20),22); tube([(.12,0,.72),(.75,0,.72)],.24,'steel',(.36,.35,.33),18,cap=True); tube([(-.3,0,1.0),(-.3,0,2.2),(-.3,.5,2.5),(-.3,1.3,2.5)],.12,'paint',(.42,.22,.14),14); solid((0,0,.6),(1.7,1.,1.2))
def yards2():   # 北と 南の 置き場
    k=Q+2.595; R2=math.pi/2
    container(2.0,23.2,Q,0,12.19,TEAL,'KAIRYU','id3'); container(4.9,23.2,k,.02,6.06,GRY,'OSTMARE','id0'); rungs((-4.33,23.2),(-1,0),Q+.25,k+.02,.8); climb((-4.8,23.2,Q),(-3.3,23.2,k)); rungs((1.72,23.2),(-1,0),k+.2,k+2.61,.8); climb((1.25,23.2,k),(2.8,23.2,k+2.595))
    container(17.6,22.6,Q,R2,6.06,ORG,'NORDVIK','id2',doors=(3.9,3.9),open_=True)
    container(-17.2,-20.2,Q,0,6.06,BLU,'NORDVIK','id1',doors=(3.9,3.9),open_=True); container(1.0,-21.6,Q,0,12.19,RED,'NORDVIK','id0'); container(-2.0,-21.6,k,-.02,6.06,GRN,'KAIRYU','id2'); rungs((7.33,-21.6),(1,0),Q+.25,k+.02,.8); climb((7.8,-21.6,Q),(6.3,-21.6,k)); rungs((1.22,-21.6),(1,0),k+.2,k+2.61,.8); climb((1.7,-21.6,k),(.1,-21.6,k+2.595))
    container(15.6,-19.0,Q,R2,6.06,GRY,'OSTMARE','id3'); plates(10.6,-18.2,.1,14); plates(-8.6,-21.8,1.5,16); plates(11.8,21.0,1.5,12)
    for x,y,z,s,a in((-12.0,-17.6,0,1.25,.1),(-10.8,-17.4,0,1.1,-.2),(-11.6,-17.5,1.25,.95,.3),(3.4,-17.2,0,1.2,.2),(19.8,-17.4,0,1.25,-.1),(20.6,-22.6,0,1.2,.1),(-21.8,-16.4,0,1.2,.1),(-22.2,20.6,0,1.25,.1),(-2.4,19.2,0,1.2,.15),(-1.2,19.0,0,1.05,-.2),(13.6,24.6,0,1.25,.1),(21.6,19.4,0,1.2,0),(21.5,20.7,0,1.1,.2),(-10.4,20.6,0,1.05,.2)): crate(x,y,Q+z,s,a)
    for n,x,y,a in(('concrete_road_barrier_02',-5.4,-18.4,.1),('concrete_road_barrier_02',12.6,-22.6,1.5),('concrete_road_barrier_02',-20.0,-22.4,1.4),('concrete_road_barrier_02',4.4,19.6,.1),('concrete_road_barrier_02',20.6,24.6,.2),('concrete_road_barrier',7.4,-16.9,.2),('concrete_road_barrier',-14.6,-23.0,.1),('concrete_road_barrier',-21.6,24.0,1.5),('concrete_road_barrier',9.6,24.6,1.4)):
        PROP.append((n,T(x,y,Q,a),None)); solid((x,y,Q+(.41 if n[-1]=='r' else .55)),(1.52,.6,.82) if n[-1]=='r' else (1.57,.44,1.1),a)
    for x,y in((-6.2,-16.2),(-5.6,-16.5),(18.2,-23.4),(-4.6,25.6),(16.0,19.2)): PROP.append(('barrel_03',T(x,y,Q,rng.random()*6),None)); solid((x,y,Q+.46),(.55,.55,.93))
    PROP.append(('covered_car',T(21.0,-13.0+.0,Q,1.5),None)) if 0 else None
    with at(T(0,0,Q)):
        pallets(14.9,-15.9,.1,6); pallets(-.6,-18.0,1.3,5); pallets(8.2,20.6,.2,5)
        for x,y in((-21.6,-19.0),(9.0,-23.6),(20.0,17.6),(-5.0,21.2)):   # 照明の 柱（明るさは 焼きつけ）
            seg((x,y,0),(x,y,7.6),.085,'steel',(.33,.35,.35),12); box((x,y,.06),(.46,.46,.12),'conw',(.8,.8,.8),.02); solid((x,y,2),(.22,.22,4)); bar((x-.7,y,7.5),(x+.7,y,7.5),.08,.08,'steel',DK)
            for q in(-.5,.5): box((x+q,y,7.4),(.42,.34,.12),'steel',DK,.01,lm=False); box((x+q,y,7.325),(.38,.30,.02),'lampw',WARM,.003,lm=False)
def bounds2():
    # 北と 南の 壁、西の 門
    wall((24,YN-.1),(-24,YN-.1),Q,Q+3.4,.35,'brick','brick',[]); box((0,YN-.1,Q+3.47),(48,.5,.14),'granite',(.75,.73,.7),.03,skip='b',step=2); wall((-24,YS+.1),(24,YS+.1),Q,Q+2.6,.3,'conw','conw',[]); box((0,YS+.1,Q+2.66),(48,.44,.12),'granite',(.75,.73,.7),.03,skip='b',step=2)
    solid((0,YN-.05,Q+3),(50,.4,8)); solid((0,YS+.05,Q+3),(50,.4,8))
    for y in np.arange(YS+.1,YN-.2,2.3): w=min(2.28,YN-.2-y); box((-24.0,y+w/2,Q+1.4),(.18,w,2.8),'conw',[rng.uniform(.8,1.)]*3,.02,skip='b'); box((-24.0,y,Q+1.45),(.26,.18,2.9),'conw',(.75,.75,.75),.02,skip='b')
    solid((-24.0,1,Q+3),(.3,54,8)); [solid((23.9,y,Q+2.5),(.3,w,7)) for y,w in((-15.4,18.2),(17.7,18.6))]; fence2=[fence_((24.0,YS+.1),(24.0,-6.4)),fence_((24.0,8.4),(24.0,YN-.2))]
def fence_(a,b):
    with at(T(0,0,Q)): fence(a,b)
def far2():
    with at(dens=.4): flat(-64,-24.1,-60,60,'conc',Q-.01,5); flat(-24.1,24.2,YN,60,'conc',Q-.01,5); flat(-24.1,24.2,-60,YS,'conc',Q-.01,5)
    for s,y0,y1 in((1,8.,60.),(-1,-60.,-6.)): A,V=np.meshgrid(np.linspace(y0,y1,8),np.linspace(-1,Q,3)); patch('conw',np.stack([A*0+24.2,A,V],-1),np.stack([A,V],-1),(.6,.6,.56),0,np.broadcast_to(np.array([1.,0,0]),(*A.shape,3)),(20,2))
    with at(T(0,0,Q),lm=True,dens=.22,far=True):
        for x,y,yaw,L,t,b,n in((-29,-9,1.5708,12.19,RED,None,2),(-32,-6,1.5708,12.19,TEAL,None,3),(-35,-9,1.5708,12.19,BLU,None,4),(-29,8,1.5708,6.06,GRN,None,2),(-12,-28,0,12.19,ORG,None,2),(3,-28,0,12.19,BLU,None,3),(17,-29,0,6.06,RED,None,2)):
            for k in range(n): container(x,y,k*2.595,yaw+rng.normal(0,.008),L,[TEAL,RED,BLU,ORG,GRY,GRN][(int(x*3)+k)%6] if k else t,None,'id0',nocol=True,far=True)
        for x,y,w,d,h,m in((-40,14,18,22,11,'brick'),(-10,42,30,16,12,'brickw'),(20,45,20,14,15.5,'brick'),(-14,-42,34,16,10,'plaster'),(16,-44,18,14,14,'brickw')):
            box((x,y,h/2),(w,d,h),m,[rng.uniform(.65,.9)]*3,.03,skip='b',step=5)
            for i in range(int(w/3)):
                for j in range(int((h-2)/3)):
                    for sd in(-1,1): q=(x-w/2+1.7+i*3,y+sd*(d/2+.02),2.6+j*3); box(q,(1.5,.05,1.7),'glass2',(.05,.06,.07),.01,lm=False); box((q[0],q[1]+sd*.04,q[2]-.95),(1.8,.16,.12),'granite',(.7,.7,.7),.01,lm=False)
        with at(T(-44,-14,0,.6)): crane(True)
    with at(T(66,0,3.95,1.571)): ship(4,0,0)
    with at(T(0,0,3.95,1.5708),lm=True,dens=.22,far=True):
        A=np.linspace(-95,95,80); Bb=np.linspace(-1,1,4); P=np.stack([np.stack([A,np.full_like(A,-112)+b*4+np.sin(A*.9)*.4,np.where(abs(b)<.5,1.0,-2.0)+rng.normal(0,.25,80)],-1) for b in Bb]); patch('conw',P,P[...,:2],(.5,.5,.5),0,None,(20,3)); tube([(30,-112,0),(30,-112,2),(30,-112,2.2),(30,-112,11),(30,-112,11.2),(30,-112,12.2),(30,-112,12.4),(30,-112,14)],[2.4,2.4,1.5,1.0,1.5,1.5,.8,.7],'paint',(.62,.12,.09),18)
def bulk(x,y,z,e,c=(1.,.80,.58)):   # 天井に つけた 作業灯（金網つき）
    lamp(x,y,z-.17,0,.02,-1,c,e,82,'hang'); box((x,y,z-.02),(.34,.20,.04),'steel',DK,.006,lm=False); tube([(x-.13,y,z-.085),(x+.13,y,z-.085)],[.045,.045],'lampw',c,12,cap=True)
    for k in(-.13,-.045,.045,.13): t=np.linspace(0,math.pi,9); tube(np.c_[np.full(9,x+k),y+.08*np.cos(t),z-.03-.12*np.sin(t)],.006,'steel',DK,6)
    tube([(x+.17,y,z-.02),(x+.5,y,z-.03),(x+1.1,y+.05,z-.03)],.011,'black',(.03,.03,.03),6)
def build():
    ground(); gate(); hull(); blocks(); scaf(-1); scaf(1); scaf2(-8.4,-6.6,CY+B+.02,6.15,'n',(-11.4,5.4,0),(-8.4,5.4,H0),((-8.3,6.07),(-6.7,6.07),(-6.7,4.75)),(((-6.65,4.7),(-6.65,6.1)),)); scaf2(5.7,7.6,-3.5,-1.95,'s',(10.6,-2.9,0),(7.6,-2.9,H0),((5.8,-3.42),(7.5,-3.42),(5.8,-2.1)),(((5.75,-3.45),(5.75,-2.2)),)); gang(9.2,PY0-.1,CY-2.72); gang(-6,PY0-.1,CY-B+.05); gang(7,PY1+.1,CY+B-.02); ondeck(); shop(); office(); pump(); yards2(); bounds2()
    # 底 ⇄ 岸 の階段
    stairs((-9.4,-5.32,0),(-15.1,-5.32,Q),1.15); deck(-16.4,-15.1,-6.0,-4.72,Q,rail='nw'); [solid((x,-4.8,1.6),(.12,.12,3.2)) or ibeam((x,-4.8,0),(x,-4.8,Q-.2),.12,.12,'steel',DK) for x in(-16.3,-15.2)]
    stairs((11.4,7.32,0),(17.1,7.32,Q),1.15); deck(17.1,18.4,6.72,8.0,Q,rail='se'); [solid((x,6.8,1.6),(.12,.12,3.2)) or ibeam((x,6.8,0),(x,6.8,Q-.2),.12,.12,'steel',DK) for x in(17.2,18.3)]
    stairs((-14.4,-1.4,0),(-18.55,-1.4,Q),1.7); stairs((15.6,1.0,0),(20.5,1.0,Q),1.7)
    # 岸の ふちの 手すり（飛びおりられる すき間を のこす）
    for a,b in(((-14.6,-6.05),(-7.2,-6.05)),((-4.6,-6.05),(2.5,-6.05)),((10.1,-6.05),(17.5,-6.05)),((-15.5,8.05),(-7,8.05)),((-2.5,8.05),(5.6,8.05)),((8.4,8.05),(16.6,8.05)),((-18.55,.1),(-18.55,6.3)),((-18.55,-5.6),(-18.55,-2.8))): railing((*a,Q),(*b,Q))
    with at(T(11.2,0,Q),dens=.6): crane(north=False)
    # コンテナ・鋼材・遮蔽物
    container(-15.0,13.2,Q,0,6.06,BLU,'KAIRYU','id1'); container(-14.6,13.3,Q+2.595,.05,6.06,GRY,'OSTMARE','id2'); container(19.0,-11.6,Q,math.pi/2,6.06,RED,'NORDVIK','id0'); container(2.4,-12.4,Q,0,6.06,ORG,'OSTMARE','id2',doors=(3.9,3.9),open_=True); container(-21.6,-11.4,Q,math.pi/2,6.06,GRN,'OSTMARE','id3')
    screw(-5.6,12.2,Q,.3); plates(1.6,13.8,.06,9); plates(1.4,11.0,-.08,14); plates(6.4,-9.0,1.5,12); plates(-18.9,11.2,1.5,10)
    for x,y,z,a in((-17.6,-8.6,Q,.3),(-1.0,-8.4,Q,-.1),(16.4,-8.8,Q,.15),(-10.2,10.2,Q,.1),(4.8,10.0,Q,-.2),(18.6,10.8,Q,1.4),(-20.6,1.6,Q,1.57),(21.42,-4.7,Q,.06),(21.42,6.3,Q,0),(-15.8,4.4,0,.4),(16.9,-3.6,0,-.3),(9.6,-4.2,0,.1),(-7.6,6.6,0,-.1)): PROP.append(('concrete_road_barrier_02',T(x,y,z,a),None)); solid((x,y,z+.55),(1.57,.44,1.1),a)
    for x,y,z,a in((-20.9,6.4,Q,.1),(-20.4,-4.6,Q,-.2),(13.6,-3.9,0,.2),(-14.6,6.3,0,1.2),(12.8,5.4,0,.1),(-1.,15.4,Q,0)): PROP.append(('concrete_road_barrier',T(x,y,z,a),None)); solid((x,y,z+.41),(1.52,.6,.82),a)
    for x,y,z,s,a in((-16.9,1.6,0,1.2,.1),(-16.7,2.9,0,1.1,-.2),(-16.8,2.1,1.2,.95,.3),(18.3,-1.9,0,1.2,.2),(18.4,4.1,0,1.2,-.1),(18.2,4.0,1.2,.9,.4),(-22.4,4.2,Q,1.2,0),(-22.5,2.9,Q,1.1,.2),(22.6,1.0,Q,1.1,.1),(8.2,-13.2,Q,1.25,.2),(9.5,-13.4,Q,1.1,-.1),(3.0,3.3,H0,1.05,.2),(3.6,-1.3,H0,.95,-.3),(17.6,14.6,Q,1.25,.1),(18.9,14.9,Q,1.1,.3),(-9.6,14.9,Q,1.2,.1),(-.6,9.6,Q,1.1,.5)): crate(x,y,z,s,a)
    P=lambda n,*a,o=None:PROP.append((n,T(*a),o)); S3=lambda x,y,z,w,d,h,a=0:solid((x,y,z+h/2),(w,d,h),a)
    P('portable_generator',-17.4,-4.0,0,.4); S3(-17.4,-4.0,0,.8,.6,.6,.4); P('industrial_storage_cart',14.6,11.0,Q,.2); S3(14.6,11.,Q,1.5,1.,1.3,.2); P('hand_truck',-3.9,-9.9,Q,2.8); P('barrel_03',-2.3,-14.0,Q,1.); P('barrel_03',-1.6,-13.8,Q,2.); S3(-1.95,-13.9,Q,1.2,.6,.93); P('water_manhole_cover',-19.8,-1.6,Q,0); P('water_manhole_cover',6.,14.8,Q,0); P('lifebuoy',-7.62,CY-1.4,D+1.6,0); P('metal_trash_can',16.5,12.2,Q,1.6); S3(16.6,12.2,Q,.6,1.2,.8); P('covered_car',-8.4,13.4,Q,1.35) if 0 else None; P('ladder_sectioned_01',-3.62,-13.0,Q,1.57); P('korean_fire_extinguisher_01',-13.3,-10.9,Q,0); P('trashbag',17.4,15.6,Q,.4)
    for i in range(3): P('old_tyre',20.0-.0,-13.9+.0,Q+.09+.165*i,i,math.pi/2)
    S3(20.,-13.9,Q,.6,.6,.5)
    with at(T(0,0,Q)):
        for x,y,r in((-10.4,-7.6,.42),(9.2,9.6,.36)):
            t=np.linspace(0,2*np.pi*13,420); R=r-.045*((t/(2*np.pi))%4)-.02; tube(np.c_[x+R*np.cos(t),y+R*np.sin(t),.028+.05*np.floor(t/(2*np.pi)/4)+.004*np.sin(t*1.7)],.026,'rope',(1,1,1),7)
    for x,y,a in((3.9,-8.0,.2),(-12.3,10.4,-.2)):
        with at(T(0,0,Q)): pallets(x,y,a,5)
    Bk=lambda n,x,y,z=0,a=0:BRK.append(dict(m=n,p=[x,y,z],a=a))
    for a in(('Barrel_01',-13.0,3.6),('Barrel_01',14.4,-1.9),('Barrel_01',5.2,-8.2,Q),('Barrel_01',-4.1,10.2,Q),('Barrel_01',4.2,CY+2.7,H0),('Barrel_02',-12.4,4.2),('Barrel_02',-19.6,-8.9,Q),('Barrel_02',12.6,10.0,Q),('small_lpg_tank',-4.6,-10.7,Q),('small_lpg_tank',19.9,-8.0,Q),('small_lpg_tank',6.,CY-2.6,D),('plastic_crate_01',-7.3,-10.8,Q,.3),('plastic_crate_01',.4,-2.0+CY,H0,.5),('plastic_crate_03',10.6,-4.9,0,.4)): Bk(*a)
    seg((-23.4,-13.9,Q),(-23.4,-13.9,Q+9.5),.05,'paint',WHT,10); solid((-23.4,-13.9,Q+1.5),(.14,.14,3)); seg((23.4,9.2,Q),(23.4,9.2,Q+9.5),.05,'paint',WHT,10); solid((23.4,9.2,Q+1.5),(.14,.14,3)); far2()
    # 灯り（10まで）
    bulk(4.0,CY-1.5,4.44,260); bulk(-1.9,CY+1.6,4.44,190); bulk(-6.2,CY+1.1,KB-.01,120,COLD); bulk(3.2,CY-1.1,KB-.01,120,COLD)
    for x,y,z,a,dx,dy in((-17.4,6.6,0,-.9,1,-.55),(19.4,-4.9,0,2.4,-1,.5)): PROP.append(('flood_lights',T(x,y,z,a),'stand')); S3(x,y,z,.35,.35,1.6); lamp(x,y,z+1.95,dx,dy,-.10,COLD,230,64)
    fl(11.2-0,-6.0,Q+6.45,-.3,.6,-1,COLD,300,68); 
CFG=dict(map='dock',lift=[[-18.5,20.5,-8.,6.,-.1,3.3,1.7,.014]],grid=[-24.,25,-25.,27,2.],nb=[-23.6,23.6,-26.6,24.1],bx=[-24.2,24.2,-27.,24.6],sb=[-24.5,24.5,-27.3,24.8],ah=11.,b=[-23.6,23.6,-26.6,24.1],sea=[24.2,-520,520,520,2.4],pz=[.4,1.7,4.1,7.6],nh=11.,q=Q,top=14.,rain=0,wet=.34,fog=.0058,sq=0,shed=[-5,5,-(CY+B),-(CY-B),H0-.1,4.45],env=[[4,Q+3.6,-10],[0,3.2,-CY]],sp=[[[-23.4,-19.6,-24.,22.,Q]],[[20.4,23.4,-24.,22.,Q]]],sp1=[[[-23.4,-19.6,-11.,11.,Q]],[[20.9,23.4,-11.,11.,Q]]],zone=[['A',-8.5,Q,12.2,3.4],['B',0,H0,-CY,3.4],['C',10.6,Q,-10.4,3.4]],site=[['A',9.6,Q,-10.2],['B',10.4,Q,9.6]],tide=[PX0,PX1,-PY1,-PY0,.95],jet=[[20.1,.85,2.6],[20.1,.85,-4.6]],flag=[[-23.4,Q+9.5,13.9,0],[23.4,Q+9.5,-9.2,1]],water=[(24.2,-300,300,300,2.4)])
