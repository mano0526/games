# スキャンした葉を 「小枝の かたまり」の 板に 焼く： python foliage.py 種類 → w/fol/種類_c.png（色＋形）_n.png（向き）
import bpy,sys,numpy as np,math,os,random
K=sys.argv[1];W=os.environ.get('KW','/tmp/claude-0/s/237236506202/scratchpad/w');PH=W+'/../ph/m';os.makedirs(W+'/fol',exist_ok=True)
SP={'oak':('tree_small_02',['tree_small_02_leaves_a_LOD1','tree_small_02_leaves_b_LOD1','tree_small_02_leaves_c_LOD1'],150,1.0,.62),
    'lin':('island_tree_01',['island_tree_01_leaves_a_LOD1','island_tree_01_leaves_b_LOD1','island_tree_01_leaves_c_LOD1'],260,.95,.62),
    'jac':('jacaranda_tree',['jacaranda_tree_leaves_a_LOD1','jacaranda_tree_leaves_c_LOD1','jacaranda_tree_leaves_d_LOD1'],42,1.0,.6),
    'fir':('fir_tree_01',['fir_tree_01_twig_main_c_LOD1','fir_tree_01_twig_tip_d_LOD1','fir_tree_01_twig_tip_b_LOD1'],0,1.0,1),
    'bush':('shrub_02',None,30,1.0,.6),'grass':('grass_medium_01',None,0,1,1)}[K]
bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene
with bpy.data.libraries.load(f'{PH}/{SP[0]}/{SP[0]}.blend') as (a,b):
    n=SP[1] or [x for x in a.objects if 'LOD0' in x or 'LOD1' in x][:6];n=[x for x in n if x in a.objects] or [x for x in a.objects if any(q in x for q in ('leaves','twig'))][:4];b.objects=n
src=[o for o in b.objects if o and o.type=='MESH'];print(K,[(o.name,len(o.data.polygons),[round(v,2) for v in o.dimensions]) for o in src])
sc.render.engine='CYCLES';sc.cycles.samples=24;sc.render.film_transparent=True;sc.cycles.max_bounces=4;sc.cycles.transparent_max_bounces=32;sc.render.resolution_x=sc.render.resolution_y=1024;sc.view_settings.view_transform='Standard'
rnd=random.Random(3);T=4  # 2×2 の ます
objs=[]
for c in range(4):
    ox=(c%2)*2.2-1.1;oz=(c//2)*2.2-1.1
    if K=='fir':
        for i in range(5):
            o=src[0 if i<3 else rnd.randrange(len(src))].copy();sc.collection.objects.link(o);d=max(o.dimensions);s=1.75/d*(1 if i<3 else .7);o.scale=(s,)*3;o.rotation_euler=(math.pi/2+rnd.uniform(-.25,.25),rnd.uniform(-.35,.35),rnd.uniform(-.2,.2));o.location=(ox+rnd.uniform(-.12,.12),rnd.uniform(-.1,.1),oz-.95);objs.append(o)
    else:
        for i in range(SP[2]):
            o=src[rnd.randrange(len(src))].copy();sc.collection.objects.link(o);a=rnd.uniform(0,6.283);r=math.sqrt(rnd.random())*.72;r*=1+.18*math.sin(a*3+c*2);px,pz=math.cos(a)*r,math.sin(a)*r*.9;d=max(o.dimensions);s=(.62 if K!='bush' else .8)/d*rnd.uniform(.75,1.15);o.scale=(s,)*3
            o.rotation_euler=(rnd.uniform(-.7,.7)+math.pi/2*rnd.choice((0,1)),rnd.uniform(-.7,.7),rnd.uniform(0,6.28));o.location=(ox+px*.95,rnd.uniform(-.35,.35)*(1-r),oz+pz*.95);objs.append(o)
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=4.4;co=bpy.data.objects.new('c',cam);co.location=(0,-10,0);co.rotation_euler=(math.pi/2,0,0);sc.collection.objects.link(co);sc.camera=co
mats={m for o in src for m in o.data.materials if m}
def tex(m):
    img=None;al=None
    for n in m.node_tree.nodes:
        if n.type=='TEX_IMAGE' and n.image:
            f=(n.image.filepath+n.image.name).lower()
            if 'alpha' in f or 'opacity' in f: al=n
            elif 'diff' in f or 'col' in f: img=n
    return img,al
for m in mats:
    nt=m.node_tree;i,a=tex(m);print(m.name,i and i.image.name,a and a.image.name)
def setmat(mode):
    for m in mats:
        nt=m.node_tree;i,a=tex(m);o=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL');e=nt.nodes.new('ShaderNodeEmission');t=nt.nodes.new('ShaderNodeBsdfTransparent');mx=nt.nodes.new('ShaderNodeMixShader')
        if mode=='c': nt.links.new(i.outputs[0],e.inputs[0]) if i else None
        else:
            g=nt.nodes.new('ShaderNodeNewGeometry');v=nt.nodes.new('ShaderNodeVectorMath');v.operation='MULTIPLY_ADD';v.inputs[1].default_value=(.5,-.5,.5);v.inputs[2].default_value=(.5,.5,.5);nt.links.new(g.outputs['Normal'],v.inputs[0]);nt.links.new(v.outputs[0],e.inputs[0])
        src_=a.outputs[0] if a else (i.outputs[1] if i else None)
        if src_: nt.links.new(src_,mx.inputs[0])
        else: mx.inputs[0].default_value=1
        nt.links.new(t.outputs[0],mx.inputs[1]);nt.links.new(e.outputs[0],mx.inputs[2]);nt.links.new(mx.outputs[0],o.inputs[0])
wd=bpy.data.worlds.new('w');sc.world=wd
for md in('c','n'):
    setmat(md);sc.view_settings.view_transform='Standard' if md=='c' else 'Raw';sc.render.filepath=f'{W}/fol/{K}_{md}.png';sc.render.image_settings.color_mode='RGBA';bpy.ops.render.render(write_still=True)
