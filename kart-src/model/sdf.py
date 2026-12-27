# 距離の式で 形を つくる 道具（なめらかな おもちゃの形・法線と 陰が 正確）
import numpy as np,json,struct,gzip,os
from skimage.measure import marching_cubes
import fast_simplification as fs
V=lambda *a:np.array(a,float)
ln=lambda v:np.sqrt((v*v).sum(-1))
def sph(c,r): c=V(*c);return lambda p:ln(p-c)-r
def ell(c,r):
    c=V(*c);r=V(*r)
    def f(p): q=(p-c)/r;k0=ln(q);k1=ln(q/r);return k0*(k0-1)/np.maximum(k1,1e-6)
    return f
def cap(a,b,ra,rb=None):# 太さの変わる 棒
    a,b=V(*a),V(*b);rb=ra if rb is None else rb;d=b-a;L=(d@d)
    def f(p): h=np.clip(((p-a)@d)/L,0,1);return ln(p-a-h[...,None]*d)-(ra+(rb-ra)*h)
    return f
def box(c,s,r=.02,R=None):
    c=V(*c);s=V(*s)/2-r;R=None if R is None else np.asarray(R).T
    def f(p):
        q=p-c;q=q if R is None else q@R.T;q=np.abs(q)-s;return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
    return f
def cyl(a,b,r,rd=.01):
    a,b=V(*a),V(*b);d=b-a;L=np.sqrt(d@d);d=d/L
    def f(p): t=(p-a)@d;e=ln(p-a-t[...,None]*d);q=np.stack([e-r+rd,np.abs(t-L/2)-L/2+rd],-1);return ln(np.maximum(q,0))+np.minimum(q.max(-1),0)-rd
    return f
def tor(c,ax,R,r,flat=1):
    c=V(*c);ax=V(*ax);ax/=ln(ax)
    def f(p): t=(p-c)@ax;e=ln(p-c-t[...,None]*ax)-R;return np.sqrt(e*e+(t/flat)**2)-r
    return f
def lock(a,b,c,r0,r1=.004,fl=1.,up=None,bulge=.35,n=14):# 髪の束：まがった 先細り。fl<1 で 平たい
    a,b,c=V(*a),V(*b),V(*c);t=np.linspace(0,1,n);P=((1-t)**2)[:,None]*a+(2*t*(1-t))[:,None]*b+(t*t)[:,None]*c;R=(r0*(1-t)**.8+r1)*(1+bulge*np.sin(np.pi*np.minimum(1,t*1.5)));up_=None if up is None else V(*up)
    lo=P.min(0)-r0*1.6;hi=P.max(0)+r0*1.6
    def f(p):
        o=np.full(p.shape[0],1.);far=np.maximum(np.maximum(lo-p,p-hi),0);fd=ln(far);k=fd<.06;o[:]=fd+.03
        if not k.any(): return o
        q=p[k];m=np.full(len(q),9.)
        for i in range(n-1):
            d=P[i+1]-P[i];h=np.clip((q-P[i])@d/(d@d),0,1);w=q-P[i]-h[:,None]*d;rr=R[i]+(R[i+1]-R[i])*h
            if up_ is not None and fl<1:
                T_=d/np.sqrt(d@d);nn=up_-(up_@T_)*T_;nn/=np.sqrt(nn@nn)+1e-9;s=w@nn;w=w+(s/fl-s)[:,None]*nn;e=(ln(w)-rr)*(fl*.5+.5)
            else: e=ln(w)-rr
            m=np.minimum(m,e)
        o[k]=m;return o
    return f
def sm(a,b,k): h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def U(*f,k=0):
    def g(p):
        o=f[0](p)
        for x in f[1:]: o=sm(o,x(p),k) if k else np.minimum(o,x(p))
        return o
    return g
def I(a,b,k=0): return lambda p:-sm(-a(p),-b(p),k) if k else np.maximum(a(p),b(p))
def S(a,b,k=0): return lambda p:-sm(-a(p),b(p),k) if k else np.maximum(a(p),-b(p))
def off(a,d): return lambda p:a(p)-d
def shell(a,t): return lambda p:np.abs(a(p))-t
def mir(f): return lambda p:f(np.stack([np.abs(p[...,0]),p[...,1],p[...,2]],-1))
def fx(f): return lambda p:f(p*V(-1,1,1))
def half(n,d): n=V(*n);n=n/ln(n);return lambda p:p@n-d
def disp(f,g): return lambda p:f(p)+g(p)
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def at(f,c,R=np.eye(3),s=1.): c=V(*c);return lambda p:f((p-c)@R/s)*s
def loft(sec,ax=2,k=2.6,cy=0):# 断面 [(位置, 中心y, 半はば, 半高さ上, 半高さ下)] を なめらかに つなぐ（超だ円）
    sec=np.array(sec,float);from scipy.interpolate import PchipInterpolator as PI;I_=[PI(sec[:,0],sec[:,j]) for j in range(1,5)];z0,z1=sec[0,0],sec[-1,0]
    def f(p):
        z=p[...,2];zz=np.clip(z,z0,z1);cy,w,hu,hd=[i(zz) for i in I_];w=np.maximum(w,.004);y=p[...,1]-cy;h=np.maximum(np.where(y>0,hu,hd),.004);e=(np.abs(p[...,0]/w)**k+np.abs(y/h)**k)**(1/k);d=(e-1)*np.minimum(w,h)*.9;dz=np.maximum(z0-z,z-z1);return np.where(dz>0,np.sqrt(np.maximum(d,0)**2+dz**2),np.maximum(d,dz*1.0))
    return f
# ---- 面にする
def surf(f,lo,hi,h,tri,smooth=True):
    lo=V(*lo)-2*h;hi=V(*hi)+2*h;n=np.ceil((hi-lo)/h).astype(int)+1;X=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*h for i in range(3)],indexing='ij'),-1).reshape(-1,3);d=np.concatenate([f(X[i:i+400000]) for i in range(0,len(X),400000)]).reshape(n)
    if d.min()>0 or d.max()<0: raise ValueError('形が ない')
    v,t,_,_=marching_cubes(d,0,spacing=(h,)*3);v=v+lo;t=t[:,::-1]
    if len(t)>tri: v,t=fs.simplify(v.astype(np.float32),t.astype(np.int32),target_reduction=1-tri/len(t),agg=4);v=v.astype(float)
    for _ in range(3): g=grad(f,v,h*.3);v=v-np.clip(f(v),-h,h)[:,None]*g*.8
    nrm=grad(f,v,h*.55)
    a=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (np.einsum('ij,ij->i',a,nrm[t].mean(1))<0).mean()>.5: t=t[:,::-1]
    ar=ln(a);t=t[ar>1e-10];return v,nrm,t
def grad(f,v,e): g=np.stack([f(v+V(*(np.eye(3)[i]*e)))-f(v-V(*(np.eye(3)[i]*e))) for i in range(3)],-1);return g/(ln(g)[:,None]+1e-9)
def ao(fall,v,n,sc=1.):
    o=np.zeros(len(v));w=1.
    for i,d in enumerate((.02,.05,.10,.18,.30)): x=np.minimum(fall(v+n*(d*sc)[...,None] if np.ndim(d) else v+n*d*sc),d*sc);o+=w*(d*sc-x)/(d*sc);w*=.75
    return np.clip(1-o/3.05*1.15,.05,1)
def seg(p,a,b): a,b=V(*a),V(*b);d=b-a;h=np.clip((p-a)@d/(d@d+1e-9),0,1);return ln(p-a-h[:,None]*d)
def write(path,meta,meshes):# meshes: [{name,v,n,t,c(rgba),ao,uv?,si?,sw?,lod?}]
    bl=[];off_=0;H=dict(meta);H['m']=[]
    def add(a):
        nonlocal off_
        b=a.tobytes();p=(-off_)%4;bl.append(b'\0'*p+b);o=off_+p;off_=o+len(b);return [o,len(b)]
    for m in meshes:
        v=m['v'];lo,hi=v.min(0),v.max(0);e={'k':m['name'],'n':len(v),'lo':lo.tolist(),'hi':hi.tolist(),'x':m.get('x',{})}
        q=np.round((v-lo)/(hi-lo+1e-9)*65535).astype(np.uint16);e['p']=add(np.c_[q,np.zeros(len(v),np.uint16)].astype(np.uint16));e['nr']=add(np.c_[np.round(m['n']*127),np.zeros(len(v))].astype(np.int8));e['c']=add(np.clip(m['c']*255,0,255).astype(np.uint8));e['ao']=add(np.c_[np.clip(m['ao']*255,0,255),np.zeros((len(v),3))].astype(np.uint8))
        if m.get('uv') is not None: e['uv']=add(m['uv'].astype(np.float32))
        if m.get('si') is not None: e['si']=add(m['si'].astype(np.uint8));e['sw']=add(m['sw'].astype(np.uint8))
        e['i']=[add((t.astype(np.uint32) if len(v)>65535 else t.astype(np.uint16)).ravel()) for t in m['t']];e['w']=int(len(v)>65535);H['m'].append(e)
    j=json.dumps(H,separators=(',',':')).encode();j+=b' '*((-len(j))%4);r=struct.pack('<4sI',b'KMDL',len(j))+j+b''.join(bl);open(path,'wb').write(gzip.compress(r,8));return len(r)
def paint(v,n,t,fn,mt,extra=None):
    """色の 境目で 面を 切る（境目が まっすぐに 出る）。fn(v,n)→色 か 色、mt→番号 か 関数。もどり値 v,n,t,色(4),もとの点"""
    V_=v;N_=n
    def ev(p,q):
        q=q/(ln(q)[:,None]+1e-9);c=np.asarray(fn(p,q),float) if callable(fn) else np.tile(np.asarray(fn,float),(len(p),1));m=np.asarray(mt(p,q),float) if callable(mt) else np.full(len(p),float(mt));return np.c_[np.broadcast_to(c,(len(p),3)),m/8.]
    if not callable(fn) and not callable(mt): return v,n,t,ev(v,n),np.arange(len(v))
    key=lambda c:np.round(c*4095).astype(np.int64)@np.array([1,5003,5003**2,5003**3])
    src=np.arange(len(v))
    def split(t,mk,pos):# mk: 辺ごとの 切る印（辞書 引き）
        nonlocal v,n,src
        a=np.minimum(t,np.roll(t,-1,1)).astype(np.int64);b=np.maximum(t,np.roll(t,-1,1)).astype(np.int64);K=a*(len(v)+1)+b;uk,iv=np.unique(K,return_inverse=True);iv=iv.reshape(K.shape);A=uk//(len(v)+1);B=uk%(len(v)+1);on,p,q=mk(A,B)
        ix=np.full(len(uk),-1);ix[on]=len(v)+np.arange(on.sum());v=np.concatenate([v,p[on]]);n=np.concatenate([n,q[on]]);src=np.concatenate([src,src[A[on]]]);e=ix[iv];cnt=(e>=0).sum(1);o=[t[cnt==0]]
        for r in range(3):
            T=np.roll(t,-r,1);E=np.roll(e,-r,1);k=(cnt==1)&(E[:,0]>=0);o+=[np.c_[T[k,0],E[k,0],T[k,2]],np.c_[E[k,0],T[k,1],T[k,2]]];k=(cnt==2)&(E[:,0]>=0)&(E[:,1]>=0);o+=[np.c_[E[k,0],T[k,1],E[k,1]],np.c_[T[k,0],E[k,0],E[k,1]],np.c_[T[k,0],E[k,1],T[k,2]]]
        k=cnt==3;o+=[np.c_[t[k,0],e[k,0],e[k,2]],np.c_[e[k,0],t[k,1],e[k,1]],np.c_[e[k,2],e[k,1],t[k,2]],np.c_[e[k,0],e[k,1],e[k,2]]];return np.concatenate(o)
    for it in range(2):# 細い 線を 見のがさない ための 先わり
        def mk(A,B):
            P=[];ka,kb=key(ev(v[A],n[A])),key(ev(v[B],n[B]));on=np.zeros(len(A),bool);L=ln(v[A]-v[B]);bp=(v[A]+v[B])/2
            for u in(.2,.35,.5,.65,.8):
                p=v[A]*(1-u)+v[B]*u;k=key(ev(p,n[A]*(1-u)+n[B]*u));h=(k!=ka)&(k!=kb)&~on&(L>.012)|((ka==kb)&(k!=ka)&~on&(L>.012));bp[h]=p[h];on|=h
            return on,bp,(n[A]+n[B])/2
        t=split(t,mk,None)
    def mk(A,B):
        ka,kb=key(ev(v[A],n[A])),key(ev(v[B],n[B]));lo=np.zeros(len(A));hi=np.ones(len(A))
        for _ in range(11):
            u=(lo+hi)/2;k=key(ev(v[A]*(1-u)[:,None]+v[B]*u[:,None],n[A]*(1-u)[:,None]+n[B]*u[:,None]));s=k==ka;lo=np.where(s,u,lo);hi=np.where(s,hi,u)
        u=((lo+hi)/2)[:,None];return ka!=kb,v[A]*(1-u)+v[B]*u,n[A]*(1-u)+n[B]*u
    t=split(t,mk,None)
    ar=ln(np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]));t=t[ar>1e-9]
    # 面ごとの 色（まん中で きめる）→ 点を 色ごとに 分ける
    c=ev(v[t].mean(1),n[t].mean(1));k=key(c);uk,ii,lb=np.unique(k,return_index=True,return_inverse=True);P=t.astype(np.int64)*len(uk)+lb.reshape(-1)[:,None];up,iv=np.unique(P,return_inverse=True);o=up//len(uk);nn=n[o];nn=nn/(ln(nn)[:,None]+1e-9)
    return v[o],nn,iv.reshape(t.shape),c[ii[up%len(uk)]],src[o]
