# 形づくりの道具：すべて「格子の面（patch）」で作り、光の焼きこみ用の座標（LM）を いっしょに決める
import numpy as np, math, os, json
rng=np.random.default_rng(11)
MATS={}                      # 材質名 → [面の一覧]
COL=[]; RAMP=[]; LAMP=[]; PROP=[]; BRK=[]
STATE=dict(M=np.eye(4),dens=1.0,lm=True,far=False)
def T(x=0,y=0,z=0,yaw=0,pitch=0,roll=0,s=1):
    cy,sy=math.cos(yaw),math.sin(yaw); cp,sp=math.cos(pitch),math.sin(pitch); cr,sr=math.cos(roll),math.sin(roll)
    R=np.array([[cy,-sy,0],[sy,cy,0],[0,0,1.]])@np.array([[cp,0,sp],[0,1,0],[-sp,0,cp]])@np.array([[1,0,0],[0,cr,-sr],[0,sr,cr]]); M=np.eye(4); M[:3,:3]=R*s; M[:3,3]=(x,y,z); return M
class at:                    # with at(T(...)): 置く場所を かさねる
    def __init__(s,M=None,**k): s.M=np.eye(4) if M is None else M; s.k=k
    def __enter__(s): s.old=dict(STATE); STATE['M']=STATE['M']@s.M; STATE.update(s.k)
    def __exit__(s,*a): STATE.clear(); STATE.update(s.old)
def nrm(a): return a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-9)
def patch(mat,P,U,tint=(1,1,1),E=None,N=None,lm=None,flip=False):
    """P[nv,nu,3] の格子。U[nv,nu,2]＝絵の座標(m)。lm＝(よこm,たてm)"""
    P=np.asarray(P,float); nv,nu=P.shape[:2]; M=STATE['M']; P=P@M[:3,:3].T+M[:3,3]
    if N is None:
        du=np.gradient(P,axis=1); dv=np.gradient(P,axis=0); N=nrm(np.cross(du,dv))
        if flip: N=-N
    else: N=nrm(np.asarray(N,float)@M[:3,:3].T)
    i=(np.arange(nv-1)[:,None]*nu+np.arange(nu-1)[None]).ravel(); F=np.concatenate([np.c_[i,i+1,i+nu+1],np.c_[i,i+nu+1,i+nu]])
    if flip: F=F[:,::-1]
    E=np.zeros((nv,nu)) if E is None else np.broadcast_to(E,(nv,nu))
    d=dict(P=P.reshape(-1,3),N=N.reshape(-1,3),U=np.asarray(U,float).reshape(-1,2),F=F,T=np.broadcast_to(np.asarray(tint,float),(nv*nu,3)),E=E.ravel(),nu=nu,nv=nv,far=STATE['far'],Q=None)
    if STATE['lm'] and lm is not None:
        w,h=lm; a=np.linspace(0,1,nu)[None].repeat(nv,0); b=np.linspace(0,1,nv)[:,None].repeat(nu,1)
        d['Q']=np.stack([a,b],-1).reshape(-1,2); d['wh']=(max(w,.02)*STATE['dens'],max(h,.02)*STATE['dens'])
    MATS.setdefault(mat,[]).append(d)
def mesh(mat,V,F,U,tint=(1,1,1),E=0,N=None):   # 自由な形（光は 点ごと）
    V=np.asarray(V,float); F=np.asarray(F,int); M=STATE['M']; V=V@M[:3,:3].T+M[:3,3]
    if N is None:
        fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V); [np.add.at(N,F[:,k],fn) for k in range(3)]; N=nrm(N)
    else: N=nrm(np.asarray(N,float)@M[:3,:3].T)
    MATS.setdefault(mat,[]).append(dict(P=V,N=N,U=np.asarray(U,float),F=F,T=np.broadcast_to(np.asarray(tint,float),(len(V),3)),E=np.broadcast_to(np.asarray(E,float),(len(V),)),Q=None,far=STATE['far']))
def lines(L,b,step=1.2,lite=False):     # 面の 目盛り：角の丸み・すれ用の細い列・途中の割り
    if STATE['far']: return np.linspace(0,L,max(1,int(L/3))+1)
    if lite: n=max(1,int(round(L/step))) if step else 1; return np.array([0,b,*np.linspace(b,L-b,n+1)[1:-1],L-b,L])
    w=min(.045,L*.2); a=[0,b,b+w]; n=max(1,int(round((L-2*b-2*w)/step))) if step else 1; m=np.linspace(b+w,L-b-w,n+1)[1:-1]; return np.array(a+list(m)+[L-b-w,L-b,L])
UV0=[0]
def box(c,s,mat,tint=(1,1,1),bev=.012,yaw=0,skip='',col=False,step=1.2,uvr=0,lm=True):
    """角を丸めた箱。skip に 'b'(下) 't'(上) 'n s e w' """
    c=np.asarray(c,float); s=np.asarray(s,float); h=s/2; b=min(bev,s.min()*.3); ux,uy=rng.random(2)*7
    with at(T(*c,yaw)):
        for k,n,u,v in(('t',(0,0,1),(1,0,0),(0,1,0)),('b',(0,0,-1),(-1,0,0),(0,1,0)),('e',(1,0,0),(0,1,0),(0,0,1)),('w',(-1,0,0),(0,-1,0),(0,0,1)),('n',(0,1,0),(-1,0,0),(0,0,1)),('s',(0,-1,0),(1,0,0),(0,0,1))):
            if k in skip: continue
            n,u,v=map(np.array,(n,u,v)); Lu=abs(s@u); Lv=abs(s@v); Ln=abs(h@n); lite=not lm; a=lines(Lu,b,step,lite); d=lines(Lv,b,step,lite)
            A,B=np.meshgrid(a,d); fu=np.where(A<=1e-9,-1,np.where(A>=Lu-1e-9,1,0)); fv=np.where(B<=1e-9,-1,np.where(B>=Lv-1e-9,1,0)); e=np.maximum(abs(fu),abs(fv)); fu,fv,e=(fu*0,fv*0,e*0) if STATE['far'] else (fu,fv,e)
            # 角の線は 45度の所（丸みの半分）まで
            x=A-Lu/2; y=B-Lv/2; k_=b*.293; x=x-fu*k_*0; y=y-fv*k_*0; q=np.where(e>0,k_,0); x=np.where(fu!=0,np.sign(fu)*(Lu/2-k_),x); y=np.where(fv!=0,np.sign(fv)*(Lv/2-k_),y)
            P=x[...,None]*u+y[...,None]*v+(Ln-q)[...,None]*n; Nn=n+fu[...,None]*u+fv[...,None]*v
            wr=np.where((A<b*1.01)|(A>Lu-b*1.01)|(B<b*1.01)|(B>Lv-b*1.01),1.,0); U=np.stack([A+ux,B+uy],-1) if not uvr else np.stack([B+uy,A+ux],-1)
            patch(mat,P,U,tint,wr,Nn,(Lu,Lv) if lm else None)
    if col: solid(c,s,yaw)
def solid(c,s,yaw=0,kind=0):
    M=STATE['M']; p=M[:3,:3]@np.asarray(c,float)+M[:3,3]; COL.append([*map(float,p),*[float(q)/2 for q in s],float(yaw+math.atan2(M[1,0],M[0,0])),kind])
def ramp(a,b,w,op=0):        # 低い方の まん中 a → 高い方の まん中 b、はば w。op＝下が あいている（鉄の階段）
    M=STATE['M']; a=M[:3,:3]@np.asarray(a,float)+M[:3,3]; b=M[:3,:3]@np.asarray(b,float)+M[:3,3]; RAMP.append([*map(float,a),*map(float,b),float(w),*([0,1] if op else [])])
def climb(a,b):              # はしご：下の 足もと a → 上の 足もと b（ゲームの 当たり。形は 別に 作る）
    M=STATE['M']; a=M[:3,:3]@np.asarray(a,float)+M[:3,3]; b=M[:3,:3]@np.asarray(b,float)+M[:3,3]; RAMP.append([*map(float,a),*map(float,b),1.,1])
def tube(pts,r,mat,tint=(1,1,1),seg=8,E=0,cap=False,uv=1.):
    p=np.asarray(pts,float); n=len(p); d=nrm(np.gradient(p,axis=0)); up=np.array([0,0,1.]) if abs(d[0][2])<.9 else np.array([1.,0,0]); r=np.broadcast_to(r,(n,)); V=[];N=[];U=[]; A=nrm(np.cross(d[0],up)); s=0
    for i in range(n):
        A=nrm(A-d[i]*(A@d[i])); B=np.cross(d[i],A); t=np.linspace(0,2*np.pi,seg+1); o=np.cos(t)[:,None]*A+np.sin(t)[:,None]*B; s+=np.linalg.norm(p[i]-p[i-1]) if i else 0
        V.append(p[i]+o*r[i]); N.append(o); U.append(np.c_[t*r[i],np.full(seg+1,s)]*uv)
    i=(np.arange(n-1)[:,None]*(seg+1)+np.arange(seg)[None]).ravel(); F=np.concatenate([np.c_[i,i+1,i+seg+2],np.c_[i,i+seg+2,i+seg+1]])
    mesh(mat,np.concatenate(V),F,np.concatenate(U),tint,E,np.concatenate(N))
    if cap:
        for j,sg in((0,-1),(n-1,1)):
            c=V[j][:-1]; f=[[0,k,k+1] for k in range(1,seg-1)]; f=[q[::-1] for q in f] if sg<0 else f; mesh(mat,c,f,c[:,:2],tint,E,np.repeat(sg*d[j][None],seg,0))
def seg(a,b,r,mat,tint=(1,1,1),sides=8,div=.6,**k): a=np.asarray(a,float); b=np.asarray(b,float); n=max(2,int(np.linalg.norm(b-a)/div)+1); tube([a+(b-a)*t for t in np.linspace(0,1,n)],r,mat,tint,sides,**k)
def bar(a,b,w,h,mat,tint=(1,1,1),roll=0,E=.35):   # 角材（点ごとの光）
    a=np.asarray(a,float); b=np.asarray(b,float); L=np.linalg.norm(b-a); d=(b-a)/L; up=np.array([0,0,1.]) if abs(d[2])<.95 else np.array([0,1.,0]); s=nrm(np.cross(d,up)); t=np.cross(s,d); c,q=math.cos(roll),math.sin(roll); s,t=s*c+t*q,t*c-s*q
    n=max(2,int(L/.7)+1); o=rng.random()*5
    for A,B,l in((s*w/2,t*h/2,h),(t*h/2,-s*w/2,w),(-s*w/2,-t*h/2,h),(-t*h/2,s*w/2,w)):
        V=[];U=[];Nn=[];Ed=[]
        for x in np.linspace(0,1,n):
            for y,nn,ee in((-1,A*1.,1.),(-.82,A*1.,0.),(.82,A*1.,0.),(1,A*1.,1.)): V.append(a+(b-a)*x+A+B*y); U.append((y*l/2+o,x*L+o)); Nn.append(nrm(A)+(nrm(B)*np.sign(y)*.7 if ee else 0)); Ed.append(ee*E*2)
        i=(np.arange(n-1)[:,None]*4+np.arange(3)[None]).ravel(); mesh(mat,V,np.concatenate([np.c_[i,i+5,i+1],np.c_[i,i+4,i+5]]),U,tint,Ed,Nn)
    for x,sg in((a,-1),(b,1)): V=[x+s*w/2+t*h/2,x-s*w/2+t*h/2,x-s*w/2-t*h/2,x+s*w/2-t*h/2]; mesh(mat,V,[[0,1,2],[0,2,3]] if sg<0 else [[2,1,0],[3,2,0]],[(0,0),(w,0),(w,h),(0,h)],tint,.3,np.repeat(d[None]*sg,4,0))
def ibeam(a,b,w,h,mat,tint=(1,1,1),t=.014): 
    a=np.asarray(a,float); b=np.asarray(b,float); d=nrm(b-a); up=np.array([0,0,1.]) if abs(d[2])<.95 else np.array([0,1.,0]); u=np.cross(nrm(np.cross(d,up)),d)
    bar(a+u*(h/2-t/2),b+u*(h/2-t/2),w,t,mat,tint); bar(a-u*(h/2-t/2),b-u*(h/2-t/2),w,t,mat,tint); bar(a,b,t,h-2*t,mat,tint)
def bolts(P,n,mat,r=.014,h=.012,tint=(1,1,1)):  # 六角ボルトの頭
    n=nrm(np.asarray(n,float)); up=np.array([0,0,1.]) if abs(n[2])<.9 else np.array([1.,0,0]); A=nrm(np.cross(n,up)); B=np.cross(n,A); t=np.arange(6)/6*2*np.pi+.3; R=np.cos(t)[:,None]*A+np.sin(t)[:,None]*B
    for p in P:
        p=np.asarray(p,float); V=np.r_[p+R*r,p+R*r+n*h,p+R*r*.8+n*h*1.25]; F=[]
        for k in range(6): j=(k+1)%6; F+=[[k,j,6+j],[k,6+j,6+k],[6+k,6+j,12+j],[6+k,12+j,12+k]]
        F+=[[12,12+k,13+k] for k in range(1,5)]; mesh(mat,V,F,V[:,:2]*0+rng.random(2),tint,.6)
def wall(p0,p1,z0,z1,th,mo,mi,opens=(),tint=(1,1,1),tin=(1,1,1),step=1.5,top=True,col=True):
    """p0→p1 の壁。外がわ＝進む向きの右。opens＝(u0,u1,v0,v1)"""
    p0=np.array([*p0,0.]); p1=np.array([*p1,0.]); L=np.linalg.norm(p1-p0); d=(p1-p0)/L; o=np.array([d[1],-d[0],0]); H=z1-z0; us=sorted({0,L,*[q for a in opens for q in a[:2]]}); vs=sorted({0,H,*[q-z0 for a in opens for q in a[2:]]}); yaw=math.atan2(d[1],d[0])
    hit=lambda u,v:any(a[0]-1e-6<u<a[1]+1e-6 and a[2]-z0-1e-6<v<a[3]-z0+1e-6 for a in opens); ou=rng.random()*3
    # たてに つながる所は まとめる
    for ua,ub in zip(us,us[1:]):
        run=None; R=[]
        for va,vb in zip(vs,vs[1:]):
            if hit((ua+ub)/2,(va+vb)/2): run=None
            elif run is None: run=[va,vb]; R.append(run)
            else: run[1]=vb
        for va,vb in R:
            nu=max(1,round((ub-ua)/step)); nv=max(1,round((vb-va)/step)); A,B=np.meshgrid(np.linspace(ua,ub,nu+1),np.linspace(va,vb,nv+1)); base=p0+A[...,None]*d+(B+z0)[...,None]*np.array([0,0,1.])
            patch(mo,base+o*th/2,np.stack([A+ou,B+z0],-1),tint,0,np.broadcast_to(o,base.shape),(ub-ua,vb-va)); patch(mi,base-o*th/2,np.stack([A+ou,B+z0],-1),tin,0,np.broadcast_to(-o,base.shape),(ub-ua,vb-va),flip=True)
            if col: c=p0+d*(ua+ub)/2; solid((c[0],c[1],z0+(va+vb)/2),(ub-ua,th,vb-va),yaw)
    def strip(q0,q1,n,lab=None):
        q0,q1=np.asarray(q0,float),np.asarray(q1,float); Lq=np.linalg.norm(q1-q0); k=max(1,round(Lq/step)); t=np.linspace(0,1,k+1); a=np.array([-th/2,-th/2+.03,th/2-.03,th/2]); base=(q0+(q1-q0)*t[:,None])[:,None]+a[None,:,None]*o; dq=(q1-q0)/Lq; fl=np.dot(np.cross(o,dq),n)<0; patch(mo,base,np.stack(np.broadcast_arrays(a[None]+ou,t[:,None]*Lq),-1),tint,np.array([1,0,0,1.])[None],np.broadcast_to(np.asarray(n,float),base.shape),(th,Lq),flip=fl)
    zz=np.array([0,0,1.])
    for a in opens:
        A,B=p0+d*a[0],p0+d*a[1]
        strip(A+zz*a[2],A+zz*a[3],d); strip(B+zz*a[2],B+zz*a[3],-d); strip(A+zz*a[3],B+zz*a[3],-zz)
        if a[2]>z0+.01: strip(A+zz*a[2],B+zz*a[2],zz)
    if top: strip(p0+zz*z1,p1+zz*z1,zz)
def corr(o,u,v,Lu,Lv,mat,tint=(1,1,1),depth=.036,pitch=.278,flat=.07,nv=3,thick=0,uvrot=0):
    """台形の波板。u の向きに 波"""
    o,u,v=map(lambda a:np.asarray(a,float),(o,u,v)); n=np.cross(u,v); k=max(1,round(Lu/pitch)); p=Lu/k; sl=(p-2*flat)/2; X=[];D=[];E=[]
    for i in range(k):
        for a,d,e in((0,0,0),(flat*.12,0,.3),(flat*.9,0,.3),(flat+sl*.1,.06,0),(flat+sl*.9,.94,0),(flat+sl+flat*.1,1,.3),(2*flat+sl-flat*.1,1,.3),(2*flat+sl+sl*.1,.94,0),(p-sl*.1,.06,0)): X.append(i*p+a); D.append(d); E.append(e)
    X.append(Lu); D.append(0); E.append(0); X=np.array(X); D=np.array(D)*-depth; y=np.linspace(0,Lv,nv+1); P=o+X[None,:,None]*u+y[:,None,None]*v+D[None,:,None]*n; s=np.r_[0,np.cumsum(np.hypot(np.diff(X),np.diff(D)))]; r=rng.random(2)*9; A=np.broadcast_to(s[None]+r[0],P.shape[:2]); B=np.broadcast_to(y[:,None]+r[1],P.shape[:2])
    lp=s/s[-1]; Pp=P; patch(mat,Pp,np.stack([B,A] if uvrot else [A,B],-1),tint,np.array(E)[None]*.6,None,(Lu*1.15,Lv)); MATS[mat][-1]['Q']=np.stack([np.broadcast_to(lp[None],P.shape[:2]),np.broadcast_to((y/Lv)[:,None],P.shape[:2])],-1).reshape(-1,2) if MATS[mat][-1]['Q'] is not None else None
    return P
def catenary(a,b,sag,n=16): a=np.asarray(a,float); b=np.asarray(b,float); t=np.linspace(0,1,n); return a+(b-a)*t[:,None]-np.array([0,0,1.])*(4*sag*t*(1-t))[:,None]
MV={}                        # 動く物：名前 → 材質名 → 面の一覧（焼かない。ゲームが 動かす）
def moving(n,f):
    old=dict(MATS); nc=len(COL),len(RAMP),len(PROP); MATS.clear(); f(); MV[n]={k:list(v) for k,v in MATS.items()}; MATS.clear(); MATS.update(old); del COL[nc[0]:],RAMP[nc[1]:],PROP[nc[2]:]
def fix(name):               # 見た目から 測った 当たりの箱（test/hole.mjs の FIX=）を 足す。書いてある 座標は ゲームの 物
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),f'fix_{name}.json')
    if not os.path.exists(f): return
    L=json.load(open(f)); put=lambda x,y,z,hx,hy,hz,a,k,*_: COL.append([x,-z,y,hx,hz,hy,a,k])
    for e in L:
        if e[0]!='cut': put(*e); continue
        x,y,z,hx,hy,hz=e[1]; t=[x,-z,y,hx,hz,hy]; q=[i for i,c in enumerate(COL) if max(abs(c[j]-t[j]) for j in range(6))<.004]
        if not q: print('切る箱が 見つからない',name,e[1]); continue
        del COL[q[0]]; [put(*c) for c in e[2]]
