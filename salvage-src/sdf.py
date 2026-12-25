# 粘土のように形を作る道具：距離関数 → 細かい面 → 凹凸と色 → 面を減らして Cycles で焼き込み
import numpy as np, math, bpy, time, os, sys
from skimage import measure
from bl import noise3, S, rotX, rotY, rotZ
def L(v): return np.sqrt((v * v).sum(-1))
def ell(p, c, r): q = (p - np.array(c, 'f')) / np.array(r, 'f'); k = L(q); g = L(q / np.array(r, 'f')); return k * (k - 1) / np.maximum(g, 1e-6)
def cap(p, a, b, ra, rb=None):
    rb = ra if rb is None else rb; a = np.array(a, 'f'); b = np.array(b, 'f'); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return L(p - a - t[:, None] * d) - (ra + (rb - ra) * t)
def chain(p, P, R, k=0.):
    d = None
    for i in range(len(P) - 1): e = cap(p, P[i], P[i + 1], R[i], R[i + 1]); d = e if d is None else np.minimum(d, e)
    return d
def rbox(p, c, h, r=.01, M=None):
    q = p - np.array(c, 'f'); q = q if M is None else q @ np.asarray(M, 'f'); q = np.abs(q) - (np.array(h, 'f') - r); return L(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def smin(a, b, k): h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h)
def smax(a, b, k): return -smin(-a, -b, k)
def spline(P, n):  # なめらかな曲線
    P = np.array(P, float); t = np.linspace(0, len(P) - 1, n); i = np.minimum(t.astype(int), len(P) - 2); u = (t - i)[:, None]; g = lambda k: P[np.clip(k, 0, len(P) - 1)]
    a, b, c, d = g(i - 1), g(i), g(i + 1), g(i + 2); return .5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3)
def mesh(fn, lo, hi, h, block=8):
    lo = np.array(lo, float); hi = np.array(hi, float); n = np.ceil((hi - lo) / h / block).astype(int); H = h * block
    g = np.stack(np.meshgrid(*[lo[i] + (np.arange(n[i]) + .5) * H for i in range(3)], indexing='ij'), -1).reshape(-1, 3).astype('f'); d = np.concatenate([fn(c) for c in np.array_split(g, max(1, len(g) // 200000))])
    act = np.abs(d) < H * 1.25; V = np.full(tuple(n * block), 1., 'f'); D = d.reshape(tuple(n)); V *= np.sign(np.repeat(np.repeat(np.repeat(D, block, 0), block, 1), block, 2)) * H
    idx = np.argwhere(act.reshape(tuple(n))); o = np.stack(np.meshgrid(*[np.arange(block)] * 3, indexing='ij'), -1).reshape(-1, 3)
    for ch in np.array_split(idx, max(1, len(idx) // 800)):
        ii = (ch[:, None] * block + o[None]).reshape(-1, 3); V[ii[:, 0], ii[:, 1], ii[:, 2]] = fn((lo + (ii + .5) * h).astype('f'))
    v, f, _, _ = measure.marching_cubes(V, 0.); v = v * h + lo + .5 * h; return v, f
def normals(v, f):
    n = np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]); o = np.zeros_like(v)
    for i in range(3): np.add.at(o, f[:, i], n)
    return o / (np.linalg.norm(o, axis=1)[:, None] + 1e-12)
def cell(p2, seed=0):
    """ますめの点からの距離（細胞もよう）→ 1番近い距離・2番目・番号"""
    i = np.floor(p2).astype(int); d1 = np.full(len(p2), 9.); d2 = d1.copy(); id_ = np.zeros(len(p2))
    for a in (-1, 0, 1):
        for b in (-1, 0, 1):
            q = i + [a, b]; h = (np.sin(q[:, 0] * 127.1 + q[:, 1] * 311.7 + seed) * 43758.5453) % 1; g = (np.sin(q[:, 0] * 269.5 + q[:, 1] * 183.3 + seed) * 43758.5453) % 1; d = np.hypot(q[:, 0] + h - p2[:, 0], q[:, 1] + g - p2[:, 1]); m = d < d1; d2 = np.where(m, d1, np.minimum(d2, d)); id_ = np.where(m, h, id_); d1 = np.where(m, d, d1)
    return d1, d2, id_
def sdfao(fn, v, n, st=(.006, .016, .035, .07, .12), k=1.0):
    o = np.zeros(len(v))
    for i, d in enumerate(st): o += np.clip((d - np.concatenate([fn(q.astype('f')) for q in np.array_split(v + n * d, 1 + len(v) // 150000)])) / d, 0, 1) * (.30, .26, .20, .14, .10)[i]
    return np.clip(1 - o * k, 0, 1)
def vattr(o, name, a): a = np.asarray(a, 'f'); a = np.repeat(a[:, None], 3, 1) if a.ndim == 1 else a; c = o.data.color_attributes.new(name, 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[a, np.ones(len(a))].astype('f').ravel())
def toB(v): return np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1)
def mkobj(name, v, f, col=None, smooth=True):
    me = bpy.data.meshes.new(name); v = toB(v).astype('f'); f = np.asarray(f, 'i'); me.vertices.add(len(v)); me.vertices.foreach_set('co', v.ravel()); me.loops.add(f.size); me.loops.foreach_set('vertex_index', f.ravel()); me.polygons.add(len(f)); me.polygons.foreach_set('loop_start', np.arange(0, f.size, f.shape[1], dtype='i')); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth', np.full(len(f), smooth))
    if col is not None: c = me.color_attributes.new('C', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[col, np.ones(len(v))][:, :4].astype('f').ravel()) 
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def fresh():
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.use_denoising = False; w = bpy.data.worlds.new('w'); s.world = w; w.light_settings.distance = .35; return s
def active(o, *more):
    bpy.ops.object.select_all(action='DESELECT'); [q.select_set(True) for q in (*more, o)]; bpy.context.view_layer.objects.active = o
def lowpoly(hi, tris, name, margin=.004, ang=66):
    o = hi.copy(); o.data = hi.data.copy(); o.name = name; bpy.context.scene.collection.objects.link(o); active(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / len(o.data.polygons); bpy.ops.object.modifier_apply(modifier='d')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(ang), island_margin=margin); bpy.ops.object.mode_set(mode='OBJECT'); return o
def bakeset(his, lo, res, out, ext=.02, ao=24, extra=()):
    """高い面 his から 低い面 lo へ：C（色）・N（法線）・A（陰）を焼く。extra=頂点色の名前（たとえば 'M'）"""
    s = bpy.context.scene; mt = bpy.data.materials.new('b'); mt.use_nodes = True; N = mt.node_tree.nodes; im = N.new('ShaderNodeTexImage'); N.active = im; lo.data.materials.clear(); lo.data.materials.append(mt); R = {}
    mh = bpy.data.materials.new('h'); mh.use_nodes = True; Q = mh.node_tree.nodes; K = mh.node_tree.links; em = Q.new('ShaderNodeEmission'); vc = Q.new('ShaderNodeVertexColor'); K.new(vc.outputs[0], em.inputs[0]); outn = next(n for n in Q if n.type == 'OUTPUT_MATERIAL'); bs = outn.inputs[0].links[0].from_socket
    for h in his: h.data.materials.clear(); h.data.materials.append(mh)
    active(lo, *his)
    def go(ty, spp, nm):
        i = bpy.data.images.new(nm, res, res, float_buffer=True, alpha=False); i.colorspace_settings.name = 'Non-Color'; im.image = i; s.cycles.samples = spp; bpy.ops.object.bake(type=ty, use_selected_to_active=True, cage_extrusion=ext, max_ray_distance=ext * 2.5, margin=8, normal_space='TANGENT'); p = np.empty(res * res * 4, 'f'); i.pixels.foreach_get(p); R[nm] = p.reshape(res, res, 4)[..., :3].copy()
    go('NORMAL', 1, 'N'); 
    K.new(em.outputs[0], outn.inputs[0])
    for nm in ('C', 'A', *extra): vc.layer_name = nm; go('EMIT', 1, nm)
    K.new(bs, outn.inputs[0]); np.savez_compressed(out, **{k: v.astype('f2') for k, v in R.items()}); return R
def sheet(objs, cams, out, w=900, h=700, spp=24, hdr=True):
    """確認用に ならべて描く"""
    from shot import cam, setup; import bl; bl.sky(sun=5.); s = setup(w, h, spp); r = []
    for i, c in enumerate(cams): cam(c[:3], c[3:6], c[6]); s.render.filepath = f'{out}_{i}.jpg'; bpy.ops.render.render(write_still=True); r.append(s.render.filepath)
    from PIL import Image
    A = [Image.open(x) for x in r]; I = Image.new('RGB', (w * len(A), h)); [I.paste(a, (w * i, 0)) for i, a in enumerate(A)]; I.save(out + '.jpg', quality=88)
def bakedmat(name, R, rough=.35, spec=.5, sss=0., tint=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; K = m.node_tree.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED')
    def I(a, nm): r = a.shape[0]; i = bpy.data.images.new(name + nm, r, r, float_buffer=True, alpha=False); i.colorspace_settings.name = 'Non-Color'; i.pixels.foreach_set(np.dstack([a, np.ones(a.shape[:2])]).astype('f').ravel()); n = N.new('ShaderNodeTexImage'); n.image = i; return n
    K.new(I(R['C'] * R['A'], 'c').outputs[0], b.inputs['Base Color']); nm = N.new('ShaderNodeNormalMap'); K.new(I(R['N'], 'n').outputs[0], nm.inputs[1]); K.new(nm.outputs[0], b.inputs['Normal'])
    if 'M' in R: sp = N.new('ShaderNodeSeparateColor'); K.new(I(R['M'], 'm').outputs[0], sp.inputs[0]); K.new(sp.outputs[0], b.inputs['Roughness']); K.new(sp.outputs[1], b.inputs['Metallic'])
    else: b.inputs['Roughness'].default_value = rough
    b.inputs['Coat Weight'].default_value = spec; b.inputs['Coat Roughness'].default_value = .08; return m
