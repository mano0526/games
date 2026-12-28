# 氷と 雪：なめらかな 式（距離の 場）から 形を 作る
from lib import *
from skimage.measure import marching_cubes
import fast_simplification as fs
reset();RG=np.random.default_rng(5)
def nz3(p,s,seed=0):
    r=np.random.default_rng(seed);W=r.normal(size=(7,3))*s;ph=r.random(7)*6.28;return sum(np.sin(p@W[i]+ph[i]) for i in range(7))/2.65
def smin(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def sdf(name,f,lo,hi,res,n,m,uv=.35,smooth=70):
    lo=np.array(lo,float);hi=np.array(hi,float);g=[np.arange(lo[i],hi[i]+res,res) for i in range(3)];P=np.stack(np.meshgrid(*g,indexing='ij'),-1);D=f(P.reshape(-1,3)).reshape(P.shape[:3]);v,t,_,_=marching_cubes(D,0,spacing=(res,)*3);v=v+lo;t=t[:,::-1]
    if len(t)>n:v,t=fs.simplify(v.astype('f4'),t.astype('i4'),1-n/len(t),agg=3)
    fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);e=.01;G=np.stack([f(v+np.array(x)*e)-f(v-np.array(x)*e) for x in((1,0,0),(0,1,0),(0,0,1))],1)
    if (fn*G[t[:,0]]).sum()<0:t=t[:,::-1]
    o=mesh(name,v,[tuple(int(i) for i in q) for q in t],m);boxuv(o,uv,seed=len(name));shade(o,smooth);return o
def slab(name,W,D,H,seed,m='ice',ncol=90,n=2600,tilt=0,mt=4,top=.012,taper=.35):# 上が 平らな 氷の かたまり
    r=np.random.default_rng(seed);k=9;A=np.sort(r.random(k)*math.tau);R_=r.uniform(.80,1.0,k)
    def f(p):
        t=np.clip(-p[:,2]/H,0,1);s=1-taper*t**1.4;x=p[:,0]/(W/2*s);y=p[:,1]/(D/2*s);d=-1e9
        a=np.stack([x*math.cos(q)+y*math.sin(q) for q in A],1)-R_;d=a.max(1);d=smin(-d*1.0,1e9*np.ones(len(p)),.001)*-1
        d=d*min(W,D)/2+.05*nz3(p,2.2,seed)+.02*nz3(p,7,seed+1);u=p[:,2]-top*nz3(p*np.array([1,1,0]),1.4,seed);b=-(p[:,2]+H*(1+.25*nz3(p*np.array([1,1,0]),2.,seed+3)));q=-smin(-smin(-d*1.,-u*1.,.10)*1.,1e9,.01)
        return np.maximum(np.maximum(d,u)+0*q,b)-.0+.0*q
    def g(p):# 角を まるく
        return f(p)
    o=sdf(name,g,(-W*.62,-D*.62,-H*1.5),(W*.62,D*.62,.2),max(W,D)/44,n,m);mod(o,'BEVEL',width=.03,segments=2,limit_method='ANGLE',angle_limit=.7);shade(o,55);put(name,o,mt=mt,ncol=ncol,nlo=.3);print(name,bb(o).max(0),bb(o).min(0));return o
slab('icA',2.6,2.2,.75,1);slab('icB',3.6,2.4,1.0,2);slab('icC',1.7,1.6,.55,3,ncol=60);slab('icD',2.0,1.7,.22,4,ncol=50,taper=.12)
# すべり台：長さ 7、はば 1.7（よこの ふちが 少し 高い）。まっすぐ 作って、置く時に かたむける
def slide(p):
    x=p[:,0]/3.5;y=p[:,1];rim=.20*np.exp(-((np.abs(y)-.92)/.16)**2);u=p[:,2]-rim-.02*nz3(p*np.array([1,1,0]),1.1,4);d=np.abs(y)-1.02-.05*nz3(p,1.8,8);e=np.abs(p[:,0])-3.5-.10*nz3(p,2.6,9);b=-(p[:,2]+.50+.09*nz3(p*np.array([1,1,0]),1.6,3)-.25*np.abs(y));return np.maximum(np.maximum(np.maximum(d,u),e),b)
o=sdf('icS',slide,(-3.8,-1.3,-1.1),(3.8,1.3,.5),.075,4200,'ice');v=[];f=[]
Y=[(-1.02,.02),(-.88,.17),(-.70,.02),(0,0),(.70,.02),(.88,.17),(1.02,.02)]
for x in(-3.5,3.5):v+=[(x,y,z) for y,z in Y]+[(x,1.0,-.4),(x,-1.0,-.4)]
for i in range(9):j=(i+1)%9;f.append((i,j,9+j,9+i)[::-1])
f+=[tuple(range(9)),tuple(range(17,8,-1))];put('icS',o,col=mesh('c',v,f),mt=4,nlo=.35)
# つらら：上 z=0 から たれる
def ici(name,W,D,L,n,seed,tri=2600):
    r=np.random.default_rng(seed);C=[(r.uniform(-W/2,W/2),r.uniform(-D/2,D/2),L*r.uniform(.35,1),r.uniform(.05,.13)) for _ in range(n)]
    def f(p):
        d=(p[:,2]/.12)**2+(p[:,0]/(W*.56))**4+(p[:,1]/(D*.7))**4;d=(np.sqrt(d)-1)*.12
        for x,y,l,q in C:t=np.clip(-p[:,2]/l,0,1);R=q*(1-t)**.8*(1+.13*np.sin(p[:,2]*17+x*9));k=np.hypot(p[:,0]-x-.03*np.sin(p[:,2]*3+x),p[:,1]-y)-R;k=np.maximum(np.maximum(k,-(p[:,2]+l)),p[:,2]+.02);d=smin(d,k,.09)
        return d
    o=sdf(name,f,(-W*.7,-D*.9,-L*1.05),(W*.7,D*.9,.2),.035,tri,'ice',uv=.6);put(name,o,mt=4,ncol=30,nlo=.3)
ici('ilA',2.2,.6,1.7,15,3);ici('ilB',1.1,.5,2.4,8,4,1800)
# 凍った 滝：手前 −y。まん中 0、はば 5、高さ 7
def fall(p):
    d=(p[:,1]-.9)+.0*p[:,0];x=p[:,0];z=p[:,2];w=np.abs(x)-2.5-.25*np.sin(z*1.1+1)
    d=-(p[:,1]*0)+0;b=np.full(len(p),9.)
    for i,(cx,cy,R_) in enumerate([(-2.1,.5,.45),(-1.45,.2,.55),(-.75,.05,.52),(-.05,-.10,.62),(.70,.0,.50),(1.35,.25,.58),(2.05,.5,.42),(-1.1,.55,.7),(.4,.5,.8)]):
        q=np.hypot(x-cx-.12*np.sin(z*.8+i*2),p[:,1]-cy-.10*np.sin(z*1.3+i));rr=R_*(1+.16*np.sin(z*2.1+i*1.7)+.06*np.sin(z*6.3+i));b=smin(b,q-rr,.16)
    b=b+.035*nz3(p*np.array([2.5,2.5,.5]),3.,5);return np.maximum(np.maximum(b,z-3.5+.2*np.sin(x*2)),-z-3.5+.25*np.sin(x*3+1))
o=sdf('icF',fall,(-3,-1.2,-3.9),(3,1.6,3.9),.085,6500,'ice',uv=.22);put('icF',o,mt=4,ncol=260,nlo=.25)
# 雪の 吹きだまり（のれる。上が 丸い 山）
def drift(name,W,D,H,seed,n=1800):
    def f(p):
        h=H*np.clip(1-(p[:,0]/(W/2))**2-(p[:,1]/(D/2))**2,-1,1);return (p[:,2]-h*(1+.10*nz3(p*np.array([1,1,0]),1.3,seed)))*.6
    g=lambda p:np.maximum(f(p),-(p[:,2]+.12));o=sdf(name,g,(-W*.55,-D*.55,-.2),(W*.55,D*.55,H*1.7),max(W,D)/50,n,'snow',uv=.3);put(name,o,mt=5,ncol=90,nlo=.35)
drift('snA',3.0,2.4,.34,2);drift('snB',5.0,3.4,.42,3)
# 氷の 柱（ふとい つらら＋下から）。まん中 0、高さ 5
def pil(p):
    z=p[:,2]/2.5;r=.34+.55*np.abs(z)**2.2;a=np.arctan2(p[:,1],p[:,0]);return (np.hypot(p[:,0],p[:,1])-r*(1+.10*np.sin(a*5+z*2)+.05*np.sin(a*9))-.03*nz3(p,3,2))*.8
o=sdf('icP',lambda p:np.maximum(pil(p),np.abs(p[:,2])-2.5),(-1.2,-1.2,-2.6),(1.2,1.2,2.6),.06,2600,'ice',uv=.35);put('icP',o,mt=4,ncol=100,nlo=.3)
save('ice')
