# もみじ街道：山里の 秋・鳥居・つり橋・五重の塔
from tlib import *
VR=(.80,.13,.05)
def setup(c):
    a=c.a;c.brmat='cobble';c.bridge[:]=a['wood']>0;fo=follow(c);w=[i for i in range(c.N) if a['wood'][i]];c.wd=(w[0],w[-1]);mid=(w[0]+w[-1])//2;M=np.array([a['x'][mid],a['z'][mid]]);T=np.array([a['tx'][mid],a['tz'][mid]]);c.gM,c.gT=M,T
    def base(x,z,d):
        far=sstep(26,140,d);h=fo(x,z)+1.0+3.0*fbm(x/36,z/36,4,5)*sstep(2,24,d)+far*(14+34*np.maximum(0,fbm(x/100,z/100,5,8)+.15))
        u=(x-M[0])*T[0]+(z-M[1])*T[1];v=-(x-M[0])*T[1]+(z-M[1])*T[0];wv=9*np.sin(v/34)+5*fbm(x/20,z/20,3,2);g_=1-sstep(9,21,np.abs(u+wv));h=h*(1-g_)+(-9)*g_
        pd=np.hypot((x-52)/30,(z-52)/17)+.12*fbm(x/11,z/11,3,4);h=h*sstep(.85,1.7,pd)+(-7.4)*(1-sstep(.7,1.15,pd));h=under(c,h,x,z);return h,np.where(g_>.05,6.,np.where(pd<1.6,8.,13.))
    c.prep(base,-5.6,cell=1.6,pad=180);clip(c);c.allroad()
def irimoya(m,w,l,y,h,mat='roofslate',over=1.4,lift=.55):# そりの ある 屋根（四方）
    n=8;k=5;V=[];F=[]
    for q in range(k+1):
        t=q/k;s_=1-t*.86;yy=y+h*t**1.35
        for (ax,az,bx,bz) in((-1,1,1,1),(1,1,1,-1),(1,-1,-1,-1),(-1,-1,-1,1)):
            for i in range(n): u=i/n;x=(ax+(bx-ax)*u)*(w/2+over)*s_;z=(az+(bz-az)*u)*(l/2+over)*s_;V.append((x,yy+lift*(abs(u-.5)*2)**4*(1-t)**2,z))
    r=4*n
    for q in range(k):
        for i in range(r): j=(i+1)%r;F.append([q*r+i,q*r+j,(q+1)*r+j,(q+1)*r+i])
    F.append([k*r+i for i in range(r)]);m.raw(V,F,mat);V2=[(v[0]*.995,v[1]-.22,v[2]*.995) for v in V[:r]];m.raw(V[:r]+V2,[[i,r+i,r+(i+1)%r,(i+1)%r] for i in range(r)],'timber');m.raw(V2,[[i for i in range(r)][::-1]],'timber')
def torii(m,p,ry,W,h=8.6,tint=VR):
    m.push(p,ry)
    for sd in(-1,1): m.push((sd*W,0,0),R=rotZ(sd*.035));m.lathe((0,-1,0),[(.78,0),(.78,1.7),(.5,1.72),(.46,h+1)],'lacq',16,tint=tint);m.lathe((0,-1,0),[(.80,0),(.80,1.5)],'dark',16);m.pop()
    n=10;q=[(-1.25+2.5*i/n) for i in range(n+1)]
    for y0,hh,ww_,mt,tt,k in((h,.62,.95,'lacq',tint,1.0),(h+.6,.32,1.25,'dark',(1,1,1),1.03)):
        V=[(x*W*k,y0+.55*abs(x/1.25)**2.4+dy,dz) for x in q for dy,dz in((0,-ww_/2),(0,ww_/2),(hh,ww_/2),(hh,-ww_/2))];F=[[i*4+b,(i+1)*4+b,(i+1)*4+(b+1)%4,i*4+(b+1)%4] for i in range(n) for b in range(4)]+[[0,1,2,3],[n*4+3,n*4+2,n*4+1,n*4]];m.raw(V,F,mt,tint=tt)
    m.box((0,h-2.1,0),(W*2.12,.55,.42),'lacq',.04,tint=tint);m.box((0,h-1.55,0),(.7,1.6,.3),'lacq',.04,tint=tint);m.box((0,h-1.5,.2),(.95,1.35,.1),'gold',.04);m.pop()
def pagoda(c,m,x,z):
    y=g(c,x,z)-.3;m.push((x,y,z),.3);m.box((0,-3,0),(13,4.2,13),'stonewall',.15);yy=1.2
    for k in range(5):
        w=8.6-k*.95;m.box((0,yy,0),(w,3.0,w),'plaster',.05,tint=(1.1,1.05,.95))
        for q in range(4):
            m.push((0,yy,0),q*math.pi/2);[m.box((u*w/2,0,w/2),(.34,3.0,.34),'lacq',.03,tint=VR) for u in(-1,-.36,.36,1)];m.box((0,.05,w/2+.02),(w*.34,2.5,.12),'timber',.02) if k==0 else m.box((0,.8,w/2+.02),(w*.30,1.5,.1),'timber',.02);m.box((0,.05,w/2+.95),(w+2.1,.16,.12),'lacq',.02,tint=VR);m.box((0,.75,w/2+.95),(w+2.1,.12,.12),'lacq',.02,tint=VR);m.box((0,2.7,w/2+.35),(w+1.0,.35,.5),'lacq',.04,tint=VR);m.pop()
        irimoya(m,w,w,yy+3.0,1.75,over=2.0,lift=.75);yy+=4.35
    m.cyl((0,yy+.2,0),.16,7,'gold',10);[m.lathe((0,yy+1.2+q*.55,0),[(.75-q*.05,0),(.85-q*.05,.08),(.75-q*.05,.16)],'gold',14) for q in range(8)];m.lathe((0,yy+7,0),[(.1,0),(.4,.4),(.05,1.1)],'gold',10);m.pop();c.solid.append((x,z,10))
def minka(c,m,x,z,ry,k=0):
    y=g(c,x,z);m.push((x,y-.15,z),ry);w,l=9,7;m.box((0,-3,0),(w+.4,3.6,l+.4),'stonewall',.1);m.box((0,.6,0),(w,3.0,l),'plaster',.05,tint=(1.08,1.02,.9))
    for sd in(-1,1): [m.box((u*w/2,.6,sd*l/2),(.24,3.0,.24),'timber',.03) for u in(-1,-.5,0,.5,1)];m.box((0,3.3,sd*l/2),(w,.26,.26),'timber',.03);[m.box((u*w,1.0,sd*(l/2+.04)),(w*.22,2.0,.08),'shoji',.02) for u in(-.36,-.12,.12,.36)]
    irimoya(m,w,l,3.6,3.3,'thatch' if k%2 else 'roofslate',1.5,.3);m.pop();c.solid.append((x,z,7))
def build(c,m):
    a=c.a;c.solid=[(52,52,30)];rg=c.rng;std(c,m);N=c.N;w0,w1=c.wd
    # つり橋
    deck(c,m,w0-1,w1+1,'planks',.45,.3,inset=.04)
    for e in(w0,w1):
        p,nx,nz=c.at(e,0);W=ww(c,e%N)+1.0;m.push(p,c.yaw(e%N))
        for sd in(-1,1): m.box((sd*W,-14,0),(1.3,14+11.5,1.3),'lacq',.08,tint=VR);m.box((sd*W,11.4,0),(1.7,.4,1.7),'dark',.06)
        m.box((0,8.9,0),(2*W+2.4,.8,.9),'lacq',.06,tint=VR);m.box((0,10.9,0),(2*W+3.2,.6,1.0),'dark',.06);m.pop()
    for sd in(-1,1):
        P=[];n=(w1-w0)
        for q in range(n+1): t=q/n;p,_,_=c.at(w0+q,sd*(ww(c,(w0+q)%N)+.75));P.append((p[0],p[1]+1.6+9.2*(2*t-1)**2,p[2]))
        m.tube(P,.13,'timber2',7,tint=(.9,.7,.45),cap=False)
        for q in range(0,n+1): p,_,_=c.at(w0+q,sd*(ww(c,(w0+q)%N)+.35));m.tube([(p[0],p[1]-.2,p[2]),P[q]],.045,'timber2',5,tint=(.9,.7,.45),cap=False)
        for h in(.45,.95): m.tube([tuple(c.at(w0+q,sd*(ww(c,(w0+q)%N)+.3),h)[0]) for q in range(n+1)],.05,'timber2',5,tint=(.9,.7,.45),cap=False)
    for sd in(-1,1):
        for r in runs(c,.93,.07,sd): boards(c,m,r,sd,seed=2+sd)
        for f0,f1 in((.07,.40),(.525,.93)):
            for r in runs(c,f0,f1,sd): stonewall(c,m,r,sd,h=.75,piers=999) if (f0>.5)==(sd>0) else fence(c,m,r,sd,tint=(.55,.36,.22))
    for f0,f1,sd in((.17,.22,1),(.24,.29,1),(.70,.74,1)):
        for r in runs(c,f0,f1,-sd): tires(c,m,r,-sd)
    # 鳥居の 道
    for k in range(9): i=c.I(.60)+k*4;p,_,_=c.at(i,0);torii(m,p,c.yaw(i),ww(c,i)-1.0+(k%2)*.0,8.6)
    i=c.I(.955);p,_,_=c.at(i,0);torii(m,p,c.yaw(i),ww(c,i)+.6,11)
    pagoda(c,m,26,92) if free(c,26,92)>12 else pagoda(c,m,-14,62)
    for x,z,ry,k in((20,-26,0,0),(46,-30,.1,1),(-20,-32,.2,1),(-52,-34,.3,0),(18,20,3.1,1),(-30,24,2.8,0),(110,26,-1.2,1),(104,-46,.2,0),(166,4,-1.3,1),(-20,96,.3,0),(-60,120,.4,1),(-140,90,1.5,0),(-128,40,1.4,1),(160,120,-1.5,0),(80,176,2.9,1),(-84,186,2.6,0)):
        if free(c,x,z)>7.5 and g(c,x,z)>-3 and ok(c,x,z,6): minka(c,m,x,z,ry,k)
    st(c,m,.985,1,4,36,7,(.75,.12,.08));st(c,m,.03,1,4,26,6,(.85,.5,.1));st(c,m,.13,-1,5,24,6,(.45,.12,.3))
    # 池の 赤い 太鼓橋
    m.push((52,-5.4,52),.4);L=26;n=16;V=[];pr=lambda t:-1.5+5.2*math.sin(math.pi*t)
    for sd in(-1,1):
        m.sweep([((t-.5)*L,pr(t)+1.0,sd*1.9,0,sd) for t in np.linspace(0,1,n+1)],BAR(-.09,.09,0,.18),'lacq',flip=sd<0,tint=VR)
        for t in np.linspace(.04,.96,12): m.box(((t-.5)*L,pr(t)-.2,sd*1.9),(.2,1.45,.2),'lacq',.03,tint=VR);
        m.sweep([((t-.5)*L,pr(t)-.45,sd*1.7,0,sd) for t in np.linspace(0,1,n+1)],BAR(-.2,.2,0,.5),'lacq',flip=sd<0,tint=VR)
    V=[((t-.5)*L,pr(t),s_*1.9) for t in np.linspace(0,1,n+1) for s_ in(-1,1)];m.raw(V,[[2*i,2*i+1,2*i+3,2*i+2] for i in range(n)],'planks');m.pop()
    # 石どうろう・ちょうちん
    for k in range(0,N,9):
        for sd in(-1,1):
            if a['nw'][k]==sd or a['wood'][k] or (k//9+sd)%3==0: continue
            p,nx,nz=c.at(k,sd*(ww(c,k)+2.0))
            if free(c,p[0],p[2])>1.0 and ok(c,p[0],p[2],1): c.add('toro' if (k//9)%2 else 'chochin',p[0],g(c,p[0],p[2])-.05,p[2],math.atan2(-nx*sd,-nz*sd),1.15,k%3)
    def tr(x,z,h,d,sl,r):
        if d<3.4 or h<-5 or sl>1.0 or not ok(c,x,z,2.5): return
        n=float(fbm(x/42,z/42,3,31))
        if r.random()<.34+.5*n+(.22 if d<16 else 0): k='momi' if r.random()<.62 else 'icho' if r.random()<.55 else 'fir';return(k,r.uniform(.8,1.4)*(1 if d>12 else .85),.15)
        if r.random()<.06: return('rock'+str(int(r.integers(0,3))),r.uniform(.5,1.9),.25)
    scatter(c,5200,tr,3)
    def bush(x,z,h,d,sl,r):
        if d<1.8 or d>60 or h<-5 or not ok(c,x,z,1): return
        if float(fbm(x/16,z/16,3,77))>.12: return('bush',r.uniform(.5,1.1),.1)
    scatter(c,3600,bush,4)
PROXY={'momi':(3.0,2.8,4.4),'icho':(2.4,3.6,4.7),'fir':(1.7,4.4,4.9),'bush':(.8,.6,.5)}
def control(c,H,cd,sd,wear): return np.stack([wear,np.clip(.5+.7*fbm(c.gx/30,c.gz/30,4,60),0,1),np.clip(1-sstep(c.wl+.25,c.wl+1.6,H),0,1),np.clip(sstep(.2,1.6,sd)*(1-wear)*.55*sstep(c.wl+.5,c.wl+1.6,H)*sstep(-.1,.25,fbm(c.gx/22,c.gz/22,3,8)),0,1)],-1)
