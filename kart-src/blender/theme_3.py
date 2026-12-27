# ネオンキャッスル：雨あがりの 夜の街・光の お城
from tlib import *
CY,MG,YE,PU=(.10,.75,1.0),(1.0,.12,.55),(1.0,.62,.10),(.45,.16,1.0)
def setup(c):
    a=c.a;c.brmat='cobble';c.bridge[:]=a['y']>1.0
    if c.br: c.bbridge[:]=True
    def base(x,z,d):
        h=np.full(np.shape(x),-.25);cn=np.abs(z-60+10*np.sin(x/60))-13;h=np.where((x<-120)&(z>-40),h,h);return h-3.6*(1-sstep(-3,3,cn))*(x<78)*(x>-240),np.full(np.shape(x),4.)
    c.prep(base,-1.7,cell=2.0,pad=190);c.allroad();c.lamps=[]
def castle(c,m,x,z):
    m.push((x,-.3,z));m.box((0,0,0),(30,5,30),'metalp',.3,tint=(.35,.32,.5));m.box((0,5,0),(22,16,22),'metalp',.2,tint=(.28,.25,.42));m.box((0,21,0),(15,14,15),'metalp',.2,tint=(.30,.26,.46))
    for y,s_ in((5,30.3),(21,22.3),(35,15.3)):
        for sx in(-1,1): m.box((sx*s_/2,y-.2,0),(.22,.26,s_),'neon',.03,tint=MG);m.box((0,y-.2,sx*s_/2),(s_,.26,.22),'neon',.03,tint=MG)
    def tw(tx,tz,r,h,R,col):
        m.push((tx,0,tz));m.lathe((0,0,0),[(r*1.1,0),(r,2),(r*.95,h)],'metalp',20,tint=(.36,.33,.55));[m.lathe((0,q,0),[(r*1.0,0),(r*1.05,.08),(r*1.05,.3),(r*1.0,.38)],'neon',20,tint=col) for q in(h*.3,h*.62,h-.4)]
        for q in range(8): b=q/8*2*math.pi;m.box((math.cos(b)*r*.98,h*.70,math.sin(b)*r*.98),(.7,1.9,.7),'window',.05,R=rotY(-b));
        m.lathe((0,h,0),[(r*1.32,0),(r*1.3,.2),(r*.75,R*.4),(r*.3,R*.78),(.05,R)],'metalp',20,tint=(.35,.12,.75))
        for q in range(8): b=q/8*2*math.pi;m.tube([(math.cos(b)*r*1.32,h+.15,math.sin(b)*r*1.32),(math.cos(b)*r*.77,h+R*.4+.1,math.sin(b)*r*.77),(math.cos(b)*r*.32,h+R*.78+.1,math.sin(b)*r*.32),(0,h+R+.05,0)],.09,'neon',5,tint=col)
        m.lathe((0,h+R,0),[(.1,0),(.5,.5),(.1,1.0),(.05,2.6)],'neon',8,tint=YE);m.pop()
    for sx in(-1,1):
        for sz in(-1,1): tw(sx*14,sz*14,3.4,20,11,CY);tw(sx*9.5,sz*9.5,2.5,31,10,MG)
    tw(0,0,5.2,48,20,CY)
    for q in(-1,1):
        for s_ in(-1,1): m.push((0,0,q*15.1),0 if q>0 else math.pi);m.tube([(-3.4,0,0),(-3.4,5,0)]+[(-3.4*math.cos(t),5+3.4*math.sin(t),0) for t in np.linspace(0,math.pi,14)[1:-1]]+[(3.4,5,0),(3.4,0,0)],.16,'neon',7,tint=CY) if s_>0 else None;m.pop()
    m.pop();c.solid.append((x,z,24));lamp(c,x,30,z+18,MG,9000,2);lamp(c,x,30,z-18,PU,9000,2);lamp(c,x+18,12,z,CY,6000,2);lamp(c,x-18,12,z,CY,6000,2)
def build(c,m):
    a=c.a;c.solid=[];rg=c.rng;std(c,m,False);N=c.N;b=c.b
    R=c.runs([bool(c.bridge[i]) for i in range(N)])
    for r in R: deck(c,m,r[0]-1,r[-1]+1,'metalp',1.5,.5,top='concrete')
    deck(c,m,15,len(b['x'])-16,'metalp',1.2,.4,top='concrete',B=True)
    # 光る ふち・矢印
    for sd in(-1,1):
        for r in runs(c,0,.9999,sd):
            for s0 in range(r[0],r[-1],14): col=CY if (s0//14)%2 else MG;edge(c,m,s0,min(r[-1],s0+13.3),sd,BAR(-.12,.12,.10,.26),'neon',lat=.25,tint=col)
        for r in runs(c,.9,.55,sd,lambda k:not a['open'][k]): edge(c,m,r[0],r[-1],sd,[(0,-.4),(0,.75),(.35,.95),(.5,.95),(.5,-.6)],'metalp',lat=.05,tint=(.30,.30,.42));edge(c,m,r[0],r[-1],sd,BAR(.0,.30,1.0,1.12),'neon',lat=.12,tint=CY)
        q0,q1=15,len(b['x'])-16;edge(c,m,q0,q1,sd,BAR(-.12,.12,.10,.24),'neon',lat=.2,B=True,tint=YE)
    # 柱
    for r in R:
        for i in range(r[0]+4,r[-1],9):
            k=i%N;p,nx,nz=c.at(i,0)
            hit=[abs(j-k) for j in range(0,N) if a['y'][j]<p[1]-2.5 and min(abs(j-k),N-abs(j-k))>14 and math.hypot(a['x'][j]-p[0],a['z'][j]-p[2])<a['w'][j]+a['off'][j]+2.2]
            if hit or p[1]<2.2: continue
            m.lathe((p[0],-4,p[2]),[(1.5,0),(1.25,2),(1.0,(p[1]+4)*.75),(2.6,p[1]+4-1.4)],'concrete',14,tint=(.55,.55,.65));m.lathe((p[0],p[1]*.45,p[2]),[(1.12,0),(1.2,.05),(1.2,.25),(1.12,.3)],'neon',14,tint=PU)
    # 街灯
    for k in range(0,N,11):
        for sd in((1,) if (k//11)%2 else (-1,)):
            if a['nw'][k]==sd or a['gap'][k]: continue
            p,nx,nz=c.at(k,sd*(ww(c,k)+.35));post(m,p,math.atan2(-nx*sd,-nz*sd),5.6,'steel',2.2,tint=(1.6,1.25,.85) if (k//11)%3 else (.9,1.3,1.7));q,_,_=c.at(k,sd*(ww(c,k)-1.8));lamp(c,q[0],q[1]+5.6,q[2],(1,.74,.46) if (k//11)%3 else (.5,.8,1),620,.3)
    for j in range(20,len(b['x'])-20,12): p,nx,nz=c.at(j,0,0,B=True);lamp(c,p[0],p[1]+4.5,p[2],YE,320,.4)
    castle(c,m,12,62)
    st(c,m,.985,1,5,40,8,(.16,.2,.6));st(c,m,.03,-1,5,30,7,(.5,.1,.4));st(c,m,.06,1,5,24,6,(.1,.4,.5))
    # ビル
    n=0
    for gx in range(-250,340,27):
        for gz in range(-165,345,27):
            x,z=gx+rg.uniform(-3,3),gz+rg.uniform(-3,3);d=free(c,x,z);w,l=rg.uniform(13,20),rg.uniform(13,20)
            if d<max(w,l)*.72+3 or not ok(c,x,z,10) or abs(z-60+10*math.sin(x/60))<24 and x<78: continue
            far=min(1,max(0,(d-20)/90));h=rg.uniform(12,24)+far*rg.uniform(8,70)*(1.2 if rg.random()<.3 else .7);T=[(.30,.32,.42),(.22,.26,.36),(.38,.32,.36),(.25,.34,.38),(.18,.18,.26)][int(rg.integers(5))];m.push((x,-.4,z))
            m.box((0,0,0),(w+1.2,4.2,l+1.2),'concrete',.1,tint=(.55,.55,.62));nc=max(3,int(w/2.6)),max(3,int(l/2.6))
            def fac(w,l,y0,h):
                nw_,nl=round(w/2.6),round(l/2.6);nh=max(2,round(h/3.2));h=nh*3.2
                for A,B,L_ in(((-w/2,l/2),(w/2,l/2),nw_),((w/2,l/2),(w/2,-l/2),nl),((w/2,-l/2),(-w/2,-l/2),nw_),((-w/2,-l/2),(-w/2,l/2),nl)):
                    o=int(rg.integers(0,900));m.raw([(A[0],y0,A[1]),(B[0],y0,B[1]),(B[0],y0+h,B[1]),(A[0],y0+h,A[1])],[[0,1,2,3]],'facade',uv=[[(o*2.6,0),((o+L_)*2.6,0),((o+L_)*2.6,nh*3.2),(o*2.6,nh*3.2)]],tint=T)
                return h
            hh=fac(w,l,4.2,h);m.box((0,4.2+hh,0),(w+.5,.9,l+.5),'concrete',.08,tint=(.4,.4,.5));top=5.1+hh
            if rg.random()<.45: h2=fac(w*.6,l*.6,top,h*.35);top+=h2;m.box((0,top,0),(w*.62,.6,l*.62),'concrete',.05,tint=(.4,.4,.5))
            m.box((w*.2,top,l*.1),(2.6,1.8,2.2),'metalp',.08,tint=(.4,.42,.5));m.cyl((-w*.15,top,0),.09,rg.uniform(4,9),'steel',6)
            col=[CY,MG,YE,PU][int(rg.integers(4))]
            if rg.random()<.6:
                for sx in(-1,1):
                    for sz in(-1,1): m.box((sx*(w/2+.08),4.3,sz*(l/2+.08)),(.16,hh,.16),'neon',.02,tint=col)
                m.box((0,4.3+hh-.2,l/2+.3),(w,.2,.12),'neon',.02,tint=col);m.box((0,4.3+hh-.2,-l/2-.3),(w,.2,.12),'neon',.02,tint=col)
            if d<34:# 道に 近い ビルには 光る 看板
                j=int(np.argmin((a['x']-x)**2+(a['z']-z)**2));ry=math.atan2(a['x'][j]-x,a['z'][j]-z);ry=round(ry/(math.pi/2))*math.pi/2;D=(l if abs(math.cos(ry))>.5 else w)/2;m.push((0,0,0),ry);W2=(w if abs(math.cos(ry))>.5 else l)*.8;k=int(rg.integers(0,8));u0,v0=(k%2)/2,1-(k//2+1)/4;yy=rg.uniform(6,10);m.raw([(-W2/2,yy,D+.6),(W2/2,yy,D+.6),(W2/2,yy+W2*.42,D+.6),(-W2/2,yy+W2*.42,D+.6)],[[0,1,2,3]],'adsn',uv=[[(u0,v0),(u0+.5,v0),(u0+.5,v0+.25),(u0,v0+.25)]]);m.box((0,yy-.2,D+.3),(W2+.5,W2*.42+.4,.4),'steel',.05)
                for q in(0,1): m.box((0,yy-.35+q*(W2*.42+.45),D+.62),(W2+.5,.16,.16),'neon',.02,tint=col)
                m.pop()
            m.pop();c.solid.append((x,z,max(w,l)*.6));n+=1
    # 観覧車
    x,z=-20,118
    if free(c,x,z)>10:
        m.push((x,0,z),.5);Rw=20;m.lathe((0,24,-.8),[(1.2,0),(1.2,1.6)],'steel',14) if False else None
        for q in(-1,1): m.tube([(Rw*math.cos(t),24+Rw*math.sin(t),q*1.3) for t in np.linspace(0,2*math.pi,49)],.16,'neon',6,tint=[CY,MG][(q+1)//2],cap=False);[m.tube([(sx*9,-.5,q*3.2),(0,24,q*1.6)],.4,'steel',8) for sx in(-1,1)]
        for k in range(16): t=k/16*2*math.pi;m.tube([(0,24,0),(Rw*math.cos(t),24+Rw*math.sin(t),0)],.07,'neon' if k%2 else 'steel',5,tint=PU if k%2 else None);m.box((Rw*math.cos(t),24+Rw*math.sin(t)-2.6,0),(1.9,2.0,1.9),'paint',.35,tint=[(.8,.1,.3),(.1,.5,.8),(.9,.6,.1),(.4,.2,.8)][k%4])
        m.pop();c.solid.append((x,z,12))
    for f in(.035,.075,.93,.965):
        i=c.I(f);p,_,_=c.at(i,0);W=ww(c,i)+1.0;m.push(p,c.yaw(i));P=[(-W,0,0),(-W,4.5,0)]+[(-W*math.cos(t),4.5+4.6*math.sin(t),0) for t in np.linspace(0,math.pi,18)[1:-1]]+[(W,4.5,0),(W,0,0)]
        for q,cc in((0,CY),(.5,MG)): m.tube([(x*(1+q*.06),y+q*.8,z_) for x,y,z_ in P],.15,'neon',7,tint=cc)
        m.pop();lamp(c,p[0],p[1]+7,p[2],MG,500,.6)
PROXY={}
def control(c,H,cd,sd,wear): return np.stack([wear*0,wear*0+.5,H*0,H*0],-1)
