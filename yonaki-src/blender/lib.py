# 形づくりと材質の道具（Blender の bpy）。単位は m。z が上、−y が通り側。
import bpy, bmesh, math, os, json, numpy as np, random
from mathutils import Vector, Matrix, Euler
S = os.environ['S']; TAU = math.tau; rng = np.random.default_rng(5); rnd = random.Random(5)
MAT = {}; OBJ = []; LIGHT = []; CUR = dict(g='in', dens=1.)
# 材質の表： tex 写し取りの絵 / ct 自作の絵 / sc 1枚の大きさ(m) / tint 色 / ro 粗さ[かける,足す] / me 金属 / ns でこぼこ / dirt よごれ / dc よごれの色 / wear すれ / wc すれの色 / em 光る / gr 木目の向き(u,v)
def mat(n, **k): MAT[n] = dict(dict(tex=None, ct=None, sc=1., tint=(1, 1, 1), ro=(1, 0), me=0, ns=1., dirt=.5, dc=(.10, .07, .045), wear=0., wc=(.5, .4, .3), em=0, emc=(1, 1, 1), gr=None, alpha=0, coat=0, sss=0), **k); return n
_img = {}
def img(p, data=False):
    if p not in _img: _img[p] = bpy.data.images.load(p); _img[p].colorspace_settings.name = 'Non-Color' if data else 'sRGB'
    return _img[p]
def dirt_group():
    g = bpy.data.node_groups.get('dirt')
    if g: return g
    g = bpy.data.node_groups.new('dirt', 'ShaderNodeTree'); g.interface.new_socket('cav', in_out='OUTPUT', socket_type='NodeSocketFloat'); g.interface.new_socket('edge', in_out='OUTPUT', socket_type='NodeSocketFloat'); g.interface.new_socket('blot', in_out='OUTPUT', socket_type='NodeSocketFloat')
    N = g.nodes; K = g.links; o = N.new('NodeGroupOutput'); ao = N.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .10; ao.samples = 6; geo = N.new('ShaderNodeNewGeometry'); tc = N.new('ShaderNodeTexCoord')
    def nz(sc, det=6, ro=.6): t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = sc; t.inputs['Detail'].default_value = det; t.inputs['Roughness'].default_value = ro; K.new(tc.outputs['Object'], t.inputs['Vector']); return t.outputs[0]
    def mth(op, a, b=None, c=None):
        m = N.new('ShaderNodeMath'); m.operation = op; m.use_clamp = op == 'MULTIPLY'
        for i, v in enumerate((a, b, c)):
            if v is None: continue
            if isinstance(v, (int, float)): m.inputs[i].default_value = v
            else: K.new(v, m.inputs[i])
        return m.outputs[0]
    def ss(a, b, x): m = N.new('ShaderNodeMapRange'); m.interpolation_type = 'SMOOTHSTEP'; m.inputs[1].default_value = a; m.inputs[2].default_value = b; K.new(x, m.inputs[0]); return m.outputs[0]
    n1 = nz(9); n2 = nz(1.7, 8, .62); cav = mth('MULTIPLY', ss(.25, .95, mth('SUBTRACT', 1., ao.outputs['AO'])), mth('ADD', n1, .45)); K.new(cav, o.inputs['cav'])
    bv = N.new('ShaderNodeBevel'); bv.inputs['Radius'].default_value = .006; bv.samples = 4; dv = N.new('ShaderNodeVectorMath'); dv.operation = 'DOT_PRODUCT'; K.new(bv.outputs[0], dv.inputs[0]); K.new(geo.outputs['True Normal'], dv.inputs[1]); ed = ss(.004, .07, mth('SUBTRACT', 1., dv.outputs['Value'])); K.new(mth('MULTIPLY', ed, ss(.38, .62, nz(23))), o.inputs['edge']); K.new(ss(.42, .74, n2), o.inputs['blot']); return g
def build_mat(n):
    k = MAT[n]; m = bpy.data.materials.get(n)
    if m: return m
    m = bpy.data.materials.new(n); nt = m.node_tree; N = nt.nodes; K = nt.links; b = N['Principled BSDF']; uv = N.new('ShaderNodeUVMap'); uv.uv_map = 'UVMap'; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1 / k['sc'],) * 3; K.new(uv.outputs[0], mp.inputs[0])
    def im(p, d=False): t = N.new('ShaderNodeTexImage'); t.image = img(p, d); K.new(mp.outputs[0], t.inputs[0]); return t
    def mixc(f, a, c, mode='MIX'):
        x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; x.blend_type = mode
        for s, v in ((x.inputs[0], f), (x.inputs[6], a), (x.inputs[7], c)):
            if hasattr(v, 'links') or isinstance(v, bpy.types.NodeSocket): K.new(v, s)
            else: s.default_value = (*v, 1) if isinstance(v, (tuple, list)) else v
        return x.outputs[2]
    p = f"{S}/tex/{k['tex']}/" if k['tex'] else None; col = im(p + 'c_2k.jpg').outputs[0] if p else im(f"{S}/ct/{k['ct']}.png").outputs[0] if k['ct'] and os.path.exists(f"{S}/ct/{k['ct']}.png") else im(f"{S}/ct/{k['ct']}_c.png").outputs[0] if k['ct'] else None
    if col is None: r = N.new('ShaderNodeRGB'); r.outputs[0].default_value = (1, 1, 1, 1); col = r.outputs[0]
    alb = mixc(1., col, k['tint'], 'MULTIPLY'); g = N.new('ShaderNodeGroup'); g.node_tree = dirt_group()
    def mul(a, f): x = N.new('ShaderNodeMath'); x.operation = 'MULTIPLY'; x.use_clamp = True; K.new(a, x.inputs[0]); x.inputs[1].default_value = f; return x.outputs[0]
    if k['wear']: alb = mixc(mul(g.outputs['edge'], k['wear']), alb, k['wc'])
    if k['dirt']: alb = mixc(mul(g.outputs['cav'], k['dirt'] * 1.3), alb, k['dc']); alb = mixc(mul(g.outputs['blot'], k['dirt'] * .34), alb, k['dc'])
    K.new(alb, b.inputs['Base Color']); rp = p + 'r_2k.jpg' if p else f"{S}/ct/{k['ct']}_r.png" if k['ct'] else None
    if rp and os.path.exists(rp): r = im(rp, True); x = N.new('ShaderNodeMath'); x.operation = 'MULTIPLY_ADD'; x.use_clamp = True; K.new(r.outputs[0], x.inputs[0]); x.inputs[1].default_value = k['ro'][0]; x.inputs[2].default_value = k['ro'][1]; K.new(x.outputs[0], b.inputs['Roughness'])
    else: b.inputs['Roughness'].default_value = k['ro'][1] or .5
    np_ = p + 'n_2k.jpg' if p else f"{S}/ct/{k['ct']}_n.png" if k['ct'] else None
    if np_ and os.path.exists(np_): t = im(np_, True); q = N.new('ShaderNodeNormalMap'); q.uv_map = 'UVMap'; q.inputs[0].default_value = k['ns']; K.new(t.outputs[0], q.inputs[1]); K.new(q.outputs[0], b.inputs['Normal'])
    b.inputs['Metallic'].default_value = k['me']; b.inputs['Coat Weight'].default_value = k['coat']; b.inputs['Coat Roughness'].default_value = .12
    if k['em']:
        ep = f"{S}/ct/{k['ct']}_e.png" if k['ct'] else None
        if ep and os.path.exists(ep): K.new(mixc(1., im(ep).outputs[0], col, 'MULTIPLY'), b.inputs['Emission Color'])
        elif k['ct']: K.new(mixc(1., col, k['emc'], 'MULTIPLY'), b.inputs['Emission Color'])
        else: b.inputs['Emission Color'].default_value = (*k['emc'], 1)
        b.inputs['Emission Strength'].default_value = k['em']
    if k['alpha'] == 2: b.inputs['Transmission Weight'].default_value = 1; b.inputs['IOR'].default_value = 1.45 if k.get('thick') else 1.02
    return m
class at:   # with at(loc, rotz): 置く場所を かさねる
    st = [Matrix()]
    def __init__(s, loc=(0, 0, 0), rz=0, rx=0, ry=0, sc=1, **k): s.m = Matrix.Translation(loc) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ Matrix.Scale(sc, 4); s.k = k
    def __enter__(s): at.st.append(at.st[-1] @ s.m); s.o = dict(CUR); CUR.update(s.k)
    def __exit__(s, *a): at.st.pop(); CUR.clear(); CUR.update(s.o)
def add(n, V, F, m, UV=None, smooth=True, g=None, dens=None):   # UV: 面ごとの角の座標の一覧
    me = bpy.data.meshes.new(n); me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F]); me.update(); o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o); u = me.uv_layers.new(name='UVMap')
    if UV is not None: u.data.foreach_set('uv', np.asarray([c for f in UV for c in f], np.float32).ravel())
    me.materials.append(build_mat(m)); o.matrix_world = at.st[-1]; o['mat'] = m; o['g'] = g or CUR['g']; o['dens'] = dens or CUR['dens']
    if smooth: me.shade_smooth()
    OBJ.append(o); return o
def fin(o, ang=.6): o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=ang); return o
def boxuv(o, m, grain=None, off=None):   # 面の向きごとに 平らに写す。grain＝木目を のばす軸 0,1,2
    me = o.data; k = MAT[m]; off = off or (rnd.random() * 7, rnd.random() * 7); u = me.uv_layers['UVMap'].data; gv = k['gr'] == 'v'
    for f in me.polygons:
        a = max(range(3), key=lambda i: abs(f.normal[i])); ax = [i for i in range(3) if i != a]
        if grain is not None and grain in ax: gi = grain; ot = [i for i in ax if i != grain][0]; ax = [ot, gi] if gv else [gi, ot]
        for li in f.loop_indices: v = me.vertices[me.loops[li].vertex_index].co; u[li].uv = (v[ax[0]] + off[0] + a * .37, v[ax[1]] + off[1] + a * .61)
def box(m, x0, y0, z0, x1, y1, z1, bev=.004, seg=2, grain='auto', wob=0, taper=0, uv01=None, **k):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); d = (x1 - x0, y1 - y0, z1 - z0); c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
    for v in bm.verts: t = 1 - taper * (v.co.z + .5); v.co = Vector((v.co.x * d[0] * t, v.co.y * d[1] * t, v.co.z * d[2]))
    if bev: b = min(bev, min(d) * .45); bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=seg, profile=.6, affect='EDGES')
    if wob:
        L = max(d); n = max(2, int(L / .08)); ax = d.index(L); no = Vector([1 if i == ax else 0 for i in range(3)])
        for i in range(1, n): bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=no * (L * (i / n - .5)), plane_no=no)
        p = rng.random(3) * 9
        for v in bm.verts: t = v.co[ax]; q = Vector([0 if i == ax else wob * (math.sin(t * 7 + p[i]) + .5 * math.sin(t * 19 + p[i] * 2)) for i in range(3)]); v.co += q
    me = bpy.data.meshes.new('box'); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new('box', me); bpy.context.scene.collection.objects.link(o); me.uv_layers.new(name='UVMap'); me.materials.append(build_mat(m)); g = d.index(max(d)) if grain == 'auto' else grain; boxuv(o, m, g)
    if uv01:   # 1枚の絵を 決まった面に（'-y' 前, '+y' など）
        a = 'xyz'.index(uv01[1]); s = 1 if uv01[0] == '+' else -1; u = me.uv_layers['UVMap'].data
        for f in me.polygons:
            fr = f.normal[a] * s > .5
            for li in f.loop_indices:
                v = me.vertices[me.loops[li].vertex_index].co; h = {(1, -1): v.x / d[0], (1, 1): -v.x / d[0], (0, 1): v.y / d[1], (0, -1): -v.y / d[1]}.get((a, s), v.x / d[0]); w = v.z / d[2] if a != 2 else v.y / d[1]; u[li].uv = (h + .5, w + .5) if fr else (.02, .02)
    me.transform(Matrix.Translation(c)); o.matrix_world = at.st[-1]; o['mat'] = m; o['g'] = k.get('g', CUR['g']); o['dens'] = k.get('dens', CUR['dens']); fin(o); OBJ.append(o); return o
def grid(P, U, m, flip=False, wrap=False, **k):   # P[nv][nu]
    P = np.asarray(P, float); nv, nu = P.shape[:2]; F, Q = [], []
    for j in range(nv - 1):
        for i in range(nu - 1 if not wrap else nu - 1):
            a, b, c, d = j * nu + i, j * nu + i + 1, (j + 1) * nu + i + 1, (j + 1) * nu + i; f = [a, b, c, d]; F.append(f[::-1] if flip else f); Q.append([tuple(U[x // nu][x % nu]) for x in F[-1]])
    return add('grid', P.reshape(-1, 3), F, m, Q, **k)
def lathe(m, prof, loc=(0, 0, 0), seg=40, wob=0, uv01=False, sharp=.6, sx=1, sy=1, flip=False, **k):   # prof [(r,z)…] 下から外がわを上へ
    p = np.array(prof, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]; a = np.linspace(0, TAU, seg + 1); R = max(p[:, 0]); ph = rng.random(3) * 6; w = 1 + wob * (np.sin(a * 2 + ph[0]) + .6 * np.sin(a * 3 + ph[1])); o0 = rng.random(2) * 5
    P = np.stack([p[:, 0, None] * np.cos(a) * w * sx + loc[0], p[:, 0, None] * np.sin(a) * w * sy + loc[1], np.broadcast_to(p[:, 1, None] + loc[2], (len(p), seg + 1))], -1)
    U = np.stack([np.broadcast_to(a / TAU, (len(p), seg + 1)), np.broadcast_to((s / s[-1])[:, None], (len(p), seg + 1))], -1) if uv01 else np.stack([np.broadcast_to(a * R, (len(p), seg + 1)) + o0[0], np.broadcast_to(s[:, None], (len(p), seg + 1)) + o0[1]], -1)
    o = grid(P, U, m, flip=flip, **k); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bm.to_mesh(o.data); bm.free(); return fin(o, sharp)
def tube(m, P, r, seg=10, caps=True, rad=None, **k):
    P = np.array(P, float); n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; up = np.array([.31, .17, .93]); a = np.cross(T[0], up); a /= np.linalg.norm(a); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; V, U = [], []; th = np.linspace(0, TAU, seg + 1); rr = np.full(n, r) if rad is None else np.array(rad)
    for i in range(n): a = a - T[i] * a.dot(T[i]); a /= np.linalg.norm(a) + 1e-12; b = np.cross(T[i], a); V.append(P[i] + rr[i] * (np.cos(th)[:, None] * a + np.sin(th)[:, None] * b)); U.append(np.stack([th * r, np.full(seg + 1, L[i])], 1))
    if caps: V = [np.repeat(P[:1], seg + 1, 0)] + V + [np.repeat(P[-1:], seg + 1, 0)]; U = [U[0]] + U + [U[-1]]
    o = grid(np.array(V), np.array(U), m, **k); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return fin(o, .9)
def curve(pts, n=40):   # なめらかに つなぐ（Catmull-Rom）
    p = np.array(pts, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []; m = len(p) - 3
    for t in np.linspace(0, m - 1e-6, n): i = int(t); u = t - i; a, b, c, d = p[i:i + 4]; out.append(.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u ** 3))
    return np.array(out)
def sheet(m, w, h, loc, rz=0, rx=0, curl=.0, nu=8, nv=8, ry=0, **k):   # 紙：表が −y を向く。1枚の絵
    u = np.linspace(0, 1, nu); v = np.linspace(0, 1, nv); U, V = np.meshgrid(u, v); y = -curl * (np.abs(U - .5) * 2) ** 3 * (1 - V) ** 1.5 - curl * .4 * np.sin(U * 5 + V * 3 + loc[0] * 9) * (1 - V); P = np.stack([(U - .5) * w, y, (V - .5) * h], -1)
    with at(loc, rz, rx, ry): return grid(P, np.stack([U, V], -1), m, **k)
_ph = {}
def ph(n, loc, rz=0, sc=1, pick=None, rx=0, ry=0, g=None, tint=None, name=None):   # Poly Haven（CC0）の 写し取りモデル
    if n not in _ph:
        pre = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f'{S}/mdl/{n}/{n}.gltf'); new = [o for o in bpy.data.objects if o not in pre]; bpy.context.view_layer.update(); L = []
        for o in new:
            if o.type == 'MESH':
                me = o.data.copy(); me.transform(o.matrix_world); L.append((o.name, me, [s.material for s in o.material_slots]))
        for o in new: bpy.data.objects.remove(o)
        _ph[n] = L
    L = [q for i, q in enumerate(_ph[n]) if pick is None or i in pick]; Z = min(v.co.z for _, me, _ in L for v in me.vertices); X = np.concatenate([np.array([v.co[:] for v in me.vertices]) for _, me, _ in L]); c = (X.max(0) + X.min(0)) / 2; R = []
    for nm, me, ms in L:
        me = me.copy(); me.transform(Matrix.Translation((-c[0], -c[1], -Z))); o = bpy.data.objects.new('ph_' + (name or n), me); bpy.context.scene.collection.objects.link(o); o.matrix_world = at.st[-1] @ Matrix.Translation(loc) @ Euler((rx, ry, rz)).to_matrix().to_4x4() @ Matrix.Scale(sc, 4); o['mat'] = 'ph'; o['g'] = g or CUR['g']; o['ph'] = n; OBJ.append(o); R.append(o)
        if me.uv_layers: me.uv_layers[0].name = 'UVMap'
    return R
def light(kind, loc, e, c, r=.03, d=(0, 0, -1), ang=2.4, blend=.6, rt=0, size=None):   # rt=1 は ゲームでも その場で計算（動く影）
    L = bpy.data.lights.new('L', kind); L.energy = e; L.color = c; p = at.st[-1] @ Vector(loc)
    if kind == 'SPOT': L.spot_size = ang; L.spot_blend = blend; L.shadow_soft_size = r
    elif kind == 'AREA': L.shape = 'RECTANGLE'; L.size, L.size_y = size
    else: L.shadow_soft_size = r
    o = bpy.data.objects.new('L', L); o.location = p; o.rotation_euler = Vector(d).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o); LIGHT.append(dict(k=kind, p=list(p), d=list(d), e=e, c=list(c), ang=ang, blend=blend, rt=rt, r=r, size=size)); o['rt'] = rt; o.visible_camera = False; return o
# 花（花屋の 中と 店先で 使う）
R = np.random.default_rng(7)
def bloom(p, m, r, n=11, up=.5):   # 花：花びらを 2重に
    V, F = [], []
    for ring, (nn, rr, el) in enumerate(((n, r, up), (n - 3, r * .72, up + .45))):
        for i in range(nn):
            a = TAU * i / nn + ring * .3 + R.uniform(-.08, .08); w = rr * 2.6 / nn; k = len(V); e = el + R.uniform(-.12, .12); d = np.array([math.cos(a), math.sin(a), 0]); t = np.array([-math.sin(a), math.cos(a), 0]); z = np.array([0, 0, 1.])
            for u, ww, h in ((.08, .35, 0), (.45, 1., .02), (.8, 1.05, .10), (1., .55, .10)): c = d * rr * u * math.cos(e) + z * rr * (u * math.sin(e) - h); V += [c - t * w * ww * .5, c + z * -rr * .06, c + t * w * ww * .5]
            for q in range(3): F += [(k + q * 3, k + q * 3 + 1, k + q * 3 + 4, k + q * 3 + 3), (k + q * 3 + 1, k + q * 3 + 2, k + q * 3 + 5, k + q * 3 + 4)]
    with at(p, R.uniform(0, 6), rx=R.uniform(-.5, .1)): add('fl', V, F, m); lathe('yl', [(0, 0), (r * .16, .0), (r * .14, r * .10), (0, r * .14)], (0, 0, 0), 10)
def bunch(x, y, z, m, n=17, r=.060, h=.36):
    for i in range(n):
        a = R.uniform(0, TAU); q = math.sqrt(R.random()) * .17; e = (x + math.cos(a) * q, y + math.sin(a) * q * .8, z + h + R.uniform(-.05, .06) - q * .35); tube('sg', curve([(x + math.cos(a) * .03, y + math.sin(a) * .03, z + .1), (x + math.cos(a) * q * .6, y + math.sin(a) * q * .5, z + h * .6), e], 6), .0035, 5); bloom(e, m, r * R.uniform(.85, 1.2))
        if i % 2: b = np.array(e) * .5 + np.array((x, y, z + .1)) * .5; V = [b, b + (.05 * math.cos(a), .05 * math.sin(a), .05), b + (.12 * math.cos(a), .12 * math.sin(a), .04), b + (.05 * math.cos(a + .5), .05 * math.sin(a + .5), .06)]; add('lf', V, [(0, 1, 2, 3)], 'sg')
