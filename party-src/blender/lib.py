# 盤面づくりの共通道具（Blender 5.3 / bpy）。 単位：1 = 盤面の 20点。x 右、y 奥（盤面の y は 下向きなので マイナス）、z 上
import bpy,os,sys,math,json,random,time
import numpy as np
from mathutils import Vector,Matrix,Euler,noise as MN
PH=os.environ['PH'];S=os.environ.get('S','.');U=20.
ELEV=math.radians(50);SE,CE=math.sin(ELEV),math.cos(ELEV);X0,X1=-18.,110.;V0,V1=-52.,18.  # 絵が おおう はんい
Q=os.environ.get('Q','lo')
def P(x,y,z=0):return Vector((x/U,-y/U,z))
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU'
    c.use_adaptive_sampling=True;c.adaptive_threshold=.03 if Q!='lo' else .08;c.max_bounces=6;c.diffuse_bounces=3;c.glossy_bounces=2;c.transmission_bounces=4;c.transparent_max_bounces=12;c.caustics_reflective=False;c.caustics_refractive=False;c.sample_clamp_indirect=4
    c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';s.view_settings.view_transform='Raw';return s
# ---- 材質
class NT:
    def __init__(t,tree):t.t=tree;t.n=tree.nodes;t.l=tree.links
    def new(t,k,**a):
        n=t.n.new(k)
        for q,v in a.items():setattr(n,q,v)
        return n
    def set(t,n,i,v):
        s=n.inputs[i]
        if isinstance(v,bpy.types.NodeSocket):t.l.new(v,s)
        elif v is not None:
            if hasattr(v,'__len__') and len(v)==3 and s.type=='RGBA':v=(*v,1)
            s.default_value=v
    def m(t,op,a,b=None,c=None,cl=False):
        n=t.new('ShaderNodeMath',operation=op,use_clamp=cl)
        for i,v in enumerate((a,b,c)):
            if v is not None:t.set(n,i,v)
        return n.outputs[0]
    def mix(t,f,a,b,mode='MIX'):
        n=t.new('ShaderNodeMix',data_type='RGBA',blend_type=mode,clamp_factor=True);t.set(n,0,f);t.set(n,6,a);t.set(n,7,b);return n.outputs[2]
    def ramp(t,f,a,b):  # a→0 b→1
        n=t.new('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP');t.set(n,0,f);t.set(n,1,a);t.set(n,2,b);return n.outputs[0]
    def noise(t,scale,det=4,rough=.55,dist=0,vec=None,out=0):
        n=t.new('ShaderNodeTexNoise');t.set(n,'Scale',scale);t.set(n,'Detail',det);t.set(n,'Roughness',rough);t.set(n,'Distortion',dist)
        t.set(n,'Vector',vec or t.pos());return n.outputs[out]
    def pos(t):return t.new('ShaderNodeNewGeometry').outputs['Position']
    def nz(t):
        n=t.new('ShaderNodeSeparateXYZ');t.set(n,0,t.new('ShaderNodeNewGeometry').outputs['Normal']);return n.outputs[2]
    def attr(t,n,o='Fac'):return t.new('ShaderNodeAttribute',attribute_name=n).outputs[o]
    def hsv(t,c,h=.5,s=1,v=1):
        n=t.new('ShaderNodeHueSaturation');t.set(n,0,h);t.set(n,1,s);t.set(n,2,v);t.set(n,4,c);return n.outputs[0]
    def rnd(t):return t.new('ShaderNodeObjectInfo').outputs['Random']
_im={}
def img(p,data):
    k=(p,data)
    if k not in _im:
        i=bpy.data.images.load(p,check_existing=not data);i.colorspace_settings.name='Non-Color' if data else 'sRGB';_im[k]=i
    return _im[k]
def tex(t,name,scale,uv=False,vec=None,blend=.3,var=1):
    """PBRの絵 → (色,ざらつき,向き)。uv=False なら 箱の貼り方"""
    d=f'{PH}/t/{name}';fs={f.split('.')[0]:f'{d}/{f}' for f in os.listdir(d)}
    mp=t.new('ShaderNodeMapping');t.set(mp,'Scale',(scale,)*3)
    if vec is None:vec=t.new('ShaderNodeTexCoord').outputs['UV'] if uv else t.pos()
    t.set(mp,0,vec);r=[]
    for k,data in(('diff',0),('rough',1),('nor',1)):
        if k not in fs:r.append(None);continue
        n=t.new('ShaderNodeTexImage',image=img(fs[k],bool(data)));
        if not uv:n.projection='BOX';n.projection_blend=blend
        t.set(n,0,mp.outputs[0]);r.append(n.outputs[0])
    return r
_mn={}
def tmean(n):
    if n not in _mn:
        from PIL import Image
        d=f'{PH}/t/{n}';f=[x for x in os.listdir(d) if x.startswith('diff')][0];a=(np.asarray(Image.open(f'{d}/{f}').convert('RGB').resize((64,64)))/255.)**2.2;_mn[n]=float((a*[.2126,.7152,.0722]).sum(2).mean())
    return _mn[n]
def nmap(t,c,st=1.):
    if c is None:return None
    n=t.new('ShaderNodeNormalMap');t.set(n,0,st);t.set(n,1,c);return n.outputs[0]
def bump(t,h,st=.3,dist=.1,nor=None):
    n=t.new('ShaderNodeBump');t.set(n,'Strength',st);t.set(n,'Distance',dist);t.set(n,'Height',h)
    if nor is not None:t.set(n,'Normal',nor)
    return n.outputs[0]
def mat(name,fn):
    m=bpy.data.materials.get(name)
    if m:return m
    m=bpy.data.materials.new(name);m.use_nodes=True;t=NT(m.node_tree);t.n.clear();b=t.new('ShaderNodeBsdfPrincipled');o=t.new('ShaderNodeOutputMaterial');t.l.new(b.outputs[0],o.inputs[0]);t.b=b;t.o=o;t.mat=m
    r=fn(t) or {}
    for k,v in r.items():t.set(b,k,v)
    return m
def srgb(h):
    h=h.lstrip('#');return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(0,2,4))
def tinted(name,texn,scale,col=None,k=.6,uv=False,wear=None,rough=None,st=1.,dirt=.35,val=1.,moss=0):
    """絵を 好きな色へ 染める＋ よごれ・こけ"""
    def f(t):
        c,r,n=tex(t,texn,scale,uv)
        if col is not None:
            # 絵の 平均の明るさで わって、どの絵でも ねらった色に なるように
            mn=tmean(texn);cl_=srgb(col);lc=.2126*cl_[0]+.7152*cl_[1]+.0722*cl_[2];g=t.new('ShaderNodeRGBToBW');t.set(g,0,c);l=t.m('MINIMUM',t.m('POWER',t.m('DIVIDE',g.outputs[0],mn),.75),1.35);l=t.m('MULTIPLY',l,.92)
            v3=t.new('ShaderNodeVectorMath',operation='SCALE');t.set(v3,0,cl_);t.set(v3,3,l);v4=t.new('ShaderNodeVectorMath',operation='SCALE');t.set(v4,0,c);t.set(v4,3,lc/mn*.85);c=t.mix(k,v4.outputs[0],v3.outputs[0])
        big=t.noise(.35,4,.6);c=t.mix(t.m('MULTIPLY',t.ramp(big,.45,.75),dirt),c,t.hsv(c,.5,.9,.55))
        if moss:c=t.mix(t.m('MULTIPLY',t.m('MULTIPLY',t.ramp(t.nz(),.25,.8),t.ramp(t.noise(.9,5),.4,.62)),moss),c,srgb('#5d7c2c'))
        ao=t.new('ShaderNodeAmbientOcclusion',samples=4);t.set(ao,'Distance',1.2);c=t.mix(t.m('MULTIPLY',t.m('SUBTRACT',1,ao.outputs['AO']),.55),c,t.hsv(c,.5,1.1,.35))
        return {'Base Color':c,'Roughness':r if rough is None else rough,'Normal':nmap(t,n,st)}
    return mat(name,f)
def flat(name,col,rough=.6,metal=0,emit=0,nb=.05,nscale=6):
    def f(t):
        c=srgb(col) if isinstance(col,str) else col;v=t.noise(nscale,5);k=t.mix(t.m('MULTIPLY',t.ramp(v,.3,.8),.5),c,tuple(x*.62 for x in c))
        d={'Base Color':k,'Roughness':t.m('ADD',rough-.12,t.m('MULTIPLY',v,.24)),'Metallic':metal,'Normal':bump(t,v,.25,nb)}
        if emit:d['Emission Color']=c;d['Emission Strength']=emit
        return d
    return mat(name,f)
# ---- 形
COL={}
def coll(n):
    if n not in COL:COL[n]=bpy.data.collections.new(n);bpy.context.scene.collection.children.link(COL[n])
    return COL[n]
def obj(name,me,c,m=None,loc=None,rot=None,sc=None):
    o=bpy.data.objects.new(name,me);coll(c).objects.link(o)
    if m:me.materials.clear() if len(me.materials) else None;[me.materials.append(x) for x in(m if isinstance(m,(list,tuple)) else [m])]
    if loc is not None:o.location=loc
    if rot is not None:o.rotation_euler=rot
    if sc is not None:o.scale=(sc,)*3 if not hasattr(sc,'__len__') else sc
    return o
def mesh(name,v,f,uv=None,smooth=True,mi=None):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,p)) for p in v],[],[tuple(map(int,q)) for q in f])
    if uv is not None:
        l=me.uv_layers.new(name='UV');l.data.foreach_set('uv',np.asarray(uv,np.float32).ravel())
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if mi is not None:me.polygons.foreach_set('material_index',mi)
    me.update();return me
def lathe(prof,n=40,a0=0,a1=2*math.pi,us=1.,vs=1.,wob=0,seed=0):
    """(半径,高さ) を回した面。UVは 長さに 比例（絵が のびない）"""
    v=[];f=[];uv=[];cl=abs(a1-a0-2*math.pi)<1e-6;N=n if cl else n+1;L=[0]
    for i in range(1,len(prof)):L.append(L[-1]+math.hypot(prof[i][0]-prof[i-1][0],prof[i][1]-prof[i-1][1]))
    R=max(p[0] for p in prof)
    for r,z in prof:
        for j in range(N):
            a=a0+(a1-a0)*j/n;k=1+wob*MN.noise(Vector((math.cos(a)*2,math.sin(a)*2,z*.6+seed)));v.append((math.cos(a)*r*k,math.sin(a)*r*k,z))
    for i in range(len(prof)-1):
        for j in range(n):
            a,b=i*N+j,i*N+(j+1)%N;f.append((a,b,b+N,a+N));u0,u1=j/n*(a1-a0)*R*us,(j+1)/n*(a1-a0)*R*us;uv+=[(u0,L[i]*vs),(u1,L[i]*vs),(u1,L[i+1]*vs),(u0,L[i+1]*vs)]
    return mesh('lathe',v,f,uv)
def bev(o,w=.05,n=2,ang=35):
    m=o.modifiers.new('b','BEVEL');m.width=w;m.segments=n;m.limit_method='ANGLE';m.angle_limit=math.radians(ang);return o
def boxm(sx,sy,sz,z0=0,taper=1.,us=1.):
    x,y=sx/2,sy/2;v=[(-x,-y,z0),(x,-y,z0),(x,y,z0),(-x,y,z0)]+[(a*taper,b*taper,z0+sz) for a,b in((-x,-y),(x,-y),(x,y),(-x,y))]
    f=[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)];uv=[]
    for q in f:
        p=[Vector(v[i]) for i in q];n=(p[1]-p[0]).cross(p[2]-p[0]).normalized()
        for a in p:uv.append(((a.x if abs(n.x)<.7 else a.y)*us,(a.z if abs(n.z)<.7 else a.y)*us))
    return mesh('box',v,f,uv,False)
def join(objs,name,c):
    """形を1つに（置き場所・変形ごと 焼きつける）"""
    dg=bpy.context.evaluated_depsgraph_get();vs=[];fs=[];uvs=[];mis=[];ms=[];nv=0;sm=[]
    for o in objs:
        e=o.evaluated_get(dg);me=e.to_mesh();M=o.matrix_world if o.parent else o.matrix_basis;n=len(me.vertices);a=np.empty(n*3,np.float32);me.vertices.foreach_get('co',a);a=a.reshape(-1,3)@np.array(M.to_3x3()).T+np.array(M.translation);vs.append(a)
        ul=me.uv_layers.active.data if me.uv_layers.active else None;mm=[]
        for m in me.materials:
            m=m.original if m else None
            if m not in ms:ms.append(m)
            mm.append(ms.index(m))
        for p in me.polygons:
            fs.append(tuple(i+nv for i in p.vertices));mis.append(mm[min(p.material_index,len(mm)-1)] if mm else 0);sm.append(p.use_smooth)
            uvs+=[tuple(ul[i].uv) for i in p.loop_indices] if ul else [(0,0)]*len(p.vertices)
        nv+=n;e.to_mesh_clear()
    me=mesh(name,np.concatenate(vs),fs,uvs,False,mis);me.polygons.foreach_set('use_smooth',sm);[me.materials.append(m) for m in ms]
    for o in objs:bpy.data.objects.remove(o)
    return me
_as={}
def asset(blend,match,sat=None,hue=.5,val=1.):
    k=(blend,match)
    if k in _as:return _as[k]
    p=f'{PH}/m/{blend}/{blend}.blend'
    with bpy.data.libraries.load(p) as(a,b):b.objects=[n for n in a.objects if n==match]
    o=b.objects[0];bpy.context.scene.collection.objects.link(o);dg=bpy.context.evaluated_depsgraph_get();dg.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(dg),depsgraph=dg);bpy.context.scene.collection.objects.unlink(o)
    for m in me.materials:
        if not m or m.get('ok'):continue
        m['ok']=1
        for n in m.node_tree.nodes:
            if n.type=='TEX_IMAGE' and n.image and not n.image.packed_file:
                f=f"{PH}/m/{blend}/textures/{os.path.basename(n.image.filepath.replace(chr(92),'/'))}"
                if os.path.exists(f):n.image.filepath=f
        if sat is not None:
            t=NT(m.node_tree);b=next((n for n in t.n if n.type=='BSDF_PRINCIPLED'),None)
            if b and b.inputs['Base Color'].links:t.set(b,'Base Color',t.hsv(b.inputs['Base Color'].links[0].from_socket,hue,sat,val))
    _as[k]=me;return me
def scatter(name,pts,rot,sc,idx,meshes,c):
    """たくさんの写しを 置く（1つの物＝軽い）"""
    n=len(pts)
    if not n:return None
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(p) for p in np.asarray(pts,float)],[],[])
    a=me.attributes.new('rot','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',np.asarray(rot,np.float32).ravel())
    a=me.attributes.new('sc','FLOAT_VECTOR','POINT');s=np.asarray(sc,np.float32);s=np.repeat(s[:,None],3,1) if s.ndim==1 else s;a.data.foreach_set('vector',s.ravel())
    a=me.attributes.new('ix','INT','POINT');a.data.foreach_set('value',np.asarray(idx,np.int32))
    src=bpy.data.collections.new(name+'_s')
    for i,m in enumerate(meshes):src.objects.link(bpy.data.objects.new(f'{name}_{i:03d}',m))
    o=obj(name,me,c);g=bpy.data.node_groups.new(name,'GeometryNodeTree');g.interface.new_socket('G',in_out='INPUT',socket_type='NodeSocketGeometry');g.interface.new_socket('G',in_out='OUTPUT',socket_type='NodeSocketGeometry')
    N=g.nodes;L=g.links;i=N.new('NodeGroupInput');out=N.new('NodeGroupOutput');p=N.new('GeometryNodeInstanceOnPoints');ci=N.new('GeometryNodeCollectionInfo');ci.inputs[0].default_value=src;ci.inputs['Separate Children'].default_value=True
    def at(nm,ty):q=N.new('GeometryNodeInputNamedAttribute');q.data_type=ty;q.inputs[0].default_value=nm;return next(s for s in q.outputs if s.enabled and s.name=='Attribute')
    L.new(i.outputs[0],p.inputs['Points']);L.new(ci.outputs[0],p.inputs['Instance']);p.inputs['Pick Instance'].default_value=True;L.new(at('ix','INT'),p.inputs['Instance Index'])
    e=N.new('FunctionNodeEulerToRotation');L.new(at('rot','FLOAT_VECTOR'),e.inputs[0]);L.new(e.outputs[0],p.inputs['Rotation']);L.new(at('sc','FLOAT_VECTOR'),p.inputs['Scale']);L.new(p.outputs[0],out.inputs[0])
    md=o.modifiers.new('g','NODES');md.node_group=g;return o
# ---- 高さの地図
def smooth(a,b,x):t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def fbm(x,y,s,seed=0,oct=4):
    """なめらかな むら（−1〜1くらい）"""
    r=np.random.RandomState(seed);o=np.zeros_like(x,dtype=float);a=1.;tot=0
    for k in range(oct):
        G=r.rand(257,257)*2-1;G[256]=G[0];G[:,256]=G[:,0];u=(x*s*2**k+31.7*k)%256;v=(y*s*2**k+17.3*k)%256;i=u.astype(int);j=v.astype(int);fu=u-i;fv=v-j;fu=fu*fu*(3-2*fu);fv=fv*fv*(3-2*fv)
        o+=a*((G[i,j]*(1-fu)+G[i+1,j]*fu)*(1-fv)+(G[i,j+1]*(1-fu)+G[i+1,j+1]*fu)*fv);tot+=a;a*=.5
    return o/tot*1.6
def segdist(x,y,segs,w=None):
    """点から 線の集まりまでの 近さ（盤面の点）と いちばん近い所の値"""
    d=np.full(x.shape,1e9);val=np.zeros(x.shape)
    for a,b,*h in segs:
        ax,ay=a;bx,by=b;l=(bx-ax)**2+(by-ay)**2+1e-9;t=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/l,0,1);q=np.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay));m=q<d;d=np.where(m,q,d)
        if h:val=np.where(m,h[0]+(h[1]-h[0])*t,val)
    return d,val
class Land:
    """高さの表。H(x,y) は 盤面の点で"""
    def __init__(s,fn,x0=-480,x1=2320,y0=-900,y1=1500,st=5):
        s.x0,s.y0,s.st=x0,y0,st;s.X,s.Y=np.meshgrid(np.arange(x0,x1+1,st,float),np.arange(y0,y1+1,st,float),indexing='ij');s.Z,s.M=fn(s.X,s.Y)
    def at(s,x,y,A=None):
        A=s.Z if A is None else A;u=np.clip((np.asarray(x,float)-s.x0)/s.st,0,A.shape[0]-1.001);v=np.clip((np.asarray(y,float)-s.y0)/s.st,0,A.shape[1]-1.001);i=u.astype(int);j=v.astype(int);fu=u-i;fv=v-j
        return (A[i,j]*(1-fu)+A[i+1,j]*fu)*(1-fv)+(A[i,j+1]*(1-fu)+A[i+1,j+1]*fu)*fv
    def slope(s,x,y,e=6):return np.hypot(s.at(x+e,y)-s.at(x-e,y),s.at(x,y+e)-s.at(x,y-e))/(2*e/U)
    def mesh(s,m,c='T',name='land'):
        nx,ny=s.X.shape;v=np.stack([s.X/U,-s.Y/U,s.Z],-1).reshape(-1,3);i=np.arange(nx*ny).reshape(nx,ny);f=np.stack([i[:-1,1:],i[1:,1:],i[1:,:-1],i[:-1,:-1]],-1).reshape(-1,4)
        me=bpy.data.meshes.new(name);me.vertices.add(len(v));me.vertices.foreach_set('co',v.astype(np.float32).ravel());me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.astype(np.int32).ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,4,dtype=np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(f),bool));me.update(calc_edges=True)
        for k,a in s.M.items():q=me.attributes.new(k,'FLOAT','POINT');q.data.foreach_set('value',a.astype(np.float32).ravel())
        return obj(name,me,c,m)
def poisson(n,box,rad,ok,seed=1,tries=30):
    """すき間 rad を あけた ばらまき"""
    r=np.random.RandomState(seed);x0,x1,y0,y1=box;G={};out=[];
    for k in range(n*tries):
        x,y=r.uniform(x0,x1),r.uniform(y0,y1);R=rad(x,y) if callable(rad) else rad;i,j=int(x//R),int(y//R)
        if any((x-a)**2+(y-b)**2<R*R for di in(-1,0,1) for dj in(-1,0,1) for a,b in G.get((i+di,j+dj),())):continue
        if not ok(x,y):continue
        G.setdefault((i,j),[]).append((x,y));out.append((x,y))
        if len(out)>=n:break
    return np.array(out) if out else np.zeros((0,2))
# ---- 光・カメラ・描く
def sun(col=(1,.90,.74),e=4.2,d=(-.45,-.55,.75),ang=1.6):
    l=bpy.data.lights.new('sun','SUN');l.energy=e;l.color=col;l.angle=math.radians(ang);o=bpy.data.objects.new('sun',l);bpy.context.scene.collection.objects.link(o);o.rotation_euler=Vector(d).to_track_quat('Z','Y').to_euler();return o
def world(top=(.30,.50,.95),hor=(.75,.86,1.),gr=(.30,.34,.22),k=1.):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;t=NT(w.node_tree);bg=next(n for n in t.n if n.type=='BACKGROUND');n=t.new('ShaderNodeSeparateXYZ');t.set(n,0,t.new('ShaderNodeTexCoord').outputs['Generated']);z=n.outputs[2]
    c=t.mix(t.ramp(z,0,.7),hor,top);c=t.mix(t.ramp(z,.02,-.05),c,gr);t.set(bg,0,c);t.set(bg,1,k)
def camera():
    s=bpy.context.scene;c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=X1-X0;c.clip_end=600;o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;D=200
    v=(V0+V1)/2;up=Vector((0,SE,CE));d=Vector((0,CE,-SE));o.location=Vector(((X0+X1)/2,0,0))+up*v-d*D;o.rotation_euler=(math.pi/2-ELEV,0,0);return o
def render(out,layers,spp,w,box=None):
    """T＝地面だけ（物の影は のこす）、P0… ＝物だけ（すけ）。色と 奥行きを npz へ"""
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=int(round(w*(V1-V0)/(X1-X0)));s.render.resolution_percentage=100;s.cycles.samples=spp;s.render.film_transparent=True;vl=bpy.context.view_layer;vl.use_pass_z=True
    s.render.image_settings.media_type='MULTI_LAYER_IMAGE';s.render.image_settings.file_format='OPEN_EXR_MULTILAYER';s.render.image_settings.color_depth='32'
    if box:s.render.use_border=True;s.render.use_crop_to_border=True;s.render.border_min_x,s.render.border_min_y,s.render.border_max_x,s.render.border_max_y=box
    for L in layers:
        for n,c in COL.items():
            for o in c.objects:o.visible_camera=(n==L)
        t=time.time();s.render.filepath=f'{out}_{L}.exr';bpy.ops.render.render(write_still=True);print('描いた',L,round(time.time()-t),'秒',flush=True)
