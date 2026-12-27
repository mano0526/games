# ほしぞらステーション：月の上の 宇宙基地
from tlib import *
CY,MG,YE,PU=(.10,.75,1.0),(1.0,.16,.55),(1.0,.62,.10),(.45,.22,1.0)
PN=(.92,.93,.97)
def setup(c):
    c.bridge[:]=True;c.bbridge[:]=True;c.brmat='metalp'
    def base(x,z,d):
        h=1.5*fbm(x/50,z/50,5,4)+9*np.maximum(0,fbm(x/130,z/130,4,9)-.1);r=np.random.default_rng(8)
        for _ in range(90):
            cx,cz,q=r.uniform(-300,380),r.uniform(-220,380),r.choice([5,8,12,20,34],p=[.34,.28,.2,.12,.06]);t=np.hypot(x-cx,z-cz)/q;h=h+q*.20*(np.where(t<1,(t*t-1)*1.15,0)+1.0*np.exp(-((t-1.05)/.20)**2)*.62)
        far=sstep(190,330,np.hypot(x-40,z-80));return h+far*(14+34*np.maximum(0,fbm(x/70,z/70,5,2,ridge=True))),np.full(np.shape(x),10.)
    c.prep(base,-1e9,cell=2.4,pad=210);c.allroad();c.lamps=[]
def dome(c,m,x,y,z,r,gd=True,ry=0):
    m.push((x,y,z),ry);m.lathe((0,-1.6,0),[(r*1.12,0),(r*1.18,.5),(r*1.18,1.6),(r*1.04,1.9),(r*.98,1.7)],'metalp',36,tint=PN);m.lathe((0,-.35,0),[(r*1.185,0),(r*1.2,.06),(r*1.2,.2),(r*1.185,.26)],'neon',36,tint=CY);m.lathe((0,-.02,0),[(r,0),(0,.3)],'turf',30)
    n=12
    for q in range(n): b=q/n*2*math.pi;m.tube([(r*math.cos(t)*math.cos(b),r*.86*math.sin(t),r*math.cos(t)*math.sin(b)) for t in np.linspace(0,math.pi/2,9)],.085,'steel',5,cap=False)
    for t in(.35,.75,1.15): m.tube([(r*math.cos(t)*math.cos(b),r*.86*math.sin(t),r*math.cos(t)*math.sin(b)) for b in np.linspace(0,2*math.pi,33)],.07,'steel',5,cap=False)
    m.lathe((0,0,0),[(r*math.cos(t),r*.86*math.sin(t)) for t in np.linspace(0,math.pi/2,10)],'dome',36);m.pop()
    if gd:
        for _ in range(max(3,int(r*.9))): b,q=c.rng.uniform(0,6.28),r*.72*math.sqrt(c.rng.random());c.add('oak' if c.rng.random()<.5 else 'lin',x+q*math.cos(b),y,z+q*math.sin(b),b,c.rng.uniform(.45,.75)*min(1.2,r/8),1)
        for _ in range(int(r*2)): b,q=c.rng.uniform(0,6.28),r*.86*math.sqrt(c.rng.random());c.add('bush',x+q*math.cos(b),y,z+q*math.sin(b),b,c.rng.uniform(.4,.8),1)
    c.solid.append((x,z,r*1.2))
def rocket(c,m,x,z,h=34,T=(.85,.10,.08)):
    y=g(c,x,z);m.push((x,y,z));m.lathe((0,-1,0),[(9,0),(9,1.6),(7.5,1.7)],'metalp',28,tint=(.5,.52,.6));r=3.3;m.lathe((0,3.2,0),[(r*.72,0),(r*.95,h*.06),(r*1.06,h*.28),(r,h*.52),(r*.80,h*.74),(r*.42,h*.92),(r*.10,h),(.05,h+2.6)],'paint',30,tint=PN)
    m.lathe((0,3.2+h*.735,0),[(r*.825,0),(r*.44,h*.185),(r*.12,h*.268),(.06,h*.27+2.7)],'paint',30,tint=T);m.lathe((0,3.2+h*.18,0),[(r*1.055,0),(r*1.075,.1),(r*1.085,1.6),(r*1.07,1.7)],'paint',30,tint=T);m.lathe((0,1.6,0),[(r*.55,1.7),(r*.70,0),(r*.6,0),(r*.4,1.5)],'steel',20)
    for q in range(4):
        m.push((0,3,0),q*math.pi/2);m.slab([(r*.7,.2),(r*2.0,-1.9),(r*2.1,.6),(r*1.5,h*.17),(r*.9,h*.25)],.5,'paint',z=.25,tint=T);m.pop()
    for q in range(3): m.lathe((0,0,0),[(0,0)],'steel',3) if False else None;b=.9;m.push((math.sin(b)*r*1.0,3.2+h*(.38+.13*q),math.cos(b)*r*1.0),b,R=None);m.push((0,0,0),R=rotX(math.pi/2));m.lathe((0,-.1,0),[(.8,0),(.8,.25),(.6,.3)],'gold',18);m.lathe((0,.1,0),[(.58,0),(0,.12)],'window',18,tint=(2,3,4));m.pop();m.pop()
    m.pop();c.solid.append((x,z,11));lamp(c,x+7,y+6,z+7,(.6,.8,1),2200,1)
def build(c,m):
    a=c.a;c.solid=[];rg=c.rng;std(c,m,False);N=c.N;b=c.b
    R=c.runs([not a['gap'][i] for i in range(N)])
    for r in R:
        deck(c,m,r[0],r[-1],'metalp',1.7,.45,top='panel',inset=.38)
        for e in(r[0],r[-1]):
            p,_,_=c.at(e,0,.05);m.push(p,c.yaw(e%N));W=ww(c,e%N)+.4;m.box((0,-.1,0),(2*W,.22,.34),'neon',.03,tint=YE);m.pop()
        for i in range(r[0]+5,r[-1],12):# 支えの 柱・うかぶ 装置
            p,nx,nz=c.at(i,0);y=g(c,p[0],p[2])
            if (i//12)%2: m.lathe((p[0],y-1.5,p[2]),[(3.2,0),(2.6,1.2),(.95,2.4),(.75,(p[1]-y)*.8),(2.4,p[1]-y+1.5-1.6)],'metalp',14,tint=(.62,.64,.74));m.lathe((p[0],y+(p[1]-y)*.5,p[2]),[(.8,0),(.95,.1),(.95,.5),(.8,.6)],'neon',14,tint=CY)
            else: m.lathe((p[0],p[1]-3.2,p[2]),[(.3,0),(1.5,.4),(1.9,1.1),(1.7,1.7)],'metalp',16,tint=(.62,.64,.74));m.lathe((p[0],p[1]-3.35,p[2]),[(0,0),(1.25,.32)],'neon',16,tint=CY)
    q0=[j for j in range(16,len(b['x'])-16) if not b['gap'][j]];qs=[];cur=[]
    for j in range(16,len(b['x'])-15):
        if not b['gap'][j]: cur.append(j)
        elif cur: qs.append(cur);cur=[]
    if cur: qs.append(cur)
    for r in qs: deck(c,m,r[0],r[-1],'metalp',1.3,.35,top='panel',B=True);[edge(c,m,r[0],r[-1],sd,BAR(-.12,.12,.02,.22),'neon',lat=.15,B=True,tint=YE) for sd in(-1,1)]
    for sd in(-1,1):
        for r in runs(c,0,.9999,sd):
            for s0 in range(r[0],r[-1],16): edge(c,m,s0,min(r[-1],s0+15.2),sd,BAR(-.14,.14,.02,.24),'neon',lat=.2,tint=CY if (s0//16)%2 else PU)
    for k in range(4,N,13):
        for sd in((1,) if (k//13)%2 else (-1,)):
            if a['gap'][k] or a['nw'][k]==sd: continue
            p,nx,nz=c.at(k,sd*(ww(c,k)+.25));m.push(p,math.atan2(-nx*sd,-nz*sd));m.tube([(0,-.4,0),(0,3.4,-.1),(0,5.0,.7),(0,5.5,2.0)],.12,'metalp',8,tint=PN);m.box((0,5.35,2.2),(.5,.14,1.0),'bulb',.04,tint=(1.0,1.4,1.9));m.pop();q,_,_=c.at(k,sd*(ww(c,k)-2));lamp(c,q[0],q[1]+5.2,q[2],(.70,.86,1.0),900,.4)
    # 光の 輪
    for f in(.07,.20,.44,.58,.74,.90):
        i=c.I(f)
        if a['gap'][i]: continue
        p,_,_=c.at(i,0,4.2);W=ww(c,i)+2.2;m.push(p,c.yaw(i));P=[(W*math.cos(t),W*.82*math.sin(t),0) for t in np.linspace(0,2*math.pi,41)];m.tube(P,.55,'metalp',10,tint=PN,cap=False);m.tube([(x*.945,y*.945,.0) for x,y,_ in P],.16,'neon',6,tint=MG,cap=False);[m.tube([(x*.99,y*.99,z_) for x,y,_ in P],.10,'neon',5,tint=CY,cap=False) for z_ in(-.52,.52)];m.pop();lamp(c,p[0],p[1]+5,p[2],CY,900,.6)
    st(c,m,.985,1,4,34,7,(.2,.25,.7));st(c,m,.03,-1,4,26,6,(.6,.15,.5))
    for q in list(c.solid)[:2]:# 観客席の 台
        y=22.5*1.0;x,z,r=q;j=int(np.argmin((a['x']-x)**2+(a['z']-z)**2));m.push((x,a['y'][j]-.3,z),math.atan2(a['x'][j]-x,a['z'][j]-z));m.box((0,-3,0),(r*2.1,3,15),'metalp',.4,tint=PN);m.lathe((0,-9,0),[(.6,0),(3.5,4),(5,6)],'metalp',16,tint=(.6,.62,.72));m.pop()
    # 温室の 島（道の 高さに うかぶ）
    for x,z,r in((40,48,15),(110,60,12),(-30,80,14),(60,104,11),(-28,40,9),(118,110,9),(210,-20,11),(-140,150,13),(20,215,12),(215,190,12),(-130,-10,10)):
        if free(c,x,z)<r*1.3+3: continue
        y=20+4*math.sin(x*.7+z);dome(c,m,x,y,z,r);m.lathe((x,y-1.6-r*1.0,z),[(.4,0),(r*.35,r*.25),(r*.8,r*.72),(r*1.1,r*1.0)],'rockwall',22,tint=(.62,.60,.72));lamp(c,x,y+r*.6,z,(1,.95,.8),1500*(r/10)**2,1)
    for x,z,h,T in((80,20,36,(.85,.10,.08)),(-60,128,32,(.1,.35,.85)),(150,100,30,(.95,.55,.05))):
        if free(c,x,z)>13: rocket(c,m,x,z,h,T)
    # 月面の 基地
    for k in range(18):
        x,z=rg.uniform(-150,230),rg.uniform(-80,250)
        if ok(c,x,z,12):
            y=g(c,x,z)
            if k%3==0: dome(c,m,x,y+1,z,rg.uniform(6,10),False)
            elif k%3==1: m.push((x,y-.5,z),rg.uniform(0,3));m.push((0,2.4,0),R=rotZ(math.pi/2));m.lathe((0,-7,0),[(0,0),(2.2,.6),(2.6,1.6),(2.6,12.4),(2.2,13.4),(0,14)],'metalp',20,tint=PN);m.pop();[m.box((q*3.4,2.2,2.45),(1.6,1.2,.4),'window',.1,tint=(3,3.6,4)) for q in(-1,0,1)];m.pop();c.solid.append((x,z,8))
            else:
                m.push((x,y,z),rg.uniform(0,6));m.lathe((0,0,0),[(2.6,0),(1.2,1.2),(.7,6)],'metalp',16,tint=(.6,.62,.72));m.push((0,7.6,0),R=rotX(-.7));m.lathe((0,0,0),[(.6,0),(2.6,.6),(4.6,1.9),(5.6,3.2),(5.4,3.2),(4.4,2.1),(2.4,.8),(0,.3)],'paint',30,tint=PN);m.tube([(0,.3,0),(0,4.4,0)],.12,'steel',6);m.pop();m.pop();c.solid.append((x,z,7))
    # 太陽電池の 人工衛星・小惑星
    for x,y,z,ry in((-60,52,30,.4),(190,58,130,1.2),(60,64,-60,2.2),(-120,60,200,.9)):
        m.push((x,y,z),ry,R=None);m.push((0,0,0),R=rotX(.4)@rotZ(.25));m.box((0,-2,0),(3.4,4,3.4),'gold',.2);[m.box((s_*(3.4+q*3.3),-.08,0),(3.0,.16,5.2),'solar',.02) for s_ in(-1,1) for q in range(4)];[m.tube([(s_*1.6,0,0),(s_*14.8,0,0)],.14,'steel',6) for s_ in(-1,1)];m.lathe((0,2,0),[(.4,0),(1.8,.9),(2.2,1.6)],'paint',20,tint=PN);m.pop();m.pop()
    for k in range(46):
        x,z=rg.uniform(-220,300),rg.uniform(-170,320);y=rg.uniform(6,78);r=rg.uniform(1.5,8)
        if free(c,x,z)<r+(5 if y>14 else 2) and y>14: continue
        if not ok(c,x,z,r): continue
        ph=rg.uniform(0,6,3);n_=10;V=[];F=[]
        for i in range(n_+1):
            t=i/n_*math.pi
            for j in range(16): q=j/16*2*math.pi;R_=r*(1+.16*math.sin(3*q+ph[0]+t*2)+.12*math.cos(4*t+ph[1])+.08*math.sin(7*q+5*t));V.append((x+R_*math.sin(t)*math.cos(q),y+R_*.8*math.cos(t),z+R_*math.sin(t)*math.sin(q)))
        for i in range(n_):
            for j in range(16): u=(j+1)%16;F.append([i*16+j,i*16+u,(i+1)*16+u,(i+1)*16+j])
        m.raw(V,F,'rockwall',tint=(.62,.58,.66))
    def rk(x,z,h,d,sl,r):
        if r.random()<.10 and ok(c,x,z,1): return('rock'+str(int(r.integers(0,3))),r.uniform(.5,3.0),.3)
    scatter(c,2600,rk,5)
PROXY={}
def control(c,H,cd,sd,wear): return np.stack([H*0+.1,np.clip(.5+.7*fbm(c.gx/30,c.gz/30,4,60),0,1),H*0,H*0],-1)
