# 造形の共通部品（numpy で面を作り、Blender で AO を焼き、独自の軽い形式で書き出す）
import numpy as np,json,math,struct
rng=np.random.default_rng(7)
def _h(ix,iy,iz,s):
    n=(ix*374761393+iy*668265263+iz*2147483647+s*1274126177)&0xffffffff
    n=((n^(n>>13))*1274126177)&0xffffffff
    return ((n^(n>>16))&0xffff)/65535.
def vnoise(P,f=1,s=0):
    P=np.asarray(P,float)*f;I=np.floor(P).astype(np.int64);F=P-I;F=F*F*(3-2*F);r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1):
                w=(F[...,0] if a else 1-F[...,0])*(F[...,1] if b else 1-F[...,1])*(F[...,2] if c else 1-F[...,2])
                r=r+w*_h(I[...,0]+a,I[...,1]+b,I[...,2]+c,s)
    return r*2-1
def fbm(P,f=1,o=4,s=0,g=.5):
    r=0;a=1;t=0
    for i in range(o):r=r+a*vnoise(P,f,s+i*17);t+=a;a*=g;f*=2.03
    return r/t
def nrm(v):v=np.asarray(v,float);return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def rot(ax,ang):
    ax=nrm(ax);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+math.sin(ang)*K+(1-math.cos(ang))*K@K
class M:
    """頂点: 位置 P, 法線 N, UV(メートル), 色 C=(AO, 角の摩耗, 部品ごとの乱数, 苔/汚れ)、面 F と素材 """
    def __init__(s):s.p=[];s.n=[];s.uv=[];s.c=[];s.f={};s.k=0;s.j=[];s.w=[]
    def add(s,P,F,UV,mat,N=None,edge=0,rnd=None,moss=0,weld=True,J=None,W=None):
        P=np.asarray(P,float).reshape(-1,3);F=np.asarray(F,int).reshape(-1,3)
        if N is None:N=normals(P,F,weld)
        n=len(P);r=rng.random() if rnd is None else rnd
        C=np.zeros((n,4));C[:,0]=1;C[:,1]=edge;C[:,2]=r;C[:,3]=moss
        s.p.append(P);s.n.append(N);s.uv.append(np.asarray(UV,float).reshape(-1,2));s.c.append(C)
        s.j.append(np.zeros((n,4),int) if J is None else J);s.w.append(np.tile([1.,0,0,0],(n,1)) if W is None else W)
        s.f.setdefault(mat,[]).append(F+s.k);s.k+=n;return len(s.p)-1
    def merge(s,o,R=None,t=(0,0,0),sc=1):
        R=np.eye(3) if R is None else R;o.fin()
        s.p.append((o.P*sc)@R.T+np.array(t));s.n.append(o.N@R.T);s.uv.append(o.UV);s.c.append(o.C);s.j.append(o.JJ);s.w.append(o.WW)
        for m,F in o.FF.items():s.f.setdefault(m,[]).append(F+s.k)
        s.k+=len(o.P);return s
    def fin(s):
        s.P=np.concatenate(s.p);s.N=np.concatenate(s.n);s.UV=np.concatenate(s.uv);s.C=np.concatenate(s.c);s.JJ=np.concatenate(s.j);s.WW=np.concatenate(s.w)
        s.FF={m:np.concatenate(f) for m,f in s.f.items()};s.p=[s.P];s.n=[s.N];s.uv=[s.UV];s.c=[s.C];s.j=[s.JJ];s.w=[s.WW];s.f={m:[f] for m,f in s.FF.items()};return s
    def tris(s):s.fin();return sum(len(f) for f in s.FF.values())
def normals(P,F,weld=True):
    a,b,c=P[F[:,0]],P[F[:,1]],P[F[:,2]];fn=np.cross(b-a,c-a)
    if weld:_,inv=np.unique(np.round(P*20000).astype(np.int64),axis=0,return_inverse=True);inv=inv.ravel()
    else:inv=np.arange(len(P))
    A=np.zeros((inv.max()+1,3))
    for k in range(3):np.add.at(A,inv[F[:,k]],fn)
    return nrm(A)[inv]
def gridF(nu,nv,flip=False):
    i=np.arange(nu-1)[:,None]*nv+np.arange(nv-1)[None,:];i=i.ravel()
    q=np.stack([i,i+nv,i+nv+1,i,i+nv+1,i+1],1).reshape(-1,3);return q[:,::-1] if flip else q
def frames(path,up=(0,1,0)):
    p=np.asarray(path,float);t=nrm(np.gradient(p,axis=0));u=np.asarray(up,float);X=[];x=np.cross(u,t[0])
    if np.linalg.norm(x)<.1:x=np.cross([1,0,0.01],t[0])
    for i in range(len(p)):
        x=x-t[i]*(x@t[i]);x=x/np.linalg.norm(x);X.append(x)
    X=np.array(X);return t,X,np.cross(t,X)
def sweep(m,path,prof,mat,scale=None,up=(0,1,0),cap=True,edge=None,rnd=None,moss=0,closed=True,uvs=1,noise=0,nf=6,uo=None,J=None):
    """断面 prof(k,2) を path に沿って動かす"""
    path=np.asarray(path,float);prof=np.asarray(prof,float);n=len(path);t,X,Y=frames(path,up)
    pr=np.vstack([prof,prof[:1]]) if closed else prof;k=len(pr)
    sc=np.ones(n) if scale is None else np.asarray(scale,float)
    if sc.ndim==1:sc=np.stack([sc,sc],1)
    P=path[:,None]+X[:,None]*(pr[None,:,0]*sc[:,None,0])[...,None]+Y[:,None]*(pr[None,:,1]*sc[:,None,1])[...,None]
    if noise:
        d=nrm(P-path[:,None]);P=P+d*(fbm(P,nf,3,int(rng.integers(1000)))*noise)[...,None]
    r=rng.random() if rnd is None else rnd
    uo=rng.random(2)*9 if uo is None else uo
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(path,axis=0),axis=1))]);V=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))])
    UV=np.stack(np.broadcast_arrays(L[:,None]*uvs+uo[0],V[None]*uvs+uo[1]),-1)
    e=0
    if edge is not None:e=np.tile(np.append(edge,edge[0]) if closed else edge,(n,1)).ravel()
    m.add(P,gridF(n,k,True),UV,mat,edge=e,rnd=r,moss=moss)
    if cap and closed:
        for i,s in((0,-1),(n-1,1)):
            C=P[i,:-1];c=C.mean(0);kk=len(C);Q=np.vstack([C,c]);F=[[a,(a+1)%kk,kk] if s>0 else [(a+1)%kk,a,kk] for a in range(kk)]
            uv=np.vstack([prof*sc[i],[0,0]])*uvs+uo
            m.add(Q,F,uv,mat if mat not in('wood','beam','verm') else 'endgrain',N=np.tile(t[i]*s,(kk+1,1)),edge=.6,rnd=r,moss=moss)
def rrect(w,h,b):
    w/=2;h/=2;return np.array([[w,-h+b],[w,h-b],[w-b,h],[-w+b,h],[-w,h-b],[-w,-h+b],[-w+b,-h],[w-b,-h]])
def beam(m,a,b,w,h,mat='beam',bev=None,seg=None,up=(0,1,0),warp=.004,moss=0,rnd=None,taper=None):
    """面取りした角材。少し曲がっていて、角がすり減っている"""
    a=np.asarray(a,float);b=np.asarray(b,float);L=np.linalg.norm(b-a);bev=min(w,h)*.12 if bev is None else bev
    n=(seg or max(2,int(L/.45)))+1;t=np.linspace(0,1,n);e=min(bev,L*.1)/L
    t=np.concatenate([[0],[e],t[1:-1],[1-e],[1]]);path=a+(b-a)*t[:,None]
    sd=int(rng.integers(9999));path=path+np.stack([vnoise(np.stack([t*L*.7,t*0+k,t*0],1),1,sd) for k in range(3)],1)*warp*L**.5
    sc=np.ones(len(t));sc[0]=sc[-1]=1-2*bev/max(w,h)
    if taper is not None:sc*=1+(taper-1)*t
    sweep(m,path,rrect(w,h,bev),mat,scale=sc,up=up,edge=np.ones(8)*.9,moss=moss,rnd=rnd,noise=min(w,h)*.035,nf=3)
def circ(r,k):a=np.arange(k)/k*2*np.pi;return np.stack([np.cos(a)*r,np.sin(a)*r],1)
def tube(m,path,r,mat,k=8,**kw):
    path=np.asarray(path,float);r=np.ones(len(path))*r if np.isscalar(r) else np.asarray(r);sweep(m,path,circ(1,k),mat,scale=r,**kw)
def lathe(m,prof,mat,k=24,moss=0,uvs=1,noise=0,c=(0,0,0),rnd=None,sq=None,edge=0):
    """prof=[(半径,高さ)…]。sq=角数なら多角形"""
    pr=np.asarray(prof,float);a=np.linspace(0,2*np.pi,(sq or k)*1+1)+(np.pi/sq if sq else 0)
    P=np.stack([pr[:,None,0]*np.sin(a),np.broadcast_to(pr[:,None,1],(len(pr),len(a))),pr[:,None,0]*np.cos(a)],-1)
    if noise:P=P+nrm(P*[1,0,1]+1e-6)*(fbm(P+np.array(c),5,4,int(rng.integers(999)))*noise)[...,None]
    L=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(pr,axis=0),axis=1))]);r=pr[:,0].max()
    UV=np.stack(np.broadcast_arrays(a[None]*r,L[:,None]),-1)*uvs+rng.random(2)*5
    F=gridF(len(pr),len(a),True)
    if sq: # 角ばらせる：面ごとに頂点を分ける
        for i in range(sq):
            Q=P[:,i:i+2];m.add(Q.reshape(-1,3)+np.array(c),gridF(len(pr),2,True),UV[:,i:i+2],mat,rnd=rnd,moss=moss,edge=edge)
    else:m.add(P.reshape(-1,3)+np.array(c),F,UV,mat,rnd=rnd,moss=moss,edge=edge)
def surf(m,P,mat,UV=None,flip=False,double=0,**kw):
    """P[nu,nv,3] の面。double>0 なら厚みをつける"""
    nu,nv=P.shape[:2]
    if UV is None:
        du=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P[:,nv//2],axis=0),axis=1))]);dv=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P[nu//2],axis=0),axis=1))])
        UV=np.stack(np.broadcast_arrays(du[:,None],dv[None]),-1)+rng.random(2)*7
    F=gridF(nu,nv,flip);J=kw.pop('J',None);W=kw.pop('W',None);e=kw.pop('edge',0);back=kw.pop('back',True)
    j=None if J is None else J.reshape(-1,4);w=None if W is None else W.reshape(-1,4)
    if not double:m.add(P.reshape(-1,3),F,UV.reshape(-1,2),mat,edge=e,J=j,W=w,**kw);return
    N=normals(P.reshape(-1,3),F).reshape(P.shape);B=P-N*double;kw.setdefault('rnd',rng.random())
    m.add(P.reshape(-1,3),F,UV.reshape(-1,2),mat,edge=e,J=j,W=w,**kw)
    if back:m.add(B.reshape(-1,3),F[:,::-1],UV.reshape(-1,2),mat,edge=e,J=j,W=w,**kw)
    for sl,fl in((np.s_[0,:],0),(np.s_[-1,:],1),(np.s_[:,0],1),(np.s_[:,-1],0)):
        a,b,u=P[sl],B[sl],UV[sl];Q=np.stack([a,b],1);jj=None if J is None else np.stack([J[sl]]*2,1).reshape(-1,4);ww=None if W is None else np.stack([W[sl]]*2,1).reshape(-1,4)
        m.add(Q.reshape(-1,3),gridF(len(a),2,bool(fl)^flip),np.stack([u,u+double],1).reshape(-1,2),mat,edge=1,J=jj,W=ww,**kw)
# ---- Blender ----
def to_bl(m,name,mats=None):
    import bpy
    m.fin();me=bpy.data.meshes.new(name);F=np.concatenate(list(m.FF.values()));me.vertices.add(len(m.P));me.vertices.foreach_set('co',(m.P[:,[0,2,1]]*[1,-1,1]).astype(np.float32).ravel())
    me.loops.add(len(F)*3);me.loops.foreach_set('vertex_index',F.astype(np.int32).ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,len(F)*3,3,dtype=np.int32))
    uv=me.uv_layers.new(name='UV');uv.data.foreach_set('uv',m.UV[F.ravel()].astype(np.float32).ravel())
    mi=np.concatenate([np.full(len(f),i) for i,f in enumerate(m.FF.values())]);me.polygons.foreach_set('material_index',mi.astype(np.int32));me.update()
    me.normals_split_custom_set_from_vertices((m.N[:,[0,2,1]]*[1,-1,1]).astype(np.float32))
    ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT');ca.data.foreach_set('color',m.C.astype(np.float32).ravel())
    if mats:
        for k in m.FF:me.materials.append(mats(k))
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o);return o
def setup(samples=48):
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=False
    w=bpy.data.worlds.new('w');s.world=w;return s
def bake_ao(m,dist=1.2,floor=True,skip=()):
    """Cycles で AO を頂点に焼く"""
    import bpy
    s=bpy.context.scene;s.world.light_settings.distance=dist;o=to_bl(m,'b')
    mt=bpy.data.materials.new('x');mt.use_nodes=True;o.data.materials.append(mt);fl=None
    if floor:bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.01));fl=bpy.context.object
    bpy.ops.object.select_all(action='DESELECT');o.select_set(True);bpy.context.view_layer.objects.active=o
    at=o.data.color_attributes.new('AO','FLOAT_COLOR','POINT');o.data.color_attributes.active_color=at
    s.render.bake.target='VERTEX_COLORS';bpy.ops.object.bake(type='AO')
    v=np.empty(len(m.P)*4,np.float32);o.data.color_attributes['AO'].data.foreach_get('color',v);a=v.reshape(-1,4)[:,0]
    if skip:
        k=np.zeros(len(m.P),bool)
        for x in skip:
            if x in m.FF:k[np.unique(m.FF[x])]=True
        a=np.where(k,np.maximum(a,.55),a)
    m.C[:,0]=np.clip(a,0.04,1);bpy.data.objects.remove(o)
    if fl:bpy.data.objects.remove(fl)
    return m
def decimate(m,ratio):
    """遠くで使う軽い形"""
    import bpy
    o=to_bl(m,'d');md=o.modifiers.new('d','DECIMATE');md.ratio=ratio;dg=bpy.context.evaluated_depsgraph_get();e=o.evaluated_get(dg);me=e.to_mesh()
    P=np.empty(len(me.vertices)*3,np.float32);me.vertices.foreach_get('co',P);P=P.reshape(-1,3)[:,[0,2,1]]*[1,1,-1]
    me.calc_loop_triangles();nl=len(me.loops);li=np.empty(nl,np.int32);me.loops.foreach_get('vertex_index',li);uv=np.empty(nl*2,np.float32);me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
    c=np.empty(len(me.vertices)*4,np.float32);me.color_attributes['Col'].data.foreach_get('color',c);c=c.reshape(-1,4)
    T=np.empty(len(me.loop_triangles)*3,np.int32);me.loop_triangles.foreach_get('loops',T);mi=np.empty(len(me.loop_triangles),np.int32);me.loop_triangles.foreach_get('material_index',mi)
    T=T.reshape(-1,3);N=normals(P,li[T]);r=M();key=np.concatenate([li[:,None],np.round(uv*500).astype(int)],1);_,ix,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
    r.p=[P[li[ix]]];r.n=[N[li[ix]]];r.uv=[uv[ix]];r.c=[c[li[ix]]];r.j=[np.zeros((len(ix),4),int)];r.w=[np.tile([1.,0,0,0],(len(ix),1))];r.k=len(ix)
    names=list(m.FF)
    for i,k in enumerate(names):
        f=inv[T[mi==i]]
        if len(f):r.f[k]=[f]
    e.to_mesh_clear();bpy.data.objects.remove(o);return r.fin()
def sweep_unused(m):
    u=np.unique(np.concatenate(list(m.FF.values())));r=np.full(len(m.P),-1);r[u]=np.arange(len(u))
    for a in('P','N','UV','C','JJ','WW'):setattr(m,a,getattr(m,a)[u])
    m.FF={k:r[f] for k,f in m.FF.items()};return m
def write(path,meshes,skin=False):
    """1つの .bin と目次 .json。位置 int16、法線 int8、UV half float、色 uint8"""
    buf=bytearray();idx={}
    def put(a):
        while len(buf)%4:buf.append(0)
        o=len(buf);buf.extend(a.tobytes());return o
    for name,m in meshes.items():
        m.fin();sweep_unused(m);lo,hi=m.P.min(0),m.P.max(0);c=(lo+hi)/2;h=np.maximum((hi-lo)/2,1e-4)
        q=np.round((m.P-c)/h*32767).astype(np.int16);q4=np.zeros((len(q),4),np.int16);q4[:,:3]=q
        n4=np.zeros((len(q),4),np.int8);n4[:,:3]=np.round(nrm(m.N)*127)
        uv=m.UV-np.floor(m.UV.min(0)) if not skin else m.UV
        e=dict(v=len(q),c=[round(float(x),5) for x in c],h=[round(float(x),5) for x in h],p=put(q4),n=put(n4),uv=put(uv.astype(np.float16)),col=put(np.round(np.clip(m.C,0,1)*255).astype(np.uint8)),g=[])
        if skin:e['j']=put(m.JJ.astype(np.uint8));w=np.round(m.WW*255).astype(int);w[:,0]+=255-w.sum(1);e['w']=put(w.astype(np.uint8))
        F=np.concatenate(list(m.FF.values()));t=np.uint16 if len(q)<65536 else np.uint32;e['i']=put(F.astype(t));e['i32']=int(t is np.uint32);s=0
        for k,f in m.FF.items():e['g'].append([k,s,len(f)*3]);s+=len(f)*3
        idx[name]=e
    open(path+'.bin','wb').write(buf);import gzip;open(path+'.z','wb').write(gzip.compress(bytes(buf),9,mtime=0));json.dump(idx,open(path+'.json','w'),separators=(',',':'));print(path,len(buf)//1024,'KB',{k:sum(g[2] for g in v['g'])//3 for k,v in idx.items()})
