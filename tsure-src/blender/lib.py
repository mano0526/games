# 共通：読みこみ・部品づくり・書き出し（env S＝作業場所。S/ph に Poly Haven の CC0 素材）
import bpy,bmesh,math,os,sys,json,random
import numpy as np
from mathutils import Vector as V,Matrix,noise,Euler
S=os.environ['S'];PH=S+'/ph';OUT=S+'/kit';os.makedirs(OUT,exist_ok=True)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def link(o):bpy.context.scene.collection.objects.link(o);return o
def act(o):
    for q in bpy.context.selected_objects:q.select_set(False)
    o.select_set(True);bpy.context.view_layer.objects.active=o
def mod(o,t,**k):
    m=o.modifiers.new('m',t)
    for a,b in k.items():setattr(m,a,b)
    act(o);bpy.ops.object.modifier_apply(modifier=m.name);return o
def tris(o):return sum(len(p.vertices)-2 for p in o.data.polygons)
def dec(o,n):
    t=tris(o)
    if t>n:mod(o,'DECIMATE',ratio=n/t)
    return o
def copy(o,n=None):
    q=o.copy();q.data=o.data.copy();q.name=n or o.name;return link(q)
def ph(name,objs,lod=0):
    """Poly Haven の モデルから 物を 取り出し、置き場所を 0 に"""
    f=f'{PH}/m/{name}/{name}.blend'
    with bpy.data.libraries.load(f) as (a,b):b.objects=[x for x in objs]
    R=[]
    for o in b.objects:
        link(o);o.hide_viewport=o.hide_render=False;o.parent=None
        for m in list(o.modifiers):o.modifiers.remove(m)
        me=o.data
        if me.users>1:o.data=me.copy()
        o.data.transform(Matrix.Diagonal((*o.scale,1)));o.matrix_world=Matrix();R.append(o)
    return R
def bb(o):
    a=np.empty(len(o.data.vertices)*3,'f');o.data.vertices.foreach_get('co',a);a=a.reshape(-1,3);return a
def setv(o,a):o.data.vertices.foreach_set('co',np.asarray(a,'f').ravel());o.data.update()
def center(o,mode='mid'):
    a=bb(o);lo,hi=a.min(0),a.max(0);c=(lo+hi)/2
    if mode=='top':c[2]=hi[2]
    if mode=='bot':c[2]=lo[2]
    setv(o,a-c);return o
def mat(n):
    m=bpy.data.materials.get(n) or bpy.data.materials.new(n);return m
def paint(o,n):
    o.data.materials.clear();o.data.materials.append(mat(n));return o
def join(L,n):
    act(L[0])
    for o in L[1:]:o.select_set(True)
    bpy.ops.object.join();o=bpy.context.view_layer.objects.active;o.name=n;return o
def mesh(n,v,f,m=None,uv=None):
    me=bpy.data.meshes.new(n);me.from_pydata([tuple(p) for p in v],[],f);me.update();o=link(bpy.data.objects.new(n,me))
    if m:paint(o,m)
    if uv is not None:
        l=me.uv_layers.new(name='UVMap');l.data.foreach_set('uv',np.asarray(uv,'f').ravel())
    return o
def boxuv(o,sc=.5,rot=None,seed=0,ax=None):
    """面の むきごとに 平らに はる（1m＝sc）。木は ax＝木目の むき"""
    me=o.data;l=me.uv_layers.active or me.uv_layers.new(name='UVMap');r=random.Random(seed);u0,v0=r.random(),r.random();U=np.empty(len(me.loops)*2,'f')
    for p in me.polygons:
        n=p.normal;k=max(range(3),key=lambda i:abs(n[i]))
        for i in p.loop_indices:
            c=me.vertices[me.loops[i].vertex_index].co
            if ax is None:a=[(c.y,c.z),(c.x,c.z),(c.x,c.y)][k]
            else:
                b=[q for q in range(3) if q!=ax]
                a=(c[b[0]]+c[b[1]],c[ax]) if k!=ax else (c[b[0]],c[b[1]])
            U[i*2]=a[0]*sc+u0;U[i*2+1]=a[1]*sc+v0
    l.data.foreach_set('uv',U)
def shade(o,ang=40):
    act(o);bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang));return o
def fbm(p,o=4,s=1.):return noise.fractal(V(p)*s,1.,2.,o,noise_basis='PERLIN_ORIGINAL')
def rough(o,a=.01,s=3.,o2=3,seed=0):
    """手で けずったような ゆらぎ"""
    b=bb(o);me=o.data;n=np.empty(len(b)*3,'f');me.vertices.foreach_get('normal',n);n=n.reshape(-1,3)
    d=np.array([fbm((p[0]*s+seed*7.1,p[1]*s+3.3,p[2]*s),o2) for p in b]);setv(o,b+n*(d*a)[:,None]);return o
KIT={}
def put(name,hi,lo=None,col=None,mt=0,nlo=.22,ncol=220,colbox=None):
    """1つの 部品として のこす：近い形・遠い形・当たり"""
    hi.name=name
    if lo is None:lo=dec(copy(hi,name+'_lo'),max(60,int(tris(hi)*nlo)))
    lo.name=name+'_lo'
    if col is None:
        col=copy(hi,'c');mod(col,'WELD',merge_threshold=.004);dec(col,ncol)
    mod(col,'TRIANGULATE');a=bb(col);F=[tuple(p.vertices) for p in col.data.polygons]
    # Blender (x,y,z上) → ゲーム (x, z, -y)
    v=[round(float(x),3) for p in a for x in (p[0],p[2],-p[1])];f=[int(i) for q in F for i in q]
    KIT[name]=dict(mt=mt,v=v,f=f);bpy.data.objects.remove(col);return hi
def save(tag):
    json.dump(KIT,open(f'{OUT}/{tag}.json','w'),separators=(',',':'))
    keep=set(KIT)|{k+'_lo' for k in KIT}
    for o in list(bpy.data.objects):
        if o.name not in keep:bpy.data.objects.remove(o)
    for o in bpy.data.objects:
        mod(o,'TRIANGULATE')
        while len(o.data.uv_layers)>1:o.data.uv_layers.remove(o.data.uv_layers[-1])
        if o.data.uv_layers:o.data.uv_layers[0].name='UVMap'
        o.data.uv_layers and None
    for m in bpy.data.materials:m.use_nodes=False
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{tag}.glb',export_format='GLB',export_materials='EXPORT',export_image_format='NONE',export_yup=True,export_attributes=False,export_vertex_color='ACTIVE' if os.environ.get('VC') else 'NONE',export_animations=False)
    print('SAVED',tag,len(KIT),sum(tris(o) for o in bpy.data.objects))
