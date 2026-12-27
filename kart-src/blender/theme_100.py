# サンドコロシアム： 砂漠の 円形の 闘技場
from arena import *
RO=52.
def setup(c):
    def base(x,z,d):
        r=np.hypot(x,z);h=.12*fbm(x/9,z/9,3,4)*(1-sstep(46,52,r));h=h-.06+(9*fbm(x/60,z/60,4,11,ridge=True)+2)*sstep(95,170,r);return h,np.full(np.shape(x),.8)
    c.prep(base,-1e9,cell=1.0,pad=150,blend=.8);c.allroad()
    r=np.hypot(c.gx,c.gz);rip=.10*(fbm(c.gx/7,c.gz/7,4,8)-.35)*sstep(9,14,r)*(1-sstep(47,51,r));c.H=np.where(r<56,-.045+np.clip(rip,-.05,.04),c.H)
def control(c,H,cd,sd,wear):
    r=np.hypot(c.gx,c.gz);w=np.clip(.9*sstep(.42,.62,fbm(c.gx/11,c.gz/11,4,50))*(r<54),0,1);return np.stack([w,np.clip(.5+.7*fbm(c.gx/30,c.gz/30,4,60),0,1),H*0,H*0],-1)
def column(m,x,z,r,h,broken,seed):
    rg=np.random.default_rng(seed);m.push((x,0,z),rg.uniform(0,3))
    m.box((0,-.2,0),(r*2.1,.75,r*2.1),'sandst',.14);m.lathe((0,.5,0),[(r*1.0,0),(r*1.03,.35),(r*.94,.6),(r*.86,.75)],'sandst',28,tint=(1.05,.95,.8))
    n=int(h/2.1)
    for q in range(n):
        o=rg.uniform(-.05,.05,2);rr=r*(.84-.012*q);m.push((o[0],1.25+q*2.1,o[1]),rg.uniform(0,6))
        prof=[(rr-.10,0),(rr,.10),(rr,1.98),(rr-.10,2.08)]
        if broken and q==n-1:# 折れた 上
            V=[];F=[];K=26
            for i in range(K): a=2*math.pi*i/K;V.append((math.cos(a)*rr,0,math.sin(a)*rr));V.append((math.cos(a)*rr*.98,.5+1.3*(.5+.5*math.sin(a+seed))+rg.uniform(0,.35),math.sin(a)*rr*.98))
            V.append((0,.9,0))
            for i in range(K): j=(i+1)%K;F+= [[2*i,2*i+1,2*j+1,2*j],[2*i+1,2*K,2*j+1]]
            m.raw(V,F,'sandst')
        else: m.lathe((0,0,0),prof,'sandst',28)
        m.pop()
    if not broken:
        y=1.25+n*2.1;m.lathe((0,y,0),[(r*.80,0),(r*.86,.3),(r*1.05,.9),(r*1.12,1.0),(r*1.12,1.25)],'sandst',28);m.box((0,y+1.25,0),(r*2.35,.55,r*2.35),'trim',.1,tint=(1.1,.82,.52))
        m.lathe((0,y+1.8,0),[(.5,0),(1.5,.55),(1.7,.9),(1.45,1.0),(1.2,.75),(0,.7)],'gold',24)
        c_=m.st[-1];
    m.pop()
def build(c,m):
    c.solid=[];rg=c.rng;c.lamps=[]
    # 床の 石： まん中の 太陽・柱を つなぐ 輪・ふち
    ringband(m,0,2.6,'gold',.035,48,1);ringband(m,2.6,7.4,'cobble',.03,72)
    for i in range(16):
        a=2*math.pi*i/16;L=11.6 if i%2==0 else 9.6;w=.62 if i%2==0 else .42;d=np.array([*seg(a),0.]);d=d[[0,1,2]];p=np.array([-d[1],d[0],0.]);P=[d*7.2-p*w*1.6,d*L,d*7.2+p*w*1.6]
        m.raw([(q[0],.036,q[1]) for q in P],[[2,1,0]] if ((P[1]-P[0])[0]*(P[2]-P[0])[1]-(P[1]-P[0])[1]*(P[2]-P[0])[0])<0 else [[0,1,2]],'trim',tint=(1.1,.62,.3))
        m.raw([(q[0],.036,q[1]) for q in P],[[0,1,2]] if ((P[1]-P[0])[0]*(P[2]-P[0])[1]-(P[1]-P[0])[1]*(P[2]-P[0])[0])<0 else [[2,1,0]],'trim',tint=(1.1,.62,.3))
    ringband(m,7.2,7.8,'trim',.04,72,1,tint=(1.1,.62,.3))
    ringband(m,17.4,22.6,'cobble',.025,112);ringband(m,17.0,17.5,'trim',.035,112,1,tint=(1.1,.82,.52));ringband(m,22.5,23.0,'trim',.035,112,1,tint=(1.1,.82,.52));ringband(m,49.2,52.4,'cobble',.025,160)
    for i,(x,z) in enumerate(((20,0),(-20,0),(0,20),(0,-20))): column(m,x,z,3.0,[13,9,14.5,8][i],i%2==1,i+3)
    # かべと 門
    G=[(q*math.pi/2+math.pi/4,.085) for q in range(4)];N=96
    for i in range(N):
        a=2*math.pi*(i+.5)/N
        if gaps(a,G): continue
        w=2*math.pi*(RO+.9)/N;m.push((math.cos(a)*(RO+.9),0,math.sin(a)*(RO+.9)),-a-math.pi/2)
        m.box((0,-.5,0),(w+.03,3.9,1.5),'sandst',.05);m.box((0,3.4,.08),(w+.05,.35,1.9),'trim',.06,tint=(1.1,.82,.52))
        if i%6==2: m.box((0,-.5,.75),(1.1,4.3,.5),'sandst',.07);m.lathe((0,3.8,.3),[(.35,0),(.62,.25),(.68,.55),(.5,.6),(0,.5)],'gold',14)
        elif i%6==5: m.box((0,.55,.78),(w*.84,2.1,.10),'gold',.03);ad(m,w*.76,1.75,.72,.84,i//6)
        elif i%3==0: m.box((0,.35,.76),(w-.3,1.35,.10),'timber',.03);ad(m,w-.5,1.15,.45,.82)
        m.pop()
    for a,_ in G:
        x,z=seg(a);m.push((x*(RO+2.2),0,z*(RO+2.2)),-a-math.pi/2);m.archwall(9.6,9.2,4.4,5.4,6.2,'sandst');m.box((0,9.2,0),(10.4,.6,5.2),'trim',.1,tint=(1.1,.82,.52));m.box((0,9.8,0),(7,1.5,3.6),'sandst',.1);m.box((0,11.3,0),(7.6,.4,4.2),'trim',.08,tint=(1.1,.82,.52));m.box((0,6.9,2.3),(8.3,1.25,.16),'timber',.03);ad(m,8.0,1.0,7.02,2.40,mat='banner')
        for sx in(-1,1): m.lathe((sx*4.1,-.3,2.5),[(.72,0),(.6,.3),(.52,6.6),(.8,7.0),(.8,7.3)],'sandst',18);m.lathe((sx*4.1,7.0,2.5),[(.4,0),(.75,.3),(.85,.8),(.6,.85),(0,.6)],'gold',16)
        # 鉄の 格子
        for q in np.linspace(-2.4,2.4,9): m.tube([(q,0,0),(q,6.1,0)],.07,'steel',6)
        for q in(1.2,2.8,4.4): m.box((0,q,0),(5.3,.14,.14),'steel',.02)
        m.pop()
        for q in(-1,1): b=a+q*.11;c.add('flag',math.cos(b)*(RO+4),11.3,math.sin(b)*(RO+4),0,1.0,int(rg.integers(4)))
    bowl(c,m,RO+1.7,4.0,11,1.35,.82,G,'sandst',112,.66)
    # 外がわの 2段の アーチ
    R=RO+1.7+11*1.35+1.6;K=44
    for i in range(K):
        a=2*math.pi*(i+.5)/K;w=2*math.pi*R/K;br=math.sin(a*1.0+.6)>.55 # 一部 くずれている
        m.push((math.cos(a)*R,12.2,math.sin(a)*R),-a-math.pi/2);m.box((0,-13,-.2),(w+.05,13.2,3.0),'sandst',.05)
        if not br or i%3==0:
            m.archwall(w+.03,7.2,2.2,w*.56,5.6,'sandst');m.box((0,7.2,0),(w+.1,.55,2.8),'trim',.07,tint=(1.1,.82,.52))
            if not br: m.archwall(w+.03,5.2,1.9,w*.46,4.0,'sandst',z=0) if False else m.box((0,7.75,0),(w+.04,2.4,1.8),'sandst',.06);m.box((0,10.15,0),(w+.1,.4,2.3),'trim',.06,tint=(1.1,.82,.52))
            if not br and i%4==1: p=m.st[-1][1];c.add('flag',p[0],22.6,p[2],0,1.15,i%4)
        m.pop()
    # 日よけの 布
    for i in range(K):
        a=2*math.pi*(i+.5)/K
        if math.sin(a+.6)>.5 or i%4==3: continue
        V=[];nn=8
        for q in range(nn+1):
            t=q/nn
            for s_ in(-1,-.33,.33,1): b=a+s_*math.pi/K*.94;r=R-1.2-t*9.5;V.append((math.cos(b)*r,21.6-t*2.2-1.5*math.sin(t*math.pi)-.25*(1-abs(s_)),math.sin(b)*r))
        F=[[q*4+z_,q*4+z_+1,(q+1)*4+z_+1,(q+1)*4+z_] for q in range(nn) for z_ in range(3)];m.raw(V,F+[f[::-1] for f in F],'awning',tint=(.85,.30,.10) if i%2 else (.95,.62,.16))
    # 外の 岩
    for _ in range(260):
        x,z=rg.uniform(-190,190),rg.uniform(-190,190);d=math.hypot(x,z);RR=rg.uniform(9,24)
        if d<100+RR or not ok(c,x,z,RR*1.2): continue
        spire(m,x,z,g(c,x,z)-4,rg.uniform(26,56),RR,int(rg.integers(1e6)),top=rg.uniform(.45,.8),tint=(1.0,rg.uniform(.66,.78),rg.uniform(.42,.52)),sx=rg.uniform(.8,1.5));c.solid.append((x,z,RR*1.4))
