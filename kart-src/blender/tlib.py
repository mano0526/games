# コース 1〜7 の 共通の 部品
from kit import *
from scipy.spatial import cKDTree
def runs(c,f0,f1,sd,ok=None):
    a=c.a;st=set(c.rng_(f0,f1));return c.runs([(k in st) and not a['gap'][k] and a['nw'][k]!=sd and (ok is None or ok(k)) for k in range(c.N)])
def std(c,m,curb=True):
    c.road(m)
    if c.br: c.branch(m)
    if curb: c.curbs(m)
    i=2;gantry(m,(c.a['x'][i],c.a['y'][i],c.a['z'][i]),c.yaw(i),c.a['w'][i]+2,c)
def g(c,x,z): return float(c.H_(np.array([x]),np.array([z]))[0])
def free(c,x,z): return float(c.clear(np.array([x]),np.array([z]))[0])
def st(c,m,f,sd,d,L,rows,tint=(.8,.16,.12),dens=.86,roof=True):
    a=c.a;i=c.I(f);p,nx,nz=c.at(i,sd*(a['w'][i]+a['off'][i]+d));ry=math.atan2(-nx*sd,-nz*sd);y=float(max(g(c,p[0],p[2]),a['y'][i]));stand(m,(p[0],y-.2,p[2]),ry,L,rows,c,roof,c.rng,tint,dens)
    c.solid.append((p[0]+nx*sd*5,p[2]+nz*sd*5,L*.5))
def ok(c,x,z,r): return all((x-q[0])**2+(z-q[1])**2>(q[2]+r)**2 for q in c.solid)
def follow(c):# 道の 高さに そった 地形の もと
    P=np.stack([c.a['x'],c.a['z']],1);t=cKDTree(P);Y=c.a['y']
    def f(x,z,k=10,p=2.0):
        d,i=t.query(np.stack([np.ravel(x),np.ravel(z)],1),k=k*4);d=d[:,::4];i=i[:,::4];w=1/(d+6)**p;return ((w*Y[i]).sum(1)/w.sum(1)).reshape(np.shape(x))
    return f
def clip(c,pad=3.0,dy=1.4):# 橋の 所だけ、できあがった 地形を 床より 下へ
    a=c.a;P=np.array([(a['x'][i],a['z'][i]) for i in range(c.N) if not c.bridge[i]]);n=cKDTree(P).query(np.stack([c.gx.ravel(),c.gz.ravel()],1))[0].reshape(c.gx.shape);B=[i for i in range(c.N) if c.bridge[i]];q=np.array([(a['x'][i],a['z'][i]) for i in B]);d,k=cKDTree(q).query(np.stack([c.gx.ravel(),c.gz.ravel()],1));d=d.reshape(c.gx.shape);I=np.array(B)[k].reshape(c.gx.shape);W=(a['w']+a['off'])[I];c.H=np.where((d<n+.2)&(d<W+pad),np.minimum(c.H,a['y'][I]-dy),c.H)
def under(c,h,x,z,pad=2.5,dy=1.3):# 橋の 下の 地面が 床より 上へ 出ないように
    P=[(c.a['x'][i],c.a['z'][i],c.a['y'][i],c.a['w'][i]+c.a['off'][i]) for i in range(c.N) if c.bridge[i]]
    P=np.array(P);d,i=cKDTree(P[:,:2]).query(np.stack([np.ravel(x),np.ravel(z)],1));d=d.reshape(np.shape(x));i=i.reshape(np.shape(x));return np.where(d<P[i,3]+pad,np.minimum(h,P[i,2]-dy),h)
def deck(c,m,e0,e1,mat='concrete',H=1.0,ext=.5,top=None,inset=.30,B=False,step=1.0,low=.55):
    """道の下の 板（橋の床）。top＝肩の 材質"""
    A=c.b if B else c.a;N=len(A['x']);E=np.arange(e0,e1+1e-6,step);V=[]
    for e in E:
        k=min(N-1,int(e)) if B else int(e)%N;W=A['w'][k]+A['off'][k]+ext
        for lat,dy in((-W,-.05),(W,-.05),(W,-.05-H*low),(W*(1-inset),-H),(-W*(1-inset),-H),(-W,-.05-H*low)): p,_,_=c.at(e,lat,dy,B=B);V.append(p)
    n=6;F=[];T=[]
    for q in range(len(E)-1):
        for i in range(n): (T if i==0 else F).append([q*n+i,q*n+(i+1)%n,(q+1)*n+(i+1)%n,(q+1)*n+i])
    L=(len(E)-1)*n;C=[[i for i in range(n)][::-1],[L+i for i in range(n)]]
    a,b,d=[np.array(V[i]) for i in T[0][:3]];
    if np.cross(b-a,d-a)[1]<0: T=[f[::-1] for f in T];F=[f[::-1] for f in F];C=[f[::-1] for f in C]
    m.raw(V,T,top or mat);m.raw(V,F+C,mat)
def edge(c,m,e0,e1,sd,prof,mat,lat=0,B=False,tint=None,step=1.0):# 道わきに そって 断面を のばす
    L=[];A=c.b if B else c.a;N=len(A['x']);e=e0
    while e<=e1+1e-6: k=min(N-1,int(e)) if B else int(e)%N;p,nx,nz=c.at(e,sd*(A['w'][k]+A['off'][k]+lat),0,B=B);L.append((p[0],p[1],p[2],nx*sd,nz*sd));e+=step
    if len(L)>1: m.sweep(L,prof,mat,flip=sd>0,tint=tint)
BAR=lambda x0,x1,y0,y1:[(x0,y0),(x0,y1),(x1,y1),(x1,y0),(x0,y0)]
def spire(m,x,z,y0,h,r,seed,mat='rockwall',top=.55,flat=True,n=20,lev=9,tint=None,sx=1.):# 岩の 塔・台地
    rg=np.random.default_rng(seed);ph=rg.uniform(0,6,4);V=[];F=[]
    for j in range(lev+1):
        t=j/lev;R=r*((1-t)**1.1*(1-top)+top)*(1+.10*math.sin(t*19+ph[0])+.05*math.sin(t*37+ph[1]))
        if not flat: R=r*(1-t)**.8*(1+.12*math.sin(t*15+ph[0]))+.05
        for i in range(n): a=i/n*2*math.pi;q=1+.16*math.sin(a*3+ph[2])+.10*math.sin(a*5+ph[3]+t*2)+.07*math.sin(a*9+t*5+ph[0]);V.append((x+math.cos(a)*R*q*sx,y0+t*h*(1+.03*math.sin(a*2+ph[1])),z+math.sin(a)*R*q))
    for j in range(lev):
        for i in range(n): k=(i+1)%n;F.append([j*n+i,(j+1)*n+i,(j+1)*n+k,j*n+k])
    F.append([lev*n+i for i in range(n)][::-1]);m.raw(V,F,mat,tint=tint)
def rarch(m,p,ry,W,h,th,mat='rockwall',seed=1,tint=None):# 自然の 岩の 門
    rg=np.random.default_rng(seed);ph=rg.uniform(0,6,3);m.push(p,ry);V=[];F=[];n=12;L=26
    for j in range(L+1):
        a=math.pi*(j/L)*1.16-math.pi*.08;cx=-math.cos(a)*(W+th*.5);cy=math.sin(a)*(h+th*.45);R=th*(.72+.55*abs(math.cos(a))**2+.12*math.sin(j*1.3+ph[0]))
        dx,dy=math.sin(a)*(W),math.cos(a)*h;l=math.hypot(dx,dy);ox,oy=-dy/l,dx/l
        for i in range(n): b=i/n*2*math.pi;q=1+.14*math.sin(b*3+j*.4+ph[1])+.08*math.sin(b*5+j*.9);V.append((cx+ox*math.cos(b)*R*q,cy+oy*math.cos(b)*R*q,math.sin(b)*R*1.25*q))
    for j in range(L):
        for i in range(n): k=(i+1)%n;F.append([j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i])
    m.raw(V,F,mat,tint=tint);m.pop()
def lamp(c,x,y,z,col,e,r=.4): c.lamps=getattr(c,'lamps',[]);c.lamps.append([x,y,z,*col,e,r])
def post(m,p,ry,h,mat='steel',arm=1.6,head='bulb',tint=(1,.86,.6)):# 街灯
    m.push(p,ry);m.cyl((0,-.3,0),.13,h+.3,mat,10,r2=.08);m.cyl((0,-.2,0),.26,.7,mat,10);m.tube([(0,h,0),(0,h+.45,arm*.3),(0,h+.5,arm)],.06,mat,7);m.box((0,h+.32,arm),(.42,.12,.8),mat,.04);m.box((0,h+.26,arm),(.32,.07,.66),head,.02,tint=tint);m.pop()
