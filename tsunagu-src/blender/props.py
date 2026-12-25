# スキャンの 岩・切り株・倒木を 軽く して 書き出す： python props.py 置き場 出力.glb
from lib import *
import sys
TEX, out = sys.argv[1:3]; scn = reset(); keep = []
def take(name, tris, minz=.0, n=9, scale=1):
    old = set(D.objects); bpy.ops.import_scene.gltf(filepath=f'{TEX}/{name}/{name}.gltf'); new = [o for o in D.objects if o not in old]; bpy.context.view_layer.update(); L = []
    for o in new:
        if o.type != 'MESH': continue
        o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); v, _, _ = npmesh(o); lo, hi = v.min(0), v.max(0); L.append((float((hi - lo).max()), o, lo, hi))
    L.sort(key=lambda q: -q[0])
    for i, (sz, o, lo, hi) in enumerate(L[:n]):
        o.data.transform(Matrix.Scale(scale, 4) @ Matrix.Translation((-(lo[0] + hi[0]) / 2, -(lo[1] + hi[1]) / 2, -lo[2]))); nt = sum(len(p.vertices) - 2 for p in o.data.polygons); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = min(1, tris / nt); m.use_collapse_triangulate = True; bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.modifier_apply(modifier='d'); o.name = f'{name}_{i}'; o.data.name = o.name; print(o.name, nt, '->', len(o.data.polygons), [round(float(q), 2) for q in hi - lo]); keep.append(o)
take('rock_moss_set_01', 700, n=4); take('rock_moss_set_02', 700, n=3); take('dead_tree_trunk', 1300, n=1); take('tree_stump_01', 900, n=1)
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in keep]; bpy.ops.export_scene.gltf(filepath=out, use_selection=True, export_format='GLB', export_yup=True, export_animations=False, export_image_format='JPEG')
