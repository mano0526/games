# 確認用の絵：python shot.py 出力 幅 高さ サンプル "px,py,pz,tx,ty,tz,mm" ...
import sys, bpy, numpy as np, math
sys.path.insert(0, '.'); from bl import S, WK
from mathutils import Vector
def cam(p, t, mm=24):
    c = bpy.data.cameras.new('c'); c.lens = mm; c.clip_end = 2000; o = bpy.data.objects.new('c', c); bpy.context.scene.collection.objects.link(o); f = lambda q: Vector((q[0], -q[2], q[1])); o.location = f(p); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = (f(t) - f(p)).to_track_quat('-Z', 'Y'); bpy.context.scene.camera = o; return o
def setup(w, h, spp):
    s = bpy.context.scene; s.render.resolution_x = w; s.render.resolution_y = h; s.cycles.samples = spp; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02; s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.max_bounces = 6; s.render.image_settings.file_format = 'JPEG'
    try: s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    except Exception as e: print('AgX', e)
    return s
if __name__ == '__main__':
    out, w, h, spp = sys.argv[1], *map(int, sys.argv[2:5]); bpy.ops.wm.open_mainfile(filepath=WK + '/stage.blend'); s = setup(w, h, spp)
    if 'sea' not in bpy.data.objects:
        bpy.ops.mesh.primitive_plane_add(size=900, location=(0, 0, float(__import__('os').environ.get('SEA', '.4')))); o = bpy.context.object; o.name = 'sea'; m = bpy.data.materials.new('sea'); m.use_nodes = True; N = m.node_tree.nodes; b = next(x for x in N if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (.012, .03, .035, 1); b.inputs['Roughness'].default_value = .06; n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = .9; n.inputs['Detail'].default_value = 5; g = N.new('ShaderNodeNewGeometry'); m.node_tree.links.new(g.outputs['Position'], n.inputs['Vector']); u = N.new('ShaderNodeBump'); u.inputs['Distance'].default_value = .25; u.inputs['Strength'].default_value = .5; m.node_tree.links.new(n.outputs[0], u.inputs['Height']); m.node_tree.links.new(u.outputs[0], b.inputs['Normal']); o.data.materials.append(m)
    for i, a in enumerate(sys.argv[5:]):
        v = list(map(float, a.split(','))); cam(v[:3], v[3:6], v[6] if len(v) > 6 else 24); s.render.filepath = f'{out}_{i}.jpg'; bpy.ops.render.render(write_still=True)
