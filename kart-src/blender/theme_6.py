# マグマ火山：溶岩の 湖を のぼる 鉄と 岩の とりで
from tlib import *
OR=(1.0,.30,.04)
def setup(c):
    a=c.a;c.brmat='cobble';i0,i1=c.I(.602),c.I(.698);c.bridge[i0:i1+1]=True;c.up=(i0,i1)
    def base(x,z,d):
        n=fbm(x/30,z/30,5,4);far=sstep(70,210,np.hypot((x-20)/1.25,(z-45)));h=-3.2+2.0*n+far*(10+48*np.maximum(0,fbm(x/80,z/80,5,8,ridge=True)))
        r=np.hypot(x+168,z-126)+9*fbm(x/22,z/22,4,3);co=np.clip(1-r/110,0,1);h=np.maximum(h,86*co**1.5-6*(r<12)*0);h=np.where(r<17,np.minimum(h,60-1.2*(17-r)),h)
        # 岩の 島
        for cx,cz,q in((60,72,17),(92,40,11),(-68,8,12),(4,100,13),(-10,20,12),(170,120,16)): t=np.hypot(x-cx,z-cz)/q+.3*n;h=np.maximum(h,5*(1-sstep(.2,1.3,t))-4)
        st_=np.where((z<-6)&(x>-30)&(x<75),1.,0.)*0;return h,np.full(np.shape(x),7.5)
    c.prep(base,.15,cell=1.6,pad=185);c.allroad()
def build(c,m):
    a=c.a;c.solid=[];rg=c.rng;std(c,m);N=c.N;c.lamps=[]
    viaduct(c,m,c.up[0]-1,c.up[1]+1,min(range(*c.up),key=lambda j:min((a['x'][i]-a['x'][j])**2+(a['z'][i]-a['z'][j])**2 for i in range(0,c.I(.12)))),46,mat='lavabrick',low=-4)
    for sd in(-1,1):
        for r in runs(c,.93,.07,sd): boards(c,m,r,sd,seed=12+sd)
        for f0,f1 in((.07,.143),(.615,.93)):
            for r in runs(c,f0,f1,sd): stonewall(c,m,r,sd,mat='lavabrick',cap='steel',h=1.0,piers=8)
        for r in runs(c,.15,.61,sd): chain(c,m,r,sd)
    for f0,f1,sd in((.71,.77,-1),(.82,.88,-1)):
        for r in runs(c,f0,f1,sd): tires(c,m,r,sd)
    # とりでの 門
    for f in(.09,.665):
        i=c.I(f);p,_,_=c.at(i,0,-1.2);W=ww(c,i)+.3;m.push(p,c.yaw(i));m.archwall(2*W+7,16.5,5.0,2*W,10.2,'lavabrick',inner='lavabrick',point=.10);m.box((0,16.4,0),(2*W+8,.7,6.2),'steel',.12);[merlons(m,(-W-3.5,s_*2.6),(W+3.5,s_*2.6),17.1,.6,'lavabrick') for s_ in(-1,1)]
        for sd in(-1,1):
            m.lathe((sd*(W+4.4),-3,0),[(3.6,0),(3.2,3),(2.9,20),(3.5,20.6),(3.5,22.4)],'lavabrick',18);m.lathe((sd*(W+4.4),19.4,0),[(2.6,0),(2.9,.9),(2.3,1.0)],'steel',16);m.lathe((sd*(W+4.4),20.0,0),[(2.2,0),(1.6,1.6),(.9,2.9),(0,4.2)],'lava',12);A=m.st[-1][0]@np.array([sd*(W+4.4),22,0])+m.st[-1][1];lamp(c,A[0],A[1],A[2],OR,2600,1.2)
            for zz in(-2.55,2.55): m.box((sd*W*.52,10.6,zz),(2.4,3.4,.12),'paint',.03,tint=(.42,.04,.03))
        m.pop();c.solid.append((p[0],p[2],15))
    # 岩の 塔・黒い 柱
    n=0
    for _ in range(1600):
        x,z=rg.uniform(-190,250),rg.uniform(-140,230);d=free(c,x,z);R=rg.uniform(2.5,11)
        if d<R*1.25+3.5 or not ok(c,x,z,R*1.2) or n>58 or math.hypot(x+168,z-126)<60: continue
        y=g(c,x,z);h=rg.uniform(8,30)*(1 if d>20 else .65);spire(m,x,z,min(y,0)-3,h,R,int(rg.integers(1e6)),mat='lavarock',top=rg.uniform(.25,.6),flat=rg.random()<.5);c.solid.append((x,z,R*1.2));n+=1
    # 道を ささえる 岩（のぼりの 内がわ）と 鉄の はり
    for f in(.19,.24,.29,.34,.39,.44,.50,.56):
        i=c.I(f)
        for sd in(-1,1): p,nx,nz=c.at(i,sd*(ww(c,i)+.7),-.4);m.push(p,math.atan2(nx*sd,nz*sd));m.box((0,-6,.4),(1.1,7.4,1.1),'lavabrick',.1);m.lathe((0,1.4,.4),[(.75,0),(1.0,.55),(.85,.6)],'steel',12);m.lathe((0,1.75,.4),[(.7,0),(.55,.5),(.3,1.0),(0,1.5)],'lava',9);m.pop();lamp(c,p[0]+nx*sd*.4,p[1]+2.9,p[2]+nz*sd*.4,OR,300,.5)
    st(c,m,.985,-1,5,36,7,(.6,.08,.05));st(c,m,.03,1,5,24,6,(.35,.35,.4));st(c,m,.90,1,5,22,6,(.7,.35,.05))
    # 火口の 炉（なかの 島）
    x,z=60,72;m.push((x,g(c,x,z)-1,z));m.lathe((0,0,0),[(9,0),(8,3),(7,16),(7.6,17),(7.6,19)],'lavabrick',26);m.lathe((0,18.4,0),[(6.8,0),(0,.3)],'lava',26);[m.lathe((0,q,0),[(8.3-q*.09,0),(8.5-q*.09,.1),(8.5-q*.09,.9),(8.3-q*.09,1.0)],'steel',26) for q in(3,9,15)]
    for q in range(6): b=q/6*2*math.pi;m.push((0,0,0),b);m.archwall(3,6.5,1.2,1.9,4.4,'steel',z=7.6);m.box((0,0,7.55),(2.1,4.3,.5),'lava',.05);m.pop();lamp(c,x+10*math.sin(b),4,z+10*math.cos(b),OR,700,1)
    for q in range(3): b=q*2.1+.5;m.tube([(5*math.cos(b),19,5*math.sin(b)),(7*math.cos(b),26,7*math.sin(b)),(11*math.cos(b),29,11*math.sin(b))],.9,'steel',12)
    m.pop();c.solid.append((x,z,14));lamp(c,x,26,z,OR,5000,3)
    # 溶岩の 照り返し
    for x in range(-90,170,42):
        for z in range(-70,160,42):
            if g(c,x,z)<.1: lamp(c,x,1.4,z,OR,900,6)
    def rk(x,z,h,d,sl,r):
        if d<2 or not ok(c,x,z,1): return
        if r.random()<(.30 if -2<h<1.2 else .07): return('rock'+str(int(r.integers(0,3))),r.uniform(.5,2.6),.3)
        if h>.6 and r.random()<.05: return('dead',r.uniform(.8,1.5),.1)
    scatter(c,3400,rk,5)
    for k in range(24):
        i=c.I(.02+k/24);sd=1 if k%2 else -1
        if a['nw'][i]==sd or a['open'][i] or c.bridge[i]: continue
        p,nx,nz=c.at(i,sd*(ww(c,i)+1.6));c.add('banner2',p[0],float(max(p[1],g(c,p[0],p[2]))),p[2],c.yaw(i),1,0 if k%3 else 2)
def chain(c,m,r,sd,gap=6):
    n=max(1,int((r[-1]-r[0])*2/gap));P=[r[0]+(r[-1]-r[0])*i/n for i in range(n+1)];t=lambda e:c.at(e,sd*(ww(c,e)+.15),0)[0]
    for e in P: m.push(t(e));m.lathe((0,-1.4,0),[(.34,0),(.30,1.2),(.24,2.2),(.34,2.3),(.34,2.5),(.05,2.9)],'steel',9);m.pop()
    for a_,b_ in zip(P[:-1],P[1:]):
        Q=[t(a_+(b_-a_)*q)+[0,.9-1.5*q*(1-q),0] for q in np.linspace(0,1,10)]
        for k,(u,v) in enumerate(zip(Q[:-1],Q[1:])):
            d=v-u;l=np.linalg.norm(d);ct=(u+v)/2;m.push(tuple(ct),math.atan2(d[0],d[2]),R=None);m.push((0,0,0),R=rotX(-math.asin(d[1]/l))@rotZ(0 if k%2 else math.pi/2));m.tube([(.13*math.cos(q),0,l*.62*math.sin(q)) for q in np.linspace(0,2*math.pi,7)],.05,'steel',3,cap=False);m.pop();m.pop()
PROXY={}
def control(c,H,cd,sd,wear): return np.stack([np.clip(.35+wear*.6,0,1),np.clip(.5+.7*fbm(c.gx/30,c.gz/30,4,60),0,1),np.clip(1-sstep(.0,2.6,H),0,1),H*0],-1)
