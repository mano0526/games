# 形づくりの道具。座標は x=後ろ向き（機首0→尾部）、y=左、z=上（メートル）
import bpy,bmesh,numpy as np,math,os
from mathutils import Matrix,Vector
OUT=os.environ.get('AK_OUT','/tmp/ak');os.makedirs(OUT,exist_ok=True)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def smooth_interp(xs,ys,x):
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(xs,ys)(x)
def mk(name,V,F,pid=0,uv=None,sm=True):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,v)) for v in V],[],[tuple(map(int,f)) for f in F]);me.update()
    o=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(o)
    b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free()
    tag(o,pid,uv if uv is not None and len(uv)==len(me.vertices) else None)
    for p in me.polygons:p.use_smooth=sm
    return o
def tag(o,pid,uv=None):
    # 部品の番号と その部品の中の位置（板の割りつけ用）を 頂点に書く
    me=o.data
    a=me.attributes.get('pid') or me.attributes.new('pid','FLOAT_VECTOR','POINT')
    n=len(me.vertices);d=np.zeros((n,3),np.float32);d[:,0]=pid
    if uv is not None:d[:,1:]=uv
    a.data.foreach_set('vector',d.ravel())
def ring(w,zt,zb,p=2.,pb=None,n=48,zc=0,y0=0):
    # 上と下で ちがう丸みの だ円に近い断面
    pb=pb or p;t=np.linspace(0,2*np.pi,n,endpoint=False);c,s=np.cos(t),np.sin(t)
    up=s>=0;pp=np.where(up,p,pb)
    r=(np.abs(c)**pp+np.abs(s)**pp)**(-1/pp)
    return np.stack([y0+w*r*c,zc+np.where(up,zt,zb)*r*s],1)
def loft(name,xs,rings,pid=0,cap=(1,1),close=True):
    n=len(rings[0]);V=[];F=[]
    for x,r in zip(xs,rings):
        for i,(y,z) in enumerate(r):
            xx=x[i] if hasattr(x,'__len__') else x;V.append((xx,y,z))
    for i in range(len(rings)-1):
        for j in range(n if close else n-1):
            k=(j+1)%n;F.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    if cap[0]:F.append(tuple(range(n)))
    if cap[1]:F.append(tuple((len(rings)-1)*n+i for i in range(n))[::-1])
    return mk(name,V,F,pid)
def foil(nc=22,te=.004):
    # 超音速機むきの うすい翼の断面（上面・下面）。前縁は 小さい丸み、後縁は 少しだけ厚みを残す
    c=(1-np.cos(np.linspace(0,np.pi,nc)))/2
    t=1.9*(.30*np.sqrt(c)-.10*c-.36*c**2+.28*c**3-.12*c**4)+te
    t=np.maximum(t,te*.5);t[0]=0
    return c,t
def wing(name,st,pid,nc=22,up=(0,0,1),span=(0,1,0),org=(0,0,0),camber=0,ns=None):
    """st: [(翼幅の位置, 前縁x, 後縁x, 厚み比, z)]。翼の平面を span/up で 向ける"""
    c,t=foil(nc);st=np.array(st,float)
    if ns:
        s=np.linspace(0,1,ns)*(st[-1,0]-st[0,0])+st[0,0]
        s=np.unique(np.concatenate([s,st[:,0]]));st=np.stack([s]+[np.interp(s,st[:,0],st[:,i]) for i in range(1,5)],1)
    up,span,org=[np.array(a,float) for a in(up,span,org)];V=[];uv=[];F=[];m=2*nc-2
    for q,(y,l,r,th,z) in enumerate(st):
        ch=r-l
        pr=[(c[i],t[i]) for i in range(nc)]+[(c[i],-t[i]) for i in range(nc-2,0,-1)]
        for a,b in pr:
            V.append(org+np.array([l+a*ch,0,0])+span*y+up*(z+b*ch*th+camber*ch*4*a*(1-a)));uv.append((a,y))
    n=len(st)
    for i in range(n-1):
        for j in range(m):
            k=(j+1)%m;F.append((i*m+j,i*m+k,(i+1)*m+k,(i+1)*m+j))
    F.append(tuple(range(m)));F.append(tuple((n-1)*m+i for i in range(m))[::-1])
    o=mk(name,V,F,pid)
    # 頂点の順は変わりうるので 位置から 計算しなおす
    P=np.array([v.co for v in o.data.vertices])-org;y=P@span
    L=np.interp(y,st[:,0],st[:,1]);R=np.interp(y,st[:,0],st[:,2]);tag(o,pid,np.stack([(P[:,0]-L)/(R-L+1e-6),y],1));return o
def tube(name,pts,r,pid=0,n=10,cap=(1,1)):
    # 通り道にそった 管。r は 数か 並び
    P=np.array(pts,float);r=np.broadcast_to(r,(len(P),));T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9
    V=[];F=[];u=np.array([0,0,1.]) if abs(T[0][2])<.9 else np.array([1.,0,0])
    for p,t,q in zip(P,T,r):
        a=np.cross(t,u);a/=np.linalg.norm(a)+1e-9;b=np.cross(a,t)
        for k in range(n):th=2*np.pi*k/n;V.append(p+q*(np.cos(th)*a+np.sin(th)*b))
    for i in range(len(P)-1):
        for j in range(n):k=(j+1)%n;F.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    if cap[0]:F.append(tuple(range(n)))
    if cap[1]:F.append(tuple((len(P)-1)*n+i for i in range(n)))
    return mk(name,V,F,pid)
def revolve(name,prof,pid=0,n=40,org=(0,0,0),axis='x'):
    V=[];F=[];m=len(prof)
    for x,r in prof:
        for k in range(n):
            t=2*np.pi*k/n;a=(x,r*np.cos(t),r*np.sin(t)) if axis=='x' else (r*np.cos(t),r*np.sin(t),x);V.append(np.add(a,org))
    for i in range(m-1):
        for j in range(n):k=(j+1)%n;F.append((i*n+j,i*n+k,(i+1)*n+k,(i+1)*n+j))
    return mk(name,V,F,pid)
def box(name,c,s,pid=0,bev=.0,rot=None,seg=2):
    x,y,z=[a/2 for a in s];V=[(i*x,j*y,k*z) for i in(-1,1) for j in(-1,1) for k in(-1,1)]
    F=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
    o=mk(name,V,F,pid,sm=False)
    if bev:mod(o,'BEVEL',width=bev,segments=seg,limit_method='ANGLE');tag(o,pid)
    M=Matrix.Translation(c)
    if rot is not None:M=M@rot
    o.data.transform(M);return o
def mod(o,t,apply=True,**k):
    m=o.modifiers.new(t,t)
    for a,b in k.items():setattr(m,a,b)
    if apply:
        bpy.context.view_layer.objects.active=o
        with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o]):bpy.ops.object.modifier_apply(modifier=m.name)
def join(obs,name):
    obs=[o for o in obs if o]
    with bpy.context.temp_override(active_object=obs[0],object=obs[0],selected_objects=obs,selected_editable_objects=obs):bpy.ops.object.join()
    obs[0].name=name;obs[0].data.name=name;return obs[0]
def dup(o,name=None,M=None):
    d=o.copy();d.data=o.data.copy();bpy.context.scene.collection.objects.link(d)
    if name:d.name=name
    if M is not None:
        d.data.transform(M)
        if M.determinant()<0:d.data.flip_normals()
    return d
MY=Matrix.Diagonal((1,-1,1,1))
def mirror(o,name=None):return dup(o,name,MY)
def remesh(o,v=.03,sm=6,faces=None,pid=0):
    mod(o,'REMESH',mode='VOXEL',voxel_size=v,use_smooth_shade=True)
    mod(o,'SMOOTH',factor=.5,iterations=sm)
    if faces:mod(o,'DECIMATE',ratio=min(1,faces/len(o.data.polygons)/2))
    tag(o,pid)
    for p in o.data.polygons:p.use_smooth=True
    return o
def cut(o,c,op='DIFFERENCE',pid=None):
    mod(o,'BOOLEAN',object=c,operation=op,solver='EXACT');bpy.data.objects.remove(c)
def shade(o,ang=35):
    with bpy.context.temp_override(object=o,active_object=o,selected_objects=[o],selected_editable_objects=[o]):bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang))
def tris(o):o.data.calc_loop_triangles();return len(o.data.loop_triangles)
# ---- UV を ひらいて、位置・法線・部品番号・かげ を 絵に焼く
def unwrap(obs,ang=50,margin=.0018):
    for o in bpy.context.scene.objects:o.select_set(False)
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0]
    bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(ang),island_margin=margin,area_weight=0,correct_aspect=False,scale_to_bounds=False)
    bpy.ops.object.mode_set(mode='OBJECT')
def bake(obs,name,res=4096,ao=48,occl=()):
    sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.render.bake.margin=10
    m=bpy.data.materials.new('bk');m.use_nodes=True;nt=m.node_tree;nt.nodes.clear()
    im=nt.nodes.new('ShaderNodeTexImage');out=nt.nodes.new('ShaderNodeOutputMaterial');em=nt.nodes.new('ShaderNodeEmission');nt.links.new(em.outputs[0],out.inputs[0])
    ge=nt.nodes.new('ShaderNodeNewGeometry');at=nt.nodes.new('ShaderNodeAttribute');at.attribute_name='pid'
    aon=nt.nodes.new('ShaderNodeAmbientOcclusion');aon.inputs['Distance'].default_value=2.5;aon.samples=16
    for o in obs:o.data.materials.clear();o.data.materials.append(m)
    for o in sc.objects:o.select_set(o in obs)
    bpy.context.view_layer.objects.active=obs[0];nt.nodes.active=im
    R={}
    for k,sock,sp in(('pos',ge.outputs['Position'],1),('nrm',ge.outputs['Normal'],1),('pid',at.outputs['Vector'],1),('ao',aon.outputs['Color'],max(1,ao//16))):
        I=bpy.data.images.new(k,res,res,float_buffer=True,alpha=True);I.colorspace_settings.name='Non-Color';I.generated_color=(0,0,0,0);im.image=I
        nt.links.new(sock,em.inputs[0]);sc.cycles.samples=sp;sc.render.bake.use_clear=True
        bpy.ops.object.bake(type='EMIT',margin=10)
        a=np.empty(res*res*4,np.float32);I.pixels.foreach_get(a);R[k]=a.reshape(res,res,4)[::-1];bpy.data.images.remove(I)
    np.savez(f'{OUT}/{name}_bk.npz',pos=R['pos'][...,:3].astype(np.float32),nrm=R['nrm'][...,:3].astype(np.float16),pid=R['pid'][...,:3].astype(np.float32),ao=R['ao'][...,0].astype(np.float16),a=R['pos'][...,3]>.5)
def export(name,obs=None,flip=True):
    # ゲームでは −z が前・+y が上。x(後ろ)→ +z、y(左)→ −x、z(上)→ +y
    for o in bpy.context.scene.objects:o.select_set(obs is None or o in obs)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{name}.glb',use_selection=True,export_apply=True,export_yup=False,export_attributes=False,export_materials='EXPORT',export_image_format='NONE',export_extras=True)
def pivot(o,p):
    # 原点を ちょうつがいの位置へ
    o.data.transform(Matrix.Translation(-Vector(p)));o.location=p
