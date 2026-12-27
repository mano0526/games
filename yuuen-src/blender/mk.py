# 形を 作る 道具（numpy だけ）。単位 m、x＝東 y＝上 z＝南。頂点＝位置・法線・uv(m÷1枚の大きさ)・色(rgb)と 傷み・材質(番号, 粗さの足し算, 金属, ふち)
import numpy as np
from mats import MATS,ID
rng=np.random.default_rng(7)
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def rotY(a): c,s=np.cos(a),np.sin(a);return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotX(a): c,s=np.cos(a),np.sin(a);return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def rotZ(a): c,s=np.cos(a),np.sin(a);return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def basis(t,up=(0,1,0)): # t＝向き → 列が (右,上,前)
    t=nrm(np.asarray(t,float));up=np.asarray(up,float)
    if abs(t@up)>.999: up=np.array([1.,0,0])
    r=nrm(np.cross(up,t));return np.stack([r,np.cross(t,r),t],1)
def hexc(c):
    if isinstance(c,str) and len(c)==4: c='#'+''.join(k*2 for k in c[1:])
    if isinstance(c,str): c=[int(c[i:i+2],16)/255 for i in (1,3,5)]
    return np.asarray(c,float)
class Mt: # 塗り方
    def __init__(s,mat='conc',col='#ffffff',wear=0.,rough=0.,metal=0.,uv=1.,emi=0): s.m=ID[mat];s.c=hexc(col);s.w=wear;s.r=rough;s.k=metal;s.u=1/(MATS[s.m][2]*uv);s.e=emi
    def __call__(s,**k):
        o=Mt.__new__(Mt);o.__dict__=dict(s.__dict__)
        for a,b in k.items():
            if a=='col': o.c=hexc(b)
            elif a=='mat': o.m=ID[b];o.u=1/MATS[o.m][2]
            else: setattr(o,{'wear':'w','rough':'r','metal':'k','uv':'u','emi':'e'}[a],b)
        return o
class M:
    def __init__(s): s.P=[];s.N=[];s.U=[];s.C=[];s.A=[];s.F=[];s.n=0;s.T=[(np.eye(3),np.zeros(3))]
    # --- 置き場所の 積み重ね
    def push(s,t=(0,0,0),R=None): r0,t0=s.T[-1];R=np.eye(3) if R is None else R;s.T.append((r0@R,t0+r0@np.asarray(t,float)));return s
    def pop(s): s.T.pop();return s
    def at(s,t=(0,0,0),R=None): return _At(s,t,R) # with g.at(...): の 形で 使う
    def raw(s,P,N,U,F,mt,edge=0.,col=None):
        P=np.asarray(P,float).reshape(-1,3);N=np.asarray(N,float).reshape(-1,3);R,t=s.T[-1];k=len(P)
        U=np.asarray(U,float).reshape(-1,2);F=np.asarray(F,int).reshape(-1,3)
        if np.linalg.det(R)<0: F=F[:,::-1]
        s.P.append(P@R.T+t);s.N.append(nrm(N@np.linalg.inv(R) if abs(abs(np.linalg.det(R))-1)>1e-4 else N@R.T));s.U.append(U)
        c=np.broadcast_to(mt.c if col is None else hexc(col) if not isinstance(col,np.ndarray) else col,(k,3))
        s.C.append(np.concatenate([c,np.full((k,1),mt.w)],1));e=np.broadcast_to(np.asarray(edge,float),(k,));s.A.append(np.stack([np.full(k,mt.m),np.full(k,mt.r),np.full(k,mt.k if not mt.e else 2+mt.e),e],1))
        s.F.append(F+s.n);s.n+=k;return s
    # --- 箱（角を 丸める）
    def box(s,c,sz,mt,bev=.012,R=None,uvo=None):
        h=np.asarray(sz,float)/2;b=min(bev,h.min()*.45);o=rng.random(2)*7 if uvo is None else np.asarray(uvo);P=[];N=[];U=[];F=[];E=[];k=0
        def quad(p,n,e):
            nonlocal k
            p=np.array(p);nf=np.array(n);
            if np.cross(p[1]-p[0],p[2]-p[0])@nf.mean(0)<0: p=p[::-1];nf=nf[::-1]
            a=np.abs(nf.mean(0));ax=a.argmax();q=p+h
            uv=np.stack([q[:,2],q[:,1]],1) if ax==0 else np.stack([q[:,0],q[:,2]],1) if ax==1 else np.stack([q[:,0],q[:,1]],1)
            P.extend(p);N.extend(nf);U.extend(uv*mt.u+o);E.extend([e]*len(p));F.append([k,k+1,k+2]);
            if len(p)==4: F.append([k,k+2,k+3])
            k+=len(p)
        g=h-b;ax3=np.eye(3)
        for a in range(3):
            u,v=(a+1)%3,(a+2)%3
            for sg in (1,-1):
                n=ax3[a]*sg;q=[]
                for i,j in ((-1,-1),(1,-1),(1,1),(-1,1)):
                    p=np.zeros(3);p[a]=sg*h[a];p[u]=i*g[u];p[v]=j*g[v];q.append(p)
                quad(q,[n]*4,0.)
        if b>1e-4:
            for a in range(3):
                u,v=(a+1)%3,(a+2)%3
                for i in (1,-1):
                    for j in (1,-1):
                        q=[];nn=[]
                        for w,(du,dv) in ((-1,(1,0)),(1,(1,0)),(1,(0,1)),(-1,(0,1))):
                            p=np.zeros(3);p[a]=w*g[a];p[u]=i*(g[u]+b*du);p[v]=j*(g[v]+b*dv);q.append(p);n=np.zeros(3);n[u]=i*du;n[v]=j*dv;nn.append(n)
                        quad(q,nn,1.)
            for i in (1,-1):
                for j in (1,-1):
                    for l in (1,-1):
                        sg=np.array([i,j,l]);q=[sg*(g+b*ax3[a]) for a in range(3)];quad(q,[sg*ax3[a] for a in range(3)],1.)
        s.push(c,R);s.raw(P,N,U,F,mt,E);s.pop();return s
    # --- 断面を 道に そって のばす。 prof＝(n,2) 閉じた形、path＝(m,3)、fr＝(m,3,3)列(右,上,前)
    def sweep(s,prof,path,mt,fr=None,closed=True,caps=True,smooth=True,edge=0.,scale=None,loop=False,up=(0,1,0),uvv=None):
        pr=np.asarray(prof,float);path=np.asarray(path,float);m=len(path);d=np.gradient(path,axis=0)
        if loop: d=np.roll(path,-1,0)-np.roll(path,1,0)
        if fr is None: fr=frames(path,up,d)
        n=len(pr);q=np.roll(pr,-1,0) if closed else pr
        if smooth:
            nx=np.roll(pr,-1,0)-np.roll(pr,1,0)
            if not closed: nx=np.gradient(pr,axis=0)
            nn=nrm(np.stack([nx[:,1],-nx[:,0]],1));A=area(pr) if closed else 1
            if A<0 and closed: nn=-nn
            idx=np.arange(n+1)%n if closed else np.arange(n);pp=pr[idx];nn=nn[idx];seg=[(i,i+1) for i in range(len(idx)-1)];pl=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(pp,axis=0),axis=1))])
        else:
            pp=[];nn=[];seg=[];pl=[];L=0;A=area(pr) if closed else 1
            for i in range(n if closed else n-1):
                a,b=pr[i],pr[(i+1)%n];e=b-a;l=np.linalg.norm(e);k=nrm(np.array([e[1],-e[0]]));k=-k if A<0 and closed else k;seg.append((len(pp),len(pp)+1));pp+=[a,b];nn+=[k,k];pl+=[L,L+l];L+=l
            pp=np.array(pp);nn=np.array(nn);pl=np.array(pl)
        w=len(pp);sc=np.ones(m) if scale is None else np.asarray(scale,float)
        path2=path;l=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))])
        if loop: path2=np.concatenate([path,path[:1]]);fr=np.concatenate([fr,fr[:1]]);sc=np.concatenate([sc,sc[:1]]);l=np.append(l,l[-1]+np.linalg.norm(path[0]-path[-1]));m+=1
        P=path2[:,None]+np.einsum('mij,mnj->mni',fr[:,:,:2],pp[None]*sc[:,None,None]);N=np.einsum('mij,nj->mni',fr[:,:,:2],nn)
        o=rng.random(2)*5;U=np.stack([np.broadcast_to(pl,(m,w)),np.broadcast_to(l[:,None],(m,w))],-1)*mt.u+o
        F=[];i=np.arange(m-1)[:,None]*w
        for a,b in seg: F.append(np.stack([i[:,0]+a,i[:,0]+b,i[:,0]+b+w],1));F.append(np.stack([i[:,0]+a,i[:,0]+b+w,i[:,0]+a+w],1))
        F=np.concatenate(F)
        # 向きを 法線に そろえる
        Pf=P.reshape(-1,3);Nf=N.reshape(-1,3);t=F[len(F)//3];
        cr=np.cross(Pf[F[:,1]]-Pf[F[:,0]],Pf[F[:,2]]-Pf[F[:,0]]);bad=(cr*Nf[F].mean(1)).sum(1)<0;F[bad]=F[bad][:,::-1]
        s.raw(Pf,Nf,U.reshape(-1,2),F,mt,np.broadcast_to(edge,(m,w)).reshape(-1) if np.ndim(edge)<2 else edge)
        if caps and closed and not loop:
            for e,sg in ((0,-1),(-1,1)): s.poly(path2[e]+(fr[e][:,:2]@(pr*sc[e]).T).T,fr[e][:,2]*sg,mt)
        return s
    def tube(s,path,r,mt,seg=8,**k):
        a=np.arange(seg)/seg*2*np.pi;return s.sweep(np.stack([np.cos(a),np.sin(a)],1)*r,path,mt,**k)
    def rod(s,a,b,r,mt,seg=8,**k): return s.tube([a,b],r,mt,seg,**k)
    def beam(s,a,b,w,h,mt,up=(0,1,0),bev=.006):
        a,b=np.asarray(a,float),np.asarray(b,float);return s.box((a+b)/2,(w,h,np.linalg.norm(b-a)),mt,bev,basis(b-a,up))
    # --- 平らな 多角形（凸か、星形でも まん中から 見えるもの）
    def poly(s,P,n,mt,uvs=None,cen=None):
        P=np.asarray(P,float);n=np.asarray(n,float);c=P.mean(0) if cen is None else np.asarray(cen,float);k=len(P);Q=np.vstack([P,c]);B=basis(n);uv=(Q@B[:,:2])*mt.u if uvs is None else uvs
        F=[[i,(i+1)%k,k] for i in range(k)];F=[f if np.cross(Q[f[1]]-Q[f[0]],Q[f[2]]-Q[f[0]])@n>0 else f[::-1] for f in F];return s.raw(Q,np.broadcast_to(n,(k+1,3)),uv,F,mt)
    # --- まわして 作る（r,y の ならび。y軸の まわり）
    def lathe(s,prof,mt,seg=24,c=(0,0,0),R=None,a0=0,a1=2*np.pi,edge=0.,flat=False,wob=None):
        pr=np.asarray(prof,float);full=abs(a1-a0-2*np.pi)<1e-6;a=np.linspace(a0,a1,seg+1)
        # 角が 鋭い所は 法線を 分ける
        d=np.diff(pr,axis=0);dn=nrm(np.stack([d[:,1],-d[:,0]],1));pp=[];nn=[];L=[];l=0;seg_=[]
        for i in range(len(d)):
            n0=dn[i] if i==0 or dn[i]@dn[i-1]<.75 else nrm(dn[i]+dn[i-1]);n1=dn[i] if i==len(d)-1 or dn[i]@dn[i+1]<.75 else nrm(dn[i]+dn[i+1]);e=np.linalg.norm(d[i]);seg_.append(len(pp));pp+=[pr[i],pr[i+1]];nn+=[n0,n1];L+=[l,l+e];l+=e
        pp=np.array(pp);nn=np.array(nn);w=len(pp);ca,sa=np.cos(a)[:,None],np.sin(a)[:,None];rr=pp[:,0]
        P=np.stack([ca*rr,np.broadcast_to(pp[:,1],(seg+1,w)),sa*rr],-1);N=np.stack([ca*nn[:,0],np.broadcast_to(nn[:,1],(seg+1,w)),sa*nn[:,0]],-1)
        rm=max(pp[:,0].max(),.01);U=np.stack([np.broadcast_to(a[:,None]*rm,(seg+1,w)),np.broadcast_to(np.array(L),(seg+1,w))],-1)*mt.u+rng.random(2)*5
        F=[]
        for i in range(seg):
            for j in seg_: q=i*w+j;F+=[[q,q+1,q+w+1],[q,q+w+1,q+w]]
        F=np.array(F);Pf=P.reshape(-1,3);Nf=N.reshape(-1,3);cr=np.cross(Pf[F[:,1]]-Pf[F[:,0]],Pf[F[:,2]]-Pf[F[:,0]]);ar=np.linalg.norm(cr,axis=1)>1e-9;F=F[ar];cr=cr[ar];bad=(cr*Nf[F].mean(1)).sum(1)<0;F[bad]=F[bad][:,::-1]
        s.push(c,R);s.raw(Pf,Nf,U.reshape(-1,2),F,mt,edge);s.pop();return s
    # 格子の面 P(m,n,3)。法線は 計算
    def grid(s,P,mt,uv=None,flip=False,edge=0.,col=None,cu=False,cv=False):
        P=np.asarray(P,float);m,n,_=P.shape;gu=np.gradient(P,axis=1);gv=np.gradient(P,axis=0)
        if cu: gu[:,0]=gu[:,-1]=(P[:,1]-P[:,-2])/2
        if cv: gv[0]=gv[-1]=(P[1]-P[-2])/2
        N=nrm(np.cross(gv,gu));N=-N if flip else N
        if uv is None:
            lu=np.concatenate([np.zeros((m,1)),np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=2),1)],1);lv=np.concatenate([np.zeros((1,n)),np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=2),0)],0);uv=np.stack([lu,lv],-1)*mt.u+rng.random(2)*5
        i=(np.arange(m-1)[:,None]*n+np.arange(n-1)).ravel();F=np.concatenate([np.stack([i,i+n,i+1],1),np.stack([i+1,i+n,i+n+1],1)]);F=F[:,::-1] if flip else F
        return s.raw(P.reshape(-1,3),N.reshape(-1,3),np.asarray(uv).reshape(-1,2),F,mt,edge if np.ndim(edge)==0 else np.asarray(edge).reshape(-1),col)
    # 球（つぶせる）
    def ball(s,c,r,mt,seg=16,ring=10,R=None):
        r=np.broadcast_to(r,(3,)).astype(float);v=np.linspace(0,np.pi,ring+1);u=np.linspace(0,2*np.pi,seg+1);d=np.stack([np.sin(v)[:,None]*np.cos(u),np.broadcast_to(np.cos(v)[:,None],(ring+1,seg+1)),np.sin(v)[:,None]*np.sin(u)],-1)
        N=nrm(d/r);U=np.stack([np.broadcast_to(u*r[0],d.shape[:2]),np.broadcast_to(v[:,None]*r[1],d.shape[:2])],-1)*mt.u;i=(np.arange(ring)[:,None]*(seg+1)+np.arange(seg)).ravel();w=seg+1;F=np.concatenate([np.stack([i,i+1,i+w],1),np.stack([i+1,i+w+1,i+w],1)])
        P=(d*r).reshape(-1,3);Nf=N.reshape(-1,3);cr=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);k=np.linalg.norm(cr,axis=1)>1e-10;F=F[k];cr=cr[k];bad=(cr*Nf[F].mean(1)).sum(1)<0;F[bad]=F[bad][:,::-1]
        s.push(c,R);s.raw(P,Nf,U.reshape(-1,2),F,mt);s.pop();return s
    # 押し出し：2次元の 輪郭（xy）を z へ。角を 丸める
    def extr(s,pts,z0,z1,mt,bev=.01,c=(0,0,0),R=None,mside=None):
        p=np.asarray(pts,float);p=p[::-1] if area(p)<0 else p;k=len(p);e=nrm(np.roll(p,-1,0)-p);n=np.stack([e[:,1],-e[:,0]],1);nm=nrm(n+np.roll(n,1,0));f=1/np.maximum((nm*n).sum(1),.35);q=p-nm*(bev*f)[:,None];ms=mside or mt
        s.push(c,R)
        import mapbox
        T=mapbox.tri(q)
        for z,sg in ((z1,1),(z0,-1)):
            s.raw(np.c_[q,np.full(k,z)],np.tile([0,0,sg],(k,1)),q*mt.u,T if sg>0 else T[:,::-1],mt)
        L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.roll(p,-1,0)-p,axis=1))]);P=[];N=[];U=[];F=[];E=[]
        for i in range(k):
            j=(i+1)%k;na=nrm(n[i]+n[i-1]) if n[i]@n[i-1]>.8 else n[i];nb=nrm(n[i]+n[j]) if n[i]@n[j]>.8 else n[i]
            for (a0,a1,za,zb,sa,sb,ed) in ((p[i],p[j],z0+bev,z1-bev,0,0,0.),(p[i],p[j],z1-bev,z1,0,1,1.),(p[i],p[j],z0,z0+bev,-1,0,1.)):
                o=len(P);qa,qb=q[i],q[j]
                lo=(a0,a1) if sa==0 else (qa,qb);hi=(a0,a1) if sb==0 else (qa,qb)
                P+=[[*lo[0],za],[*lo[1],za],[*hi[1],zb],[*hi[0],zb]]
                nl=[[*na,0],[*nb,0]] if sa==0 else [[0,0,-1]]*2;nh=[[*nb,0],[*na,0]] if sb==0 else [[0,0,1]]*2
                N+=nl+nh;U+=[[L[i],za],[L[i+1],za],[L[i+1],zb],[L[i],zb]];E+=[ed]*4;F+=[[o,o+1,o+2],[o,o+2,o+3]]
        s.raw(P,N,np.array(U)*ms.u,F,ms,E);s.pop();return s
    def add(s,o,t=(0,0,0),R=None,tint=None):
        R=np.eye(3) if R is None else R;P,N,U,C,A,F=o.fin();r0,t0=s.T[-1];R2=r0@R;t2=t0+r0@np.asarray(t,float)
        if tint is not None: C=C.copy();C[:,:3]*=hexc(tint)
        s.P.append(P@R2.T+t2);s.N.append(nrm(N@np.linalg.inv(R2)));s.U.append(U);s.C.append(C);s.A.append(A);s.F.append((F if np.linalg.det(R2)>0 else F[:,::-1])+s.n);s.n+=len(P);return s
    def fin(s):
        if not s.P: return tuple(np.zeros((0,k)) for k in (3,3,2,4,4))+(np.zeros((0,3),int),)
        r=[np.concatenate(x) for x in (s.P,s.N,s.U,s.C,s.A,s.F)];s.P,s.N,s.U,s.C,s.A,s.F=[[x] for x in r];return tuple(r)
    @property
    def tris(s): return sum(len(f) for f in s.F)
class _At:
    def __init__(s,m,t,R): s.m=m;s.t=t;s.R=R
    def __enter__(s): s.m.push(s.t,s.R);return s.m
    def __exit__(s,*a): s.m.pop()
def area(p): p=np.asarray(p);q=np.roll(p,-1,0);return .5*(p[:,0]*q[:,1]-q[:,0]*p[:,1]).sum()
def frames(path,up=(0,1,0),d=None): # ねじれの 少ない 向き
    d=nrm(np.gradient(np.asarray(path,float),axis=0) if d is None else d);B=basis(d[0],up);o=[B];r=B[:,0]
    for t in d[1:]:
        r=nrm(r-t*(r@t));o.append(np.stack([r,np.cross(t,r),t],1))
    return np.array(o)
def spline(P,n=12,loop=False): # 点を なめらかに つなぐ
    P=np.asarray(P,float);k=len(P);o=[]
    Q=np.concatenate([P[-1:],P,P[:2]]) if loop else np.concatenate([2*P[:1]-P[1:2],P,2*P[-1:]-P[-2:-1]])
    for i in range(k if loop else k-1):
        a,b,c,d=Q[i:i+4];t=np.linspace(0,1,n,endpoint=False)[:,None];o.append(.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    o=np.concatenate(o);return o if loop else np.vstack([o,P[-1:]])
def circ(r,n=24,y=0,c=(0,0),a0=0,a1=2*np.pi): a=np.linspace(a0,a1,n,endpoint=abs(a1-a0-2*np.pi)>1e-6);return np.stack([c[0]+np.cos(a)*r,np.full(n,y),c[1]+np.sin(a)*r],1)
def rect(w,h,r=0,n=3): # 角丸の 四角
    if r<=0: return np.array([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]])
    o=[]
    for cx,cy,a in ((1,-1,-90),(1,1,0),(-1,1,90),(-1,-1,180)):
        for t in np.radians(np.linspace(a,a+90,n+1)): o.append([cx*(w/2-r)+np.cos(t)*r,cy*(h/2-r)+np.sin(t)*r])
    return np.array(o)
