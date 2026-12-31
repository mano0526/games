# 形の部品（距離の式）。座標：x 右、y 上、z 前。身長（耳をのぞく）が ほぼ 1。
import numpy as np
V=lambda *a:np.array(a,np.float32)
def rot(P,c,ax,deg):
    a=np.radians(deg);s,co=np.sin(a),np.cos(a);Q=P-V(*c);i,j=[(1,2),(2,0),(0,1)]['xyz'.index(ax)]
    R=Q.copy();R[...,i]=co*Q[...,i]+s*Q[...,j];R[...,j]=-s*Q[...,i]+co*Q[...,j];return R+V(*c)
def sph(P,c,r):return np.linalg.norm(P-V(*c),axis=-1)-r
def ell(P,c,r):
    q=(P-V(*c));k0=np.linalg.norm(q/V(*r),axis=-1);k1=np.linalg.norm(q/(V(*r)**2),axis=-1)
    return k0*(k0-1)/np.maximum(k1,1e-6)
def cap(P,a,b,ra,rb=None):
    rb=ra if rb is None else rb;a,b=V(*a),V(*b);pa=P-a;ba=b-a;h=np.clip((pa@ba)/(ba@ba),0,1)
    return np.linalg.norm(pa-h[...,None]*ba,axis=-1)-(ra+(rb-ra)*h)
def box(P,c,h,r=.01):
    q=np.abs(P-V(*c))-(V(*h)-r);return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def tor(P,c,R,r,ys=1.):
    q=P-V(*c);l=np.hypot(q[...,0],q[...,2])-R;return np.hypot(l,q[...,1]*ys)-r
def etor(P,c,rx,rz,r,h=1.):  # だ円の輪（えりまき・帽子のつば）
    q=P-V(*c);a=np.arctan2(q[...,2]/rz,q[...,0]/rx);e=np.stack([np.cos(a)*rx,np.zeros_like(a),np.sin(a)*rz],-1)
    d=q-e;d[...,1]/=h;return np.linalg.norm(d,axis=-1)-r
def smin(a,b,k):
    if k<=0:return np.minimum(a,b)
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def smax(a,b,k):return -smin(-a,-b,k)
def uni(k,*d):
    r=d[0]
    for e in d[1:]:r=smin(r,e,k)
    return r
def mir(P):
    Q=P.copy();Q[...,0]=np.abs(Q[...,0]);return Q
