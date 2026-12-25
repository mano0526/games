# 塗った機体の 見本絵（Cycles、夕方の空の光）
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from lib import *
N=os.environ['WHO'];bpy.ops.wm.open_mainfile(filepath=f'{OUT}/{N}.blend');sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=int(os.environ.get('SPP','40'));sc.cycles.use_denoising=True;sc.render.resolution_x=1500;sc.render.resolution_y=900
def im(f,cs):
    i=bpy.data.images.load(f);i.colorspace_settings.name=cs;return i
m=bpy.data.materials.new('p');m.use_nodes=True;nt=m.node_tree;b=nt.nodes['Principled BSDF']
T={k:nt.nodes.new('ShaderNodeTexImage') for k in 'con'}
T['c'].image=im(f'{OUT}/{N}_c.webp','sRGB');T['o'].image=im(f'{OUT}/{N}_o.webp','Non-Color');T['n'].image=im(f'{OUT}/{N}_n.webp','Non-Color')
sp=nt.nodes.new('ShaderNodeSeparateColor');nm=nt.nodes.new('ShaderNodeNormalMap');L=nt.links.new
L(T['c'].outputs[0],b.inputs['Base Color']);L(T['o'].outputs[0],sp.inputs[0]);L(sp.outputs[1],b.inputs['Roughness']);L(sp.outputs[2],b.inputs['Metallic']);L(T['n'].outputs[0],nm.inputs[1]);L(nm.outputs[0],b.inputs['Normal'])
g=bpy.data.materials.new('gl');g.use_nodes=True;q=g.node_tree.nodes['Principled BSDF'];q.inputs['Base Color'].default_value=(.9,.75,.45,1);q.inputs['Roughness'].default_value=.02;q.inputs['Transmission Weight'].default_value=1;q.inputs['IOR'].default_value=1.05
for o in sc.objects:
    if o.type=='MESH':o.data.materials.clear();o.data.materials.append(g if o.name.startswith('glass') else m)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;e=w.node_tree.nodes.new('ShaderNodeTexEnvironment');e.image=bpy.data.images.load(os.environ['HDR']);w.node_tree.links.new(e.outputs[0],w.node_tree.nodes['Background'].inputs[0])
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;c.lens=55
for i,(d,C,D) in enumerate(eval(os.environ.get('VS','[((1,.55,.35),(10.5,0,0),24),((-1,.7,.3),(5,0,.3),13),((.1,.25,1),(10,0,0),26)]'))):
    d=Vector(d).normalized();co.location=Vector(C)+d*D;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f"{os.environ['PRE']}{i}.png";bpy.ops.render.render(write_still=True)
