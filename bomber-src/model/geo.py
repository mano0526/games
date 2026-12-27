# キャラ・道具の 形を つくる 部品（numpy だけ）。前＝+z、上＝+y、キャラの左＝+x
import numpy as np,json,struct
from skimage.measure import marching_cubes
PI=np.pi
def nz(v):return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def hexc(h):h=h.lstrip('#');c=np.array([int(h[i:i+2],16) for i in(0,2,4)])/255.;return c
def sm(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def vnorm(v,f):
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]];n=np.cross(b-a,c-a);o=np.zeros_like(v)
    for k in range(3):np.add.at(o,f[:,k],n)
    return nz(o)
def grid(P,wrapu=False,flip=False):# P[n,m,3]
    n,m=P.shape[:2];i=np.arange(n*m).reshape(n,m);
    if wrapu:i=np.concatenate([i,i[:,:1]],1)
    q=[i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]];f=np.concatenate([np.stack([q[0],q[1],q[2]],-1).reshape(-1,3),np.stack([q[0],q[2],q[3]],-1).reshape(-1,3)])
    return f[:,::-1] if flip else f
def bez(pts,n):
    """なめらかに 通る線（Catmull-Rom）"""
    p=np.asarray(pts,float);p=np.concatenate([[2*p[0]-p[1]],p,[2*p[-1]-p[-2]]]);k=len(p)-3;t=np.linspace(0,k,n);i=np.minimum(t.astype(int),k-1);u=(t-i)[:,None];a,b,c,d=p[i],p[i+1],p[i+2],p[i+3]
    return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3)
def lin(v,n):v=np.asarray(v,float);return np.interp(np.linspace(0,1,n),np.linspace(0,1,len(v)),v)
def smo(v,n):# 数の列を なめらかに
    v=np.asarray(v,float);return bez(np.stack([v,v*0,v*0],1),n)[:,0]
def loft(path,A,B=None,up=(0,0,1),n=18,m=14,e=1.,flat=0.,cap=True):
    """道に そった 管。A=横の太さ B=縦(up向き)の太さ e=断面の角ばり flat=内側を 平らに"""
    p=bez(path,n) if len(path)!=n else np.asarray(path,float);A=smo(A,n) if len(np.atleast_1d(A))!=n else np.asarray(A,float);B=A if B is None else(smo(B,n) if len(np.atleast_1d(B))!=n else np.asarray(B,float))
    T=nz(np.gradient(p,axis=0));U=np.asarray(up,float);U=np.broadcast_to(U,p.shape);U=nz(U-T*(U*T).sum(1,keepdims=True));S=np.cross(U,T)
    a=np.arange(m)/m*2*PI;c,s=np.cos(a),np.sin(a);c=np.sign(c)*np.abs(c)**e;s=np.sign(s)*np.abs(s)**e;s=np.where(s<0,s*(1-flat),s)
    P=p[:,None]+S[:,None]*(A[:,None]*c)[...,None]+U[:,None]*(B[:,None]*s)[...,None];f=grid(P,True);v=P.reshape(-1,3)
    if cap:
        k=len(v);v=np.concatenate([v,p[:1],p[-1:]]);i=np.arange(m);j=(i+1)%m;f=np.concatenate([f,np.stack([i*0+k,i,j],1),np.stack([i*0+k+1,(n-1)*m+j,(n-1)*m+i],1)])
    t=np.repeat(np.linspace(0,1,n),m);t=np.concatenate([t,[0,1]]) if cap else t;g=vnorm(v,f);o=np.repeat(p,m,0);k=len(o)
    if (g[:k]*(v[:k]-o)).sum()<0:f=f[:,::-1];g=-g
    return dict(v=v,f=f,n=g,t=t)
def ell(c,r,n=20,m=26,rot=None,y0=-1,y1=1):
    th=np.linspace(np.arcsin(y0),np.arcsin(y1),n);ph=np.arange(m)/m*2*PI;x=np.cos(th)[:,None]*np.sin(ph);z=np.cos(th)[:,None]*np.cos(ph);y=np.sin(th)[:,None]*np.ones(m);u=np.stack([x,y,z],-1);r=np.broadcast_to(r,3);P=u*r;f=grid(P,True,True);v=P.reshape(-1,3);g=nz(u.reshape(-1,3)/r)
    if rot is not None:v=v@rot.T;g=g@rot.T
    return dict(v=v+np.asarray(c),f=f,n=g,t=(u[...,1].reshape(-1)+1)/2)
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax],float)
# ---- 距離の式（なめらかに つながる 形） ----
def smin(a,b,k):h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def sE(p,c,r):r=np.broadcast_to(np.asarray(r,float),3);q=(p-c)/r;k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/r,axis=-1);return k0*(k0-1)/np.maximum(k1,1e-9)
def sC(p,a,b,r0,r1=None):
    a,b=np.asarray(a,float),np.asarray(b,float);r1=r0 if r1 is None else r1;d=b-a;h=np.clip(((p-a)@d)/(d@d),0,1);return np.linalg.norm(p-a-h[...,None]*d,axis=-1)-(r0+(r1-r0)*h)
def sB(p,c,h,r=.0):q=np.abs(p-np.asarray(c))-np.asarray(h)+r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def sdf(fn,lo,hi,res=.011,dec=None):
    lo,hi=np.asarray(lo,float),np.asarray(hi,float);n=np.ceil((hi-lo)/res).astype(int)+1;ax=[lo[k]+np.arange(n[k])*res for k in range(3)];g=np.stack(np.meshgrid(*ax,indexing='ij'),-1);d=fn(g);v,f,_,_=marching_cubes(d,0,spacing=(res,)*3);v=v+lo
    e=1e-3;gr=np.stack([fn(v+np.eye(3)[k]*e)-fn(v-np.eye(3)[k]*e) for k in range(3)],-1)
    for _ in range(3):v=v-nz(gr)*fn(v)[:,None]*.8
    f=f[:,::-1];nr=nz(gr)
    if dec:
        import fast_simplification as fs
        v2,f2=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_reduction=1-dec);v=v2.astype(float);f=f2
        for _ in range(2):
            gr=np.stack([fn(v+np.eye(3)[k]*e)-fn(v-np.eye(3)[k]*e) for k in range(3)],-1);v=v-nz(gr)*fn(v)[:,None]*.8
        nr=nz(gr)
    a=vnorm(v,f)
    if (a*nr).sum(1).mean()<0:f=f[:,::-1]
    return dict(v=v,f=f,n=nr,t=np.zeros(len(v)))
def mirror(p):q=dict(p);q['v']=p['v']*[-1,1,1];q['n']=p['n']*[-1,1,1];q['f']=p['f'][:,::-1];return q
def xf(p,R=None,T=(0,0,0),s=1):
    q=dict(p);v=p['v']*s;n=p['n']
    if R is not None:v=v@R.T;n=n@R.T
    q['v']=v+np.asarray(T);q['n']=n;return q
def lite(v,f,att,frac,mn=60):
    """面を へらす。ほかの値は いちばん近い 元の点から"""
    if len(f)*frac<mn:frac=min(1,mn/len(f))
    if frac>.95:return v,f,att
    import fast_simplification as fs
    from scipy.spatial import cKDTree
    # 同じ場所の 点を まとめてから
    k=np.round(v*2e4).astype(np.int64);_,u,inv=np.unique(k,axis=0,return_index=True,return_inverse=True);g=inv.ravel()[f];g=g[(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2])]
    v2,f2=fs.simplify(v[u].astype(np.float32),g.astype(np.int32),target_reduction=1-frac,agg=3);i=cKDTree(v).query(v2)[1];return v2.astype(float),f2,[a[i] for a in att]
# ---- 書き出し ----
class Pack:
    """1つの .bin に まとめる：頭に json の長さ、json、中身"""
    def __init__(s):s.h={};s.b=[];s.o=0
    def add(s,name,**arr):
        e={}
        for k,(a,ty) in arr.items():
            a=np.asarray(a);t={'f':np.float32,'H':np.uint16,'I':np.uint32,'B':np.uint8,'h':np.int16}[ty];b=a.astype(t).tobytes();b+=b'\0'*(-len(b)%4);e[k]=[ty,s.o,int(a.size),int(a.shape[1]) if a.ndim>1 else 1];s.b.append(b);s.o+=len(b)
        s.h[name]=e
    def write(s,p,meta=None):
        s.h['_']=meta or {};j=json.dumps(s.h,separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(p,'wb').write(struct.pack('<I',len(j))+j+b''.join(s.b))
