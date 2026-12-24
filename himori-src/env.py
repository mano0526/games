from blib import *
import sys
R=rng
def wallV(m,a,b,y0,y1,mat='wood',w=.19,gap=.006,broken=.04,moss=.3):
    """たて板の壁。1枚ずつ幅・長さ・傾きがちがい、ところどころ欠けている"""
    a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a);d=(b-a)/L;nn=np.cross([0,1,0],d);x=0
    while x<L-.03:
        ww=min(w*R.uniform(.75,1.25),L-x)
        if L-x-ww<.05:ww=L-x
        c=a+d*(x+ww/2)+nn*R.uniform(-.006,.006);lo=y0+R.uniform(0,.05);hi=y1
        if R.random()<broken:lo=y0+R.uniform(.2,.9)
        if R.random()>broken*.35:beam(m,c+[0,lo,0]+d*R.uniform(-.006,.006),c+[0,hi,0],ww-gap,.024,mat,bev=.004,up=nn,warp=.003,moss=moss)
        x+=ww
def deck(m,x0,x1,z0,z1,y,mat='wood',w=.17):
    z=z0
    while z<z1-.02:
        ww=min(w*R.uniform(.85,1.2),z1-z);beam(m,[x0+R.uniform(-.03,.02),y+R.uniform(-.004,.004),z+ww/2],[x1+R.uniform(-.02,.03),y+R.uniform(-.004,.004),z+ww/2],ww-.007,.032,mat,bev=.005,moss=.35);z+=ww
def shoji(m,c,w,h,lit=False,torn=.18,ax='x'):
    c=np.array(c,float);X=np.array([1,0,0.]) if ax=='x' else np.array([0,0,1.]);Z=np.cross(X,[0,1,0]);P=lambda u,v,o=0:c+X*u+np.array([0,v,0])+Z*o
    for s in(-1,1):beam(m,P(s*(w/2-.02),0),P(s*(w/2-.02),h),.035,.03,'beam',bev=.004)
    for v in(.02,.42,h-.02):beam(m,P(-w/2,v),P(w/2,v),.035,.03,'beam',bev=.004)
    deckp=[P(-w/2+.03,.05),P(w/2-.03,.38)];beam(m,P(-w/2+.03,.22),P(w/2-.03,.22),.34,.012,'wood',bev=.002,up=Z)
    nx=4;ny=6;ys=np.linspace(.42,h-.02,ny+1);xs=np.linspace(-w/2+.03,w/2-.03,nx+1)
    for x in xs[1:-1]:beam(m,P(x,.42),P(x,h-.02),.012,.016,'beam',bev=.002,seg=2)
    for y in ys[1:-1]:beam(m,P(xs[0],y),P(xs[-1],y),.012,.016,'beam',bev=.002,seg=2)
    for i in range(nx):
        for j in range(ny):
            if R.random()<torn:continue
            g=np.array([[P(xs[i]+(xs[i+1]-xs[i])*u,ys[j]+(ys[j+1]-ys[j])*v,-.009) for v in(0,1)] for u in(0,1)]);surf(m,g,'paperlit' if lit else 'paper',flip=ax=='x');surf(m,g,'paperlit' if lit else 'paper',flip=ax!='x')
def thatch(m,W,D,y0,H,ridge,th=.42,seed=1):
    """かやぶき屋根：厚みのある軒、うねり、ほつれた軒先"""
    nu=150;nv=26;a=np.linspace(0,2*np.pi,nu);s=np.linspace(0,1,nv)
    def ring(t,off=0):
        hx=W+(ridge-W)*t+off;hz=D+(.16-D)*t+off;e=2/(7-3*t);c,si=np.cos(a),np.sin(a)
        return np.stack([np.sign(c)*np.abs(c)**e*hx,np.zeros(nu),np.sign(si)*np.abs(si)**e*hz],1)
    P=np.zeros((nu,nv,3))
    for j,t in enumerate(s):
        p=ring(t);p[:,1]=y0+H*(t**1.08)+.10*math.sin(t*math.pi)*-1;P[:,j]=p
    N=normals(P.reshape(-1,3),gridF(nu,nv,True)).reshape(P.shape)
    d=fbm(P*[1,2.2,1],1.1,3,seed)*.10+fbm(P*[3.2,.5,3.2],2.2,3,seed+3)*.045+((s*9)%1)[None,:]*-.03
    P=P+N*d[...,None]
    mo=np.clip(.35+fbm(P,.7,3,seed+9)*1.1,0,1)
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P[:,0],axis=0),axis=1))]);S=np.linalg.norm(P[nu//4,0]-P[nu//4,-1])
    UV=np.stack(np.broadcast_arrays(L[:,None],s[None]*S),-1);surf(m,P,'thatch',UV=UV,flip=True,moss=mo.ravel())
    # 軒の厚みと裏
    e=P[:,0];lo=ring(0,-.10);lo[:,1]=y0-th+fbm(e,2,2,seed)*.05;inn=ring(0,-.95);inn[:,1]=y0-th*.35+.25
    Q=np.stack([e,(e+lo)/2+nrm(e*[1,0,1])*.05,lo,inn],1);surf(m,Q,'thatchend',flip=False,moss=.1)
    # ほつれ
    k=2600;i=R.integers(0,nu-1,k);f=R.random(k)[:,None];b=lo[i]*(1-f)+lo[i+1]*f;o=nrm(b*[1,0,1]);t=np.cross(o,[0,1,0]);up=R.random(k)[:,None]
    b=b*(1-up)+(e[i]*(1-f)+e[i+1]*f)*up;dl=o*R.uniform(.03,.16,(k,1))+t*R.uniform(-.05,.05,(k,1))-np.array([0,1,0])*R.uniform(.03,.17,(k,1));w=t*R.uniform(.004,.011,(k,1))
    V=np.stack([b-w-dl*.3,b+w-dl*.3,b+dl],1).reshape(-1,3);F=np.arange(k*3).reshape(-1,3);uv=np.tile([[0,0],[.02,0],[.01,.2]],(k,1))+np.repeat(R.random((k,2))*4,3,0)
    m.add(V,np.vstack([F,F[:,::-1]]),uv,'thatchend',N=np.repeat(nrm(o+[0,.4,0]),3,0),moss=.1,rnd=.5)
    yr=y0+H
    for z in(-.2,.2):tube(m,[[x,yr-.02+.02*math.sin(x*3),z] for x in np.linspace(-ridge-.25,ridge+.25,9)],.05,'bamboo',k=8)
    sweep(m,[[x,yr+.02+.015*math.sin(x*5),0] for x in np.linspace(-ridge-.2,ridge+.2,12)],rrect(.5,.24,.08),'thatchend',noise=.03,moss=.6)
    for x in np.linspace(-ridge+.1,ridge-.1,max(3,int(ridge*1.4))):
        for q in(-1,1):beam(m,[x+q*.03,yr-.42,-q*.62],[x+q*.03,yr+.42,q*.30],.075,.075,'beam',moss=.5)
def stones(m,c,r,sq=.55,n=1,mat='stone',det=3,seed=None,moss=.5):
    import bpy
    for _ in range(n):
        s=seed if seed is not None else int(R.integers(99999));nu,nv=[(9,6),(14,9),(26,15),(44,24)][det-0 if det<4 else 3];u=np.linspace(0,2*np.pi,nu*1+1);v=np.linspace(0,np.pi,nv)
        S=np.stack([np.sin(v)[None]*np.cos(u)[:,None],np.broadcast_to(np.cos(v),(len(u),nv)),np.sin(v)[None]*np.sin(u)[:,None]],-1)
        # 平らに割れた面を作る
        Q=S.copy();g=np.random.default_rng(s)
        for _k in range(9):
            n_=nrm(g.normal(size=3));d=g.uniform(.62,.9);h=(Q@n_)-d;Q=Q-n_*np.maximum(h,0)[...,None]*.92
        Q=Q*(1+fbm(S,1.6,4,s)*.13+fbm(S,7,3,s+5)*.022)[...,None];sc=np.array(r)*np.array([1,sq,1]) if np.isscalar(r) else np.array(r)
        P=Q*sc+np.array(c);mo=np.clip(S[...,1]*.7+fbm(P,2.5,3,s)*.9,0,1)*moss
        UV=np.stack([P[...,0]*.7+P[...,1]*.5,P[...,2]*.7+P[...,1]*.5],-1);ed=np.clip((np.linalg.norm(Q,axis=-1)-.93)*5,0,1)
        surf(m,P,mat,UV=UV,moss=mo.ravel(),edge=ed.ravel())
def lantern_paper(m,c,r=.17,h=.46):
    c=np.array(c,float);n=33;t=np.linspace(0,1,n);rr=r*(np.sin(np.pi*(t*.86+.07))**.5)*(1+.028*np.cos(t*np.pi*2*16));lathe(m,np.stack([rr,t*h],1),'lantern',k=28,c=c)
    for y in(0,h):lathe(m,[(.0,y-.02),(r*.55,y-.02),(r*.57,y),(r*.55,y+.025),(0,y+.025)],'beam',k=20,c=c)
    tube(m,[c+[0,h,0],c+[0,h+.12,0]],.006,'iron',k=5);tube(m,[c+[0,-.02,0],c+[0,-.16,0]],[.012,.02],'rope',k=6)
# ---------- 建物 ----------
def minka(W=4.2,D=3.0,seed=1,lit=False,ruin=.05):
    global R
    m=M();hh=2.55;fy=.52
    for x in np.linspace(-W,W,5):
        for z in(-D,D):stones(m,[x,.08,z],.24,.6,det=1)
    px=np.linspace(-W,W,5);pz=np.linspace(-D,D,4)
    for x in px:
        for z in(-D,D):beam(m,[x,.12,z],[x,hh,z],.17,.17)
    for z in pz[1:-1]:
        for x in(-W,W):beam(m,[x,.12,z],[x,hh,z],.17,.17)
    for z in(-D,D):
        for y,h in((fy-.08,.16),(2.05,.13),(hh,.2)):beam(m,[-W-.14,y,z],[W+.14,y,z],.13,h)
    for x in(-W,W):
        for y,h in((fy-.08,.16),(2.05,.13),(hh,.2)):beam(m,[x,y,-D-.14],[x,y,D+.14],.13,h)
    # 床下の奥をふさぐ・内側の闇
    for z in(-D+.02,D-.02):surf(m,np.array([[[x,y,z*.93] for y in(0,hh)] for x in(-W+.1,W-.1)]),'dark',flip=z>0,double=.01)
    # 正面(+Z)：縁側・障子・板壁
    x0,x1=px[1],px[-1]
    wallV(m,[px[0]+.08,0,D],[px[1]-.08,0,D],fy,2.0,broken=ruin)
    for i in range(1,4):
        g=(px[i+1]-px[i]-.17)/2
        for k in range(2):
            if R.random()<ruin*2:continue
            shoji(m,[px[i]+.085+g*(k+.5),fy,D-.03*k],g,1.5,lit=lit)
    for i in range(4):
        a,b=px[i]+.09,px[i+1]-.09;surf(m,np.array([[[x,y,D+.0] for y in(2.1,hh-.08)] for x in np.linspace(a,b,6)]),'plaster',flip=True,double=.05,moss=.2)
    deck(m,x0-.1,x1+.25,D+.1,D+1.15,fy-.04)
    for x in px[1:]:beam(m,[x,.1,D+1.05],[x,fy-.08,D+1.05],.12,.12,moss=.5);stones(m,[x,.05,D+1.05],.17,.6,det=1);beam(m,[x,fy-.12,D],[x,fy-.12,D+1.12],.09,.1);
    beam(m,[x0-.1,fy-.13,D+1.05],[x1+.2,fy-.13,D+1.05],.09,.12)
    for x in(px[1],px[3],px[4]):beam(m,[x,fy,D+1.02],[x,2.55,D+1.02],.12,.12)
    beam(m,[x0-.3,2.5,D+1.02],[x1+.4,2.5,D+1.02],.12,.15)
    stones(m,[px[2]+.4,.1,D+1.6],(.5,.2,.3),det=2)
    # 横・裏
    for x,s in((-W,1),(W,-1)):
        for i in range(3):
            a,b=pz[i]+.09,pz[i+1]-.09;aa,bb=([x,0,a],[x,0,b]) if s<0 else([x,0,b],[x,0,a]);wallV(m,aa,bb,.3,2.0,broken=ruin)
            surf(m,np.array([[[x,y,z] for y in(2.1,hh-.08)] for z in np.linspace(a,b,5)]),'plaster',flip=s>0 ,double=.05,moss=.2) if s<0 else surf(m,np.array([[[x,y,z] for y in(2.1,hh-.08)] for z in np.linspace(b,a,5)]),'plaster',flip=False,double=.05,moss=.2)
    for i in range(4):wallV(m,[px[i+1]-.09,0,-D],[px[i]+.09,0,-D],.3,2.5,broken=ruin)
    for x in np.linspace(-W-.5,W+.5,9):
        for q in(-1,1):beam(m,[x,2.45,q*(D+.8)],[x*.7,4.3,q*(D*.42)],.09,.1)
    thatch(m,W+1.05,D+1.35 ,2.75,2.95,W*.62,seed=seed)
    # 生活の跡
    for i in range(5):tube(m,[[W+.35+i*.03,.02,-D+.5+i*.35],[W+.12,2.0+i*.05,-D+.6+i*.33]],.022,'bamboo',k=6)
    return m
def tileroof(m,W,D,y0,H,over=.0,curve=.25,wood='beam'):
    """瓦屋根（切妻）。瓦の波と段を実際の面で作る"""
    for q in(-1,1):
        nx=int(W*2/.27)*8+1;rows=int(math.hypot(D,H)/.24);v=[];
        for r in range(rows):v+=[(r+.0)/rows,(r+.98)/rows]
        v=np.array(v);x=np.linspace(-W,W,nx);ph=(x/.27)%1;prof=np.where(ph<.36,np.sin(ph/.36*np.pi)*.055,-.028*np.sin((ph-.36)/.64*np.pi))
        lift=np.abs(x/W)**3*curve*.6;P=np.zeros((nx,len(v),3))
        for j,t in enumerate(v):
            st=.028 if j%2==0 else 0;tt=t;P[:,j,0]=x;P[:,j,2]=q*D*(1-tt);P[:,j,1]=y0+H*(tt**(1+curve))+prof+st+lift*(1-tt)
        P[...,1]+=vnoise(P,2.2,5)*.02;surf(m,P,'tile',flip=q<0,moss=np.clip(.35+fbm(P,1.2,3,8),0,1).ravel(),edge=np.tile(np.where(np.arange(len(v))%2==0,.8,0),nx))
        x2=np.linspace(-W+.03,W-.03,12);B=np.array([[[a,y0-.09+abs(a/W)**3*curve*.6*(1-t)+H*t**(1+curve),q*(D-.05)*(1-t)] for t in np.linspace(0,1,8)] for a in x2]);surf(m,B,'wood',flip=q>0,double=.03)
        for a in np.linspace(-W+.15,W-.15,int(W*4)):
            beam(m,[a,y0-.14+abs(a/W)**3*curve*.6,q*(D-.04)],[a,y0-.14+H*.45**(1+curve),q*(D)*.55],.06,.07,wood,seg=2)
    pts=[[a,y0+H+.1+abs(a/W)**3*curve*.75,0] for a in np.linspace(-W-.05,W+.05,17)]
    sweep(m,pts,rrect(.24,.26,.05),'tile',noise=.008,moss=.5);tube(m,np.array(pts)+[0,.17,0],.08,'tile',k=10,moss=.5)
    for s in(-1,1):stones(m,[s*(W+.08),y0+H+.22+curve*.75,0],(.09,.24,.2),mat='tile',det=1)
def kura(W=2.6,D=2.1):
    """土蔵：しっくいの壁、なまこ壁、瓦屋根"""
    m=M();H=3.5
    for q,ax in((1,0),(-1,0),(1,1),(-1,1)):
        A,B=(W,D) if ax==0 else(D,W);u=np.linspace(-A,A,28);v=np.concatenate([np.linspace(.9,H,18)]);P=np.zeros((len(u),len(v),3))
        for i,a in enumerate(u):
            for j,b in enumerate(v):P[i,j]=[a,b,q*B] if ax==0 else[q*B,b,a]
        P=P+(np.array([0,0,q]) if ax==0 else np.array([q,0,0]))*(fbm(P,1.3,4,4)*.028)[...,None];fl=(q>0) if ax==0 else(q<0)
        surf(m,P,'plaster',flip=not fl if False else (q<0)^(ax==1),moss=np.clip((1.7-P[...,1])*.5+fbm(P,1.5,3,2)*.5,0,1).ravel())
        # なまこ壁（斜めの平瓦）
        for i in range(int(A*2/.42)):
            for j in range(2):
                a=-A+.21+i*.42;b=.12+.21+j*.40;o=B+.012;c=[a,b,q*o] if ax==0 else[q*o,b,a];up=[0,0,q] if ax==0 else[q,0,0];e=np.array([.19,0,0]) if ax==0 else np.array([0,0,.19])
                beam(m,np.array(c)-e,np.array(c)+e,.375,.03,'tile',bev=.006,seg=2,up=up,moss=.4)
        c0=[0,.5,q*B] if ax==0 else[q*B,.5,0];e=np.array([A,0,0]) if ax==0 else np.array([0,0,A]);up=[0,0,q] if ax==0 else[q,0,0];beam(m,np.array(c0)-e,np.array(c0)+e,.86,.02,'plaster',bev=.004,up=up,moss=.7)
        beam(m,np.array(c0)-e*1.03+[0,.44,0],np.array(c0)+e*1.03+[0,.44,0],.1,.08,'plaster',bev=.02,moss=.3)
    for s in(-1,1):
        g=np.array([[[s*(W-.0),H+ (1-abs(z)/D)*1.25*t,z] for t in(0,1)] for z in np.linspace(-D,D,17)]);surf(m,g,'plaster',flip=s<0,moss=.2)
    for x in range(-3,4):stones(m,[x*.85,.05,D+.05],(.45,.17,.28),det=1)
    # 扉
    for s in(-1,1):beam(m,[s*.42,.25,D+.1],[s*.42,2.25,D+.1],.8,.12,'beam',bev=.02,up=[0,0,1]);[beam(m,[s*.42-.4,y,D+.17],[s*.42+.4,y,D+.17],.07,.02,'iron',bev=.004) for y in(.6,1.9)]
    for a,b in(([-.95,2.36,D+.1],[.95,2.36,D+.1]),([-.92,.2,D+.1],[-.92,2.4,D+.1]),([.92,.2,D+.1],[.92,2.4,D+.1])):beam(m,a,b,.2,.24,'plaster',bev=.03,moss=.3)
    tileroof(m,W+.65,D+.75,H-.05,1.45,curve=.12);return m
def shed():
    """板屋根に石をのせた小屋"""
    m=M();W,D=1.9,1.4
    for x in(-W,W):
        for z in(-D,D):beam(m,[x,0,z],[x,2.0+(.45 if z>0 else 0),z],.13,.13,moss=.4)
    wallV(m,[W,0,-D],[-W,0,-D],.05,2.0,broken=.12);wallV(m,[-W,0,-D],[-W,0,D],.05,2.1,broken=.12);wallV(m,[W,0,D],[W,0,-D],.05,2.1,broken=.12);wallV(m,[-W,0,D],[-.3,0,D],.05,2.35,broken=.1)
    for z,y in((-D,2.05),(D,2.5),(0,2.28)):beam(m,[-W-.4,y,z],[W+.4,y,z],.11,.13)
    x=-W-.5
    while x<W+.5:
        w=R.uniform(.16,.3);beam(m,[x+w/2,2.62+R.uniform(0,.02),D+.55+R.uniform(-.1,.1)],[x+w/2+R.uniform(-.03,.03),2.02+R.uniform(0,.02),-D-.45+R.uniform(-.1,.1)],w-.01,.028,'wood',moss=.7);x+=w
    for z,y in((-1.2,2.17),(.0,2.41),(1.2,2.65)):
        beam(m,[-W-.45,y,z],[W+.45,y,z],.06,.05,'bamboo');[stones(m,[a+R.uniform(-.1,.1),y+.09,z+R.uniform(-.05,.05)],R.uniform(.12,.18),.6,det=1) for a in np.linspace(-W,W,5)]
    for i in range(22):
        x=R.uniform(.3,1.6);k=int(i/6);tube(m,[[-.1+ (i%6)*.3-.0,.1+k*.17,-1.2],[-.1+(i%6)*.3+R.uniform(-.03,.03),.1+k*.17,-.55]],R.uniform(.06,.085),'bark',k=8)
    return m
def shrine():
    """社殿：朱の柱、反り屋根、しめ縄"""
    m=M();W,D=2.3,1.9;fy=1.0
    for x in np.linspace(-W-.7,W+.7,6):
        for z in(-D-.6,D+.9):stones(m,[x,.12,z],(.52,.3,.4),det=2,moss=.8)
    for x in(-W,-W/3,W/3,W):
        for z in(-D,D):beam(m,[x,.2,z],[x,3.3,z],.2,.2,'verm')
    for z in(-D,D):[beam(m,[-W-.3,y,z],[W+.3,y,z],.15,.2,'verm') for y in(fy,3.2,2.75)]
    for x in(-W,W):[beam(m,[x,y,-D-.3],[x,y,D+.3],.15,.2,'verm') for y in(fy,3.2)]
    deck(m,-W-.8,W+.8,-D-.7,D+1.0,fy+.12)
    for x in(-W-.7,W+.7):
        for z in np.linspace(-D-.6,D+.9,4):beam(m,[x,.2,z],[x,fy+.95,z],.11,.11,'verm')
        for y in(.55,.85):beam(m,[x,fy+y,-D-.6],[x,fy+y,D+.9],.06,.07,'verm')
    for s in(-1,1):
        wallV(m,[s*W/3 if s<0 else W/3,0,D] if s>0 else[-W+.1,0,D],[W-.1,0,D] if s>0 else[-W/3-.1,0,D],fy+.15,2.7,broken=0)
        a=[-W,0,-D] if s<0 else[W,0,D];b=[-W,0,D] if s<0 else[W,0,-D];wallV(m,a,b,fy+.15,3.1,broken=0)
    wallV(m,[W,0,-D],[-W,0,-D],fy+.15,3.1,broken=0)
    for s in(-1,1):
        for i in range(7):beam(m,[s*(.06+i*.1),fy+.2,D-.05],[s*(.06+i*.1),2.65,D-.05],.03,.04,'beam',seg=2)
        for y in np.linspace(fy+.25,2.6,8):beam(m,[s*.02,y,D-.05],[s*.72,y,D-.05],.03,.04,'beam',seg=2)
    surf(m,np.array([[[x,y,D-.35] for y in(fy,2.8)] for x in(-W,W)]),'dark',flip=True,double=.01)
    for i in range(5):beam(m,[-1.1,.18+i*.2,D+2.15-i*.28],[1.1,.18+i*.2,D+2.15-i*.28],.36,.18,'beam',bev=.02,moss=.4)
    tileroof(m,W+1.5,D+1.75,3.35,2.1,curve=.42)
    # しめ縄
    a=np.linspace(-W+.2,W-.2,60);yy=2.62-.22*np.cos(a/(W-.2)*np.pi/2)
    for k in range(3):
        ph=a*9+k*2.094;tube(m,np.stack([a,yy+.05*np.sin(ph),D+.22+.05*np.cos(ph)],1),.062*(1-.55*np.abs(a/W)),'rope',k=7)
    for x in(-1.3,-.45,.45,1.3):
        y=2.5;z=D+.24;pts=[]
        for i in range(4):
            q=.07*(1 if i%2 else -1);g=np.array([[[x+q+u*.07,y-i*.12-v*.13,z+.01*i] for v in(0,1)] for u in(-1,1)]);surf(m,g,'paper',flip=False);surf(m,g,'paper',flip=True)
    return m
def torii(H=5.2,W=2.35,r=.2):
    m=M()
    for s in(-1,1):
        t=np.linspace(0,1,16);pts=np.stack([s*(W+.28-.28*t),t*H,0*t],1);tube(m,pts,r*(1.08-.14*t),'verm',k=26,noise=.012,nf=2.5)
        lathe(m,[(r*1.12,0),(r*1.75,.02),(r*1.8,.32),(r*1.55,.4),(r*1.05,.42)],'stone',k=24,c=(s*(W+.28),0,0),noise=.02,moss=.7)
        tube(m,[[s*(W+.27),.42,0],[s*(W+.24),.95,0]],r*1.13,'dark',k=26)
        lathe(m,[(r*.95,H-.02),(r*1.35,H+.02),(r*1.35,H+.13),(r*.9,H+.14)],'verm',k=24,c=(s*W,0,0),edge=.5)
    beam(m,[-W-.95,H-.95,0],[W+.95,H-.95,0],.17,.34,'verm',bev=.02)
    for s in(-1,1):beam(m,[s*(W+.02)-.2,H-.75,0],[s*(W+.02)+.2,H-.75,0],.12,.09,'verm')
    x=np.linspace(-1,1,25)*(W+1.45);c=np.abs(x/(W+1.45))**2.6*.34
    sweep(m,np.stack([x,H+.28+c,0*x],1),rrect(.27,.3,.03),'verm',noise=.006,edge=np.ones(8)*.8)
    sweep(m,np.stack([x*1.05,H+.55+c*1.05,0*x],1),np.array([[-.2,-.12],[.2,-.12],[.24,.10],[0,.17],[-.24,.10]])[::1],'tile',noise=.006,edge=np.ones(5)*.6,moss=.55)
    beam(m,[0,H-.8,0],[0,H+.12,0],.34,.12,'verm');beam(m,[0,H-.62,.09],[0,H+.02,.09],.42,.05,'beam',up=[0,0,1])
    a=np.linspace(-W+.1,W-.1,60);yy=H-1.3-.24*np.cos(a/W*np.pi/2)
    for k in range(3):ph=a*8+k*2.094;tube(m,np.stack([a,yy+.05*np.sin(ph),.05*np.cos(ph)],1),.065*(1-.5*np.abs(a/W)),'rope',k=7)
    for q in(-1.2,-.4,.4,1.2):
        k=60;b=np.array([q,H-1.52-.24*np.cos(q/W*np.pi/2)+.08,0]);d=np.stack([R.normal(0,.03,k),-R.uniform(.25,.42,k),R.normal(0,.03,k)],1);w=np.stack([R.normal(0,.006,k),0*np.arange(k),R.normal(0,.006,k)],1);V=np.stack([b-w,b+w,b+d],1).reshape(-1,3);F=np.arange(k*3).reshape(-1,3);m.add(V,np.vstack([F,F[:,::-1]]),np.tile([[0,0],[.02,0],[.01,.3]],(k,1)),'rope',N=np.tile([0,.3,.95],(k*3,1)))
    return m
def toro():
    """春日灯籠（六角）"""
    m=M();lathe(m,[(.0,.16),(.42,.16),(.45,.12),(.45,0)][::-1],'stone',sq=6,moss=.8);lathe(m,[(.34,.14),(.36,.2),(.3,.3),(.15,.36),(.13,.42)],'stone',k=30,noise=.012,moss=.8)
    lathe(m,[(.13,.38),(.125,.78),(.15,.8),(.155,.86),(.15,.9),(.125,.92),(.13,1.32)],'stone',k=30,noise=.008,moss=.5)
    lathe(m,[(.13,1.28),(.2,1.36),(.34,1.46),(.36,1.5),(.35,1.55),(.26,1.56)],'stone',sq=6,moss=.6,edge=.4)
    for i in range(6):
        a=i*np.pi/3;p=np.array([math.sin(a),0,math.cos(a)])*.22;beam(m,p+[0,1.55,0],p+[0,1.9,0],.075,.075,'stone',bev=.01,moss=.3)
    for y in(1.58,1.88):lathe(m,[(0,y-.03),(.245,y-.03),(.25,y),(.245,y+.03),(0,y+.03)],'stone',sq=6,moss=.3)
    lathe(m,[(.0,1.62),(.12,1.62),(.12,1.84),(0,1.84)],'flame',k=10)
    k=7;pr=[(.2,1.88),(.44,1.93),(.47,1.99),(.40,2.05),(.27,2.14),(.13,2.24),(.07,2.28)];lathe(m,pr,'stone',sq=6,moss=.9,edge=.4)
    for i in range(6):
        a=i*np.pi/3+np.pi/6-np.pi/6;d=np.array([math.sin(a+np.pi/6),0,math.cos(a+np.pi/6)]);t=np.linspace(0,1,7);tube(m,[d*(.42*x+.07)+[0,2.28-.27*x**.7+.1*x**6,0] for x in t],np.linspace(.02,.035,7),'stone',k=6,moss=.8)
    lathe(m,[(.07,2.26),(.11,2.3),(.1,2.33),(.06,2.35),(.1,2.42),(.09,2.48),(.0,2.56)],'stone',k=16,moss=.8);return m
def lampost():
    """辻あんどん：柱と腕に提灯"""
    m=M();beam(m,[0,-.2,0],[.02,2.75,0],.11,.11,'beam',moss=.3);beam(m,[-.15,2.5,0],[.72,2.56,0],.07,.08);beam(m,[.03,2.12,0],[.42,2.5,0],.05,.05)
    beam(m,[-.35,2.82,0],[.95,2.82,0],.34,.025,'wood',up=[0,1,0],moss=.8);[stones(m,[.1*i-.05,.02,.13*(-1)**i],.12,.6,det=1) for i in(-1,1,2)];lantern_paper(m,[.6,1.92,0]);return m
def well():
    m=M()
    for i in range(3):
        for s in(-1,1):e=.72;y=.14+i*.26;beam(m,[-e-.1,y,s*.6],[e+.1,y,s*.6],.11,.25,'wood',moss=.7);beam(m,[s*.6,y+.02,-e-.1],[s*.6,y+.02,e+.1],.11,.25,'wood',moss=.7)
    surf(m,np.array([[[x,.35,z] for z in(-.55,.55)] for x in(-.55,.55)]),'dark')
    for s in(-1,1):beam(m,[s*.75,0,0],[s*.75,2.35,0],.13,.13)
    beam(m,[-1.05,2.3,0],[1.05,2.3,0],.12,.14);beam(m,[-.85,1.9,0],[.85,1.9,0],.08,.08)
    for q in(-1,1):
        for i in range(11):x=-1.1+i*.22;beam(m,[x,2.72,q*.02],[x,2.2,q*.95],.21,.025,'wood',moss=.8)
    tube(m,[[-1.2,2.75,0],[1.2,2.75,0]],.05,'bamboo');lathe(m,[(.02,-.12),(.14,-.12),(.15,0),(.14,.12),(.06,.13)],'wood',k=16,c=(0,1.75,0))
    tube(m,[[.12,1.75,0],[.12,1.2,0],[.1,.95,0]],.014,'rope',k=6);bucket(m,[.1,.66,0]);bucket(m,[1.25,0,.5]);[stones(m,[math.sin(a)*1.35,.02,math.cos(a)*1.35],R.uniform(.25,.42),.25,det=2) for a in np.linspace(0,6.28,12)[:-1]];return m
def bucket(m,c,r=.17,h=.28,k=14):
    c=np.array(c,float)
    for i in range(k):
        a=i/k*2*np.pi;d=np.array([math.sin(a),0,math.cos(a)]);beam(m,c+d*r*.88,c+d*r+[0,h+R.uniform(-.006,.006),0],2*np.pi*r/k*.98,.02,'wood',bev=.003,up=d,seg=2,warp=0)
    lathe(m,[(0,.03),(r*.86,.03)],'wood',k=k,c=c);
    for y in(.25,.75):lathe(m,[(r*(.9+.12*y),h*y-.012),(r*(.9+.12*y)+.014,h*y),(r*(.9+.12*y),h*y+.012)],'bamboo',k=24,c=c)
def barrel():
    m=M();h=.8
    for i in range(18):
        a=i/18*2*np.pi;d=np.array([math.sin(a),0,math.cos(a)]);t=np.linspace(0,1,7);sweep(m,[d*(.3+.055*math.sin(x*np.pi))+[0,x*h,0] for x in t],rrect(.112,.03,.005),'wood',up=np.cross(d,[0,1,0]) if 0 else d,edge=np.ones(8)*.7,moss=.3)
    for y in(.12,.3,.6,.72):q=.3+.055*math.sin(y/h*np.pi)+.016;tube(m,[[math.sin(a)*q,y+.006*math.sin(a*3),math.cos(a)*q] for a in np.linspace(0,2*np.pi,33)],.014,'bamboo',k=6,cap=False)
    lathe(m,[(0,h-.05),(.29,h-.05)],'wood',k=18);return m
def cart():
    """大八車"""
    m=M()
    for s in(-1,1):
        c=np.array([s*.62,.52,0]);tube(m,[c+[0,math.sin(a)*.5,math.cos(a)*.5] for a in np.linspace(0,2*np.pi,41)],.045,'beam',k=8,cap=False);tube(m,[c+[0,math.sin(a)*.545,math.cos(a)*.545] for a in np.linspace(0,2*np.pi,41)],.012,'iron',k=5,cap=False)
        for i in range(12):a=i/12*2*np.pi;beam(m,c+[0,math.sin(a)*.08,math.cos(a)*.08],c+[0,math.sin(a)*.48,math.cos(a)*.48],.05,.035,seg=2)
        tube(m,[c-[.1,0,0],c+[.1,0,0]],.1,'beam',k=12);beam(m,[s*.42,.66,-1.1],[s*.42,.7,2.2],.08,.1)
    tube(m,[[-.75,.52,0],[.75,.52,0]],.035,'iron')
    for z in np.linspace(-1.05,1.0,12):beam(m,[-.55,.74,z],[.55,.74,z],.15,.025,'wood',moss=.4)
    beam(m,[-.5,.72,2.1],[.5,.72,2.1],.06,.06)
    for i in range(4):
        x=-.25+.5*(i%2);z=-.6+.75*(i//2);tawara(m,[x,.98,z])
    return m
def tawara(m,c):
    c=np.array(c,float);t=np.linspace(-1,1,17);tube(m,[c+[0,0,x*.36] for x in t],.2*(1-np.abs(t)**8*.35),'thatchend',k=18,noise=.012,nf=8)
    for x in(-.22,-.08,.08,.22):tube(m,[c+[math.sin(a)*.21,math.cos(a)*.21,x] for a in np.linspace(0,2*np.pi,17)],.011,'rope',k=5,cap=False)
def fence():
    """板塀 3m"""
    m=M()
    for x in(-1.5,0,1.5):beam(m,[x,-.2,0],[x+R.uniform(-.02,.02),1.75,0],.12,.12,moss=.4)
    for y in(.35,1.35):beam(m,[-1.5,y,-.05],[1.5,y,-.05],.05,.08)
    wallV(m,[-1.5,0,.03],[1.5,0,.03],.08,1.62,broken=.1,moss=.5);beam(m,[-1.55,1.8,0],[1.55,1.8,0],.26,.03,'wood',moss=.9);return m
def bfence():
    """四つ目垣（竹）3m"""
    m=M()
    for x in np.linspace(-1.5,1.5,3):tube(m,[[x,-.1,0],[x,1.15,0]],.045,'bark')
    for y in(.3,.65,.98):tube(m,[[a,y+.012*math.sin(a*2+y*9),.04] for a in np.linspace(-1.55,1.55,7)],.017,'bamboo',k=7)
    for x in np.linspace(-1.35,1.35,13):
        l=R.uniform(-.06,.06);tube(m,[[x+l,-.05,.0],[x-l,1.12+R.uniform(-.08,.08),.0]],.015,'bamboo',k=7)
        for y in(.3,.65,.98):tube(m,[[x+math.cos(a)*.026,y+math.sin(a)*.026,.02+.02*math.sin(a*2)] for a in np.linspace(0,6.28,7)],.005,'rope',k=4,cap=False)
    return m
def swall():
    """石垣 3m"""
    m=M()
    for y in range(3):
        x=-1.5
        while x<1.5:
            w=R.uniform(.32,.62);stones(m,[x+w/2,.17+y*.3,R.uniform(-.04,.04)-y*.05],(w*.56,.2,.34),det=2,moss=.9);x+=w*.93
    return m
def jizo():
    m=M();lathe(m,[(0,.0),(.2,0),(.21,.12),(.17,.14),(.0,.15)],'stone',k=18,noise=.01,moss=.7);lathe(m,[(.15,.14),(.165,.25),(.15,.42),(.12,.52),(.06,.56),(.05,.58)],'stone',k=24,noise=.01,moss=.5);lathe(m,[(.045,.56),(.09,.6),(.108,.68),(.095,.77),(.05,.82),(0,.83)],'stone',k=20,noise=.006,moss=.6)
    a=np.linspace(-1.3,1.3,9);g=np.array([[[math.sin(x)*(.14+.035*t),.555-.19*t*math.cos(x*.7),math.cos(x)*(.14+.035*t)] for t in(0,.5,1)] for x in a]);surf(m,g,'redcloth',flip=True,double=.006);return m
def nobori():
    m=M();tube(m,[[0,0,0],[.02,3.9,0]],.03,'bamboo',k=8);tube(m,[[0,3.7,0],[.62,3.7,0]],.014,'bamboo',k=6)
    u=np.linspace(0,1,9);v=np.linspace(0,1,34);P=np.array([[[.05+.55*a,3.68-2.7*b,.05*math.sin(b*7+a*2)] for b in v] for a in u]);surf(m,P,'banner',UV=np.array([[[a,1-b] for b in v] for a in u]));return m
def stepst():
    """切り石の石段（5段）"""
    m=M()
    for i in range(5):
        x=-2.2
        while x<2.15:
            w=min(R.uniform(.7,1.25),2.2-x);w=2.2-x if 2.2-x-w<.4 else w;y=.24*i+.10;z=-i*.42;P0=[x+.006,y+R.uniform(-.008,.008),z+R.uniform(-.015,.015)]
            beam(m,P0,[x+w-.006,y+R.uniform(-.008,.008),z+R.uniform(-.015,.015)],.62,.30,'stone',bev=.03,seg=6,up=[0,1,0],warp=.006,moss=.6);x+=w
    for s in(-1,1):beam(m,[s*2.42,.02,.3],[s*2.42,1.32,-2.0],.36,.42,'stone',bev=.04,seg=8,moss=.9)
    return m
