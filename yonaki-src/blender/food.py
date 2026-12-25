# どんぶり・麺・具・道具（動く物）。 S=… python food.py [view] → S/food.blend・S/items.glb
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; CUR['g'] = 'item'
for i in range(4): mat(f'bowl{i}', ct=f'bowl{i}', ro=(1, 0), dirt=0, coat=.5)
mat('noodle', tint=(.80, .575, .255), ro=(1, .30), dirt=0, sss=1); mat('chashu', ct='chashu', dirt=0, ro=(1, 0)); mat('chaedge', tint=(.155, .058, .026), ro=(1, .30), dirt=0); mat('egg', ct='egg', dirt=0); mat('eggw', tint=(.60, .39, .20), ro=(1, .30), dirt=0); mat('menma', tint=(.52, .315, .115), ro=(1, .32), dirt=0); mat('negi', tint=(1, 1, 1), ro=(1, .30), dirt=0); mat('naruto', ct='naruto', ro=(1, .34), dirt=0); mat('naruw', tint=(.80, .765, .70), ro=(1, .36), dirt=0); mat('nori', ct='nori', ro=(1, .48), dirt=0); mat('moyashi', tint=(.80, .755, .60), ro=(1, .24), dirt=0); mat('corn', tint=(.86, .55, .06), ro=(1, .24), dirt=0); mat('butter', tint=(.88, .74, .34), ro=(1, .26), dirt=0); mat('kiku', tint=(.055, .034, .028), ro=(1, .28), dirt=0); mat('beni', tint=(.60, .045, .05), ro=(1, .26), dirt=0)
mat('steel', ct='steel', sc=.5, ro=(1, 0), me=1, dirt=0); mat('mesh', ct='tebo', sc=1, ro=(1, .35), me=1, dirt=0); mat('wood', tex='oak_veneer_01', sc=.5, tint=(.80, .62, .44), ro=(1, .05), dirt=0, gr='v'); mat('dwood', tex='fine_grained_wood', sc=.5, tint=(1.1, .9, .75), dirt=0, gr='v'); mat('glass', tint=(.9, .95, 1), ro=(0, .03), alpha=2, thick=1, dirt=0); mat('renge', tint=(.80, .76, .68), ro=(1, .12), dirt=0, coat=.4); mat('note', ct='note', ro=(1, .75), dirt=0); mat('coin', tint=(.62, .60, .55), ro=(1, .30), me=1, dirt=0); mat('coing', tint=(.62, .44, .18), ro=(1, .30), me=1, dirt=0); mat('bone', tint=(.62, .48, .34), ro=(1, .40), dirt=0); mat('veg', tint=(.62, .60, .40), ro=(1, .34), dirt=0); mat('towel', tex='waffle_pique_cotton', sc=.35, tint=(.62, .95, 2.2), ro=(1, 0), dirt=0); mat('tray', tint=(.03, .028, .026), ro=(1, .40), dirt=0); mat('red', tint=(.42, .035, .03), ro=(1, .3), dirt=0)
for i in range(4): mat(f'ticket{i}', ct=f'ticket{i}', ro=(1, .8), dirt=0)
BOWL = [(0, .012), (.030, .012), (.032, .000), (.036, .000), (.038, .014), (.060, .024), (.082, .045), (.0955, .070), (.1005, .083), (.1022, .0845), (.1005, .0855), (.0985, .083), (.093, .069), (.079, .046), (.057, .028), (.030, .0195), (0, .0185)]
IT = {}
def item(n):   # いま作った物を 1つの名前に まとめる
    L = OBJ[item.k:]; item.k = len(OBJ); IT[n] = L; return L
item.k = 0
def tubes(m, L, r, seg=5, col=None, caps=True):   # たくさんの 細い管を 1つの面に
    V, F, U, C = [], [], [], []
    for qi, P in enumerate(L):
        P = np.array(P, float); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1)[:, None] + 1e-12; a = np.cross(T[0], [.31, .17, .93]); a /= np.linalg.norm(a) + 1e-12; b0 = len(V); th = np.arange(seg) / seg * TAU; rr = r if np.ndim(r) == 0 else r[qi]
        for i in range(len(P)):
            a = a - T[i] * a.dot(T[i]); a /= np.linalg.norm(a) + 1e-12; b = np.cross(T[i], a); k = 1 if not caps or 0 < i < len(P) - 1 else .55
            for t in th: V.append(P[i] + rr * k * (math.cos(t) * a + math.sin(t) * b))
            if i:
                for j in range(seg): F.append([b0 + (i - 1) * seg + j, b0 + (i - 1) * seg + (j + 1) % seg, b0 + i * seg + (j + 1) % seg, b0 + i * seg + j]); U.append([(0, 0)] * 4)
        if caps: F += [[b0 + j for j in range(seg)][::-1], [b0 + (len(P) - 1) * seg + j for j in range(seg)]]; U += [[(0, 0)] * seg] * 2
    return add('t', V, F, m, U)
def noodle_mass(n, R, z0, dome, wav=.0022, seg=26, seed=1, fold=3):   # 折りたたんだ 麺線：向きのそろった束が 重なる
    g = np.random.default_rng(seed); L = []
    for q in range(n):
        k = q % fold; an = {0: .25, 1: 1.05, 2: -.55, 3: 1.8}[k % 4] + g.normal(0, .10); d = np.array([math.cos(an), math.sin(an)]); p = np.array([-d[1], d[0]]); off = g.uniform(-.9, .9) * R; hl = math.sqrt(max(R * R - off * off, 1e-6)) * g.uniform(.82, .99); t = np.linspace(-1, 1, seg); ph = g.random(3) * 6; lv = (k + g.random()) / fold
        xy = d * (t * hl)[:, None] + p * (off * (1 - .22 * t ** 2) + wav * np.sin(t * hl / .0062 + ph[0]) + .006 * np.sin(t * 2.2 + ph[1]))[:, None]; r2 = (xy ** 2).sum(1) / R / R; z = z0 + dome * (1 - r2) * (.35 + .65 * lv) + wav * .8 * np.sin(t * hl / .0058 + ph[2]) - .011 * np.abs(t) ** 6; L.append(np.c_[xy, z])
    return L
# --- どんぶり（4つ）
for i in range(4): lathe(f'bowl{i}', BOWL, seg=72, uv01=True); item(f'bowl{i}')
tubes('noodle', noodle_mass(105, .084, .056, .017), .00125); item('nd_bowl')
tubes('noodle', noodle_mass(44, .062, .030, .012, seed=5) + noodle_mass(24, .045, .030, .008, seed=8), .00125); item('nd_left')   # 食べかけ
g = np.random.default_rng(3); L = []
for q in range(46):   # 生の麺の 玉
    c = g.normal(0, .012, 3) * [1.3, 1, .4]; ax = g.normal(0, .35, 2); r = g.uniform(.018, .042); t = np.linspace(0, TAU * g.uniform(.7, 1.3), 24) + g.random() * 6; L.append(np.c_[c[0] + 1.35 * r * np.cos(t), c[1] + r * np.sin(t), .020 + c[2] + r * .35 * (ax[0] * np.cos(t) + ax[1] * np.sin(t)) + .0015 * np.sin(t * 9)])
tubes('noodle', L, .0012); item('nd_raw')
L = []
for q in range(60): t = np.linspace(0, TAU * g.uniform(.6, 1.2), 22) + g.random() * 6; r = g.uniform(.012, .056); L.append(np.c_[r * np.cos(t) * (1 + .1 * np.sin(3 * t)), r * np.sin(t), -.105 + g.uniform(0, .038) + .004 * np.sin(t * 4 + q)])
tubes('noodle', L, .00125); item('nd_tebo')   # ざるの中
L = [np.c_[(g.normal(0, .0045) + .0016 * np.sin(np.linspace(0, 1, 22) * 26 + g.random() * 6)), (g.normal(0, .0045) + .0016 * np.sin(np.linspace(0, 1, 22) * 24 + g.random() * 6)), -np.linspace(0, g.uniform(.10, .15), 22)] for _ in range(16)]; tubes('noodle', L, .00125); item('nd_lift')   # はしで 持ちあげた麺
# --- 具（どんぶりの中の 決まった場所へ）
def slab_(m, me_, r, th, loc, tilt, rz, irr=.05, seed=0, sy=1.):   # 切り口に絵、横に 別の色
    g = np.random.default_rng(seed); n = 48; a = np.linspace(0, TAU, n + 1)[:-1]; rad = r * (1 + irr * np.sin(a * 2 + g.random() * 6) + irr * .6 * np.sin(a * 3 + g.random() * 6) + irr * .3 * np.sin(a * 7 + g.random() * 6)); M_ = Matrix.Translation(loc) @ Euler((tilt[0], tilt[1], rz)).to_matrix().to_4x4()
    V, F, U = [], [], []; K = 7
    for s in (1, -1):
        b0 = len(V)
        for k in range(K + 1):
            f = k / K; [V.append((rad[i] * f * math.cos(a[i]), sy * rad[i] * f * math.sin(a[i]), s * th / 2 * (1 - .5 * f ** 8) + .0009 * math.sin(a[i] * 2 + f * 4 + seed) * f + .002 * f * f * math.cos(a[i] + seed))) for i in range(n)]
        for k in range(K):
            for i in range(n):
                q = [b0 + k * n + i, b0 + (k + 1) * n + i, b0 + (k + 1) * n + (i + 1) % n, b0 + k * n + (i + 1) % n]; q = q if s > 0 else q[::-1]; F.append(q); U.append([(.5 + .5 * ((v - b0) // n) / K * math.cos(a[(v - b0) % n]), .5 + .5 * ((v - b0) // n) / K * math.sin(a[(v - b0) % n])) for v in q])
    with at(): at.st[-1] = M_; add('s', V, F, m, U); at.st[-1] = M_; b1 = (K + 1) * n; add('e', V, [[K * n + i, b1 + K * n + i, b1 + K * n + (i + 1) % n, K * n + (i + 1) % n] for i in range(n)], me_, [[(0, 0)] * 4] * n)
Z = .0705   # 汁の 高さ
for i, (x, y, z, tx, ty) in enumerate(((-.040, -.032, .0045, .13, -.12), (-.052, .002, .0085, .16, -.17), (-.018, -.054, .0095, .26, -.05), (-.047, .036, .011, -.12, -.24))): slab_('chashu', 'chaedge', .0355, .0062, (x, y, Z + z), (tx, ty), i * 1.3, seed=i, sy=.92); item(f'chashu_{i+1}')
def half_egg(x, y, rz, tilt, seed):   # 味玉：半分
    with at((x, y, Z + .0052), rz, rx=tilt[0], ry=tilt[1]):
        a = np.linspace(0, TAU, 41); el = lambda t: (.0215 * (1 + .10 * np.cos(t)), .0165); V, F, U = [], [], []; n = 40
        for k in range(9): f = k / 8; [V.append((el(t)[0] * f * math.cos(t), el(t)[1] * f * math.sin(t), .0008 * math.sin(f * 3) * (1 if f < .6 else 0))) for t in a[:-1]]
        for k in range(8):
            for i in range(n): q = [k * n + i, (k + 1) * n + i, (k + 1) * n + (i + 1) % n, k * n + (i + 1) % n]; F.append(q); U.append([(.5 + .5 * (v // n) / 8 * math.cos(a[v % n]), .5 + .5 * (v // n) / 8 * math.sin(a[v % n])) for v in q])
        add('egg', V, F, 'egg', U); P = np.array([[(el(t)[0] * math.cos(p) * math.cos(t), el(t)[1] * math.cos(p) * math.sin(t), -.0165 * math.sin(p)) for t in a] for p in np.linspace(0, math.pi / 2, 10)]); grid(P, np.zeros((*P.shape[:2], 2)), 'eggw')
half_egg(.045, -.038, .6, (.10, .10), 0); item('egg_1'); half_egg(.066, -.004, 1.5, (-.05, -.16), 1); item('egg_2')
g = np.random.default_rng(12)
def menma(k, x, y, z, rz):
    with at((x, y, z), rz, rx=g.normal(0, .12), ry=g.normal(0, .08)):
        L_, w, h = g.uniform(.036, .047), g.uniform(.0085, .011), .0042; n = 12; P = []
        for i in range(n + 1):
            t = i / n - .5; b = .005 * (1 - 4 * t * t) * g.uniform(.95, 1.05); q = 1 - .4 * abs(2 * t) ** 8; P.append([(t * L_, sy * w / 2 * q, b + sz * h / 2 * q) for sy, sz in ((-1, -.7), (-.8, -1), (.8, -1), (1, -.7), (1, .7), (.8, 1), (0, .86), (-.8, 1), (-1, .7), (-1, -.7))])
        o = grid(np.array(P), np.zeros((n + 1, 10, 2)), 'menma'); add('c', [P[0][i] for i in range(9)] + [P[-1][i] for i in range(9)], [list(range(9)), list(range(9, 18))[::-1]], 'menma', [[(0, 0)] * 9] * 2)
for lv, idx in ((1, 3), (2, 3), (3, 5)):
    for i in range(idx): k = (0, 3, 6)[lv - 1] + i; menma(k, .012 + .0085 * (k % 6) - .012, .046 + g.normal(0, .003) + (.0 if k < 6 else -.004), Z + .005 + .0045 * (k % 2) + .006 * (k // 6), 1.35 + g.normal(0, .16))
    item(f'menma_{lv}')
def negi(n, cx, cy, sp, z, seed, dome=.006):   # 小口ねぎ
    g = np.random.default_rng(seed); V, F, C = [], [], []
    for _ in range(n):
        r = g.uniform(.0026, .0050); h = g.uniform(.0018, .0036); p = np.array([cx, cy]) + g.normal(0, sp, 2); d2 = ((p - [cx, cy]) ** 2).sum() / sp ** 2; R = np.array(Euler((g.normal(0, .55), g.normal(0, .55), g.random() * 6)).to_matrix()); o = np.array([*p, z + dome * math.exp(-d2 * .5) * g.random() + .002]); m = 10; b = len(V); gr = np.array([(.13, .30, .045), (.25, .43, .10), (.52, .62, .26), (.74, .77, .52)][g.choice(4, p=(.3, .34, .22, .14))])
        for rr, zz in ((r, -h / 2), (r, h / 2), (r * .68, h / 2), (r * .66, -h / 2)): [V.append(o + R @ np.array([rr * math.cos(t), rr * .92 * math.sin(t), zz])) for t in np.arange(m) / m * TAU]; C += [gr if rr == r else gr * .45 + np.array([.42, .44, .28])] * m
        for k in range(4): F += [[b + k * m + i, b + k * m + (i + 1) % m, b + (k + 1) % 4 * m + (i + 1) % m, b + (k + 1) % 4 * m + i] for i in range(m)]
    o = add('negi', V, F, 'negi', [[(0, 0)] * 4] * len(F)); c = o.data.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[np.array(C), np.ones(len(C))].astype(np.float32).ravel()); return o
negi(38, .020, .008, .0125, Z + .002, 1); item('negi_1'); negi(42, .014, .004, .017, Z + .003, 2); item('negi_2'); negi(80, .012, .008, .020, Z + .006, 3, .012); item('negi_3')
def nori(x, y, rz, k):
    with at((x, y, Z + .028), rz, rx=-.30): u = np.linspace(-1, 1, 14); v = np.linspace(-1, 1, 14); U, V = np.meshgrid(u, v); P = np.stack([U * .030, .004 * np.sin(U * 2 + k) + .0012 * np.sin(U * 7 + V * 5) + .005 * V * V * (V > 0), V * .038], -1); grid(P, np.stack([U * .5 + .5, V * .5 + .5], -1), 'nori')
nori(-.006, .072, .06, 0); item('nori_1'); nori(.030, .066, -.40, 2); item('nori_2'); nori(.056, .046, -.82, 4); item('nori_3')
def naru(x, y, z, k):
    n = 56; a = np.arange(n) / n * TAU; rad = .0165 * (1 + .055 * np.cos(a * 14))
    with at((x, y, z), k, rx=.12, ry=-.10): add('n', [(0, 0, .0022)] + [(r * math.cos(t), r * math.sin(t), .002) for r, t in zip(rad, a)] + [(r * math.cos(t), r * math.sin(t), -.002) for r, t in zip(rad, a)], [[0, 1 + i, 1 + (i + 1) % n] for i in range(n)], 'naruto', [[(.5, .5), (.5 + .5 * math.cos(a[i]), .5 + .5 * math.sin(a[i])), (.5 + .5 * math.cos(a[(i + 1) % n]), .5 + .5 * math.sin(a[(i + 1) % n]))] for i in range(n)]); add('n', [(r * math.cos(t), r * math.sin(t), z_) for z_ in (.002, -.002) for r, t in zip(rad, a)], [[i, n + i, n + (i + 1) % n, (i + 1) % n] for i in range(n)], 'naruw', [[(0, 0)] * 4] * n)
naru(.050, .024, Z + .0075, 0); item('naruto_1'); naru(.062, .010, Z + .0085, 1); item('naruto_2')
def moyashi(n, cx, cy, sp, z, dome, seed):
    g = np.random.default_rng(seed); L, r = [], []
    for _ in range(n): L_ = g.uniform(.030, .046); a = g.random() * TAU; p = np.array([cx, cy]) + g.normal(0, sp, 2); b = g.uniform(-1.2, 1.2); t = np.linspace(-.5, .5, 9); an = a + b * t; q = np.cumsum(np.c_[np.cos(an), np.sin(an), g.normal(0, .16) + .25 * t * g.normal()] * L_ / 9, 0); q -= q.mean(0); d2 = ((p - [cx, cy]) ** 2).sum() / sp ** 2; L.append(q + [*p, z + dome * math.exp(-d2 * .6) * g.random() + .003]); r.append(np.linspace(.0019, .0013, 1)[0] * g.uniform(.85, 1.15))
    tubes('moyashi', L, r, 6); g2 = np.random.default_rng(seed + 1)
    for q in L[::1]:
        if g2.random() < .7: lathe('corn' if False else 'moyashi', [(0, -.003), (.0022, -.0018), (.0026, .0006), (.0014, .0026), (0, .003)], q[0], 8)
moyashi(18, .004, .026, .016, Z + .002, .012, 21); item('moyashi_1'); moyashi(22, .002, .022, .020, Z + .004, .018, 22); item('moyashi_2'); moyashi(36, .0, .020, .023, Z + .010, .028, 23); item('moyashi_3')
def corn(n, cx, cy, sp, z, dome, seed):
    g = np.random.default_rng(seed)
    for _ in range(n): p = np.array([cx, cy]) + g.normal(0, sp, 2); d2 = ((p - [cx, cy]) ** 2).sum() / sp ** 2; s = g.uniform(.85, 1.15); o = lathe('corn', [(0, -.0036), (.0020, -.0032), (.0040, .0004), (.0041, .0024), (.0024, .0042), (0, .0044)], seg=9, sx=1, sy=.75); o.matrix_world = at.st[-1] @ Matrix.Translation((*p, z + dome * math.exp(-d2 * .6) * g.random() + .003)) @ Euler(g.normal(0, 1.2, 3)).to_matrix().to_4x4() @ Matrix.Scale(s, 4)
corn(26, .044, -.018, .011, Z, .008, 31); item('corn_1'); corn(28, .040, -.020, .014, Z + .003, .010, 32); item('corn_2')
box('butter', -.011, -.009, 0, .011, .009, .009, bev=.0018); OBJ[-1].matrix_world = Matrix.Translation((.012, -.012, Z + .012)) @ Euler((.12, -.08, .5)).to_matrix().to_4x4(); item('butter_1')
def strips(m, n, cx, cy, sp, z, dome, seed, r=.0011, ln=(.016, .026)):
    g = np.random.default_rng(seed); L = []
    for _ in range(n): a = g.random() * TAU; l = g.uniform(*ln); t = np.linspace(-.5, .5, 8); p = np.array([cx, cy]) + g.normal(0, sp, 2); d2 = ((p - [cx, cy]) ** 2).sum() / sp ** 2; b = g.uniform(-2, 2); q = np.c_[np.cos(a + b * t) * t * l, np.sin(a + b * t) * t * l, .003 * np.sin(t * 5 + g.random() * 6)]; L.append(q + [*p, z + dome * math.exp(-d2 * .6) * g.random() + .002])
    tubes(m, L, r, 5)
strips('kiku', 24, -.004, .050, .0115, Z + .001, .008, 41); item('kiku_1'); strips('kiku', 26, -.006, .048, .014, Z + .004, .010, 42); item('kiku_2'); strips('beni', 20, .054, -.028, .0075, Z + .002, .008, 43, .0010, (.010, .018)); item('beni_1'); strips('beni', 22, .052, -.028, .010, Z + .004, .009, 44, .0010, (.010, .018)); item('beni_2')
# --- 入れものの 山（具材入れ .222×.169、底から）
def pile(n, f): f(); item('p_' + n)
def pch():   # ねかせて ずらして かさねる（切り口が 上から 見える）
    for r in range(3):
        for i in range(9): slab_('chashu', 'chaedge', .034, .0062, (-.088 + .0205 * i, (-.050, 0, .050)[r] + rnd.uniform(-.004, .004), .022 + .010 * (r == 1) + rnd.uniform(-.002, .002)), (rnd.uniform(-.08, .08), -.36 + rnd.uniform(-.07, .07)), rnd.uniform(0, 6), seed=50 + i + r * 9)
def peg():
    for i in range(15): lathe('eggw', [(.0165 * math.cos(p), .0215 * math.sin(p)) for p in np.linspace(-math.pi / 2, math.pi / 2, 14)], (-.08 + .042 * (i % 5) + rnd.uniform(-.003, .003), -.05 + .042 * (i // 5) + rnd.uniform(-.003, .003), .022), 24); OBJ[-1].rotation_euler = (0, 0, 0)
def pme():
    global g
    for i in range(170): menma(i, rnd.uniform(-.092, .092), rnd.uniform(-.066, .066), rnd.uniform(.008, .046), rnd.uniform(-.5, .5) + (0 if i % 3 else 1.5))
def scat(fn, k=9):
    def f():
        for i in range(k): fn((i % 3 - 1) * .056, (i // 3 - 1) * .042, 60 + i)
    return f
pile('chashu', pch); pile('egg', peg); pile('menma', pme); pile('negi', scat(lambda x, y, s: negi(135, x, y, .023, .032, s, .014))); pile('moyashi', scat(lambda x, y, s: moyashi(44, x, y, .020, .026, .018, s))); pile('corn', scat(lambda x, y, s: corn(60, x, y, .021, .028, .014, s))); pile('kiku', scat(lambda x, y, s: strips('kiku', 110, x, y, .019, .026, .014, s))); pile('beni', scat(lambda x, y, s: strips('beni', 150, x, y, .019, .026, .014, s, .0010, (.012, .022))))
def pno():
    for i in range(26): z = .012 + i * .0014; u = np.linspace(-1, 1, 8); U, V = np.meshgrid(u, u); P = np.stack([U * .038 + rnd.uniform(-.002, .002), V * .046 + rnd.uniform(-.002, .002), z + .0010 * np.sin(U * 3 + i) + .0012 * np.sin(V * 2 + i * 2)], -1); grid(P, np.stack([U * .5 + .5, V * .5 + .5], -1), 'nori')
def pna():
    for i in range(20): naru(-.075 + .037 * (i % 5) + rnd.uniform(-.004, .004), -.05 + .034 * (i // 5) + rnd.uniform(-.004, .004), .022 + rnd.uniform(0, .014), rnd.random() * 6)
def pbu():
    for i in range(16): box('butter', -.011, -.009, 0, .011, .009, .009, bev=.0018); OBJ[-1].matrix_world = Matrix.Translation((-.07 + .036 * (i % 5), -.045 + .032 * (i // 5), .020 + rnd.uniform(0, .006))) @ Euler((rnd.uniform(-.1, .1), 0, rnd.uniform(-.5, .5))).to_matrix().to_4x4()
pile('nori', pno); pile('naruto', pna); pile('butter', pbu)
# --- 道具
lathe('steel', [(.0665, -.004), (.0690, -.002), (.0690, .002), (.0665, .004), (.0645, .002), (.0645, -.002), (.0665, -.004)], seg=44); tube('steel', curve([(.066, 0, 0), (.095, 0, .010), (.125, 0, .024), (.175, 0, .045)], 12), .0042, 8); tube('dwood', [(.170, 0, .043), (.200, 0, .0555), (.300, 0, .0975)], .0115, 12, rad=[.0095, .0115, .0105]); lathe('mesh', [(0, -.118), (.030, -.115), (.050, -.100), (.0595, -.070), (.0655, 0)], seg=48, uv01=True); item('tebo')
def lad(n, r, L_, m='steel'): lathe(m, [(0, -r * .72), (r * .55, -r * .62), (r * .92, -r * .25), (r, 0), (r - .0018, .0012), (r * .91, -r * .25), (r * .54, -r * .585), (0, -r * .68)], seg=36); tube(m, curve([(r * .98, 0, -.002), (r + .008, 0, .03), (r + .030, 0, L_ * .55), (r + .050, 0, L_), (r + .040, 0, L_ + .012)], 18), .0045, 8); item(n)
lad('ladle', .054, .27); lad('ladle_s', .030, .20)
P = []
for i in range(15): t = i / 14; w = (.0215 * math.sin(math.pi * min(1, (t + .06) / .52)) if t < .42 else .0072 + .002 * (t - .42)); d = .013 * max(0, 1 - ((t - .20) / .22) ** 2); P.append([(-.03 + t * .135, w * s, .002 + (.028 * max(0, t - .38)) - d * (1 - s * s) + (.004 if t < .42 else .0015) * s * s) for s in np.linspace(-1, 1, 11)])
P = np.array(P); grid(P, np.zeros((*P.shape[:2], 2)), 'renge'); grid(P - [0, 0, .0022], np.zeros((*P.shape[:2], 2)), 'renge', flip=True); item('renge')
for s in (-1, 1): tube('wood', [(0, s * .0042, 0), (.10, s * .0040, 0), (.205, s * .0036, 0)], .003, 6, rad=[.0023, .0030, .0034]); 
item('hashi')
lathe('glass', [(0, 0), (.026, 0), (.028, .003), (.0315, .085), (.0322, .088), (.0315, .089), (.0305, .086), (.0265, .009), (0, .008)], seg=36); item('glass'); lathe('tray', [(0, .002), (.07, .002), (.074, .010), (.077, .010), (.076, 0), (0, 0)], seg=40, sx=1.25); item('tray')
with at(rx=math.pi / 2): sheet('note', .145, .068, (0, 0, 0), curl=.004)
item('note')
for m, r, n in (('coin', .0132, 'coin'), ('coing', .0118, 'coing')): lathe(m, [(0, 0), (r * .96, 0), (r, .0004), (r, .0014), (r * .95, .0018), (r * .88, .0014), (0, .0014)], seg=30); item(n)
for i in range(4):
    with at(rx=math.pi / 2): sheet(f'ticket{i}', .052, .030, (0, 0, 0), curl=.0015)
    item(f'ticket{i}')
u = np.linspace(-1, 1, 26); U, V = np.meshgrid(u, u); grid(np.stack([U * .11, V * .075, .012 + .006 * np.sin(U * 5 + V * 2) + .005 * np.sin(V * 7 - U * 3) + .003 * np.sin(U * 13)], -1), np.stack([U * .11, V * .075], -1), 'towel'); item('towel')
# 寸胴の中：骨・玉ねぎ・長ねぎ・しょうが
for i in range(9):
    a = rnd.random() * TAU; r = rnd.uniform(.02, .13); c = np.array([r * math.cos(a), r * math.sin(a), rnd.uniform(-.022, .006)]); d = np.array([math.cos(a * 3), math.sin(a * 3), rnd.uniform(-.25, .25)]) * rnd.uniform(.035, .06); rr = rnd.uniform(.008, .012); t = np.linspace(-1, 1, 15); tube('bone', [c + d * q for q in t], rr, 9, rad=[rr * (1 + .75 * abs(q) ** 5 + .1 * math.sin(q * 5 + i)) for q in t])
for i in range(3): a = i * 2.1 + .5; c = np.array([.09 * math.cos(a), .09 * math.sin(a), -.004]); d = np.array([math.cos(a + 1.3), math.sin(a + 1.3), .02]) * .085; tube('veg', [c - d, c, c + d], .0105, 12, rad=[.012, .011, .0095])
item('dashi')
json.dump({}, open(f'{S}/x.json', 'w'))
# ---- 1つずつに まとめ、すきまの影（AO）を 点に焼く
OUT = {}
for n, L in IT.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in L:
        o.select_set(True)
        if o.data.users > 1: o.data = o.data.copy()
        k = MAT[o['mat']]
        if o['mat'] in ('steel', 'wood', 'dwood', 'towel'): u = o.data.uv_layers['UVMap'].data; a = np.zeros(len(u) * 2, np.float32); u.foreach_get('uv', a); u.foreach_set('uv', a / k['sc']); [setattr(q.inputs['Scale'], 'default_value', (1, 1, 1)) for q in o.data.materials[0].node_tree.nodes if q.type == 'MAPPING']
        if o['mat'] != 'negi': c = o.data.color_attributes.new('col', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.ones(len(o.data.vertices) * 4, np.float32))
    bpy.context.view_layer.objects.active = L[0]
    if len(L) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); o.name = o.data.name = n; OUT[n] = o
sc.render.engine = 'CYCLES'; sc.cycles.samples = 48; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = .035
sc.render.bake.use_clear = False
for n, o in OUT.items():
    if n.startswith(('glass', 'note', 'ticket')): continue
    for q in OUT.values(): q.hide_render = q is not o and not (n.split('_')[0] in ('chashu', 'egg', 'menma', 'negi', 'nori', 'naruto', 'moyashi', 'corn', 'butter', 'kiku', 'beni') and q.name in ('nd_bowl',))
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; a = o.data.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); o.data.color_attributes.active_color = a; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); m = len(o.data.vertices) * 4; v = np.zeros(m, np.float32); a.data.foreach_get('color', v); c = o.data.color_attributes['col']; u = np.zeros(m, np.float32); c.data.foreach_get('color', u); v = v.reshape(-1, 4); u = u.reshape(-1, 4); u[:, 3] = 1; u[:, :3] *= np.clip(v[:, :1], .12, 1); c.data.foreach_set('color', u.ravel()); o.data.color_attributes.remove(a); o.data.color_attributes.active_color = c
for q in OUT.values(): q.hide_render = False
bpy.ops.wm.save_as_mainfile(filepath=f'{S}/food.blend'); mm = {m.name: 1 for m in bpy.data.materials}; json.dump({k: MAT[k] for k in mm if k in MAT}, open(f'{S}/items.json', 'w'))
for m in bpy.data.materials: m.node_tree.nodes.clear()
bpy.ops.export_scene.gltf(filepath=f'{S}/items.glb', export_format='GLB', export_vertex_color='ACTIVE', export_all_vertex_colors=False, export_active_vertex_color_when_no_material=True); print({n: len(o.data.polygons) for n, o in OUT.items()}, os.path.getsize(f'{S}/items.glb') >> 10)
