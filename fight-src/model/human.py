"""MakeHuman（CC0）の人体から、ゲーム用の体・骨・ズボン・帯などを作る。 使い方: python3 model/human.py MakeHumanのdataフォルダ
   出力 model/out/*.npz（中間）。つづけて model/pack.py で 1つの .bin にまとめる"""
import sys,os,json,numpy as np
D=sys.argv[1] if len(sys.argv)>1 else '/home/user/makehumancommunity/makehuman/makehuman/data'
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out');os.makedirs(OUT,exist_ok=True)
def load_obj():
    v=[];uv=[];f=[];g='';gs=[]
    for l in open(D+'/3dobjs/base.obj'):
        if l.startswith('v '):v.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('vt '):uv.append([float(x) for x in l.split()[1:3]])
        elif l.startswith('g '):g=l.split()[1]
        elif l.startswith('f '):f.append([[int(y) for y in x.split('/')[:2]] for x in l.split()[1:]]);gs.append(g)
    return np.array(v),np.array(uv),f,gs
V0,UV,F,GS=load_obj()
def target(p,k,V):
    for l in open(D+'/targets/'+p+'.target'):
        if l[0]=='#' or not l.strip():continue
        a=l.split();V[int(a[0])]+=k*np.array([float(x) for x in a[1:4]])
def morph(ts):
    V=V0.copy()
    for p,k in ts:target(p,k,V)
    return V
SK=json.load(open(D+'/rigs/default.mhskel'));WT=json.load(open(D+'/rigs/default_weights.mhw'))['weights']
# 163本の骨を ゲーム用の 53本に まとめる：[名前, 親, MakeHumanの骨（根もとの位置に使う）]
BN=[('Hips',None,'root'),('Spine','Hips','spine04'),('Spine1','Spine','spine03'),('Spine2','Spine1','spine02'),('Neck','Spine2','neck01'),('Head','Neck','head')]
for s,l in(('Left','L'),('Right','R')):
    BN+=[(s+'Shoulder','Spine2','clavicle.'+l),(s+'Arm',s+'Shoulder','upperarm01.'+l),(s+'ForeArm',s+'Arm','lowerarm01.'+l),(s+'Hand',s+'ForeArm','wrist.'+l)]
    for i,n in enumerate(('Thumb','Index','Middle','Ring','Pinky')):
        for j in(1,2,3):BN.append((f'{s}Hand{n}{j}',s+'Hand' if j==1 else f'{s}Hand{n}{j-1}',f'finger{i+1}-{j}.{l}'))
    BN+=[(s+'UpLeg','Hips','upperleg01.'+l),(s+'Leg',s+'UpLeg','lowerleg01.'+l),(s+'Foot',s+'Leg','foot.'+l),(s+'ToeBase',s+'Foot','toe2-1.'+l)]
IDX={b[0]:i for i,b in enumerate(BN)};M2={b[2]:i for i,b in enumerate(BN)}
def near(n):
    if n.startswith('toe'):return M2['toe2-1.'+n[-1]]
    while n and n not in M2:n=SK['bones'][n]['parent']
    return M2[n] if n else 0
W=np.zeros((len(V0),len(BN)))
for n,a in WT.items():
    j=near(n)
    for i,w in a:W[i,j]+=w
W/=np.maximum(W.sum(1,keepdims=True),1e-9)
def joints(V):return np.array([V[SK['joints'][SK['bones'][b[2]]['head']]].mean(0) for b in BN])
def normals(V,T):
    n=np.zeros_like(V);a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]];fn=np.cross(b-a,c-a)
    for k in range(3):np.add.at(n,T[:,k],fn)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9)
def tris(groups,keep=None):
    t=[];u=[]
    for f,g in zip(F,GS):
        if g not in groups:continue
        i=[x[0]-1 for x in f]
        if keep is not None and not all(keep[j] for j in i):continue
        w=[x[1]-1 for x in f]
        for k in range(1,len(f)-1):t.append((i[0],i[k],i[k+1]));u.append((w[0],w[k],w[k+1]))
    return np.array(t),np.array(u)
def compact(V,T,*attr):
    u,inv=np.unique(T,return_inverse=True);return(V[u],inv.reshape(-1,3))+tuple(a[u] for a in attr)+(u,)
def subdiv(V,T,*attr):
    e={};V=list(V);A=[list(a) for a in attr];N=[]
    def mid(a,b):
        k=(min(a,b),max(a,b))
        if k not in e:
            e[k]=len(V);V.append((V[a]+V[b])/2)
            for x in A:x.append((x[a]+x[b])/2)
        return e[k]
    for a,b,c in T:
        ab,bc,ca=mid(a,b),mid(b,c),mid(c,a);N+=[(a,ab,ca),(ab,b,bc),(ca,bc,c),(ab,bc,ca)]
    return(np.array(V),np.array(N))+tuple(np.array(x) for x in A)
def smooth(V,T,it=1,k=.5,mask=None):
    nb=[set() for _ in V]
    for a,b,c in T:nb[a]|={b,c};nb[b]|={a,c};nb[c]|={a,b}
    for _ in range(it):
        U=np.array([V[list(n)].mean(0) if n else V[i] for i,n in enumerate(nb)]);d=(U-V)*k
        if mask is not None:d*=mask[:,None]
        V=V+d
    return V
def noise3(P,f,seed=0):
    P=P*f;i=np.floor(P).astype(int);t=P-i;t=t*t*(3-2*t);r=0
    def h(q):
        x=(q[:,0]*73856093)^(q[:,1]*19349663)^(q[:,2]*83492791)^(seed*2654435)
        return np.abs(np.sin((x%100003)*12.9898)*43758.5453)%1
    for dx in(0,1):
        for dy in(0,1):
            for dz in(0,1):r=r+h(i+[dx,dy,dz])*np.where(dx,t[:,0],1-t[:,0])*np.where(dy,t[:,1],1-t[:,1])*np.where(dz,t[:,2],1-t[:,2])
    return r
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
U='macrodetails/'
MALE=lambda race:[(U+'universal-male-young-maxmuscle-averageweight',.8),(U+'universal-male-young-averagemuscle-averageweight',.2),(U+race+'-male-young',1),(U+'proportions/male-young-maxmuscle-averageweight-idealproportions',.7)]
def finish(V):
    """デシメートル → m。足もとを0に"""
    b=np.unique(tris(['body'])[0]);y=V[b,1].min();return lambda P:(P-[0,y,0])*.1
