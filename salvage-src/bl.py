# 形づくりの共通部品（numpy で面をためて Blender の物にする）。座標は three.js（y が上）で書き、Blender に入れるとき (x,-z,y) にする
import numpy as np, math, os
S = '/tmp/claude-0/s/856406335250/scratchpad'; PH = S + '/ph'; STG = int(os.environ.get('STG', '1')); WK = S + ('/work' if STG == 1 else '/work%d' % STG)  # 場所ごとの 作業フォルダー
rng = np.random.default_rng(7)
def rotY(a): c, s = math.cos(a), math.sin(a); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def rotX(a): c, s = math.cos(a), math.sin(a); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def rotZ(a): c, s = math.cos(a), math.sin(a); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
def noise3(p, f=1., seed=0, oct=3):
    p = np.asarray(p, float) * f; out = np.zeros(len(p)); a = 1.; tot = 0
    for o in range(oct):
        i = np.floor(p).astype(np.int64); u = p - i; u = u * u * (3 - 2 * u); v = 0
        for dx in (0, 1):
            for dy in (0, 1):
                for dz in (0, 1):
                    h = ((i[:, 0] + dx) * 374761393 + (i[:, 1] + dy) * 668265263 + (i[:, 2] + dz) * 2147483647 + (seed + o * 17) * 1274126177) & 0xffffffff
                    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff; h = (h ^ (h >> 16)) / 4294967295.
                    v = v + h * np.abs(1 - dx - u[:, 0]) * np.abs(1 - dy - u[:, 1]) * np.abs(1 - dz - u[:, 2])
        out += (v * 2 - 1) * a; tot += a; a *= .5; p = p * 2.03
    return out / tot
class Geo:
    def __init__(s): s.v = []; s.f = []; s.n = 0; s.m = []; s.uv = []; s.t = []; s.sm = []; s.g = []; s.cur = None
    def add(s, v, f, mat, tint=(1, 1, 1), uv=None, scale=1., R=None, T=None, smooth=False, uvoff=None):
        """v:(n,3) ローカル, f: 面の一覧。uv なし＝箱貼り（ローカル座標、scale=1枚の大きさ[m]）"""
        v = np.asarray(v, float); off = rng.random(2) * 7 if uvoff is None else uvoff
        for fc in f:
            p = v[list(fc)]
            if uv is None:
                n = np.cross(p[1] - p[0], p[2] - p[0]) + (np.cross(p[2] - p[0], p[3] - p[0]) if len(fc) > 3 else 0); a = np.abs(n)
                k = a.argmax(); q = p[:, [2, 1]] if k == 0 else p[:, [0, 2]] if k == 1 else p[:, [0, 1]]
                s.uv.extend((q / scale + off).tolist())
            else: s.uv.extend([list(uv[i]) for i in fc])
            s.f.append([i + s.n for i in fc]); s.m.append(mat); s.t.append(tint); s.sm.append(smooth); s.g.append(s.cur)
        w = v if R is None else v @ R.T
        if T is not None: w = w + np.asarray(T, float)
        s.v.append(w); s.n += len(v)
    def box(s, c, sz, mat, tint=(1, 1, 1), R=None, b=.012, scale=2., T=None, uvoff=None):
        """角を面取りした箱。c はローカル中心"""
        h = np.array(sz, float) / 2; b = min(b, h.min() * .45); V = []; idx = {}
        for sx in (-1, 1):
            for sy in (-1, 1):
                for szz in (-1, 1):
                    q = np.array([sx, sy, szz])
                    for ax in range(3):
                        p = q * (h - b); p[ax] = q[ax] * h[ax]; idx[(sx, sy, szz, ax)] = len(V); V.append(p)
        F = []
        for ax in range(3):
            o = [(1, 2), (2, 0), (0, 1)][ax]
            for sg in (-1, 1):
                L = []
                for a, d in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                    k = [0, 0, 0]; k[ax] = sg; k[o[0]] = a; k[o[1]] = d; L.append(idx[(*k, ax)])
                F.append(L if sg > 0 else L[::-1])
        for ax in range(3):  # edges
            o1, o2 = (ax + 1) % 3, (ax + 2) % 3
            for a in (-1, 1):
                for d in (-1, 1):
                    k0 = [0, 0, 0]; k1 = [0, 0, 0]; k0[ax] = -1; k1[ax] = 1
                    for k in (k0, k1): k[o1] = a; k[o2] = d
                    L = [idx[(*k0, o1)], idx[(*k1, o1)], idx[(*k1, o2)], idx[(*k0, o2)]]; F.append(L if a * d > 0 else L[::-1])
        for sx in (-1, 1):
            for sy in (-1, 1):
                for szz in (-1, 1):
                    L = [idx[(sx, sy, szz, a)] for a in range(3)]; F.append(L if sx * sy * szz > 0 else L[::-1])
        V = np.array(V) + np.asarray(c, float); s.add(V, F, mat, tint, scale=scale, R=R, T=T, uvoff=uvoff)
    def tube(s, pts, r, mat, tint=(1, 1, 1), n=8, scale=1., cap=True, R=None, T=None, smooth=True):
        pts = np.asarray(pts, float); m = len(pts); rr = np.broadcast_to(np.asarray(r, float), (m,)); d = np.gradient(pts, axis=0); d /= np.linalg.norm(d, axis=1)[:, None] + 1e-9
        u = np.cross(d[0], [0, 1, 0]); u = np.cross(d[0], [1, 0, 0]) if np.linalg.norm(u) < 1e-3 else u; u /= np.linalg.norm(u); V = []; UV = []; L = 0; off = rng.random()
        for i in range(m):
            u = u - d[i] * (u @ d[i]); u /= np.linalg.norm(u); w = np.cross(d[i], u)
            if i: L += np.linalg.norm(pts[i] - pts[i - 1])
            for k in range(n + 1):
                a = 2 * math.pi * k / n; V.append(pts[i] + (u * math.cos(a) + w * math.sin(a)) * rr[i]); UV.append([k / n * max(1, round(2 * math.pi * rr.max() / scale * 4)) / 4 + off, L / scale + off])
        F = [[i * (n + 1) + k, i * (n + 1) + k + 1, (i + 1) * (n + 1) + k + 1, (i + 1) * (n + 1) + k] for i in range(m - 1) for k in range(n)]
        if cap:
            F.append(list(range(n))[::-1]); F.append([(m - 1) * (n + 1) + k for k in range(n)])
        s.add(V, F, mat, tint, uv=UV, R=R, T=T, smooth=smooth)
    def lathe(s, prof, mat, tint=(1, 1, 1), n=24, scale=1., R=None, T=None, smooth=True):
        """prof: [(r,y)...] 下から上"""
        P = np.array(prof, float); m = len(P); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; rm = P[:, 0].max(); V = []; UV = []
        for i in range(m):
            for k in range(n + 1): a = 2 * math.pi * k / n; V.append([P[i, 0] * math.cos(a), P[i, 1], -P[i, 0] * math.sin(a)]); UV.append([k / n * max(1, round(2 * math.pi * rm / scale)), L[i] / scale])
        s.add(V, [[i * (n + 1) + k, i * (n + 1) + k + 1, (i + 1) * (n + 1) + k + 1, (i + 1) * (n + 1) + k] for i in range(m - 1) for k in range(n)], mat, tint, uv=UV, R=R, T=T, smooth=smooth)
    def beam(s, a, b, w, h, mat, tint=(1, 1, 1), scale=1., bev=.006, kind='box'):
        a = np.asarray(a, float); b = np.asarray(b, float); d = b - a; L = np.linalg.norm(d); d /= L; u = np.cross([0, 1, 0], d); u = np.array([1., 0, 0]) if np.linalg.norm(u) < 1e-3 else u; u /= np.linalg.norm(u); w2 = np.cross(d, u)
        R = np.stack([u, w2, d], 1); T = (a + b) / 2
        if kind == 'box': s.box((0, 0, 0), (w, h, L), mat, tint, R=R, T=T, b=bev, scale=scale)
        elif kind == 'I':
            t = min(w, h) * .12; s.box((0, h / 2 - t / 2, 0), (w, t, L), mat, tint, R=R, T=T, b=.004, scale=scale); s.box((0, -h / 2 + t / 2, 0), (w, t, L), mat, tint, R=R, T=T, b=.004, scale=scale); s.box((0, 0, 0), (t, h - 2 * t, L), mat, tint, R=R, T=T, b=.002, scale=scale)
        else:
            t = min(w, h) * .13; s.box((0, -h / 2 + t / 2, 0), (w, t, L), mat, tint, R=R, T=T, b=.003, scale=scale); s.box((-w / 2 + t / 2, t / 2, 0), (t, h - t, L), mat, tint, R=R, T=T, b=.003, scale=scale)
    def grid(s, nx, ny, fn, mat, tint=(1, 1, 1), uvs=(1, 1), R=None, T=None, smooth=True, twosided=False):
        V = []; UV = []
        for j in range(ny + 1):
            for i in range(nx + 1): V.append(fn(i / nx, j / ny)); UV.append([i / nx * uvs[0], j / ny * uvs[1]])
        s.add(V, [[j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i] for j in range(ny) for i in range(nx)], mat, tint, uv=UV, R=R, T=T, smooth=smooth)
    def charts(s, V, pad=.07):
        """ライトマップ／インク用の展開。cur=(名前, 種類, 引数)。床・壁・コンテナの面ごとに 平らに切り出してつめる"""
        C = {}; UV = []
        for fi, f in enumerate(s.f):
            nm, ty, a = s.g[fi]; p = V[f]; n = np.cross(p[1] - p[0], p[2] - p[0]); n = n / (np.linalg.norm(n) + 1e-12)
            if ty == 'top': q = p[:, [0, 2]]; k = (nm, 'top')
            elif ty == 'side': q = np.c_[p[:, 2 - a[0]], p[:, 1]]; k = (nm, a)
            elif ty == 'frame':  # a=(R,T)
                l = (p - a[1]) @ a[0]; ln = n @ a[0]; ax = int(np.abs(ln).argmax()); q = l[:, [2, 1]] if ax == 0 else l[:, [0, 2]] if ax == 1 else l[:, [0, 1]]; k = (nm, ax, ln[ax] > 0)
            elif ty == 'plane': l = (p - a[1]) @ a[0]; q = l[:, [0, 2]]; k = (nm, 'pl')
            else:  # 円柱 a=(cx,cz,r)
                d = p - [a[0], 0, a[1]]
                if n[1] > .75: q = d[:, [0, 2]]; k = (nm, 'cap')
                else:
                    t = np.arctan2(d[:, 2], d[:, 0]); m = math.atan2(d[:, 2].mean(), d[:, 0].mean()); t = m + (t - m + math.pi) % (2 * math.pi) - math.pi; q = np.c_[t * a[2], p[:, 1]]; k = (nm, 'cyl')
            c = C.setdefault(k, [np.full(2, 1e9), np.full(2, -1e9)]); c[0] = np.minimum(c[0], q.min(0)); c[1] = np.maximum(c[1], q.max(0)); UV.append((k, q))
        L = sorted(C, key=lambda k: -min(C[k][1] - C[k][0])); sz = {k: C[k][1] - C[k][0] + 2 * pad for k in L}; tot = sum(v[0] * v[1] for v in sz.values())
        def pack(W):  # 下からつめる（空き高さの山なみ）
            sky = [[0., 0., W]]; out = {}
            for k in L:
                best = None
                for rot in (0, 1):
                    w, h = sz[k][::-1] if rot else sz[k]
                    for i in range(len(sky)):
                        x = sky[i][0]
                        if x + w > W + 1e-9: continue
                        y = 0; j = i
                        while j < len(sky) and sky[j][0] < x + w - 1e-9: y = max(y, sky[j][1]); j += 1
                        if best is None or y + h < best[0] - 1e-9: best = (y + h, x, y, w, h, rot)
                if best is None or best[0] > W: return None
                t, x, y, w, h, rot = best; out[k] = (x, y, rot); ns = []
                for a0, yy, a1 in sky:
                    if a1 <= x or a0 >= x + w: ns.append([a0, yy, a1]); continue
                    if a0 < x: ns.append([a0, yy, x])
                    if a1 > x + w: ns.append([x + w, yy, a1])
                ns.append([x, t, x + w]); sky = sorted(ns)
            return out
        W = math.sqrt(tot) * 1.01; r = None
        while r is None: W *= 1.01; r = pack(W)
        print('charts', len(L), 'area', round(tot), 'side[m]', round(W, 1), 'fill', round(tot / W / W, 3), 'texel/m@2048', round(2048 / W, 1)); s.lmside = W; o = []
        for k, q in UV:
            q = q - C[k][0] + pad; x, y, rot = r[k]; q = q[:, ::-1] if rot else q; o.append((q + [x, y]) / W)
        return np.concatenate(o)
    def obj(s, name, mats):
        import bpy
        me = bpy.data.meshes.new(name); V = np.concatenate(s.v); V = np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); me.from_pydata(V.tolist(), [], s.f)
        used = sorted(set(s.m)); mp = {k: i for i, k in enumerate(used)}
        for k in used: me.materials.append(mats[k])
        me.polygons.foreach_set('material_index', [mp[m] for m in s.m]); me.polygons.foreach_set('use_smooth', s.sm)
        l = me.uv_layers.new(name='UVMap'); l.data.foreach_set('uv', np.array(s.uv, 'f').ravel())
        c = me.color_attributes.new('Col', 'FLOAT_COLOR', 'CORNER'); cnt = np.array([len(f) for f in s.f]); t = np.repeat(np.array(s.t, 'f'), cnt, 0); c.data.foreach_set('color', np.c_[t, np.ones(len(t), 'f')].ravel())
        if s.g[0] is not None:
            uv2 = s.charts(np.concatenate(s.v)); l2 = me.uv_layers.new(name='LM'); l2.data.foreach_set('uv', uv2.astype('f').ravel())
        me.update(); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o); return o
def reset():
    import bpy
    bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.render.threads_mode = 'AUTO'; return s
def img(path, srgb):
    import bpy
    i = bpy.data.images.load(path, check_existing=True); i.colorspace_settings.name = 'sRGB' if srgb else 'Non-Color'; return i
def pbr(name, tex, tint=(1, 1, 1), rough=(0, 1), metal=0., water=True, nstr=1., double=False, sat=1., res=''):
    """Poly Haven の素材＋色ちがい＋大きなむら＋水際の汚れ（Cycles 用）"""
    import bpy
    m = bpy.data.materials.new(name); m.use_nodes = True; N = m.node_tree.nodes; K = m.node_tree.links; b = next(n for n in N if n.type == 'BSDF_PRINCIPLED'); d = f'{PH}/tex/{tex}{res}'
    def T(f, sr): n = N.new('ShaderNodeTexImage'); n.image = img(f, sr); return n
    A = T(d + '/Diffuse.jpg', True); hs = N.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = sat; K.new(A.outputs[0], hs.inputs['Color'])
    vc = N.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1; K.new(hs.outputs[0], mx.inputs[6]); K.new(vc.outputs[0], mx.inputs[7])
    m2 = N.new('ShaderNodeMix'); m2.data_type = 'RGBA'; m2.blend_type = 'MULTIPLY'; m2.inputs[0].default_value = 1; m2.inputs[7].default_value = (*tint, 1); K.new(mx.outputs[2], m2.inputs[6])
    geo = N.new('ShaderNodeNewGeometry'); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = .55; no.inputs['Detail'].default_value = 6; K.new(geo.outputs['Position'], no.inputs['Vector'])
    r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = .3; r.inputs[2].default_value = .7; r.inputs[3].default_value = .55; r.inputs[4].default_value = 1.15; K.new(no.outputs[0], r.inputs[0])
    m3 = N.new('ShaderNodeMix'); m3.data_type = 'RGBA'; m3.blend_type = 'MULTIPLY'; m3.inputs[0].default_value = 1; K.new(m2.outputs[2], m3.inputs[6]); K.new(r.outputs[0], m3.inputs[7]); col = m3.outputs[2]
    arm = d + '/arm.jpg'; sp = None
    if os.path.exists(arm): t = T(arm, False); sp = N.new('ShaderNodeSeparateColor'); K.new(t.outputs[0], sp.inputs[0])
    mr = N.new('ShaderNodeMapRange'); mr.inputs[3].default_value = rough[0]; mr.inputs[4].default_value = rough[1]
    if sp: K.new(sp.outputs[1], mr.inputs[0])
    else: mr.inputs[0].default_value = .6
    ro = mr.outputs[0]
    if water:  # 水際：暗く・緑がかり・ぬれてつやが出る
        xyz = N.new('ShaderNodeSeparateXYZ'); K.new(geo.outputs['Position'], xyz.inputs[0]); ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; K.new(xyz.outputs[2], ad.inputs[0]); sc = N.new('ShaderNodeMath'); sc.operation = 'MULTIPLY'; sc.inputs[1].default_value = 1.6; K.new(no.outputs[0], sc.inputs[0]); K.new(sc.outputs[0], ad.inputs[1])
        w = N.new('ShaderNodeMapRange'); w.inputs[1].default_value = 1.1; w.inputs[2].default_value = 2.2; w.inputs[3].default_value = 1; w.inputs[4].default_value = 0; K.new(ad.outputs[0], w.inputs[0])
        m4 = N.new('ShaderNodeMix'); m4.data_type = 'RGBA'; m4.blend_type = 'MULTIPLY'; m4.inputs[7].default_value = (.34, .38, .27, 1); K.new(w.outputs[0], m4.inputs[0]); K.new(col, m4.inputs[6]); col = m4.outputs[2]
        m5 = N.new('ShaderNodeMix'); m5.inputs[3].default_value = .16; K.new(w.outputs[0], m5.inputs[0]); K.new(ro, m5.inputs[2]); ro = m5.outputs[0]
    K.new(col, b.inputs['Base Color']); K.new(ro, b.inputs['Roughness']); b.inputs['Metallic'].default_value = metal
    nt = T(d + '/nor_gl.jpg', False); nm = N.new('ShaderNodeNormalMap'); nm.inputs[0].default_value = nstr; nm.uv_map = 'UVMap'; K.new(nt.outputs[0], nm.inputs[1]); K.new(nm.outputs[0], b.inputs['Normal'])
    m.use_backface_culling = not double; return m
def sky(strength=1., sun=4., sunang=1.2):
    """夕焼けの空と 太陽。three の空と 同じ向き（太陽が -z、少し左）"""
    import bpy
    s = bpy.context.scene; w = bpy.data.worlds.new('W'); s.world = w; w.use_nodes = True; N = w.node_tree.nodes; K = w.node_tree.links; bg = next(n for n in N if n.type == 'BACKGROUND'); e = N.new('ShaderNodeTexEnvironment'); e.image = img(WK + '/sky.hdr', False); e.image.colorspace_settings.name = 'Linear Rec.709'; K.new(e.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = strength
    # Blender の貼り方と three の貼り方の差をあわせる
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, 0, math.pi); K.new(tc.outputs['Generated'], mp.inputs[0]); K.new(mp.outputs[0], e.inputs[0])
    l = bpy.data.lights.new('Sun', 'SUN'); l.energy = sun; l.color = SUNC; l.angle = math.radians(sunang); o = bpy.data.objects.new('Sun', l); s.collection.objects.link(o)
    from mathutils import Vector
    o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((SUND[0], -SUND[2], SUND[1])).to_track_quat('Z', 'Y'); return o
import layout as _L
SUNC = tuple(_L.SUN['col']); _a = math.radians(_L.SUN['az']); _e = math.radians(_L.SUN['el']); SUND = np.array([math.cos(_a) * math.cos(_e), math.sin(_e), math.sin(_a) * math.cos(_e)])  # 太陽のある向き（three座標）
