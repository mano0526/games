# サンセットビーチ：夕やけの 港町・桟橋・サンゴの 海の中
from tlib import *
def setup(c):
    a=c.a;c.brmat='dirt';c.bridge[:]=a['wood']>0;i0=[i for i in range(c.N) if a['wood'][i]];c.pier=(i0[0],i0[-1])
    def base(x,z,d):
        n=fbm(x/36,z/36,4,9);land=np.maximum.reduce([sstep(-14,-40,z+6*n),sstep(-118,-150,x+8*n)*sstep(150,120,z)]);h=land*(3+9*np.maximum(0,fbm(x/80,z/80,4,3)+.3)+14*sstep(-60,-150,z))
        sea=-4.2-5.5*sstep(20,120,z)*sstep(60,-60,x)-1.4*n-3*sstep(120,230,np.hypot(x-20,z-90));h=h+(1-land)*sea
        # 海の中の 道の まわりは 谷に
        rf=2.6*fbm(x/11,z/11,4,6,ridge=True)*sstep(3,16,d)*(sea<-6);h=h+rf
        for cx,cz,r in((40,62,15),(110,8,13),(-22,112,12)): q=np.hypot(x-cx,z-cz)/r+.15*n;h=np.maximum(h,2.2*(1-sstep(.3,1.25,q))-5*sstep(1.0,2.2,q))
        h=under(c,h,x,z);return h,np.where((1-land)>.5,9.,14.)
    c.prep(base,.10,cell=1.7,pad=190);clip(c);c.allroad()
def shop(c,m,x,z,ry,T,k):
    y=max(.5,g(c,x,z));w,l,h=7.5,7,4.6+(k%2)*2.6;m.push((x,y-.2,z),ry);m.box((0,-3,0),(w+.3,3.6,l+.3),'concrete',.08);m.box((0,.6,0),(w,h,l),'plaster',.08,tint=T);m.box((0,h+.6,0),(w+.6,.5,l+.6),'plaster',.1,tint=(1.15,1.12,1.05));m.box((0,.6,l/2+.05),(1.3,2.3,.12),'planks',.03,tint=(.5,.75,.8))
    for s_ in(-1,1): m.box((s_*2.4,1.6,l/2+.05),(1.5,1.4,.1),'window',.02);m.box((s_*2.4,1.45,l/2+.12),(1.8,.14,.3),'timber2',.03)
    if h>5: [m.box((s_*2.0,4.6,l/2+.05),(1.2,1.5,.1),'window',.02) for s_ in(-1,1)]
    n=8;V=[(-3.6+7.2*q/n,3.35-.75*s_,l/2+.1+1.9*s_) for s_ in(0,1) for q in range(n+1)];m.raw(V,[[q,q+1,n+2+q,n+1+q] for q in range(n)],'awning',tint=[(.75,.1,.08),(.08,.4,.6),(.9,.5,.05),(.1,.5,.3)][k%4]);m.pop();c.solid.append((x,z,6.5))
def coral(m,x,y,z,k,rg):
    T=[(.95,.22,.28),(1.0,.45,.10),(.55,.18,.75),(1.0,.72,.15),(.95,.35,.60),(.15,.65,.62)][k%6];s=rg.uniform(.7,1.6);m.push((x,y-.2,z),rg.uniform(0,6));t=k%3
    if t==0:
        def br(p,d,L,r,n):
            q=p+d*L;m.tube([p,(p+q)/2+rg.normal(size=3)*.06*L,q],r,'coral',6,tint=T)
            if n: [br(q,(lambda v:v/np.linalg.norm(v))(d+rg.normal(size=3)*[.6,.18,.6]),L*.72,r*.72,n-1) for _ in range(2)]
        for _ in range(3): d=rg.normal(size=3)*[.45,0,.45]+[0,1,0];br(np.zeros(3),d/np.linalg.norm(d),1.1*s,.17*s,2)
    elif t==1: [m.lathe((rg.uniform(-.8,.8)*s,0,rg.uniform(-.8,.8)*s),[(.18,0),(.24*s,1.0*h),(.36*s,1.25*h),(.24*s,1.3*h),(.12,1.0*h)],'coral',10,tint=T) for h in(1.6*s,1.1*s,2.1*s,.8*s)]
    else: m.lathe((0,0,0),[(1.0*s,0),(1.25*s,.35*s),(1.05*s,.8*s),(.5*s,1.05*s),(0,1.12*s)],'coral',14,tint=T)
    m.pop()
def build(c,m):
    a=c.a;c.solid=[(40,62,1),(110,8,1)];rg=c.rng;std(c,m);p0,p1=c.pier;N=c.N
    # 桟橋
    for e in range(p0-1,p1+1):
        W=ww(c,e%N)+.3
        for q in(-1,1): p,nx,nz=c.at(e+.5,q*(W-.9));m.cyl((p[0],-9,p[2]),.24,p[1]+8.9,'timber',9) if e%3==0 else None
        if e%3==0: pp,_,_=c.at(e+.5,0,-.62);m.push(pp,c.yaw(e%N));m.box((0,0,0),(2*W,.34,.34),'timber',.04);m.pop()
    deck(c,m,p0-1,p1+1,'planks',.5,.3,inset=.05)
    for sd in(-1,1):
        for r in runs(c,.92,.17,sd): boards(c,m,r,sd,seed=6+sd)
        for r in runs(c,.17,p0/N,sd): rope(c,m,r,sd)
        for r in runs(c,p0/N,p1/N,sd): rope(c,m,r,sd,3)
        for r in runs(c,p1/N,.60,sd): rope(c,m,r,sd)
        for r in runs(c,.83,.92,sd): rope(c,m,r,sd)
    for f0,f1,sd in((.20,.27,-1),(.84,.88,1)):
        for r in runs(c,f0,f1,sd): tires(c,m,r,sd)
    # 海の中の 門と サンゴ
    for f,s in((.605,3),(.66,5),(.715,8)): i=c.I(f);p,_,_=c.at(i,0,-1);rarch(m,p,c.yaw(i),ww(c,i)+1.2,8.5,2.4,seed=s,tint=(.62,.70,.72))
    k=0
    for _ in range(1500):
        i=c.I(rg.uniform(.565,.80));sd=rg.choice([-1,1]);lat=ww(c,i)+rg.uniform(.6,18);p,_,_=c.at(i,sd*lat);y=g(c,p[0],p[2])
        if y<-1.6 and free(c,p[0],p[2])>.4 and k<230: coral(m,p[0],y,p[2],k,rg);k+=1
        elif y<-1.6 and free(c,p[0],p[2])>.4 and rg.random()<.5: c.add('kelp',p[0],y-.1,p[2],rg.uniform(0,6),rg.uniform(.7,1.6),rg.uniform(.7,1.2))
    # 海へ 入る所・出る所： 水面から つき出た 灯りの 柱が 道の はばを 教える
    for e in range(0,N,2):
        y=a['y'][e]
        if y>c.wl+1.0 or y<c.wl-6.5: continue
        for sd in(-1,1):
            p,nx,nz=c.at(e,sd*(ww(c,e)+.5));y0=min(p[1],g(c,p[0],p[2]))-1;h=c.wl+1.5-y0;m.push((p[0],y0,p[2]));m.cyl((0,0,0),.16,h,'timber2',9,tint=(.85,.72,.55));m.lathe((0,h-.05,0),[(.3,0),(.34,.1),(.3,.2)],'paint',12,tint=(.9,.16,.06));m.lathe((0,h+.14,0),[(.24,0),(.30,.2),(.22,.42),(0,.5)],'bulb',12,tint=(1,.62,.22));m.pop()
    # しずんだ 船
    i=c.I(.685);p,nx,nz=c.at(i,-(ww(c,i)+9));y=g(c,p[0],p[2]);m.push((p[0],y-.6,p[2]),c.yaw(i)+.5,R=None);m.push((0,0,0),R=rotZ(.35));n=12
    V=[];F=[]
    for q in range(n+1):
        t=q/n;w=4.0*math.sin(math.pi*(.06+t*.88))**.55
        for s_ in range(9): b=(s_/8-.5)*math.pi;V.append((math.sin(b)*w,4.6-math.cos(b)*4.4*(.75+.25*w/4)+abs(t-.5)**2*7,(t-.5)*19))
    for q in range(n):
        for s_ in range(8):
            if (q*7+s_*5)%11==0 and 2<s_<6: continue
            u=q*9+s_;F+=[[u,u+1,u+10,u+9],[u+9,u+10,u+1,u]]
    m.raw(V,F,'planks',tint=(.45,.40,.33));m.box((0,3.4,0),(6.6,.25,15),'planks',.05,tint=(.4,.36,.3));m.cyl((0,3,2),.3,11,'timber',9);m.box((0,10,2),(6,.22,.22),'timber',.04);m.pop();m.pop()
    # 灯台
    i=c.I(.335);p,nx,nz=c.at(i,(ww(c,i)+13));x,z=p[0],p[2];spire(m,x,z,-9,11,9,7,top=.75,tint=(.7,.66,.62));m.push((x,1.6,z))
    for q in range(6): r0,r1=3.1-q*.22,3.1-(q+1)*.22;m.lathe((0,q*3,0),[(r0,0),(r1,3)],'paint',26,tint=(.95,.94,.9) if q%2 else (.75,.07,.06),cap=False)
    m.lathe((0,18,0),[(1.8,0),(2.7,.2),(2.7,.45),(1.4,.5)],'paint',26,tint=(.95,.94,.9));m.lathe((0,18.5,0),[(1.3,0),(1.3,2.2)],'glassw',18);m.lathe((0,19,0),[(.6,0),(.6,1.2)],'bulb',14,tint=(3,2.4,1.4));m.lathe((0,20.7,0),[(1.75,0),(1.6,.3),(.5,1.4),(.12,1.7),(.1,2.8)],'paint',22,tint=(.75,.07,.06));m.pop();c.solid.append((x,z,8))
    # 町
    T=[(1.1,.86,.66),(.72,.95,1.05),(1.12,.75,.68),(1.1,1.02,.78),(.78,1.02,.84)]
    for k in range(17):
        x=-80+k*13.2+rg.uniform(-1,1);z=-37-(k%3)*4
        if free(c,x,z)>7 and ok(c,x,z,5): shop(c,m,x,z,0,T[k%5],k)
    for k in range(9): x,z=-138-(k%2)*12,-20+k*15.;shop(c,m,x,z,math.pi/2,T[(k+2)%5],k) if free(c,x,z)>8 else None
    st(c,m,.985,-1,4,38,8,(.1,.45,.6));st(c,m,.035,-1,4,26,6,(.85,.35,.1));st(c,m,.90,-1,5,26,6,(.8,.16,.3))
    # 砂浜の かさ・ヨット・浮き
    for _ in range(800):
        x,z=rg.uniform(-150,190),rg.uniform(-30,110);y=g(c,x,z);d=free(c,x,z)
        if .25<y<1.6 and 2.2<d<26 and ok(c,x,z,2):
            q=rg.random()
            if q<.12: c.add('parasol',x,y-.1,z,rg.uniform(0,6),1,int(rg.integers(4)));c.solid.append((x,z,3))
            elif q<.40: c.add('palm',x,y-.1,z,rg.uniform(0,6),rg.uniform(.8,1.3),rg.uniform(.85,1.15));c.solid.append((x,z,2.5))
    def veg(x,z,h,d,sl,r):
        if d<3 or h<1.2 or not ok(c,x,z,2): return
        if r.random()<.16: return('palm',r.uniform(.8,1.35),.1)
        if r.random()<.22: return('bush',r.uniform(.6,1.4),.1)
        if r.random()<.05: return('lin',r.uniform(.8,1.2),.1)
    scatter(c,3600,veg,3)
    for _ in range(300):
        x,z=rg.uniform(-60,130),rg.uniform(10,100);y=g(c,x,z)
        if y>.6 and free(c,x,z)>4 and rg.random()<.3: c.add('palm',x,y-.1,z,rg.uniform(0,6),rg.uniform(.8,1.2),1)
    for x,z,ry in((20,84,.4),(78,48,2.0),(-10,60,1.1),(104,66,3.0),(190,120,.5),(120,160,1.8),(150,200,.2),(210,60,2.4)):
        if free(c,x,z)>5: c.add('yacht',x,.1,z,ry,1.2,int(abs(x))%4)
    for k in range(20):
        i=c.I(.02+k/20);sd=1 if k%2 else -1
        if a['nw'][i]==sd or a['deep'][i] or a['open'][i]: continue
        p,nx,nz=c.at(i,sd*(ww(c,i)+1.6));c.add('banner2',p[0],float(max(p[1],g(c,p[0],p[2]))),p[2],c.yaw(i),1,k%4)
    for x,y,z,s_,t in((60,44,70,1,2),(-60,52,60,1.1,0),(180,56,-20,1.0,1)): c.add('balloon',x,y,z,x,s_,t)
def rope(c,m,r,sd,gap=4):
    n=max(1,int((r[-1]-r[0])*2/gap));t=lambda e:c.at(e,sd*(ww(c,e)+.1),0);P=[r[0]+(r[-1]-r[0])*i/n for i in range(n+1)]
    for e in P: p,nx,nz=t(e);m.push(p);m.cyl((0,-1.2,0),.17,2.25,'timber2',10,tint=(.85,.72,.55));m.lathe((0,.9,0),[(.2,0),(.23,.04),(.23,.12),(.2,.16)],'paint',10,tint=(.8,.1,.08));m.pop()
    for a_,b_ in zip(P[:-1],P[1:]): m.tube([tuple(np.array(t(a_+(b_-a_)*q)[0])+[0,.95-.8*q*(1-q),0]) for q in np.linspace(0,1,7)],.045,'timber2',5,tint=(1.15,1.0,.75),cap=False)
PROXY={'palm':(2.2,.8,6.0),'bush':(.8,.6,.5),'lin':(2.4,3.6,4.7)}
def control(c,H,cd,sd,wear):
    dry=sstep(1.9,3.4,H+.8*fbm(c.gx/18,c.gz/18,3,5));return np.stack([np.clip(1-dry,0,1),np.clip(.5+.7*fbm(c.gx/30,c.gz/30,4,60),0,1),np.clip(1-sstep(.2,.9,H),0,1)*0,np.clip(dry*sstep(.3,2,sd),0,1)],-1)
