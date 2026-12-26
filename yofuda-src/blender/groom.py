# 毛を 生やす：folk.py の 人（S/ppl/名前.blend）に、髪の束・生えぎわの うぶ毛・眉の毛・陰（頂点の色）を 足して S/ppl/名前.glb を 書き直す
# S= MH= python3 groom.py 名前…（先に folk.py）。毛の 絵は strand.py
import sys, os, json, math, time; import bpy, numpy as np; from mathutils import Vector; from mathutils.bvhtree import BVHTree; from scipy.spatial import cKDTree; from PIL import Image; from scipy.ndimage import gaussian_filter as GF
S = os.environ['S']; TX = os.environ['MH'].rstrip('/') + '/textures/'
# f 流れの 向き（d 下／b うしろ／c つむじから 外へ）、L 長さcm、n 束の数、up 毛先の 浮きmm、w はばmm、base 殻の うえの 厚みmm、br 眉[太さmm, 弓なり, 濃さ, 長さ]
G = {'towa': dict(f='d', L=(13, 22), n=1500, up=3, w=8, br=(6.0, .55, 1.0, 1.0)), 'mio': dict(f='d', L=(12, 20), n=1500, up=3, w=8, br=(5.6, .5, 1.0, 1.0)), 'koharu': dict(f='d', L=(11, 18), n=1700, up=3.5, w=8, br=(5.8, .45, .9, 1.0)),
     'gou': dict(f='b', L=(5, 9), n=2300, up=2.5, w=6, br=(8.6, .7, 1.25, 1.1)), 'jin': dict(f='c', L=(5, 8), n=2300, up=4, w=6, br=(7.4, .8, 1.1, 1.1)), 'shino': dict(f='b', L=(8, 14), n=1900, up=1.2, w=6.5, br=(5.2, .6, .9, 1.0), tilt=(.20, 1.03)),
     'luka': dict(f='c', L=(3.5, 6.5), n=3000, up=9, w=6, br=(7.2, .6, 1.1, 1.05)), 'leo': dict(f='c', L=(3, 5.5), n=3000, up=8, w=6, br=(7.8, .75, 1.15, 1.1))}
nz = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
def tri(o):
    me = o.data; me.calc_loop_triangles(); n = len(me.loop_triangles); F = np.zeros(n * 3, int); me.loop_triangles.foreach_get('vertices', F); L = np.zeros(n * 3, int); me.loop_triangles.foreach_get('loops', L); P = np.zeros(len(me.vertices) * 3); me.vertices.foreach_get('co', P); U = np.zeros(len(me.loops) * 2); me.uv_layers[0].data.foreach_get('uv', U); N = np.zeros(len(P)); me.vertices.foreach_get('normal', N); return P.reshape(-1, 3), F.reshape(-1, 3), U.reshape(-1, 2)[L].reshape(-1, 3, 2), N.reshape(-1, 3)
def groups(o, BN):
    W = np.zeros((len(o.data.vertices), len(BN))); ix = {g.index: BN.index(g.name) for g in o.vertex_groups}
    for v in o.data.vertices:
        for g in v.groups: W[v.index, ix[g.group]] = g.weight
    return W
def bvh(P, F): return BVHTree.FromPolygons([tuple(p) for p in P], [tuple(int(i) for i in f) for f in F])
def bary(p, a, b, c):
    u, v, w = b - a, c - a, p - a; d00, d01, d11, d20, d21 = [(x * y).sum(-1) for x, y in ((u, u), (u, v), (v, v), (w, u), (w, v))]; q = d00 * d11 - d01 * d01 + 1e-20; s, t = (d11 * d20 - d01 * d21) / q, (d00 * d21 - d01 * d20) / q; return np.clip(np.stack([1 - s - t, s, t], -1), 0, 1)
def go(who):
    t0 = time.time(); g = G[who]; R = np.random.default_rng(sum(map(ord, who))); bpy.ops.wm.open_mainfile(filepath=f'{S}/ppl/{who}.blend'); O = {o.name.split('.')[0]: o for o in bpy.data.objects if o.type == 'MESH'}; rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); BN = [b.name for b in rig.data.bones]; HB = BN.index('head')
    eye = [np.array(rig.data.bones['eye' + s].head_local) for s in 'LR']; em = (eye[0] + eye[1]) / 2; hc = em + [0, .085, .035]   # 頭の まん中
    H = O['hair']
    if 'tilt' in g:   # 生えぎわが 高すぎる 髪を 前へ 回す
        a, k = g['tilt']; P = np.array([v.co for v in H.data.vertices]); c = hc - [0, 0, .01]; q = (P - c) * k; ca, sa = math.cos(a), math.sin(a); q = np.stack([q[:, 0], q[:, 1] * ca - q[:, 2] * sa * 1., q[:, 1] * sa + q[:, 2] * ca], 1); H.data.vertices.foreach_set('co', (q + c).ravel()); H.data.update()
    # ---- 服の 下の 肌を へこませる（動いた時に 突きぬけないように）
    sk = O['skin']; Ps, Fs, _, Ns = tri(sk); Pc, Fc, _, Nc = tri(O['cloth']); Bc = bvh(Pc, Fc); cov = np.zeros(len(Ps)); dd = np.full(len(Ps), 9.)
    for i, (p, n) in enumerate(zip(Ps, Ns)):
        h = Bc.ray_cast(Vector(p - n * .004), Vector(n), .05)
        if h[0] is not None: cov[i] = 1; dd[i] = h[3] - .004
    nb = [[] for _ in Ps]; [nb[a].append(b) for e in sk.data.edges for a, b in (e.vertices, tuple(e.vertices)[::-1])]
    for _ in range(3): cov = np.array([min(cov[i], np.mean(cov[nb[i]]) if nb[i] else cov[i]) for i in range(len(Ps))])
    hand = groups(sk, BN)[:, [i for i, b in enumerate(BN) if b.startswith('hand') or b[0] == 'f' and b[1].isdigit()]].sum(1); off = -Ns * (np.clip(cov, 0, 1) ** 1.5 * .010 * (1 - hand))[:, None]
    if sk.data.shape_keys:
        for kb in sk.data.shape_keys.key_blocks: a = np.zeros(len(Ps) * 3, np.float32); kb.data.foreach_get('co', a); kb.data.foreach_set('co', (a.reshape(-1, 3) + off).astype(np.float32).ravel())
    Ps0 = Ps; Ps = Ps + off; sk.data.vertices.foreach_set('co', Ps.ravel()); Bs = bvh(Ps, Fs)
    if who == 'shino':   # 長じゅばんの 白い 襟：胸もとの 肌を うつして 外へ 出し、左前（本人の 右が 下）に 重ねる
        import bmesh; me = sk.data.copy(); me.shape_keys and None; o = bpy.data.objects.new('juban', me); bpy.context.scene.collection.objects.link(o); o.shape_key_clear() if me.shape_keys else None; [o.vertex_groups.new(name=v.name) for v in sk.vertex_groups]; nk = np.array(rig.data.bones['neck'].head_local); z0 = nk[2] - .062; bm = bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table()
        for v in bm.verts: v.co = Vector(Ps[v.index] + Ns[v.index] * .003)
        yb = nk[1] + .03; bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < z0 - .24 or v.co.z > nk[2] + .03 or abs(v.co.x) > .105 or v.co.y > yb], context='VERTS'); K_ = 1.62   # 襟の かたむき
        def half(sd, zz):
            b = bm.copy(); no = Vector((-sd * K_, 0, 1)).normalized(); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=Vector((0, 0, zz)), plane_no=no, clear_outer=True); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], plane_co=Vector((-sd * .045, 0, 0)), plane_no=Vector((-sd, 0, 0)), clear_outer=True); [bmesh.ops.subdivide_edges(b, edges=b.edges[:], cuts=1, use_grid_fill=True) for _ in range(2)]
            for v in b.verts:   # ふちの 2.4cm は 厚い 襟
                dz = -(v.co - Vector((0, 0, zz))).dot(no); e = min(1, max(0, (.026 - dz) / .003)); v.co.y -= (.0016 * e + (.0018 if sd > 0 else 0)) * min(1, max(0, (nk[2] - .01 - v.co.z) / .03))
            m_ = bpy.data.meshes.new('juban'); b.to_mesh(m_); q = bpy.data.objects.new('juban', m_); bpy.context.scene.collection.objects.link(q); [q.vertex_groups.new(name=v.name) for v in sk.vertex_groups]; m_.materials.clear(); m_.materials.append(jm); [setattr(p_, 'material_index', 0) for p_ in m_.polygons]; m_.shade_smooth(); q.modifiers.new('a', 'ARMATURE').object = rig; q.parent = rig; return q
        jm = bpy.data.materials.new('juban'); jq = [half(-1, z0), half(1, z0 + .004)]; bpy.data.objects.remove(o); print('襟', [len(q.data.polygons) for q in jq])
    # ---- 髪の 流れ：絵の すじの 向きを 立体の 上へ
    Ph, Fh, Uh, Nh = tri(H); tx = json.load(open(f'{S}/ppl/{who}.json'))['hair']['tex']; im = np.asarray(Image.open(TX + tx).convert('RGBA').resize((1024, 1024), 1), np.float32); al = im[..., 3] / 255; lu = im[..., :3].mean(-1); lu = np.where(al > .3, lu, lu[al > .5].mean()); lu = lu - GF(lu, 8); gx, gy = np.gradient(GF(lu, 1.))[::-1]; th = .5 * np.arctan2(2 * GF(gx * gy, 9), GF(gx * gx, 9) - GF(gy * gy, 9)) + math.pi / 2   # すじ＝変わり方の 直角
    uvat = lambda A, uv: A[np.clip(((1 - uv[..., 1] % 1) * 1024).astype(int), 0, 1023), np.clip((uv[..., 0] % 1 * 1024).astype(int), 0, 1023)]
    a, b, c = Ph[Fh[:, 0]], Ph[Fh[:, 1]], Ph[Fh[:, 2]]; e1, e2 = b - a, c - a; d1, d2 = Uh[:, 1] - Uh[:, 0], Uh[:, 2] - Uh[:, 0]; det = d1[:, 0] * d2[:, 1] - d1[:, 1] * d2[:, 0]; det = np.where(np.abs(det) < 1e-12, 1e-12, det)[:, None]; Tu, Tv = (e1 * d2[:, 1:] - e2 * d1[:, 1:]) / det, (e2 * d1[:, :1] - e1 * d2[:, :1]) / det
    fn = np.cross(e1, e2); ar = np.linalg.norm(fn, axis=1) / 2; fn = nz(fn); cen = (a + b + c) / 3; out = nz(cen - hc); fl = np.sign((fn * out).sum(1)); fl[fl == 0] = 1
    vn = np.zeros_like(Ph); [np.add.at(vn, Fh[:, j], fn * (ar * fl)[:, None]) for j in range(3)]; vn = nz(nz(vn) + nz(Ph - hc) * .35); Bh = bvh(Ph, Fh); crown = hc + [0, .055, .085]
    def ref(p):
        if g['f'] == 'd': r = np.array([0, 0, -1.]) + (p - crown) * [2.5, 1, 0]
        elif g['f'] == 'b': r = np.array([0, 1., .05]) + np.array([0, 0, -6.]) * max(0, crown[2] - .06 - p[2])
        else: r = nz(p - crown) + [0, -.25 if p[1] < crown[1] else .1, -.1]
        return r
    def flow(p, prev=None):
        h = Bh.find_nearest(Vector(p)); f = h[2]; q = np.array(h[0]); w = bary(q, a[f], b[f], c[f]); uv = (Uh[f] * w[:, None]).sum(0); t = uvat(th, uv); n = nz((vn[Fh[f]] * w[:, None]).sum(0)); r = prev if prev is not None else ref(q); r = r - n * (r @ n)
        d = Tu[f] * math.cos(t) - Tv[f] * math.sin(t); d = d - n * (d @ n); L = np.linalg.norm(d); d = d / L if L > 1e-9 else nz(r); d = -d if d @ r < 0 else d
        if prev is None: d = nz(d + nz(r) * .25)
        return q, n, d, uvat(al, uv), h[3], f
    cd = {k: [] for k in 'PNUCWF'}; nv = [0]
    Wh = groups(H, BN); Th = cKDTree(Ph)
    def card(P_, N_, T_, wd, cell, sh, W=None, roll=0, ends=1., key='h'):   # 帯1まい
        m = len(P_); s = np.linspace(0, 1, m); B_ = nz(np.cross(N_, T_)); B_ = nz(B_ * math.cos(roll) + N_ * math.sin(roll)); w = (wd / 2 * (1 - s ** 3 * (1 - ends)))[:, None]; u0 = cell / 8 + .004; u1 = (cell + 1) / 8 - .004; k = nv[0]
        cd['P'].append(np.stack([P_ - B_ * w, P_ + B_ * w], 1).reshape(-1, 3)); cd['N'].append(np.repeat(N_, 2, 0)); cd['U'].append(np.stack([np.tile([u0, u1], m), np.repeat(1 - s * .985 - .005, 2)], 1)); cd['C'].append(np.repeat(np.asarray(sh) * np.ones(m), 2)); cd['F'].append(np.array([[k + i * 2, k + i * 2 + 1, k + i * 2 + 3, k + i * 2 + 2] for i in range(m - 1)])); nv[0] += 2 * m
    # 種：面の 広さに 合わせて。内がわの 層は へらす
    pr = ar / ar.sum(); done = 0; tr = 0
    while done < g['n'] and tr < g['n'] * 8:
        tr += 1; f = R.choice(len(Fh), p=pr) if tr % 512 == 1 or True else 0; r1, r2 = R.random(2); r1 = math.sqrt(r1); w = np.array([1 - r1, r1 * (1 - r2), r1 * r2]); p = (Ph[Fh[f]] * w[:, None]).sum(0); uv = (Uh[f] * w[:, None]).sum(0)
        if uvat(al, uv) < .5: continue
        n0 = nz((vn[Fh[f]] * w[:, None]).sum(0)); inner = Bh.ray_cast(Vector(p + n0 * .004), Vector(n0), .05)[0] is not None
        if inner and R.random() < .8: continue
        L = R.uniform(*g['L']) / 100; st = max(.006, L / (11 if g['f'] == 'd' else 7)); m = int(L / st) + 1; fly = R.random() < .05; h0 = R.uniform(.3, 1.6) / 1000 - (.001 if inner else 0); lift = g['up'] / 1000 * R.uniform(.15, 1) * (2.6 if fly else 1); q, n, d, A_, _, _ = flow(p); PP, NN, TT = [], [], []; pos = q; ex = 0; exm = max(1, int(R.uniform(.004, .013) / st + .5)); sw = nz(np.cross(n, d)) * R.uniform(-1, 1) * (.10 if g['f'] == 'd' else .30)
        for i in range(m):
            s = i / (m - 1); PP.append(pos + n * (h0 + lift * s ** 2)); NN.append(n); TT.append(d); nx = pos + d * st
            if ex:
                ex += 1; d = nz(d + np.array([0, 0, -.10])); pos = nx
                if ex > exm: break
                continue
            q, n2, d2, A_, dist, _ = flow(nx, d)
            if dist > st * .55 or A_ < .25: ex = 1; pos = nx; continue
            pos, n, d = q, nz(n + n2), nz(d * .55 + d2 + sw * .25)
        m = len(PP)
        if m < 3: continue
        sh = R.uniform(.72, 1.1) * (.6 if inner else 1); s = np.linspace(0, 1, m); card(np.array(PP), np.array(NN), np.array(TT), g['w'] / 1000 * R.uniform(.7, 1.3), int(R.integers(0, 6)) if not fly else 5, sh * (.72 + .28 * np.minimum(1, s * 3)), roll=R.normal(0, .28), ends=.45); done += 1
    ncard = nv[0]
    # ---- 生えぎわ：肌の 上の、髪の すぐ 外がわ
    m = 60000; f = R.choice(len(Fh), m, p=pr); r = R.random((m, 2)); r[:, 0] **= .5; w = np.stack([1 - r[:, 0], r[:, 0] * (1 - r[:, 1]), r[:, 0] * r[:, 1]], 1); uv = (Uh[f] * w[..., None]).sum(1); ok = uvat(al, uv) > .55; Q = (Ph[Fh[f]] * w[..., None]).sum(1)[ok]; KH = cKDTree(Q)
    sa, sb, sc_ = Ps[Fs[:, 0]], Ps[Fs[:, 1]], Ps[Fs[:, 2]]; sar = np.linalg.norm(np.cross(sb - sa, sc_ - sa), axis=1) / 2; cs = (sa + sb + sc_) / 3; near, _ = KH.query(cs); sel = (near < .02) & (cs[:, 2] > em[2] - .035) & (cs[:, 1] < hc[1] + .05); pp = sar * sel; pp /= pp.sum(); nb_ = 0
    for _ in range(16000):
        if nb_ >= (420 if g['f'] == 'd' else 1500): break
        f = R.choice(len(pp), p=pp); r1, r2 = R.random(2); r1 = math.sqrt(r1); w = np.array([1 - r1, r1 * (1 - r2), r1 * r2]); p = (Ps[Fs[f]] * w[:, None]).sum(0); n = nz((Ns[Fs[f]] * w[:, None]).sum(0)); d_, j = KH.query(p)
        if Bh.ray_cast(Vector(p + n * .0005), Vector(n), .03)[0] is not None and d_ < .0012: continue
        if p[2] < em[2] + .045 and abs(p[0]) < .058: continue   # 顔の 上には 生やさない
        if R.random() > math.exp(-(d_ / .0055) ** 2): continue
        q, hn, d, *_ = flow(Q[j]); L = R.uniform(.012, .028) * (.7 if g['f'] == 'd' else 1); m = 5; PP, NN, TT = [], [], []
        for i in range(m): s = i / (m - 1); x = p + d * L * s; y = Bs.find_nearest(Vector(x)); y0 = np.array(y[0]); yn = np.array(y[1]); yn = yn if yn @ n > 0 else -yn; PP.append(y0 + yn * (.0003 + .0035 * s ** 1.3)); NN.append(nz(n + hn)); TT.append(nz(d))
        card(np.array(PP), np.array(NN), np.array(TT), R.uniform(.004, .0065), 6, R.uniform(.7, 1.0), roll=R.normal(0, .2), ends=.8); nb_ += 1
    def put(name, col, XM=None, W=None):
        P_, N_, U_, C_, F_ = [np.concatenate(cd[k]) for k in 'PNUCF']; me = bpy.data.meshes.new(name); me.from_pydata(P_.tolist(), [], F_.tolist()); lv = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', lv); me.uv_layers.new(name='UVMap').data.foreach_set('uv', U_[lv].astype(np.float32).ravel()); ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'POINT'); ca.data.foreach_set('color', np.stack([np.clip(C_, 0, 1.0)] * 3 + [np.ones(len(C_))], 1).astype(np.float32).ravel()); me.polygons.foreach_set('use_smooth', np.ones(len(me.polygons), bool)); me.normals_split_custom_set_from_vertices(N_.tolist())
        mt = bpy.data.materials.new(name); me.materials.append(mt); o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        if XM: o.shape_key_add(name='Basis'); [o.shape_key_add(name=k, from_mix=False).data.foreach_set('co', (P_ + d).astype(np.float32).ravel()) for k, d in XM.items()]
        W = W(P_); W = np.where(W < .02, 0, W); W /= W.sum(1, keepdims=True)
        for j, b_ in enumerate(BN):
            i = np.nonzero(W[:, j])[0]
            if len(i): vg = o.vertex_groups.new(name=b_); [vg.add([int(x)], float(round(W[x, j], 3)), 'REPLACE') for x in i]
        o.modifiers.new('a', 'ARMATURE').object = rig; o.parent = rig; [cd[k].clear() for k in cd]; nv[0] = 0; return o
    put('hcard', None, None, lambda P_: Wh[Th.query(P_)[1]]); print(who, '束', done, '生えぎわ', nb_, round(time.time() - t0), '秒', flush=True)
    # ---- 眉：もとの 眉の 線を 芯に、毛を 1束ずつ
    bw = O['brow']; Pb, Fb, Ub, _ = tri(bw); bt = json.load(open(f'{S}/ppl/{who}.json'))['brow']['tex']; ba = np.asarray(Image.open(TX + bt).convert('RGBA').resize((1024, 1024), 1), np.float32)[..., 3] / 255; m = 40000; f = R.integers(0, len(Fb), m); r = R.random((m, 2)); r[:, 0] **= .5; w = np.stack([1 - r[:, 0], r[:, 0] * (1 - r[:, 1]), r[:, 0] * r[:, 1]], 1); q = (Pb[Fb[f]] * w[..., None]).sum(1)[uvat(ba, (Ub[f] * w[..., None]).sum(1)) > .35]
    KB = {k.name: None for k in sk.data.shape_keys.key_blocks}; base = None
    for kb in sk.data.shape_keys.key_blocks: x = np.zeros(len(Ps) * 3, np.float32); kb.data.foreach_get('co', x); KB[kb.name] = x.reshape(-1, 3)
    hd = cs[:, 2] > em[2] - .02; tf = cKDTree(cs); DX = {k: [] for k in KB if k != 'Basis'}; th_, arc, den, ln = g['br']; F0 = nv[0]
    for sd in (1, -1):
        z = q[q[:, 0] * sd > .004]; x = z[:, 0] * sd; x0, x1 = np.percentile(x, 1), np.percentile(x, 99); co = np.polyfit(x, z[:, 2], 3); zl = np.polyval(np.polyfit([x0, x1], np.polyval(co, [x0, x1]), 1), 0); li = np.polyfit([x0, x1], np.polyval(co, [x0, x1]), 1); cz = lambda t: np.polyval(li, t) + (np.polyval(co, t) - np.polyval(li, t)) * arc; x0 = max(x0, .0125); x1 = x1 - .001; tot = int(175 * den)
        for _ in range(tot):
            t = R.random() ** .92; X = x0 + (x1 - x0) * t; hw = th_ / 2000 * (.72 + .55 * math.sin(min(1, t * 1.7) * math.pi / 2) - 1.02 * max(0, t - .38) ** 1.25); v = np.clip(R.normal(0, .55), -1, 1); Z = cz(X) + v * max(.0006, hw) - .0004; h = Bs.ray_cast(Vector((X * sd, em[1] - .1, Z)), Vector((0, 1, 0)), .3)
            if h[0] is None: continue
            p = np.array(h[0]); n = np.array(h[1]); n = n if n[1] < 0 else -n; sl = math.atan(float(np.polyval(np.polyder(np.poly1d(co)), X)) * arc); an = sl + (1.05 * (1 - t) ** 2.6 + .42 * (1 - t) - .50 * v * (.35 + .65 * t)) + R.normal(0, .13); d = np.array([math.cos(an) * sd, 0, math.sin(an)]); d = nz(d - n * (d @ n)); L = R.uniform(.0060, .0092) * ln * (1 - .25 * t); PP = []
            for i in range(4): s = i / 3; y = Bs.find_nearest(Vector(p + d * L * (s - .3) + np.array([0, 0, -.0006]) * s * s)); yn = np.array(y[1]); yn = yn if yn[1] < 0 else -yn; PP.append(np.array(y[0]) + yn * (.00025 + .0009 * s))
            card(np.array(PP), np.repeat(n[None], 4, 0), np.repeat(d[None], 4, 0), R.uniform(.0024, .0040), 7, R.uniform(.75, 1), roll=R.normal(0, .15), ends=.7)
            fi = tf.query(p)[1]; fi = tf.query(p, 6)[1]; iv = np.unique(Fs[fi]); w = 1 / (np.linalg.norm(Ps[iv] - p, axis=1) + .001) ** 2; w /= w.sum(); [DX[k].append(np.repeat(((KB[k][iv] - KB['Basis'][iv]) * w[:, None]).sum(0)[None], 8, 0)) for k in DX]
    Wb = lambda P_: np.eye(len(BN))[np.full(len(P_), HB)]; put('bcard', None, {k: np.concatenate(v) for k, v in DX.items()}, Wb); bpy.data.objects.remove(bw)
    # ---- 陰：まわりに どれだけ ふさがれているか（髪の 下・あごの 下・まぶたの 下）
    AP, AF, k = [], [], 0; rt = np.exp(-(KH.query(Ps)[0] / .0065) ** 2) * (Ps[:, 2] > em[2] - .06); rt[(Ps[:, 2] < em[2] + .035) & (np.abs(Ps[:, 0]) < .05) & (Ps[:, 1] < em[1] + .02)] = 0
    for n in ('skin', 'hair', 'cloth'):
        P_, F_, *_ = tri(O[n]); AP.append(P_); AF.append(F_ + k); k += len(P_)
    BA = bvh(np.concatenate(AP), np.concatenate(AF)); m = 40; i = np.arange(m) + .5; ph = i * 2.399963; ct = np.sqrt(1 - i / m); st_ = np.sqrt(1 - ct ** 2); D = np.stack([st_ * np.cos(ph), st_ * np.sin(ph), ct], 1)
    for n, far in (('skin', .16), ('eye', .05), ('cloth', .2), ('hair', .10)):
        o = O[n]; P_, F_, _, N_ = tri(o); hi = P_[:, 2] > em[2] - .55; ao = np.ones(len(P_))
        if n == 'hair': N_ = vn
        for j in np.nonzero(hi)[0]:
            z = N_[j]; x = nz(np.cross(z, [.31, .22, .92])); y = np.cross(z, x); s = 0; p = Vector(P_[j] + z * (.0018 if n != 'hair' else .004))
            for q in D @ np.stack([x, y, z]):
                h = BA.ray_cast(p, Vector(q), far)
                if h[0] is not None: s += 1 - (h[3] / far) ** 1.5
            ao[j] = 1 - s / m
        ca = o.data.color_attributes.new('Col', 'BYTE_COLOR', 'POINT'); o.data.color_attributes.active_color = ca; ca.data.foreach_set('color', np.stack([ao, rt if n == 'skin' else ao, ao, np.ones(len(ao))], 1).astype(np.float32).ravel()); print(n, 'すき', ao[hi].mean().round(2), end=' ')
    for n in ('hcard', 'bcard'): o = bpy.data.objects[n]; o.data.color_attributes.active_color = o.data.color_attributes['Col']
    for x in bpy.data.materials: x.use_nodes = True; x.node_tree.nodes.clear()
    bpy.ops.export_scene.gltf(filepath=f'{S}/ppl/{who}.glb', export_format='GLB', export_yup=True, export_morph=True, export_morph_normal=False, export_skins=True, export_apply=False, export_animations=False, export_normals=True, export_vertex_color='ACTIVE', export_active_vertex_color_when_no_material=True); print(who, os.path.getsize(f'{S}/ppl/{who}.glb') >> 10, 'KB', round(time.time() - t0), '秒')
if __name__ == '__main__': [go(n) for n in (sys.argv[1:] or G)]
