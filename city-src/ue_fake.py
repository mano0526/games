"""にせの unreal。形の大きさは city_parts.json から作り、置いた場所・割り当てを数える"""
import sys,os,json,types,collections,importlib.util
E=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../city-ue/'); MAP=sys.argv[1]; K=100.
fn={'x,-y':lambda x,y:(x,-y),'y,x':lambda x,y:(y,x)}[MAP]; parts=json.load(open(E+'data/city_parts.json')); LOG=collections.Counter(); ACT=[]; ST={}
class V:
    def __init__(s,x=0,y=0,z=0): s.x,s.y,s.z=x,y,z
class Meta(type):
    def __getattr__(c,n):
        if n.startswith('__'): raise AttributeError(n)
        def f(*a,**k):
            LOG[n]+=1
            if n=='connect_material_expressions': LINKS.append((a[2],a[3]))
            return Any()
        return f
LINKS=[]
class Any(metaclass=Meta):
    def __init__(s,*a,**k): s.__dict__['p']=dict(k); s.__dict__['a']=a
    def set_editor_property(s,k,v,*_): s.p[k]=v
    def get_editor_property(s,k): return s.p.setdefault(k,[] if k=='tags' else Any())
    def __getattr__(s,n):
        if n.startswith('__'): raise AttributeError(n)
        def f(*a,**k): LOG[n]+=1; return Any()
        return f
class Mesh(Any):
    def get_name(s): return s.p['n']
    def set_material(s,i,m): LOG['set_material']+=1; assert m is not None
    def get_bounding_box(s):
        q=parts[s.p['n']]; a,b=fn(*q['min'][:2]),fn(*q['max'][:2]); r=types.SimpleNamespace(min=V(min(a[0],b[0])*K,min(a[1],b[1])*K,q['min'][2]*K),max=V(max(a[0],b[0])*K,max(a[1],b[1])*K,q['max'][2]*K)); return r
class Sk(Any): pass
class Seq(Any): pass
class Tex(Any): pass
def slots(f):
    import struct; b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return [m['name'] for m in json.loads(b[20:20+n]).get('materials',[])]
def slot(n): return Any(material_slot_name=n,imported_material_slot_name=n)
def imp(ts):
    for t in ts:
        f=t.p['filename']; assert os.path.exists(f); n=os.path.splitext(os.path.basename(f))[0]; d=t.p['destination_path']+'/'+n
        if f.endswith('glb'): ST[d]=Mesh(n=n,static_materials=[slot(q) for q in slots(f)],body_setup=Any())
        elif '/anim/' in f: assert t.p['options'].p['skeleton']; ST[d]=Seq()
        elif f.endswith('fbx'): ST[d]=Sk(skeleton=Any(),materials=[slot(f'M_{n[3:]}_{k}') for k in('body','outfit','shoes','hair','eyes','brows','lashes')])
        else: ST[d]=Tex()
class Enum:
    pass
def mk(*n): return type('E',(),{q:q for q in n})
class Tools(Any):
    def import_asset_tasks(s,t): imp(t)
    def create_asset(s,n,p,c,f): a=Any(); ST[p+'/'+n]=a; LOG['create']+=1; return a
class Actor(Any): pass
def spawn(c,loc,rot): a=Actor(cls=c.__name__ if hasattr(c,'__name__') else '?',loc=loc,rot=rot); a.__dict__['static_mesh_component']=Any(); a.__dict__['skeletal_mesh_component']=Any(); ACT.append(a); return a
class U(types.ModuleType):
    def __getattr__(s,n):
        if n.startswith('__'): raise AttributeError(n)
        c=type(n,(Any,),{}); setattr(s,n,c); return c
u=U('unreal'); u.Vector=V; u.StaticMesh=Mesh; u.SkeletalMesh=Sk; u.AnimSequence=Seq
u.log=lambda m:print(m); u.log_warning=lambda m:print('警告',m[:1500])
u.EditorAssetLibrary=types.SimpleNamespace(does_asset_exist=lambda p:False,delete_asset=lambda p:1,load_asset=lambda p:ST.get(p),list_assets=lambda d,recursive,include_folder:[k for k in ST if k.startswith(d+'/')],save_directory=lambda *a,**k:1)
u.AssetToolsHelpers=types.SimpleNamespace(get_asset_tools=lambda:Tools())
u.MaterialProperty=mk('MP_BASECOLOR','MP_NORMAL','MP_ROUGHNESS','MP_METALLIC','MP_EMISSIVE_COLOR','MP_OPACITY','MP_OPACITY_MASK','MP_SUBSURFACE_COLOR','MP_CUSTOM_DATA_0','MP_CUSTOM_DATA_1')
for n,v in dict(MaterialSamplerType='SAMPLERTYPE_COLOR SAMPLERTYPE_NORMAL SAMPLERTYPE_MASKS',CustomMaterialOutputType='CMOT_FLOAT1 CMOT_FLOAT2 CMOT_FLOAT3',MaterialShadingModel='MSM_CLEAR_COAT MSM_PREINTEGRATED_SKIN',MaterialUsage='MATUSAGE_SKELETAL_MESH',BlendMode='BLEND_MASKED BLEND_TRANSLUCENT',TextureCompressionSettings='TC_NORMALMAP TC_MASKS',MaterialVectorCoordTransformSource='TRANSFORMSOURCE_WORLD',MaterialVectorCoordTransform='TRANSFORM_TANGENT',FBXImportType='FBXIT_SKELETAL_MESH FBXIT_ANIMATION',CollisionTraceFlag='CTF_USE_COMPLEX_AS_SIMPLE',ComponentMobility='MOVABLE',LightUnits='LUMENS',AnimationMode='ANIMATION_SINGLE_NODE',AttachmentRule='KEEP_WORLD',TranslucencyLightingMode='TLM_SURFACE_PER_PIXEL_LIGHTING').items(): setattr(u,n,mk(*v.split()))
subs={'EditorActorSubsystem':types.SimpleNamespace(spawn_actor_from_class=spawn,get_all_level_actors=lambda:[],destroy_actor=lambda a:1)}
u.get_editor_subsystem=lambda c:subs.get(c.__name__,Any())
class Slow:
    def __init__(s,*a): pass
    def __enter__(s): return Any()
    def __exit__(s,*a): return False
u.ScopedSlowTask=Slow; sys.modules['unreal']=u; sys.dont_write_bytecode=True
sp=importlib.util.spec_from_file_location('m',E+'unreal/import_ameyo.py'); m=importlib.util.module_from_spec(sp); sp.loader.exec_module(m); m.main()
print(collections.Counter(a.p['cls'] for a in ACT)); print({k:LOG[k] for k in('create','set_material','connect_material_expressions','connect_material_property')})
a=[a for a in ACT if a.p['cls']=='SpotLight'][0]; print('街灯0',a.p['loc'].x,a.p['loc'].y,a.p['loc'].z)

a=[a for a in ACT if a.p['cls']=='SkeletalMeshActor']; print('人',[(round(q.p['loc'].x),round(q.p['loc'].y),round(q.p['loc'].z)) for q in a])
