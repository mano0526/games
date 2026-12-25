"""ブラウザ版の街： python web_world.py [bake]  → ../city-web/data/world.json（形・焼き付けた光・置き場所）, light.jpg（路面の光）, sky.jpg"""
import sys,os,json,math,random,base64
import numpy as np
from paths import *
O=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../city-web/data/')
AT=json.load(open(OUT+'atlas.json')); R=random.Random(21); pi=math.pi
HW,SW=7.,4.6; LOT=HW+SW; PIT=84.; RX=[-126.,-42.,42.,126.]; H=.15; EDGE=126.+LOT
# 材質番号
ROAD,WALK,CURB,WALL,FACADE,SHOP,SIGN,PAINT,METAL,EMIT,GRAF,SHUT,TOWER,WATER,GRASS,LEAF,BARK,GLASS=range(18)
BRICK,BRICK2,CONC,PLAST,STONE=range(5)
PAL=dict(black=0,dark=1,white=2,grey=3,steel=4,red=5,green=6,blue=7,yellow=8,brown=9,cream=10,teal=11,maroon=12,orange=13,rust=14,wood=15,lamp=16,cool=17,warm=18,pink=19,nblue=20,nred=21,ngreen=22,nyel=23,sigR=24,sigY=25,sigG=26,pedW=27,pedH=28,screen=29,hyd=30,roof=31)
class G:
    def __init__(s): s.p=[];s.n=[];s.a=[];s.u=[];s.i=[]
    def add(s,p,n,f,mat,b=0,seed=0,ex=0,uv=None):
        k=len(s.p); s.p+=p; s.n+=n; s.a+=[(mat,b,seed,ex)]*len(p); s.u+=uv or [(0,0)]*len(p)
        for q in f:
            for j in range(1,len(q)-1): s.i.append((k+q[0],k+q[j],k+q[j+1]))
    def quad(s,p,mat,b=0,seed=0,ex=0,uv=((0,0),(1,0),(1,1),(0,1)),nx=1,ny=1):
        P=np.array(p,'f8'); n=np.cross(P[1]-P[0],P[3]-P[0]); n/=np.linalg.norm(n); U=np.array(uv,'f8'); V=[];W=[];F=[]
        for j in range(ny+1):
            for i in range(nx+1):
                a,c=i/nx,j/ny; w=np.array([(1-a)*(1-c),a*(1-c),a*c,(1-a)*c]); V.append(tuple(w@P)); W.append(tuple(w@U))
        for j in range(ny):
            for i in range(nx): q=j*(nx+1)+i; F.append((q,q+1,q+nx+2,q+nx+1))
        s.add(V,[tuple(n)]*len(V),F,mat,b,seed,ex,W)
    def box(s,c,d,mat,b=0,seed=0,ex=0,rz=0.,skip=()):
        x,y,z=[q/2 for q in d]; ca,sa=math.cos(rz),math.sin(rz)
        for k,q in enumerate(([(-x,-y,-z),(x,-y,-z),(x,-y,z),(-x,-y,z)],[(x,-y,-z),(x,y,-z),(x,y,z),(x,-y,z)],[(x,y,-z),(-x,y,-z),(-x,y,z),(x,y,z)],[(-x,y,-z),(-x,-y,-z),(-x,-y,z),(-x,y,z)],[(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)],[(-x,y,-z),(x,y,-z),(x,-y,-z),(-x,-y,-z)])):
            if k in skip: continue
            w=d[0] if k in(0,2,4,5) else d[1]; h=d[2] if k<4 else d[1]; s.quad([(p[0]*ca-p[1]*sa+c[0],p[0]*sa+p[1]*ca+c[1],p[2]+c[2]) for p in q],mat,b,seed,ex,((0,0),(w,0),(w,h),(0,h)))
    def tube(s,pts,r,mat,b=0,n=8,seed=0,ex=0,cap=True):
        from mathutils import Vector
        pts=[Vector(p) for p in pts]; Rr=r if isinstance(r,(list,tuple)) else [r]*len(pts); up=None; V=[];N=[];F=[];U=[]; L=0
        for i,p in enumerate(pts):
            t=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized()
            if up is None: up=Vector((0,0,1)) if abs(t.z)<.9 else Vector((1,0,0))
            a=t.cross(up).normalized(); up=a.cross(t).normalized(); L+=(pts[i]-pts[i-1]).length if i else 0
            for k in range(n+1): q=2*pi*k/n; d=a*math.cos(q)+up*math.sin(q); V.append(tuple(p+d*Rr[i])); N.append(tuple(d)); U.append((k/n,L))
        for i in range(len(pts)-1):
            for k in range(n): F.append((i*(n+1)+k+1,(i+1)*(n+1)+k+1,(i+1)*(n+1)+k,i*(n+1)+k))
        s.add(V,N,F,mat,b,seed,ex,U)
        if cap:
            t=(pts[-1]-pts[-2]).normalized(); s.add([V[(len(pts)-1)*(n+1)+k] for k in range(n)],[tuple(t)]*n,[tuple(range(n))],mat,b,seed,ex)
    def lathe(s,pr,mat,b=0,n=16,c=(0,0,0),seed=0,ex=0):
        V=[];N=[];F=[];U=[];m=len(pr)
        for k in range(n+1):
            q=2*pi*k/n
            for i,(r,h) in enumerate(pr):
                a=pr[max(i-1,0)];e=pr[min(i+1,m-1)]; dr,dh=e[0]-a[0],e[1]-a[1]; l=math.hypot(dr,dh) or 1; V.append((c[0]+r*math.cos(q),c[1]+r*math.sin(q),c[2]+h)); N.append((dh/l*math.cos(q),dh/l*math.sin(q),-dr/l)); U.append((k/n,h))
        for k in range(n):
            for i in range(m-1): F.append((k*m+i,(k+1)*m+i,(k+1)*m+i+1,k*m+i+1))
        s.add(V,N,F,mat,b,seed,ex,U)
    def arr(s): return np.array(s.p,'f4'),np.array(s.n,'f4'),np.array(s.a,'i4'),np.array(s.u,'f4'),np.array(s.i,'i4')
g=G(); COL=[]; LAMPS=[]; PL={}; LIGHT=[]
place=lambda k,x,y,rz=0.,s=1.,ax=0: PL.setdefault(k,[]).append([round(x,2),round(y,2),round(rz,3),s,ax])
def sign(name,o,r,w,h=None,both=False,seed=0,ex=0):
    """o=中心, r=右向き(x,y)"""
    u0,v0,u1,v1,asp=AT[name]; h=h or w/asp; x,y,z=o; q=lambda s:[(x-r[0]*w/2*s,y-r[1]*w/2*s,z-h/2),(x+r[0]*w/2*s,y+r[1]*w/2*s,z-h/2),(x+r[0]*w/2*s,y+r[1]*w/2*s,z+h/2),(x-r[0]*w/2*s,y-r[1]*w/2*s,z+h/2)]
    g.quad(q(1),SIGN,0,seed,ex,((u0,v0),(u1,v0),(u1,v1),(u0,v1)))
    if both: n=(-r[1]*-.0,0); g.quad(q(-1),SIGN,0,seed,ex,((u0,v0),(u1,v0),(u1,v1),(u0,v1)))
class Face:
    """建物の1面。原点＝左下、r＝右、n＝外"""
    def __init__(s,x,y,r,w): s.x,s.y,s.r,s.w=x,y,r,w; s.n=(r[1],-r[0])
    def P(s,u,z,o=0.): return (s.x+s.r[0]*u+s.n[0]*o,s.y+s.r[1]*u+s.n[1]*o,z)
    def q(s,u0,z0,u1,z1,mat,b=0,seed=0,ex=0,o=0.,uv=None,nx=1,ny=1): g.quad([s.P(u0,z0,o),s.P(u1,z0,o),s.P(u1,z1,o),s.P(u0,z1,o)],mat,b,seed,ex,uv or ((u0,z0),(u1,z0),(u1,z1),(u0,z1)),nx,ny)
    def b(s,u,z,w,h,d,mat,b=0,seed=0,ex=0,o=0.): c=s.P(u,z,o+d/2); g.box(c,(w,d,h),mat,b,seed,ex,math.atan2(s.r[1],s.r[0]),skip=(2,))
    def sign(s,name,u,z,w,h=None,o=.1): sign(name,s.P(u,z,o),s.r,w,h)
HN=list(range(24)); R.shuffle(HN); hn=0
# 看板 h0〜h23 に合う店の中（web_shop.py の行）
INN=[1,1,3,5,1,4,3,5,1,4,0,5,1,1,1,3, 2,4,0,0,4,1,1,0]
def shop(f,h,wall,tint,kind=None,sg=None):
    global hn
    w=f.w; k=kind if kind is not None else R.choice([0,0,1,1,1,2,3,3,4]); sd=R.randrange(256)
    f.b(w/2,.28,w,.56,.10,WALL,STONE,1); [f.b(u,2.2,.55,4.4,.14,WALL,wall,tint) for u in(.28,w-.28)]
    if k==4: # 閉まったシャッター＋落書き
        f.q(.55,.0,w-.55,3.2,SHUT,0,sd,uv=((0,0),(w-1.1,0),(w-1.1,3.2),(0,3.2)),nx=4,ny=2); f.b(w/2,3.8,w-1.1,1.2,.06,WALL,wall,tint)
        if w>6: f.q(1.,.25,min(w-1.,7.6),2.7,GRAF,0,0,0,.03,((0,0),(1,0),(1,1),(0,1)))
        return
    i=HN[hn%24] if sg is None else sg; k=INN[i]
    f.q(.55,.56,w-.55,3.25,SHOP,k,sd,0,.02,((0,.56),(w-1.1,.56),(w-1.1,3.25),(0,3.25)),max(1,int(w/2.5)),2); f.b(w/2,3.85,w-1.1,1.2,.18,PAINT,R.choice([1,12,6,7,10,0,11]),0)
    n=max(2,round((w-1.1)/2.3)); [f.b(.55+(w-1.1)*i/n,1.9,.07,2.7,.10,METAL,1) for i in range(n+1)]; f.b(w/2,3.25,w-1.1,.08,.12,METAL,1); f.b(w/2,2.55,w-1.1,.05,.10,METAL,1)
    du=.55+(w-1.1)*(R.randrange(n)+.5)/n; f.b(du,1.3,1.02,2.45,.05,METAL,1); f.q(du-.42,.25,du+.42,2.42,SHOP,k,sd,0,.07,((du-.97,.25),(du-.13,.25),(du-.13,2.42),(du-.97,2.42))); f.b(du+.32,1.1,.03,.5,.10,METAL,4)
    i=HN[hn%24] if sg is None else sg; hn+=1; a=min(w-1.6,5.2); f.sign(f'h{i}',w/2,3.86,a,a/4 if a/4<1.05 else 1.05,.22); LIGHT.append((f.P(w/2,3.6,1.),i,a))
    if R.random()<.42: # 日よけ
        c=R.choice([5,6,7,12,11,13]); A,B=.5,w-.5; D_=1.25; z=3.18; g.quad([f.P(A,z-.55,D_),f.P(B,z-.55,D_),f.P(B,z,.12),f.P(A,z,.12)],PAINT,c,1,2,((0,0),(B-A,0),(B-A,1),(0,1)),4); g.quad([f.P(A,z-.8,D_),f.P(B,z-.8,D_),f.P(B,z-.55,D_),f.P(A,z-.55,D_)],PAINT,c,1,2,((0,0),(B-A,0),(B-A,1),(0,1)),4); g.quad([f.P(A,z,.12),f.P(B,z,.12),f.P(B,z-.55,D_),f.P(A,z-.55,D_)],PAINT,c,1,2,((0,0),(B-A,0),(B-A,1),(0,1)),4)
VS=list(range(8)); vs=0
def building(x0,y0,x1,y1,st,fl,wall,tint,wt,sg=None,kind=None):
    """st: 通りに面した側 'S','E','N','W'"""
    global vs
    F={'S':Face(x0,y0,(1,0),x1-x0),'E':Face(x1,y0,(0,1),y1-y0),'N':Face(x1,y1,(-1,0),x1-x0),'W':Face(x0,y1,(0,-1),y1-y0)}; fh=3.35; top=4.4+fl*fh; COL.append([x0,y0,x1,y1,top]); sd=R.randrange(256)
    for k,f in F.items():
        if k in st:
            if f.w>5: shop(f,4.4,wall,tint,kind,sg if k==st[0] else None)
            n=max(1,round(f.w/2.7)); m=.45; f.q(0,4.4,f.w,top,FACADE,wall,sd,wt+8*tint,0.,((0,0),(n,0),(n,fl),(0,fl)),n,fl)
            f.b(f.w/2,4.5,f.w+.1,.26,.22,WALL,STONE,1); f.b(f.w/2,top-.1,f.w+.3,.5,.42,WALL,STONE,tint%4); f.b(f.w/2,top+.45,f.w+.1,.6,.2,WALL,wall,tint)
            if wt==0 and fl>=4:
                for j in range(int(f.w/1.2)): f.b(.6+j*1.2,top-.45,.3,.3,.32,WALL,STONE,1)
            if wt==0 and fl>=3 and R.random()<.55 and f.w>8: escape(f,R.uniform(3,f.w-3),fl,fh)
            if R.random()<.42 and f.w>7: # 縦のネオン
                z=4.4+3.4; u=R.choice([1.,f.w-1.]); q=f.P(u,z+1.,1.0); sign(f'v{vs%8}',q,f.n,1.25,5.,True); vs+=1; f.b(u,z+3.,.08,.08,1.2,METAL,1); f.b(u,z-1.,.08,.08,1.2,METAL,1); a=f.P(u,z+1,1.); LIGHT.append((a,100+(vs-1)%8,1.2))
            for j in range(R.randrange(0,5)): u=(R.randrange(n)+.5)*f.w/n; z=4.4+fh*R.randrange(fl)+.95; f.b(u,z,.68,.42,.42,METAL,3)
            if R.random()<.8: u=R.choice([.35,f.w-.35]); g.tube([f.P(u,.2,.12),f.P(u,top-.4,.12)],.05,METAL,1,5)
        else: f.q(0,.0,f.w,top+.75,WALL,wall,tint,1,0.,None,max(1,int(f.w/5)),max(1,int(top/5)))
    g.quad([(x0,y0,top+.05),(x1,y0,top+.05),(x1,y1,top+.05),(x0,y1,top+.05)],PAINT,31,1)
    cx,cy=(x0+x1)/2,(y0+y1)/2; q=R.random()
    if q<.45: tank(cx+R.uniform(-2,2),cy+R.uniform(-2,2),top)
    for i in range(R.randrange(1,4)): g.box((R.uniform(x0+2,x1-2),R.uniform(y0+2,y1-2),top+.7),(R.uniform(1,2.4),R.uniform(1,2),1.3),METAL,3)
    return F,top
def tank(x,y,z):
    for a,b in((1,1),(1,-1),(-1,1),(-1,-1)): g.tube([(x+a*1.1,y+b*1.1,z),(x+a*1.,y+b*1.,z+3.)],.09,METAL,14,5)
    g.lathe([(0,3.),(1.55,3.),(1.6,3.1),(1.5,5.9),(1.7,5.95),(.1,7.1),(0,7.1)],PAINT,15,14,(x,y,z),1,3)
def escape(f,u,fl,fh):
    for i in range(fl):
        z=4.4+i*fh+.3; f.b(u,z,3.4,.05,1.05,METAL,1); 
        for h in(.5,1.): f.b(u,z+h,3.4,.035,.03,METAL,1,o=1.02); [g.tube([f.P(u+s*1.7,z+h,.02),f.P(u+s*1.7,z+h,1.04)],.018,METAL,1,4) for s in(1,-1)]
        for k in range(9): f.b(u-1.7+k*3.4/8,z+.5,.022,1.,.022,METAL,1,o=1.02)
        if i<fl-1:
            s=1 if i%2 else -1
            for o in(.35,.85): g.tube([f.P(u-s*1.3,z,o),f.P(u+s*1.1,z+fh,o)],.03,METAL,1,4)
            for k in range(1,9): a=k/9; c=f.P(u-s*1.3+s*2.4*a,z+fh*a,.6); g.box(c,(.22,.5,.03) if abs(f.r[0])>.5 else (.5,.22,.03),METAL,1)
def tower(x0,y0,x1,y1,h,k,st='SENW'):
    """石の足元＋ガラスの塔"""
    p=9.; ins=2.; COL.append([x0,y0,x1,y1,h])
    for f,nm in((Face(x0,y0,(1,0),x1-x0),'S'),(Face(x1,y0,(0,1),y1-y0),'E'),(Face(x1,y1,(-1,0),x1-x0),'N'),(Face(x0,y1,(0,-1),y1-y0),'W')):
        if nm in st:
            n=max(2,round(f.w/5)); f.q(0,0,f.w,p,WALL,STONE,1,0,-.6,None,n,2); f.q(0,.4,f.w,4.4,SHOP,6,40+k,1,-.4,((0,.4),(f.w,.4),(f.w,4.4),(0,4.4)),n,2); f.q(0,5.4,f.w,p-.6,SHOP,6,90+k,1,-.4,((0,.4),(f.w,.4),(f.w,3.2),(0,3.2)),n,1)
            for i in range(n+1): f.b(min(max(f.w*i/n,.4),f.w-.4),p/2,.8,p,.55,WALL,STONE,1,o=-.55)
            f.b(f.w/2,4.9,f.w,.8,.6,WALL,STONE,1,o=-.55); f.b(f.w/2,p,f.w+.2,.8,.7,WALL,STONE,1,o=-.55)
        else: f.q(0,0,f.w,p,WALL,STONE,1,1)
    x0+=ins;x1-=ins;y0+=ins;y1-=ins; g.quad([(x0-ins,y0-ins,p),(x1+ins,y0-ins,p),(x1+ins,y1+ins,p),(x0-ins,y1+ins,p)],PAINT,31,1); lv=[(p,h*.62,0.),(h*.62,h,2.2)] if h>60 else [(p,h,0.)]
    for z0,z1,i in lv:
        a,b,c,d=x0+i,y0+i,x1-i,y1-i
        for f in(Face(a,b,(1,0),c-a),Face(c,b,(0,1),d-b),Face(c,d,(-1,0),c-a),Face(a,d,(0,-1),d-b)):
            n=round(f.w/1.5); m=round((z1-z0)/3.6); f.q(0,z0,f.w,z1,TOWER,k%3,30+k,0,0.,((0,0),(n,0),(n,m),(0,m)),max(2,int(f.w/8)),max(2,int((z1-z0)/9))); [f.b(f.w*j/4,(z0+z1)/2,.35,z1-z0,.25,METAL,3 if k%2 else 1) for j in range(5)]
        g.quad([(a,b,z1),(c,b,z1),(c,d,z1),(a,d,z1)],PAINT,31,1)
    cx,cy=(x0+x1)/2,(y0+y1)/2; g.box((cx,cy,h+2),(6,6,4),METAL,3); g.tube([(cx,cy,h+4),(cx,cy,h+16)],[.2,.05],METAL,3,5); g.box((cx,cy,h+16),(.5,.5,.5),EMIT,21)
STY=[(BRICK,0,0),(BRICK,1,0),(BRICK2,0,0),(CONC,0,1),(PLAST,2,1),(STONE,0,2),(BRICK,2,1),(PLAST,3,0),(CONC,1,2)]
last=-1
def sty():
    global last
    while True:
        i=R.randrange(len(STY))
        if i!=last: last=i; return STY[i]
def split(w,lo=9.,hi=17.):
    o=[]
    while w>hi+lo*.8: q=R.uniform(lo,hi); o.append(q); w-=q
    if w>hi: o+=[w*.5,w*.5]
    else: o.append(w)
    return o
def row(x0,y0,x1,y1,side,ends='',fl=(3,8)):
    """通り沿いに建物を並べる"""
    hor=side in'SN'; L=(x1-x0) if hor else (y1-y0); t=0; S_=split(L)
    for i,w in enumerate(S_):
        st=side+(ends[0] if i==0 and ends and ends[0]!='-' else '')+(ends[1] if i==len(S_)-1 and ends and ends[1]!='-' else ''); a=(x0+t,y0,x0+t+w,y1) if hor else (x0,y0+t,x1,y0+t+w); s=sty(); building(*a,st,R.randint(*fl),*s); t+=w
def rounded(x0,y0,x1,y1,r,n=8):
    P=[]
    for cx,cy,a in((x1-r,y0+r,-pi/2),(x1-r,y1-r,0),(x0+r,y1-r,pi/2),(x0+r,y0+r,pi)): P+=[(cx+r*math.cos(a+pi/2*i/n),cy+r*math.sin(a+pi/2*i/n)) for i in range(n+1)]
    return P
def slab(x0,y0,x1,y1,r=2.6):
    P=rounded(x0,y0,x1,y1,r); n=len(P); g.add([(x,y,H) for x,y in P],[(0,0,1)]*n,[tuple(range(n))],WALK)
    for i in range(n):
        a,b=P[i],P[(i+1)%n]; L=math.hypot(b[0]-a[0],b[1]-a[1]); nx,ny=(b[1]-a[1])/L,-(b[0]-a[0])/L; k=.17; A,B=(a[0]-nx*k,a[1]-ny*k),(b[0]-nx*k,b[1]-ny*k)
        g.quad([(*a,-.02),(*b,-.02),(*b,H+.004),(*a,H+.004)],CURB,0,0,0,((0,0),(L,0),(L,.15),(0,.15))); g.quad([(*a,H+.004),(*b,H+.004),(*B,H+.004),(*A,H+.004)],CURB,0,0,1,((0,0),(L,0),(L,.17),(0,.17)))
def city():
    E=230.
    n=24; g.quad([(-EDGE-60,-EDGE-.2,0),(EDGE+60,-EDGE-.2,0),(EDGE+60,EDGE+60,0),(-EDGE-60,EDGE+60,0)],ROAD,nx=1,ny=1)
    g.quad([(-900,-1100,-.4),(900,-1100,-.4),(900,-EDGE-3.4,-.4),(-900,-EDGE-3.4,-.4)],WATER)
    for i in range(3):
        for j in range(3): slab(RX[i]+HW,RX[j]+HW,RX[i+1]-HW,RX[j+1]-HW)
    q=126+HW; slab(-q-40,q,q+40,q+44,.01); slab(-q-40,-q-.01,-q,q+.01,.01); slab(q,-q-.01,q+40,q+.01,.01); slab(-q-40,-q-8,q+40,-q,.01)
    # ---- ブロック
    for i in range(3):
        for j in range(3):
            x0,y0,x1,y1=RX[i]+LOT,RX[j]+LOT,RX[i+1]-LOT,RX[j+1]-LOT; d=17.
            if (i,j)==(1,1): gasblock(x0,y0,x1,y1); continue
            if (i,j)==(2,1): park(x0,y0,x1,y1); continue
            if (i,j)==(0,1): # コンビニ（南東の角）
                mart(x1,y0); row(x0,y0,x1-19,y0+d,'S','W-',(3,6)); row(x1-d,y0+18,x1,y1-d,'E','',(3,7)); row(x0,y1-d,x1,y1,'N','WE',(3,7)); row(x0,y0+d,x0+d,y1-d,'W','',(3,6)); continue
            if (i,j)==(1,2): tower(x0,y0,x0+28,y0+26,96,1); tower(x1-27,y0,x1,y0+26,66,2); row(x0,y1-d,x1,y1,'N','WE',(4,8)); row(x0,y0+28,x0+d,y1-d,'W','',(4,7)); row(x1-d,y0+28,x1,y1-d,'E','',(4,7)); plaza(x0+28,y0,x1-27,y0+26); continue
            if (i,j)==(0,2): tower(x1-26,y0,x1,y0+26,78,3); row(x0,y0,x1-26,y0+d,'S','W-',(3,7)); row(x0,y1-d,x1,y1,'N','WE',(3,8)); row(x0,y0+d,x0+d,y1-d,'W','',(3,7)); row(x1-d,y0+26,x1,y1-d,'E','',(4,8)); continue
            if (i,j)==(2,2): tower(x0,y1-26,x0+26,y1,88,4); row(x0+26,y1-d,x1,y1,'N','-E',(4,8)); row(x0,y0,x1,y0+d,'S','WE',(3,7)); row(x0,y0+d,x0+d,y1-26,'W','',(3,7)); row(x1-d,y0+d,x1,y1-d,'E','',(3,7)); continue
            row(x0,y0,x1,y0+d,'S','WE',(2,5) if j==0 else (3,7)); row(x0,y1-d,x1,y1,'N','WE',(3,7)); row(x0,y0+d,x0+d,y1-d,'W','',(3,6)); row(x1-d,y0+d,x1,y1-d,'E','',(3,6))
    # ---- 外まわり
    e=EDGE; row(-e,e,e,e+16,'S','',(4,9)); row(-e-16,-e,-e,e,'E','',(3,8)); row(e,-e,e+16,e,'W','',(3,8)); 
    for k,(x,y,h) in enumerate(((-120,e+20,92),(-70,e+22,130),(-24,e+20,104),(30,e+24,148),(78,e+20,98),(118,e+22,120),(-e-46,-60,84),(-e-48,10,112),(-e-46,78,96),(e+20,-70,90),(e+22,4,126),(e+20,74,104))): tower(x-14,y,x+14,y+26,h,k,'') if abs(y)>e else tower(x,y,x+26,y+28,h,k,'')
    # ---- 港：手すり・係船柱・遠くの街明かり
    Y=-EDGE-3.; g.quad([(-e-30,Y,-1.4),(e+30,Y,-1.4),(e+30,Y,H),(-e-30,Y,H)],WALL,CONC,1,1,((0,0),(300,0),(300,1.5),(0,1.5)),40)
    for x in np.arange(-e,e+.1,2.4): g.tube([(x,Y+.25,H),(x,Y+.25,1.15)],.035,METAL,1,6)
    for z in(.45,.75,1.12): g.tube([(-e,Y+.25,z),(e,Y+.25,z)],.03,METAL,1,6)
    COL.append([-e-40,Y-3,e+40,Y+.3,1.2]); r=random.Random(5)
    for k in range(70):
        x=-560+k*16+r.uniform(-5,5); h=r.uniform(16,60)*(1.7 if r.random()<.15 else 1); w=r.uniform(12,24); y=-EDGE-r.uniform(330,430); f=Face(x+w,y,(-1,0),w); n=round(w/2.2); m=round(h/3.6); f.q(0,0,w,h,TOWER,r.randrange(3),r.randrange(200),1,0.,((0,0),(n,0),(n,m),(0,m)))
    for i,x in enumerate((-90,-18,60)): # 桟橋の倉庫と看板
        pass
    billboards(); streets()
def mart(x1,y0):
    f=Face(x1,y0,(0,1),17); f2=Face(x1-19,y0,(1,0),19); COL.append([x1-19,y0,x1,y0+18,5])
    for q in(f,f2):
        w=q.w; q.b(w/2,.28,w,.56,.08,WALL,STONE,1); q.q(.2,.56,w-.2,3.1,SHOP,0,250,2,.02,((0,.56),(w,.56),(w,3.1),(0,3.1)),int(w/2),2); [q.b(u,1.8,.08,2.6,.1,METAL,4) for u in np.linspace(.2,w-.2,9)]; q.b(w/2,3.8,w+.3,1.5,.2,PAINT,6,1); q.b(w/2,4.75,w+.3,.4,.25,PAINT,2,1)
    f.sign('mart',8.5,3.9,9.,1.23,.23); f2.sign('mart',9.5,3.9,9.,1.23,.23); f2.sign('mart2',9.5,3.12,14,.36,.24)
    for q,u in((f,2.),(f,15.),(f2,2.),(f2,17.)): LIGHT.append((q.P(u,3.,1.5),200,3))
    f.b(8.5,1.4,2.1,2.6,.05,METAL,4); f.q(7.5,.2,9.5,2.6,SHOP,0,250,2,.07,((7.5,.2),(9.5,.2),(9.5,2.6),(7.5,2.6)))
    Face(x1,y0+18,(-1,0),19).q(0,0,19,5.2,WALL,BRICK2,0,1,0.,None,4,1); Face(x1-19,y0+18,(0,-1),18).q(0,0,18,5.2,WALL,BRICK2,0,1,0.,None,4,1); f3=Face(x1,y0+17,(0,1),1.); f3.q(0,0,1,5,WALL,BRICK2,0); g.quad([(x1-19,y0,4.95),(x1,y0,4.95),(x1,y0+18,4.95),(x1-19,y0+18,4.95)],PAINT,31,1); [g.box((x1-16+i*4.5,y0+8+(i%2)*4,5.6),(1.8,1.4,1.2),METAL,3) for i in range(4)]
    f2.b(3.,1.02,1.6,1.7,.8,PAINT,2,1); f2.q(2.3,.35,3.7,1.7,PAINT,7,1,0,.82); [f.sign(f'pp{i%3}',2.5+i*1.1,1.7,.55,.75,.05) for i in(0,1)]; [f2.sign(f'pp{i%3}',12+i*1.3,1.6,.55,.75,.05) for i in(0,1,2)]
def gasblock(x0,y0,x1,y1):
    cx,cy=x0+12.5,y0+10.; W,Dp=17.,10.; b=g.box; b((cx,cy,5.55),(W,Dp,.95),PAINT,2,1)
    for s in(1,-1): b((cx,cy+s*(Dp/2+.02),5.62),(W+.06,.05,.42),PAINT,5,1); b((cx+s*(W/2+.02),cy,5.62),(.05,Dp+.06,.42),PAINT,5,1)
    sign('gas',(cx,cy-Dp/2-.09,5.62),(1,0),4.6,.8); sign('gas',(cx-W/2-.09,cy,5.62),(0,-1),4.6,.8)
    for i in range(4):
        for j in range(3): b((cx-6.+i*4.,cy-3.2+j*3.2,5.05),(.9,.9,.05),EMIT,17); LIGHT.append(((cx-6.+i*4.,cy-3.2+j*3.2,4.9),300,.9))
    for i in(-3.8,3.8):
        X=cx+i; b((X,cy,.24),(1.3,6.4,.2),CURB); COL.append([X-.65,cy-3.2,X+.65,cy+3.2,2.2])
        for s in(1,-1):
            b((X,cy+s*2.5,2.6),(.36,.36,5.),PAINT,2,1); y=cy+s*1.05; b((X,y,.95),(.62,1.,1.3),PAINT,2,1); b((X,y,1.85),(.6,1.,.5),PAINT,5,1); b((X,y,2.18),(.66,1.06,.16),METAL,4); g.tube([(X,cy+s*3.5,.1),(X,cy+s*3.5,1.1)],.08,PAINT,8,8)
            for q in(1,-1):
                b((X+q*.312,y,1.82),(.01,.62,.28),EMIT,29); b((X+q*.31,y,1.25),(.02,.7,.4),PAINT,0,1)
                for h in(-.24,0,.24): b((X+q*.35,y+h,.98),(.09,.07,.24),PAINT,0,1); g.tube([(X+q*.36,y+h,.88),(X+q*.47,y+h*1.4,.35),(X+q*.36,y+h*2.,1.),(X+q*.32,y+h*2.,1.55)],.016,PAINT,0,5)
    px,py=x0+2.2,y0+.6; g.tube([(px,py,.1),(px,py,6.3)],.11,METAL,4,8); b((px,py,5.7),(1.75,.34,2.9),METAL,1); sign('price',(px,py-.19,5.7),(1,0),1.6,2.7); sign('price',(px,py+.19,5.7),(-1,0),1.6,2.7); COL.append([px-.2,py-.2,px+.2,py+.2,6]); LIGHT.append(((px,py-1,5.5),201,1.6))
    # 売店・塀・裏の建物
    Y=y0+30; b((x0+24,Y-4,1.9),(12,6,3.8),WALL,PLAST,0); f=Face(x0+18,Y-7,(1,0),12); f.q(.4,.5,11.6,2.9,SHOP,0,120,2,.03,((0,.5),(11,.5),(11,2.9),(0,2.9)),4,2); f.b(6,3.6,12.4,.7,.25,PAINT,5,1); f.sign('h18',6,3.6,2.6,.6,.3); COL.append([x0+18,Y-7,x0+30,Y-1,4]); LIGHT.append((f.P(3,2.4,1.),200,3)); LIGHT.append((f.P(9,2.4,1.),200,3))
    f=Face(x0,Y,(1,0),32); f.q(0,0,32,3.4,WALL,BRICK2,0,0,0.,None,10,2); f.b(16,3.46,32.2,.14,.12,WALL,STONE,1); f.q(.4,.35,8.6,3.2,GRAF,0,0,0,.02,((0,0),(1,0),(1,1),(0,1)),3,1); COL.append([x0,Y,x0+32,Y+.3,3.5])
    row(x0,Y+.3,x0+17,y1-17,'W','',(3,5)); row(x0,y1-17,x1,y1,'N','WE',(3,7)); row(x1-17,y0+17,x1,y1-17,'E','',(3,6)); row(x0+32,y0,x1,y0+17,'S','WE',(4,7))
    g.quad([(x0+32.02,y0,0)]*0 or [(x0,y0,H+.006),(x0+32,y0,H+.006),(x0+32,Y,H+.006),(x0,Y,H+.006)],WALK,1)
def plaza(x0,y0,x1,y1):
    w=x1-x0; f=Face(x0,y1,(1,0),w); f.q(0,0,w,14,WALL,CONC,1,1,0.,None,2,4); COL.append([x0,y1,x1,y1+1,14]); f.sign('bill2',w/2,9.5,min(w-.6,9),None,.1) if w>3 else 0; LIGHT.append((f.P(w/2,8,2.),202,4))
def park(x0,y0,x1,y1):
    c=((x0+x1)/2,(y0+y1)/2); m=3.
    for sx in(0,1):
        for sy in(0,1):
            a,b=(x0+m,c[0]-3.) if sx==0 else (c[0]+3.,x1-m); d,e=(y0+m,c[1]-3.) if sy==0 else (c[1]+3.,y1-m); P=rounded(a,d,b,e,3.); g.add([(x,y,H+.10) for x,y in P],[(0,0,1)]*len(P),[tuple(range(len(P)))],GRASS)
            for i in range(len(P)): p,q=P[i],P[(i+1)%len(P)]; g.quad([(*p,H),(*q,H),(*q,H+.16),(*p,H+.16)],CURB,0,0,0)
            for k in range(5): place('tree',R.uniform(a+3,b-3),R.uniform(d+3,e-3),R.uniform(0,6),R.uniform(.95,1.25),R.randrange(3))
            for k in range(2): place('bench',(a+b)/2+(k*2-1)*5,(c[1]-2.4 if sy==0 else c[1]+2.4),0 if sy==1 else pi)
    g.lathe([(0,.15),(3.6,.15),(3.6,.7),(3.2,.7),(3.2,.4),(0,.4)],WALL,STONE,28,(*c,0),1); g.lathe([(.5,.4),(.35,1.4),(1.5,1.7),(1.5,1.8),(.2,1.75),(.15,2.5),(0,2.6)],WALL,STONE,16,(*c,0),1); COL.append([c[0]-3,c[1]-3,c[0]+3,c[1]+3,1.])
    for q in((-9,0),(9,0),(0,-9),(0,9),(-20,-0),(20,0),(0,20),(0,-20)): place('plamp',c[0]+q[0]+(1.8 if q[0]==0 else 0),c[1]+q[1]+(1.8 if q[1]==0 else 0)); LIGHT.append(((c[0]+q[0]+(1.8 if q[0]==0 else 0),c[1]+q[1]+(1.8 if q[1]==0 else 0),3.6),302,.3)); LAMPS.append([c[0]+q[0],c[1]+q[1],3.6])
# ---- 裏道：建物を1棟ずつ抜いて、囲まれた中庭へ車で入れるようにする
# (抜く建物の左下, 通りの向き) を2つずつ。街を作り終えてから消すので、残りの街と焼き付けはそのまま
ALLEY=[[(-91,-114),'S',(-93,-71),'N'],[(54,-97),'W',(97,-97),'E'],[(-114,-1),'W',(-71,1),'E'],[(89,54),'S',(91,97),'N']]
YARD=[]; NEW0=0
def alleys():
    """戻り値：残す三角の印"""
    global LIGHT,LAMPS,NEW0
    DN={'S':(0,-1),'N':(0,1),'W':(-1,0),'E':(1,0)}; box=[]
    for a in ALLEY:
        for o,sd in((a[0],a[1]),(a[2],a[3])):
            c=min(COL,key=lambda q:abs(q[0]-o[0])+abs(q[1]-o[1])+(0 if q[4]>5 else 99)); assert abs(c[0]-o[0])+abs(c[1]-o[1])<1.7,(o,c); COL.remove(c); box.append((c,sd))
    P=np.array(g.p); N=np.array(g.n); I=np.array(g.i); A=np.array(g.a); C=P[I].mean(1); n=N[I[:,0]]; keep=np.ones(len(I),bool); gr=np.isin(A[I[:,0],0],[ROAD,WALK,CURB,WATER,GRASS])
    for (x0,y0,x1,y1,h),sd in box:
        d=DN[sd]; m=1.7; ex=(x0-(m if d[0]<0 else .17),y0-(m if d[1]<0 else .17),x1+(m if d[0]>0 else .17),y1+(m if d[1]>0 else .17))
        q=(C[:,0]>ex[0])&(C[:,0]<ex[2])&(C[:,1]>ex[1])&(C[:,1]<ex[3])&~gr
        # となりの建物の壁（こちらを向いた面）は残す。境目は表の飾りも同じ
        if d[0]==0: nb=((np.abs(C[:,0]-x0)<.18)&(n[:,0]>.5))|((np.abs(C[:,0]-x1)<.18)&(n[:,0]<-.5))
        else: nb=((np.abs(C[:,1]-y0)<.18)&(n[:,1]>.5))|((np.abs(C[:,1]-y1)<.18)&(n[:,1]<-.5))
        keep&=~(q&~nb); near=lambda p,e=0.: ex[0]-e*abs(d[0])<p[0]<ex[2]+e*abs(d[0]) and ex[1]-e*abs(d[1])<p[1]<ex[3]+e*abs(d[1])
        LIGHT=[l for l in LIGHT if not(near(l[0]) and l[1]!=301)]; w=(x0-.6,y0-SW-.2,x1+.6,y1+SW+.2) if d[0]==0 else (x0-SW-.2,y0-.6,x1+SW+.2,y1+.6)
        for k in list(PL):
            if k in('lamp','signal','stsign','manhole','plamp'): continue
            PL[k]=[v for v in PL[k] if not(w[0]<v[0]<w[2] and w[1]<v[1]<w[3])]
        # 入口の前の街灯は、すぐわきへ寄せる（光も一緒に）
        for v in PL['lamp']:
            if not(w[0]-.3<v[0]<w[2]+.3 and w[1]<v[1]<w[3]): continue
            k=0 if d[0]==0 else 1; lo,hi=(x0,x1) if k==0 else (y0,y1); new=lo-1.1 if v[k]<(lo+hi)/2 else hi+1.1; dl=round(new-v[k],2); b=(v[0]+math.cos(v[2])*2.6,v[1]+math.sin(v[2])*2.6); mv=lambda p: tuple(round(c+dl,2) if j==k else c for j,c in enumerate(p))
            LIGHT=[(mv(l[0]),*l[1:]) if l[1]==301 and math.hypot(l[0][0]-b[0],l[0][1]-b[1])<.1 else l for l in LIGHT]; LAMPS=[list(mv(l)) if math.hypot(l[0]-b[0],l[1]-b[1])<.1 else l for l in LAMPS]; v[k]=round(v[k]+dl,2)
    NEW0=len(g.p); r=random.Random(77); z=H+.02
    for i in range(0,len(box),2):
        (a,sa),(b,sb)=box[i],box[i+1]; v=sa in'SN'; bx,by=round((a[0]-HW-SW)//84),0
        ix=int((min(a[0],b[0])+126)//84); iy=int((min(a[1],b[1])+126)//84); X0,Y0,X1,Y1=RX[ix]+LOT+17,RX[iy]+LOT+17,RX[ix+1]-LOT-17,RX[iy+1]-LOT-17
        def gq(x0,y0,x1,y1,zz=z): g.quad([(x0,y0,zz),(x1,y0,zz),(x1,y1,zz),(x0,y1,zz)],ROAD,nx=max(1,int((x1-x0)/6)),ny=max(1,int((y1-y0)/6)))
        gq(X0,Y0,X1,Y1); YARD.append([round(q,2) for q in((X0+X1)/2,(Y0+Y1)/2)]+[1 if v else 0])
        for c,sd in((a,sa),(b,sb)):
            d=DN[sd]; x0,y0,x1,y1,h=c; e=.35
            if v:
                yo=y0-SW if d[1]<0 else y1+SW; yr=yo+d[1]*1.; gq(x0,min(y0,yo),x1,max(y1,yo)); q=[(x0+e,yr),(x1-e,yr),(x1-e,yo),(x0+e,yo)]; q=q if d[1]<0 else [q[1],q[0],q[3],q[2]]
            else:
                xo=x0-SW if d[0]<0 else x1+SW; xr=xo+d[0]*1.; gq(min(x0,xo),y0,max(x1,xo),y1); q=[(xr,y1-e),(xr,y0+e),(xo,y0+e),(xo,y1-e)]; q=q if d[0]<0 else [q[1],q[0],q[3],q[2]]
            g.quad([(*q[0],.012),(*q[1],.012),(*q[2],z+.004),(*q[3],z+.004)],CURB,0,0,1,((0,0),(8,0),(8,1),(0,1)))
            # 入口の両わき：黄色い車止め・電球のつり下げ・壁の灯り
            lo,hi=(x0,x1) if v else (y0,y1); of=((y0 if d[1]<0 else y1) if v else (x0 if d[0]<0 else x1)); at=lambda u,o,zz: (u,of-d[1]*o,zz) if v else (of-d[0]*o,u,zz)
            for u in(lo+.35,hi-.35): g.tube([at(u,.3,.1),at(u,.3,1.05)],.11,PAINT,8,10); COL.append([*(q-.12 for q in at(u,.3,0)[:2]),*(q+.12 for q in at(u,.3,0)[:2]),1.])
            for o,hh in((.8,5.2),(6.,5.6),(11.5,5.3)):
                L=hi-lo; P_=[at(lo+L*t,o,hh-1.0*4*t*(1-t)) for t in np.linspace(0,1,13)]; g.tube(P_,.012,METAL,1,4,cap=False)
                for t in P_[1:-1]: g.lathe([(0,-.17),(.035,-.15),(.05,-.10),(.03,-.04),(.0,-.02)],EMIT,18,6,t)
            LIGHT.append((at((lo+hi)/2,1.,4.),302,.3)); LIGHT.append((at((lo+hi)/2,9.,4.),302,.3)); LAMPS.append([round(q,2) for q in at((lo+hi)/2,6.,4.2)])
            # わきの壁：配管・室外機・換気口
            for k,(u,s) in enumerate(((lo,1),(hi,-1))):
                f=(Face(u,y1,(0,-1),y1-y0) if s>0 else Face(u,y0,(0,1),y1-y0)) if v else (Face(x0,u,(1,0),x1-x0)if s<0 else Face(x1,u,(-1,0),x1-x0))
                f.b(f.w/2,.35,f.w,.7,.05,WALL,CONC,1); g.tube([f.P(3.2,.2,.1),f.P(3.2,7.6,.1),f.P(3.6,8.,.1),f.P(f.w-2,8.,.1)],.06,METAL,1,6)
                for j in range(3): f.b(5.+j*3.6,r.uniform(3.2,3.6),.9,.62,.42,METAL,3); f.b(5.+j*3.6,3.0,.06,.3,.4,METAL,1)
                f.q(6.5,.75,min(f.w-1.5,14.),3.,GRAF,0,0,0,.03,((0,0),(1,0),(1,1),(0,1)),3,1) if k==(i//2)%2 else None
        # 中庭に面した壁に窓：1階より上だけ
        for q in list(COL):
            if q[4]<8 or q[4]>45 or q[0]<RX[ix]+LOT-1 or q[2]>RX[ix+1]-LOT+1 or q[1]<RX[iy]+LOT-1 or q[3]>RX[iy+1]-LOT+1: continue
            fs=[(Face(q[2],q[3],(-1,0),q[2]-q[0]),abs(q[3]-Y0)<.1),(Face(q[0],q[1],(1,0),q[2]-q[0]),abs(q[1]-Y1)<.1),(Face(q[2],q[1],(0,1),q[3]-q[1]),abs(q[2]-X0)<.1),(Face(q[0],q[3],(0,-1),q[3]-q[1]),abs(q[0]-X1)<.1)]
            for f,on in fs:
                if not on: continue
                fl=round((q[4]-4.4)/3.35); n=max(1,round(f.w/2.7)); f.q(0,4.4,f.w,q[4],FACADE,r.choice([BRICK,BRICK2,BRICK]),r.randrange(256),r.choice([0,8]),.03,((0,0),(n,0),(n,fl),(0,fl)),n,fl); f.b(f.w/2,4.4,f.w,.3,.14,WALL,STONE,1); f.b(f.w/2,q[4]-.05,f.w,.35,.2,WALL,STONE,1)
        # 中庭
        cx,cy=(X0+X1)/2,(Y0+Y1)/2
        for f in(Face(X0,Y1,(1,0),X1-X0),Face(X1,Y0,(-1,0),X1-X0),Face(X0,Y0,(0,1),Y1-Y0),Face(X1,Y1,(0,-1),Y1-Y0)):
            dn=(f.n[0],f.n[1]); mid=f.P(f.w/2,2.,-1.); solid=lambda u: any(q[0]-.1<=f.P(u,0,-1.)[0]<=q[2]+.1 and q[1]-.1<=f.P(u,0,-1.)[1]<=q[3]+.1 and q[4]>8 for q in COL)
            for u in(3.2,8.6,18.2,23.6):
                if not(solid(u-1.4) and solid(u+1.4)): continue
                f.b(u,1.25,1.1,2.4,.08,METAL,r.choice([1,3,14])); f.b(u,2.62,1.5,.1,.55,METAL,1); f.b(u,2.86,.34,.2,.22,METAL,1); f.b(u,2.74,.26,.06,.16,EMIT,18); f.b(u,.10+H,1.5,.16,.7,WALL,CONC,1); LIGHT.append((f.P(u,2.6,.7),302,.3))
            for u in(5.9,13.4,21.):
                if solid(u-1.9) and solid(u+1.9):
                    if r.random()<.6: escape(f,u,3,3.35)
                    else: g.tube([f.P(u,.2,.1),f.P(u,9.5,.1)],.07,METAL,1,6); [f.b(u+.9,3.4+3.35*j,.8,.55,.4,METAL,3) for j in range(3)]
                    if r.random()<.5: f.q(u-2.6,.5,u+2.,2.6,GRAF,0,0,0,.03,((0,0),(1,0),(1,1),(0,1)),2,1)
        for t in(-1,1): # 駐車の白線（通り道の両わき）
            for k in range(5):
                q=(k-2)*3.1; o=t*(((X1-X0) if v else (Y1-Y0))/2-2.7); (g.box((cx+o,cy+q,z+.006),(5.,.10,.012),PAINT,2,1) if v else g.box((cx+q,cy+o,z+.006),(.10,5.,.012),PAINT,2,1))
        off=((a[0]+a[2]+b[0]+b[2])/4-cx) if v else ((a[1]+a[3]+b[1]+b[3])/4-cy); sg=-1 if off>0 else 1; pc=(cx+5.5*sg,cy) if v else (cx,cy+5.5*sg); g.tube([(*pc,0.),(*pc,6.6)],[.10,.07],METAL,1,8); g.box((*pc,6.7),(.9,.9,.12),METAL,1); g.box((*pc,6.62),(.7,.7,.05),EMIT,16); COL.append([pc[0]-.14,pc[1]-.14,pc[0]+.14,pc[1]+.14,6.]); LIGHT.append(((*pc,6.4),302,.3)); LIGHT.append(((*pc,6.2),302,.3)); LAMPS.append([pc[0],pc[1],6.4])
        for k,(dx,dy) in enumerate(((11.6,10.2),(-11.8,-9.4),(-11.6,11.))): place('bin',cx+dx,cy+dy,(0. if k%2 else pi/2)+r.uniform(-.1,.1))
        for dx,dy in((10.8,-11.4),(-9.6,12.)): place('trash',cx+dx,cy+dy)
    return np.concatenate([keep,np.ones(len(g.i)-len(keep),bool)])
def billboards():
    # 高い壁や屋上の大きな広告（窓の無い所だけ）
    c=sorted([q for q in COL if q[4]>14 and q[4]<30 and abs(q[0])<EDGE-1 and abs(q[1])<EDGE-1],key=lambda q:(q[0]*7+q[1]*3)%11); k=0
    for x0,y0,x1,y1,h in c[:9]:
        cx=(x0+x1)/2; w=min(10.,x1-x0-1); s=1 if (y0+y1)/2%2>1 else -1; y=y0+1.2 if s>0 else y1-1.2; hh=w/2; z=h+1.4+hh/2; g.box((cx,y+.14*s,z),(w+.4,.25,hh+.4),METAL,1); sign(f'bill{k%4}',(cx,y,z),(s,0),w,hh); [g.tube([(cx+a*w*.4,y+.2*s,h),(cx+a*w*.4,y+.2*s,z)],.09,METAL,1,5) for a in(-1,0,1)]; [g.tube([(cx+a*w*.4,y+1.4*s,h),(cx+a*w*.4,y+.2*s,z)],.05,METAL,1,5) for a in(-1,1)]; k+=1; LIGHT.append(((cx,y-2*s,z),202,4))
def streets():
    # 街灯・信号・小物・木
    for a in range(4):
        for s in range(3):
            for k in range(4):
                t=RX[s]+18+k*16.; sd=1 if (k+a)%2 else -1
                for v in(0,1):
                    p=(RX[a]+sd*(HW+.75),t) if v==0 else (t,RX[a]+sd*(HW+.75)); rz=(pi if sd>0 else 0.) if v==0 else (-pi/2 if sd>0 else pi/2)
                    if v==1 and a==0 and sd<0: pass
                    place('lamp',*p,rz); q=(p[0]+math.cos(rz)*2.6,p[1]+math.sin(rz)*2.6,8.2); LAMPS.append([round(z,2) for z in q]); LIGHT.append((q,301,.3))
    e=HW+1.35
    for i,x in enumerate(RX):
        for j,y in enumerate(RX):
            for dx,dy,rz,ax in((e,e,0.,0),(-e,-e,pi,0),(-e,e,pi/2,1),(e,-e,-pi/2,1)):
                # 腕が伸びる先に車線が無い外周は低い柱だけ
                place('signal',x+dx,y+dy,rz,1.,ax)
            place('manhole',x-1.9,y+2.6+0*j); place('stsign',x+e+.5,y-e-.6,0.,1.,(i+j)%2)
    r=random.Random(8)
    for i in range(3):
        for j in range(3):
            x0,y0,x1,y1=RX[i]+HW,RX[j]+HW,RX[i+1]-HW,RX[j+1]-HW
            for side in range(4):
                for k,t in enumerate(np.arange(9,62,4.4)):
                    q=r.random(); o=.95; p=[(x0+t,y0+o,0),(x1-o,y0+t,pi/2),(x1-t,y1-o,pi),(x0+o,y1-t,-pi/2)][side]
                    if any(abs(p[0]-l[0])<3.4 and abs(p[1]-l[1])<3.4 for l in PL['lamp']): continue
                    if k%3==1 and not((i,j)==(1,1) and side in(0,3) and t<34): place('tree',p[0],p[1],r.uniform(0,6),r.uniform(.8,1.05),r.randrange(3)); place('grate',p[0],p[1],p[2])
                    elif q<.16: place('trash',*p)
                    elif q<.27: place('hydrant',*p)
                    elif q<.40: place('news',*p,1.,r.randrange(4))
                    elif q<.52: place('bin',p[0],p[1],p[2]+r.uniform(-.3,.3))
                    elif q<.60: place('mail',*p)
                    elif q<.80: place('meter',*p)
    for x in np.arange(-120,121,24): place('bench',x,-EDGE+.2,0.); place('plamp',x+9,-EDGE+-.6); LAMPS.append([x+9,-EDGE-.6,3.6]); LIGHT.append(((x+9,-EDGE-.6,3.6),302,.3))
    for i in(0,2):
        for j in(0,2): place('bus',RX[i]+HW+30,RX[j]+HW+1.6,0.,1.,(i+j)%4)
# ---------- 小物（1つずつ形を作り、ブラウザ側で並べる）
def props():
    global g
    from mathutils import Vector
    P={}; keep=g
    def new(n):
        global g; g=G(); P[n]=g; return g
    b=new('lamp'); b.lathe([(.0,.02),(.22,.02),(.22,.10),(.14,.16),(.13,.9),(.10,1.0),(.085,1.02)],METAL,1,12,(0,0,.13)); b.tube([(0,0,1.),(0,0,5.),(0,0,7.6),(.25,0,8.2),(1.,0,8.55),(2.2,0,8.6)],[.085,.075,.06,.055,.05,.045],METAL,1,10); b.box((2.6,0,8.58),(.95,.34,.13),METAL,1); b.box((2.62,0,8.50),(.66,.24,.04),EMIT,16)
    b=new('plamp'); b.lathe([(0,0),(.18,0),(.18,.12),(.08,.2),(.06,3.2),(.16,3.3),(.16,3.36)],METAL,1,12,(0,0,.13)); b.lathe([(.14,3.36),(.24,3.62),(.18,3.86),(0,3.95)],EMIT,18,12,(0,0,.13)); b.lathe([(.27,3.92),(.05,4.1),(0,4.15)],METAL,1,12,(0,0,.13))
    b=new('signal'); b.lathe([(0,.0),(.24,.0),(.24,.32),(.15,.36)],METAL,3,14,(0,0,.14)); b.tube([(0,0,.1),(0,0,3.),(0,0,7.)],[.14,.12,.10],METAL,3,10); b.tube([(0,0,6.1),(-3.6,0,6.5),(-7.2,0,6.62)],[.1,.08,.055],METAL,3,8)
    def head(x,z):
        b.box((x,-.2,z),(.36,.26,1.08),PAINT,8,1); b.box((x,-.05,z),(.62,.03,1.36),PAINT,0,1)
        for i,k in enumerate(('sigR','sigY','sigG')):
            zz=z+.34-.34*i; n=14; b.add([(x+.142*math.cos(2*pi*q/n),-.342,zz+.142*math.sin(2*pi*q/n)) for q in range(n)],[(0,-1,0)]*n,[tuple(range(n))],EMIT,PAL[k]); V=[];N=[]
            for q in range(9): a=-.25*pi+1.5*pi*q/8; V+=[(x+.158*math.cos(a),-.33,zz+.158*math.sin(a)),(x+.158*math.cos(a),-.56,zz+.158*math.sin(a))]; N+=[(math.cos(a),0,math.sin(a))]*2
            b.add(V,N,[(2*j,2*j+1,2*j+3,2*j+2) for j in range(8)]+[(2*j+2,2*j+3,2*j+1,2*j) for j in range(8)],PAINT,0,1)
    head(-3.75,6.05); head(-6.75,6.05); head(0,3.4); b.box((0,-.28,2.45),(.46,.24,.46),PAINT,0,1); b.quad([(-.13,-.402,2.31),(.13,-.402,2.31),(.13,-.402,2.59),(-.13,-.402,2.59)],EMIT,PAL['pedW'],0,3)
    b=new('hydrant'); b.lathe([(0,0),(.17,0),(.17,.03),(.115,.045),(.105,.09),(.105,.46),(.125,.47),(.14,.51),(.14,.535),(.12,.54),(.115,.6),(.085,.67),(.035,.705),(.03,.78),(0,.78)],PAINT,30,18,(0,0,.15),1)
    for x,y in((-.11,0),(.11,0),(0,-.11)): b.tube([(x*.6,y*.6,.55),(x*1.7,y*1.7,.55)],.058,PAINT,30,10,1); b.tube([(x*1.7,y*1.7,.55),(x*1.95,y*1.95,.55)],.045,METAL,14,6)
    b=new('trash'); b.lathe([(.24,.05),(.29,.88),(.31,.92),(.34,.92),(.34,.96),(.31,1.02),(.16,1.10),(.13,1.06),(.0,.95)],PAINT,0,18,(0,0,.15),1); [b.tube([(.30*math.cos(a),.30*math.sin(a),.2),(.335*math.cos(a),.335*math.sin(a),1.06)],.012,PAINT,6,4,1) for a in np.arange(0,6.2,.35)]; [b.lathe([(r,z),(r+.012,z),(r+.012,z+.04),(r,z+.04)],PAINT,6,18,(0,0,.15),1) for z,r in((.08,.30),(.5,.33),(.88,.34))]
    b=new('news'); b.box((0,0,.22+.0),(.42,.38,.12),METAL,1); b.box((0,0,.75),(.5,.42,.95),PAINT,40,1); b.box((0,-.215,.92),(.40,.01,.42),PAINT,0,1); u=AT['pp0']; b.quad([(-.17,-.225,.74),(.17,-.225,.74),(.17,-.225,1.1),(-.17,-.225,1.1)],SIGN,0,0,1,((u[0],u[1]),(u[2],u[1]),(u[2],u[3]),(u[0],u[3]))); b.box((.0,-.23,.62),(.2,.03,.04),METAL,4)
    b=new('bin'); b.box((0,0,.72),(1.7,.95,1.0),PAINT,6,1); b.quad([(-.9,-.52,1.2),(.9,-.52,1.2),(.9,.5,1.42),(-.9,.5,1.42)],PAINT,0,1); b.box((0,.5,1.3),(1.8,.06,.24),PAINT,0,1); [b.box((s*.88,0,.9),(.08,.8,.1),METAL,1) for s in(1,-1)]; [b.tube([(x,y-.03,.2),(x,y+.03,.2)],.07,PAINT,0,6) for x in(-.7,.7) for y in(-.4,.4)]
    b=new('mail'); b.box((0,0,.72),(.52,.55,.86),PAINT,7,1); b.tube([(-.26,0,1.15),(.26,0,1.15)],.272,PAINT,7,16,1); b.box((0,-.28,1.18),(.36,.03,.08),METAL,4); [b.box((x,y,.22),(.05,.05,.16),METAL,1) for x in(-.2,.2) for y in(-.2,.2)]
    b=new('meter'); b.tube([(0,0,.15),(0,0,1.2)],.032,METAL,3,8); b.lathe([(0,1.05),(.08,1.08),(.095,1.2),(.085,1.36),(.0,1.42)],METAL,1,12,(0,0,.13)); b.quad([(-.045,-.098,1.32),(.045,-.098,1.32),(.045,-.098,1.40),(-.045,-.098,1.40)],EMIT,29)
    b=new('bench'); [b.box((0,-.2+i*.13,.6),(1.7,.10,.04),PAINT,15,1,3) for i in range(4)]; [b.box((0,.27+i*.03,.76+i*.14),(1.7,.035,.10),PAINT,15,1,3) for i in range(3)]; [b.tube([(s*.7,-.22,.15),(s*.7,-.2,.57),(s*.7,.24,.57),(s*.7,.36,1.1)],.03,METAL,1,6) for s in(1,-1)]; [b.tube([(s*.7,.25,.57),(s*.7,.3,.15)],.03,METAL,1,6) for s in(1,-1)]
    b=new('grate'); b.box((0,0,.156),(1.3,1.3,.02),METAL,14)
    b=new('manhole'); b.lathe([(.42,.006),(.42,.014),(.36,.014),(.36,.008),(0,.008)],METAL,14,24)
    b=new('stsign'); b.tube([(0,0,.15),(0,0,3.2)],.04,METAL,3,8); 
    for k,(nm,r,z) in enumerate((('st0',(0,1),3.0),('st1',(1,0),3.25))): g_=globals()['g']; sign(nm,(0,0,z),r,1.5,.32,True)
    sign('oneway',(0,-.05,2.5),(1,0),.9,.3)
    b=new('bus'); [b.tube([(x,y,.15),(x,y,2.6)],.045,METAL,1,8) for x in(-2,2) for y in(-.6,.75)]; b.box((0,.08,2.66),(4.5,1.7,.12),METAL,1); b.box((0,.05,2.58),(3.8,.12,.04),EMIT,17); b.box((-.1,.72,.62),(3.2,.4,.06),PAINT,15,1,3)
    for s in(1,-1): b.quad([(-2,.78,.4),(2,.78,.4),(2,.78,2.4),(-2,.78,2.4)][::s],GLASS)
    b.box((2.02,.1,1.4),(.14,1.25,1.95),METAL,1); sign('bill3',(2.10,.1,1.4),(0,1),1.05,1.75); sign('bill1',(1.94,.1,1.4),(0,-1),1.05,1.75)
    b=new('cone'); b.lathe([(.0,.03),(.2,.03),(.2,.0)],PAINT,0,12,(0,0,0),1); b.lathe([(.15,.03),(.095,.3),(.09,.3),(.065,.45),(.03,.7),(0,.7)],PAINT,13,12,(0,0,0),1); b.lathe([(.108,.27),(.075,.42)],EMIT,2,12)
    b=new('parcel'); b.box((0,0,.16),(.46,.34,.30),PAINT,15,1,4); b.box((0,0,.16),(.07,.345,.306),PAINT,10,1); b.quad([(-.2,-.175,.18),(-.05,-.175,.18),(-.05,-.175,.27),(-.2,-.175,.27)],PAINT,2,1)
    b=new('bar'); b.box((0,0,.03),(1.16,.30,.05),METAL,1); [b.box((s*.36,0,.115),(.42,.26,.11),EMIT,k) for s,k in((-1,PAL['nred']),(1,PAL['nblue']))]; b.box((0,0,.11),(.26,.24,.10),METAL,4)
    b=new('letter'); b.box((0,0,0),(.34,.02,.24),PAINT,PAL['cream'],1); b.box((0,-.012,.03),(.06,.01,.05),EMIT,PAL['nred'])
    # コーヒーの看板：柱の上に光る大きなカップ／手に持つカップ
    b=new('cupsign'); b.lathe([(.0,.0),(.30,.0),(.30,.05),(.05,.09),(.0,.09)],METAL,1,20,(0,0,.15)); b.tube([(0,0,.2),(0,0,2.34)],.045,METAL,1,10); b.lathe([(.0,2.32),(.27,2.32),(.31,2.36)],METAL,1,24); b.lathe([(.27,2.36),(.315,2.62)],EMIT,PAL['warm'],24); b.lathe([(.315,2.62),(.325,2.64),(.372,2.94),(.362,2.96)],PAINT,PAL['brown'],24); b.lathe([(.362,2.96),(.40,3.20)],EMIT,PAL['warm'],24); b.lathe([(.40,3.20),(.445,3.21),(.445,3.27),(.40,3.29),(.385,3.36),(.0,3.37)],PAINT,PAL['white'],24)
    b=new('cup'); b.lathe([(.0,.0),(.028,.0),(.031,.035)],PAINT,PAL['cream'],14); b.lathe([(.0325,.033),(.0365,.078)],PAINT,PAL['brown'],14); b.lathe([(.036,.078),(.039,.108)],PAINT,PAL['cream'],14); b.lathe([(.039,.106),(.043,.107),(.043,.116),(.038,.119),(.0,.119)],PAINT,PAL['white'],14)
    # 傘：原点＝にぎる所。8本の骨
    b=new('umb'); b.tube([(0,0,-.10),(0,0,.80)],.009,METAL,3,6); b.lathe([(.0,-.14),(.016,-.13),(.016,-.02),(.0,-.01)],PAINT,PAL['dark'],8)
    pr=[(.0,.80),(.20,.765),(.40,.68),(.56,.565)]
    for k in range(8):
        a0,a1=k*pi/4,(k+1)*pi/4
        for (r0,z0),(r1,z1) in zip(pr,pr[1:]):
            r0=max(r0,.004); b.quad([(r0*math.cos(a0),r0*math.sin(a0),z0),(r1*math.cos(a0),r1*math.sin(a0),z1),(r1*math.cos(a1),r1*math.sin(a1),z1),(r0*math.cos(a1),r0*math.sin(a1),z0)],PAINT,40)
        b.tube([(0,0,.50),(.36*math.cos(a0),.36*math.sin(a0),.695)],.004,METAL,3,4)
    b.tube([(0,0,.79),(0,0,.86)],.006,METAL,1,6)
    # ジャンプ台：手前が原点、+yへ5m進んで1.15m上がる
    b=new('ramp'); n=10
    for i in range(n): y=.25+i*.5; b.quad([(-1.45,y-.235,(y-.235)*.23+.02),(1.45,y-.235,(y-.235)*.23+.02),(1.45,y+.235,(y+.235)*.23+.02),(-1.45,y+.235,(y+.235)*.23+.02)],PAINT,15,i)
    for x in(-1.5,1.5): b.tube([(x,0,.05),(x,5,1.19)],.055,METAL,1,8); [b.tube([(x,y,.0),(x,y,y*.23)],.045,METAL,1,6) for y in(2.,3.5,4.95)]; b.tube([(x,2.,.06),(x,4.95,1.08)],.03,METAL,1,6); b.quad([(x-.05,.3,.15),(x+.05,.3,.15),(x+.05,4.9,1.21),(x-.05,4.9,1.21)],EMIT,PAL['nyel'])
    b.tube([(-1.5,4.95,.55),(1.5,4.95,.55)],.04,METAL,1,6); b.box((0,5.03,.95),(2.9,.04,.26),PAINT,13,1)
    for i in range(3):
        y=1.3+i*1.1; z=lambda q:q*.23+.035
        for m in(1,-1): b.quad([(0,y+.5,z(y+.5)),(0,y+.22,z(y+.22)),(m*.8,y-.18,z(y-.18)),(m*.8,y+.1,z(y+.1))][::m],EMIT,PAL['nyel'])
    for k in range(3): new(f'tree{k}'); tree(50+k,(6.6,7.6,5.8)[k])
    g=keep; return P
def tree(seed,h):
    from mathutils import Vector
    r=random.Random(seed); tips=[]
    def br(p,d,L,Rr,lv):
        pts=[p];rs=[Rr];q=Vector(p);dd=Vector(d).normalized(); n=(6,4,3)[lv]
        for i in range(n): dd=(dd+Vector((r.gauss(0,.13),r.gauss(0,.13),.05+(.03 if lv else 0)))).normalized(); q=q+dd*L/n; pts.append(tuple(q)); rs.append(Rr*(1-.55*(i+1)/n))
        g.tube(pts,rs,BARK,0,(9,5,3)[lv],0,1,False)
        if lv>=2: tips.extend(pts[1:]); return
        for k in range((7,6)[lv]):
            t=r.uniform(.45 if lv==0 else .3,1.); i=min(int(t*n),n); a=r.uniform(0,6.28); s=r.uniform(.55,1.05); ax=dd.orthogonal().normalized(); e=(dd*math.cos(s)+(ax*math.cos(a)+dd.cross(ax)*math.sin(a))*math.sin(s)); br(pts[i],(e.x,e.y,e.z*.8+.18),L*r.uniform(.42,.62),rs[i]*.62,lv+1)
    br((0,0,.12),(0,0,1),h*.62,.12,0)
    for k in range(1500):   # 葉の小枝：1枚に数枚の葉
        t=r.choice(tips); p=Vector(t)+Vector((r.gauss(0,.30),r.gauss(0,.30),r.gauss(0,.24))); u=Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,.5)-.5)).normalized(); w=u.cross(Vector((r.gauss(0,1),r.gauss(0,1),r.gauss(0,1)))).normalized(); s=r.uniform(.13,.24); n=(p-Vector((0,0,h*.72))).normalized(); n=(n+Vector((0,0,.4))).normalized()
        g.add([tuple(p-w*s*.5),tuple(p+w*s*.5),tuple(p+w*s*.5+u*s*1.3),tuple(p-w*s*.5+u*s*1.3)],[tuple(n)]*4,[(0,1,2,3)],LEAF,0,r.randrange(256),1,[(0,0),(1,0),(1,1),(0,1)])
def enc(a): return base64.b64encode(np.ascontiguousarray(a).tobytes()).decode()
def pack(P,N,A,U,I,C=None,scale=100.):
    big=(A[:,0]==WATER)|(np.abs(P).max(1)*scale>32700); P=np.clip(P*scale,-32767,32767); V=np.zeros(len(P),dtype=[('p','<i2',4),('n','i1',4),('a','u1',4),('u','<i2',2),('c','u1',4)]); V['p'][:,:3]=np.round(P); V['n'][:,:3]=np.round(N*127); V['a']=A; uu=np.where((A[:,0]==SIGN)[:,None],U*32000,U*200); V['u']=np.clip(np.round(uu),-32767,32767); V['c']=255 if C is None else C
    return dict(n=len(P),v=enc(V),i=enc(I.astype('<u4').ravel()),t=int(I.size))
def save(n,o):
    import gzip
    f=O+n+'.json'; z=gzip.compress(json.dumps(o,separators=(',',':'),default=float).encode(),9); json.dump([base64.b64encode(z).decode()],open(f,'w')); print(n,os.path.getsize(f)//1000,'KB')
if __name__=='__main__':
    import bpy
    city(); KEEP=alleys(); W=g.arr(); W=(*W[:4],W[4][KEEP]); PR=props(); print('街の頂点',len(W[0]),'三角',len(W[4]),'当たり',len(COL),'灯',len(LIGHT),{k:len(v) for k,v in PL.items()},{k:len(v.p) for k,v in PR.items()})
    np.savez(OUT+'web_world.npz',p=W[0],n=W[1],a=W[2],u=W[3],i=W[4]); json.dump(dict(light=LIGHT),open(OUT+'web_light.json','w'),default=float)
    C=None
    if os.path.exists(OUT+'web_bake.npz') : 
        c=np.load(OUT+'web_bake.npz')['c']
        if len(c)<len(W[0]) and len(c)==NEW0: c=np.concatenate([c,np.full((len(W[0])-NEW0,c.shape[1]),.12)]); print('新しい所はまだ焼いていない')
        if len(c)==len(W[0]): C=np.concatenate([np.clip(np.sqrt(np.clip(c[:,:3],0,4)/4)*255,0,255),np.full((len(c),1),255)],1).astype('u1')
        else: print('焼き付けが古い')
    # ブロックごとに分ける（見えない所を省くため）
    P,N,A,U,I=W; cen=P[I].mean(1); key=np.floor((cen[:,0]+168)/84).clip(0,3).astype(int)*8+np.floor((cen[:,1]+168)/84).clip(0,3).astype(int); far=(cen[:,1]<-EDGE-20); key[far]=77; gr=np.isin(A[I[:,0],0],[ROAD,WALK,CURB,WATER,GRASS]); key[gr]=99; key[gr&(I[:,0]>=NEW0)]=98; ch=[]
    for k in np.unique(key):
        t=I[key==k]; u,inv=np.unique(t,return_inverse=True); 
        if k in(77,99): pass
        ch.append(dict(k=int(k),s=100 if k not in(77,99) else 25,**pack(P[u],N[u],A[u],U[u],inv.reshape(-1,3),None if C is None else C[u],100. if k not in(77,99) else 25.)))
    out=dict(chunks=ch,props={k:pack(*v.arr(),scale=1000.) for k,v in PR.items()},place=PL,col=[[round(q,2) for q in c] for c in COL],lamps=LAMPS,yard=YARD,atlas=AT,rx=RX)
    save('world',out)
