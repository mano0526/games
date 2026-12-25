# 主人公：本物の 人体データ（MakeHuman CC0）に 法被・股引き・足袋・綱を 着せる。 MH=… python hero_mh.py 出力の置き場
from lib import *
from mhlib import *
import sys, json, bmesh
from mathutils.kdtree import KDTree
from folk_mh import FOLKS
from mathutils.bvhtree import BVHTree
WHO = os.environ.get('WHO', 'hero'); FO = FOLKS.get(WHO, {}); HC = np.array(FO.get('hc', (.085, .062, .052))); HAIR = FO.get('hair', 'band')
out = sys.argv[1]; sc = reset(); rng = np.random.default_rng(4)
meta, A, V = base(); NV = len(V)
# --- 体つき・顔つき ---
for k, w in (FO.get('t') or {'macrodetails/asian-male-young': 1, 'macrodetails/universal-male-young-averagemuscle-averageweight': .8, 'macrodetails/universal-male-young-maxmuscle-averageweight': .2, 'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions': .8,
             'head/head-fat-decr': .35, 'head/head-oval': .25, 'nose/nose-scale-horiz-decr': .35, 'nose/nose-hump-incr': .15, 'nose/nose-point-up': .15, 'chin/chin-prominent-incr': .2, 'chin/chin-bones-incr': .2, 'cheek/l-cheek-bones-incr': .25, 'cheek/r-cheek-bones-incr': .25,
             'mouth/mouth-upperlip-volume-decr': .35, 'mouth/mouth-lowerlip-volume-decr': .3, 'mouth/mouth-scale-horiz-incr': .15, 'expression/units/asian/mouth-corner-puller': .10, 'neck/neck-scale-horiz-decr': .1,
             'eyes/l-eye-scale-incr': .45, 'eyes/r-eye-scale-incr': .45, 'eyes/l-eye-height2-incr': .5, 'eyes/r-eye-height2-incr': .5, 'eyebrows/eyebrows-angle-up': .3}).items(): add(V, k, w)
SC = 1.735 / (V[:13380, 1].max() - V[:13380, 1].min()) ; Y0 = V[:13380, 1].min()
def pt(P): return np.stack([P[:, 0], -P[:, 2], P[:, 1] - Y0], 1) * SC   # Blender の 向き（z が 上、−y が 前）
# --- 骨 ---
MB = meta['bones']; MI = {b['name']: i for i, b in enumerate(MB)}; J = lambda n, V=V: V[meta['joints'][n]].mean(0)
W0 = np.zeros((NV, len(MB))); wo = A['wOff']; W0[np.repeat(np.arange(NV), np.diff(wo.astype(int))), A['wBone']] = A['wVal']; bad = W0.sum(1) < .01; W0[bad, MI['root']] = 1; W0 /= W0.sum(1, keepdims=True)
def rot(ax, a): return np.array(Matrix.Rotation(a, 3, Vector(ax)))
hd = {b['name']: pt(J(b['head'])[None])[0] for b in MB}; tl = {b['name']: pt(J(b['tail'])[None])[0] for b in MB}
def ang(a, b): d = b - a; return math.atan2(abs(d[0]), -d[2])
POSE = {}
for S, s in (('L', 1), ('R', -1)):
    aa = ang(hd['upperarm01.' + S], hd['lowerarm01.' + S]); POSE['shoulder01.' + S] = rot((0, 1, 0), s * .10); POSE['upperarm01.' + S] = rot((0, 1, 0), s * (aa - .10 - math.radians(10)))
    fa = ang(hd['lowerarm01.' + S], hd['wrist.' + S]); fd = hd['wrist.' + S] - hd['lowerarm01.' + S]; POSE['lowerarm01.' + S] = rot((1, 0, 0), math.atan2(-fd[1], math.hypot(fd[0], fd[2])) - math.radians(7)) @ rot((0, 1, 0), s * (fa - aa + math.radians(3)))
    la = ang(hd['upperleg01.' + S], hd['foot.' + S]); POSE['upperleg01.' + S] = rot((0, 1, 0), s * (la - math.radians(.6))); POSE['foot.' + S] = rot((0, 1, 0), -s * (la - math.radians(.6)) * .8)
G = {}
def fk(b):
    if b['name'] in G: return G[b['name']]
    R = POSE.get(b['name'], np.eye(3)); h = hd[b['name']]; L = np.eye(4); L[:3, :3] = R; L[:3, 3] = h - R @ h; p = b['parent']; G[b['name']] = (fk(MB[MI[p]]) @ L) if p else L; return G[b['name']]
GM = np.array([fk(b) for b in MB]); tf = lambda p, n: (GM[MI[n]] @ [*p, 1])[:3]
def bake(P, W): M = np.einsum('vb,bij->vij', W, GM); return np.einsum('vij,vj->vi', M[:, :3, :3], P) + M[:, :3, 3]
h = lambda n: tf(hd[n], n); t_ = lambda n: tf(tl[n], n)
BN = []; ID = {}; MP = {}
def bone(n, par, pos, *src):
    ID[n] = len(BN); BN.append([n, ID[par] if par else -1, tuple(pos)])
    for q in src: MP[q] = n
hip = (h('upperleg01.L') + h('upperleg01.R')) / 2
bone('root', None, (0, 0, 0)); bone('body', 'root', (0, hip[1], hip[2] + .03), 'root'); bone('chest', 'body', h('spine03'), 'spine03'); bone('neck', 'chest', h('neck01'), 'neck01'); bone('head', 'neck', h('head'), 'head')
ec = {}
for i, S in ((0, '.L'), (1, '.R')):
    o = 'hand2' if i == 0 else 'hand'; bone(f's{i}', 'chest', h('clavicle' + S), 'clavicle' + S); bone(f'a{i}', f's{i}', h('upperarm01' + S), 'upperarm01' + S); bone(f'e{i}', f'a{i}', h('lowerarm01' + S), 'lowerarm01' + S); bone(o, f'e{i}', h('wrist' + S), 'wrist' + S)
    for f in range(1, 6):
        for j in range(1, 4): bone(f'g{i}{f}{j}', o if j == 1 else f'g{i}{f}{j-1}', h(f'finger{f}-{j}{S}'), f'finger{f}-{j}{S}')
    bone(f'l{i}', 'body', h('upperleg01' + S), 'upperleg01' + S, 'pelvis' + S); bone(f'k{i}', f'l{i}', h('lowerleg01' + S), 'lowerleg01' + S); bone(f'f{i}', f'k{i}', h('foot' + S), 'foot' + S); bone(f't{i}', f'f{i}', (h('toe2-1' + S) + h('toe3-1' + S)) / 2, *[f'toe{q}-1{S}' for q in range(1, 6)])
    ec[i] = h('eye' + S); bone(f'y{i}', 'head', ec[i], 'eye' + S); bone(f'u{i}', 'head', ec[i], 'orbicularis03' + S); bone(f'w{i}', 'head', ec[i], 'orbicularis04' + S)
top = max(p[2] for p in bake(pt(V[:13380]), W0[:13380])); HR = None
for n, p in (('cb', (0, .12, hip[2] + .12)), ('cf', (0, -.12, hip[2] + .12)), ('c0', (.17, 0, hip[2] + .12)), ('c1', (-.17, 0, hip[2] + .12)), ('ht', (0, .09, top - .095))): bone(n, 'head' if n == 'ht' else 'body', p)
own = []
for b in MB:
    n = b['name']
    while n not in MP: n = MB[MI[n]]['parent']
    own.append(ID[MP[n]])
def fold(W): R = np.zeros((len(W), len(BN))); np.add.at(R.T, np.array(own), W.T); return R
def radius(P, c, n=72, sm=2):   # まわりの 角度ごとの 半径（いちばん 外）
    a = np.arctan2(P[:, 1] - c[1], P[:, 0] - c[0]); r = np.hypot(P[:, 0] - c[0], P[:, 1] - c[1]); g = np.linspace(-math.pi, math.pi, n, endpoint=False); R = np.array([(r * (np.abs((a - q + math.pi) % TAU - math.pi) < TAU / n * 1.1)).max() for q in g])
    for _ in range(sm): R = np.maximum(R, (np.roll(R, 1) + np.roll(R, -1)) / 2); R = (np.roll(R, 1) + R * 2 + np.roll(R, -1)) / 4 + .0004
    return lambda t: np.interp((np.asarray(t) + math.pi) % TAU, np.linspace(0, TAU, n + 1), np.append(R, R[0]))
# --- 面の 入れもの：点を UVの つぎ目で 分けて ためる ---
PART = {}
def put(part, P, F, U, uv, W, col=(1, 1, 1), N=None, gloss=0, keep=None):
    if keep is not None: F, U = [f for f, k in zip(F, keep) if k], ([u for u, k in zip(U, keep) if k] if U else None)
    if N is None: N = normals(P, F)
    mp, vs, T_ = {}, [], []
    for q, f in enumerate(F):
        u = U[q] if U else [0] * len(f); r = []
        for a, b in zip(f, u):
            if (a, b) not in mp: mp[(a, b)] = len(vs); vs.append((a, b))
            r.append(mp[(a, b)])
        for i in range(1, len(r) - 1): T_.append((r[0], r[i], r[i + 1]))
    vs = np.array(vs); v = P[vs[:, 0]]; n = N[vs[:, 0]]; c = col(v, n) if callable(col) else col[vs[:, 0]] if isinstance(col, np.ndarray) and len(col) == len(P) and col.ndim == 2 else np.tile(col, (len(v), 1)); uu = np.array(uv)[vs[:, 1]] if U else np.zeros((len(v), 2)); arr(part, v, n, np.array(T_), c, W[vs[:, 0]], uu, gloss)
def normals(P, F):
    N = np.zeros_like(P); 
    for f in F: f = list(f); q = P[f]; n = np.cross(q[1] - q[0], q[2] - q[0]) + (np.cross(q[2] - q[0], q[3] - q[0]) if len(f) > 3 else 0); N[f] += n
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)
def arr(part, v, n, f, c, W, uv=None, gloss=0):
    W = W(v) if callable(W) else W; si = np.argsort(-W, 1)[:, :4]; sw = np.take_along_axis(W, si, 1) + 1e-9; k = np.tile([0., gloss], (len(v), 1)); g = lambda a: np.stack([a[:, 0], a[:, 2], -a[:, 1]], 1); PART.setdefault(part, []).append((g(v), g(n), np.array(c, float), k, si, sw, f, uv if uv is not None else np.zeros((len(v), 2)))); print(part, len(v), len(f))
one = lambda b: (lambda v: np.eye(len(BN))[np.full(len(v), ID[b])])
def proxy(name, inflate=0):
    m, E, P, r, w = fit(V, name); W = (W0[r] * w[..., None]).sum(1); W = np.maximum(W, 0); W /= W.sum(1, keepdims=True); F, U = faces(E); return bake(pt(P), W), fold(W), F, U, E['uvs'].reshape(-1, 2).copy()
gg = lambda x, a, b: np.clip((x - a) / (b - a), 0, 1)
def comps(n, F):
    p = list(range(n))
    def f(x):
        while p[x] != x: p[x] = p[p[x]]; x = p[x]
        return x
    for q in F:
        for a in q[1:]: p[f(a)] = f(q[0])
    return np.array([f(i) for i in range(n)])
def cut(P, W, F, U, uv, planes, comp=None):
    me = D.meshes.new('q'); me.from_pydata(P.tolist(), [], F); bm = bmesh.new(); bm.from_mesh(me); bm.faces.ensure_lookup_table(); ul = bm.loops.layers.uv.new('u'); dl = bm.verts.layers.deform.new('d'); bm.verts.ensure_lookup_table()
    for i, v in enumerate(bm.verts):
        for b in np.nonzero(W[i] > .001)[0]: v[dl][int(b)] = float(W[i][b])
    for f, u in zip(bm.faces, U):
        for l, k in zip(f.loops, u): l[ul].uv = uv[k]
    for co, no, sel in planes:
        SE = lambda f: sel(f.calc_center_median(), sum((l[ul].uv for l in f.loops), Vector((0, 0))) / len(f.loops)); fs = [f for f in bm.faces if SE(f)]; ge = set(fs); [ge.update(f.verts, f.edges) for f in fs]; r = bmesh.ops.bisect_plane(bm, geom=list(ge), plane_co=co, plane_no=no, dist=.0005)
        kill = [f for f in bm.faces if SE(f) and (f.calc_center_median() - Vector(co)).dot(Vector(no)) > 0]; bmesh.ops.delete(bm, geom=kill, context='FACES')
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not v.link_faces], context='VERTS'); bm.verts.index_update(); P2 = np.array([v.co for v in bm.verts]); W2 = np.zeros((len(P2), len(BN)))
    for i, v in enumerate(bm.verts):
        for b, w in v[dl].items(): W2[i, b] = w
    F2, U2, uv2 = [], [], []
    for f in bm.faces:
        F2.append([v.index for v in f.verts]); u = []
        for l in f.loops: uv2.append(tuple(l[ul].uv)); u.append(len(uv2) - 1)
        U2.append(u)
    q = {}; mp = [q.setdefault((round(a, 5), round(b, 5)), len(q)) for a, b in uv2]; uv3 = np.array(list(q)); U2 = [[mp[k] for k in u] for u in U2]; bm.free(); return P2, W2 / W2.sum(1, keepdims=True), F2, U2, uv3
# --- 体 ---
B = bake(pt(V), W0); BW = fold(W0); BF, BU = faces(A); BN_ = normals(B, BF); buv = A['uvs'].reshape(-1, 2)
wr = {i: np.array(BN[ID['hand2' if i == 0 else 'hand']][2]) for i in (0, 1)}; el = {i: np.array(BN[ID[f'e{i}']][2]) for i in (0, 1)}
def seen(c):   # 服の 下に かくれる 所は つくらない
    if c[2] > h('neck01')[2] - .03 and abs(c[0]) < .11: return True
    i = 0 if c[0] > 0 else 1
    if abs(c[0]) > (.13 if FO else .17) and c[2] < el[i][2] - (.24 * (el[i][2] - wr[i][2]) if FO else .01): return True
    return c[1] < 0 and abs(c[0]) < .10 and c[2] > h('spine02')[2] - .03 and abs(c[0]) < .11
HW = sum(BW[:, ID[k]] for k in ID if k[0] == 'g' or k.startswith('hand'))   # 手と 指は 体の そばでも のこす
KP = [f[0] < 13380 and (HW[f].mean() > .5 or seen(B[f].mean(0))) for f in BF]
for _ in range(2):   # えりの きわが ギザギザに 欠けないよう、首・胸の 境目を 2周 広く のこす
    vs_ = {i for f, k in zip(BF, KP) if k and B[f].mean(0)[2] > h('spine02')[2] for i in f}; KP = [k or (f[0] < 13380 and B[f].mean(0)[2] > h('spine02')[2] and abs(B[f].mean(0)[0]) < .13 and any(i in vs_ for i in f)) for f, k in zip(BF, KP)]
SKC = (1, 1, 1)
if FO: KP = [k and not (abs(B[f].mean(0)[0]) > .108 and h('spine02')[2] < B[f].mean(0)[2] < h('neck01')[2] + .02 and HW[f].mean() < .1 and B[f].mean(0)[1] > -.10) for f, k in zip(BF, KP)]   # 肩の 上は 服の 下
if FO:   # 肌の色と、くぼみに 入る しわの 影
    LP, LN = np.zeros_like(B), np.zeros(len(B))
    for f in BF:
        if f[0] < 13380:
            for a, b in zip(f, f[1:] + f[:1]): LP[a] += B[b]; LP[b] += B[a]; LN[a] += 1; LN[b] += 1
    cv_ = ((LP / np.maximum(LN, 1)[:, None] - B) * BN_).sum(1); ok_ = (LN > 0) & (B[:, 2] > h('neck01')[2]); SKC = np.tile(FO['sk'], (len(B), 1)) * (1 - np.clip(cv_ * 420, 0, 1) * ok_ * min(.55, .42 * FO['age']))[:, None] * (1 - np.clip(cv_ * 420, 0, 1) * ok_ * .12 * FO['age'])[:, None] ** np.array([0, 1, 1.4])
put('skin', B, BF, BU, buv, BW, SKC, keep=KP)
if FO.get('ju'):   # えりの 中の 白い 肌着
    zj = h('neck01')[2] - .088; kj = [f[0] < 13380 and k and B[f].mean(0)[2] < h('neck01')[2] + .02 and abs(B[f].mean(0)[0]) < .022 + .30 * max(0, B[f].mean(0)[2] - zj + .15) and BN_[f].mean(0)[1] < -.05 and HW[f].mean() < .1 for f, k in zip(BF, KP)]; F, U = [f for f, a in zip(BF, kj) if a], [u for u, a in zip(BU, kj) if a]; nx, nz = -1.15 / math.hypot(1.15, 1), 1 / math.hypot(1.15, 1)
    P, W, F, U, uv = cut(B + BN_ * .0042, BW, F, U, buv, [((0, 0, zj), (nx, 0, nz), lambda c, u: c.x > 0), ((0, 0, zj), (-nx, 0, nz), lambda c, u: c.x <= 0)]); put('cloth', P, F, U, uv, W, (.70, .67, .60))
P, W, F, U, uv = proxy('eyes_high-poly'); cp = comps(len(P), F); q = np.bincount(cp); put('eye', P, F, U, uv, W, keep=[q[cp[f[0]]] == 276 for f in F])   # すきとおる 角膜の 玉は つかわず、つやは 材質で 出す
P, W, F, U, uv = proxy('eyebrows_eyebrow008'); BROW = (P.copy(), [tuple(f[:3]) for f in F] + [(f[0], f[2], f[3]) for f in F if len(f) > 3]); put('lash', P + [0, -.0006, 0], F, U, uv * [.5, 1], W, (.2, .17, .16))
P, W, F, U, uv = proxy('eyelashes_eyelashes02'); put('lash', P, F, U, uv * [.5, 1] + [.5, 0], W, (.5, .5, .5))
# --- 服：切って 着せる ---
HEM = hip[2] - .13
P, W, F, U, uv = proxy('outfit_mindfront_kimono'); cp = comps(len(P), F); ids, cn = np.unique(cp, return_counts=True); print('着物の 部品', [(c, P[cp == i].min(0).round(2), P[cp == i].max(0).round(2)) for i, c in zip(ids, cn)])
k_ = [cp[f[0]] == ids[cn.argmax()] for f in F]; F, U = [f for f, a in zip(F, k_) if a], [u for u, a in zip(U, k_) if a]   # 布の 帯は つかわず、綱を まく
pl = [((0, 0, HEM), (0, 0, -1), lambda c, u: True)]
P, W, F, U, uv = cut(P, W, F, U, uv, [(tuple(el[i] + (wr[i] - el[i]) * .38), tuple((wr[i] - el[i]) / np.linalg.norm(wr[i] - el[i])), (lambda s: (lambda c, u: c.x * s > 0 and u.x < .53 and .62 < u.y < .978))(1 if i == 0 else -1)) for i in (0, 1)] + pl)
def flare(P, Q, z1, z0, gap):   # Q（ズボン）より 外へ ひろげる
    P = P.copy(); c = np.array([0, Q[(Q[:, 2] > hip[2]) & (Q[:, 2] < hip[2] + .05)][:, 1].mean()])
    for z in np.arange(z0, z1, .02):
        q = Q[(Q[:, 2] > z - .07) & (Q[:, 2] < z + .03)]; k = (P[:, 2] >= z - (1 if z == z0 else 0)) & (P[:, 2] < z + .02); R = radius(q, c); a = np.arctan2(P[k, 1] - c[1], P[k, 0] - c[0]); r = np.hypot(P[k, 0], P[k, 1] - c[1]); rr = np.maximum(r, R(a) + gap(z) + .004 * np.sin(a * 11) * gg(z1 - z, 0, .15)); P[k, :2] = c + (P[k, :2] - c) * (rr / r)[:, None]
    return P
def skirt(v, W):   # すそは 4方向の ゆれる 骨へ
    W = W.copy(); legs = [ID[k] for k in ('l0', 'l1', 'k0', 'k1')]; s = W[:, legs].sum(1); W[:, legs] = 0; W[:, ID['body']] += s; g = gg(v[:, 2], hip[2] + .1, hip[2] - .04) * W[:, ID['body']]; a = np.arctan2(v[:, 0] / .2, v[:, 1] / .15); p = np.stack([np.clip(np.cos(a), 0, 1), np.clip(-np.cos(a), 0, 1), np.clip(np.sin(a), 0, 1), np.clip(-np.sin(a), 0, 1)], 1) ** 2; W[:, ID['body']] -= g; W[:, [ID['cb'], ID['cf'], ID['c0'], ID['c1']]] += p * g[:, None]; return W
print('衿の 絵の 場所', sorted({(round(float(uv[k][0]), 1), round(float(uv[k][1]), 1)) for f, u in zip(F, U) for a, k in zip(f, u) if P[a][1] < 0 and abs(P[a][0]) < .06 and P[a][2] > 1.2}))
cP, cW, cF, cU, cuv = P, W, F, U, uv
P, W, F, U, uv = proxy('outfit_male_worksuit01'); knee = h('lowerleg01.L')[2]
P, W, F, U, uv = cut(P, W, F, U, uv, [((0, 0, hip[2] + .09), (0, 0, 1), lambda c, u: True), ((0, 0, knee - .13), (0, 0, -1), lambda c, u: True)])
kb = [a for a in range(13380) if abs(B[a][0]) < .22 and B[a][2] < hip[2]]; kd = KDTree(len(kb)); [kd.insert(Vector(B[a]), i) for i, a in enumerate(kb)]; kd.balance(); ni = [kb[kd.find(Vector(p))[1]] for p in P]; q = gg(P[:, 2], knee + .0, knee - .06)[:, None]; P = P * (1 - q) + (B[ni] + BN_[ni] * .0005) * q
put('pant', P, F, U, uv, W)
P, W, F, U, uv = flare(cP, P, hip[2] + .07, HEM - .02, lambda z: .012 + .03 * gg(z, hip[2] + .07, HEM)), cW, cF, cU, cuv
if FO:   # 体が 服を つきぬけないように、近すぎる 布を 外へ 出す
    BV = BVHTree.FromPolygons(B.tolist(), [f for f in BF if f[0] < 13380]); P = P.copy(); gp = .012 if FO.get("ju") or WHO == "tetsu" else .009
    for _ in range(2):
        for i, p in enumerate(P):
            if p[2] < hip[2] + .1: continue
            q, n_, _, _ = BV.find_nearest(Vector(p)); n_ = np.array(n_); e = (p - np.array(q)) @ n_
            if -.05 < e < gp: P[i] = p + n_ * (gp - e)
put('coat', P, F, U, uv, skirt(P, W)); cv = P
# --- 脚絆・足袋：足の 形から ---
low = [f for f in BF if f[0] < 13380 and B[f].mean(0)[2] < knee - .02 and abs(B[f].mean(0)[0]) < .2]; idx = sorted(set(sum(low, []))); mp = {a: i for i, a in enumerate(idx)}; o = mesh_obj('ft', B[idx] + BN_[idx] * .0045, [[mp[a] for a in f] for f in low]); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary]); bm.to_mesh(o.data); bm.free()
m = o.modifiers.new('r', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = .0055; m = o.modifiers.new('s', 'SMOOTH'); m.factor = .5; m.iterations = 5; apply_mods(o); m = o.modifiers.new('d', 'DECIMATE'); m.ratio = 5200 / (len(o.data.polygons) * 2); apply_mods(o); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=(0, 0, knee - .068), plane_no=(0, 0, 1), clear_outer=True); bmesh.ops.triangulate(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); v, n, t = npmesh(o)
ank = h('foot.L')[2]; kd = KDTree(len(idx)); [kd.insert(Vector(B[a]), i) for i, a in enumerate(idx)]; kd.balance(); ni = [idx[kd.find(Vector(p))[1]] for p in v]; FW = BW[ni]
wrapz = gg(v[:, 2], ank + .05, ank + .07) * gg(v[:, 2], knee - .05, knee - .07); a = np.arctan2(v[:, 1] - .02, np.abs(v[:, 0]) - .1); ph = (v[:, 2] / .036 + a / TAU) % 1; v = v + n * (wrapz * (.002 + .0035 * ph))[:, None]; v[:, 2] = np.where(v[:, 2] < .012, v[:, 2] * .35 - .002, v[:, 2]); n = normals(v, t.tolist())
def tabi(v, n):
    c = np.tile([.020, .026, .048], (len(v), 1)); c = np.where((wrapz > .4)[:, None], np.array([.036, .045, .075]) * (.72 + .5 * ph)[:, None], c); c[(v[:, 2] < .013)] = [.05, .04, .032]; return c
arr('cloth', v, n, t, tabi(v, n), FW); FT = v; FWk = KDTree(len(v)); [FWk.insert(Vector(a), i) for i, a in enumerate(v)]; FWk.balance()
# --- 髪・はちまき ---
hv = B[[i for i in range(13380) if B[i][2] > h('head')[2] + .02 and abs(B[i][0]) < .12]]; P, W, F, U, uv = proxy('hair_short01'); zc = top - .066; hc = np.array([0, hv[:, 1].mean()])
k = (hv[:, 2] > zc - .012) & (hv[:, 2] < zc + .022); Rf = radius(hv[k], hc, 48, 1); band = np.array([(hc[0] + math.cos(a) * (Rf(a) + .0022), hc[1] + math.sin(a) * (Rf(a) + .0022), zc - math.sin(a) * .014) for a in np.linspace(0, TAU, 72)])
br = np.linalg.norm(band[:, :2] - hc, axis=1); at = np.arctan2(P[:, 1] - hc[1], P[:, 0] - hc[0]) % TAU; R = np.interp(at, np.linspace(0, TAU, 72), br); r = np.hypot(P[:, 0], P[:, 1] - hc[1]); zz = zc - np.sin(at) * .014; g = np.exp(-((P[:, 2] - zz) / .015) ** 4); lim = R - .003; k = np.where(r > lim, 1 + (lim / r - 1) * g, 1) if HAIR == 'band' else np.ones(len(P)); P[:, 0] *= k; P[:, 1] = hc[1] + (P[:, 1] - hc[1]) * k
SCALP = BVHTree.FromPolygons(B.tolist(), [f for f in BF if f[0] < 13380 and B[f].mean(0)[2] > h('head')[2] - .02 and abs(B[f].mean(0)[0]) < .12])
if HAIR != 'band':   # 結い髪：頭の 形に ぴったり なでつける
    for i, p in enumerate(P): q, n_, _, _ = SCALP.find_nearest(Vector(p)); P[i] = np.array(q) + np.array(n_) * .0045
put('hair', P, F, U, uv, W, tuple(HC))
# 毛束：つむじから 流れる 細い 束を 700本。先を 細くして 輪郭を くずす
def locks(n=1500):
    rg = np.random.default_rng(3); Nh = normals(P, F); ok = np.where((Nh[:, 2] > -.35) & (np.hypot(P[:, 0], P[:, 1] - hc[1]) > .004))[0]; tri = [f for f in F if all(i in set(ok) for i in f[:3])]; ar = np.array([np.linalg.norm(np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]])) for f in tri]); pick = rg.choice(len(tri), n * 3, p=ar / ar.sum()); zt = P[:, 2].max(); cr = np.array([.012, hc[1] + .045, zt - .012]); V, C, T, NN = [], [], [], []; m = 0
    for q in pick:
        if m >= n: break
        f = tri[q]; w = rg.dirichlet((1, 1, 1)); o = sum(P[f[k]] * w[k] for k in range(3)); nn = sum(Nh[f[k]] * w[k] for k in range(3)); nn /= np.linalg.norm(nn) + 1e-9
        out = np.array([o[0], o[1] - hc[1], (o[2] - (zt - .1)) * .8]); nn = nn if nn @ out > 0 else -nn
        up = o[2] > zc + .026
        if not up and (o[2] > zc - .022 or rg.random() < .35): continue
        fl = o - cr; fl += np.array([.35, -.25, 0]) * .05; fl -= nn * (fl @ nn); fl /= np.linalg.norm(fl) + 1e-9; fl += rg.normal(0, .28, 3); L = (rg.uniform(.024, .046) if up else rg.uniform(.012, .02)) * (1.25 if o[1] < hc[1] - .03 and up else 1); wd = rg.uniform(.0013, .0031) * (1 if up else .7); lift = (rg.uniform(.2, .7) * min(1, np.linalg.norm(o - cr) / .05)) if up else .1; sd = np.cross(nn, fl); sd /= np.linalg.norm(sd) + 1e-9; b = len(V); sh = rg.uniform(.55, 1.5); x = o - nn * .003; d = nn * lift + fl * .8; K = 4
        for i in range(K + 1):
            t = i / K; ww = wd * (1 - t ** 2.2) + .0002; rr = nn * .0016 * (1 - t)
            for sg, hh in ((-1, 0), (0, 1), (1, 0)): V.append(x + sd * sg * ww + rr * hh); NN.append(nn * .8 + sd * sg * .5 + d * .1); C.append(HC * sh * (.45 + .75 * t))
            if i < K:
                for j in range(2): e = b + i * 3 + j; T += [(e, e + 3, e + 4), (e, e + 4, e + 1)]
            d = d + np.array([0, 0, -.42]) - nn * .1 * (t < .5); x0 = x; x = x + d / np.linalg.norm(d) * L / K
            if up and x[2] < zc + .0165: x = np.array([*(x0[:2] + (x - x0)[:2] * .12 - nn[:2] * .0012), max(zc + .0135, min(x0[2], zc + .0165) - .0008)]); d = d * .3   # はちまきの 上の ふちで 止める
        m += 1
    V, NN = np.array(V), np.array(NN); NN /= np.linalg.norm(NN, axis=1, keepdims=True); arr('hair', V, NN, np.array(T), np.array(C), one('head'), np.tile([.35, .7], (len(V), 1)))
# まゆ：短い 毛を 1本ずつ（内がわは 上むき、外へ いくほど 横に ねる）
def brows(n=165):
    P, F = BROW; rg = np.random.default_rng(5); V, C, T, NN = [], [], [], []
    for s in (1, -1):
        Q = P[P[:, 0] * s > 0]; x0, x1 = np.abs(Q[:, 0]).min(), np.abs(Q[:, 0]).max(); fs = [f for f in F if all(P[i][0] * s > 0 for i in f)]; ar = np.array([np.linalg.norm(np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]])) for f in fs]); xs = np.linspace(x0, x1, 12); mid = [np.median(Q[np.argsort(np.abs(np.abs(Q[:, 0]) - x))[:8]], axis=0) for x in xs]
        for q in rg.choice(len(fs), n, p=ar / ar.sum()):
            f = fs[q]; w = rg.dirichlet((1, 1, 1)); o = sum(P[f[k]] * w[k] for k in range(3)); u = (abs(o[0]) - x0) / (x1 - x0); c = mid[int(round(u * 11))]; o = o.copy(); o[2] = c[2] + (o[2] - c[2]) * (.55 - .25 * u) + rg.normal(0, .0006); o[1] -= .0012
            a = 1.05 - 1.2 * u + rg.normal(0, .16); d = np.array([s * math.cos(a), .25 * u, math.sin(a)]); L = rg.uniform(.0055, .0085) * (1 - .25 * u); sd = np.array([-d[2], 0, d[0]]); wd = rg.uniform(.00032, .0005); b = len(V); co = (HC * 1.2 if FO else np.array([.15, .10, .075])) * rg.uniform(.7, 1.35)
            for i in range(3): t = i / 2; pt = o + d * L * t + np.array([0, -.0006 * t * (1 - t) * 4, 0]); V.extend([pt - sd * wd * (1 - t * .85), pt + sd * wd * (1 - t * .85)]); NN.extend([(s * .3 * u, -1, .2)] * 2); C.extend([co] * 2)
            for i in range(2): e = b + i * 2; T += [(e, e + 1, e + 3), (e, e + 3, e + 2)]
    V, NN = np.array(V), np.array(NN, float); NN /= np.linalg.norm(NN, axis=1, keepdims=True); arr('hair', V, NN, np.array(T), np.array(C), one('head'), np.tile([.35, .7], (len(V), 1)))
def strand(L, x, d, nn, wd, col, step):   # step(x, d, i) → つぎの (x, d, nn)
    V, NN, C, T = L; b = len(V); K = step.K
    for i in range(K + 1):
        t = i / K; sd = np.cross(nn, d); sd /= np.linalg.norm(sd) + 1e-9; ww = wd * (1 - t ** 3) * min(1, .35 + t * 3) + .0002
        for sg, hh in ((-1, 0), (0, 1), (1, 0)): V.append(x + sd * sg * ww + nn * .0012 * hh * (1 - t)); NN.append(nn * .8 + sd * sg * .55); C.append(col * (.6 + .5 * math.sin(t * math.pi)))
        if i < K:
            for j in range(2): e = b + i * 3 + j; T += [(e, e + 3, e + 4), (e, e + 4, e + 1)]
            x, d, nn = step(x, d, i)
def flush(L, bn='head'):
    V, NN, C, T = map(np.array, L); NN = NN / np.linalg.norm(NN, axis=1, keepdims=True); arr('hair', V, NN, T, C, one(bn), np.tile([.35, .7], (len(V), 1)))
def bunhair(n=1000):   # なでつけた 毛を まげの 根もとへ 流す
    rg = np.random.default_rng(3); L = [], [], [], []; r = FO['bun']; hz = np.array([0, hc[1], top - .095]); di = np.array([0, .97, .1 if FO.get('low') else .42] if HAIR == 'bun' else [0, .5, .9]); di /= np.linalg.norm(di); q, n_, _, _ = SCALP.ray_cast(Vector(hz + di * .3), Vector(-di)); root = np.array(q); bc_ = root + di * r * .72
    tri = [f for f in F if len(f) >= 3]; ar = np.array([np.linalg.norm(np.cross(P[f[1]] - P[f[0]], P[f[2]] - P[f[0]])) for f in tri])
    for f in [tri[i] for i in rg.choice(len(tri), n, p=ar / ar.sum())]:
        w = rg.dirichlet((1, 1, 1)); o = sum(P[f[k]] * w[k] for k in range(3)); q, n_, _, _ = SCALP.find_nearest(Vector(o)); n_ = np.array(n_); lf = rg.uniform(.0045, .0075); D_ = np.linalg.norm(root - o)
        if D_ < .012: continue
        ln = min(D_ * .95, rg.uniform(.05, .10))
        def go(x, d, i):
            t = root - x; t /= np.linalg.norm(t) + 1e-9; x = x + (t - n_ * 0) * ln / go.K; q, m_, _, _ = SCALP.find_nearest(Vector(x)); m_ = np.array(m_); return np.array(q) + m_ * lf, t - m_ * (t @ m_), m_
        go.K = 6; t = root - o; strand(L, np.array(q) + n_ * lf, t - n_ * (t @ n_), n_, rg.uniform(.0016, .0034), HC * rg.uniform(.6, 1.5), go)
    u = np.cross(di, [1, 0, 0]); u /= np.linalg.norm(u); v = np.cross(di, u); fl = .82
    on = lambda a, b: bc_ + r * (u * math.cos(a) * math.cos(b) + v * math.sin(a) * math.cos(b) + di * fl * math.sin(b))
    for _ in range(330):   # 丸く まいた 束
        a0, b0, sl, ln = rg.uniform(0, TAU), math.asin(rg.uniform(-.85, .97)), rg.normal(.22, .16), rg.uniform(.9, 1.9); lf = rg.uniform(.99, 1.05)
        def go(x, d, i): t = (i + 1) / go.K; p = on(a0 + ln * t, b0 + sl * t); e = on(a0 + ln * t + .05, b0 + sl * (t + .05)); m_ = (p - bc_) / np.linalg.norm(p - bc_); return bc_ + (p - bc_) * lf, e - p, m_
        go.K = 8; p = on(a0, b0); strand(L, bc_ + (p - bc_) * lf, on(a0 + .05, b0) - p, (p - bc_) / np.linalg.norm(p - bc_), r * rg.uniform(.07, .14), HC * rg.uniform(.55, 1.5), go)
    flush(L); blobq = blob('b', [(tuple(bc_), (r * .95, r * .95, r * .95))], .005, 1); m = blobq.modifiers.new('t', 'TRIANGULATE'); apply_mods(blobq); v_, n__, t_q = npmesh(blobq); arr('hair', v_, n__, t_q, np.tile(HC * .5, (len(v_), 1)), one('head'))
    return bc_, u, v, di, r
def beard(ln, n):   # あごひげ・口ひげ：下むきに 流れる 毛
    rg = np.random.default_rng(9); L = [], [], [], []; mz, my = MOUTH; fs = []
    for f in BF:
        c = B[f].mean(0)
        if f[0] >= 13380 or c[2] < h('neck01')[2] or abs(c[0]) > .075: continue
        nn = BN_[f].mean(0); jaw = c[2] < mz - .010 - .012 * math.exp(-(c[0] / .012) ** 2) * 0 and c[2] > mz - .075 and c[1] < my + .075 + .0 and nn[1] < .35 and nn[2] < .55 and (c[1] < my + .05 or c[2] < mz - .02); mus = abs(c[0]) < .030 and mz + .008 < c[2] < mz + .021 and nn[1] < -.3 and c[1] < my + .02
        if jaw or mus: fs.append((f, mus))
    ar = np.array([np.linalg.norm(np.cross(B[f[1]] - B[f[0]], B[f[2]] - B[f[0]])) * (2.2 if m else 1) for f, m in fs]); print('ひげの 面', len(fs))
    for i in rg.choice(len(fs), n, p=ar / ar.sum()):
        f, mus = fs[i]; w = rg.dirichlet((1, 1, 1)); o = sum(B[f[k]] * w[k] for k in range(3)); nn = sum(BN_[f[k]] * w[k] for k in range(3)); nn /= np.linalg.norm(nn); s = math.copysign(1, o[0]); mid = math.exp(-(o[0] / .035) ** 2); l = (min(ln, .022) if mus else ln * (.35 + .65 * mid)) * rg.uniform(.7, 1.15)
        d = np.array([s * .8, -.25, -.6]) if mus else np.array([-o[0] * 5 * (ln > .05), -.25, -1.]); d = d / np.linalg.norm(d) + nn * (.25 if mus else .45) + rg.normal(0, .13, 3)
        def go(x, d, i): return x + d / np.linalg.norm(d) * l / go.K, d + np.array([0, .05, -.35]), nn
        go.K = 5; fn = nn * .45 + np.array([0, -.8, .45]); fn /= np.linalg.norm(fn); nn = fn; strand(L, o - nn * .001, d, nn, rg.uniform(.0011, .0024) * (1.3 if ln > .05 else 1), HC * rg.uniform(.6, 1.45), go)
    flush(L)
if HAIR == 'band': locks(900 if FO else 1500)
else: BUN = bunhair()
brows(110 if FO.get('ju') else 165)
if 'beard' in FO: MB_ = [h(b['name']) for b in MB if b['name'].startswith('oris')]; MOUTH = (float(np.mean([p[2] for p in MB_])), float(np.min([p[1] for p in MB_]))); print('口', MOUTH, [(b['name'], h(b['name']).round(3)) for b in MB if b['name'].startswith('oris')]); beard(*FO['beard'])
def blobp(parts, vox, sm, tris, col, w):
    o = blob('k', parts, vox, sm); n = len(o.data.polygons) * 2
    if n > tris: m = o.modifiers.new('d', 'DECIMATE'); m.ratio = tris / n
    m = o.modifiers.new('t', 'TRIANGULATE'); apply_mods(o); v, n, t = npmesh(o); arr('cloth', v, n, t, np.tile(col, (len(v), 1)), one(w))
if HAIR == 'band':
    V_, F_ = [], []
    for i, p in enumerate(band):
        a = i / 71 * TAU; d = np.array([math.cos(a), math.sin(a), 0])
        for j, (u, w) in enumerate(((-.003, -.0145), (.0006, -.009), (.0013, -.003), (.0008, .004), (.0011, .010), (-.003, .0150))): V_.append(p + d * (u + .0011 * math.sin(a * 9 + j * 1.7) + .0008 * math.sin(a * 23 + j * 4)) + np.array([0, 0, w]))
        if i:
            for j in range(5): q = (i - 1) * 6 + j; F_.append((q, q + 6, q + 7, q + 1))
    WH = np.array([.62, .57, .47]); V_ = np.array(V_); t = np.array([x for f in F_ for x in ((f[0], f[1], f[2]), (f[0], f[2], f[3]))]); arr('cloth', V_, normals(V_, t.tolist()), t, np.tile(WH, (len(V_), 1)), one('head')); by = band[:, 1].max(); bz = band[band[:, 1].argmax(), 2]
    blobp([((0, by + .006, bz), (.012, .01, .011)), ((.013, by + .003, bz + .002), (.009, .006, .008)), ((-.013, by + .003, bz), (.009, .006, .008))], .003, 2, 220, WH, 'head')
    for s, ln in ((1, .115), (-1, .15)):
        V_, F_ = [], []
        for i in range(12):
            u = i / 11; cx, cy, cz = s * (.008 + .028 * u ** .7), by + .007 + .012 * math.sin(u * 5 + s), bz - .003 - ln * u
            for j in range(4): k = (j - 1.5) / 1.5; V_.append((cx + k * .013 * (.6 + .5 * u), cy + .003 * math.sin(k * 3 + u * 7 * s), cz))
            if i:
                for j in range(3): q = (i - 1) * 4 + j; F_ += [(q, q + 1, q + 5), (q, q + 5, q + 4)]
        V_ = np.array(V_); arr('cloth', V_, normals(V_, F_), np.array(F_), np.tile(WH, (len(V_), 1)), one('ht'))
# --- 帯の 綱・腰の 束 ---
def tubemesh(P, r, sides=8, strands=3, amp=.26):
    P = np.array(P, float); T_ = np.gradient(P, axis=0); T_ /= np.linalg.norm(T_, axis=1)[:, None] + 1e-9; s = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); up = np.array([.13, .2, 1.]); a = np.cross(T_[0], up); a /= np.linalg.norm(a); V, F = [], []
    for i in range(len(P)):
        a = a - T_[i] * a.dot(T_[i]); a /= np.linalg.norm(a) + 1e-9; b = np.cross(T_[i], a)
        for j in range(sides): t = j / sides * TAU; V.append(P[i] + (a * math.cos(t) + b * math.sin(t)) * r * (1 + amp * (abs(math.cos((t * strands / 2) - s[i] / .0135 * 1.15)) - .6)))
        if i:
            for j in range(sides): q, w = (i - 1) * sides + j, (i - 1) * sides + (j + 1) % sides; F += [(q, w, w + sides), (q, w + sides, q + sides)]
    V = np.array(V); F = np.array(F); arr('rope', V, normals(V, F.tolist()), F, np.array([.40, .285, .15]) * (.75 + .5 * rng.random((len(V), 1))), RW)
RZ = hip[2] + .105; RW = one('body'); L_ = []; k = (np.abs(cv[:, 2] - RZ) < .04) & (np.abs(cv[:, 0]) < .2); bc = np.array([0, cv[k][:, 1].mean()]); RB = radius(cv[k], bc)
for lp in range(3):
    for a in np.linspace(0, TAU, 60)[:-1]: d = np.array([math.cos(a), math.sin(a)]); z = RZ + .024 - (lp + a / TAU) * .022 + .004 * math.sin(a * 2 + lp); r = float(RB(a)) + .009 + .001 * math.sin(a * 5 + lp * 2); L_.append((bc[0] + d[0] * r, bc[1] + d[1] * r, z))
tubemesh(L_, .0115); kx = L_[44][0]
if FO.get('pin'): RW_ = RW; RW = one('head'); c_, u_, v_, d_, r_ = BUN; tubemesh([c_ + (v_ * .93 + u_ * .36) * t for t in np.linspace(-.075, .075, 9)], .0026, 6, 2, .05); RW = RW_
def coil(c, ax, r1, r2, k, th, m=34):
    ax = Vector(ax).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u); return [np.array(Vector(c) + u * (r1 + math.sin(i / m * 2.3) * .01) * math.cos(i / m * TAU) + w * (r2 + math.sin(i / m * 2.3) * .014) * math.sin(i / m * TAU) + ax * (i / m - k / 2) * th * 1.35) for i in range(k * m)]
RW = lambda v: FW[[FWk.find(Vector(p))[1] for p in v]]
for sg in (1, -1):   # 脚絆の 結びひも
    for z in (knee - .083, knee - .092, ank + .058):
        q = FT[(FT[:, 0] * sg > 0) & (np.abs(FT[:, 2] - z) < .014)]; c = q.mean(0); R = radius(q, c, 40, 1); tubemesh([(c[0] + math.cos(a) * (R(a) + .001), c[1] + math.sin(a) * (R(a) + .001), z + .003 * math.sin(a + sg)) for a in np.linspace(0, TAU, 34)], .0034, 5, 2)
k = (np.abs(cv[:, 2] - RZ + .08) < .04) & (np.abs(cv[:, 0]) < .23) & (np.abs(cv[:, 1]) < .08); hx = -(np.abs(cv[k][:, 0]).max() + .018); RW = one('c1'); tubemesh(coil((hx, .03, RZ - .085), (1, .12, .12), .08, .11, 4, .013), .0105)
# --- まとめる ---
def pack(v, n, c, k, si, sw, f, uv):
    s = float(np.abs(v).max()); q = lambda a, m, t: np.clip(np.round(a * m), -m if t[0] == 'i' else 0, m).astype(t).tobytes(); w = np.round(sw / sw.sum(1, keepdims=True) * 255).astype(int); w[:, 0] += 255 - w.sum(1); p = [q(v / s, 32767, 'i2'), f.astype('u2').tobytes()]; p[1] += b'\0' * (-(len(p[0]) + len(p[1])) % 4)
    p += [q(n, 127, 'i1'), q(np.sqrt(np.clip(c, 0, 1)), 255, 'u1'), q(k, 255, 'u1'), si.astype('u1').tobytes(), w.clip(0, 255).astype('u1').tobytes()]; b = b''.join(p); b += b'\0' * (-len(b) % 4); h = dict(n=len(v), f=len(f), s=round(s, 5), u=len(b)); b += q(uv % 1.0000001, 65535, 'u2'); return b, h
blobs, H, off = [], {}, 0
for k, L in PART.items():
    o = 0; Z = [[] for _ in range(8)]
    for t in L:
        for i in range(8): Z[i].append(t[i] + (o if i == 6 else 0))
        o += len(t[0])
    b, hh = pack(*[np.concatenate(z) for z in Z]); hh['o'] = off; off += len(b); blobs.append(b); H[k] = hh; print('==', k, hh['n'], hh['f'])
g = lambda p: [round(float(p[0]), 4), round(float(p[2]), 4), round(float(-p[1]), 4)]
H['bones'] = [[b[0], b[1], *g(b[2])] for b in BN]; ax = {}
for i, S in ((0, '.L'), (1, '.R')):   # 指を まげる 軸（親ゆびは 人さし指の 付け根へ 向かう）
    c, a1, a4, w_ = h('finger3-1' + S), h('finger2-1' + S), h('finger5-1' + S), h('wrist' + S); pn = np.cross(a1 - w_, a4 - w_) * (1 if i == 0 else -1)
    for f in range(1, 6): d = t_(f'finger{f}-3{S}') - h(f'finger{f}-1{S}'); x = np.cross(d, pn) if f > 1 else np.cross(d, c + (c - w_) * .1 - pn / np.linalg.norm(pn) * -.02 - h('finger1-1' + S)); x /= np.linalg.norm(x); ax[f'g{i}{f}'] = g(x)
H['ax'] = ax; H['dim'] = dict(hip=round(float(BN[ID['l0']][2][2]), 4), knee=round(float(BN[ID['k0']][2][2]), 4), ank=round(float(BN[ID['f0']][2][2]), 4), hx=round(float(BN[ID['l0']][2][0]), 4), top=round(float(top), 4), hem=round(float(HEM), 4)); print(H['dim'], [b[0] + str(b[2:]) for b in H['bones'] if b[0][0] != 'g'], ax)
j = json.dumps(H, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(out + '/' + (WHO if FO else 'hero') + '.bin', 'wb').write(len(j).to_bytes(4, 'little') + j + b''.join(blobs)); print('KB', off >> 10)
