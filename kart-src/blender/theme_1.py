# サンドキャニオン：砂丘・赤い岩の 峡谷・太陽の神殿
from tlib import *
def setup(c):
    c.brmat='dirt';fo=follow(c);a=c.a;can=np.array([[a['x'][i],a['z'][i]] for i in range(c.N) if a['canyon'][i]]);ct=cKDTree(can)
    def base(x,z,d):
        dn=fbm(x/60+fbm(x/90,z/90,3,4),z/34,4,11,ridge=True);far=sstep(60,190,d);h=fo(x,z)+1.2+4.2*dn*sstep(2,40,d)+far*(10*np.maximum(0,fbm(x/120,z/120,4,21))+5)
        q=ct.query(np.stack([np.ravel(x),np.ravel(z)],1))[0].reshape(np.shape(x));cn=1-sstep(26,58,q);wall=15+7*fbm(x/24,z/24,4,7)+3*np.round(fbm(x/40,z/40,3,9)*3)
        # 近道の 内がわは 低い 谷に
        br=np.hypot((x-125)/52,(z-128)/17);wall=wall*sstep(.75,1.15,br)+2.5*(1-sstep(.75,1.15,br));h=h*(1-cn)+(h+wall)*cn
        oa=np.hypot((x-75)/20,(z-62)/14)+.12*fbm(x/9,z/9,3,2);h=h*sstep(.8,1.7,oa)+(-1.6)*(1-sstep(.6,1.15,oa))+.5*sstep(.9,1.2,oa)*(1-sstep(1.4,1.9,oa));bl=np.where(cn>.1,5.5,15.);return h,bl
    c.prep(base,-.55,cell=1.7,pad=190);c.allroad()
def temple(c,m,x,z,ry):
    y=g(c,x,z)-1;m.push((x,y,z),ry)
    for i in range(6): s_=34-i*5.4;m.box((0,i*3.2,0),(s_,3.25,s_),'sandst',.18);m.box((0,i*3.2+2.9,0),(s_+.5,.4,s_+.5),'trim',.08,tint=(1.1,.8,.5))
    for i in range(24): m.box((0,0,18.4-i*.62),(6,.8*(i+1),.66),'sandst',.03)
    for sd in(-1,1): m.box((sd*3.5,0,11),(1,10,15),'sandst',.12,R=None) if False else None
    m.push((0,19.2,0))
    for sx in(-1,1):
        for sz in(-1,1): m.cyl((sx*2.6,0,sz*2.6),.55,4.4,'sandst',14,r2=.45)
    m.box((0,4.3,0),(7.6,.9,7.6),'sandst',.12);m.box((0,5.2,0),(6.2,.5,6.2),'trim',.1,tint=(1.1,.8,.5));m.lathe((0,5.7,0),[(1.7,0),(1.9,.7),(1.7,1.5),(1.0,2.2),(0,2.5)],'gold',24);m.pop()
    for sd in(-1,1):
        m.push((sd*13,0,24));m.box((0,0,0),(3.4,1.4,3.4),'sandst',.1);m.box((0,1.4,0),(2.1,13,2.1),'sandst',.08,taper=.62);m.lathe((0,14.4,0),[(.95,0),(0,1.9)],'gold',4,a0=math.pi/4);m.pop()
    m.pop();c.solid.append((x,z,30))
def build(c,m):
    a=c.a;c.solid=[(75,62,24)];std(c,m)
    for sd in(-1,1):
        for r in runs(c,.90,.07,sd): boards(c,m,r,sd,seed=9+sd)
        for r in runs(c,.07,.325,sd): stonewall(c,m,r,sd,mat='sandst',cap='trim',h=.9,piers=11)
        for r in runs(c,.575,.90,sd): stonewall(c,m,r,sd,mat='sandst',cap='trim',h=.9,piers=11)
    for f0,f1,sd in((.27,.32,1),(.72,.80,1)):
        for r in runs(c,f0,f1,sd): tires(c,m,r,-sd)
    # 自然の 岩の 門
    for f,s in((.405,1),(.505,2),(.585,3)): i=c.I(f);p,_,_=c.at(i,0,-1.0);rarch(m,p,c.yaw(i),a['w'][i]+a['off'][i]+1.6,11.5,3.4,seed=s,tint=(1.0,.72,.48))
    # 台地と 岩の 塔
    rg=c.rng;n=0
    for _ in range(900):
        x,z=rg.uniform(-240,380),rg.uniform(-150,330);d=free(c,x,z);R=rg.uniform(7,24)
        if d<R*1.35+9 or not ok(c,x,z,R*1.3) or n>34: continue
        h=rg.uniform(16,44)*(.6 if d<45 else 1);spire(m,x,z,g(c,x,z)-4,h,R,int(rg.integers(1e6)),top=rg.uniform(.45,.8),tint=(1.0,rg.uniform(.66,.78),rg.uniform(.42,.52)),sx=rg.uniform(.8,1.5));c.solid.append((x,z,R*1.4));n+=1
    temple(c,m,22,72,math.pi)
    st(c,m,.985,-1,4,40,8,(.85,.42,.08));st(c,m,.03,-1,4,30,6,(.12,.45,.5));st(c,m,.30,1,5,28,6,(.7,.12,.1));st(c,m,.70,-1,5,30,6,(.85,.42,.08))
    # 市場の 天幕
    for k in range(13):
        i=c.I(.012+k*.011);sd=1;p,nx,nz=c.at(i,sd*(ww(c,i)+6+(k%2)*5));y=g(c,p[0],p[2]);ry=math.atan2(-nx*sd,-nz*sd);T=[(.75,.12,.08),(.08,.36,.45),(.86,.5,.06),(.5,.1,.35)][k%4];m.push((p[0],y,p[2]),ry)
        for sx in(-1,1):
            for sz in(-1,1): m.cyl((sx*1.7,-.3,sz*1.4),.07,2.7 if sz<0 else 2.35,'timber',8)
        n_=8;V=[(-2+4*q/n_,2.75+.12*math.sin(q*2.4)-.42*s_,-1.7+3.5*s_) for s_ in(0,.5,1) for q in range(n_+1)];m.raw(V,[[r_*(n_+1)+q,r_*(n_+1)+q+1,(r_+1)*(n_+1)+q+1,(r_+1)*(n_+1)+q] for r_ in(0,1) for q in range(n_)],'awning',tint=T)
        m.box((0,0,.7),(3.2,.9,.8),'planks',.03);[m.lathe((-1.2+q*.6,.9,.7),[(.12,0),(.2,.14),(.13,.32),(.08,.4),(.12,.46)],'terra',10) for q in range(5)];m.pop();c.solid.append((p[0],p[2],3))
    # 大きな 化石
    i0=c.I(.835);
    for q in range(7):
        i=i0+q*2;p,_,_=c.at(i%c.N,0,-.8);W=ww(c,i%c.N)+1.0;hh=9.5-.35*(q-3)**2;m.push(p,c.yaw(i%c.N))
        for sd in(-1,1): m.tube([(sd*W*math.cos(t)*(1+.1*math.sin(t*2)),hh*math.sin(t),0) for t in np.linspace(0,math.pi*.5,12)],.42-.03*abs(q-3),'timber2',9,tint=(1.35,1.25,1.02))
        m.box((0,hh-.55,0),(1.5,1.3,3.4),'timber2',.3,tint=(1.35,1.25,1.02));m.pop()
    p,nx,nz=c.at(i0-9,ww(c,i0-9)+8);y=g(c,p[0],p[2]);m.push((p[0],y-.6,p[2]),c.yaw(i0-9)-.6);B=dict(tint=(1.35,1.25,1.02));m.box((0,0,0),(4.2,3.4,4.4),'timber2',1.0,**B);m.box((0,0,4),(3.2,1.7,5.4),'timber2',.6,**B)
    for sd in(-1,1): m.lathe((sd*1.35,2.1,1.9),[(.7,0),(.6,.1)],'dark',14);m.tube([(sd*1.5,3,-.5),(sd*2.6,5,-1.4),(sd*3.0,6.2,.8)],.42,'timber2',9,**B);[m.lathe((sd*1.35,-.1,2.4+q),[(0,-.7),(.26,0),(.26,.3)],'timber2',8,**B) for q in range(4)]
    m.pop();c.solid.append((p[0],p[2],7))
    def cac(x,z,h,d,sl,r):
        if d<3 or d>130 or h<.2 or sl>.5 or not ok(c,x,z,1.5): return
        if r.random()<.10: return('cactus',r.uniform(.75,1.4),.1)
        if r.random()<.10: return('dry',r.uniform(.7,1.4),.05)
        if r.random()<.07: return('rock'+str(int(r.integers(0,3))),r.uniform(.5,2.2),.3)
    scatter(c,4200,cac,3)
    for _ in range(420):
        t=rg.uniform(0,6.28);q=rg.uniform(1.02,1.75);x,z=75+math.cos(t)*20*q,62+math.sin(t)*14*q;y=g(c,x,z)
        if y>-.4 and free(c,x,z)>3 and rg.random()<.16: c.add('palm',x,y-.1,z,rg.uniform(0,6.3),rg.uniform(.75,1.25),rg.uniform(.8,1.15))
        elif y>-.5 and free(c,x,z)>2 and rg.random()<.35: c.add('bush',x,y-.1,z,rg.uniform(0,6.3),rg.uniform(.5,1.0),rg.uniform(.8,1.15))
    for k in range(26):
        i=c.I(.01+k/26);sd=1 if k%2 else -1
        if a['canyon'][i] or a['nw'][i]==sd: continue
        p,nx,nz=c.at(i,sd*(ww(c,i)+1.5));c.add('banner2',p[0],float(max(p[1],g(c,p[0],p[2]))),p[2],c.yaw(i),1,k%4)
    for x,y,z,s_,t in((40,52,130,1.1,0),(150,60,60,1.0,2),(-40,58,70,1.2,1),(260,66,160,1.1,3)): c.add('balloon',x,y,z,x,s_,t)
PROXY={'palm':(2.2,.8,6.0),'cactus':(.5,1.4,1.4),'bush':(.8,.6,.5)}
