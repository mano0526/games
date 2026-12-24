# ゲームで 動く 主人公：等身の 高い体・布計算の 法被・関節つき。 python hero_game.py 出力の置き場
from lib import *
import sys, json, bmesh
from sculpt import pack
out = sys.argv[1]; sc = reset(); rng = np.random.default_rng(4)
A_ = math.radians(42); R0 = math.radians(9)   # つくる時は 腕を ひらき、あとで おろす
def limb(a, b, r0, r1, n=7): a, b = np.array(a, float), np.array(b, float); return [(tuple(a + (b - a) * t), (r0 + (r1 - r0) * t,) * 3) for t in np.linspace(0, 1, n)]
SH = np.array([.168, .0, 1.412]); LU, LF = .265, .245
def armpt(s, ang=A_, bend=.14): d = np.array([s * math.sin(ang), .0, -math.cos(ang)]); sh = SH * [s, 1, 1]; el = sh + d * LU; d2 = np.array([s * math.sin(ang) * .96, -bend, -math.cos(ang)]); d2 /= np.linalg.norm(d2); return sh, el, el + d2 * LF, d2
AR, AL = armpt(1), armpt(-1); hz = 1.655
BN = [['root', -1, (0, 0, 0)], ['body', 0, (0, 0, .93)], ['head', 1, (0, .01, 1.5)]]
for i, s in ((0, 1), (1, -1)): sh, el, wr, _ = armpt(s, R0); BN += [[f'a{i}', 1, sh], [f'e{i}', len(BN), el], ['hand2' if i == 0 else 'hand', len(BN) + 1, wr]]
for i, s in ((0, 1), (1, -1)): BN += [[f'l{i}', 1, (s * .092, .0, .9)], [f'k{i}', len(BN), (s * .1, -.012, .49)], [f'f{i}', len(BN) + 1, (s * .105, .015, .09)]]
BN += [['cb', 1, (0, .12, 1.0)], ['cf', 1, (0, -.12, 1.0)], ['c0', 1, (.18, 0, 1.0)], ['c1', 1, (-.18, 0, 1.0)], ['ht', 2, (0, .147, hz + .035)]]
ID = {b[0]: i for i, b in enumerate(BN)}
def segd(p, a, b): a, b = np.array(a, float), np.array(b, float); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1); return np.linalg.norm(p - a - t[:, None] * d, axis=1)
def weights(v, use, sig=.045):
    G = {'body': [((0, 0, .95), (0, 0, 1.38), .13)], 'head': [((0, 0, 1.56), (0, 0, 1.72), .05)]}
    for i, s in ((0, 1), (1, -1)):
        sh, el, wr, d2 = armpt(s); G[f'a{i}'] = [(sh + (el - sh) * .12, el, .04)]; G[f'e{i}'] = [(el, wr, .035)]; G['hand2' if i == 0 else 'hand'] = [(wr + d2 * .03, wr + d2 * .16, .03)]
        G[f'l{i}'] = [((s * .092, 0, .84), (s * .1, -.012, .49), .07)]; G[f'k{i}'] = [((s * .1, -.012, .47), (s * .105, .015, .1), .05)]; G[f'f{i}'] = [((s * .105, .02, .06), (s * .11, -.12, .04), .03)]
    W = np.zeros((len(v), len(BN))); 
    for k in use: W[:, ID[k]] = -np.maximum(0, np.min([segd(v, a, b) - r for a, b, r in G[k]], 0))
    u = [ID[k] for k in use]; X = W[:, u]; X = np.exp((X - X.max(1, keepdims=True)) / (sig * .35)); W[:] = 0; W[:, u] = X / X.sum(1, keepdims=True); return W
def lower(v, n, W):   # 腕を おろす
    o, m = v.copy(), n.copy(); dv = np.zeros_like(v); dn = np.zeros_like(v); w0 = W.sum(1) 
    for i, s in ((0, 1), (1, -1)):
        w = W[:, [ID[f'a{i}'], ID[f'e{i}'], ID['hand2' if i == 0 else 'hand']]].sum(1)[:, None]; a = (A_ - R0) * s; c, q = math.cos(a), math.sin(a); M = np.array([[c, 0, q], [0, 1, 0], [-q, 0, c]]); sh = SH * [s, 1, 1]; dv += w * ((v - sh) @ M.T + sh - v); dn += w * (n @ M.T - n)
    m = n + dn; return v + dv, m / np.linalg.norm(m, axis=1, keepdims=True)
PART = {}
def slope(v, d=0):   # なで肩に：肩の 線より 上へ・外へ 出た 布を おさえる
    v = v.copy(); ax = np.abs(v[:, 0]); lim = 1.462 + d - .30 * np.maximum(0, ax - .05) - 3.2 * np.maximum(0, ax - .15) ** 2; o = v[:, 2] - lim; v[:, 2] = np.where(o > -.02, lim - .02 + .02 * np.tanh((o + .02) / .02) , v[:, 2])
    xm = .212 + d + np.clip(1.44 - v[:, 2], 0, 1) * .3; g = np.clip((v[:, 2] - 1.12) / .15, 0, 1); q = ax - xm; v[:, 0] = np.where(q > 0, np.sign(v[:, 0]) * (xm + q * (1 - .75 * g)), v[:, 0]); return v
def put(part, o, col, W, tris=None, gloss=0, fuz=0):
    if tris:
        n = len(o.data.polygons) * 2
        if n > tris: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n; apply_mods(o)
    m = o.modifiers.new('t', 'TRIANGULATE'); apply_mods(o); v, n, _ = npmesh(o); f = np.empty(len(o.data.polygons) * 3, 'i'); o.data.polygons.foreach_get('vertices', f); arr(part, v, n, f.reshape(-1, 3), col, W, gloss, fuz); print(part, o.name, len(v), len(f) // 3)
def arr(part, v, n, f, col, W, gloss=0, fuz=0):
    W = weights(v, W) if isinstance(W, (list, tuple)) else (W(v) if callable(W) else W); c = np.array(col(v, n) if callable(col) else np.tile(col, (len(v), 1)), float); v, n = lower(v, n, W); c = c * (1 + vnoise3(v, 11)[:, :1] * (.05 if part == 'skin' else .2)); si = np.argsort(-W, 1)[:, :4]; sw = np.take_along_axis(W, si, 1); k = np.tile([fuz, gloss], (len(v), 1)).astype(float)
    if W[:, [ID['head'], ID['ht']]].sum() > 0: w = W[:, [ID['head'], ID['ht']]].sum(1)[:, None]; v = v + w * ((v - [0, .0, 1.5]) * .2 - [0, 0, .062])
    if part == 'coat' or (part == 'cloth' and W[:, ID['body']].min() > .99): v = slope(v, 0 if part == 'coat' else -.012)
    G = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); PART.setdefault(part, []).append((G(v), G(n), c, k, si, sw, f))
one = lambda b: (lambda v: np.eye(len(BN))[np.full(len(v), ID[b])])
def tubemesh(P, r, sides=8, strands=3, twist=7.0, amp=.26):   # よった 綱
    P = np.array(P, float); T_ = np.gradient(P, axis=0); T_ /= np.linalg.norm(T_, axis=1)[:, None] + 1e-9; s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); up = np.array([.13, .2, 1.]); a = np.cross(T_[0], up); a /= np.linalg.norm(a); V, F = [], []
    for i in range(len(P)):
        a = a - T_[i] * a.dot(T_[i]); a /= np.linalg.norm(a) + 1e-9; b = np.cross(T_[i], a)
        for j in range(sides): t = j / sides * TAU; rr = (r[i] if hasattr(r, '__len__') else r) * (1 + amp * (abs(math.cos((t * strands / 2) - s[i] / .0135 * 1.15)) - .6)); V.append(P[i] + (a * math.cos(t) + b * math.sin(t)) * rr)
        if i: 
            for j in range(sides): q, w = (i - 1) * sides + j, (i - 1) * sides + (j + 1) % sides; F += [(q, w, w + sides), (q, w + sides, q + sides)]
    return mesh_obj('rope', V, F)
# --- 体・足 ---
SK, SK2 = np.array([.50, .245, .145]), np.array([.40, .165, .095])
B = [((0, 0, 1.18), (.155, .1, .2)), ((0, -.01, 1.35), (.165, .1, .12)), ((0, .01, .98), (.145, .11, .13)), ((0, .0, 1.425), (.13, .06, .04))]
trunk = blob('trunk', B, .012, 4)
arms_, hands = [], []
for A in (AR, AL): arms_ += limb(A[0], A[1], .056, .043) + limb(A[1], A[1] + (A[2] - A[1]) * .35, .043, .045, 4) + limb(A[1] + (A[2] - A[1]) * .35, A[2], .044, .028)
arm = blob('arms', arms_, .009, 4)
LG = [((0, .01, .93), (.15, .115, .1))] + sum([limb((s * .088, .005, .88), (s * .1, -.012, .49), .093, .068, 9) + limb((s * .1, -.012, .49), (s * .104, .012, .3), .07, .062, 6) for s in (1, -1)], []); legs = blob('legs', LG, .011, 4)
v, n, t = npmesh(legs); w = np.sin(v[:, 2] * 74 + vnoise3(v, 6)[:, 0] * 8) * np.exp(-((v[:, 2] - .42) / .15) ** 2) * 1.2 + vnoise3(v, 12)[:, 1] * 1.3; v += n * (w * .006)[:, None]; legs.data.vertices.foreach_set('co', v.ravel()); legs.data.update()
LW = ['body', 'l0', 'k0', 'l1', 'k1']; sh_ = blob('shin', sum([limb((s * .101, -.005, .4), (s * .104, .02, .25), .054, .057, 6) + limb((s * .104, .02, .25), (s * .106, .018, .09), .057, .04, 7) for s in (1, -1)], []), .008, 3)
put('cloth', trunk, lambda v, n: np.tile([.33, .31, .27], (len(v), 1)), ['body'], 700)
put('cloth', legs, lambda v, n: np.where(v[:, 2:3] > 0, [.30, .255, .185], 0) * (1 - .35 * np.clip((.5 - v[:, 2:3]) / .3, 0, 1)), LW, 2600)
put('cloth', sh_, lambda v, n: np.where(np.abs((v[:, 2:3] - .385)) < .011, [.5, .46, .38], np.where(np.abs(v[:, 2:3] - .125) < .009, [.5, .46, .38], [.018, .028, .055])), ['l0', 'k0', 'f0', 'l1', 'k1', 'f1'], 1500)
ft = blob('feet', sum([[((s * .107, .03, .045), (.038, .05, .045)), ((s * .109, -.04, .036), (.041, .075, .034)), ((s * .125, -.115, .026), (.028, .035, .024)), ((s * .088, -.128, .026), (.019, .036, .023)), ((s * .106, .01, .095), (.036, .04, .05))] for s in (1, -1)], []), .006, 3); put('cloth', ft, lambda v, n: np.where(v[:, 2:3] < .014, [.03, .025, .02], [.02, .03, .058]), ['k0', 'f0', 'k1', 'f1'], 1100)
# --- 法被（布の計算）---
C = [((0, 0, z), (.158 + (1.42 - z) * .15, .112 + (1.42 - z) * .14, .08)) for z in np.linspace(.82, 1.36, 13)] + [((0, 0, 1.40), (.12, .066, .03))] + sum([limb((sg * .055, .008, 1.425), (sg * .165, .0, 1.398), .042, .052, 7) for sg in (1, -1)], [])
for A in (AR, AL): C += limb(A[0] - [A[3][0] * .02, 0, .012], A[1], .047, .074, 9) + limb(A[1], A[1] + (A[2] - A[1]) * .5, .074, .086, 5)
coat = blob('happi', C, .0115, 8); bm = bmesh.new(); bm.from_mesh(coat.data); kill = []
for f in bm.faces:
    c = f.calc_center_median(); k = c.z < .83 or (c.z > 1.43 and abs(c.x) < .07) or (c.y < -.05 and abs(c.x) < .028 + max(0, c.z - 1.16) * .17)
    for A in (AR, AL):
        a = Vector(A[1]); d = Vector(A[3]); q = (c - a).dot(d)
        if q > .118 and ((c - a) - d * q).length < .15: k = True
    if k: kill.append(f)
bmesh.ops.delete(bm, geom=kill, context='FACES'); bm.to_mesh(coat.data); bm.free(); vg = coat.vertex_groups.new(name='pin'); v, n, t = npmesh(coat)
for i, p in enumerate(v):
    w = 1.0 if p[2] > 1.385 and abs(p[0]) < .13 else .0
    if 1.0 < p[2] < 1.04 and abs(p[0]) < .24: w = .8
    if w: vg.add([i], w, 'REPLACE')
for o in (trunk, arm, legs): o.modifiers.new('c', 'COLLISION'); o.collision.thickness_outer = .006; o.collision.cloth_friction = 12
m = coat.modifiers.new('cl', 'CLOTH'); s = m.settings; s.quality = 8; s.mass = .32; s.tension_stiffness = s.compression_stiffness = 20; s.shear_stiffness = 8; s.bending_stiffness = .3; s.vertex_group_mass = 'pin'; s.pin_stiffness = 1; m.collision_settings.use_collision = True; m.collision_settings.distance_min = .005; m.collision_settings.use_self_collision = False; m.point_cache.frame_end = 42; s.shrink_min = -.12
for fr in range(1, 41): sc.frame_set(fr)
apply_mods(coat); sc.frame_set(1); [o.modifiers.clear() for o in (trunk, arm, legs)]; cv, cn, _ = npmesh(coat)
def coatw(v):
    W = weights(v, ['body', 'a0', 'e0', 'a1', 'e1'], .05); far = np.abs(v[:, 0]) < .13; 
    for k in ('a0', 'e0', 'a1', 'e1'): W[far, ID[k]] *= np.clip((np.abs(v[far, 0]) - .09) / .04, 0, 1)
    W /= W.sum(1, keepdims=True); g = np.clip((1.0 - v[:, 2]) / .13, 0, 1) * W[:, ID['body']]; a = np.arctan2(v[:, 0] / .24, v[:, 1] / .17); p = np.stack([np.clip(np.cos(a), 0, 1), np.clip(-np.cos(a), 0, 1), np.clip(np.sin(a), 0, 1), np.clip(-np.sin(a), 0, 1)], 1) ** 2; W[:, ID['body']] -= g; W[:, [ID['cb'], ID['cf'], ID['c0'], ID['c1']]] += p * g[:, None]; return W
put('coat', coat, (1.0, 1.0, 1.0), coatw, 5200)
# えり
v = cv
# --- 帯の 綱・肩の 束 ---
P = []
for lp in range(2):
    for a in np.linspace(0, TAU, 62): d = np.array([math.cos(a), math.sin(a)]); k = (np.abs(cv[:, 2] - 1.02) < .03) & (np.abs(cv[:, 0]) < .27); q = cv[k][:, :2] @ d; P.append((*(d * (q.max() + .006)), 1.03 - (lp + a / TAU) * .026 + .01 * math.sin(a * 2)))
RC = lambda v, n: np.array([.40, .285, .15]) * (.75 + .5 * rng.random((len(v), 1))); bw = lambda v: coatw(np.column_stack([v[:, 0] * .5, v[:, 1], np.full(len(v), 1.02)]))
put('rope', tubemesh(P, .0135), RC, one('body'))
def coil(c, ax, r1, r2, k, th, m=34):
    ax = Vector(ax).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u); return [np.array(Vector(c) + u * (r1 + math.sin(i / m * 2.3) * .01) * math.cos(i / m * TAU) + w * (r2 + math.sin(i / m * 2.3) * .014) * math.sin(i / m * TAU) + ax * (i / m - k / 2) * th * 1.35) for i in range(k * m)]
hx = -(np.abs(cv[(np.abs(cv[:, 2] - .97) < .03) & (np.abs(cv[:, 1]) < .06) & (np.abs(cv[:, 0]) < .3)][:, 0]).max() + .03)
put('rope', tubemesh(coil((hx, .03, .93), (1, .12, .12), .085, .12, 4, .013), .0115), RC, one('c1'))
# --- 手 ---
for A, sd_, hb in ((AR, 1, 'hand2'), (AL, -1, 'hand')):
    w, d = A[2], A[3]; fw = np.array([0, -1., 0]); up = np.cross(d, fw); up /= np.linalg.norm(up); fw = np.cross(up, d)   # 指は 前後に ならぶ
    p = [(tuple(w + d * t), (.027, .029, .027)) for t in (-.03, -.01, .01, .03)] + [(tuple(w + d * .058 + fw * k), (.019, .024, .026)) for k in (-.02, 0, .02)]; inn = up * (1 if up[0] * sd_ < 0 else -1)
    for i in range(4):
        q = w + d * .09 + fw * (i - 1.5) * .0185; dr = d.copy()
        for j in range(9): p.append((tuple(q), (.0092 - j * .0003,) * 3)); dr = dr + inn * .27; dr /= np.linalg.norm(dr); q = q + dr * .0098
    q = w + d * .03 + fw * .03
    for j in range(8): p.append((tuple(q), (.0105 - j * .0003,) * 3)); q = q + (d * .75 + fw * .45 + inn * (.25 + j * .1)) * .0098
    o = blob('hand', p, .0042, 3); put('skin', o, lambda v, n: SK * (.85 + .15 * np.clip(n @ inn, 0, 1))[:, None], ['e0', 'hand2'] if hb == 'hand2' else ['e1', 'hand'], 1100)
arm = blob('arms2', sum([limb(A[0] + (A[1] - A[0]) * .72, A[1], .044, .042, 3) + limb(A[1], A[1] + (A[2] - A[1]) * .35, .042, .045, 4) + limb(A[1] + (A[2] - A[1]) * .35, A[2], .044, .028) for A in (AR, AL)], []), .009, 4)
put('skin', arm, lambda v, n: np.tile(SK, (len(v), 1)), ['body', 'a0', 'e0', 'hand2', 'a1', 'e1', 'hand'], 1300)
# --- 頭 ---
H = [((0, .014, hz), (.075, .094, .097)), ((0, -.032, hz - .03), (.061, .066, .08)), ((0, -.049, hz - .083), (.039, .035, .029)), ((0, -.074, hz - .098), (.018, .016, .014)), ((0, .012, hz - .12), (.05, .052, .08)), ((0, .008, hz - .19), (.052, .05, .06)), ((0, .0, hz - .235), (.085, .055, .035)), ((0, -.086, hz + .022), (.045, .012, .011))]
for s in (1, -1): H += [((s * .036, -.064, hz - .036), (.026, .024, .024)), ((s * .036, -.034, hz - .072), (.026, .04, .028)), ((s * .0095, -.106, hz - .043), (.0075, .009, .0065))]
H += [((0, -.092, hz - .012), (.0085, .015, .018)), ((0, -.1, hz - .028), (.0085, .015, .014)), ((0, -.111, hz - .038), (.0095, .0095, .009)), ((0, -.0835, hz - .0665), (.02, .0098, .0042)), ((0, -.0815, hz - .0755), (.0165, .0098, .0048))]
head = blob('head', H, .0044, 7); bm = bmesh.new(); bm.from_mesh(head.data); bm.verts.ensure_lookup_table()
for q in bm.verts:   # 目の くぼみ
    for s in (1, -1):
        e = Vector((s * .031, -.092, hz - .008)); d_ = Vector(((q.co.x - e.x) / .0175, (q.co.z - e.z) / .0088)).length
        if q.co.y < -.05 and d_ < 1.5: q.co.y += .0085 * math.exp(-d_ * d_ * 1.1)
bm.to_mesh(head.data); bm.free(); head.data.update()
gg = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
def scalp(p): x, y, z = p.T; line = hz - .07 + gg(y, .05, -.03) * .06 + gg(y, -.03, -.075) * .062; ear = (np.hypot(y - .012, z - hz + .02) < .03) & (np.abs(x) > .065); return (z > line) & ~ear
HC = np.array([.020, .012, .009])
def headc(v, n):
    c = np.tile(SK, (len(v), 1)); bl = np.exp(-((np.abs(v[:, 0]) - .042) / .02) ** 2 - ((v[:, 2] - hz + .04) / .018) ** 2) * (v[:, 1] < -.04); c = c * (1 - .16 * bl[:, None]) + np.array([.52, .17, .11]) * .16 * bl[:, None]; lp = (np.hypot(v[:, 0] / .0215, (v[:, 2] - hz + .0705) / .0098) < 1) & (v[:, 1] < -.078); c[lp] = [.43, .17, .112]; mth = lp & (np.abs(v[:, 2] - hz + .0712) < .0016); c[mth] = [.10, .025, .02]; c[scalp(v)] = HC; return c
put('skin', head, headc, ['body', 'head'], 4600)
for s in (1, -1):
    e = blob('ear', [((s * .077, .012, hz - .022), (.009, .019, .029)), ((s * .084, .02, hz - .01), (.0075, .013, .019)), ((s * .076, .002, hz - .044), (.0075, .009, .012))], .003, 3); put('skin', e, SK2, one('head'), 260)
    ec = np.array([s * .031, -.0755, hz - .008])
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=20, location=ec, rotation=(math.pi / 2, 0, 0)); o = bpy.context.object; o.scale = (.0132,) * 3; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    def eyec(v, n): r = np.hypot(v[:, 0] - ec[0] + s * .0006, v[:, 2] - ec[2]); c = np.tile([.62, .57, .52], (len(v), 1)); c[r < .0066] = [.05, .022, .011]; c[r < .0031] = [.003, .003, .003]; return c
    put('skin', o, eyec, one('head'), None, 1)
    for up_, th in ((1, .27), (-1, -.4)):   # まぶた
        V, F = [], []; na, nb = 14, 5
        for i in range(na + 1):
            a = -1.25 + 2.5 * i / na; op = th * (1 - (a / 1.32) ** 2 * .72)
            for j in range(nb + 1): el = op + (1.3 * up_ - op) * j / nb; r = .0146 + (.0009 if j == 0 else 0); V.append(ec + np.array([math.sin(a) * math.cos(el), -math.cos(a) * math.cos(el), math.sin(el)]) * r)
        for i in range(na):
            for j in range(nb): q = i * (nb + 1) + j; F.append((q, q + nb + 1, q + nb + 2, q + 1) if up_ > 0 else (q, q + 1, q + nb + 2, q + nb + 1))
        o = mesh_obj('lid', V, F); put('skin', o, (lambda v, n: np.where((np.arange(len(v)) % (nb + 1) == 0)[:, None], [.02, .011, .009], SK2 * 1.05)) if up_ > 0 else (lambda v, n: np.tile(SK2 * 1.1, (len(v), 1))), one('head'))
    V, F = [], []
    for i in range(9): t = i / 8; x, y, z = s * (.014 + .036 * t), -.0985 + .017 * t * t, hz + .0155 + .006 * math.sin(t * 2.2) - .004 * t; h = .0042 * (1 - t * .65); V += [(x, y, z - h), (x, y - .003, z), (x, y + .001, z + h)]
    for i in range(8): 
        for j in range(2): q = i * 3 + j; F.append((q, q + 3, q + 4, q + 1) if s > 0 else (q, q + 1, q + 4, q + 3))
    put('hair', mesh_obj('brow', V, F), HC, one('head'))
# --- 髪の 束 ---
P, N_ = sample(head, 4200); ok = scalp(P); P, N_ = P[ok], N_[ok]; keep = []
for i in range(len(P)):
    if all(np.linalg.norm(P[i] - P[j]) > .0098 for j in keep): keep.append(i)
print('locks', len(keep)); V, F, HV = [], [], []
for i in keep:
    p, q = P[i], N_[i]; x, y, z = p; top = gg(z, hz + .045, hz + .09); d = np.array([x * 5 * top + x * 2, (y + .035) * 9 * top + .1 - (.9 if y < -.04 else 0) * (1 - top), -1.0 + top * .9]); d -= q * d.dot(q); d /= np.linalg.norm(d) + 1e-6; L = (.045 + .05 * gg(z, hz - .06, hz + .07)) * (.75 + .5 * rng.random()); d = d + rng.normal(0, .17, 3); sd = np.cross(q, d); sd /= np.linalg.norm(sd); r = .0076 * (.8 + .5 * rng.random()); b0 = len(V); c = p - q * .004; tone = .7 + .7 * rng.random()
    for k in range(5):
        t = k / 4; rr = r * (1 - t ** 1.7) + .0004; up = q * (1 - t * .35)
        for a, b in ((-1, 0), (0, .62), (1, 0), (0, -.35)): V.append(c + sd * a * rr + up * b * rr); HV.append(HC * tone * (.55 + 1.1 * t))
        dr = d * (.75 + .2 * t) + q * (.42 - .95 * t) + np.array([0, 0, -.25 * t]); c = c + dr / np.linalg.norm(dr) * L / 4
        if k:
            for j in range(4): u, w = b0 + (k - 1) * 4 + j, b0 + (k - 1) * 4 + (j + 1) % 4; F += [(u, w, w + 4), (u, w + 4, u + 4)]
o = mesh_obj('locks', V, F); HV = np.array(HV); put('hair', o, lambda v, n: HV, one('head'))
# --- はちまき ---
v, n, t = npmesh(head); band = []
for a in np.linspace(0, TAU, 60): d = np.array([math.cos(a), math.sin(a)]); z0 = hz + .036 - math.sin(a) * .016; k = np.abs(v[:, 2] - z0) < .008; q = (v[k][:, :2] - [0, .01]) @ d; band.append((d[0] * (q.max() + .012), .01 + d[1] * (q.max() + .012), z0))
V, F = [], []
for i, p in enumerate(band):
    a = i / 59 * TAU; d = np.array([math.cos(a), math.sin(a), 0]); 
    for j, (u, w) in enumerate(((-.004, -.013), (.0025, -.0075), (.0035, .0), (.0025, .0075), (-.004, .013))): V.append(np.array(p) + d * (u + .0012 * math.sin(a * 9 + j)) + np.array([0, 0, w]))
    if i: 
        for j in range(4): q = (i - 1) * 5 + j; F.append((q, q + 5, q + 6, q + 1))
WH = np.array([.62, .57, .47]); put('cloth', mesh_obj('band', V, F), WH, one('head')); by = max(p[1] for p in band)
put('cloth', blob('knot', [((0, by + .004, hz + .018), (.012, .01, .011)), ((.013, by + .001, hz + .02), (.009, .006, .008)), ((-.013, by + .001, hz + .018), (.009, .006, .008))], .003, 2), WH, one('head'), 200)
for s, ln in ((1, .105), (-1, .14)):
    V, F = [], []
    for i in range(10):
        u = i / 9; cx, cy, cz = s * (.008 + .028 * u ** .7), by + .004 + .012 * math.sin(u * 5 + s), hz + .015 - ln * u
        for j in range(4): k = (j - 1.5) / 1.5; V.append((cx + k * .012 * (.6 + .5 * u), cy + .003 * math.sin(k * 3 + u * 7 * s), cz))
        if i:
            for j in range(3): q = (i - 1) * 4 + j; F.append((q, q + 1, q + 5, q + 4))
    put('cloth', mesh_obj('ribbon', V, F), WH, one('ht'))
# --- まとめる ---
blobs, head_, off = [], {}, 0
for k, L in PART.items():
    o = 0; Z = [[] for _ in range(7)]
    for t in L:
        for i in range(7): Z[i].append(t[i] + (o if i == 6 else 0))
        o += len(t[0])
    b, h = pack(*[np.concatenate(z) for z in Z]); h['o'] = off; off += len(b); blobs.append(b); head_[k] = h; print('==', k, h['n'], h['f'])
head_['bones'] = [[b[0], b[1], round(float(b[2][0]), 4), round(float(b[2][2]), 4), round(float(-b[2][1]), 4)] for b in BN]; j = json.dumps(head_, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(out + '/hero.bin', 'wb').write(len(j).to_bytes(4, 'little') + j + b''.join(blobs)); print('KB', off >> 10)
