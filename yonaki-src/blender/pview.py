# 客を ならべて見る： python pview.py 出力 名前… （顔と 全身）
import bpy, sys, os, math; from mathutils import Vector
S = os.environ['S']; out, *N = sys.argv[1:]; bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
for i, n in enumerate(N):
    pre = set(bpy.data.objects); 
    with bpy.data.libraries.load(f'{S}/ppl/{n}.blend') as (a, b): b.objects = a.objects
    for o in b.objects: sc.collection.objects.link(o)
    r = [o for o in b.objects if o.type == 'ARMATURE'][0]; r.location.x = i * (1.0 if 'WIDE' in os.environ else .62); h = r.dimensions.z
for p, e, c, s in (((-2, -3, 3), 120, (1, .82, .62), 1), ((len(N) * .62 + 1, -2, 1.6), 50, (.7, .82, 1), 1.5)): L = bpy.data.lights.new('l', 'AREA'); L.energy = e; L.color = c; L.size = s; o = bpy.data.objects.new('l', L); o.location = p; o.rotation_euler = (Vector((len(N) * .3, 0, 1.4)) - Vector(p)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
w = bpy.data.worlds.new('w'); sc.world = w; w.node_tree.nodes['Background'].inputs[0].default_value = (.12, .12, .13, 1); sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 4; sc.cycles.transparent_max_bounces = 24
k = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(k); sc.camera = k; k.data.type = 'ORTHO'; cx = (len(N) - 1) * (.5 if 'WIDE' in os.environ else .31); sc.render.image_settings.file_format = 'JPEG'; sc.view_settings.view_transform = 'AgX'
for t, z, os_, hh in (('f', 1.50, len(N) * .62, .56), ('b', .9, 1.9 * len(N), 1.9))[:1 if 'FACE' in os.environ else 2]: k.data.ortho_scale = os_; k.location = (cx, -5, z); k.rotation_euler = (math.pi / 2, 0, 0); sc.render.resolution_x = 1500; sc.render.resolution_y = int(1500 * hh / os_); sc.render.filepath = f'{out}_{t}.jpg'; bpy.ops.render.render(write_still=True)
