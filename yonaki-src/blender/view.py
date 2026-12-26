# 見本の1枚： python view.py 出力 blend 幅 サンプル "x,y,z,tx,ty,tz" レンズ 露出
import bpy, sys, os, math
from mathutils import Vector
o, bl, W, spp, cam, lens, ex = sys.argv[1:8]; S = os.environ['S']; bpy.ops.wm.open_mainfile(filepath=f'{S}/{bl}.blend'); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; c = sc.cycles; c.samples = int(spp); c.use_denoising = True; c.max_bounces = 6; c.transparent_max_bounces = 12; c.sample_clamp_indirect = 6; c.caustics_reflective = c.caustics_refractive = False; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
a = [float(q) for q in cam.split(',')]; k = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(k); sc.camera = k; k.location = a[:3]; k.rotation_euler = (Vector(a[3:]) - Vector(a[:3])).to_track_quat('-Z', 'Y').to_euler(); k.data.lens = float(lens); k.data.clip_start = .02
sc.render.resolution_x = int(W); sc.render.resolution_y = int(W) * 9 // 16; sc.view_settings.view_transform = 'AgX'; sc.view_settings.exposure = float(ex); sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92; sc.render.filepath = o; sc.render.threads_mode = 'AUTO'; bpy.ops.render.render(write_still=True)
