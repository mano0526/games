# 間接光を焼いて ゲーム用のデータに書き出す：python bake.py [サンプル]
import sys, bpy, numpy as np, json, os, math, time, cv2
sys.path.insert(0, '.'); from bl import S, WK, SUND, SUNC
from bl import STG; SPP = int(sys.argv[1]) if len(sys.argv) > 1 else 48; LM = 2048; OUT = '../salvage/' + ('s%d/' % STG if STG > 1 else ''); os.makedirs(OUT + 'mdl', exist_ok=True); os.makedirs(OUT + 'tex', exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=WK + '/stage.blend'); s = bpy.context.scene; O = bpy.data.objects
import bmesh
o = O['paintable']; bm = bmesh.new(); bm.from_mesh(o.data); bm.faces.ensure_lookup_table(); bad = [f for f in bm.faces if f.normal.z < -.3 or max(v.co.z for v in f.verts) < (-2.9 if STG < 9 else -2.2)]; bmesh.ops.delete(bm, geom=bad, context='FACES'); bm.to_mesh(o.data); bm.free(); print('del', len(bad), 'keep', len(o.data.polygons))
bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
o.data.uv_layers.active = o.data.uv_layers['LM']
me = o.data; uv = np.empty(len(me.loops) * 2, 'f'); me.uv_layers['LM'].data.foreach_get('uv', uv); uv = uv.reshape(-1, 2); print('uv range', uv.min(0), uv.max(0))
me.calc_loop_triangles(); T = np.empty(len(me.loop_triangles) * 3, 'i'); me.loop_triangles.foreach_get('loops', T); T = T.reshape(-1, 3); a = uv[T]; e1 = a[:, 1] - a[:, 0]; e2 = a[:, 2] - a[:, 0]; cov = .5 * np.abs(e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]).sum(); area = sum(p.area for p in me.polygons); print('fill', cov, 'area', area, 'texel/m', LM * math.sqrt(cov / area))
s.cycles.samples = SPP; s.cycles.use_adaptive_sampling = False; s.cycles.use_denoising = False; s.cycles.max_bounces = 5; s.render.bake.margin = 6
# 海（光の照り返し）
bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, -2.3 if STG < 9 else -1.6)); sea = bpy.context.object; m = bpy.data.materials.new('sea'); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (.03, .06, .07, 1); b.inputs['Roughness'].default_value = .5; sea.data.materials.append(m)
O['pontoon'].hide_render = True; im = bpy.data.images.new('LMI', LM, LM, float_buffer=True, alpha=False)
for m in o.data.materials: n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n; n.name = 'BK'
vobj = [x for x in O if x.type == 'MESH' and x.name not in ('paintable', 'pontoon', sea.name)]
def sel(x): bpy.ops.object.select_all(action='DESELECT'); x.select_set(True); bpy.context.view_layer.objects.active = x
def bake(vt, dirs, ind):
    s.render.bake.use_pass_direct = dirs; s.render.bake.use_pass_indirect = ind; s.render.bake.use_pass_color = False; bpy.ops.object.bake(type='DIFFUSE', pass_filter={x for x, k in (('DIRECT', dirs), ('INDIRECT', ind)) if k}, target='VERTEX_COLORS' if vt else 'IMAGE_TEXTURES', use_clear=True)
bg = next(n for n in s.world.node_tree.nodes if n.type == 'BACKGROUND'); sun = O['Sun']
def both(vt, read):
    bake(vt, True, True); A = read(); [setattr(q, 'hide_render', True) for q in O if q.name.startswith('Lamp')]; bg.inputs[1].default_value = 0; sp = s.cycles.samples; s.cycles.samples = 16; bake(vt, True, False); B = read(); [setattr(q, 'hide_render', False) for q in O if q.name.startswith('Lamp')]; bg.inputs[1].default_value = 1; s.cycles.samples = sp; return np.maximum(A - B, 0)
t = time.time(); sel(o)
def rd(): p = np.empty(LM * LM * 4, 'f'); im.pixels.foreach_get(p); return p.reshape(LM, LM, 4)[..., :3].copy()
L = both(False, rd); print('lm', time.time() - t, 'mean', L[L.sum(-1) > 0].mean(), 'p99', np.percentile(L, 99)); np.save(WK + '/lm.npy', L)
vl = {}
sun.hide_render = False
for x in vobj + [O['pontoon']]:
    if x.name == 'pontoon': x.hide_render = False; x.location = (30, 30, 1.0); bpy.context.view_layer.update()
    me = x.data
    if 'Li' in me.color_attributes: me.color_attributes.remove(me.color_attributes['Li'])
    c = me.color_attributes.new('Li', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = c; sel(x); s.cycles.samples = SPP
    def rv(c=c, me=me): p = np.empty(len(me.vertices) * 4, 'f'); me.color_attributes['Li'].data.foreach_get('color', p); return p.reshape(-1, 4)[:, :3].copy()
    vl[x.name] = both(True, rv); print(x.name, round(time.time() - t), vl[x.name].mean())
np.savez(WK + '/vl.npz', **vl)
O['pontoon'].location = (0, 0, 0); bpy.data.objects.remove(sea)
bpy.ops.wm.save_as_mainfile(filepath=WK + '/stage_uv.blend')
