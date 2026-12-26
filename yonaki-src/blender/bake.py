# 光の焼きこみ。 python bake.py geo ／ lm 組 大きさ サンプル [昼夜] ／ mask 組 大きさ ／ pv サンプル [昼夜] ／ env [昼夜]
import sys, os, time; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, json, math, numpy as np
from mathutils import Vector
S = os.environ['S']; W = sys.argv[1]; t0 = time.time()
def openb(f): bpy.ops.wm.open_mainfile(filepath=f'{S}/{f}.blend'); return bpy.context.scene
def sel(L):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active = L[0]
def pack(o, R, pad=2):   # 島（つながった面）を 四角として 棚づめ。R＝仕上がりの大きさで すき間 pad 画素
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components as cc
    me = o.data; n = len(me.loops); u = np.zeros(n * 2); me.uv_layers['LM'].data.foreach_get('uv', u); u = u.reshape(-1, 2); vi = np.zeros(n, int); me.loops.foreach_get('vertex_index', vi); ls = np.zeros(len(me.polygons), int); lt = ls.copy(); me.polygons.foreach_get('loop_start', ls); me.polygons.foreach_get('loop_total', lt); f = np.repeat(np.arange(len(ls)), lt); dr = np.zeros(len(ls), np.int32); me.attributes['dir'].data.foreach_get('value', dr); key = np.unique(np.c_[vi, dr[f]], axis=0, return_inverse=True)[1].ravel()
    k = key.max() + 1; g = coo_matrix((np.ones(n), (f, len(ls) + key)), shape=(len(ls) + k,) * 2); lab = cc(g, directed=False)[1][:len(ls)]; lab = np.unique(lab, return_inverse=True)[1]; L = lab[f]; N = L.max() + 1; lo = np.full((N, 2), 1e9); hi = -lo.copy(); np.minimum.at(lo, L, u); np.maximum.at(hi, L, u); w = hi - lo; rot = w[:, 1] > w[:, 0]; u = u - lo[L]; r_ = rot[L]; u[r_] = np.stack([u[r_][:, 1], w[L][r_][:, 0] - u[r_][:, 0]], 1); w[rot] = w[rot][:, ::-1]; od = np.argsort(-w[:, 1])
    def lay(sc):
        x = y = h = 0; P = np.zeros((N, 2))
        for i in od:
            a, b = np.ceil(w[i] * sc) + 1 + pad
            if x + a > R: y += h; x = h = 0
            if h == 0: h = b
            P[i] = x, y; x += a
        return P, y + h
    a, b = 1., 4000.
    for _ in range(26): m = (a + b) / 2; a, b = (m, b) if lay(m)[1] <= R and w[:, 0].max() * m < R - 4 else (a, m)
    P, h = lay(a); u = (u * a + P[L] + pad / 2 + .5) / R; me.uv_layers['LM'].data.foreach_set('uv', u.ravel()); print('詰め', N, '島', round(a), '画素/m', '高さ', h, 'うまり', round(float((w.prod(1).sum() * a * a) / R / R), 3), flush=True)
from bake_grid import GRID
if W == 'geo':
    sc = openb('shop'); J = json.load(open(f'{S}/lights.json')); M = J['mat']; G = {}
    for o in [o for o in bpy.data.objects if o.type == 'MESH']:
        g = o['g']; m = o['mat']; me = o.data
        if me.users > 1: o.data = me = me.copy()
        if m == 'ph': me.transform(o.matrix_world); o.matrix_world.identity(); G.setdefault(('ph:' + o['ph'], 'pv', g if g not in ('in',) else 'in'), []).append(o); continue
        me.transform(o.matrix_world); o.matrix_world.identity(); k = M[m]
        if not k['ct'] or m in ('steel', 'steeld'):
            u = me.uv_layers['UVMap'].data; a = np.zeros(len(u) * 2, np.float32); u.foreach_get('uv', a); u.foreach_set('uv', a / k['sc'])
            for n in me.materials[0].node_tree.nodes:
                if n.type == 'MAPPING': n.inputs['Scale'].default_value = (1, 1, 1)
        ar = sum(p.area for p in me.polygons); small = ar < .10 and len(me.vertices) > 60 or m.startswith('bowl')
        kind = 'lm' if g in ('in', 'st') and not small else 'pv' if g in ('in', 'st') or g.startswith(('stool', 'up')) else 'nb'
        G.setdefault((m, kind, g) + ((o['dens'],) if kind == 'lm' else ()), []).append(o)
    out = {}
    for k, L in G.items():
        sel(L)
        if len(L) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active; o.name = '|'.join(map(str, k)); o['key'] = json.dumps(k); o.data.name = o.name
        for u in [u for u in o.data.uv_layers if u.name != 'UVMap']: o.data.uv_layers.remove(u)
        out[o.name] = o
    KEY = {n: json.loads(o['key']) for n, o in out.items()}; NO = len(out)
    for g, mg in (('in', .0006), ('st', .0008)):
        L = [out[n] for n, k in KEY.items() if k[1] == 'lm' and k[2] == g]
        for o in L:   # 面の向き（6つ）ごとに 平らに写す。大きさは m × 細かさ
            me = o.data; me.uv_layers.new(name='LM'); n = len(me.loops); np_ = len(me.polygons); no = np.zeros(np_ * 3); me.polygons.foreach_get('normal', no); no = no.reshape(-1, 3); lt = np.zeros(np_, int); me.polygons.foreach_get('loop_total', lt); ax = np.abs(no).argmax(1); sg = no[np.arange(np_), ax] > 0; f = np.repeat(np.arange(np_), lt); vi = np.zeros(n, int); me.loops.foreach_get('vertex_index', vi); co = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', co); q = co.reshape(-1, 3)[vi]; A = ax[f]; u = np.stack([np.where(A == 0, q[:, 1], q[:, 0]), np.where(A == 2, q[:, 1], q[:, 2])], 1) * KEY[o.name][3]; me.uv_layers['LM'].data.foreach_set('uv', u.ravel()); at = me.attributes.new('dir', 'INT', 'FACE'); at.data.foreach_set('value', (ax * 2 + sg).astype(np.int32))
        sel(L); bpy.ops.object.join(); o = bpy.context.view_layer.objects.active; o.name = o.data.name = 'LM|' + g; o['key'] = json.dumps(['LM', 'lm', g]); pack(o, {'in': 4096, 'st': 2048}[g])
    for n, g in GRID.items():   # 光の格子：小さな 立方体の 6面で 明るさを はかる
        V, F = [], []; e = .015
        for z in g['z']:
            for j in range(g['y'][2]):
                for i in range(g['x'][2]):
                    c = np.array([g['x'][0] + g['x'][1] * i, g['y'][0] + g['y'][1] * j, z])
                    for ax in range(3):
                        for s in (1, -1): nn = np.zeros(3); nn[ax] = s; a = np.roll(nn, 1) * s; b = np.cross(nn, a); p = c + nn * e; k = len(V); V += [p - (a + b) * e, p + (a - b) * e, p + (a + b) * e, p - (a - b) * e]; F.append((k, k + 1, k + 2, k + 3))
        me = bpy.data.meshes.new('probe_' + n); me.from_pydata([tuple(map(float, v)) for v in V], [], F); o = bpy.data.objects.new('probe_' + n, me); sc.collection.objects.link(o); m = bpy.data.materials.new('pb'); me.materials.append(m); o.hide_render = True; o['key'] = json.dumps(['probe', n, 'x'])
    bpy.ops.wm.save_as_mainfile(filepath=f'{S}/bake.blend'); print('geo', len(out), round(time.time() - t0)); sys.exit()
sc = openb('bake'); K = lambda o: json.loads(o['key']); ME = [o for o in bpy.data.objects if o.type == 'MESH']; sc.render.engine = 'CYCLES'; c = sc.cycles; c.max_bounces = 7; c.diffuse_bounces = 6; c.glossy_bounces = 3; c.transmission_bounces = 6; c.sample_clamp_indirect = 5; c.sample_clamp_direct = 0; c.use_adaptive_sampling = False; c.caustics_reflective = c.caustics_refractive = False; sc.render.bake.use_clear = False
for o in ME:
    if K(o)[2] in ('gl', 'doorgl'): o.visible_shadow = False   # ガラスは 光を通す
TOD = 'd' if 'day' in sys.argv else ''
if TOD:
    bg = sc.world.node_tree.nodes['Background']; bg.inputs[0].default_value = (.55, .72, 1, 1); bg.inputs[1].default_value = 5.; L = bpy.data.lights.new('sun', 'SUN'); L.energy = 26; L.color = (1, .92, .80); L.angle = .01; o = bpy.data.objects.new('sun', L); o.rotation_euler = Vector((-.45, .52, -.72)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    for l in [o for o in bpy.data.objects if o.type == 'LIGHT' and o.name != 'sun' and o.location.y < -5.05]: l.hide_render = True
    for n in ('glob', 'neon', 'neong', 'winw'): m = bpy.data.materials.get(n); m and m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].__setattr__('default_value', .15)
OP = next((a for a in sys.argv if a.startswith('op')), '')
if OP:   # 商店街の 店が 開いた時の 灯りだけ（白い光で 焼いて、色は ゲームで かける）。op0 向かいの5軒 op1 ならびの4軒 op2 提灯の列
    TOD = OP; sc.world.node_tree.nodes['Background'].inputs[1].default_value = 0
    for l in [o for o in bpy.data.objects if o.type == 'LIGHT']: l.hide_render = True
    for m in bpy.data.materials:
        for n in (m.node_tree.nodes if m.node_tree else ()):
            if n.type == 'BSDF_PRINCIPLED': [n.inputs['Emission Strength'].links and m.node_tree.links.remove(n.inputs['Emission Strength'].links[0]), setattr(n.inputs['Emission Strength'], 'default_value', 0)]
    def area(x, y, d, sx=3.9, sy=2.2, z=1.25, e=70): L = bpy.data.lights.new('op', 'AREA'); L.shape = 'RECTANGLE'; L.size, L.size_y = sx, sy; L.energy = e; o = bpy.data.objects.new('op', L); o.location = (x, y, z); o.rotation_euler = Vector((0, d, -.12)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
    YF = -5.15 - .12   # うちの ならびの 店先
    if OP == 'op0': [area(-9.0 + j * 4.6, -9.9 + .10, 1) for j in range(5)]
    if OP == 'op1': [area(x, YF - .10, -1) for x in (-9.85, -5.25, 5.25, 9.85)]
    if OP == 'op2':
        for x in np.arange(-11.4, 11.5, 1.9): L = bpy.data.lights.new('op', 'POINT'); L.energy = 22; L.shadow_soft_size = .16; o = bpy.data.objects.new('op', L); o.location = (x, -7.6, 3.75); sc.collection.objects.link(o)
def img(R):
    a = bpy.data.images.new('b', R, R, float_buffer=True, alpha=False); a.pixels.foreach_set(np.zeros(R * R * 4, np.float32)); return a
def rd(a, R): q = np.zeros(R * R * 4, np.float32); a.pixels.foreach_get(q); return q.reshape(R, R, 4)[..., :3]
def tgt(L, a):
    for o in L:
        for m in o.data.materials:
            nt = m.node_tree; n = nt.nodes.get('BT') or nt.nodes.new('ShaderNodeTexImage'); n.name = 'BT'; n.image = a; nt.nodes.active = n
        o.data.uv_layers.active = o.data.uv_layers['LM']; o.data.uv_layers['UVMap'].active_render = True
def hide_dyn(): [setattr(o, 'hide_render', True) for o in ME if K(o)[2] in ('dyn',) or K(o)[2].startswith(('stool', 'up'))]
if W == 'lm':
    g, R, spp = sys.argv[2], int(sys.argv[3]), int(sys.argv[4]); hide_dyn(); L = [o for o in ME if K(o)[1] == 'lm' and K(o)[2] == g]; a = img(R); tgt(L, a); sel(L); c.samples = spp; c.seed = int(os.environ.get('SEED', 0)); bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, uv_layer='LM', margin=0, use_clear=False); q = rd(a, R); np.save(f"{S}/lm_{g}{TOD}{os.environ.get('SEED', '')}.npy", q); k = q.sum(-1) > 0; print('lm', g, '埋まり', k.mean().round(3), q[k].mean(0), np.percentile(q[k].max(-1), [50, 90, 99]), round(time.time() - t0))
if W == 'mask':   # すきまの よごれ・角の すれ・しみ を 1枚に
    g, R = sys.argv[2], int(sys.argv[3]); L = [o for o in ME if K(o)[1] == 'lm' and K(o)[2] == g]; a = img(R); tgt(L, a); ng = bpy.data.node_groups['dirt']
    for m in {m for o in L for m in o.data.materials}: nt = m.node_tree; N = nt.nodes; d = N.new('ShaderNodeGroup'); d.node_tree = ng; cb = N.new('ShaderNodeCombineColor'); [nt.links.new(d.outputs[i], cb.inputs[i]) for i in range(3)]; e = N.new('ShaderNodeEmission'); nt.links.new(cb.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], [n for n in N if n.type == 'OUTPUT_MATERIAL'][0].inputs[0])
    sel(L); c.samples = 6; bpy.ops.object.bake(type='EMIT', uv_layer='LM', margin=0, use_clear=False); np.save(f'{S}/mask_{g}.npy', (np.clip(rd(a, R), 0, 1) * 255).astype(np.uint8)); print('mask', round(time.time() - t0))
if W == 'pv':
    c.samples = int(sys.argv[2]); hide_dyn(); P = [o for o in ME if K(o)[1] == 'pv']; B = [o for o in ME if K(o)[0] == 'probe']; res = {}
    [setattr(o, 'hide_render', False) for o in P]
    def bk(L, f):
        for o in L:
            if 'bk' not in o.data.color_attributes: o.data.color_attributes.new('bk', 'FLOAT_COLOR', 'POINT')
            o.data.color_attributes.active_color = o.data.color_attributes['bk']; o.hide_render = False
        sel(L); bpy.ops.object.bake(type='DIFFUSE', pass_filter=f, target='VERTEX_COLORS'); r = {}
        for o in L: q = np.zeros(len(o.data.vertices) * 4, np.float32); o.data.color_attributes['bk'].data.foreach_get('color', q); r[o.name] = q.reshape(-1, 4)[:, :3].copy()
        return r
    ST = [o for o in P if K(o)[2].startswith(('stool', 'up'))]; NS = [o for o in P if o not in ST]; res = bk(NS, {'DIRECT', 'INDIRECT'}); [res.update(bk([o], {'DIRECT', 'INDIRECT'})) for o in ST]; print('pv', len(P), round(time.time() - t0), flush=True)
    I = bk(B, {'INDIRECT'}); [setattr(l, 'hide_render', True) for l in bpy.data.objects if l.type == 'LIGHT' and l.get('rt')]; D = bk(B, {'DIRECT'}); res.update({k: I[k] + D[k] for k in I}); np.savez(f'{S}/pv{TOD}.npz', **res); print('格子', round(time.time() - t0))
if W == 'env':
    [setattr(o, 'hide_render', True) for o in ME if K(o)[2] == 'em' and K(o)[0] == 'bulb']; c.samples = 48; c.use_denoising = True; k = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(k); sc.camera = k; k.data.type = 'PANO'; k.data.panorama_type = 'EQUIRECTANGULAR'; k.rotation_euler = (math.pi / 2, 0, 0); sc.render.resolution_x, sc.render.resolution_y = 1024, 512; sc.render.image_settings.file_format = 'HDR'
    for n, p in (('in', (.2, .60, 1.55)), ('cu', (.3, -2.7, 1.5)), ('st', (0, -7.5, 1.9))): k.location = p; sc.render.filepath = f'{S}/env_{n}{TOD}.hdr'; bpy.ops.render.render(write_still=True)
    print('env', round(time.time() - t0))
