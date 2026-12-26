# ステージを作る：python stage.py [preview|bake|all]
import sys, json, math, numpy as np
sys.path.insert(0, '.'); from bl import *; import layout as LA
rng = np.random.default_rng(11); import bl; bl.rng = rng
P = Geo()   # インクが塗れる面（ライトマップつき）
D = Geo()   # こまかい飾り（頂点に光を焼く）
def r(a, b): return rng.uniform(a, b)
def tint(v=.12, base=1.): k = base * r(1 - v, 1 + v); return (k * r(.96, 1.04), k, k * r(.96, 1.04))
BY = {b['n']: b for b in LA.B}
def ptop(x, z):
    y = -9
    for b in LA.B:
        if b['kind'] in ('upper', 'mid', 'low') and abs(x - b['c'][0]) <= b['s'][0] / 2 + 1e-6 and abs(z - b['c'][1]) <= b['s'][1] / 2 + 1e-6: y = max(y, b['y'][1])
    return y
# ---------- デッキ
def split(L, w): n = max(1, round(L / w)); e = np.linspace(-L / 2, L / 2, n + 1); return [((e[i] + e[i + 1]) / 2, e[i + 1] - e[i]) for i in range(n)]
def steelDeck(b, mat, pw=2.4, pl=3.1):
    (cx, cz), (sx, sz), y = b['c'], b['s'], b['y'][1]; P.cur = (b['n'], 'top', 0)
    for j, (z, dz) in enumerate(split(sz, pw)):
        for x, dx in split(sx, pl):
            t = tint(.16); dy = r(-.007, .005); R = rotX(r(-.0025, .0025)) @ rotZ(r(-.0025, .0025))
            P.box((0, 0, 0), (dx - .014, .05, dz - .014), mat, t, R=R, T=(cx + x, y - .025 + dy, cz + z), b=.007, scale=2.0)
            for ex in (-1, 1):  # リベット
                for q in np.arange(-dz / 2 + .18, dz / 2 - .1, .42): rivet(D, (cx + x + ex * (dx / 2 - .07), y + dy, cz + z + q))
def rivet(G, p, n=(0, 1, 0), s=.018):
    n = np.array(n, float); a = np.array([1., 0, 0]) if abs(n[0]) < .5 else np.array([0, 0, 1.]); u = np.cross(n, a); w = np.cross(n, u); V = [np.array(p) + n * s * .75]; k = 6
    for i in range(k): q = 2 * math.pi * i / k; V.append(np.array(p) + (u * math.cos(q) + w * math.sin(q)) * s)
    F = [[0, i + 1, (i + 1) % k + 1] for i in range(k)]; v = np.array(V)
    if np.cross(v[1] - v[0], v[2] - v[0]) @ n < 0: F = [f[::-1] for f in F]
    G.add(v, F, 'beam', tint(.2, .8), scale=.6, smooth=True)
def plankDeck(b):
    (cx, cz), (sx, sz), y = b['c'], b['s'], b['y'][1]; P.cur = (b['n'], 'top', 0)
    P.box((cx, y - .16, cz), (sx - .1, .1, sz - .1), 'dark', (.35, .32, .3), scale=2)
    for x, dx in split(sx, 3.2):
        z = -sz / 2
        while z < sz / 2 - .02:
            w = min(r(.2, .29), sz / 2 - z); L = dx - r(.008, .03)
            P.box((0, 0, 0), (L, .07, w - r(.006, .016)), 'plank', tint(.28), R=rotX(r(-.012, .012)) @ rotY(r(-.0022, .0022)), T=(cx + x + r(-.008, .008), y - .036 + r(-.008, .006), cz + z + w / 2), b=.01, scale=1.7)
            for ex in (-1, 1):
                if rng.random() < .8: rivet(D, (cx + x + ex * (dx / 2 - .09), y, cz + z + w / 2), s=.009)
            z += w
def concDeck(b, dep=2.4, mt='conc', ms='conc'):
    (cx, cz), (sx, sz), y = b['c'], b['s'], b['y'][1]; nx, nz = int(sx / .5), int(sz / .5)
    def top(u, v):
        x = cx + (u - .5) * sx; z = cz + (v - .5) * sz; p = np.array([[x, 0, z]]); n = noise3(p, .7, 3)[0]; m = noise3(p, 2.7, 9)[0]; ed = min(u * sx, (1 - u) * sx, v * sz, (1 - v) * sz)
        dy = n * .018 + min(0, m + .35) * .03; dy -= max(0, .28 - ed) ** 2 * (1.1 + m * 1.6); return (x, y + dy - .004, z)
    P.cur = (b['n'], 'top', 0); P.grid(nx, nz, lambda u, v: top(u, 1 - v), mt, (1, 1, 1), uvs=(sx / 2.6, sz / 2.6))
    for ax, sg in ((0, 1), (0, -1), (2, 1), (2, -1)):
        L = sz if ax == 0 else sx; n = int(L / .5)
        def side(u, v, ax=ax, sg=sg):
            t = 1 - u if (ax == 0) == (sg > 0) else u
            e = top(1 if sg > 0 else 0, t) if ax == 0 else top(t, 1 if sg > 0 else 0); yy = e[1] - (1 - v) * dep; o = noise3(np.array([[e[0], yy, e[2]]]), 1.6, 5)[0] * (.05 if ms != 'rock' else .26) * min(1, (1 - v) * 6)
            return (e[0] + (o if ax == 0 else 0), yy, e[2] + (o if ax == 2 else 0))
        P.cur = (b['n'], 'side', (ax, sg)); P.grid(n, int(dep / .34), side, ms, (.8, .8, .8), uvs=(L / 2.6, (dep + .8) / 2.6))
# ---------- 側面（リブつきの さびた鋼板）
def hull(b, depth):
    (cx, cz), (sx, sz), y = b['c'], b['s'], b['y'][1]
    for ax, sg in ((0, 1), (0, -1), (2, 1), (2, -1)):
        L = sz if ax == 0 else sx; Rm = rotY(math.pi / 2 * sg) if ax == 0 else (np.eye(3) if sg > 0 else rotY(math.pi)); T = np.array([cx + (sg * sx / 2 if ax == 0 else 0), 0, cz + (sg * sz / 2 if ax == 2 else 0)])
        P.cur = (b['n'], 'side', (ax, sg))
        for u, du in split(L, 1.9):
            w = Rm @ np.array([u, 0, .25]) + T
            if ptop(w[0], w[2]) >= y - .01: continue
            yy = y - .22
            for hh in (1.25, 1.35, 1.4, 1.5):
                if yy < -1.9 or y - yy > depth: break
                P.box((0, 0, 0), (du - .012, hh - .012, .05), 'hull', tint(.2), R=Rm @ rotX(r(-.006, .006)), T=T + Rm @ np.array([u, yy - hh / 2, -.035 + r(-.008, .008)]), b=.008, scale=2.2)
                for q in np.arange(-du / 2 + .12, du / 2, .24): rivet(D, T + Rm @ np.array([u + q, yy - .06, -.008]), Rm @ np.array([0, 0, 1]), .016)
                yy -= hh
            P.box((0, 0, 0), (.09, y - .25 - yy, .07), 'beam', tint(.15), R=Rm, T=T + Rm @ np.array([u - du / 2, (y - .25 + yy) / 2, .01]), b=.01, scale=1.4)
        # ふちの鋼材
        for u, du in split(L, 3.1):
            w = Rm @ np.array([u, 0, .25]) + T
            if ptop(w[0], w[2]) >= y - .01: continue
            P.box((0, 0, 0), (du - .01, .24, .14), 'beam', tint(.15), R=Rm, T=T + Rm @ np.array([u, y - .125, -.02]), b=.022, scale=1.4)
def rampG(b):
    (cx, cz), (sx, sz), (y0, y1), d = b['c'], b['s'], b['y'], b['dir']; L = sz if 'z' in d else sx; W = sx if 'z' in d else sz; a = {'+z': 0, '-z': math.pi, '+x': math.pi / 2, '-x': -math.pi / 2}[d]; Rm = rotY(a) @ rotX(-math.atan2(y1 - y0, L)); T = np.array([cx, (y0 + y1) / 2, cz]); Ln = math.hypot(L, y1 - y0)
    P.cur = (b['n'], 'plane', (Rm, T)); wood = LA.ID in (4, 5) or b['n'] in ('FA0', 'FA1') + (('R1', 'R2', 'R7') if LA.ID == 1 else ('R8', 'R9', 'R11'))
    for z, dz in split(Ln, .27 if wood else 1.3): P.box((0, 0, 0), (W - .22 if not wood else W - .12 + r(-.05, .05), .06, dz - .012), 'plank' if wood else 'checker', tint(.25 if wood else .1), R=Rm @ rotZ(r(-.006, .006)), T=T + Rm @ np.array([0, -.035, z]), b=.008, scale=1.7 if wood else 1.4)
    for s in (-1, 1): D.beam(T + Rm @ np.array([s * (W / 2 - .05), -.12, -Ln / 2]), T + Rm @ np.array([s * (W / 2 - .05), -.12, Ln / 2]), .1, .26, 'beam', tint(.1), kind='I')
    for z in np.arange(-Ln / 2 + .5, Ln / 2, .55): P.box((0, 0, 0), (W - .5, .035, .06), 'beam', tint(.2), R=Rm, T=T + Rm @ np.array([0, .012, z]), b=.01, scale=1)
    for s in (-1, 1):  # 横の板
        for z, dz in split(L, 1.7):
            yb = y0 + (y1 - y0) * ((z) / L + .5); h = max(.1, yb - y0 + .02); 
            P.cur = (b['n'] + 's%d' % s, 'side', (0 if 'z' in d else 2, s))
            if h > .35: P.box((0, 0, 0), (.04, h - .2, dz - .02), 'hull', tint(.2), R=rotY(a), T=np.array([cx, 0, cz]) + rotY(a) @ np.array([s * (W / 2 - .16), y0 + (h - .2) / 2, z]), b=.006, scale=2)
if LA.ID == 1:
    for n in ('U1', 'U2'): steelDeck(BY[n], 'deck'); hull(BY[n], 5.2)
    for n in ('M2', 'M3'): steelDeck(BY[n], 'checker', 1.8, 2.4); hull(BY[n], 3.8)
    plankDeck(BY['M1']); hull(BY['M1'], 3.8)
    for n in ('L1', 'L2', 'L3'): concDeck(BY[n])
else:
    for b in LA.B:
        if b['kind'] not in ('upper', 'mid', 'low') or b.get('mat') == 'sand': continue
        m = b['mat']; dep = 5.2 if b['kind'] == 'upper' else 3.8
        if m == 'stone': concDeck(b, dep, 'stone', 'swall')
        elif m == 'rock': concDeck(b, dep, 'rock', 'rock')
        elif m == 'conc': concDeck(b, dep if b['kind'] != 'low' else 2.4)
        else:
            plankDeck(b) if m == 'plank' else steelDeck(b, m, *((1.8, 2.4) if m == 'checker' else (2.4, 3.1))); hull(b, dep)
for b in LA.B:
    if b['t'] == 'ramp' and b['n'] not in ('F2', 'F3', 'F4'): rampG(b)
# ---------- コンテナ
def container(b):
    L, W = b['s']; H = b['y'][1] - b['y'][0]; Rm = rotY(math.radians(b['yaw'])); T = np.array([b['c'][0], b['y'][0], b['c'][1]]); col = np.array(b['col']) * 1.25; c = lambda v=.08: tuple(col * r(1 - v, 1 + v)); fr = .13; pk = dict(R=Rm, T=T); P.cur = (b['n'], 'frame', (Rm, T))
    for sx in (-1, 1):
        for sz in (-1, 1): P.box((sx * (L / 2 - fr / 2), H / 2, sz * (W / 2 - fr / 2)), (fr, H - .3, fr), 'paint', c(), b=.018, scale=2, **pk)
        for y in (.09, H - .06): P.box((sx * (L / 2 - .05), y, 0), (.1, .15 if y < 1 else .12, W - .3), 'paint', c(), b=.012, scale=2, **pk)
        for sz in (-1, 1):
            for y in (.075, H - .075): P.box((sx * (L / 2 - .085), y, sz * (W / 2 - .08)), (.19, .16, .175), 'beam', tint(.1, .9), b=.02, scale=1, **pk)
    for sz in (-1, 1):
        for y in (.09, H - .05): P.box((0, y, sz * (W / 2 - .05)), (L - .36, .16 if y < 1 else .1, .1), 'paint', c(), b=.012, scale=2, **pk)
    def corr(x): q = (x / .278) % 1; return np.interp(q, [0, .25, .5, .75, 1], [0, 0, 1, 1, 0]) if 0 else np.clip(abs(((q + .125) % 1) - .5) * 4 - .5, 0, 1)
    dn = rng.random(3) * 50
    def dent(p): return noise3(np.array([p]) + dn, .9, 4)[0]
    N = 176
    for sz in (-1, 1):
        P.grid(N, 6, lambda u, v: (lambda x, y: (x * sz, y, sz * (W / 2 - .025 - corr(x + 9) * .036 + min(0, dent((x, y, sz * 3)) + .25) * .16)))((u - .5) * (L - 2 * fr), .16 + v * (H - .26)), 'paint', c(.04), uvs=(L / 2, H / 2), smooth=False, **pk)
    P.grid(14, 90, lambda u, v: ((v - .5) * (L - .2), H - .012 - corr((v - .5) * L + 9) * .02 + min(0, dent((u * 2, 5, v * 5)) + .2) * .1, (u - .5) * (W - .1)), 'paint', c(.04), uvs=(W / 2, L / 2), smooth=False, **pk)
    P.grid(70, 5, lambda u, v: (-(L / 2 - .03 - corr((u - .5) * W + 9) * .035), .16 + (1 - v) * (H - .26), (.5 - u) * (W - 2 * fr)), 'paint', c(.04), uvs=(W / 2, H / 2), smooth=False, **pk)
    for s in (-1, 1):  # 扉
        P.box((L / 2 - .045, H / 2 + .02, s * (W / 4 - .065)), (.05, H - .34, W / 2 - .15), 'paint', c(.1), b=.012, scale=2, **pk)
        for y in (.5, 1.0, 1.55, 2.05): P.box((L / 2 - .018, y, s * (W / 4 - .065)), (.03, .09, W / 2 - .3), 'paint', c(.1), b=.012, scale=2, **pk)
        for q in (.3, .78):
            z = s * q; D.tube([(L / 2 + .028, .2, z), (L / 2 + .028, H - .2, z)], .017, 'galv', tint(.1), n=8, R=Rm, T=T)
            for y in (.25, .9, 1.7, H - .25): D.box((L / 2 + .02, y, z), (.06, .06, .1), 'galv', tint(.15), b=.01, scale=.6, **pk)
            D.box((L / 2 + .05, 1.1, z + .12 * s), (.018, .035, .3), 'galv', tint(.1), b=.006, scale=.6, **pk)
for b in LA.B:
    if b['kind'] == 'container' and not b.get('house'): container(b)
# ---------- インクのタンク
def tank(b):
    R0 = b['r']; y0, y1 = b['y']; H = y1 - y0; T = (b['c'][0], y0, b['c'][1]); hh = H - .25
    nb = 40; P.cur = (b['n'], 'cyl', (b['c'][0], b['c'][1], R0))
    P.lathe([(R0 * .985, .12)] + [(R0 * (1 - .006 * (i % 2)), .12 + (hh - .35) * i / 8) for i in range(9)] + [(R0 * .97, hh - .16), (R0 * .86, hh), (R0 * .62, hh + .12), (.02, hh + .19)], 'tank', tint(.05), n=nb, scale=2.2, T=T)
    for q in np.linspace(.14, hh - .3, 4): P.lathe([(R0 * .98, q - .035), (R0 + .035, q - .03), (R0 + .035, q + .03), (R0 * .98, q + .035)], 'beam', tint(.1), n=nb, scale=1.2, T=T, smooth=False)
    D.lathe([(R0 + .1, 0), (R0 + .1, .1), (R0 * .95, .13)], 'beam', n=nb, T=T, smooth=False)
    for k in range(18): a = k / 18 * 2 * math.pi; rivet(D, np.array(T) + [math.cos(a) * (R0 + .06), .1, math.sin(a) * (R0 + .06)], s=.03)
    a = 2.0; dx, dz = math.sin(a), math.cos(a)  # はしご
    for s in (-1, 1): D.tube([(dx * (R0 + .14) + s * .2 * dz, .0, dz * (R0 + .14) - s * .2 * dx), (dx * (R0 + .14) + s * .2 * dz, hh + .3, dz * (R0 + .14) - s * .2 * dx)], .02, 'galv', T=T)
    for y in np.arange(.25, hh, .3): D.tube([(dx * (R0 + .14) + s * .2 * dz, y, dz * (R0 + .14) - s * .2 * dx) for s in (-1, 1)], .013, 'galv', T=T, n=6)
    D.lathe([(.28, hh + .1), (.28, hh + .3), (.34, hh + .3), (.34, hh + .36), (.02, hh + .4)], 'beam', n=18, T=T, smooth=False)
    # 液面のガラス管
    for s in (-1, 1): D.box((0, hh * .5 + s * hh * .36, R0 + .05), (.12, .08, .16), 'galv', b=.01, T=T)
    D.tube([(0, hh * .14, R0 + .09), (0, hh * .86, R0 + .09)], .035, 'glow', (.1, .9, 1.), n=10, T=T)
for b in LA.B:
    if b['kind'] == 'tank': tank(b)
def pipe(pts, rad, mat='tank', t=(1, 1, 1), bend=.35):
    pts = [np.array(p, float) for p in pts]; o = [pts[0]]
    for i in range(1, len(pts) - 1):
        a = pts[i - 1] - pts[i]; c = pts[i + 1] - pts[i]; a /= np.linalg.norm(a); c /= np.linalg.norm(c)
        for q in np.linspace(0, 1, 7): o.append(pts[i] + a * bend * (1 - q) ** 2 + c * bend * q ** 2)
    o.append(pts[-1]); D.tube(o, rad, mat, t, n=14, scale=1.6)
    for i in range(len(pts) - 1):
        d = pts[i + 1] - pts[i]; L = np.linalg.norm(d); d /= L
        for q in ([.5] if L < 2.5 else [.45, L / 2, L - .45] if L < 5 else np.linspace(.45, L - .45, 4)):
            if L > .8: D.tube([pts[i] + d * (q - .035 if L >= 2.5 else L / 2 - .035), pts[i] + d * (q + .035 if L >= 2.5 else L / 2 + .035)], rad * 1.45, 'beam', tint(.1), n=14, smooth=False)
if LA.ID == 1:
    pipe([(3.6, 5.2, -6.45), (3.6, 5.2, -7.75), (3.6, 2.2, -8.18), (3.6, 2.2, -8.2)], .11); pipe([(-11.8, 2.6, -8.16), (2.6, 2.6, -8.16)], .12, t=(.8, .5, .4)); pipe([(-11.8, 2.25, -8.13), (2.6, 2.25, -8.13)], .07)
if LA.ID == 1:
    pipe([(-20.9, 2.0, -5.6), (-21.14, 2.0, -5.6), (-21.14, .5, -5.6), (-21.14, .5, 8.8)], .09, bend=.15); pipe([(-3.8, 2.9, 6.12), (4.9, 2.9, 6.12)], .09, t=(.7, .5, .35)); pipe([(1.9, 3.75, -5.3), (2.2, 3.75, -5.2)], .1)
# ---------- 塔クレーン
def lattice(a, b, w0, w1, seg, up=(0, 1, 0), m='mast', t=.09):
    a = np.array(a, float); b = np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; u = np.cross(up, d); u = np.array([1., 0, 0]) if np.linalg.norm(u) < 1e-3 else u; u /= np.linalg.norm(u); v = np.cross(d, u)
    c = lambda i, sx, sy: a + d * L * i / seg + (u * sx + v * sy) * (w0 + (w1 - w0) * i / seg) / 2
    for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1)): D.beam(c(0, sx, sy), c(seg, sx, sy), t, t, m, tint(.08), kind='L')
    S4 = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
    for i in range(seg):
        for k in range(4):
            p, q = S4[k], S4[(k + 1) % 4]; D.beam(c(i, *p), c(i + 1, *q) if (i + k) % 2 else c(i + 1, *p) * 0 + c(i + 1, *q), t * .55, t * .55, m, tint(.12), kind='L'); D.beam(c(i, *p), c(i, *q), t * .5, t * .5, m, tint(.12), kind='L')
if 'CR' in BY:
    MX, MZ = BY['CR']['c']; lattice((MX, 3.4, MZ), (MX, 19, MZ), 1.6, 1.5, 13); D.box((MX, 3.5, MZ), (2.5, .22, 2.5), 'beam', b=.03)
    JD = np.array([-.91, 0, .41]) if LA.ID == 1 else np.array([.55, 0, -.835]); JA = np.array([MX, 19.6, MZ]); lattice(JA - JD * 6, JA + JD * 20, 1.1, .7, 20); lattice((MX, 19, MZ), (MX, 23, MZ), 1.1, .3, 4)
    for q in (19, 11, 4): D.tube([(MX, 23, MZ), JA + JD * q + [0, .4, 0]], .022, 'galv', n=5)
    D.tube([(MX, 23, MZ), JA - JD * 5.6 + [0, .4, 0]], .03, 'galv', n=5)
    for k in range(3): D.box((0, 0, 0), (1.5, 1.5, .5), 'conc', tint(.1), R=rotY(math.atan2(JD[0], JD[2])), T=JA - JD * (5.4 - k * .56) - [0, .8, 0], b=.04)
    CB = JA + JD * 1.6 - [0, 1.5, 0]; Rj = rotY(math.atan2(JD[0], JD[2])); D.box((0, 0, 0), (1.3, 1.7, 1.6), 'mast', R=Rj, T=CB, b=.05); D.box((0, .15, .3), (1.34, .9, 1.1), 'glass', R=Rj, T=CB, b=.03); D.box((0, .9, 0), (1.5, .08, 1.8), 'mast', R=Rj, T=CB, b=.02)
if LA.ID == 1:
    for x in (-8.25, 4.25):  # 天井クレーンの レールと柱
        D.beam((x, 6.05, 8.6), (x, 6.05, 15.4), .26, .4, 'beam', tint(.1), kind='I')
        for z in (9.6, 14.6):
            D.beam((x, 1.4, z), (x, 5.85, z), .26, .26, 'beam', tint(.1), kind='I'); D.box((x, 1.42, z), (.5, .04, .5), 'beam', b=.008); s0 = 1 if z < 12 else -1; D.beam((x, 4.7, z), (x, 5.8, z + s0 * 1.1), .12, .12, 'beam', tint(.1), kind='L')
            for q in (-1, 1):
                for w in (-1, 1): rivet(D, (x + q * .2, 1.44, z + w * .2), s=.028)
# ---------- 手すり
for x0, z0, x1, z1, y in LA.RAILS:
    a = np.array([x0, y, z0], float); c = np.array([x1, y, z1], float); L = np.linalg.norm(c - a); n = max(1, round(L / 1.55)); miss = set(rng.integers(0, n, max(0, n // 4)).tolist())
    ps = [a + (c - a) * i / n for i in range(n + 1)]; lean = [np.array([r(-.05, .05), 0, r(-.05, .05)]) for _ in ps]
    for p, l in zip(ps, lean): D.tube([p, p + [0, .55, 0] + l * .5, p + [0, 1.08, 0] + l], .024, 'rail', tint(.15), n=8, scale=.8); D.box((p[0], y + .012, p[2]), (.16, .024, .16), 'beam', b=.005)
    for i in range(n):
        for h in ((.55, 1.08) if i not in miss else (.55,)): D.tube([ps[i] + [0, h, 0] + lean[i] * h, (ps[i] + ps[i + 1]) / 2 + [0, h - r(0, .035), 0] + (lean[i] + lean[i + 1]) / 2 * h, ps[i + 1] + [0, h, 0] + lean[i + 1] * h], .02, 'rail', tint(.15), n=8, scale=.8)
# ---------- ロープ・ケーブル・網・係船柱
def cat(a, b, sag, n=22): a = np.array(a, float); b = np.array(b, float); return [a + (b - a) * t - np.array([0, sag * 4 * t * (1 - t), 0]) for t in np.linspace(0, 1, n)]
def rope(pts, rad=.022, m='rope'): D.tube(pts, rad, m, tint(.1), n=7, scale=.35)
def bollard(x, y, z): D.lathe([(.24, 0), (.24, .05), (.13, .08), (.12, .34), (.2, .38), (.21, .45), (.15, .5), (.01, .52)], 'beam', tint(.1), n=16, scale=.9, T=(x, y, z)); [D.tube([np.array([x, y + .12 + .045 * k, z]) + [math.cos(t) * .155, 0, math.sin(t) * .155] for t in np.linspace(0, 2 * math.pi, 15)], .022, 'rope', n=6, scale=.35, cap=False) for k in range(4)]
if LA.ID == 1:
    for p in ((-20.4, 1.4, 8.3), (-11.3, 1.4, 14.4), (13.2, 1.4, 14.4), (20.3, 1.4, -5.3), (12.3, 3.4, -13.8), (-11.3, 3.4, -7.3), (20.4, 1.4, 8.3), (-20.4, 1.4, -8.3)): bollard(*p)
if LA.ID == 1:
    rope(cat((-20.4, 1.65, 8.3), (-22, .8, 9.4), .3)); rope(cat((13.2, 1.65, 14.4), (12.4, .8, 16.2), .3)); rope(cat((20.3, 1.65, -5.3), (18.4, .8, -7), .3))
if LA.ID == 1:
    rope(cat((-12, 8.2, -8.4), (MX - .7, 9.6, MZ - .7), 1.5, 40), .02, 'cable'); rope(cat((-12, 8.2, -8.4), (-20.6, 6.4, 8.6), 1.1, 30), .02, 'cable'); rope(cat((MX + .7, 10.5, MZ), (20.8, 6.4, 8.8), 1.4, 34), .02, 'cable')
if LA.ID == 1:
    for x, z, y, h in ((-12, -8.4, 3.4, 5), (-20.6, 8.6, 1.4, 5.2), (20.8, 8.8, 1.4, 5.2), (0, 15.3, 1.4, 4.2)):  # 柱
        D.tube([(x, y - 1.2, z), (x, y + h, z)], .075, 'beam', n=12, scale=1); D.box((x, y + h, z), (1.1, .07, .07), 'beam', b=.01)
def net(cs, sag, nx=26, ny=18, seed=0):  # 四すみをつった網
    cs = np.array(cs, float)
    def f(u, v): p = (cs[0] * (1 - u) + cs[1] * u) * (1 - v) + (cs[3] * (1 - u) + cs[2] * u) * v; n = noise3(np.array([p]), 1.1, seed)[0]; s = sag * (4 * u * (1 - u)) * (.4 + .6 * v); return p + [n * .12, -s + n * .1, n * .12]
    w = np.linalg.norm(cs[1] - cs[0]); h = np.linalg.norm(cs[3] - cs[0]); D.grid(nx, ny, f, 'net', tint(.1), uvs=(w / .55, h / .55)); E = [f(t, 0) for t in np.linspace(0, 1, 26)]; rope(E, .017); 
    for t in np.linspace(.05, .95, max(3, int(w / .6))): p = f(t, 0); D.lathe([(.01, -.075), (.055, -.05), (.07, 0), (.055, .05), (.01, .075)], 'float', [(1, .42, .1), (.95, .8, .2), (.2, .5, .55)][rng.integers(3)], n=10, T=p + np.array([0, .03, 0]))
if LA.ID == 1:
    net([(-4, 4.45, 6.1), (4, 4.45, 6.1), (4.2, 2.1, 6.45), (-4.2, 2.2, 6.4)], .12); net([(-21.1, 2.45, -8.6), (-21.1, 2.45, .8), (-21.6, -.6, 1.2), (-21.5, -.8, -8.4)], .1, 40, 18, 3)
if LA.ID == 1:
    net([(3.2, 4.4, -14.45), (12.8, 4.4, -14.45), (12.6, .2, -15.1), (3.4, .4, -15)], .15, 40, 22, 5); net([(21.1, 2.45, 3.5), (21.1, 2.45, 8.7), (21.7, .1, 8.9), (21.6, .1, 3.6)], .1, 24, 16, 8)
def coil(x, y, z, n=5, R=.32): rope([np.array([x + math.cos(t) * (R + .02 * math.sin(t * 3.1)), y + .025 + .042 * t / (2 * math.pi), z + math.sin(t) * (R + .03 * math.sin(t * 1.7))]) for t in np.linspace(0, n * 2 * math.pi, n * 18)], .024)
if LA.ID == 1:
    for p in ((-10.4, 3.4, 4.8), (2.4, 1.4, 13.6), (-13.2, 1.4, -7.7), (13.6, 1.4, 7.7), (6.6, 3.4, -13.4), (-12.6, 0, 20.8), (19.9, 1.4, .9)): coil(*p)
for k in range(9): y0 = [1.4, 1.4, 1.4, 0, 0, 3.4][k % 6]; pass
# ---------- 水ぎわのフジツボ・海そう
def barn(p, n, s):
    n = np.array(n, float); a = np.array([1., 0, 0]) if abs(n[0]) < .5 else np.array([0, 0, 1.]); u = np.cross(n, a); w = np.cross(n, u); V = []; k = 7; ph = r(0, 6); hh = s * r(.6, 1.1)
    for rad, h in ((s, 0), (s * .52, hh), (s * .34, hh * .78)):
        for i in range(k): q = 2 * math.pi * i / k + ph; V.append(np.array(p) + (u * math.cos(q) + w * math.sin(q)) * rad * r(.85, 1.15) + n * h)
    F = [[j * k + i, j * k + (i + 1) % k, (j + 1) * k + (i + 1) % k, (j + 1) * k + i] for j in range(2) for i in range(k)]; v = np.array(V)
    if np.cross(v[1] - v[0], v[k] - v[0]) @ n < 0: F = [f[::-1] for f in F]
    D.add(v, F, 'barn', tint(.25), scale=.12)
cl = 0
for b in LA.B:
    if b['kind'] not in ('upper', 'mid', 'low'): continue
    for ax, sg in ((0, 1), (0, -1), (2, 1), (2, -1)):
        L = b['s'][1] if ax == 0 else b['s'][0]
        for _ in range(int(L * 1.5)):
            u = r(-L / 2, L / 2); c = np.array([b['c'][0], 0, b['c'][1]], float); c[ax] += sg * b['s'][0 if ax == 0 else 1] / 2; c[2 - ax] += u; n = np.zeros(3); n[ax] = sg
            q = c + n * .3
            if ptop(q[0], q[2]) >= b['y'][1] - .01 or ptop(q[0], q[2]) > .5: continue
            y = r(-1.3, .5); y = min(y, b['y'][1] - .3)
            for _ in range(rng.integers(3, 9)):
                p = c + n * -.005; p[1] = y + rng.normal() * .12; p[2 - ax] += rng.normal() * .14; barn(p, n, r(.012, .038)); cl += 1
print('barnacles', cl)
if LA.ID < 9: exec(compile(open('flatg.py').read(), 'flatg.py', 'exec'))
# ---------- 遠くの景色（沈んだ船・灯台・防波堤）
F = Geo()
def lighthouse(x, z):
    F.lathe([(9, -3), (8, 1.5), (5, 2.6), (3.4, 3), (3.0, 3.2), (2.9, 6), (2.5, 14), (2.15, 22), (2.6, 22.4), (2.7, 23), (1.9, 23.1)], 'fconc', (1, .96, .9), n=32, scale=5, T=(x, 0, z)); F.lathe([(1.7, 23.1), (1.7, 25.6)], 'glass', n=16, T=(x, 0, z)); F.lathe([(2.1, 25.6), (1.9, 26), (.9, 27.2), (.1, 27.9), (.08, 29.5)], 'hull', n=16, T=(x, 0, z))
    for k in range(16): a = k / 16 * 2 * math.pi; F.tube([(x + 2.6 * math.cos(a), 23, z + 2.6 * math.sin(a)), (x + 2.6 * math.cos(a), 24.1, z + 2.6 * math.sin(a))], .04, 'beam', n=5)
if LA.ID == 1:
    lighthouse(46, -74)
def wreck(x, z, yaw, L, tilt, sink, col):
    R0 = rotY(yaw) @ rotZ(tilt[0]) @ rotX(tilt[1]); T = np.array([x, sink, z]); W = L * .16; H = L * .13
    def sec(u, v):  # u 前後 v 0..1 船底→へり（片がわ）
        t = u * 2 - 1; f = (1 - max(0, t) ** 2.6) * (1 - max(0, -t - .55) ** 2 * 1.2); w = W / 2 * f * (1 - (1 - v) ** 3.2) + .02; sheer = H * (1 + .35 * max(0, t) ** 2 + .15 * max(0, -t) ** 2); return t * L / 2 + (v * max(0, t) ** 3) * L * .035, v * sheer, w
    for s in (-1, 1): F.grid(48, 10, lambda u, v: (lambda p: (p[0], p[1], s * p[2] + s * noise3(np.array([[p[0], p[1], s]]), .35, 2)[0] * .18))(sec(u if s > 0 else 1 - u, v)), 'fhull', col, uvs=(L / 7, H / 7), R=R0, T=T)
    F.grid(40, 4, lambda u, v: (lambda p: (p[0], p[1] - .8, (v * 2 - 1) * -p[2]))(sec(u, 1)), 'fhull', (.5, .45, .4), uvs=(L / 6, W / 6), R=R0, T=T)
    y = H * .82; hs = L * .034
    for k, (ln, wd, off) in enumerate(((.2, .74, 0), (.17, .66, .004), (.135, .6, .01), (.1, .86, .018))):  # 船橋：段ごとに 窓・ひさし・手すり
        X = -L * .3 + off * L; F.box((X, y + hs / 2, 0), (L * ln, hs, W * wd), 'fconc', (.95, .9, .84), R=R0, T=T, b=.04, scale=3); F.box((X, y + hs, 0), (L * ln + .7, .09, W * wd + .7), 'fhull', (.9, .8, .7), R=R0, T=T, b=.02, scale=3)
        for q in np.linspace(-.43, .43, max(4, int(L * ln / 1.1))):
            for z in (-1, 1): F.box((X + q * L * ln, y + hs * .58, z * W * wd / 2), (.5, hs * .34, .08), 'glass', R=R0, T=T, b=.02)
        for q in np.linspace(-.43, .43, max(4, int(W * wd / .9))): F.box((X + L * ln / 2, y + hs * .6, q * W * wd), (.08, hs * .4, .62), 'glass', R=R0, T=T, b=.02)
        for z in (-1, 1): F.tube([(X - L * ln / 2, y + hs + 1, z * (W * wd / 2 + .3)), (X + L * ln / 2, y + hs + 1 - r(0, .3), z * (W * wd / 2 + .3))], .03, 'beam', R=R0, T=T, n=4)
        y += hs
    F.tube([(-L * .3, y, 0), (-L * .3, y + H * .9, 0)], .1, 'beam', R=R0, T=T, n=6); F.tube([(-L * .3, y + H * .6, -1.4), (-L * .3, y + H * .6, 1.4)], .06, 'beam', R=R0, T=T, n=5)
    F.lathe([(L * .024, H * .8), (L * .023, H * 2.0), (L * .026, H * 2.02), (L * .025, H * 2.12), (L * .018, H * 2.12)], 'fhull', (1, .55, .35), n=18, scale=4, R=R0, T=T + R0 @ np.array([-L * .43, 0, 0]))
    for q in (-.02, .08, .2, .3): F.box((L * q, H * 1.02, 0), (L * .06, H * .16, W * .5), 'fhull', (.8, .7, .6), R=R0, T=T, b=.05, scale=4)
    F.tube([(L * .12, H, 0), (L * .12, H * 2.5, 0)], .16, 'beam', R=R0, T=T)
    for q in (-.18, .4): F.tube([(L * .12, H * 2.45, 0), (L * q, H * 1.1, 0)], .04, 'cable', R=R0, T=T, n=4)
    F.beam((L * .12, H * 1.2, 0), (L * .3, H * 2.1, .5), .2, .2, 'beam', R=None) if 0 else None
if LA.ID == 1:
    wreck(-34, -34, .6, 34, (.13, -.24), -1.7, (.8, .5, .4)); wreck(44, 26, 2.5, 26, (-.09, .33), -1.5, (.5, .62, .7)); wreck(-62, 12, 1.9, 44, (.05, .12), -3.0, (.6, .55, .5)); wreck(12, -92, .15, 60, (.02, .05), -3.5, (.55, .4, .35))
if LA.ID == 1:
    for i in range(11):  # 防波堤（消波ブロックがわりの 岩とケーソン）
        x = -96 + i * 7.2; F.box((0, 0, 0), (7, 6, 5.5), 'fconc', tint(.1, .85), R=rotY(r(-.03, .03)) @ rotX(r(-.03, .03)), T=(x, -1.2 + r(-.25, .15), -58 - i * 1.3), b=.25, scale=6)
def farcrane(x, z, yaw, k):  # 橋形クレーン
    global D
    keep = D; D = F; q = lambda a, b, c: tuple(np.array([x, 0, z]) + rotY(yaw) @ (np.array([a, b, c], float) * k))
    for s in (-1, 1):
        for t in (-1, 1): F.beam(q(s * 6, -1, t * 5), q(s * 4.5, 22, t * 5), .9 * k, .9 * k, 'fhull', (1, .55, .4), scale=4)
        F.beam(q(s * 5.2, 11, -5), q(s * 5.2, 11, 5), .6 * k, .6 * k, 'fhull', (1, .55, .4), scale=4)
    lattice(q(0, 23, -14), q(0, 24.5, 30), 3 * k, 2 * k, 16, m='fhull', t=.4 * k); lattice(q(0, 23, 0), q(0, 33, 0), 2.4 * k, .8 * k, 4, m='fhull', t=.35 * k); F.tube([q(0, 33, 0), q(0, 25, 26)], .1 * k, 'cable', n=4); F.tube([q(0, 33, 0), q(0, 24, -13)], .1 * k, 'cable', n=4); F.box(q(0, 21, 3), (3 * k, 2 * k, 3 * k), 'fconc', b=.1, scale=5); D = keep
if LA.ID == 1:
    farcrane(-88, -30, 1.2, 1.15); farcrane(-104, -8, 1.0, 1.15); farcrane(80, -62, -.7, 1.1)
if LA.ID > 1: exec(compile(open('decor%d.py' % LA.ID).read(), 'decor%d.py' % LA.ID, 'exec'))
# ---------- 浮き足場（1つ作って3か所で使う）
Q = Geo(); kd = D; D = Q
for x, dx in split(5, .26): Q.box((0, 0, 0), (dx - .014, .06, 6 - r(0, .06)), 'plank', tint(.28), R=rotZ(r(-.012, .012)), T=(x, -.03 + r(-.006, .004), r(-.02, .02)), b=.01, scale=1.7)
for z in (-2.6, 0, 2.6): Q.beam((-2.45, -.14, z), (2.45, -.14, z), .14, .16, 'plank', tint(.1, .7), scale=1.6)
for x in (-1.9, 0, 1.9):
    for z in (-1.55, 1.55): Q.lathe([(.01, -1.2), (.3, -1.18), (.32, -.6), (.335, -.58), (.335, -.54), (.32, -.52), (.32, .5), (.335, .52), (.335, .56), (.32, .58), (.3, 1.18), (.01, 1.2)], 'barrel', [(.12, .3, .55), (.55, .16, .1), (.6, .42, .1)][rng.integers(3)], n=22, scale=1.6, R=rotX(math.pi / 2), T=(x, -.5, z))
for x in (-2.35, 2.35):
    for z in (-2.8, 2.8): Q.tube([(x, -.3, z), (x, .32, z)], .045, 'beam', n=10)
rope(cat((-2.35, .26, -2.8), (-2.35, .26, 2.8), .16)); rope(cat((2.35, .26, -2.8), (2.35, .26, 2.8), .16)); D = kd

if __name__ == '__main__':
    import bpy; mode = sys.argv[1] if len(sys.argv) > 1 else 'preview'; s = reset()
    M = dict(deck=pbr('deck', 'metal_plate_02', (1.15, 1.12, 1.1), (.05, .8), .35), checker=pbr('checker', 'metal_plate', (1.25, 1.1, 1.05), (0, .85), .45, sat=.55), hull=pbr('hull', 'rusty_metal_04', (1, .95, .92), (0, .9), .25), beam=pbr('beam', 'rust_coarse_01', (.9, .9, .9), (0, .95), .2), plank=pbr('plank', 'weathered_brown_planks', (1.1, 1.05, 1), (.05, .95)), dark=pbr('dark', 'rust_coarse_01', (.3, .3, .3)), conc=pbr('conc', 'concrete_floor_damaged_01', (1.25, 1.2, 1.15), (0, .85)), paint=pbr('paint', 'rusty_metal_sheet', (2.3, 2.3, 2.3), (0, .75), .1), tank=pbr('tank', 'rusty_metal_02', (.75, .74, .7), (0, .75), .3), galv=pbr('galv', 'rusty_metal_sheet', (1, 1, 1), (0, .6), .7), mast=pbr('mast', 'rusty_painted_metal', (1.5, 1.25, .5), (0, .8), .2), rail=pbr('rail', 'rusty_painted_metal', (1.9, 1.7, .7), (0, .8), .2), rope=pbr('rope', 'hessian_230', (.55, .5, .42)), cable=pbr('cable', 'rust_coarse_01', (.12, .12, .12)), net=pbr('net', 'hessian_230', (.25, .4, .33), double=True), barn=pbr('barn', 'concrete_wall_008', (1.2, 1.15, 1.0), water=False), fconc=pbr('fconc', 'concrete_wall_008', (.75, .72, .68)), fhull=pbr('fhull', 'rusty_metal_04', (1, 1, 1), (.1, 1), .1), barrel=pbr('barrel', 'rusty_metal_sheet', (2.2, 2.2, 2.2), (0, .7), .2))
    M['stone'] = pbr('stone', 'grey_stone_path', (1.25, 1.25, 1.25), (.12, 1)); M['swall'] = pbr('swall', 'japanese_stone_wall', (.95, .95, .95), (.1, 1))
    M['rock'] = pbr('rock', 'rock_face_03', (1.02, 1.06, 1.12), (.10, .95), sat=.42)
    M['sand'] = pbr('sand', 'damp_beach_sand_02', (1.5, 1.38, 1.2), (.25, 1))
    M['float'] = pbr('float', 'rusty_metal_sheet', (1.5, 1.5, 1.5), (0, .55), water=False)
    for n, c, e in (('glow', (.05, .8, 1), 4), ('warm', (1, .55, .2), 6), ('glass', (.02, .03, .035), 0), ('white', (.8, .8, .8), 0)):
        m = bpy.data.materials.new(n); m.use_nodes = True; b = next(x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = .08; b.inputs['Emission Color'].default_value = (*c, 1); b.inputs['Emission Strength'].default_value = e; M[n] = m
    # 網の抜き絵
    import cv2
    W = 512; a = np.zeros((W, W), 'f4'); yy, xx = np.mgrid[0:W, 0:W] / W * 5; q1 = np.abs(((xx + yy) % 1) - .5); q2 = np.abs(((xx - yy) % 1) - .5); a = ((np.minimum(q1, q2) < .055) | ((q1 < .12) & (q2 < .12))).astype('f4'); cv2.imwrite(WK + '/net.png', cv2.GaussianBlur(a, (0, 0), 1.2) * 255)
    m = M['net']; N = m.node_tree.nodes; t = N.new('ShaderNodeTexImage'); t.image = img(WK + '/net.png', False); m.node_tree.links.new(t.outputs[0], next(x for x in N if x.type == 'BSDF_PRINCIPLED').inputs['Alpha'])
    dn = [i for i, fc in enumerate(P.f) if False]
    op = P.obj('paintable', M); od = D.obj('detail', M); of = F.obj('far', M); oq = Q.obj('pontoon', M); print('faces', len(P.f), len(D.f), len(F.f), len(Q.f))
    sky()
    if 'LAMPS' in globals():  # 屋内の 電灯（焼きこみだけ。bake.py が 太陽の分を ひく時に 消す）
        for x, y, z in LAMPS: l = bpy.data.lights.new('Lamp', 'POINT'); l.energy = globals().get('LE', 520); l.color = (1, .80, .56); l.shadow_soft_size = .35; q = bpy.data.objects.new('Lamp', l); q.location = (x, -z, y); s.collection.objects.link(q)
    bpy.ops.wm.save_as_mainfile(filepath=WK + '/stage.blend')
