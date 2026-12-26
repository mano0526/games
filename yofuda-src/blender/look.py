# 試し絵。 python3 look.py 部屋 出力.png はば サンプル [視点x,y,z,向き先x,y,z,画角]
import bpy,os,sys
from mathutils import Vector
W=os.environ['W'];k,o,w,sp=sys.argv[1:5];cam=[float(v) for v in(sys.argv[5] if len(sys.argv)>5 else '0,-1.35,1.32,0,2,1.12,58').split(',')]
bpy.ops.wm.open_mainfile(filepath=f'{W}/room{k}.blend');sc=bpy.context.scene;sc.render.engine='CYCLES';sc.cycles.samples=int(sp);sc.cycles.use_denoising=True;sc.render.resolution_x=int(w);sc.render.resolution_y=int(int(w)*9/16)
d=bpy.data.lights.new('P','SPOT');d.energy=90;d.spot_size=2.2;d.spot_blend=.6;d.color=(1,.72,.45);d.shadow_soft_size=.09;q=bpy.data.objects.new('P',d);q.location=(0,0,1.95);sc.collection.objects.link(q)
bpy.ops.mesh.primitive_cylinder_add(radius=1,depth=.06,location=(0,0,.74),vertices=64);t=bpy.context.object;t.scale=(1.15,.8,1);m=bpy.data.materials.new('f');m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=(.02,.12,.05,1);t.data.materials.append(m)
c=bpy.data.cameras.new('c');c.sensor_fit='VERTICAL';import math;c.angle=math.radians(cam[6]);co=bpy.data.objects.new('c',c);sc.collection.objects.link(co);co.location=cam[:3];co.rotation_euler=(Vector(cam[3:6])-Vector(cam[:3])).to_track_quat('-Z','Y').to_euler();sc.camera=co
sc.world=bpy.data.worlds.new('w');sc.view_settings.view_transform='AgX';sc.view_settings.exposure=.6;sc.render.filepath=o;bpy.ops.render.render(write_still=True)
