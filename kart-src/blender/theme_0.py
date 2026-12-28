# ひだまりサーキット：草原と お城
from kit import *
def setup(c):
    a=c.a;c.brmat='cobble';i0,i1=c.I(.505),c.I(.617)
    c.bridge[i0:i1+1]=True;wl=-.9
    # お城の 敷地
    CX0,CX1,CZ0,CZ1=50,108,-31,31;c.castle=(CX0,CX1,CZ0,CZ1)
    def base(x,z,d):
        R=np.hypot(x,z);hills=fbm(x/85,z/85,5,3);out=sstep(22,170,d);far=np.maximum(np.abs(x)/172,np.abs(z)/112)
        ou=sstep(.92,1.7,far);h=1.6+2.2*fbm(x/38,z/38,4,9)+ou*(16+26*fbm(x/110,z/110,5,21)*1.0+14*np.maximum(0,fbm(x/60,z/60,4,5,ridge=True)))
        # 左の輪：湖
        q=np.hypot((x+92)/33,(z-3)/27)+.16*fbm(x/14,z/14,3,4);h=h*(sstep(.8,1.5,q))+(-4.2)*(1-sstep(.72,1.12,q))+3.2*sstep(1.0,1.5,q)*(1-sstep(1.8,2.4,q))
        # 橋の むこうの 堀と お城の まわりの 堀
        dx=np.maximum(np.maximum(CX0-x,x-CX1),0);dz=np.maximum(np.maximum(CZ0-z,z-CZ1),0);rc=np.hypot(dx,dz);inside=(rc<=0)
        moat=sstep(.2,2.2,rc)*(1-sstep(8.5,13,rc+1.5*fbm(x/9,z/9,3,2)));isl=1-sstep(.2,1.6,rc)
        q2=np.hypot((x-31)/19,(z-31)/17)+.12*fbm(x/12,z/12,3,8);lk=1-sstep(.72,1.12,q2);ri=np.maximum(moat,lk*(1-isl))
        h=np.where((x>-6)&(far<1.05),np.maximum(h,2.2)*(1-ri)+(-4.4)*ri,h);h=h*(1-isl)+3.3*isl
        bl=np.full_like(h,16.);bl=np.where(ri>.02,7.,bl);bl=np.where(isl>.1,3.0,bl);return h,bl
    c.prep(base,wl,cell=1.6,pad=215);c.allroad()
    c.lines=dict(center=True)
def build(c,m):
    a=c.a;rg=c.rng;N=c.N;S=c.S
    c.road(m);c.branch(m);c.curbs(m)
    # ---- 橋
    up=c.I(.57);lo=min(range(c.I(.02),c.I(.2)),key=lambda i:min((a['x'][i]-a['x'][j])**2+(a['z'][i]-a['z'][j])**2 for j in range(up-30,up+30)));cr=min(range(up-30,up+30),key=lambda j:(a['x'][lo]-a['x'][j])**2+(a['z'][lo]-a['z'][j])**2)
    c.cross=(lo,cr);e1=next(i for i in range(up,N) if a['gap'][i])-.0;viaduct(c,m,c.I(.5),e1,cr,46)
    # ---- 柵・壁
    def on(f0,f1,sd,ok=None):
        R=c.rng_(f0,f1);st={k for k in R};v=[(k in st) and not a['gap'][k] and a['nw'][k]!=sd and (ok is None or ok(k)) for k in range(N)];return c.runs(v)
    for sd in(-1,1):
        for r in on(.93,.055,sd): boards(c,m,r,sd,seed=5+sd)
        for r in on(.055,.115,sd): stonewall(c,m,r,sd)
        for r in on(.115,.495,sd): fence(c,m,r,sd)
        for r in on(.495,.612,sd): stonewall(c,m,r,sd,h=1.15,lat=-.1)
        for r in on(.669,.93,sd): stonewall(c,m,r,sd,mat='castle')
    for f0,f1,sd in((.255,.30,-1),(.40,.45,-1),(.765,.80,1),(.90,.93,1)):
        for r in on(f0,f1,sd): tires(c,m,[r[0],r[-1]],sd) if False else tires(c,m,r,sd)
    b=c.b;nb=len(b['x'])
    # ---- お城
    X0,X1,Z0,Z1=c.castle;F=3.3
    def bx(z): j=int(np.argmin(abs(b['z']-z)));return j,b['x'][j],b['y'][j]
    gates=[]
    for z in(Z1,Z0):
        j,gx,gy=bx(z);yw=c.yaw(j,True);gates.append((j,gx,gy,z));tw=9.4
        # 門の 建物
        m.push((gx,0,z),0);H=15;m.push((0,gy-.2,0));m.archwall(18.4,H-gy,6.0,11.6,8.4,'castle',inner='castle',point=.12);m.pop()
        m.box((0,H-.3,0),(19.4,.6,7.2),'trim',.12);
        for sd in(-1,1): merlons(m,(-9.4,sd*3.3),(9.4,sd*3.3),H+.3,.6,'castle')
        for zz in(3.1,-3.1):
            m.push((0,gy-.2,zz),0 if zz>0 else math.pi);r=5.8;A=[(-r,0),(-r,8.4-r*1.12)]+[(-r*math.cos(t),8.4-r*1.12+r*1.12*math.sin(t)) for t in np.linspace(0,math.pi,20)[1:-1]]+[(r,8.4-r*1.12),(r,0)];B_=[(x*1.13,y*(1.0)+(.75 if 1<i<len(A)-2 else 0)) for i,(x,y) in enumerate(A)];q=len(A);V=[(x,y,.22) for x,y in A]+[(x,y,.22) for x,y in B_]+[(x,y,-.1) for x,y in B_];FF=[]
            for i in range(q-1): FF+=[[i,i+q,i+q+1,i+1][::-1],[i+q,i+2*q,i+2*q+1,i+q+1][::-1]]
            m.raw(V,[f[::-1] for f in FF],'trim');m.pop()
            # 紋章の 布
            for sd in(-1,1): A_=m.st[-1][0]@np.array([sd*7.4,12.4,zz+math.copysign(.35,zz)])+m.st[-1][1];c.add('drape',*A_,0 if zz>0 else math.pi,1,0 if sd<0 else 1)
        m.pop()
        for sd in(-1,1): tower(m,(gx+sd*10.2,0,z),3.1,17,8,deep=6,flag=(0 if sd<0 else 1,1.1),c=c)
    # 外まわりの 壁
    gx0,gx1=gates[0][1],gates[1][1];h=9.5
    wall(m,(X0,Z1),(gx0-12.6,Z1),h);wall(m,(gx0+12.6,Z1),(X1,Z1),h) if X1-gx0-12.6>1 else None
    wall(m,(X0,Z0),(gx1-12.6,Z0),h);wall(m,(gx1+12.6,Z0),(X1,Z0),h) if X1-gx1-12.6>1 else None
    wall(m,(X0,Z0),(X0,Z1),h);wall(m,(X1,Z0),(X1,Z1),h)
    for x,z,hh,rr in((X0,Z0,15,13),(X0,Z1,18,15),(X1,Z0,14,12),(X1,Z1,14,12)): tower(m,(x,0,z),4.6,hh,rr,deep=8,flag=(int(rg.integers(0,4)),1.3),c=c)
    # 本丸（左より）
    kx,kz=64,0;m.push((kx,0,kz));w,l,H=15,26,20
    m.box((0,-2,0),(w+1.6,6.5,l+1.6),'castle',.25);m.box((0,3,0),(w,H-3,l),'white',.08);m.box((0,H*.55,0),(w+.5,.35,l+.5),'trim',.1);m.box((0,H-.4,0),(w+1.1,.6,l+1.1),'trim',.12)
    for sd in(-1,1): merlons(m,(sd*(w/2+.2),-l/2),(sd*(w/2+.2),l/2),H+.2,.5,'white',w=.9,h=1.0,gap=.7);merlons(m,(-w/2,sd*(l/2+.2)),(w/2,sd*(l/2+.2)),H+.2,.5,'white',w=.9,h=1.0,gap=.7)
    gable(m,w-1.5,l-1.5,11,H+.2,'roofblue','white',.2,curve=.1)
    for z in np.linspace(-l/2+3.5,l/2-3.5,5):
        for y,hh,ww_ in((6,3.4,1.1),(13.2,3.6,1.1)):
            slit(m,w/2+.03,y,z,math.pi/2,ww_,hh);slit(m,-w/2-.03,y,z,-math.pi/2,ww_,hh)
        m.box((w/2+.5,-2,z+2.35),(1.2,H*.62,.9),'white',.1,taper=.75) if z<l/2-4 else None
    for sd in(-1,1):
        for x in(-4,0,4): slit(m,x,6 if x else 5,sd*(l/2+.03),0 if sd>0 else math.pi,1.1,3.6 if x else 5.5);slit(m,x,13.4,sd*(l/2+.03),0 if sd>0 else math.pi,1.0,3.4)
        m.push((0,H+4.1,sd*((l-1.5)/2+.12)),0 if sd>0 else math.pi);m.lathe((0,0,0),[(1.7,0),(1.7,.0)],'trim',24);V=[(math.cos(t)*1.35,math.sin(t)*1.35,.12) for t in np.linspace(0,2*math.pi,24,endpoint=False)];m.raw(V,[list(range(24))],'window');m.pop()
    for sx in(-1,1):
        for sz in(-1,1): tower(m,(sx*(w/2+.3),0,sz*(l/2+.3)),2.5,23,11,mat='white',deep=2,flag=(int(rg.integers(0,4)),1.0),c=c)
    tower(m,(-1.5,0,3),4.3,33,17,mat='white',deep=0,flag=(0,2.0),c=c,win=4);tower(m,(3.2,0,-6.5),2.6,29,11,mat='white',deep=0,flag=(1,1.2),c=c)
    m.pop()
    # 中庭：石だたみの 広場・井戸・小屋・のぼり
    for z in np.arange(Z0+9,Z1-8,7.5):
        j,x,y=bx(z);
        for sd in(-1,1):
            px=x+sd*8.6;yy=float(c.H_(px,z));m.push((px,yy,z));m.box((0,-.5,0),(.8,1.1,.8),'trim',.08);m.cyl((0,.6,0),.11,5.2,'gold',10);m.box((0,5.4,0),(.14,.14,1.7),'gold',.03);m.pop();c.add('drape',px,yy+5.35,z,math.pi/2 if sd<0 else -math.pi/2,.62,2+(int(z)%2))
    for x,z,ry in((78,21,-.3),(80,-21,2.9),(104,14,-1.6),(104,-12,-1.6)):
        if c.clear(np.array([x]),np.array([z]))[0]>3.2: house(m,(x,F,z),ry,5.5,6.5,3.6,3.4,'white','roofblue',ch=False)
    # 堀の 橋（近道が わたる所）
    for z,s0,s1 in((Z1,3,14),(Z0,-14,-3)):
        j0,_,_=bx(z+s0);j1,_,_=bx(z+s1);j0,j1=min(j0,j1),max(j0,j1);k=Mk();L=(j1-j0+1)*2;yy=min(b['y'][j0],b['y'][j1])
        k.push((L/2,-4.6,0));k.archwall(L+1.5,yy+4.45,17.0,L-4,yy+3.0,'bridge',inner='bridge');k.pop();bend(c,m,k,j0,B=True,absy=True)
        for sd in(-1,1): stonewall(c,m,list(range(j0-2,j1+3)),sd,B=True,mat='bridge',piers=6)
    for sd in(-1,1):
        v=[not b['fw'][j] and not b['gap'][j] and (b['z'][j]>Z1+15 or b['z'][j]<Z0-15) for j in range(nb)];R=[];cur=[]
        for j in range(nb):
            if v[j]: cur.append(j)
            elif cur: R.append(cur);cur=[]
        for r in R:
            if len(r)>2: stonewall(c,m,r,sd,B=True,mat='castle')
    # ---- スタート：門と 観客席
    i=2;m.push((0,0,0));gantry(m,(a['x'][i],a['y'][i],a['z'][i]),c.yaw(i),a['w'][i]+2,c);m.pop()
    def st(f,sd,d,L,rows,tint=(.8,.16,.12),dens=.86):
        i=c.I(f);lat=sd*(a['w'][i]+a['off'][i]+d);p,nx,nz=c.at(i,lat);ry=math.atan2(-nx*sd,-nz*sd);y=float(max(c.H_(p[0],p[2]),a['y'][i]));stand(m,(p[0],y-.2,p[2]),ry,L,rows,c,True,rg,tint,dens)
    st(.988,1,4,44,9);st(.988,-1,4,44,9,(.12,.3,.66));st(.035,-1,4,26,6,(.86,.55,.1));st(.215,1,5,26,6,(.8,.16,.12));st(.72,1,5,30,7,(.42,.2,.6));st(.85,1,5,28,6,(.12,.3,.66))
    # ---- 左の輪：風車と 村
    def g(x,z): return float(c.H_(x,z))
    c.solid=[]
    for x,z,ry in((-66,-22,.5),(-122,-14,1.3)):
        windmill(m,(x,g(x,z),z),ry,c);c.solid.append((x,z,8))
    vil=[(-60,24,2.2),(-70,34,2.6),(-52,14,1.7),(-58,-2,1.5),(-112,30,-2.4),(-124,14,-1.8),(-104,42,3.0),(-82,-34,.2),(-98,-38,-.1),(-170,40,1.4),(-176,22,1.6),(-182,-30,1.2),(-168,-62,.9),(0,-62,0),(-16,-74,.3),(10,-76,-.2),(0,78,3.1),(18,86,2.9),(-22,90,3.3),(182,20,-1.4),(186,-14,-1.7)]
    for k,(x,z,ry) in enumerate(vil):
        if c.clear(np.array([x]),np.array([z]))[0]<6.5 or g(x,z)<-.2: continue
        T=[(1,.96,.86),(1,.9,.76),(.95,.93,.92),(1,.86,.72),(.9,.94,.98)][k%5];w=6.4+(k*7%3);house(m,(x,g(x,z)-.1,z),ry,w,8+(k*5%3),4.4+(k%2)*1.3,4.2,'plaster',['roofred','roofred','roofslate'][k%3],T);c.solid.append((x,z,7))
    # 湖の さん橋と 小舟
    for x,z,ry in((-74,18,-2.2),(-108,-14,.9)):
        m.push((x,-.35,z),ry)
        for q in range(9): m.box((0,0,q*1.0),(2.2,.12,.94),'planks',.02)
        for q in range(0,9,2): [m.cyl((dx,-4,q),.13,4.9,'timber',8) for dx in(-1.05,1.05)]
        m.pop();A=rotY(ry)@np.array([2.6,0,6]);c.add('boat',x+A[0],-.92,z+A[2],ry+.2,1,0)
    # 気球・遠くの物
    for x,y,z,s_,t in((-30,46,60,1,0),(-150,58,-90,1.2,1),(40,62,-120,1.1,2),(165,52,80,1,3),(-60,80,150,1.3,1)): c.add('balloon',x,y,z,x,s_,t)
    # ---- 木・花・岩
    def ok(x,z,r): return all((x-q[0])**2+(z-q[1])**2>(q[2]+r)**2 for q in c.solid) and not (X0-7<x<X1+7 and Z0-7<z<Z1+7)
    def forest(x,z,h,d,sl,r):
        n=float(fbm(x/42,z/42,3,31));f=float(sstep(16,120,d))
        if d<4 or h<-.2 or not ok(x,z,2.5) or sl>.9: return
        if r.random()<.10+.9*f*(n+.45)+(.25 if d<14 else 0)*(n>.1):
            k='fir' if (h>13 and r.random()<.75) or n<-.12 else 'oak' if r.random()<.6 else 'lin';return(k,r.uniform(.8,1.35)*(1 if d>14 else .85),.15)
    scatter(c,5200,forest,3)
    def bush(x,z,h,d,sl,r):
        if d<1.6 or d>70 or h<-.3 or not ok(x,z,1): return
        n=float(fbm(x/16,z/16,3,77))
        if n>.1: return('bush',r.uniform(.6,1.25),.1)
    scatter(c,5200,bush,4)
    def rock(x,z,h,d,sl,r):
        if d<2 or not ok(x,z,1): return
        if (-1.6<h<.5 and r.random()<.5) or r.random()<.02 or sl>.75 and r.random()<.3: return('rock'+str(int(r.integers(0,3))),r.uniform(.5,1.5),.25)
    scatter(c,2600,rock,5)
    for i in c.rng_(0,.999):
        if i%26==13 and not a['gap'][i] and not (.49<i/N<.68):
            for sd in(-1,1):
                if a['nw'][i]!=sd: p,nx,nz=c.at(i,sd*(ww(c,i)+1.3));c.add('banner2',p[0],float(max(p[1],c.H_(p[0],p[2]))),p[2],c.yaw(i),1,(i//26)%4)
