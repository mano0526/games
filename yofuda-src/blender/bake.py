# 光を 焼く。 W=作業場所 OUT=出力先 python3 bake.py 部屋 [光の絵の大きさ] [サンプル]
# 壁や造りつけ＝光の絵（uv1）、置物とびん＝点ごと。吊り灯は はね返りだけ（直接の光は 遊ぶ側で 影つきで 出す）
import bpy,os,sys,json,math,time,numpy as np
W=os.environ['W'];OUT=os.environ['OUT'];K=int(sys.argv[1]);RES=int(sys.argv[2]) if len(sys.argv)>2 else 2048;SP=int(sys.argv[3]) if len(sys.argv)>3 else 32;t0=time.time();say=lambda *a:print(f'[{time.time()-t0:.0f}秒]',*a,flush=True)
bpy.ops.wm.open_mainfile(filepath=f'{W}/room{K}.blend');sc=bpy.context.scene;sc.render.engine='CYCLES';cy=sc.cycles;cy.samples=SP;cy.max_bounces=6;cy.diffuse_bounces=5;cy.sample_clamp_indirect=6
def sel(L):
    bpy.ops.object.select_all(action='DESELECT');[o.select_set(True) for o in L];bpy.context.view_layer.objects.active=L[0]
G={'lm':[],'pv':[]}
for o in list(bpy.data.objects):
    if o.type!='MESH':continue
    if o.data.users>1:o.data=o.data.copy()
    o.data.transform(o.matrix_world);o.matrix_world.identity();n=len(o.data.polygons);a=sum(p.area for p in o.data.polygons)
    G['lm' if o['g'] in('room',) and not(a<.06 and n>30) else 'pv'].append(o)
    for u in list(o.data.uv_layers)[1:]:o.data.uv_layers.remove(u)
    if o.data.uv_layers:o.data.uv_layers[0].name='UVMap'
    for c in list(o.data.color_attributes):o.data.color_attributes.remove(c)
J={}
for k,L in G.items():sel(L);bpy.ops.object.join();o=J[k]=bpy.context.view_layer.objects.active;o.name=k
o=J['lm'];sel([o]);lu=o.data.uv_layers.new(name='LM');o.data.uv_layers.active=lu
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=0,scale_to_bounds=False);bpy.ops.uv.average_islands_scale()
bpy.ops.uv.pack_islands(rotate=True,margin_method='ADD',margin=.0009,shape_method='AABB');bpy.ops.object.mode_set(mode='OBJECT');say('UV',len(o.data.polygons),len(J['pv'].data.vertices))
# 卓の かわり（影と はね返り）と 吊り灯
bpy.ops.mesh.primitive_cylinder_add(radius=1,depth=.08,location=(0,0,.72),vertices=48);tb=bpy.context.object;tb.scale=(1.2,.86,1);m=bpy.data.materials.new('tb');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.05,.10,.05,1);tb.data.materials.append(m)
d=bpy.data.lights.new('PEN','SPOT');d.energy=130;d.spot_size=2.3;d.spot_blend=.7;d.color=(1,.70,.42);d.shadow_soft_size=.1;pen=bpy.data.objects.new('PEN',d);pen.location=(0,0,1.95);sc.collection.objects.link(pen)
L=[q for q in bpy.data.objects if q.type=='LIGHT' and q!=pen]
im=bpy.data.images.new('LM',RES,RES,alpha=False,float_buffer=True)
SAVE={}
for m in bpy.data.materials:
    if not m.use_nodes or m.name=='tb':continue
    N=m.node_tree.nodes;b=next((q for q in N if q.type=='BSDF_PRINCIPLED'),None)
    if b:
        i=b.inputs['Metallic'];[m.node_tree.links.remove(l) for l in list(i.links)];SAVE[m.name]=i.default_value;i.default_value=0
        i=b.inputs['Normal'];[m.node_tree.links.remove(l) for l in list(i.links)]
        if 'Alpha' in b.inputs:pass
    t=N.new('ShaderNodeTexImage');t.name='BK';t.image=im;N.active=t;[setattr(q,'select',q==t) for q in N]
def bake(f,vc=0):
    q=J['pv' if vc else 'lm'];sel([q]);bk=sc.render.bake;bk.use_pass_color=False
    if vc:
        a=q.data.color_attributes.new('B','FLOAT_COLOR','POINT');q.data.color_attributes.active_color=a;bpy.ops.object.bake(type='DIFFUSE',pass_filter=f,target='VERTEX_COLORS');v=np.zeros(len(a.data)*4,np.float32);a.data.foreach_get('color',v);q.data.color_attributes.remove(a);return v.reshape(-1,4)[:,:3]
    bk.margin=6;bk.margin_type='EXTEND';bpy.ops.object.bake(type='DIFFUSE',pass_filter=f);v=np.zeros(RES*RES*4,np.float32);im.pixels.foreach_get(v);return v.reshape(RES,RES,4)[:,:,:3].copy()
R=[]
for vc in(0,1):
    pen.hide_render=True;[setattr(q,'hide_render',False) for q in L];a=bake({'DIRECT','INDIRECT'},vc);say('直接と はね返り',vc)
    pen.hide_render=False;[setattr(q,'hide_render',True) for q in L];cy.samples=max(8,SP//2);b=bake({'INDIRECT'},vc);cy.samples=SP;say('吊り灯の はね返り',vc);R.append(a+b)
import cv2
np.save(f'{W}/lm{K}.npy',R[0])
x=R[0];x=np.nan_to_num(np.clip(x,0,40));e=np.sqrt(x/12).astype(np.float32);d=e
for _ in range(2):d=cv2.bilateralFilter(d,7,.045,2.4)
v=np.clip(d,0,1)[::-1]
from PIL import Image
Image.fromarray((v*255+np.random.rand(*v.shape)*.999).clip(0,255).astype(np.uint8)).save(f'{OUT}/lm{K}.webp',quality=93,method=6)
q=J['pv'];a=q.data.attributes.new('_LM','FLOAT_VECTOR','POINT');a.data.foreach_set('vector',np.sqrt(np.clip(np.nan_to_num(R[1]),0,12)/12).astype(np.float32).ravel())
# まわりの 映りこみ（卓の まん中から 見た 全周）
[setattr(q,'hide_render',False) for q in L];pen.hide_render=True;tb.hide_render=True
for m in bpy.data.materials:
    if m.name in SAVE:next(q for q in m.node_tree.nodes if q.type=='BSDF_PRINCIPLED').inputs['Metallic'].default_value=SAVE[m.name]
c=bpy.data.cameras.new('c');c.type='PANO';c.panorama_type='EQUIRECTANGULAR';co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);co.location=(0,0,1.15);co.rotation_euler=(math.pi/2,0,0);sc.camera=co;sc.render.resolution_x=1024;sc.render.resolution_y=512;cy.samples=48;cy.use_denoising=True;sc.world=bpy.data.worlds.new('w');sc.render.image_settings.file_format='HDR';sc.render.filepath=f'{OUT}/env{K}.hdr';bpy.ops.render.render(write_still=True);say('映りこみ')
# 書き出し：造りつけの 材質は 名前だけ（絵は 遊ぶ側で 貼る）
for m in list(bpy.data.materials):
    if not m.use_nodes:continue
    N=m.node_tree.nodes;q=N.get('BK');q and N.remove(q)
    if not m.name.startswith('ph_') and m.name in SAVE:
        for q in list(N):
            if q.type=='TEX_IMAGE':N.remove(q)
bpy.ops.object.select_all(action='DESELECT');J['lm'].select_set(True);J['pv'].select_set(True)
bpy.ops.export_scene.gltf(filepath=f'{W}/r{K}.glb',use_selection=True,export_yup=True,export_attributes=True,export_texcoords=True,export_normals=True,export_materials='EXPORT',export_apply=False,export_image_format='AUTO',export_vertex_color='NONE')
say('書き出し',os.path.getsize(f'{W}/r{K}.glb')>>20,'MB')
