# 建物・飾りの 部品（どれも Mk へ 足す。原点＝足もとの まん中、正面＝＋z）
from mk import *
def merlons(m,a,b,y,th,mat,w=1.1,h=1.2,gap=.8):
    a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a);n=max(1,int(L/(w+gap)));d=(b-a)/L;ry=math.atan2(-d[1],d[0])
    for i in range(n):
        t=(i+.5)*L/n;m.push((a[0]+d[0]*t,y,a[1]+d[1]*t),ry);m.box((0,0,0),(w,h,th),mat,.07);m.box((0,h,0),(w+.16,.16,th+.16),'trim',.05);m.pop()
def slit(m,x,y,z,ry,w=.5,h=1.7,lit=True):
    m.push((x,y,z),ry);n=9;r=w/2;poly=[(-r,0),(r,0),(r,h-r)]+[(r*math.cos(a),h-r+r*math.sin(a)) for a in np.linspace(0,math.pi,n)[1:-1]]+[(-r,h-r)]
    m.slab(poly,.12,'window' if lit else 'dark',z=.0);o=.16;pol2=[(-r-o,-.05),(r+o,-.05),(r+o,h-r)]+[((r+o)*math.cos(a),h-r+(r+o)*math.sin(a)) for a in np.linspace(0,math.pi,n)[1:-1]]+[(-r-o,h-r)]
    k=len(poly);V=[(x_,y_,.13) for x_,y_ in poly]+[(x_,y_,.13) for x_,y_ in pol2]+[(x_,y_,-.1) for x_,y_ in pol2]+[(x_,y_,-.02) for x_,y_ in poly];F=[]
    for i in range(k): j=(i+1)%k;F+=[[i,i+k,j+k,j],[i+k,i+2*k,j+2*k,j+k],[i+3*k,i,j,j+3*k]]
    m.raw(V,F,'trim');m.box((0,-.28,.1),(w+.7,.2,.4),'trim',.04);m.pop()
def tower(m,p,r,h,roof=0,mat='castle',rmat='roofblue',flag=None,deep=3,win=3,c=None,n=28,over=True):
    m.push(p);m.lathe((0,-deep,0),[(r*1.16,0),(r*1.14,deep+1.0),(r*1.02,deep+2.2),(r,deep+2.6),(r*.985,deep+h*.55),(r*.97,deep+h)],mat,n,cap=False)
    m.lathe((0,h*.5,0),[(r*.98,0),(r*1.05,.08),(r*1.05,.3),(r*.98,.42)],'trim',n,cap=False)
    if over:
        for i in range(n//2): a=i/(n//2)*2*math.pi;m.push((math.cos(a)*r*1.02,h-1.5,math.sin(a)*r*1.02),-a);m.box((.1,0,0),(.5,.75,.34),mat,.06);m.box((.28,.7,0),(.85,.8,.34),mat,.06);m.pop()
        m.lathe((0,h,0),[(r*.95,0),(r*1.2,0),(r*1.22,.1),(r*1.22,2.1 if not roof else 2.4),(r*1.27,2.5),(r*1.27,2.75),(r*.95,2.8)],mat,n)
        top=h+2.75
        for i in range(8 if roof else 0): a=(i+.5)/8*2*math.pi;slit(m,math.cos(a)*r*1.215,h+.75,math.sin(a)*r*1.215,math.pi/2-a,.42,1.25)
    else: top=h
    if not roof:
        k=max(8,int(2*math.pi*r*1.2/1.9))
        for i in range(k): a=i/k*2*math.pi;m.push((math.cos(a)*r*1.12,top,math.sin(a)*r*1.12),-a);m.box((0,0,0),(.7,1.1,1.05),mat,.07);m.box((0,1.1,0),(.85,.15,1.2),'trim',.04);m.pop()
    else:
        R=r*1.42;m.lathe((0,top-.35,0),[(r*1.2,.25),(R,0),(R*1.0,.16),(R*.86,roof*.1),(R*.6,roof*.33),(R*.36,roof*.6),(R*.15,roof*.85),(.09,roof)],rmat,n)
        m.lathe((0,top-.35+roof,0),[(.1,-.2),(.22,0),(.3,.22),(.18,.45),(.07,.6),(.06,1.6),(.14,1.75),(.02,2.2)],'gold',10)
        if flag and c: A=m.st[-1][0]@np.array([0,top+roof+1.4,0])+m.st[-1][1];c.add('flag',*A,0,flag[1] if len(flag)>1 else 1.0,flag[0])
    for i in range(win):
        for q in range(max(1,int(h/7))): a=i/win*2*math.pi+q*.9+.4;slit(m,math.cos(a)*r*.985,2.8+q*6.2,math.sin(a)*r*.985,math.pi/2-a,.55,1.9)
    m.pop()
def wall(m,a,b,h,th=2.2,mat='castle',deep=6,but=True):
    a=np.array(a,float);b=np.array(b,float);L=np.linalg.norm(b-a);d=(b-a)/L;ry=math.atan2(-d[1],d[0]);c=(a+b)/2;m.push((c[0],0,c[1]),ry)
    m.box((0,-deep,0),(L,deep+h,th),mat,.05);m.box((0,-deep,0),(L,deep+1.2,th+.9),mat,.3);m.box((0,h-.9,0),(L,.28,th+.4),'trim',.08);m.box((0,h-.62,0),(L,.7,th+.9),mat,.06)
    if but:
        k=max(1,int(L/8))
        for i in range(k):
            x=(i+.5)*L/k
            for sd in(-1,1):
                m.box((x-L/2,-deep,sd*(th/2+.35)),(1.3,deep+h*.62,1.3),mat,.1,taper=.86);m.box((x-L/2,h*.62-.05,sd*(th/2+.3)),(1.35,.25,1.2),'trim',.05)
            if i<k-1: slit(m,x+L/k/2-L/2,h*.42,th/2+.02,0,.45,1.7,False);slit(m,x+L/k/2-L/2,h*.42,-th/2-.02,math.pi,.45,1.7,False)
    for sd in(-1,1): merlons(m,(-L/2+.2,sd*(th/2+.15)),(L/2-.2,sd*(th/2+.15)),h+.05,.55,mat)
    m.pop()
def gable(m,w,l,h,y,mat,wallmat,over=.7,th=.28,ridge='trim',curve=0):
    # 切妻屋根： はば w（x）、長さ l（z）、高さ h
    n=6;xs=np.linspace(0,1,n);pro=[((w/2+over)*(1-t),h*(t if not curve else t**(1+curve))-over*h/(w/2)*(1-t)*.8) for t in xs]
    for sd in(-1,1):
        P=[(sd*x,y+z) for x,z in pro];V=[(x,z,l/2+over) for x,z in P]+[(x,z,-l/2-over) for x,z in P]+[(x,z+th,l/2+over) for x,z in P]+[(x,z+th,-l/2-over) for x,z in P];F=[];q=n
        for i in range(n-1): f=[[2*q+i,2*q+i+1,3*q+i+1,3*q+i],[i,q+i,q+i+1,i+1],[i,i+1,2*q+i+1,2*q+i],[q+i,3*q+i,3*q+i+1,q+i+1]];F+=[g if sd<0 else g[::-1] for g in f]
        F+=[g if sd<0 else g[::-1] for g in [[0,2*q,3*q,q]]];m.raw(V,F,mat)
    m.box((0,y+h+th*.4,0),(.5,.35,l+2*over+.1),ridge,.1)
    if wallmat:
        for z in(l/2-.02,-l/2+.02): m.slab([(-w/2,y),(w/2,y),(0,y+h)],.3,wallmat,z=z)
def house(m,p,ry,w=7,l=9,h=4.5,rh=4,wm='plaster',rm='roofred',tint=(1,1,1),half=True,ch=True,rng=None):
    m.push(p,ry);m.box((0,-3,0),(w+.3,3.7,l+.3),'stonewall',.08);m.box((0,.5,0),(w,h-.5,l),wm,.05,tint=tint);gable(m,w,l,rh,h,rm,wm,.75,curve=.18)
    if half:
        for z in(l/2,-l/2):
            for x in(-w/2+.1,-w/6,w/6,w/2-.1): m.box((x,.7,z),(.22,h-.7,.16),'timber',.03)
            m.box((0,h-.15,z),(w+.1,.26,.2),'timber',.03);m.box((0,h*.52,z),(w+.1,.2,.16),'timber',.03)
            for sd in(-1,1): m.push((sd*w/4,h+.1,z),R=rotZ(-sd*.62));m.box((0,0,0),(.2,rh*.55,.15),'timber',.03);m.pop()
        for x in(w/2,-w/2):
            for z in np.linspace(-l/2+.1,l/2-.1,5): m.box((x,.7,z),(.16,h-.7,.22),'timber',.03)
            m.box((x,h*.52,0),(.16,.2,l),'timber',.03)
    def win(x,y,z,r):
        m.push((x,y,z),r);m.box((0,0,.03),(1.15,1.35,.12),'window',.02);[m.box((dx,-.1,.1),(.14,1.55,.14),'paint',.02,tint=(.95,.93,.88)) for dx in(-.6,0,.6)];[m.box((0,yy,.1),(1.34,.14,.14),'paint',.02,tint=(.95,.93,.88)) for yy in(-.1,.6,1.35)]
        for sd in(-1,1): m.box((sd*.98,-.08,.1),(.56,1.5,.08),'paint',.03,tint=tuple(SH[hash((x,z))%len(SH)]))
        m.box((0,-.42,.3),(1.5,.28,.42),'planks',.05);m.box((0,-.2,.3),(1.4,.26,.36),'flowers',.12);m.pop()
    SH=[(.16,.34,.5),(.5,.16,.12),(.2,.4,.24),(.52,.36,.14)]
    win(-w/4,1.9,l/2+.02,0);win(-w/4,1.9,-l/2-.02,math.pi);win(w/4,1.9,-l/2-.02,math.pi);win(0,h+.6,l/2+.05,0)
    for z in(-l/4,l/4): win(w/2+.02,1.9,z,math.pi/2);win(-w/2-.02,1.9,z,-math.pi/2)
    m.push((w/4,.5,l/2+.05));m.box((0,0,0),(1.3,2.4,.16),'planks',.04,tint=(.7,.45,.3));m.box((0,0,-.02),(1.65,2.65,.14),'trim',.05);m.box((0,-.45,.6),(1.9,.45,1.1),'stonewall',.08);m.pop()
    if ch: m.box((w*.24,h+rh*.3,-l*.2),(1.0,rh*.95,1.0),'stonewall',.08);m.box((w*.24,h+rh*1.24,-l*.2),(1.25,.22,1.25),'trim',.05);[m.cyl((w*.24+dx,h+rh*1.3,-l*.2),.16,.5,'terra',10) for dx in(-.28,.28)]
    m.pop()
def windmill(m,p,ry,c=None,h=15):
    m.push(p,ry);m.lathe((0,-3,0),[(5.4,0),(5.2,3.2),(4.9,3.6)],'stonewall',24);m.lathe((0,.5,0),[(4.7,0),(4.3,h*.35),(3.7,h*.7),(3.3,h)],'plaster',24,cap=False);m.lathe((0,h*.36,0),[(4.4,0),(6.0,.05),(6.0,.25),(4.4,.3)],'planks',24)
    for i in range(24): a=i/24*2*math.pi;m.cyl((math.cos(a)*5.9,h*.36+.25,math.sin(a)*5.9),.06,1,'timber',6)
    m.tube([(math.cos(a)*5.9,h*.36+1.25,math.sin(a)*5.9) for a in np.linspace(0,2*math.pi,37)],.08,'timber',6,cap=False)
    for i in range(8): a=i/8*2*math.pi;m.tube([(math.cos(a)*4.4,h*.16,math.sin(a)*4.4),(math.cos(a)*5.7,h*.35,math.sin(a)*5.7)],.12,'timber',6)
    m.lathe((0,h+.4,0),[(3.3,0),(4.0,.0),(4.1,.3),(3.5,1.5),(2.2,3.1),(.8,3.9),(.1,4.1)],'roofred',24)
    for q in range(3):
        for i in range(4): a=i/4*2*math.pi+q*.4+.4;r=4.75-q*.45;slit(m,math.cos(a)*r*.97,2+q*4.2+(1.6 if q else 0),math.sin(a)*r*.97,math.pi/2-a,.8,1.6)
    m.tube([(0,h+1.6,2),(0,h+1.6,5.2)],.35,'timber',10);m.pop()
    if c:
        A=np.array(p,float)+rotY(ry)@np.array([0,h+1.6,5.0]);c.add('sail',*A,ry,1,0)
def stand(m,p,ry,L=36,rows=8,c=None,roof=True,rng=None,tint=(.8,.16,.12),dens=.86):
    # 観客席： 正面＝＋z（道の方）
    m.push(p,ry);A,b=m.st[-1]
    for r in range(rows):
        z=-r*1.15;y=1.6+r*.62;m.box((0,-2.5 if r==0 else y-.62-.4,z),(L,(y+2.5 if r==0 else 1.02),1.16),'concrete',.03);m.box((0,y,z-.2),(L-.6,.38,.42),'seat',.05,tint=(.18,.34,.62) if (r//2)%2 else (.9,.9,.92))
        if c is not None:
            n=int(L/.82)
            for i in range(n):
                if rng.random()>dens or abs((i+.5)/n-.5)<.018: continue
                q=A@np.array([-L/2+.5+(i+.5)*(L-1)/n+rng.uniform(-.08,.08),y+.05,z-.05])+b;c.add('fan',*q,ry+rng.uniform(-.25,.25),rng.uniform(.92,1.1),int(rng.integers(0,1<<16)))
    H=1.6+rows*.62;Z=-rows*1.15
    m.box((0,.6,.75),(L+.4,1.35,.25),'ads2',.04)
    for x in np.linspace(-L/2,L/2,5): m.box((x,-2,Z-.4),(.6,H+7.5,.6),'steel',.08);
    m.box((0,-2,Z-.8),(L+.6,H+3.4,.35),'plaster',.05);
    if roof:
        for x in np.linspace(-L/2,L/2,5):
            m.tube([(x,H+5.3,Z-.4),(x,H+6.2,Z+4),(x,H+6.7,1.2)],.2,'steel',8);m.tube([(x,H+3,Z-.3),(x,H+5.9,Z+3.2)],.13,'steel',6)
        n=28;V=[];F=[];UV=[]
        for i in range(n+1):
            x=-L/2-.8+(L+1.6)*i/n
            for q in range(7): t=q/6;V.append((x,H+5.45+1.5*t-.55*math.sin(t*math.pi)*0-.12*math.cos(i*math.pi)*.6,Z-1+(-Z+2.6)*t))
        for i in range(n):
            for q in range(6): F.append([i*7+q,i*7+q+1,(i+1)*7+q+1,(i+1)*7+q])
        for i in range(n): 
            col=tint if i%4<2 else (.93,.93,.9);m.raw(V[i*7:(i+2)*7],[[q,q+1,q+8,q+7] for q in range(6)]+[[q,q+7,q+8,q+1] for q in range(6)],'awning',tint=col)
        for i in range(9): x=-L/2+L*i/8;q=A@np.array([x,H+7.0,1.4])+b;c is not None and c.add('flag',*q,0,.7,i%4)
    m.pop()
def gantry(m,p,ry,w,c=None):
    # スタートの 門：左右の 柱と 横長の 看板
    m.push(p,ry)
    for sd in(-1,1):
        x=sd*(w+2.0);m.box((x,-1,0),(3.0,2.2,3.0),'stonewall',.15);m.box((x,1.2,0),(2.5,.3,2.5),'trim',.06)
        for dx in(-.8,.8):
            for dz in(-.8,.8): m.box((x+dx,1.4,dz),(.24,8.8,.24),'paint',.04,tint=(.86,.12,.08))
        for q in range(6):
            y=1.6+q*1.45
            for dz in(-.8,.8): m.tube([(x-.8,y,dz),(x+.8,y+1.4,dz)],.07,'paint',6,tint=(.95,.95,.92))
            for dx in(-.8,.8): m.tube([(x+dx,y,-.8),(x+dx,y+1.4,.8)],.07,'paint',6,tint=(.95,.95,.92))
        m.box((x,10.1,0),(2.4,.35,2.4),'paint',.08,tint=(.86,.12,.08));A=m.st[-1][0]@np.array([x,10.4,0])+m.st[-1][1]
        if c: c.add('flag',*A,0,1.6,0 if sd<0 else 2)
    L=2*(w+2);P=[]
    m.box((0,7.4,0),(L-1.0,3.3,1.5),'paint',.18,tint=(.06,.09,.2))
    for z,r in((.78,0),(-.78,math.pi)):
        m.push((0,9.05,z),r);hw=L/2-1.0;m.raw([(-hw,-1.45,0),(hw,-1.45,0),(hw,1.45,0),(-hw,1.45,0)],[[0,1,2,3]],'banner',uv=[[(0,0),(1,0),(1,1),(0,1)]]);m.pop()
    for i in range(18): x=-L/2+1.1+(L-2.2)*i/17;m.box((x,10.7,.55),(.28,.28,.3),'bulb',.08);m.box((x,7.15,.55),(.28,.28,.3),'bulb',.08)
    m.pop()
