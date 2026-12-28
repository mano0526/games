# 舟屋の入り江：2対2の ための 夕暮れの 小さな 町（42×29m）。まん中に 海が 入りこむ（落ちると 終わり）
# 渡る道は 3本：沖の 浮き桟橋（低い）・板橋（近いが 丸見え）・2階どうしの 渡り廊下（強いが 両がわから はさまれる）。北は 魚市場の 通りで 地つづき
from map import *
import lib
from yard import house,pole,concr,lowb
from sig import sig
from slope import vert,W,flat,lamp_post,planter,laundry
x3=np.array([1.,0,0]); y3=np.array([0,1.,0]); XB=21.; Y0,Y1=-15.,13.5; IX,IY=3.5,6.; TOP=2.6; r8=np.random.default_rng(88)
A_=(4.6,11.4,-11.2,-5.6,3.2); B_=(4.6,11.9,-3.4,3.6,5.2)      # 舟屋 南（1階だて）・北（2階だて）：x0 x1 y0 y1 高さ
YAKI=(.40,.33,.29); YAKI2=(.52,.41,.33); SHIRO=(1.35,1.30,1.18); INN=(.84,.80,.72); WOOD=(.62,.48,.36)
def so(x0,x1,y0,y1,z0,z1): solid(((x0+x1)/2,(y0+y1)/2,(z0+z1)/2),(abs(x1-x0),abs(y1-y0),z1-z0))
def X(s,a,b): return (min(s*a,s*b),max(s*a,s*b))
def ground_():
    for s in(-1,1):
        f=lambda a,b,y0,y1,m,d=1.3,t=(1,1,1):flat(s*a,s*b,y0,y1,0,m,t,1.)
        with at(dens=1.3): f(IX+.3,XB,Y0,-11.2,'conc'); f(IX+.3,A_[0],-11.2,IY,'conc',t=(.94,.92,.88)); f(A_[1],XB,-11.2,-3.4,'cobble'); f(A_[0],A_[1],-5.6,-3.4,'cobble'); f(B_[1],XB,-3.4,3.6,'cobble'); f(A_[0],XB,3.6,Y1,'cobble'); f(0,A_[0],IY+.3,Y1,'cobble')
        so(*X(s,IX,XB+1),Y0-.6,Y1+1,-3,0); vert((s*IX,IY),(s*IX,Y0),-2.9,-.1,'conw',(.74,.72,.68),s)
        y=Y0
        while y<IY-.05: l=min(r8.uniform(.9,1.4),IY-y); box((s*(IX+.15),y+l/2,-.09),(.31,l-.010,.2),'granite',[r8.uniform(.78,1.03)]*3,.016,skip='b',step=0); y+=l
        x=IX
        while x<64: l=r8.uniform(1.4,1.9); box((s*(x+l/2),Y0-.32,-.06),(l-.012,.62,.30),'granite',[r8.uniform(.72,1.)]*3,.03,skip='b',step=.6); x+=l
        for k in range(6): A,B=np.meshgrid(np.linspace(IX+k*10,IX+k*10+10,11),np.linspace(-2.9,-.12,5)); patch('conw',np.stack([A*s,A*0+Y0-.55,B],-1),np.stack([A,B],-1),(.8,.8,.8),0,None,(10,2.8),flip=s<0)
        for y in(-13.6,-7.4,-1.0,4.6): bollard(s*(IX+.32),y) if 0 else None
        for y in(-9.0,-6.6,-.2,2.8): PROP.append(('old_tyre',T(s*(IX-.12),y,-.72,s*math.pi/2,0,0,1.4),None))
        # 石がきの 潮のあと（ぬれて 黒い 帯）と 藻
        P=np.array([[(s*(IX-.006),y,z) for y in np.linspace(Y0,IY,14)] for z in(-1.6,-1.15,-.85)]); patch('conw',P,P[...,1:],(.20,.23,.17),0,np.broadcast_to(np.array([-s*1.,0,0]),P.shape),None,flip=s>0)
    with at(dens=.4):
        for s in(-1,1): flat(s*XB,s*70,Y0,Y1+14,-.002,'conc',(1,1,1),4)
        flat(-XB,XB,Y1,Y1+14,-.002,'cobble',(1,1,1),3)
    so(-IX,IX,IY,Y1+1,-3,0); vert((-IX,IY),(IX,IY),-2.9,-.1,'conw',(.74,.72,.68)); x=-IX
    while x<IX-.05: l=min(r8.uniform(.9,1.4),IX-x); box((x+l/2,IY+.15,-.09),(l-.010,.31,.2),'granite',[r8.uniform(.78,1.03)]*3,.016,skip='b',step=0); x+=l
    solid((0,Y0-.75,4),(2*XB+2,.3,9),0,1)
    for x in(-18.,-7.4,7.4,18.): bollard(x,Y0+.3)
def gable(s,a,b,y0,y1,h,rise,c,wm,ov=.62,inner=1):      # 瓦の 切り妻。妻は 水と 路地を 向く
    ym=(y0+y1)/2; d=(y1-y0)/2; n=max(5,int((b-a)/1.1))
    for q in(-1,1):
        P=np.array([[(x,ym+q*(d+ov)*t,h+rise*(1-t*(d+ov)/d*.97)+.10+.03*math.sin(t*3)) for x in np.linspace(s*(a-.5),s*(b+.5),n)] for t in np.linspace(0,1,5)]); U=np.stack([P[...,0],np.hypot(P[...,1]-ym,P[...,2]-h)],-1)
        patch('kawa',P,P[...,:2],(.95,.97,1.),0,None,(b-a+1,d+ov),flip=(q*s)>0); patch('plank',P-[0,0,.09],P[...,:2],(.34,.27,.22),0,None,(b-a+1,d+ov),flip=(q*s)<0)
        e=P[-1]; bar(e[0]-[0,0,.05],e[-1]-[0,0,.05],.05,.14,'plank',(.36,.29,.24)); tube([p+[0,q*.07,-.06] for p in(e[0],e[-1])],.055,'steel',(.34,.36,.34),8)
        for xe in(s*(a-.5),s*(b+.5)): bar((xe,ym,h+rise+.02),(xe,ym+q*(d+ov),h+rise*(1-(d+ov)/d*.97)+.02),.05,.20,'plank',(.32,.26,.21))
    seg((s*(a-.55),ym,h+rise+.16),(s*(b+.55),ym,h+rise+.16),.10,'kawa',(.9,.92,.95),10)
    for x,sg in((a,-1),(b,1)):
        for off,m,t,k in((0,wm,c,sg),(-sg*.24,'plank' if inner else wm,(.44,.35,.28),-sg)):
            P=np.array([[(s*(x+off),ym+k_*d,h+v*rise*(1-abs(k_))) for k_ in(-1,-.5,0,.5,1)] for v in(0,.5,1)]); nx=k*s; patch(m,P,P[...,1:],t,0,np.broadcast_to(np.array([nx*1.,0,0]),P.shape),(2*d,rise),flip=nx<0)
    so(*X(s,a-.4,b+.4),y0-.4,y1+.4,h+.35,h+rise)
def trim(s,box4,h,walls,c=(.42,.33,.27),mid=()):      # 角柱・戸と 窓の わく・土台の 石・たての 押し縁
    a,b,y0,y1=box4
    for x,y in((a,y0),(b,y0),(a,y1),(b,y1)): box((s*x,y,h/2+.12),(.29,.29,h-.24),'plank',c,.014,skip='bt',step=1.2); box((s*x,y,.12),(.36,.36,.24),'granite',(.78,.76,.72),.02,skip='b')
    for p,q,op,bat in walls:
        L=math.hypot(q[0]-p[0],q[1]-p[1]); d=np.array([(q[0]-p[0])/L*s,(q[1]-p[1])/L,0.]); n=np.array([(q[1]-p[1])/L*s,-(q[0]-p[0])/L,0.]); O=np.array([s*p[0],p[1],0.])+n*.125; f=lambda u,v,o=.02:O+d*u+z3*v+n*o
        for u0,u1,v0,v1 in op:
            for u in(u0-.05,u1+.05): bar(f(u,v0),f(u,v1),.10,.07,'plank',c)
            bar(f(u0-.18,v1+.06),f(u1+.18,v1+.06),.14,.09,'plank',c)
            if v0%2.6>.3: bar(f(u0-.14,v0-.04,.05),f(u1+.14,v0-.04,.05),.08,.14,'plank',c)
        cut=sorted((u0-.12,u1+.12) for u0,u1,v0,v1 in op if v0<.2); u=.18
        for g0,g1 in cut+[(L-.18,L)]:      # 土台の 石
            if g0-u>.1: m=(f(u,.11,-.01)+f(g0,.11,-.01))/2; w=g0-u; box(m,(w,.10,.22) if abs(d[0])>.5 else (.10,w,.22),'granite',(.76,.74,.70),.014,skip='b',step=1.)
            u=max(u,g1)
        if bat:
            for u in np.arange(.62,L-.3,.93):
                z=.24
                for v0,v1 in sorted((v0-.10,v1+.14) for u0,u1,v0,v1 in op if u0-.16<u<u1+.16)+[(h,h+1)]:
                    if v0-z>.12: bar(f(u,z,.012),f(u,min(v0,h),.012),.055,.03,'plank',tuple(np.array(c)*.95))
                    z=max(z,v1)
        for v in mid: 
            u=.14
            for g0,g1 in sorted((u0-.1,u1+.1) for u0,u1,v0,v1 in op if v0-.1<v<v1+.1)+[(L-.14,L)]:
                if g0-u>.1: bar(f(u,v),f(g0,v),.16,.06,'plank',c)
                u=max(u,g1)
def frame(s,a,b,y0,y1,h,ys=()):      # 柱と はり（中）
    for x in(a+.32,b-.32):
        for y in(y0+.32,y1-.32): box((s*x,y,h/2),(.15,.15,h),'plank',(.42,.33,.27),.01,skip='bt',step=1.2)
    for y in ys: bar((s*(a+.2),y,h-.12),(s*(b-.2),y,h-.12),.14,.22,'plank',(.40,.31,.25)); so(*X(s,a+.2,b-.2),y-.08,y+.08,h-.24,h)
def boat(x,y,z,a,L=5.6,B=1.7,D=.72,c=(.80,.82,.80),c2=(.10,.24,.44),col=0,load=1):      # 木の 小舟
    with at(T(x,y,z,a)):
        n=15; t=np.linspace(0,1,n); hb=B/2*np.where(t<.45,.80+.20*np.sin(t/.45*np.pi/2),np.cos(np.clip((t-.45)/.55,0,1)**1.7*np.pi/2*.97)); sh=D*(1+.55*np.clip((t-.35)/.65,0,1)**2+.10*(1-t)**3); ke=D*.55*np.clip((t-.80)/.2,0,1)**2; xx=(t-.5)*L
        for q in(-1,1):
            for inn in(0,1):
                k=.04*inn; V=np.linspace(0,1,7); P=np.array([[(xx[i]-(k if i==n-1 else 0),q*max(.01,(hb[i]-k)*(.42+.58*v**.62) if v>0 else (hb[i]-k)*.40),ke[i]+k+(sh[i]-ke[i]-k)*v) for i in range(n)] for v in V]); U=np.stack([P[...,0],P[...,2]],-1); f=(q>0)^(inn==1)
                patch('paint' if not inn else 'plank',P[:5],U[:5],c if not inn else (.60,.50,.40),.2,None,None,flip=not f if 1 else f); patch('paint' if not inn else 'plank',P[4:],U[4:],c2 if not inn else (.60,.50,.40),.3,None,None,flip=not f)
            tube([(xx[i],q*hb[i],sh[i]+.012) for i in range(n)],.030,'plank',(.52,.40,.30),6)
        P=np.array([[(xx[i],q*hb[i]*.40,ke[i]+.05) for i in range(n)] for q in(-1,1)]); patch('plank',P,P[...,:2],(.55,.46,.37),.1,np.broadcast_to(z3,P.shape),None); patch('paint',P-[0,0,.06],P[...,:2],c,.1,np.broadcast_to(-z3,P.shape),None,flip=True)
        tube([(L/2-.05+.05*q,0,ke[-1]-.06+(sh[-1]-ke[-1]+.16)*q) for q in np.linspace(0,1,5)],[.075,.08,.085,.085,.07],'plank',(.50,.39,.30),8,cap=True)      # 水押し（へさきの 柱）
        box((-L/2+.02,0,sh[0]*.56),(.05,hb[0]*1.8,sh[0]*.88),'plank',(.56,.46,.36),.01,step=0,lm=False)
        for u in(-.26,.02,.24): w=float(np.interp(u+.5,t,hb)); box((u*L,0,D*.66),(.24,w*1.86,.035),'plank',(.62,.52,.42),.006,step=0,lm=False)
        if load: 
            P0=[(-.9+.5*math.cos(k*.8)*(.5+.02*k),.28*math.sin(k*.8)*(.5+.02*k),.12+.012*k) for k in range(26)]; tube(P0,.022,'rope',(.30,.62,.58),6); PROP.append(('plastic_crate_01',T(1.0,.05,.10,.3),None))
        if col: solid((-L*.055,0,D*.55),(L*.91,B*.92,D*1.1)); solid((L*.40,0,D*.75),(L*.24,B*.55,D*1.5))
def net(x,y,z,r=.62,h=.55,c=(.16,.42,.36)):      # 積んだ 網と 浮き
    t=np.linspace(0,1,170); R=r*np.sqrt(1-t*.92)*(1+.10*np.sin(t*71)); th=t*2*np.pi*15; P=np.c_[x+R*np.cos(th),y+R*np.sin(th)*.86,z+.03+h*t+.035*np.sin(th*3.3)]; tube(P,.034,'rope',c,6); tube(P[::-1]*[1,1,1]+[.03,-.02,.02],.026,'rope',tuple(np.array(c)*.7),5)
    for k in range(9): a=k*2.4; q=.8-k*.05; p=np.array([x+r*q*math.cos(a),y+r*q*math.sin(a)*.86,z+h*(.45+.05*k)]); tube([p+[0,0,d] for d in(-.055,-.045,0,.045,.055)],[.01,.045,.062,.045,.01],'rubber',(.62,.20,.07) if k%2 else (.70,.60,.34),9)
    solid((x,y,z+h*.55),(r*1.6,r*1.4,h*1.1))
def floats(a,b,z,n=9):      # 軒に つるした ガラスの 浮き玉
    a=np.array([*a,z]); b=np.array([*b,z]); c=catenary(a,b,.16,n+2); tube(c,.010,'rope',(.6,.5,.36),5)
    for i in range(1,n+1): p=c[i]-z3*.13; R=.082+.02*(i%3); seg(c[i],p+z3*R,.005,'rope',(.6,.5,.36),4,div=9); th=np.linspace(-1,1,9)*np.pi/2; tube([p+z3*R*math.sin(q) for q in th],[max(.004,R*math.cos(q)) for q in th],'glass2',[(.05,.16,.13),(.04,.12,.17),(.13,.12,.05)][i%3],12)
def rack(x0,x1,y,z=0):      # 魚の 干し棚
    for x in(x0,(x0+x1)/2,x1): [seg((x,y+q*.36,z),(x,y+q*.05,z+1.75),.024,'plank',(.5,.4,.32),7) for q in(-1,1)]
    for zz,q in((1.70,.0),(1.15,.17),(1.15,-.17)): seg((x0-.15,y+q,z+zz),(x1+.15,y+q,z+zz),.018,'plank',(.56,.45,.36),7)
    for zz,q in((1.70,0),(1.15,.17),(1.15,-.17)):
        for x in np.arange(x0+.1,x1,.17):
            if r8.random()<.86:
                l=r8.uniform(.24,.34); w=r8.uniform(.06,.085); t=np.linspace(0,1,6); W_=w*np.array([.35,1,.95,.7,.28,.75]); P=np.array([[(x+k*W_[i],y+q+r8.normal(0,.003),z+zz-.02-l*t[i]) for k in(-1,0,1)] for i in range(6)]); c=np.array((.60,.44,.30))*r8.uniform(.75,1.15); patch('rubber',P,P[...,[0,2]],c,0,None,None); patch('rubber',P,P[...,[0,2]],c*.9,0,None,None,flip=True)
    solid(((x0+x1)/2,y,z+.88),(x1-x0+.2,.42,1.76))
def side(s):
    e=s>0; c1=[(.50,.60,.66),YAKI][e]; c2=[(1.34,1.30,1.20),(.92,.74,.55)][e]; m2=['stuc','siding'][e]
    # ---- 舟屋 南（1階だて）。まん中に 引き上げた 舟
    a,b,y0,y1,h=A_; R=lambda S_,E_,N_,O_:(((a,y0),(b,y0),S_),((b,y0),(b,y1),E_),((b,y1),(a,y1),N_),((a,y1),(a,y0),O_))
    ws=R([(1.0,2.6,1.05,2.05),(4.4,5.7,0,2.15)],[(2.0,3.5,0,2.2)],[(2.4,3.8,0,2.2),(4.8,6.0,1.05,2.0)],[(1.2,4.4,0,2.5)])
    for p,q,o in ws: W(s,p,q,0,h,'siding','plank',o,c1,(.62,.50,.40))
    trim(s,(a,b,y0,y1),h,[(p,q,o,1) for p,q,o in ws],[(.62,.60,.56),(.36,.28,.23)][e])
    flat(s*(a+.1),s*(b-.1),y0+.1,y1-.1,.015,'conc',(.80,.76,.70)); gable(s,a,b,y0,y1,h,1.55,c1,'siding'); frame(s,a,b,y0,y1,h,(-10.,-8.4,-6.8)); window(s*(a+1.8),y0,1.55,1.6,1.,0,3,2,.2); window(s*(a+1.4),y1,1.52,1.2,.95,math.pi,3,2,.1)
    boat(s*7.9,-8.5,.30,(0 if e else math.pi)+.05,5.0,1.62,.72,[(.72,.76,.76),(.78,.74,.64)][e],[(.44,.12,.09),(.10,.26,.36)][e],col=1); [box((s*7.9+q*1.3,-8.5,.17),(.18,1.5,.34),'plank',(.44,.35,.28),.012,step=0) for q in(-1,1)]
    box((s*10.6,-10.75,.45),(1.4,.62,.9),'plank',WOOD,.012,skip='b',col=True,step=.7); net(s*5.7,-10.5,.015,.52,.62); hang(s*7.9,-8.4,h+.55,360); solid((s*7.9,-8.4,3.25),(.7,.7,1.5)); seg((s*7.9,-8.4,h+.5),(s*7.9,-8.4,h+1.35),.010,'black',(.02,.02,.02),6)
    floats((s*(a-.42),-10.8),(s*(a-.42),-6.0),2.92,10)
    # ---- 舟屋 北（2階だて）
    a,b,y0,y1,h=B_
    ws=R([(.9,2.2,0,2.15),(3.4,5.0,1.05,2.1),(2.6,4.6,3.55,4.65)],[(4.7,5.9,0,2.15),(4.7,5.9,TOP,4.72),(1.6,3.0,3.55,4.6)],[(3.9,5.3,0,2.15),(1.0,2.6,1.05,2.1),(2.6,4.6,3.55,4.65)],[(1.6,3.2,TOP,4.75),(3.6,6.4,0,2.4),(4.6,6.2,3.55,4.6)])
    for p,q,o in ws: W(s,p,q,0,h,m2,'plaster',o,c2,INN)
    trim(s,(a,b,y0,y1),h,[(p,q,o,e) for p,q,o in ws],[(.36,.28,.23),(.50,.38,.28)][e],(2.62,) if e else (2.62,5.1))
    flat(s*(a+.1),s*(b-.1),y0+.1,y1-.1,.015,'conc',(.82,.79,.74)); gable(s,a,b,y0,y1,h,1.8,c2 if e else YAKI2,'siding'); frame(s,a,b,y0,y1,h,(-1.6,.1,1.8))
    hx=(10.35,11.6); hy=(-2.95,.75); x0,x1=X(s,a+.12,b-.12); u,v=X(s,*hx)      # 2階の 床：階段の 穴
    for z,n_,m,t in((TOP,(0,0,1),'plank',(.80,.68,.55)),(TOP-.16,(0,0,-1),'plank',(.46,.37,.30))): pan((x0,y0+.12,z),(1,0,0),(0,1,0),x1-x0,y1-y0-.24,m,t,n_,[(u-x0,v-x0,hy[0]-y0-.12,hy[1]-y0-.12)],1.2)
    so(*X(s,a,hx[0]),y0,y1,TOP-.16,TOP); so(*X(s,hx[0],b),hy[1],y1,TOP-.16,TOP); so(*X(s,hx[0],b),y0,hy[0],TOP-.16,TOP); so(*X(s,hx[1],b),*hy,TOP-.16,TOP)
    for y in np.arange(y0+.7,y1,.9): 
        for p,q in(((a+.12,hx[0]),) if hy[0]<y<hy[1] else ((a+.12,b-.12),)): bar((s*p,y,TOP-.25),(s*q,y,TOP-.25),.09,.18,'plank',(.40,.31,.25))
    bar((s*hx[0],hy[0],TOP-.08),(s*hx[0],hy[1],TOP-.08),.05,.2,'plank',(.42,.33,.26)); stairs((s*10.98,-2.9,0),(s*10.98,.75,TOP),1.1); railing((s*(hx[0]-.03),hy[0],TOP),(s*(hx[0]-.03),hy[1]-.05,TOP)); railing((s*hx[0],hy[0]-.03,TOP),(s*hx[1],hy[0]-.03,TOP))
    for x_,y_,z_,w_,yw in((s*(a+4.2),y0,1.57,1.6,0),(s*(a+3.6),y0,4.1,2.,0),(s*(b-1.8),y1,1.57,1.6,math.pi),(s*(b-3.6),y1,4.1,2.,math.pi)): window(x_,y_,z_,w_,1.05 if z_<2 else 1.1,yw,4,2,.2)
    window(s*b,y0+2.3,4.07,1.4,1.05,s*math.pi/2,3,2,.2); window(s*a,y1-5.4,4.07,1.6,1.05,-s*math.pi/2,3,2,.2)
    crate(s*6.2,1.2,.015,1.15,.1*s); crate(s*7.4,1.5,.015,1.0,-.2*s); crate(s*6.4,1.25,1.165,.85,.3); box((s*8.3,-2.9,.45),(2.2,.62,.9),'plank',WOOD,.012,skip='b',col=True,step=.7); crate(s*7.3,-1.6,TOP,1.0,.15); crate(s*8.9,2.7,TOP,.95,-.1); net(s*5.5,-2.2,TOP,.55,.6,(.42,.24,.12))
    hang(s*7.2,.1,TOP+1.25-.16,300) if 0 else lamp(s*7.6,-.4,TOP-.62,0,.02,-1,WARM,250,84,'hang'); x_=s*7.6; y_=-.4; seg((x_,y_,TOP-.16),(x_,y_,TOP-.42),.008,'black',(.02,.02,.02),6); tube([(x_,y_,TOP-.40),(x_,y_,TOP-.44),(x_,y_,TOP-.54)],[.03,.10,.21],'steel',(.12,.17,.15),22); tube([(x_,y_,TOP-.47),(x_,y_,TOP-.54),(x_,y_,TOP-.58)],[.035,.055,.02],'lampw',WARM,12)
    hang(s*7.6,.1,h+.75,330); seg((s*7.6,.1,h+.7),(s*7.6,.1,h+1.7),.010,'black',(.02,.02,.02),6)
    stairs((s*12.85,-3.3,0),(s*12.85,.95,TOP),1.15); deck(*X(s,b+.02,13.45),.95,2.95,TOP,rail='n'+('e' if e else 'w')); [(ibeam((s*13.35,q,0),(s*13.35,q,TOP-.15),.12,.12,'steel',DK),solid((s*13.35,q,1.2),(.15,.15,2.4)),box((s*13.35,q,.05),(.26,.26,.03),'steel',DK,.006,lm=False)) for q in(1.08,2.85)]
    # 海がわの のれん・浮き玉・看板、うらの 室外機
    floats((s*(a-.42),-3.0),(s*(a-.42),.2),2.34,7); sig(['s3','s4'][e],(s*8.25,y1+.045,3.0),(-1,0,0),z3,[3.4,2.9][e],[.53,.60][e],.004); box((s*8.25,y1+.03,3.0),(3.6,.05,.72),'plank',(.34,.27,.22),.01,lm=False); PROP.append(('exterior_aircon_unit',T(s*(b+.26),-2.6,3.2,s*math.pi/2),0)); tube([(s*(b+.1),y1-.12,h-.2),(s*(b+.1),y1-.12,.2),(s*(b+.22),y1-.12,.08)],.045,'steel',(.36,.38,.36),9)
    laundry((s*5.2,-3.55),(s*5.2,-5.45),2.7) if e else laundry((s*9.4,-3.55),(s*9.4,-5.45),2.8)
    # ---- 路地と 出る場所：板べい・網だな・石の かげ
    x_=15.3; W(s,(x_,-1.4),(x_,2.4),0,2.3,'plank','plank',(),(.56,.45,.36),(.56,.45,.36),.14); box((s*x_,.5,2.36),(.34,4.0,.09),'kawa',(.9,.92,.95),.02,skip='b',step=1.4)
    rack(*X(s,14.2,16.6),-5.9); concr(s*14.0,-8.6,1.45*s); lowb(s*13.7,5.4,.2*s); crate(s*16.3,5.0,0,1.2,.12*s); crate(s*17.4,4.8,0,1.05,-.15*s); crate(s*12.6,-10.4,0,1.15,.1); lowb(s*9.4,-13.2,.15*s); crate(s*5.2,-13.4,0,1.15,-.12*s); pallets(s*18.9,-6.2,.1,6); planter(s*13.0,4.2 if 0 else 6.9,0,1.7)
    boat(s*17.2,-12.4,.42,(1.45 if e else 1.75),6.6,2.05,.95,[(.78,.80,.78),(.66,.74,.74)][e],[(.10,.24,.44),(.46,.13,.09)][e],col=1); [box((s*17.2,-12.4+q*1.7,.21),(1.9,.2,.42),'plank',(.42,.34,.27),.012,step=0) for q in(-1,1)]
    PROP.append(('metal_trash_can',T(s*12.35,3.1,0,0),None)); solid((s*12.35,3.1,.4),(.78,.78,.8)); PROP.append(('hand_truck' if e else 'industrial_storage_cart',T(s*19.8,1.2,0,1.6),None)); solid((s*19.8,1.2,.6),(1.,1.4,1.2))
    # ---- 北の はし：なまこ壁の 蔵（入れない）
    kura(s,15.7,XB,7.6,Y1,[(.92,.9,.86),(.95,.93,.88)][e])
    # 左右の はし：板べいと 門
    vert((s*XB,Y1),(s*XB,Y0),0,3.0,'siding',c1,s,1.2); box((s*(XB+.06),(Y0+Y1)/2,3.05),(.44,Y1-Y0,.10),'kawa',(.9,.92,.95),.02,skip='b',step=2); solid((s*(XB+.3),(Y0+Y1)/2,5),(.6,Y1-Y0+2,10))
    for y in(-3.0,3.0): box((s*(XB-.08),y,1.7),(.30,.36,3.4),'plank',(.40,.31,.25),.02,skip='b',col=True)
    box((s*(XB-.03),0,1.3),(.06,5.6,2.6),'plank',(.50,.40,.32),.01); solid((s*(XB-.03),0,1.3),(.1,5.6,2.6)); [bar((s*(XB-.08),q,.05),(s*(XB-.08),q,2.55),.07,.03,'plank',(.36,.28,.22)) for q in np.linspace(-2.6,2.6,9)]
def kura(s,a,b,y0,y1,c):      # 蔵：下は なまこ壁（黒い 瓦を はり、白い 漆喰の 目地）
    h=4.6; x0,x1=X(s,a,b)
    for p,q,n in(((a,y0),(b,y0),(0,-1)),((a,y1),(a,y0),(-1,0))):
        vert((s*p[0],p[1]),(s*q[0],q[1]),0,h,'stuc',(1.32,1.30,1.24),s); L=math.hypot(q[0]-p[0],q[1]-p[1]); d=np.array([(q[0]-p[0])/L*s,(q[1]-p[1])/L,0]); O=np.array([s*p[0],p[1],0.])+np.array([n[0]*s,n[1],0])*.012; N=np.array([n[0]*s*1.,n[1],0])
        P=np.array([[O+d*u+z3*v for u in np.linspace(0,L,8)] for v in np.linspace(.22,2.05,4)]); patch('granite',P,np.stack([np.dot(P,d),P[...,2]],-1),(.22,.24,.27),0,np.broadcast_to(N,P.shape),(L,1.83),flip=s<0)
        w=.52; k=-4
        while k*w<L:      # 目地：ななめの 格子。はみ出しは 切る
            for g in(-1,1):
                u0=k*w if g>0 else k*w+1.83; pts=[]
                for v in(0,1.83): pts.append((u0+g*v,.22+v))
                (ua,va),(ub,vb)=pts; t0=max(0,min((0-ua)/(ub-ua),(L-ua)/(ub-ua))) if ub!=ua else 0; t1=min(1,max((0-ua)/(ub-ua),(L-ua)/(ub-ua)))
                if t1-t0>.05: f=lambda t:O+N*.014+d*(ua+(ub-ua)*t)+z3*(va+(vb-va)*t); bar(f(t0),f(t1),.042,.03,'paint',(.80,.79,.74))
            k+=1
        for v in(.22,2.05): bar(O+N*.012+z3*v,O+N*.012+d*L+z3*v,.05,.035,'paint',(.80,.79,.74))
    so(x0,x1,y0,y1,0,h); gable(s,a,b,y0,y1,h,1.7,(1.3,1.28,1.2),'stuc',.6,0)
    X_=s*(a+b)/2; box((X_,y0-.05,1.25),(1.9,.10,2.4),'plank',(.40,.31,.25),.012,lm=False); [box((X_+q*.46,y0-.115,1.2),(.86,.03,2.2),'plank',(.52,.41,.33),.008,lm=False) for q in(-1,1)]; box((X_,y0-.45,2.75),(2.6,.95,.07),'kawa',(.9,.92,.95),.02,lm=False); box((X_,y0-.05,3.7),(.9,.10,.8),'plank',(.22,.18,.15),.01,lm=False)
def market():      # 魚市場：屋根だけ。石の 台が 低い かくれ場所
    X0,X1,ya,yb,h=-5.6,5.6,8.3,12.1,3.2; ym=(ya+yb)/2
    for x in(-5.3,-1.8,1.8,5.3):
        for y in(ya+.15,yb-.15): box((x,y,h/2),(.18,.18,h),'plank',(.46,.36,.29),.012,skip='bt',step=1.); solid((x,y,h/2),(.2,.2,h)); box((x,y,.09),(.34,.34,.18),'granite',(.8,.78,.74),.015,lm=False)
        bar((x,ya,h),(x,yb,h),.12,.2,'plank',(.44,.34,.27)); bar((x,ym,h),(x,ym,h+1.0),.1,.1,'plank',(.44,.34,.27)); [bar((x,ym+q*1.9,h+.05),(x,ym,h+1.05),.1,.14,'plank',(.44,.34,.27)) for q in(-1,1)]
    for y in(ya+.15,yb-.15): bar((X0,y,h+.05),(X1,y,h+.05),.12,.2,'plank',(.44,.34,.27))
    sl=math.atan2(1.05,1.9)
    for q in(-1,1):
        v=np.array([0,-q*math.cos(sl),-math.sin(sl)]); LL=(X1-X0+.8)/3
        for k in range(3):
            u=np.array([1.,0,0]); o=np.array([X0-.4+LL*k,ym,h+1.26+.012*(k%2)])
            if np.cross(u,v)[2]<0: o=o+u*LL; u=-u
            corr(o,u,v,LL,2.75,'corr',(.40,.50,.48),depth=.028,pitch=.12,flat=.022,nv=4); corr(o+u*LL-np.array([0,0,.085]),-u,v,LL,2.75,'corr',(.5,.48,.47),depth=.028,pitch=.12,flat=.022,nv=4)
    tube([(X0-.45,ym,h+1.28),(X1+.45,ym,h+1.28)],.10,'corr',(.36,.45,.43),10); so(X0-.4,X1+.4,ya-.5,yb+.5,h+.45,h+1.2)
    for s in(-1,1):
        box((s*3.55,ym-.2,.43),(2.5,1.0,.86),'conw',(.86,.84,.80),.02,skip='b',col=True,step=.8); box((s*3.55,ym-.2,.89),(2.62,1.12,.07),'granite',(.82,.82,.82),.014,skip='b',step=.8)
        for i,(dx,dz,a) in enumerate(((-.85,0,.05),(-.2,0,-.04),(.45,0,.06),(-.5,.24,.1))):      # 魚の 箱
            with at(T(s*(3.55+dx),ym-.2,.925+dz,a)): [box(c_,d_,'paint',(.86,.87,.86),.008,step=0,lm=False) for c_,d_ in(((0,0,.02),(.58,.38,.04)),((0,.18,.12),(.58,.03,.22)),((0,-.18,.12),(.58,.03,.22)),((.28,0,.12),(.03,.36,.22)),((-.28,0,.12),(.03,.36,.22)))]; [tube([(q*.10-.18,-.13+.25*t_,.075+.012*math.sin(q*3)) for t_ in np.linspace(0,1,6)],[.012,.032,.036,.028,.010,.030],'steel',(.50,.56,.60),7) for q in range(5)]
        x_=s*3.55; lamp(x_,ym-.2,h-.72,0,.02,-1,WARM,330,80,'hang'); seg((x_,ym-.2,h+1.),(x_,ym-.2,h-.52),.008,'black',(.02,.02,.02),6); tube([(x_,ym-.2,h-.50),(x_,ym-.2,h-.54),(x_,ym-.2,h-.64)],[.03,.10,.21],'steel',(.12,.17,.15),22); tube([(x_,ym-.2,h-.57),(x_,ym-.2,h-.64),(x_,ym-.2,h-.68)],[.035,.055,.02],'lampw',WARM,12)
    crate(.05,11.2,0,1.1,.12); PROP.append(('plastic_crate_03',T(-1.1,9.0,0,.4),None)); 
    for s in(-1,1): box((s*5.72,ym,2.78),(.05,3.1,.60),'plank',(.34,.27,.22),.01,lm=False); sig('s8',(s*5.752,ym,2.78),(0,s*1.,0),z3,2.96,.51,.003); [seg((s*5.72,ym+q*1.2,3.08),(s*5.72,ym+q*1.2,3.30),.010,'black',(.02,.02,.02),5) for q in(-1,1)]
    n=20
    for j in range(n):      # 南の 軒の 幕：藍と 白
        L=X1-X0; P=np.array([[(X0+(j+q)*L/n,ya-.02,3.12-t*.42+.02*math.sin(j*2.1)*t) for q in(0,1)] for t in(0,.5,1)]); c_=(.10,.17,.30) if j%2 else (.84,.82,.74); patch('rope',P,P[...,[0,2]],c_,0,None,None,flip=True); patch('rope',P,P[...,[0,2]],c_,0,None,None)
def torii():      # つきあたり：鳥居と のぼれない 石段
    for i in range(17): box((0,Y1+1.4+i*.34+1.2,.09+i*.17),(3.6,2.4,.17),'granite',tuple(np.array((.80,.78,.73))*r8.uniform(.88,1.08)),.014,skip='b',step=1.2)
    AK=(.62,.10,.05)
    for s in(-1,1): tube([(s*1.72,Y1+.75,0),(s*1.68,Y1+.75,2.0),(s*1.62,Y1+.75,3.75)],[.17,.155,.14],'paint',AK,16); tube([(s*1.72,Y1+.75,0),(s*1.715,Y1+.75,.34),(s*1.71,Y1+.75,.36)],[.21,.205,.17],'black',(.03,.03,.03),16); vert((s*2.3,Y1) if s<0 else (s*2.3,Y1+7),(s*2.3,Y1+7) if s<0 else (s*2.3,Y1),0,1.0,'conw',(.7,.68,.64))
    t=np.linspace(-1,1,13); bar((-2.05,Y1+.75,3.15),(2.05,Y1+.75,3.15),.16,.24,'paint',AK); 
    for dz,w,h_,L,c in((3.80,.24,.24,2.45,AK),(4.0,.34,.13,2.72,(.05,.05,.055))): 
        for i in range(12): p,q=[np.array([L*k,Y1+.75,dz+.20*abs(k)**2.4]) for k in(t[i],t[i+1])]; bar(p,q+(q-p)*.02,w,h_,'paint',c)
    box((0,Y1+.75,3.47),(.42,.10,.42),'plank',(.16,.12,.10),.01,lm=False); tube(catenary(np.array([-1.65,Y1+.62,2.95]),np.array([1.65,Y1+.62,2.95]),.24,15),[.03+.03*math.sin(q*math.pi) for q in np.linspace(0,1,15)],'rope',(.78,.66,.42),9)
    for x in(-.75,0,.75): P=np.array([[(x+k*.055*(1+.5*(j%2)),Y1+.60,2.66-j*.12) for k in(-1,1)] for j in range(4)]); patch('rubber',P,P[...,[0,2]],(.86,.86,.84),0,None,None); patch('rubber',P,P[...,[0,2]],(.86,.86,.84),0,None,None,flip=True)
    for z in(.42,.86): bar((-1.6,Y1+.2,z),(1.6,Y1+.2,z),.05,.09,'plank',(.52,.42,.33))      # 通行止めの 柵
    [box((x,Y1+.2,.5),(.1,.1,1.),'plank',(.48,.38,.30),.01,lm=False) for x in(-1.6,-.55,.55,1.6)]
def town():      # 北の 家なみ。1軒ずつ ちがう：しっくい・焼き板・店
    lit=(1,.50,.19)
    for a,b,h,k in((-15.7,-9.4,5.0,0),(-9.4,-2.4,6.0,1),(2.4,8.6,5.4,2),(8.6,15.7,6.2,0)):
        m,c=(('stuc',(1.30,1.12,.82)),('siding',YAKI2),('siding',(.62,.56,.50)))[k]; w=b-a; x=(a+b)/2; A,B=np.meshgrid(np.linspace(a,b,7),np.linspace(0,h,6)); patch(m,np.stack([A,A*0+Y1,B],-1),np.stack([A,B],-1),c,0,np.broadcast_to(-y3,(6,7,3)),(w,h))
        P=np.array([[(u,Y1-.6+t*3.,h-.12+t*1.35) for u in np.linspace(a-.15,b+.15,6)] for t in np.linspace(0,1,3)]); patch('kawa',P,P[...,:2],(.95,.97,1.),0,None,(w,3)); patch('plank',P-[0,0,.07],P[...,:2],(.4,.32,.26),0,None,(w,3),flip=True)
        [box((u,Y1-.05,h/2),(.16,.14,h),'plank',(.44,.35,.28),.01,skip='b',step=1.4) for u in(a+.05,b-.05)]
        q=2.75; P=np.array([[(u,Y1-t*.95,q-t*.34+.0) for u in np.linspace(a+.1,b-.1,6)] for t in(0,.5,1)]); patch('kawa',P,P[...,:2],(.95,.97,1.),0,None,(w,1),flip=True); patch('plank',P-[0,0,.05],P[...,:2],(.4,.32,.26),0,None,(w,1)); bar((a+.1,Y1-.95,q-.37),(b-.1,Y1-.95,q-.37),.04,.09,'plank',(.38,.30,.24))
        for j in range(2):
            u=a+w*(.27+.46*j); z=4.0; on=(j+k)%2==0; box((u,Y1-.03,z),(1.7,.06,1.05),'lampw' if on else 'glass2',tuple(.055*np.array(lit)) if on else (.06,.07,.08),.008,lm=False); [bar((u+v,Y1-.08,z-.55),(u+v,Y1-.08,z+.55),.03,.03,'plank',(.35,.28,.22)) for v in np.linspace(-.85,.85,8)]; [bar((u-.9,Y1-.09,z+v),(u+.9,Y1-.09,z+v),.05,.05,'plank',(.35,.28,.22)) for v in(-.56,.56)]
            box((u,Y1-.35,z-.70),(2.0,.62,.05),'plank',(.42,.33,.27),.01,lm=False); [bar((u+v,Y1-.62,z-.68),(u+v,Y1-.62,z-.25),.035,.035,'plank',(.42,.33,.27)) for v in np.linspace(-.95,.95,9)]; bar((u-1.,Y1-.62,z-.23),(u+1.,Y1-.62,z-.23),.05,.05,'plank',(.42,.33,.27))
        for j in range(2):      # 1階：格子戸（灯り）か 板戸
            u=a+w*(.27+.46*j)
            if (j+k)%2: box((u,Y1-.03,1.15),(2.2,.05,2.1),'lampw',tuple(.036*np.array(lit)),.006,lm=False); box((u,Y1-.05,.2),(2.3,.10,.40),'plank',(.42,.33,.27),.008); [bar((u+v,Y1-.08,.1),(u+v,Y1-.08,2.2),.03,.03,'plank',(.38,.30,.24)) for v in np.linspace(-1.1,1.1,12)]; [bar((u-1.15,Y1-.09,v),(u+1.15,Y1-.09,v),.05,.03,'plank',(.38,.30,.24)) for v in(.42,1.2,2.2)]
            else: [box((u+v,Y1-.05,1.08),(.36,.05,2.12),'plank',tuple(np.array((.52,.42,.34))*r8.uniform(.8,1.1)),.006,lm=False) for v in(-.74,-.37,0,.37,.74)]; [bar((u-.95,Y1-.09,v),(u+.95,Y1-.09,v),.09,.03,'plank',(.40,.32,.26)) for v in(.4,1.8)]
        tube([(b-.22,Y1-.12,h-.3),(b-.22,Y1-.12,.18),(b-.22,Y1-.24,.08)],.045,'steel',(.36,.38,.36),9)
    for n_,x,w_,h_ in(('s9',-12.5,2.9,.66),('s7',-5.9,3.4,.57)): box((x,Y1-.99,2.86),(w_+.12,.06,h_+.10),'plank',(.42,.32,.25),.01,lm=False); sig(n_,(x,Y1-1.025,2.86),(1,0,0),z3,w_,h_,.004)
    for x in(9.2,): box((x,Y1-.62,2.2),(.07,.62,1.24),'plank',(.42,.32,.25),.008,lm=False); [sig('s5',(x+q*.037,Y1-.62,2.2),(0,q*1.,0),z3,.56,1.12,.004) for q in(-1,1)]
    for x in(-10.2,-8.6,3.3,7.9,11.0): p=np.array([x,Y1-1.0,2.02]); tube([p+z3*q for q in(-.24,-.22,-.12,0,.12,.22,.24)],[.05,.085,.14,.155,.14,.085,.05],'lampw',(.15,.013,.005),16,cap=True); [tube([p+z3*q,p+z3*(q+q/abs(q)*.03)],.09,'black',(.03,.03,.03),12,cap=True) for q in(-.235,.235)]; seg(p+z3*.26,p+z3*.42,.006,'black',(.02,.02,.02),5)
    solid((0,Y1+.2,5),(2*XB+2,.4,10))
    r=np.random.default_rng(9)      # 山がわの 家
    for row in range(5):
        for k in range(-7,8):
            x=k*8.6+r.normal(0,1.)+(row%2)*4; q=(Y1+10+row*9.5+r.uniform(0,2),r.uniform(6.4,8.4),r.uniform(5.6,7),r.choice([3.,5.6,5.6]),r.normal(0,.08),int(r.integers(9)))
            if row<2 and abs(x)<6.5: continue
            with at(T(0,0,2.2+row*3.8)): house(x,*q,'siding' if (k+row)%3==0 else 'stuc','kawa',lit=r)
        P=np.array([[(x,Y1+5+row*9.5+t*9.6,1.7+row*3.8+(0 if t<.75 else (t-.75)*15.2)) for x in np.linspace(-78,78,12)] for t in(0,.75,1)]); patch('dirt',P,P[...,:2],(.36,.42,.24),0,None,None)
    for s in(-1,1):
        for k,(x,y,w,d,h) in enumerate(((28,6,8,9,3.),(27.5,-3,7,8,5.6),(27.5,-11.5,7,7,3.),(37,2,8,8,5.6),(37,-9,8,9,3.),(47,-2,9,9,5.6))): house(s*x,y,w,d,h,1.571*(k%2)+r.normal(0,.05),k*2+(s>0),'siding' if k%2 else 'stuc','kawa',lit=r)
def build():
    ground_(); side(-1); side(1); market(); torii(); town()
    # 渡り廊下（2階）。板の 手すりは しゃがむと かくれる
    a=B_[0]; n=31; w=2*a/n
    for i in range(n): k=r8.uniform(.78,1.08); box((-a+(i+.5)*w,1.2,TOP-.03),(w-.012,1.64,.05),'plank',(.66*k,.54*k,.43*k),.006,skip='',step=.8)
    so(-a-.1,a+.1,.38,2.02,TOP-.16,TOP)
    for y in(.42,1.98):
        ibeam((-a,y,TOP-.17),(a,y,TOP-.17),.10,.22,'steel',DK); m=26; g=2*a/m
        for i in range(m): k=r8.uniform(.75,1.05); box((-a+(i+.5)*g,y,TOP+.46),(g-.014,.035,.84),'plank',(.56*k,.45*k,.36*k),.005,step=0)
        bar((-a,y,TOP+.92),(a,y,TOP+.92),.09,.07,'plank',(.44,.35,.28)); so(-a,a,y-.05,y+.05,TOP,TOP+.95)
        for x in(-3.4,0,3.4): bar((x,y,TOP),(x,y,TOP+2.05),.09,.09,'plank',(.44,.35,.28))
        bar((-3.4,y,TOP+2.05),(3.4,y,TOP+2.05),.09,.10,'plank',(.44,.35,.28))
    for q in range(6): tube(catenary(np.array([-3.4+q*1.36,.42,TOP+2.02]),np.array([-3.4+q*1.36,1.98,TOP+2.02]),.28,9),.02,'rope',(.18,.42,.37),6)
    floats((-3.3,.36),(3.3,.36),TOP+2.0,13)
    # 板橋
    n=26; w=7.3/n
    for i in range(n): k=r8.uniform(.72,1.08); box((-3.65+(i+.5)*w,-4.5,.02),(w-.014,1.7,.05),'plank',(.64*k,.53*k,.43*k),.006,step=.8)
    so(-3.7,3.7,-5.35,-3.65,-.2,.045)
    for y in(-5.2,-3.8): ibeam((-3.6,y,-.13),(3.6,y,-.13),.12,.22,'steel',DK); [bar((x,y,-2.9),(x,y,.86),.12,.12,'plank',(.40,.33,.27)) for x in(-3.3,0,3.3)]; [solid((x,y,.4),(.14,.14,.9)) for x in(-3.3,0,3.3)]; [tube(catenary(np.array([p,y,.80]),np.array([q,y,.80]),.14,9),.02,'rope',(.72,.62,.44),6) for p,q in((-3.3,0),(0,3.3))]
    # 浮き桟橋：岸より 18cm 低い
    z=-.18
    for i in range(24): k=r8.uniform(.72,1.05); box((-3.42+(i+.5)*6.84/24,-13.25,z-.025),(6.84/24-.014,3.0,.05),'plank',(.58*k,.49*k,.40*k),.006,step=.8)
    so(-3.52,3.52,-14.75,-11.75,-.6,z); [box((x,-13.25,-.62),(1.9,2.8,1.05),'conc',(.7,.7,.68),.03,step=1.) for x in(-2.2,0,2.2)]; [bar((-3.42,y,z-.08),(3.42,y,z-.08),.10,.16,'plank',(.44,.36,.29)) for y in(-14.70,-11.80)]; [tube([(x,y,-3),(x,y,.95),(x,y,.98)],[.10,.10,.02],'steel',(.42,.30,.22),14) for x in(-2.9,2.9) for y in(-14.85,)]
    crate(-1.3,-12.45,z,1.05,.12); crate(1.3,-14.0,z,1.05,-.1); net(2.75,-12.25,z,.5,.5); net(-2.75,-14.2,z,.5,.5,(.42,.24,.12))
    boat(-1.35,-8.4,-1.72,1.45,5.4,1.6,.7,(.76,.78,.76),(.10,.26,.36)); boat(1.5,-7.6,-1.72,1.70,4.8,1.5,.66,(.70,.62,.46),(.40,.13,.09)); boat(1.7,3.7,-1.72,1.5,4.6,1.45,.66,(.74,.78,.78),(.12,.30,.24)); boat(-14.,-19.5,-1.72,.2,6.4,1.9,.9); boat(15.,-21.5,-1.72,-.3,7.0,2.0,.95,(.80,.78,.70),(.42,.12,.09))
    P=lambda n,*a,o=None:PROP.append((n,T(*a),o)); P('ocean_buoy',-9,-34,-1.3,0); P('lateral_sea_marker',20,-46,-1.4,0); P('water_manhole_cover',-13.8,3.0,0,0); P('water_manhole_cover',9.0,8.4,0,0); P('fire_hydrant',12.6,Y1-.7,0,1.2); solid((12.6,Y1-.7,.4),(.4,.4,.8)); P('ocean_buoy',19.6,-9.6,.62,.6,.0,1.35); solid((19.6,-9.9,.6),(1.6,1.9,1.2))
    for s in(-1,1): 
        for j,(x,y,h) in enumerate(((26,-20,2.2),(31,-23,3.6),(37,-21,2.8))): boat(s*x,y,-1.72,.3*j+s*.4,6.,1.8,.85)
    # 沖：防波堤と 灯台
    A=np.linspace(-90,30,60); B=np.linspace(-1,1,4); Q=np.stack([np.stack([A,np.full_like(A,-86)+b*4+np.sin(A*.9)*.4,np.where(abs(b)<.5,1.0,-2.0)+r8.normal(0,.25,60)],-1) for b in B])
    with at(lm=True,dens=.22,far=True): patch('conw',Q,Q[...,:2],(.5,.5,.5),0,None,(20,3)); tube([(30,-86,0),(30,-86,2),(30,-86,2.2),(30,-86,11),(30,-86,11.2),(30,-86,12.2),(30,-86,12.4),(30,-86,14)],[2.4,2.4,1.5,1.0,1.5,1.5,.8,.7],'paint',(.80,.79,.76),18)
    for s in(-1,1): pole(s*14.4,12.7,7.8,2); solid((s*14.4,12.7,1.5),(.3,.3,3.)); lamp_post(s*13.9,-4.4,0,e=300)
    for a,b in(((-14.4,12.7,7.4),(14.4,12.7,7.4)),((-14.4,12.7,7.4),(-26,9,8.2)),((14.4,12.7,7.4),(26,9,8.2)),((-14.4,12.7,7.2),(-11.5,3.2,5.6)),((14.4,12.7,7.2),(11.5,3.2,5.6))):
        for q in(-.4,.4): tube(catenary(np.array(a)+[0,q,0],np.array(b)+[0,q,0],.6,17),.011,'black',(.02,.02,.02),4)
    seg((-20.2,-14.2,0),(-20.2,-14.2,8.5),.05,'paint',WHT,10); seg((20.2,-14.2,0),(20.2,-14.2,8.5),.05,'paint',WHT,10); [solid((s*20.2,-14.2,1.5),(.14,.14,3)) for s in(-1,1)]
    for a in(('Barrel_01',-12.4,-4.5),('Barrel_01',12.4,-4.7),('Barrel_02',-4.9,7.2),('Barrel_02',4.9,7.2),('small_lpg_tank',-12.3,-2.7),('small_lpg_tank',12.3,-9.),('plastic_crate_01',-10.4,1.9,.02,.3),('plastic_crate_03',10.4,2.7,.02,.4),('cardboard_box_01',-9.4,-2.9,.92,.3),('cardboard_box_01',9.0,-2.9,.92,.8),('metal_jerrycan_green',-10.8,-10.7,.92,.4),('industrial_pastic_container',9.4,-10.6,.02,.2),('Barrel_01',-19.8,-3.6),('Barrel_01',19.8,-3.6),('plastic_crate_01',-3.0,10.0,.93,.2)): 
        n_,x,y,*q=a; BRK.append(dict(m=n_,p=[x,y,q[0] if q else 0],a=q[1] if len(q)>1 else 0))
def L_(s,b,z0,z1): x0,x1=X(s,b[0]+.08,b[1]-.08); return [x0,x1,-b[3]+.08,-b[2]-.08,z0,z1,1.5,.012]
_b=[-20.8,20.8,-13.3,14.8]
CFG=dict(map='funa',vm=7.0,lift=[L_(-1,A_,-.1,3.4),L_(1,A_,-.1,3.4),L_(-1,B_,-.1,2.55),L_(1,B_,-.1,2.55),L_(-1,B_,2.55,5.6),L_(1,B_,2.55,5.6)],light='eve',b=_b,bx=[-21.6,21.6,-14.1,15.6],sb=[-22,22,-14.5,16],nb=[-20.7,20.7,-13.2,14.6],
 sea=[-520,15.4,520,520,-1.55],inl=[-3.5,-6.,3.5,15.5],seav=[-520,-6.,520,520],pz=[.4,1.5,3.4,6.2],grid=[-22.,23,-16.,14,2.],nh=5.6,q=0,top=9.5,rain=0,drz=0,wet=.62,fog=.0085,sq=0,shed=[-11.8,-4.7,-3.5,3.3,-.2,5.3],shed2=[4.7,11.8,-3.5,3.3,-.2,5.3],env=[[0,3.2,-7.],[-13.5,3.2,4]],
 sp=[[[-20.3,-16.0,-4.0,8.6,0]],[[16.0,20.3,-4.0,8.6,0]]],spm=[[-20.3,-16,-4,8.6,0],[16,20.3,-4,8.6,0],[-14.6,-12.2,-7.6,-4.0,0],[12.2,14.6,-7.6,-4.0,0]],
 zone=[['A',-8.2,0,13.0,2.6],['B',0,0,-10.0,3.2],['C',8.2,0,13.0,2.6]],site=[['A',8.0,0,8.4],['B',8.4,0,-8.0]],flag=[[-18.4,0,2.0,0],[18.4,0,2.0,1]],water=[(-300,-300,300,6.1,-1.55)],gr=[])
