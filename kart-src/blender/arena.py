# 風船バトルの ひろばの 共通の 部品（まん中が 原点、床は y=0、かべは 半径 Ro）
from tlib import *
def seg(a): return math.cos(a),math.sin(a)
def ringband(m,r0,r1,mat,y=.02,n=128,rs=None,tint=None,a0=0,a1=2*math.pi):# 床の 平らな 輪。uv は (横 m, まわり m)
    rs=rs or max(1,int((r1-r0)/2.5));V=[];F=[];UV=[]
    for i in range(n+1):
        c,s=seg(a0+(a1-a0)*i/n)
        for q in range(rs+1): r=r0+(r1-r0)*q/rs;V.append((c*r,y,s*r))
    L=(a1-a0)*(r0+r1)/2;w=rs+1
    for i in range(n):
        for q in range(rs):
            F.append([i*w+q,(i+1)*w+q,(i+1)*w+q+1,i*w+q+1][::1]);u=lambda qq,ii:(r0+(r1-r0)*qq/rs,L*ii/n);UV.append([u(q,i),u(q,i+1),u(q+1,i+1),u(q+1,i)])
    # 上を むく ように
    a,b,c_=(np.array(V[k]) for k in F[0][:3]);
    if np.cross(b-a,c_-a)[1]<0: F=[f[::-1] for f in F];UV=[u[::-1] for u in UV]
    m.raw(V,F,mat,uv=UV,tint=tint)
def gaps(a,G): return any(abs(math.remainder(a-g_,2*math.pi))<w for g_,w in G)
def bowl(c,m,R0,y0,rows,dr,dy,G,mat='sandst',n=96,dens=.62,seat=None,crowd=True):# すりばちの 観客席。G＝[(角度,あけるはば)]
    rg=c.rng
    for r in range(rows):
        r0=R0+r*dr;y=y0+r*dy
        for i in range(n):
            a=2*math.pi*(i+.5)/n
            if gaps(a,G): continue
            w=2*math.pi*(r0+dr/2)/n;m.push((math.cos(a)*(r0+dr/2),0,math.sin(a)*(r0+dr/2)),math.pi/2-a)
            m.box((0,y-dy-.5,0),(w+.04,dy+.5,dr+.02),mat,.03)
            if seat: m.box((0,y,.1*dr),(w-.25,.34,.42),'seat',.05,tint=seat[(r//2)%len(seat)])
            m.pop()
        if not crowd: continue
        k=int(2*math.pi*(r0+dr*.55)/.95)
        for i in range(k):
            a=2*math.pi*(i+rg.uniform(-.1,.1))/k
            if gaps(a,G) or rg.random()>dens: continue
            c.add('fan',math.cos(a)*(r0+dr*.55),y+(.30 if seat else 0),math.sin(a)*(r0+dr*.55),-a-math.pi/2+rg.uniform(-.25,.25),rg.uniform(.92,1.1),int(rg.integers(0,1<<16)))
_k=[0]
def ad(m,w,h,y,z,k=None,mat='ads'):# 正面（＋z）を むいた 看板。4:1 の 絵が ゆがまないよう 横に くり返す
    if mat=='banner': m.raw([(-w/2,y,z),(w/2,y,z),(w/2,y+h,z),(-w/2,y+h,z)],[[0,1,2,3]],'banner',uv=[[(0,0),(1,0),(1,1),(0,1)]]);return
    n=max(1,round(w/(h*2.0)));
    for i in range(n):
        if k is None: _k[0]=(_k[0]*5+3)%8;q=_k[0]
        else: q=(k+i)%8
        u0,v0=(q%2)/2,1-(q//2+1)/4;x0=-w/2+w*i/n;x1=x0+w/n;m.raw([(x0,y,z),(x1,y,z),(x1,y+h,z),(x0,y+h,z)],[[0,1,2,3]],'ads',uv=[[(u0,v0),(u0+.5,v0),(u0+.5,v0+.25),(u0,v0+.25)]])
