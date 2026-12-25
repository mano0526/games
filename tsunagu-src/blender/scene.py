# 見本の 1枚：森の 道で クマデに 出会う（肩ごし 35mm）。 python scene.py 出力 はば 高さ サンプル [mode]
from lib import *
import sys, os, bmesh, kumade
TEX = os.environ.get('TEXDIR', '')
out, WW, HH, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4]); FAST = SPP < 100
scn = reset(); lib_col = D.collections.new('lib')   # 置き元（直接は 描かない）
G = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1); S3 = lambda t: t * t * (3 - 2 * t)
def fb(x, y, s=1.0, o=5, seed=0.0):
    x, y = np.broadcast_arrays(np.asarray(x, float), np.asarray(y, float)); r = np.zeros(x.size); a = .5; X = x.ravel() * s; Y = y.ravel() * s
    for k in range(o): r += a * np.array([noise.noise((p, q, seed + k * 7.3)) for p, q in zip(X, Y)]); X = X * 2.03; Y = Y * 2.03; a *= .5
    return r.reshape(x.shape)
# --- 地面の 高さ。カメラは y=+、奥は y=− 。道は S字 ---
pathx = lambda y: .35 * np.sin(y * .35 + .5) + .02 * y
def height(x, y, det=True):
    d = np.abs(x - pathx(y)); h = S3(G(d, .75, 2.6)) * .42 + G(d, 3, 12) * 1.6 + fb(x, y, .35, 3, 3) * .35 * G(d, .6, 2.5) - S3(G(-y, 9, 22)) * 1.2 * G(d, 9, 3)
    rut = np.exp(-((d - .42) / .16) ** 2) * .055; h = h - rut * (1 + fb(x, y, .8, 2, 9) * 1.4) + fb(x, y, 1.6, 4, 5) * .075
    if det: h = h + fb(x, y, 9, 3, 2) * .016
    return h
# --- 素材（スキャン画像が あれば それを つかう） ---
def img(t, name, vec, color=True):
    f = os.path.join(TEX, name) if TEX else ''
    if not f or not os.path.exists(f): return None
    i = D.images.load(f, check_existing=True)
    if not color: i.colorspace_settings.name = 'Non-Color'
    return t.add('ShaderNodeTexImage', {'Vector': vec}, image=i, projection='BOX', projection_blend=.3).outputs[0]
def scan(t, b, key, scale, bump=.5, dist=.02):
    v = t.add('ShaderNodeMapping', {'Vector': t.geo.outputs['Position'], 'Scale': (scale,) * 3}); c = img(t, key + '_diff.jpg', v)
    if c is None: return None
    return c, img(t, key + '_rough.jpg', v, False), img(t, key + '_disp.jpg', v, False), img(t, key + '_ao.jpg', v, False)
def ground_m(t, b):
    p = t.geo.outputs['Position']; r = scan(t, b, 'ground', .5); xyz = t.add('ShaderNodeSeparateXYZ', {0: p}); a = t.add('ShaderNodeAttribute', attribute_name='wet').outputs['Fac']
    big = t.noise(p, 1.3, 8, .62); fine = t.noise(p, 34, 10, .72); peb = t.vor(p, 46, 'F1')
    if r:
        c, ro, di, ao = r; c2, ro2, di2, _ = scan(t, b, 'bank', .62); pm = t.ramp(t.math('ADD', a, t.math('MULTIPLY', t.math('SUBTRACT', big, .5), .7)), [(.1, 0), (.3, 1)]); c = t.mix(pm, c2, c); ro0 = t.add('ShaderNodeMix', {0: pm, 2: ro2, 3: ro}).outputs[0]; hgt = t.add('ShaderNodeMix', {0: pm, 2: di2, 3: di}).outputs[0]
        c = t.mix(t.math('MULTIPLY', t.ramp(t.noise(p, .55, 5), [(.4, 0), (.7, 1)]), .45), c, (.35, .3, .24), 'MULTIPLY')
    else:
        c = t.mix(t.ramp(big, [(.35, 0), (.65, 1)]), (.052, .032, .019), (.12, .082, .05)); c = t.mix(t.ramp(fine, [(.45, 0), (.72, .7)]), c, (.19, .145, .1)); c = t.mix(t.ramp(peb, [(.1, .5), (.22, 0)]), c, (.2, .185, .165)); ro0 = t.ramp(fine, [(.3, .72), (.7, .95)]); hgt = t.math('ADD', t.math('MULTIPLY', fine, .8), t.ramp(peb, [(0, 1), (.3, 0)]))
    wet = t.math('MULTIPLY', t.ramp(t.math('ADD', a, t.math('MULTIPLY', t.math('SUBTRACT', big, .5), .9)), [(.35, 0), (.62, 1)]), 1.0); t.set(b.inputs['Base Color'], t.mix(wet, c, t.mix(.62, c, (.012, .008, .005)))); t.set(b.inputs['Roughness'], t.add('ShaderNodeMix', {0: wet, 2: ro0, 3: .13}).outputs[0]); t.set(b.inputs['Coat Weight'], t.math('MULTIPLY', wet, .8)); b.inputs['Coat Roughness'].default_value = .04; t.set(b.inputs['Normal'], t.bump(hgt, .9, .03))
def moss_mix(t, col, rough, n_h, amt=.5, scale=2.2):
    nz = t.add('ShaderNodeSeparateXYZ', {0: t.geo.outputs['Normal']}).outputs[2]; m = t.ramp(t.math('ADD', t.math('MULTIPLY', nz, .55), t.math('MULTIPLY', t.noise(t.geo.outputs['Position'], scale, 9, .65), .8)), [(.78 - amt * .4, 0), (.92 - amt * .35, 1)]); mc = t.mix(t.noise(t.geo.outputs['Position'], 60, 6, .7), (.018, .034, .006), (.12, .17, .03))
    return t.mix(m, col, mc), t.add('ShaderNodeMix', {0: m, 2: rough, 3: .95}).outputs[0], t.math('ADD', n_h, t.math('MULTIPLY', m, t.noise(t.geo.outputs['Position'], 190, 4))), m
def gl(name, k=1.0, split=True):
    """スキャンの モデルを 読みこみ、根もとを 原点に そろえる"""
    f = f'{TEX}/{name}/{name}.gltf'; old = set(D.objects); bpy.ops.import_scene.gltf(filepath=f); new = [o for o in D.objects if o not in old]; bpy.context.view_layer.update(); r = []
    for o in new:
        if o.type != 'MESH': continue
        o.data.transform(o.matrix_world); o.parent = None; o.matrix_world = Matrix(); v, _, _ = npmesh(o); lo, hi = v.min(0), v.max(0); base = v[v[:, 2] < lo[2] + (hi[2] - lo[2]) * .08].mean(0); o.data.transform(Matrix.Scale(k, 4) @ Matrix.Translation((-base[0], -base[1], -lo[2]))); r.append(o)
    for o in new:
        if o.type != 'MESH': D.objects.remove(o)
    print(name, [(round(o.dimensions.x, 2), round(o.dimensions.y, 2), round(o.dimensions.z, 2), len(o.data.polygons)) for o in r][:9]); return r
def rock_m(t, b):
    p = t.geo.outputs['Position']; r = scan(t, b, 'rock', .55); n = t.noise(p, 5, 12, .68, .4); f = t.noise(p, 55, 8, .75); cr = t.vor(p, 6, 'DISTANCE_TO_EDGE')
    if r: c, ro, di, ao = r; h = di
    else: c = t.mix(n, (.05, .047, .042), (.25, .235, .21)); c = t.mix(t.ramp(f, [(.55, 0), (.75, .6)]), c, (.36, .34, .3)); ro = t.ramp(f, [(.3, .55), (.7, .9)]); h = t.math('ADD', n, t.math('MULTIPLY', f, .35))
    pt = t.ramp(t.geo.outputs['Pointiness'], [(.46, 0), (.56, 1)]); c = t.mix(t.math('MULTIPLY', pt, .4), c, (.42, .39, .34)); c = t.mix(t.ramp(t.geo.outputs['Pointiness'], [(.4, .8), (.49, 0)]), c, (.02, .017, .012)); lich = t.ramp(t.vor(p, 13), [(.12, .75), (.2, 0)]); c = t.mix(t.math('MULTIPLY', lich, t.ramp(t.noise(p, 2.2), [(.5, 0), (.6, 1)])), c, (.42, .43, .33)); c, ro, h, _ = moss_mix(t, c, ro, h, .55); t.set(b.inputs['Base Color'], c); t.set(b.inputs['Roughness'], ro); t.set(b.inputs['Normal'], t.bump(h, .9, .04))
def bark_m(t, b):
    p = t.co.outputs['Object']; r = scan(t, b, 'bark', .8); q = t.add('ShaderNodeMapping', {'Vector': p, 'Scale': (9, 9, 1.6)}); n = t.noise(q, 2.2, 12, .7, .6); f = t.noise(q, 12, 8, .72)
    if r: c, ro, di, ao = r; h = di
    else: c = t.mix(t.ramp(n, [(.3, 0), (.7, 1)]), (.028, .018, .012), (.2, .15, .105)); c = t.mix(t.ramp(f, [(.5, 0), (.8, .6)]), c, (.3, .25, .19)); ro = .88; h = t.math('ADD', n, t.math('MULTIPLY', f, .4))
    c = t.mix(t.ramp(t.geo.outputs['Pointiness'], [(.42, .85), (.5, 0)]), c, (.012, .008, .005)); c, ro, h, _ = moss_mix(t, c, ro, h, .62, 1.1); t.set(b.inputs['Base Color'], c); t.set(b.inputs['Roughness'], ro); t.set(b.inputs['Normal'], t.bump(h, .8, .03))
def leaf_mat(name, c1, c2, trans=.45, dry=.12, rough=.42):
    def f(t, b):
        r = t.add('ShaderNodeObjectInfo').outputs['Random']; p = t.geo.outputs['Position']; c = t.mix(t.math('ADD', t.math('MULTIPLY', r, .6), t.math('MULTIPLY', t.noise(p, 9, 4), .5)), c1, c2); c = t.mix(t.ramp(t.math('ADD', r, t.math('MULTIPLY', t.noise(p, 22, 6), .4)), [(1.12 - dry, 0), (1.2 - dry, .9)]), c, (.2, .12, .035)); t.set(b.inputs['Base Color'], c); b.inputs['Roughness'].default_value = rough; b.inputs['Specular IOR Level'].default_value = .4
        tr = t.add('ShaderNodeBsdfTranslucent', {'Color': t.mix(.5, c, (.3, .42, .03))}); mx = t.add('ShaderNodeMixShader', {0: trans, 1: b.outputs[0], 2: tr.outputs[0]}); t.l.new(mx.outputs[0], t.out.inputs[0])
    return mat(name, f)
M_ground, M_rock, M_bark = mat('ground', ground_m), mat('rock', rock_m), mat('bark', bark_m); M_grass = leaf_mat('grass', (.035, .075, .01), (.12, .19, .03), .4, .14); M_fern = leaf_mat('fern', (.025, .07, .012), (.08, .16, .025), .45, .05); M_leaf = leaf_mat('leaf', (.03, .075, .01), (.11, .19, .025), .5, .06, .35); M_dry = leaf_mat('dry', (.12, .055, .018), (.28, .15, .05), .2, .5, .6)
M_moss = leaf_mat('moss', (.03, .055, .008), (.13, .19, .03), .4, .03, .8)
# --- 地面 ---
def grid(name, x0, x1, y0, y1, n, m, wet=True):
    xs = np.linspace(x0, x1, n); ys = np.linspace(y0, y1, m); X, Y = np.meshgrid(xs, ys); Z = height(X, Y); v = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange(n * m).reshape(m, n); f = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4); o = mesh_obj(name, v, f); a = o.data.attributes.new('wet', 'FLOAT', 'POINT'); d = np.abs(X - pathx(Y)); a.data.foreach_set('value', (np.exp(-(d / .75) ** 2) * .62 + G(-Z, -.01, .1) * .55).ravel().astype('f')); o.data.materials.append(M_ground); return o
g1 = grid('ground', -4.5, 4.5, -8.5, 4.2, 420, 560); g2 = grid('ground2', -34, 34, -46, 12, 200, 170); g2.location.z = -.05
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -4, -.105)); wt = bpy.context.object; wt.scale = (5, 16, 1)
def water(t, b): b.inputs['Base Color'].default_value = (.03, .024, .016, 1); b.inputs['Roughness'].default_value = .015; b.inputs['IOR'].default_value = 1.33; b.inputs['Transmission Weight'].default_value = .55; t.set(b.inputs['Normal'], t.bump(t.noise(t.geo.outputs['Position'], 7, 3, .5), .035, .02))
wt.data.materials.append(mat('water', water))
# --- ばらまき：点に 部品を 置く（ジオメトリノード） ---
def scatter(name, pts, rot, sc, objs):
    col = D.collections.new(name + '_src'); lib_col.children.link(col)
    for i, o in enumerate(objs):
        for c in list(o.users_collection): c.objects.unlink(o)
        o.name = f'{name}_{i:03d}'; col.objects.link(o)
    me = D.meshes.new(name); me.vertices.add(len(pts)); me.vertices.foreach_set('co', np.asarray(pts, 'f').ravel()); a = me.attributes.new('rot', 'FLOAT_VECTOR', 'POINT'); a.data.foreach_set('vector', np.asarray(rot, 'f').ravel()); a = me.attributes.new('sc', 'FLOAT', 'POINT'); a.data.foreach_set('value', np.asarray(sc, 'f')); a = me.attributes.new('ix', 'INT', 'POINT'); a.data.foreach_set('value', rng.integers(0, len(objs), len(pts)))
    o = link(D.objects.new(name, me)); ng = D.node_groups.new(name, 'GeometryNodeTree'); ng.interface.new_socket('g', in_out='INPUT', socket_type='NodeSocketGeometry'); ng.interface.new_socket('g', in_out='OUTPUT', socket_type='NodeSocketGeometry'); t = NT(ng); i = t.add('NodeGroupInput'); u = t.add('NodeGroupOutput'); ci = t.add('GeometryNodeCollectionInfo'); ci.inputs[0].default_value = col
    for k in ci.inputs:
        if k.name in ('Separate Children', 'Reset Children'): k.default_value = True
    def at(n, ty): return t.add('GeometryNodeInputNamedAttribute', {'Name': n}, data_type=ty).outputs[0]
    ip = t.add('GeometryNodeInstanceOnPoints', {'Points': i.outputs[0], 'Instance': ci.outputs[0], 'Pick Instance': True, 'Instance Index': at('ix', 'INT'), 'Scale': at('sc', 'FLOAT')}); e = t.add('FunctionNodeEulerToRotation', {0: at('rot', 'FLOAT_VECTOR')}); t.l.new(e.outputs[0], ip.inputs['Rotation']); t.l.new(ip.outputs[0], u.inputs[0]); o.modifiers.new('gn', 'NODES').node_group = ng; return o
def strip(v, f, base, yaw, h, w, bend, seg=5, fold=.25, twist=0):
    s0 = len(v); dx, dy = math.cos(yaw), math.sin(yaw)
    for k in range(seg + 1):
        t = k / seg; a = bend * t; r = h * (math.sin(a) / bend if bend > .01 else t); z = h * (t - .28 * bend * t * t); ww = w * (1 - t ** 1.6) + .0004; tw = twist * t; px, py = -dy * math.cos(tw) + dx * math.sin(tw), dx * math.cos(tw) + dy * math.sin(tw); r = h * (1 - math.cos(a)) / max(bend, .01)
        v += [(base[0] + dx * r - px * ww, base[1] + dy * r - py * ww, base[2] + z + ww * fold), (base[0] + dx * r, base[1] + dy * r, base[2] + z), (base[0] + dx * r + px * ww, base[1] + dy * r + py * ww, base[2] + z + ww * fold)]
    for k in range(seg): a = s0 + k * 3; f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
def tuft(n, h, w, spread=.045, b0=.25, b1=1.25, m=M_grass):
    v, f = [], []
    for _ in range(n): strip(v, f, (rng.normal() * spread, rng.normal() * spread, -.01), rng.random() * TAU, h * rng.uniform(.45, 1.15), w * rng.uniform(.6, 1.2), rng.uniform(b0, b1), twist=rng.normal() * .6)
    o = mesh_obj('t', v, f); o.data.materials.append(m); return o
def fern():
    v, f = [], []
    for k in range(rng.integers(7, 11)):
        yaw = k * TAU / 9 + rng.normal() * .2; L = rng.uniform(.4, .7); dx, dy = math.cos(yaw), math.sin(yaw); N = 40; el = rng.uniform(.95, 1.25)
        P = [(dx * L * math.sin(t * 1.25) * .9, dy * L * math.sin(t * 1.25) * .9, L * (math.sin(t * el * 1.9) * .62)) for t in np.linspace(0, 1, N)]
        for i in range(2, N - 1):
            t = i / N; ln = .125 * math.sin(math.pi * min(1, t * .93 + .1)) ** .8 * L / .55; T = np.array(P[i + 1]) - np.array(P[i - 1]); T /= np.linalg.norm(T); sd = np.cross(T, (0, 0, 1)); sd /= np.linalg.norm(sd); up = np.cross(sd, T)
            for s in (1, -1):
                d = sd * s * .92 + T * .42; b = np.array(P[i]); w = T * .0082 * L / .55; a = len(v); v += [tuple(b - w), tuple(b + w), tuple(b + d * ln * .55 + w * 1.05 + up * .006), tuple(b + d * ln * .55 - w * 1.05 + up * .006), tuple(b + d * ln - up * ln * .22)]; f += [(a, a + 1, a + 2, a + 3), (a + 3, a + 2, a + 4)]
    o = mesh_obj('fern', v, f); o.data.materials.append(M_fern); return o
def flat_leaf(m, L=.06, curl=.4):
    v, f = [], []; N = 7
    for i in range(N + 1):
        t = i / N; w = L * .33 * math.sin(math.pi * t ** .8) + .0005; z = curl * L * (t - .5) ** 2 * 2
        v += [(-w, t * L - L / 2, z + w * .35), (0, t * L - L / 2, z), (w, t * L - L / 2, z + w * .35 * rng.uniform(.4, 1.5))]
    for i in range(N): a = i * 3; f += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
    o = mesh_obj('leaf', v, f); o.data.materials.append(m); return o
def rock(r, seed, sub=5):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub + (0 if FAST else 1), radius=1); o = bpy.context.object; v, n, t = npmesh(o); g = np.random.default_rng(seed)
    for _ in range(11): d = g.normal(size=3); d /= np.linalg.norm(d); c = g.uniform(.55, .85); q = v @ d; v = v - d * np.maximum(q - c, 0)[:, None] * .88
    v = v * (1 + (vnoise3(v + seed, 1.6)[:, :1] * .22 + vnoise3(v + seed, 5)[:, :1] * .06 + vnoise3(v + seed, 14)[:, :1] * .022 + (vnoise3(v + seed, 34)[:, :1] * .009))); v *= np.array([1, g.uniform(.75, 1.1), g.uniform(.55, .8)]) * r; o.data.vertices.foreach_set('co', v.ravel()); o.data.update(); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); o.data.materials.append(M_rock); return o
def trunk(r, h, seed, hi=True):
    nu, nv = (220, 420) if hi else (48, 60); u = np.linspace(0, TAU, nu, endpoint=False); vv = np.linspace(0, 1, nv) ** 1.25; U, V = np.meshgrid(u, vv); z = V * h; R = r * (1 - .38 * V) * (1 + 1.1 * np.exp(-z / .22) * (.55 + .45 * np.cos(U * 5 + seed) ** 2) + .5 * np.exp(-z / .5)); X = np.cos(U); Y = np.sin(U)
    if hi:
        q = np.stack([X * 3.2, Y * 3.2, z * .75], -1).reshape(-1, 3) + seed; a = np.array([noise.noise(p) for p in q * 2.4]); b = np.array([noise.noise(p) for p in q * np.array([6.5, 6.5, 4.5])]); R = R + (np.abs(a).reshape(R.shape) * .115 + np.abs(b).reshape(R.shape) * .05) * r * 1.5 - .04 * r
    cx = np.sin(V * 2 + seed) * r * .7; v = np.stack([X * R + cx, Y * R, z - .15], -1).reshape(-1, 3); i = np.arange(nu * nv).reshape(nv, nu); f = np.stack([i[:-1], np.roll(i, -1, 1)[:-1], np.roll(i, -1, 1)[1:], i[1:]], -1).reshape(-1, 4); o = mesh_obj('trunk', v, f); o.data.materials.append(M_bark); return o
def put(o, x, y, z=0, yaw=0, s=1): o.location = (x, y, float(height(np.array([x]), np.array([y]))[0]) + z); o.rotation_euler = (0, 0, yaw); o.scale = (s,) * 3; return o
# 近くの 木・岩
for x, y, r, sd in [(-4.1, -1.2, .4, 1), (2.9, -5.2, .42, 2), (-6.6, -11, .5, 3), (3.9, -1.0, .33, 4)]: put(trunk(r, 9, sd), x, y)
rocks = [(1.72, -2.55, .42, 11), (2.15, -1.95, .24, 12), (-1.75, -4.7, .5, 13), (-1.5, -1.35, .2, 14), (1.5, -6.6, .55, 15), (-2.3, -.6, .34, 16), (1.25, -.55, .13, 17), (-1.15, -3.3, .12, 18)]
if TEX:
    RS = gl('rock_moss_set_01') + gl('rock_moss_set_02'); RS = [o for o in RS if o.dimensions.z > .12] or RS; R_ = []
    for i, (x, y, r, sd) in enumerate(rocks): q = RS[i % len(RS)]; o = link(D.objects.new('scanrock', q.data)); R_.append(put(o, x, y, -r * .12, sd, 2.1 * r / max(q.dimensions.x, q.dimensions.y)))
    for q in RS: q.hide_render = True
else: R_ = [put(rock(r, sd), x, y, -r * .16, sd) for x, y, r, sd in rocks]
# 遠くの 木（葉の ついた枝）
def crown(r, h, n, seed):
    g = np.random.default_rng(seed); v, f = [], []
    for _ in range(n // 26):
        c = g.normal(size=3); c /= np.linalg.norm(c); c = c * g.uniform(.45, 1) ** .5 * np.array([r, r, r * .72]) + np.array([0, 0, h])
        for _ in range(26):
            p = c + g.normal(size=3) * .24; d = g.normal(size=3); d /= np.linalg.norm(d); e = np.cross(d, g.normal(size=3)); e /= np.linalg.norm(e); L = g.uniform(.05, .1); a = len(v); v += [tuple(p), tuple(p + d * L * .5 + e * L * .3), tuple(p + d * L), tuple(p + d * L * .5 - e * L * .3)]; f.append((a, a + 1, a + 2, a + 3))
    return v, f
tr = []
for k in range(0 if TEX else 3):
    t = trunk(.2 + k * .04, 7.5, 20 + k, False); v, f = crown(2.5, 7, 26000 if FAST else 52000, k); c = mesh_obj('crown', v, f); c.data.materials.append(M_leaf); t.select_set(True); bpy.ops.object.select_all(action='DESELECT'); t.select_set(True); c.select_set(True); bpy.context.view_layer.objects.active = t; bpy.ops.object.join(); tr.append(t)
if TEX: tr = [o for o in gl('tree_small_02')]; nh = max(o.dimensions.z for o in tr); [o.data.transform(Matrix.Scale(7.5 / nh, 4)) for o in tr]; IT = gl('island_tree_02'); nh = max(o.dimensions.z for o in IT); [o.data.transform(Matrix.Scale(8 / nh, 4)) for o in IT]; tr += IT
tp = []
while len(tp) < 74:
    x, y = rng.uniform(-24, 24), rng.uniform(-42, 5); d = abs(x - float(pathx(y)))
    sd_ = -(x * .9 + (y + 3) * .43); so_ = abs(x * .43 - (y + 3) * .9)   # 日の 光の 通り道は あける
    if (0 < sd_ < 13 and so_ < 3.6) or np.hypot(x - .33, y - 1.95) < 6.5 or d < 3.9 + max(0, -y - 14) * .16 or (y > -2 and d < 5.5) or any((x - q[0]) ** 2 + (y - q[1]) ** 2 < 5 for q in tp): continue
    tp.append((x, y))
tp = np.array(tp); scatter('trees', np.column_stack([tp, height(tp[:, 0], tp[:, 1]) - .1]), np.column_stack([rng.normal(size=(74, 2)) * .04, rng.random(74) * TAU]), rng.uniform(.8, 1.5, 74), tr)
def bush(seed, r):
    v, f = crown(r, r * .55, 5200, seed); o = mesh_obj('bush', v, f); o.data.materials.append(M_leaf); return o
bp = []
while len(bp) < 260:
    x, y = rng.uniform(-24, 24), rng.uniform(-42, 1); d = abs(x - float(pathx(y)))
    if d < 2.8 + max(0, -y - 16) * .12 or np.hypot(x - .33, y - 1.95) < 5.5: continue
    bp.append((x, y))
bp = np.array(bp); scatter('bush', np.column_stack([bp, height(bp[:, 0], bp[:, 1])]), np.column_stack([rng.normal(size=(260, 2)) * .1, rng.random(260) * TAU]), rng.uniform(.6, 1.5, 260) * (1.0 if not TEX else 1.6), [bush(k, .75 + k * .1) for k in range(4)] if not TEX else gl('shrub_01') + gl('shrub_04') + [o for o in gl('fir_sapling_medium')])
# 海の むこうの、綱で つながれた 島
if TEX:
    for n_, x, y, yw, sc_ in (('dead_tree_trunk', 2.6, -4.3, 1.1, 1), ('tree_stump_01', -1.95, -2.2, .4, 1), ('root_cluster_01', -2.3, -3.1, 2, .9), ('dry_branches_medium_01', 1.35, -1.5, .8, .8), ('bark_debris_01', -1.2, -2.4, 0, 1)):
        for o in gl(n_): put(o, x + (rng.normal() * .5 if n_ in ('dry_branches_medium_01', 'bark_debris_01') else 0), y + (rng.normal() * .5 if n_ in ('dry_branches_medium_01', 'bark_debris_01') else 0), -.03, yw, sc_)
def isle():
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=6, radius=1); o = bpy.context.object; v, n, t = npmesh(o); k = v[:, 2] < 0; v = v * (1 + vnoise3(v + 5, 2.2)[:, :1] * .35 + vnoise3(v, 7)[:, :1] * .1); v[:, 2] = np.where(k, v[:, 2] * 1.25, v[:, 2] * .45); r = np.where(k, 1 + v[:, 2] * .5, 1)[:, None]; v[:, :2] *= np.clip(r, .12, 1); v *= 17; o.data.vertices.foreach_set('co', v.ravel()); o.data.materials.append(M_rock); o.location = (3.5, -118, 15); o.data.polygons.foreach_set('use_smooth', [True] * len(o.data.polygons)); up = v[(n[:, 2] > .5) & (v[:, 2] > 1)]; q = up[rng.choice(len(up), min(130, len(up)), replace=False)] + np.array([3.5, -118, 14.5]); scatter('itree', q, np.column_stack([np.zeros((len(q), 2)), rng.random(len(q)) * TAU]), rng.uniform(.35, .75, len(q)), [x.copy() for x in tr])
isle()
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -330, -3)); sea = bpy.context.object; sea.scale = (900, 580, 1); sea.data.materials.append(mat('sea', lambda t, b: (t.set(b.inputs['Base Color'], (.012, .05, .06)), t.set(b.inputs['Roughness'], .12), t.set(b.inputs['Normal'], t.bump(t.noise(t.geo.outputs['Position'], .55, 8, .6), .5, .4)))))
# 頭の 上の 枝（手前の こもれび）
ov = [] if TEX else [(-3.0, -4.0, 3.5), (-2.0, -5.6, 3.7), (3.4, -4.8, 3.6), (2.5, -7.0, 3.9), (-4.4, -1.0, 3.6), (4.4, -2.4, 3.4), (-3.6, -8, 4.2), (4.6, -9, 4.4)]
v, f = [], []
for q in ov:
    a, b = crown(1.35, 0, 5200, int(q[0] * 10) % 97); o = len(v); v += [(x + q[0], y + q[1], z * .5 + q[2]) for x, y, z in a]; f += [tuple(i + o for i in k) for k in b]
if v: c = mesh_obj('over', v, f); c.data.materials.append(M_leaf)
# 草・しだ・落ち葉・小石・苔
def spread(n, x0, x1, y0, y1, prob):
    p = np.column_stack([rng.uniform(x0, x1, n), rng.uniform(y0, y1, n)]); k = rng.random(n) < prob(p[:, 0], p[:, 1]); return p[k]
def onrock(p, m=.92): return np.all([np.hypot(p[:, 0] - x, p[:, 1] - y) > r * m for x, y, r, _ in rocks], axis=0)
def lay(name, p, sc, objs, tilt=.12, dz=0):
    k = np.hypot(p[:, 0] - .33, p[:, 1] - 1.95) > 1.5; p = p[k]; sc = np.asarray(sc)[k]
    scatter(name, np.column_stack([p, height(p[:, 0], p[:, 1]) + dz]), np.column_stack([rng.normal(size=(len(p), 2)) * tilt, rng.random(len(p)) * TAU]), sc, objs)
dp = lambda x, y: np.abs(x - pathx(y)); K = 1 if not FAST else .6
p = spread(int(60000 * K), -4.5, 4.5, -8.5, 3.6, lambda x, y: G(dp(x, y) + fb(x, y, 1.1, 3, 4) * .7, .62, 1.35) * .85); p = p[onrock(p)]; lay('grass', p, rng.uniform(.5, 1.15, len(p)) * (.55 + .45 * G(dp(p[:, 0], p[:, 1]), .8, 1.8)), [tuft(16, .2, .0032) for _ in range(5)] + [tuft(11, .32, .0028, b0=.5) for _ in range(3)] + ([o for o in gl('grass_medium_01')] if TEX else []))
p = spread(int(46000 * K), -22, 22, -36, 2, lambda x, y: G(dp(x, y), 1.5, 3.2) * .9); lay('grassfar', p, rng.uniform(1.1, 2.4, len(p)), [tuft(12, .22, .006, .1) for _ in range(5)])
p = spread(620, -6, 6, -13, 2.4, lambda x, y: G(dp(x, y), 1.25, 2.4) * .75); p = p[onrock(p, 1.1)]; lay('fern', p, rng.uniform(.6, 1.2, len(p)), [fern() for _ in range(5)] if not TEX else gl('fern_02') + gl('nettle_plant', .8))
p = spread(int(4200 * K), -4, 4, -9, 3, lambda x, y: .75 - .35 * G(dp(x, y), .2, 1.2)); lay('litter', p, rng.uniform(.6, 1.3, len(p)), [flat_leaf(M_dry, .06, c) for c in (.2, .9, 1.5, .5)] + [flat_leaf(M_leaf, .055, .5)], .35, .006)
def peb(s): o = rock(.02, s, 2); return o
p = spread(int(5200 * K), -2.4, 2.4, -9, 3, lambda x, y: np.exp(-(dp(x, y) / .9) ** 2)); lay('peb', p, rng.uniform(.25, 1.5, len(p)) ** 1.4, [peb(40 + i) for i in range(7)], .4)
mp, mr = [], []
for o in R_:
    bpy.context.view_layer.update(); q, n = sample(o, int(5200 * K)); mw = np.array(o.matrix_world); q = q @ mw[:3, :3].T + mw[:3, 3]; k = (n[:, 2] > .42) & (vnoise3(q, 2.3)[:, 0] > -.12); q, n = q[k], n[k]; mp.append(q - n * .004); mr.append(np.column_stack([-np.arcsin(np.clip(n[:, 1], -1, 1)), np.arcsin(np.clip(n[:, 0], -1, 1)), rng.random(len(q)) * TAU]))
mp = np.concatenate(mp); TEX or scatter('moss', mp, np.concatenate(mr), rng.uniform(.5, 1.25, len(mp)), [tuft(26, .021, .0016, .013, .2, 1.4, M_moss) for _ in range(4)])
# --- 登場人物 ---
kz = float(height(np.array([.25]), np.array([-3.55]), False)[0]); kumade.build((.5, -3.7, kz - .015), math.pi - .42, 150000 if FAST else 420000, .3)
import hero; hero.build((-.36, .05, float(height(np.array([-.36]), np.array([.05]), False)[0])), FAST)
# --- 光 ---
w = NT(scn.world.node_tree); w.n.clear(); wo = w.add('ShaderNodeOutputWorld'); bg = w.add('ShaderNodeBackground'); w.l.new(bg.outputs[0], wo.inputs[0]); hd = os.path.join(TEX, 'sky.exr') if TEX else ''
if hd and os.path.exists(hd): i = D.images.load(hd); m = w.add('ShaderNodeMapping', {'Vector': w.add('ShaderNodeTexCoord').outputs['Generated'], 'Rotation': (0, 0, math.radians(float(os.environ.get('SKYROT', '0'))))}); w.set(bg.inputs[0], w.add('ShaderNodeTexEnvironment', {'Vector': m}, image=i).outputs[0]); bg.inputs[1].default_value = 1.0
else:
    sk = w.add('ShaderNodeTexSky'); tys = [e.identifier for e in sk.bl_rna.properties['sky_type'].enum_items]; print(tys); sk.sky_type = 'MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in tys else tys[-1]; sk.sun_disc = False; sk.sun_elevation = math.radians(24); sk.sun_rotation = math.radians(205); w.set(bg.inputs[0], sk.outputs[0]); bg.inputs[1].default_value = .2
l = D.lights.new('sun', 'SUN'); l.energy = 30; l.angle = math.radians(.7); l.color = (1, .82, .6); o = link(D.objects.new('sun', l)); o.rotation_euler = Vector((.70, .33, -.62)).to_track_quat('-Z', 'Y').to_euler()
if '--nofog' not in sys.argv:
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -20, 5)); fg = bpy.context.object; fg.scale = (70, 52, 14); fm = D.materials.new('fog'); fm.use_nodes = True; t = NT(fm.node_tree); t.n.clear(); ou = t.add('ShaderNodeOutputMaterial'); vs = t.add('ShaderNodeVolumeScatter', {'Color': (.86, .92, 1), 'Density': .0062, 'Anisotropy': .62}); t.l.new(vs.outputs[0], ou.inputs['Volume']); fg.data.materials.append(fm); scn.cycles.volume_step_rate = 8
# --- カメラ：35mm、肩ごし ---
c = D.cameras.new('cam'); c.lens = 35; c.sensor_width = 36; co = link(D.objects.new('cam', c)); co.location = (.42, 2.75, 1.82); tg = Vector((.24, -3.0, .95)); co.rotation_euler = (tg - co.location).to_track_quat('-Z', 'Y').to_euler(); c.dof.use_dof = True; c.dof.focus_distance = 6.1; c.dof.aperture_fstop = 3.2; scn.camera = co
co.keyframe_insert('location', frame=1); co.location.x += .012; co.keyframe_insert('location', frame=2); scn.frame_set(1); scn.render.motion_blur_shutter = .35
go = lambda f: render(f, WW, HH, SPP, .04 if FAST else .01, exposure=float(os.environ.get('EXPO', '0.2')), blur=not FAST)
N = int(os.environ.get('STRIPS', '0'))
if not N: go(out)
else:   # 帯に 分けて 1本ずつ 残す（止まっても、もう一度 動かせば 続きから）。つなぐのは strips.py
    import time
    for i in range(N):
        f = f'{out[:-4]}_{N}_{i:02d}.png'
        if os.path.exists(f): continue
        r = scn.render; r.use_border = True; r.use_crop_to_border = False; p_ = 32 / WW; r.border_min_x = max(0, i / N - p_); r.border_max_x = min(1, (i + 1) / N + p_); r.border_min_y = 0; r.border_max_y = 1; t0 = time.time(); go(f[:-4] + '.tmp.png'); os.replace(f[:-4] + '.tmp.png', f); print('帯', i, round(time.time() - t0), '秒', flush=True)
