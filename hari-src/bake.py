# 光の焼きこみ：時間帯ごとに（1）部屋の中の まわりの明るさ (2) はね返った光を 計算して 1枚の絵にする。太陽の直接の光は ゲーム側で 動く影として つける
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from common import *
import bpy, math, OpenEXR
from mathutils import Vector
MODE=sys.argv[sys.argv.index('--')+1]; WHAT=sys.argv[sys.argv.index('--')+2]
RES=int(os.environ.get('RES',2048)); SPP=int(os.environ.get('SPP',256))
bpy.ops.wm.open_mainfile(filepath=f'{OUT}/barn.blend'); sc=bpy.context.scene
objs=[o for o in bpy.data.objects if o.type=='MESH' and not o.name.startswith('ph_')]
# 真ん中の わらの山（影と はね返りのため）
g=np.linspace(-3,3,90); X,Y=np.meshgrid(g,g); R=np.hypot(X,Y); H=1.18*np.clip(1-(R/2.35)**2,0,1)**.85-.02-.4*(R>2.33); V=np.c_[X.ravel(),Y.ravel()+.8,H.ravel()]; i=(np.arange(89)[:,None]*90+np.arange(89)[None]).ravel(); me=bpy.data.meshes.new('mound'); me.from_pydata(V.tolist(),[],np.c_[i,i+1,i+91,i+90].tolist()); me.update(); mo=bpy.data.objects.new('mound',me); bpy.context.collection.objects.link(mo); uv=me.uv_layers.new(name='UVMap'); vi=np.zeros(len(me.loops),int); me.loops.foreach_get('vertex_index',vi); uv.data.foreach_set('uv',(V[vi,:2]/1.2).astype(np.float32).ravel()); m=bpy.data.materials.new('mound'); m.use_nodes=True; nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'{OUT}/hay_c.png'); nt.links.new(t.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); nt.nodes['Principled BSDF'].inputs['Roughness'].default_value=.8; me.materials.append(m)
# 太陽の向き（光の進む向き）・色・強さ、空
P=dict(asa=dict(d=(-.62,.42,-.66),c=(1,.87,.70),e=7.0,sky=((.42,.62,1.0),(.95,.90,.82)),s=1.25),
       yuu=dict(d=(-.925,-.33,-.26),c=(1,.52,.22),e=8.0,sky=((.23,.31,.58),(1.0,.56,.30)),s=.8),
       yoru=dict(d=(-.60,.42,-.68),c=(.50,.67,1.),e=.42,sky=((.05,.085,.19),(.10,.14,.24)),s=.10),
       ame=dict(d=(-.42,.80,-.43),c=(1,1,1),e=0.,sky=((.44,.52,.62),(.62,.68,.74)),s=.72))[MODE]
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; bg=nt.nodes['Background']; tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Generated'],sx.inputs[0]); cr=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(sx.outputs[2],cr.inputs[0]); cr.color_ramp.elements[0].color=(*[c*P['s'] for c in P['sky'][1]],1); cr.color_ramp.elements[1].color=(*[c*P['s'] for c in P['sky'][0]],1); cr.color_ramp.elements[1].position=.65; nt.links.new(cr.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1
sun=None
if P['e']>0:
    L=bpy.data.lights.new('sun','SUN'); L.energy=P['e']; L.color=P['c']; L.angle=.009; sun=bpy.data.objects.new('sun',L); sun.rotation_euler=Vector(P['d']).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(sun)
def lamp(loc,e,c=(1,.52,.20)):
    L=bpy.data.lights.new('l','POINT'); L.energy=e; L.color=c; L.shadow_soft_size=.05; o=bpy.data.objects.new('l',L); o.location=loc; bpy.context.collection.objects.link(o); return o
lamps=[]
if MODE in('yoru','ame'): lamps=[lamp((1.7,3.108,1.735),34 if MODE=='yoru' else 16),lamp((4.35,-3.6,1.022),12 if MODE=='yoru' else 0)]
sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.max_bounces=8; c.diffuse_bounces=6; c.glossy_bounces=2; c.sample_clamp_indirect=8; c.use_adaptive_sampling=True; c.adaptive_threshold=.02; c.caustics_reflective=False; c.caustics_refractive=False
sc.view_settings.view_transform='AgX'
if WHAT=='lm':
    c.samples=SPP; img=bpy.data.images.new('lm',RES,RES,float_buffer=True,alpha=False); sc.render.bake.margin=3; sc.render.bake.use_clear=False
    for o in objs:
        for m in o.data.materials: n=m.node_tree.nodes.new('ShaderNodeTexImage'); n.image=img; m.node_tree.nodes.active=n
        o.data.uv_layers.active=o.data.uv_layers['LM']
        for l in o.data.uv_layers: l.active_render=l.name=='UVMap'
    def bake(f):
        img.pixels.foreach_set(np.zeros(RES*RES*4,np.float32)); bpy.ops.object.select_all(action='DESELECT')
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]; bpy.ops.object.bake(type='DIFFUSE',pass_filter=f,uv_layer='LM',margin=3,use_clear=False); a=np.zeros(RES*RES*4,np.float32); img.pixels.foreach_get(a); return a.reshape(RES,RES,4)[...,:3]
    ind=bake({'INDIRECT'})
    if sun: sun.hide_render=True
    dr=bake({'DIRECT'}); a=ind+dr; np.save(f'{OUT}/lm_{MODE}.npy',a); print('lm',MODE,a.mean(),np.percentile(a,[50,90,99]))
if WHAT=='pv':   # 写し取りモデルは 頂点ごとに 回りこみの光を焼く
    c.samples=SPP; ps=[o for o in bpy.data.objects if o.name.startswith('ph_')]; res={}
    for o in ps:
        a=o.data.color_attributes.new('bk','FLOAT_COLOR','POINT'); o.data.color_attributes.active_color=a; o.hide_render=False
    def bk(f):
        bpy.ops.object.select_all(action='DESELECT')
        for o in ps: o.select_set(True)
        bpy.context.view_layer.objects.active=ps[0]; bpy.ops.object.bake(type='DIFFUSE',pass_filter=f,target='VERTEX_COLORS'); r={}
        for o in ps: a=o.data.color_attributes['bk']; q=np.zeros(len(a.data)*4,np.float32); a.data.foreach_get('color',q); r[o.name]=q.reshape(-1,4)[:,:3]
        return r
    A=bk({'INDIRECT'})
    if sun: sun.hide_render=True
    B=bk({'DIRECT'}); np.savez(f'{OUT}/pv_{MODE}.npz',**{k:A[k]+B[k] for k in A}); print('pv',MODE,{k:float((A[k]+B[k]).mean()) for k in A})
if WHAT in('env','out'):
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); sc.camera=cam; cam.data.type='PANO'
    cam.data.panorama_type='EQUIRECTANGULAR'; cam.location=(0,.3,1.75) if WHAT=='env' else (0,-7.2,1.7); cam.rotation_euler=(math.pi/2,0,0); c.samples=SPP; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    for o in lamps: o.data.shadow_soft_size=.05
    sc.render.resolution_x=RES; sc.render.resolution_y=RES//2; sc.render.image_settings.file_format='HDR'; sc.render.filepath=f'{OUT}/{WHAT}_{MODE}.hdr'
    if sun: sun.visible_camera=False
    bpy.ops.render.render(write_still=True)
if WHAT=='view':
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); sc.camera=cam; cam.data.lens=float(os.environ.get('LENS',24)); a=os.environ.get('CAM','-2.6,-5.2,1.65,0.6,2.0,1.1').split(','); a=[float(q) for q in a]; cam.location=a[:3]; cam.rotation_euler=(Vector(a[3:])-Vector(a[:3])).to_track_quat('-Z','Y').to_euler(); c.samples=SPP; c.use_denoising=True; sc.render.resolution_x=RES; sc.render.resolution_y=RES*9//16; sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'{OUT}/view_{MODE}.png'; sc.view_settings.exposure=float(os.environ.get('EXP',1.0)); bpy.ops.render.render(write_still=True)
