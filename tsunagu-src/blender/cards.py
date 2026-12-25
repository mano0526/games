# スキャンの 木・草から「枝葉の板」を 焼く（すける 背景）。 python cards.py 置き場 出力先
from lib import *
import sys, os
TEX, out = sys.argv[1:3]; scn = reset(); os.makedirs(out, exist_ok=True)
def gl(name):
    old = set(D.objects); bpy.ops.import_scene.gltf(filepath=f'{TEX}/{name}/{name}.gltf'); new = [o for o in D.objects if o not in old]; bpy.context.view_layer.update(); r = []
    for o in new:
        if o.type == 'MESH': o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); r.append(o)
    return r
def cut(objs):   # 黒い 地＝すける
    for m in {m for o in objs for m in o.data.materials}:
        t = NT(m.node_tree); b = next((n for n in t.n if n.type == 'BSDF_PRINCIPLED'), None)
        if not b or not b.inputs['Base Color'].links: continue
        c = b.inputs['Base Color'].links[0].from_socket; g = t.add('ShaderNodeRGBToBW', {0: c}); t.set(b.inputs['Alpha'], t.ramp(g.outputs[0], [(.004, 0), (.012, 1)]))
def box(objs, lo, hi):
    import bmesh
    for o in objs: v, _, _ = npmesh(o); k = np.any((v < np.array(lo)) | (v > np.array(hi)), axis=1); bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(k)[0]], context='VERTS'); bm.to_mesh(o.data); bm.free()
def crop(objs, c, r):
    for o in objs:
        v, _, _ = npmesh(o); d = np.linalg.norm((v - np.array(c)) / np.array(r), axis=1); import bmesh; bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm, geom=[bm.verts[i] for i in np.nonzero(d > 1)[0]], context='VERTS'); bm.to_mesh(o.data); bm.free()
def shot(name, objs, c, w, h, res, side='Y', amb=1.0):
    for o in D.objects: o.hide_render = o not in objs and o.type != 'LIGHT' and o.type != 'CAMERA'
    cam = D.objects.get('cc') or link(D.objects.new('cc', D.cameras.new('cc'))); cam.data.type = 'ORTHO'; cam.data.ortho_scale = max(w, h); cam.data.clip_end = 200; cam.location = Vector(c) + (Vector((0, -60, 0)) if side == 'Y' else Vector((0, 0, 60))); cam.rotation_euler = (math.pi / 2, 0, 0) if side == 'Y' else (0, 0, 0); scn.camera = cam; r = scn.render; r.film_transparent = True; r.resolution_x = int(res * w / max(w, h)); r.resolution_y = int(res * h / max(w, h)); r.resolution_percentage = 100; r.engine = 'CYCLES'; k = scn.cycles; k.device = 'CPU'; k.samples = 48; k.use_denoising = True; k.max_bounces = 4; k.transparent_max_bounces = 24; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; scn.view_settings.view_transform = 'Standard'; scn.view_settings.exposure = 0; r.filepath = f'{out}/{name}.png'; bpy.ops.render.render(write_still=True); print('shot', name)
w = NT(scn.world.node_tree); w.n.clear(); wo = w.add('ShaderNodeOutputWorld'); bg = w.add('ShaderNodeBackground'); bg.inputs[0].default_value = (1, 1, 1, 1); bg.inputs[1].default_value = 1.05; w.l.new(bg.outputs[0], wo.inputs[0])
def info(objs):
    for o in objs: v, _, _ = npmesh(o); print(o.name, len(v), v.min(0).round(2), v.max(0).round(2), [m.name for m in o.data.materials])
which = sys.argv[3:]
if 'fir' in which:
    for n, z0, z1, w in (('firb', .8, 2.9, 2.6), ('firb2', 3.6, 5.4, 1.8)):
        t = gl('fir_sapling_medium'); [D.objects.remove(o) for o in t[1:]]; t = t[:1]; box(t, (.07, -1.0, z0), (3, 1.0, z1)); shot(n, t, (w / 2, 0, (z0 + z1) / 2), w, z1 - z0, 640); D.objects.remove(t[0])
if 'isl' in which:
    t = gl('island_tree_02'); c = (.9, -1.1, 2.4); crop(t, c, (.75, .6, .62)); shot('ileaf', t, c, 1.5, 1.5, 512)
if 'plant' in which:
    for n in ('grass_medium_01', 'fern_02', 'nettle_plant', 'shrub_01', 'shrub_04'):
        t = gl(n); cut(t); info(t)
        for i, o in enumerate(t[:7]): v, _, _ = npmesh(o); lo, hi = v.min(0), v.max(0); shot(f'{n}_{i}', [o], (lo + hi) / 2, (hi[0] - lo[0]) * 1.02, (hi[2] - lo[2]) * 1.02, 512)
        [D.objects.remove(o) for o in t]
if 'leaf' in which:
    t = gl('tree_small_02'); import bmesh
    for o in t:
        ix = [i for i, m in enumerate(o.data.materials) if 'trunk' in m.name]; bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[f for f in bm.faces if f.material_index in ix], context='FACES'); bm.to_mesh(o.data); bm.free()
    v = np.concatenate([npmesh(o)[0] for o in t]); g = np.random.default_rng(3); P = v[g.choice(len(v), 300)]; s = v[g.choice(len(v), 40000)]; k = max(P, key=lambda p: (np.linalg.norm((s - p) / (.6, .5, .55), axis=1) < 1).sum()); print('c', k); crop(t, k, (.62, .5, .58)); shot('leafb', t, k, 1.26, 1.26, 640)
