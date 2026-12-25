# 試し絵：形だけを 灰色で 4方向から（FILE=…blend）
import sys,os;sys.path.insert(0,os.path.dirname(__file__))
from lib import *
bpy.ops.wm.open_mainfile(filepath=os.environ['FILE']);sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=20;sc.cycles.use_denoising=False;sc.render.resolution_x=int(os.environ.get('W','1100'));sc.render.resolution_y=int(os.environ.get('H','620'))
m=bpy.data.materials.new('g');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.35,.36,.38,1);b.inputs['Roughness'].default_value=.38;b.inputs['Metallic'].default_value=.3
gm=bpy.data.materials.new('gl');gm.use_nodes=True;b=gm.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.25,.18,.08,1);b.inputs['Roughness'].default_value=.05;b.inputs['Alpha'].default_value=.45
for o in sc.objects:
    if o.type=='MESH':o.data.materials.clear();o.data.materials.append(gm if o.name.startswith('glass') else m)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.55,.7,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
s=bpy.data.lights.new('s','SUN');s.energy=3.5;so=bpy.data.objects.new('s',s);so.rotation_euler=(.7,.5,.3);sc.collection.objects.link(so)
c=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);sc.camera=co;c.lens=60
C=Vector(eval(os.environ.get('C','(10,0,0)')));D=float(os.environ.get('D','30'))
for i,d in enumerate(eval(os.environ.get('DIRS','[(-1,.8,.5),(1,.7,.45),(0,.01,1),(-.6,.9,-.6)]'))):
    d=Vector(d).normalized();co.location=C+d*D;co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();sc.render.filepath=f"{os.environ['PRE']}{i}.png";bpy.ops.render.render(write_still=True)
