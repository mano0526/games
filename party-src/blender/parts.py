# 小物の部品（さばく・雲の島・遊園地）
from base import *
def putter(x,y,z,a,s,c):
    M=Matrix.Translation(P(x,y,z))@Matrix.Rotation(a,4,'Z')@Matrix.Scale(s,4)
    def put(me,m,loc=(0,0,0),rot=(0,0,0),bv=0,th=0):
        q=obj('o',me,c,m);q.matrix_world=M@Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4()
        if th:k=q.modifiers.new('s','SOLIDIFY');k.thickness=th;k.offset=0
        if bv:bev(q,bv)
        return q
    return put
def torus(R0,r,n=48,k=10):return mesh('to',[((R0+r*math.cos(b))*math.cos(a),(R0+r*math.cos(b))*math.sin(a),r*math.sin(b)) for a in np.arange(n)/n*6.283 for b in np.arange(k)/k*6.283],[(i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+(j+1)%k,i*k+(j+1)%k) for i in range(n) for j in range(k)])
def ball(r,n=40,sq=1.):return lathe([(r*math.sin(t)+.0001,-r*math.cos(t)*sq) for t in np.linspace(0,math.pi,n//2)],n)
def glow(n,c,s=2.2):return mat(n,lambda t:{'Base Color':srgb(c),'Roughness':.25,'Emission Color':srgb(c),'Emission Strength':s})
def stripes(prof,n,cols,c,put,k=2,**kw):   # たて しまの 回した面（テント・気球）
    v=[];f=[];mi=[];N_=n*k
    for r,h in prof:v+=[(math.cos(a)*r*(1+kw.get('pl',0)*abs(math.sin(a*n/2))),math.sin(a)*r*(1+kw.get('pl',0)*abs(math.sin(a*n/2))),h) for a in np.arange(N_)/N_*6.283]
    for i in range(len(prof)-1):
        for j in range(N_):q=(j+1)%N_;f.append((i*N_+j,i*N_+q,(i+1)*N_+q,(i+1)*N_+j));mi.append((j//k)%len(cols))
    ms=[mat('st'+q,lambda t,q=q:{'Base Color':t.mix(t.m('MULTIPLY',t.noise(3,4),.22),srgb(q),t.hsv(srgb(q),.5,1.1,.65)),'Roughness':.72,'Normal':bump(t,t.noise(1.6,3),.25,.12)}) for q in cols];return put(mesh('st',v,f,None,True,mi),ms)
def column(put,h,r,m,x=0,y=0,z=0,br=0,seed=0):   # 古い 柱（たてみぞ。br＝折れ）
    K=48;v=[];f=[];hs=[0,h*.5,h] if not br else [0,h*.5,h*br];R_=np.random.RandomState(seed)
    for i,q in enumerate(hs):v+=[(math.cos(a)*r*(1-.10*q/h)*(1-.07*(j%4==0)),math.sin(a)*r*(1-.10*q/h)*(1-.07*(j%4==0)),q+(R_.uniform(-.25,.25) if br and i==2 else 0)) for j,a in enumerate(np.arange(K)/K*6.283)]
    for i in range(2):f+=[(i*K+j,i*K+(j+1)%K,(i+1)*K+(j+1)%K,(i+1)*K+j) for j in range(K)]
    f.append(tuple(range(2*K,3*K)));put(mesh('cl',v,f,None,False),m,(x,y,z));put(boxm(r*2.7,r*2.7,.28,-.1),m,(x,y,z),bv=.05);put(lathe([(r*1.25,.15),(r*1.3,.3),(r*1.05,.45)],28),m,(x,y,z))
    if not br:put(lathe([(r*.92,h-.3),(r*1.3,h),(r*1.3,h+.1)],28),m,(x,y,z));put(boxm(r*2.8,r*2.8,.25,h+.08),m,(x,y,z),bv=.05)
