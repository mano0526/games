# 道にそって 置く物：曲げる・柵・石橋・広告板・木の ばらまき
from mk import *
from props import *
def bend(c,m,mk,e0,B=False,absy=False):
    # mk の x=道なりの m（e0 から）、z=横（外が＋）、y=高さ（absy なら 世界の高さ）を 道にそって 曲げて m へ
    V,F,mt,col,uv=mk.arrays();O=np.empty_like(V);N=len(c.b['x']) if B else c.N
    for i,(x,y,z) in enumerate(V): p,nx,nz=c.at(e0+x/2.0,z,0,B=B);O[i]=(p[0],y if absy else p[1]+y,p[2])
    p0,nx,nz=c.at(e0+1,0,0,B=B);p1,_,_=c.at(e0+2,0,0,B=B);pz,_,_=c.at(e0+1,1,0,B=B);ex=np.array([p1[0]-p0[0],0,p1[2]-p0[2]]);ez=np.array([pz[0]-p0[0],0,pz[2]-p0[2]]);fl=np.cross(ex,[0,1,0])@ez<0# 曲げると 裏がえるか
    if fl: F=[f[::-1] for f in F];uv=[u if u is None else u[::-1] for u in uv]
    for M in dict.fromkeys(mt):
        ii=[k for k in range(len(F)) if mt[k]==M];used=sorted({q for k in ii for q in F[k]});r={q:n for n,q in enumerate(used)}
        n0=m.n;m.V.append(O[used])
        for k in ii: m.F.append([r[q]+n0 for q in F[k]]);m.mt.append(M);m.col.append(col[k]);m.uv.append(uv[k])
        m.n+=len(used)
def fence(c,m,r,sd,B=False,lat=.15,tint=(.92,.88,.8),gap=3.0):
    L=(r[-1]-r[0])*2.0;n=max(1,int(L/gap));t=lambda e:c.at(e,sd*(ww(c,e,B)+lat),0,B=B)
    for i in range(n+1):
        e=r[0]+(r[-1]-r[0])*i/n;p,nx,nz=t(e);y=math.atan2(nx,nz);m.push(p,y);m.box((0,-.6,0),(.2,1.85,.2),'timber2',.03,tint=tint);m.box((0,1.25,0),(.27,.1,.27),'timber2',.03,tint=tint);m.pop()
    for h in(.42,.92):
        pts=[t(r[0]+(r[-1]-r[0])*i/(n*2)) for i in range(n*2+1)];m.sweep([(p[0],p[1]+h,p[2],nx,nz) for p,nx,nz in pts],[(-.05,-.09),(.05,-.09),(.05,.09),(-.05,.09),(-.05,-.09)],'timber2',flip=True,tint=tint)
def ww(c,e,B=False):
    A=c.b if B else c.a;N=len(A['x']);k=min(N-1,int(e)) if B else int(e)%N;return A['w'][k]+A['off'][k]
def stonewall(c,m,r,sd,B=False,h=1.05,mat='stonewall',th=.7,cap='trim',lat=0,piers=9,step=1.0):
    L=c.side(r,sd,lat,B,step);
    if len(L)<2: return
    f=sd<0
    m.sweep(L,[(0,-1.6),(0,h),(th,h),(th,-2.2)],mat,flip=not f);m.sweep(L,[(-.1,h),(-.1,h+.12),(-.04,h+.17),(th+.04,h+.17),(th+.1,h+.12),(th+.1,h),(-.1,h)],cap,flip=not f)
    for i in range(0,len(L),piers): x,y,z,nx,nz=L[i];m.push((x+nx*th/2,y,z+nz*th/2),math.atan2(nx,nz));m.box((0,-1.6,0),(1.0,h+1.95,1.0),mat,.07);m.box((0,h+.35,0),(1.2,.2,1.2),cap,.06);m.lathe((0,h+.55,0),[(.42,0),(.36,.12),(.2,.3),(.34,.5),(.34,.62),(.2,.82),(0,.9)],cap,12);m.pop()
def boards(c,m,r,sd,seed=0,h=1.15,B=False):
    n=max(1,int((r[-1]-r[0])/2));rg=np.random.default_rng(seed)
    for i in range(n):
        e0=r[0]+i*2+.02;e1=min(r[-1],e0+1.96);a,nx,nz=c.at(e0,sd*(ww(c,e0,B)),0,B=B);b,_,_=c.at(e1,sd*(ww(c,e1,B)),0,B=B);d=b-a;L=math.hypot(d[0],d[2]);o=np.array([nx*sd,0,nz*sd])
        k=int(rg.integers(0,8));u0,v0=(k%2)/2,1-(k//2+1)/4;uv=[(u0,v0),(u0+.5,v0),(u0+.5,v0+.25),(u0,v0+.25)]
        q=[a+[0,.12,0],b+[0,.12,0],b+[0,.12+h,0],a+[0,.12+h,0]];q=[x+o*(.22*(j//2)) for j,x in enumerate(q)]
        if sd>0: uv=[uv[1],uv[0],uv[3],uv[2]];q2=[q[1],q[0],q[3],q[2]];uv=[(u0,v0),(u0+.5,v0),(u0+.5,v0+.25),(u0,v0+.25)];q=q2
        # 運転手から 見て 左から 右へ よめる 向き
        m.raw(np.array(q),[[0,1,2,3]],'ads',uv=[uv])
        t=np.array(q)+o*.12;m.raw(t,[[0,1,2,3][::-1]],'paint',tint=(.12,.13,.16));tp=[q[3],q[2],t[2],t[3]];m.raw(np.array(tp),[[0,1,2,3]],'paint',tint=(.9,.9,.9))
        m.push(tuple((a+b)/2+o*.6),math.atan2(o[0],o[2]));m.box((0,-1,0),(.16,2.1,.16),'steel',.02);m.box((0,-.1,-.25),(.1,.1,.9),'steel',.02);m.pop()
def tires(c,m,r,sd,B=False):
    n=int((r[-1]-r[0])*2/.98)
    for i in range(n):
        e=r[0]+(i+.5)*.49;p,nx,nz=c.at(e,sd*(ww(c,e,B)+.35),0,B=B)
        for q in range(3): c.add('tire',p[0]+c.rng.uniform(-.04,.04),p[1]+q*.36,p[2]+c.rng.uniform(-.04,.04),c.rng.uniform(0,6),1,1 if (i//3)%2 and q!=1 else 2 if (i//3)%2==0 and q==1 else 0)
def viaduct(c,m,e0,e1,main,mw=46,H=1.3,mat='bridge',ext=1.0,low=-4,sw=13):
    # 石づみの 橋：main（番号）に 大きな アーチ、ほかは 小さい アーチ
    L=(e1-e0)*2;mc=(main-e0)*2;sp=[];a=mc-mw/2;b=mc+mw/2;x=a
    while x>1: q=max(0,x-sw);sp.append((q,x,0));x=q
    sp.append((a,min(b,L),1));x=b
    while x<L-3: q=min(L,x+sw);sp.append((x,q,0));x=q
    k=Mk();W=c.a['w'][int(main)%c.N]+c.a['off'][int(main)%c.N]+ext
    ys=lambda x:c.at(e0+x/2,0,0)[0][1]
    # 床
    n=int(L/2);P=[]
    for i in range(n+1): P.append((i*L/n,-.03))
    V=[(x,-.04,z) for x,_ in P for z in(-W,W)]+[(x,-H,z) for x,_ in P for z in(-W,W)];o=2*(n+1);F=[]
    for i in range(n): F+=[[2*i,2*i+1,2*i+3,2*i+2],[o+2*i,o+2*i+2,o+2*i+3,o+2*i+1]]
    k.raw(V,F,mat);k.raw(V,[[2*i+1,o+2*i+1,o+2*i+3,2*i+3] for i in range(n)]+[[2*i,2*i+2,o+2*i+2,o+2*i] for i in range(n)],mat);k.raw(V,[[0,o,o+1,1],[2*n,2*n+1,o+2*n+1,o+2*n]],mat);bend(c,m,k,e0)
    k=Mk()
    for xa,xb,big in sp:
        w=xb-xa;xm=(xa+xb)/2;pw=1.6 if not big else 2.2;top=min(ys(xa),ys(xb))-H+.1;hh=top-low;k.push((xm,low,0));rise=hh-.7 if big else hh-1.0
        iw=w-pw*2 if not big else w-pw*2
        # だ円の アーチ
        nn=26 if big else 14;r=iw/2;sp0=low+hh-min(rise,r*(.5 if big else .95))-.5-low;ar=(hh-.6)-sp0;A=[(-r,0),(-r,sp0)]+[(-r*math.cos(t),sp0+ar*math.sin(t)) for t in np.linspace(0,math.pi,nn)[1:-1]]+[(r,sp0),(r,0)]
        tl=ys(xa)-H+.12-low;tr=ys(xb)-H+.12-low;T=lambda x:tl+(tr-tl)*(x+w/2)/w
        for z,fl in((W-.15,0),(-W+.15,1)):
            V=[(x,y,z) for x,y in A]+[(-w/2,0,z),(-w/2,T(-w/2),z)]+[(x,T(x),z) for x,_ in A[2:-2]]+[(w/2,T(w/2),z),(w/2,0,z)];na=len(A);F=[[0,1,na+1,na],[1,2,na+2,na+1]]+[[i,i+1,na+i+1,na+i] for i in range(2,na-3)]+[[na-3,na-2,na+na-2,na+na-3],[na-2,na-1,na+na-1,na+na-2]]
            k.raw(V,[f[::-1] if fl else f for f in F],mat)
            # 迫石（アーチの ふち）
            rr=[(x*(1+.55/r) if True else x,y+(.55 if 1<i<na-2 else 0)) for i,(x,y) in enumerate(A)];zo=z+(.14 if not fl else -.14);V=[(x,y,zo) for x,y in A[1:-1]]+[(x,y,zo) for x,y in rr[1:-1]]+[(x,y,z) for x,y in rr[1:-1]]+[(x,y,z*.98) for x,y in A[1:-1]];q=na-2;F=[]
            for i in range(q-1): F+=[[i,i+1,q+i+1,q+i],[q+i,q+i+1,2*q+i+1,2*q+i],[3*q+i,3*q+i+1,i+1,i]]
            k.raw(V,[f[::-1] if fl else f for f in F],'trim')
        V=[(x,y,W-.15) for x,y in A]+[(x,y,-W+.15) for x,y in A];na=len(A);k.raw(V,[[i,i+na,i+1+na,i+1] for i in range(na-1)],mat);k.pop()
        for x in(xa,xb):
            if 1<x<L-1:
                for sd in(-1,1): k.box((x,low,sd*(W+.2)),(2.6,ys(x)-H-low+.3,1.6),mat,.2,taper=.8)
    bend(c,m,k,e0,absy=True);k=Mk();
    k=Mk();V=[];nn=int(L/1.5)
    for sd in(-1,1):
        for h,o,hh in((-H-.05,W,.3),(-.3,W,.34)):
            k.sweep([(i*L/nn,h,sd*o,0,sd) for i in range(nn+1)],[(-.1,0),(.32,0),(.38,.08),(.38,hh-.08),(.3,hh),(-.1,hh)],'trim',flip=sd<0)
    bend(c,m,k,e0)
def scatter(c,n,fn,seed=1):
    # fn(x,z,h,dist,rng) → None か (種類,大きさ,埋める)
    rg=np.random.default_rng(seed);x=rg.uniform(c.x0+6,c.x0+c.nxg*c.cell-8,n);z=rg.uniform(c.z0+6,c.z0+c.nzg*c.cell-8,n);h=c.H_(x,z);d=c.clear(x,z);k=0
    e=1.5;sl=np.hypot(c.H_(x+e,z)-c.H_(x-e,z),c.H_(x,z+e)-c.H_(x,z-e))/(2*e)
    for i in range(n):
        r=fn(x[i],z[i],h[i],d[i],sl[i],rg)
        if r: c.add(r[0],x[i],h[i]-r[2],z[i],rg.uniform(0,6.28),r[1],rg.uniform(.8,1.15) if len(r)<4 else r[3]);k+=1
    return k
