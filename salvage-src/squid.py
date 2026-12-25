# ホタルイカの引き揚げ作業員：python squid.py [細かさ] [-s]
import sys; sys.path.insert(0, '.'); from sdf import *; from cloth import clothify
from scipy.spatial import cKDTree
t0 = time.time(); H = float(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1][0] != '-' else .003
S1 = lambda p: (np.abs(p) * [1, 0, 0] + p * [0, 1, 1]).astype('f')
# 立ち姿（足もと y=0、前 +z）。腕は 斜め下に ひらいた形。関節の位置は ゲーム側と 共通
J = dict(hips=(0, .60, 0), spine=(0, .74, 0), chest=(0, .92, 0), neck=(0, 1.085, .005), head=(0, 1.16, .02), sh=(.155, 1.02, 0), el=(.315, .845, -.01), wr=(.465, .69, .03), hip=(.082, .58, 0), kn=(.095, .33, .012), an=(.105, .095, -.01), toe=(.115, .035, .12), m1=(0, 1.34, -.03), m2=(0, 1.50, -.10), m3=(0, 1.66, -.21))
# ---- 頭（なまもの）
Mn = spline([(0, 1.20, .012), (0, 1.25, -.002), (0, 1.32, -.025), (0, 1.43, -.065), (0, 1.55, -.125), (0, 1.66, -.205), (0, 1.735, -.285)], 16); Mr = np.interp(np.linspace(0, 1, 16), [0, .15, .3, .5, .7, .88, 1], [.132, .146, .152, .142, .108, .056, .012])
rs = np.random.default_rng(4); ARM = []
for i in range(5):  # 口もとの腕（左右対称で 計10本、うち2本は長い触腕）
    a = [.018, .052, .083, .106, .112][i]; z0 = [.128, .118, .096, .062, .018][i]; ln = [.17, .20, .19, .17, .28][i]; cu = [.045, .03, .045, .05, .02][i]
    P = [(a, 1.125, z0), (a * 1.14, 1.085, z0 + .030), (a * 1.25 + .004, 1.05 - ln * .2, z0 + .038), (a * 1.3 + cu * .3, 1.05 - ln * .55, z0 + .028), (a * 1.25 + cu, 1.05 - ln * .82, z0 + .045), (a * 1.2 + cu * 1.5, 1.05 - ln * .86, z0 + .075)]; ARM.append((spline(P, 13), np.linspace(1, 0, 13) ** .7 * (.0245 if i < 4 else .017) + .0045))
EYE = np.array([.108, 1.205, .083]); ER = .052
def head(p):
    s = S1(p); D = {}
    h = ell(s, (0, 1.195, .015), (.125, .112, .122)); h = smin(h, ell(s, (.085, 1.205, .055), (.062, .068, .068)), .03); h = smin(h, cap(s, (0, 1.05, .0), (0, 1.17, .01), .068, .09), .03)
    ey = L(s - EYE.astype('f')); h = smax(h, -(ey - ER * 1.03), .006); lid = np.abs(ey - ER * 1.05) - .0085; dirv = (s - EYE.astype('f')) @ np.array([.60, .10, .79], 'f'); lid = np.maximum(lid, np.abs(dirv - .020) - .013); up = np.maximum(np.abs(ey - ER * 1.1) - .007, -(s[:, 1] - EYE[1] - .030 + .25 * (s[:, 0] - EYE[0]))); up = np.maximum(up, -dirv - .02); h = smin(h, lid, .012); h = smin(h, up, .01)
    m = chain(s, Mn, Mr); m = smax(m, -(s[:, 1] * .93 + s[:, 2] * -.36 - 1.150), .012)  # 外とう膜のふち
    lip = np.abs(s[:, 1] * .93 + s[:, 2] * -.36 - 1.158) - .009; r2 = chain(s, Mn[:4], Mr[:4] + .008); m = smin(m, np.maximum(lip, r2), .01)
    d = np.array(Mn[-1]) - Mn[9]; d /= np.linalg.norm(d); nrm = np.cross(d, [1, 0, 0]); q = s - np.array(Mn[11], 'f'); u = q @ d.astype('f'); n = q @ nrm.astype('f'); x = s[:, 0]
    wv = .012 * np.sin(u * 45 + x * 20); w = np.clip(x / .20, 0, 1); f = np.maximum(np.hypot((u + .012 + .28 * np.clip(x - .06, 0, 1)) / .10, x / .215) - 1, -1) * .09; f = np.maximum(f, np.abs(n - wv * w - .03 * w * w) - (.013 * (1 - w) + .0042)); m = smin(m, f, .02)
    D['skin'] = h; D['mant'] = m; a = None
    for P, R in ARM: e = chain(s, P, R); a = e if a is None else np.minimum(a, e)
    D['arm'] = a; return D
def fhead(p): D = head(p); return np.minimum(smin(D['skin'], D['arm'], .016), D['mant'])
# ---- 服（からだ・そで・ズボン）
def limb(p, P, R): return chain(p, spline(P, 14), np.interp(np.linspace(0, 1, 14), np.linspace(0, 1, len(R)), R))
def coat(p):
    s = S1(p); t = ell(s, (0, .97, -.005), (.165, .135, .118)); t = smin(t, ell(s, (0, .78, .0), (.15, .20, .122)), .06); t = smax(t, .625 - s[:, 1], .01); a = limb(s, [J['sh'], J['el'], J['wr']], [.078, .068, .063, .058, .063]); d = smin(t, a, .045)
    col = np.abs(np.hypot(s[:, 0] / 1.0, (s[:, 2] - .008) / .95) - .112 - .22 * (s[:, 1] - 1.07)) - .012; col = np.maximum(col, np.abs(s[:, 1] - 1.075 - .1 * (-p[:, 2])) - .045); return smin(d, col, .015)
def pants(p): s = S1(p); l = limb(s, [J['hip'], J['kn'], (.105, .20, 0)], [.092, .078, .07, .072, .082]); return smin(l, ell(s, (0, .60, 0), (.145, .085, .112)), .03)
def folds(v, n, w, ax, f0=1.):
    """布のしわ：関節のまわりに 斜めのしわ、下にたまる しわ"""
    a = noise3(v * [1, 1, 1] @ ax, 9 * f0, 3, 3); b = noise3(v @ ax, 19 * f0, 8, 3); r = 1 - np.abs(a) * 2.6; r2 = 1 - np.abs(b) * 2.6; return (np.clip(r, -.3, 1) ** 3 * .010 + np.clip(r2, -.2, 1) ** 3 * .0042) * w
def hand(p, sg=1):  # 握った手袋（右手、手首が原点、指先は -y 側、握りの軸は z）
    d = rbox(p, (0, -.045, 0), (.021, .038, .036), .018); d = smin(d, cap(p, (0, .02, 0), (0, -.02, 0), .034, .030), .02)
    for i, z in enumerate((.030, .010, -.011, -.031)): r = [.0125, .0132, .0128, .0112][i]; d = smin(d, chain(p, [(-.004, -.080, z), (-.026, -.098, z), (-.052, -.090, z), (-.056, -.066, z), (-.040, -.054, z)], [r, r, r * .95, r * .9, r * .8]), .006)
    d = smin(d, chain(p, [(-.008, -.022, .034), (-.030, -.034, .050), (-.052, -.050, .044), (-.064, -.062, .028)], [.017, .015, .0135, .011]), .01); cuff = np.abs(np.hypot(p[:, 0], p[:, 2]) - .047 - .12 * np.clip(p[:, 1] - .0, 0, 1)) - .0045; cuff = np.maximum(cuff, np.abs(p[:, 1] - .045) - .045); return smin(d, cuff, .012)
def boot(p):  # 右の長ぐつ（くるぶし基準でなく 体の座標）
    a = np.array(J['an']); q = p - np.array([a[0], 0, a[2]], 'f'); sh = np.abs(np.hypot(q[:, 0], q[:, 2] + .004) - (.058 + .055 * np.clip((q[:, 1] - .1) / .25, 0, 1))) - .005; sh = np.maximum(sh, np.abs(q[:, 1] - .20) - .115); sh = smin(sh, np.maximum(np.hypot(q[:, 0], q[:, 2] + .004) - .058, np.abs(q[:, 1] - .10) - .04), .02); f = ell(q, (.004, .052, .066), (.052, .05, .118)); f = smin(f, ell(q, (0, .055, -.02), (.047, .055, .055)), .03); f = smin(f, ell(q, (.004, .052, .13), (.052, .043, .056)), .02); f = np.maximum(f, .012 - q[:, 1]); d = smin(f, sh, .03)
    so = np.maximum(np.minimum(ell(q, (.004, .012, .078), (.060, .09, .116)), ell(q, (0, .012, -.022), (.052, .09, .062))), np.abs(q[:, 1] - .012) - .0125); tr = np.maximum(so, .008 - q[:, 1] + .006 * (np.sin(q[:, 2] * 240) > 0)); rim = np.hypot(np.hypot(q[:, 0], q[:, 2] + .004) - .113, q[:, 1] - .312) - .008; return np.minimum(np.minimum(d, tr), rim)
A = lambda *c: np.array([c], 'f')
def mix(a, b, t): t = np.clip(np.asarray(t, 'f'), 0, 1)[:, None]; return a * (1 - t) + b * t
def fin(name, fn, lo, hi, h, sh, tris): v, f = mesh(fn, lo, hi, h); n = normals(v, f); AO[name] = sdfao(fn, v, n); r = sh(v, n); v2, C, M = r; print(name, len(v), round(time.time() - t0, 1)); return v2, f, np.clip(C, .002, 1), np.clip(M, 0, 1)
def shHead(v, n):
    D = head(v.astype('f')); lb = np.argmin(np.stack([D['skin'], D['mant'], D['arm']], 1), 1); s = S1(v); nn = noise3(v, 16, 1, 4); nf = noise3(v, 90, 2, 2); c1, c2, i1 = cell(np.c_[np.arctan2(v[:, 0], v[:, 2]) * .16, v[:, 1] + v[:, 2] * .3] * 150, 1); c3, c4, i2 = cell(np.c_[np.arctan2(v[:, 0], v[:, 2]) * .16, v[:, 1] + v[:, 2] * .3] * 42, 5)
    disp = nn * .0028 + nf * .0007 + np.clip(.5 - c1, 0, 1) * .0011; top = np.clip((n[:, 1] - n[:, 2] * .2 + .3), 0, 1)
    C = np.repeat(A(.50, .20, .15), len(v), 0); C = mix(C, A(.62, .40, .33), (noise3(v, 6, 9, 3) + .1) * 1.5); C = mix(C, A(.21, .035, .03), np.clip((.42 + .22 * top - c1) * 5, 0, 1) * .8); C = mix(C, A(.10, .02, .025), np.clip((.33 - c3) * 7, 0, 1) * (i2 > .45) * .85); C = mix(C, A(.23, .045, .04), top * .45 * (lb == 1)); C = mix(C, A(.68, .46, .40), np.clip(-n[:, 1], 0, 1) * .6)
    # 発光器（青緑の粒）
    q1, _, qi = cell(np.c_[np.arctan2(v[:, 0], v[:, 2]) * .15, v[:, 1] * 1.0 + v[:, 2] * .3] * 30, 11); gl = np.clip((.135 - q1) * 22, 0, 1) * (qi > .35) * (lb != 2) * (1 - top * .6); tip = np.zeros(len(v)); suck = np.zeros(len(v))
    for P, R in ARM[:4]:
        for k in (12, 11, 10): tip = np.maximum(tip, np.clip(1.5 - L(s - P[k]) / (.0085 - .001 * (12 - k)), 0, 1))
        for k in range(2, 10): dd = L(s - (P[k] - [0, 0, R[k] * .9])); suck = np.maximum(suck, np.clip(1.3 - dd / (R[k] * .55), 0, 1))
    gl = np.maximum(gl, tip); disp += gl * .0012 + suck * .0018; C = mix(C, A(.72, .55, .48), suck * .8); C = mix(C, A(.35, .85, .9), gl); C *= 1 + nn[:, None] * .3; ey = np.clip(1.5 - np.abs(L(s - EYE) - ER * 1.1) / .012, 0, 1); C = mix(C, A(.10, .025, .03), ey * .65)
    return v + n * disp[:, None], C, np.stack([np.clip(.24 + nn * .1, .1, 1), gl, np.zeros(len(v))], 1)
def shCloth(v, n, kind, cv=None):
    s = S1(v); w = np.ones(len(v)); arm = np.clip((s[:, 0] - .16) / .05, 0, 1)
    if kind == 'coat':
        el = np.exp(-((L(s - J['el'])) / .085) ** 2); sh = np.exp(-((L(s - J['sh'])) / .11) ** 2); wa = np.exp(-((s[:, 1] - .68) / .06) ** 2); w = .35 + el * 1.0 + sh * .6 + wa * .9 + .6 * np.exp(-L(s - J['wr']) / .07); ax = np.array([[1., .5, 0], [.4, .55, .2], [0, .2, 1.]]); d = np.zeros(len(v))
    else: kn = np.exp(-((s[:, 1] - .33) / .09) ** 2); w = .5 + kn + .8 * np.exp(-((s[:, 1] - .22) / .05) ** 2) + .5 * np.exp(-((s[:, 1] - .56) / .05) ** 2); d = np.zeros(len(v))
    C = np.repeat(A(.72, .70, .66) if kind == 'coat' else A(.085, .10, .095), len(v), 0); seam = np.zeros(len(v)); met = np.zeros(len(v)); tint = np.full(len(v), 1. if kind == 'coat' else 0.)
    if kind == 'coat':
        for e in (np.abs(v[:, 0]) + (v[:, 2] < 0) * 9, np.abs(s[:, 0] - .145 + (s[:, 1] - 1.0) * .12) + (s[:, 1] < .84) * 9): seam = np.maximum(seam, np.clip(1 - np.abs(e - .012) / .003, 0, 1)); d += np.where((e < .012) & (e > -.1), .0022, 0)
        for y in (.72, .80, .88, .96, 1.03):  # 真ちゅうの留め具
            q = np.hypot(v[:, 0], v[:, 1] - y) + (v[:, 2] < 0) * 9; m = np.clip((.0115 - q) / .002, 0, 1); d += m * .005 * (1 - (q / .013).clip(0, 1) ** 4 * .6); C = mix(C, A(.62, .40, .14), m); met = np.maximum(met, m); tint *= 1 - m; seam *= 1 - m
        pk = np.maximum(np.abs(s[:, 0] - .085) - .038, np.abs(s[:, 1] - .735) - .034) + (v[:, 2] < .02) * 9; d += np.clip(-pk / .003, 0, 1) * .005; fl = np.maximum(np.abs(s[:, 0] - .085) - .041, np.abs(s[:, 1] - .762) - .012) + (v[:, 2] < .02) * 9; d += np.clip(-fl / .003, 0, 1) * .004; seam = np.maximum(seam, np.clip(1 - np.abs(pk + .006) / .0018, 0, 1))
        rf = np.exp(-((np.abs(s[:, 0] - .26 + (s[:, 1] - .9) * .9)) / .016) ** 8) * arm; C = mix(C, A(.70, .72, .72), rf * .9); tint *= 1 - rf * .95; d += rf * .0012
    d -= seam * .0018; nn = noise3(v, 13, 5, 4); nf = noise3(v, 60, 6, 3); hi = np.clip(cv, -1, 1); wear = np.clip(hi * 1.6 + nf * .9 - .55, 0, 1); C = mix(C, A(.88, .85, .78) if kind == 'coat' else A(.22, .22, .2), wear * .45); dirt = np.clip(nn * 1.6 + .12 - hi * .8 + np.clip(.75 - v[:, 1], 0, 1) * .7, 0, 1); C = mix(C, A(.17, .125, .085), dirt * .5); C *= (1 + nf[:, None] * .12); wv = (np.sin((v[:, 0] + v[:, 2]) * 1500) * np.sin(v[:, 1] * 1500)) * .00012
    return (d + wv), C, np.stack([np.clip(.42 + dirt * .28 - wear * .1 - met * .15, .15, 1), met * 0, tint * (1 - dirt * .35)], 1)
def shHand(v, n):
    nn = noise3(v, 34, 3, 3); d = nn * .0016 + np.clip(1 - np.abs(noise3(v, 60, 9, 2)) * 5, 0, 1) * .0009; g = np.clip((-v[:, 1] - .02) / .02, 0, 1); c1, c2, _ = cell(np.c_[v[:, 2], v[:, 1]] * 260, 3); d += g * np.clip(.4 - c1, 0, 1) * .0012; C = np.repeat(A(.10, .105, .10), len(v), 0); C = mix(C, A(.30, .13, .05), g * .65); C = mix(C, A(.25, .22, .18), np.clip(nn * 2 - .3, 0, 1) * .4); return v + n * d[:, None], C, np.stack([.45 + nn * .15, nn * 0, nn * 0], 1)
def shBoot(v, n):
    nn = noise3(v, 14, 3, 4); nf = noise3(v, 70, 4, 3); cr = np.exp(-((v[:, 1] - .115) / .035) ** 2) * np.clip(1 - np.abs(np.sin(v[:, 1] * 190 + nn * 4)) * 1.6, 0, 1); d = -cr * .004 + nn * .002; so = v[:, 1] < .026; C = np.repeat(A(.045, .055, .05), len(v), 0); C[so] = [.16, .10, .055]; rim = np.abs(v[:, 1] - .312) < .012; C[rim] = [.32, .10, .03]; mud = np.clip(nn * 1.7 + (.16 - v[:, 1]) * 4, 0, 1); C = mix(C, A(.17, .13, .09), mud * .75); C = mix(C, A(.2, .2, .18), np.clip(nf * 3 - 1, 0, 1) * .3); return v + n * d[:, None], C, np.stack([np.clip(.22 + mud * .5, 0, 1), nn * 0, nn * 0], 1)
P = {}; AO = {}
P['head'] = fin('head', fhead, (-.27, .93, -.36), (.27, 1.80, .27), H * .8, shHead, 0); 
def garment(kind, fn, inner, lo, hi, pin, grow):
    rest, sim, f = clothify(kind, fn, inner, lo, hi, pin, grow); nr = normals(rest, f); n = normals(sim, f)
    e = np.r_[f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]; nb = np.zeros_like(sim); ct = np.zeros(len(sim)); q = sim.copy()
    for _ in range(6): nb[:] = 0; ct[:] = 0; [np.add.at(nb, e[:, i], q[e[:, 1 - i]]) for i in (0, 1)]; [np.add.at(ct, e[:, i], 1) for i in (0, 1)]; q = nb / ct[:, None]
    cv = ((sim - q) * n).sum(1) / .0022; d, C, M = shCloth(rest, nr, kind, cv); C = C * np.clip(1 + cv * .28, .45, 1.2)[:, None]; AO[kind] = sdfao(fn, rest, nr) * np.clip(1 + cv * .3, .45, 1); M[:, 2] = np.clip(M[:, 2], 0, 1); P[kind] = (sim + n * d[:, None], f, np.clip(C, .002, 1), np.clip(M, 0, 1)); print(kind, len(sim), round(time.time() - t0, 1))
def coatIn(p): s = S1(p); t = ell(s, (0, .94, -.005), (.135, .16, .095)); t = smin(t, ell(s, (0, .74, 0), (.125, .17, .098)), .05); return np.minimum(t, limb(s, [J['sh'], J['el'], (.485, .67, .03)], [.052, .044, .040, .038, .038]))
def pantsIn(p): s = S1(p); return np.minimum(limb(s, [J['hip'], J['kn'], (.106, .12, 0)], [.074, .058, .05, .05, .055]), ell(s, (0, .62, 0), (.125, .08, .095)))
def pinC(v): s = S1(v); return np.maximum(np.maximum(np.clip((v[:, 1] - 1.03) / .03, 0, 1) * (s[:, 0] < .15), np.clip((.065 - L(s - J['wr'])) / .02, 0, 1)), np.clip((.665 - v[:, 1]) / .02, 0, 1) * (s[:, 0] < .2))
def pinP(v): return np.maximum(np.clip((v[:, 1] - .62) / .03, 0, 1), np.clip((.20 - v[:, 1]) / .02, 0, 1))
garment('coat', coat, coatIn, (-.60, .56, -.22), (.60, 1.20, .22), pinC, .17); garment('pants', pants, pantsIn, (-.26, .0, -.18), (.26, .74, .18), pinP, .2)
P['hand'] = fin('hand', hand, (-.09, -.13, -.08), (.08, .11, .09), H * .55, shHand, 0); P['boot'] = fin('boot', boot, (-.03, -.01, -.15), (.24, .34, .22), H * .75, shBoot, 0)
s = fresh(); tri = dict(head=8000, coat=6500, pants=2600, hand=1100, boot=1200); his = []; los = []
# 焼くときに 重ならないよう はなして置く
off = dict(head=(0, 2, 0), coat=(0, 0, 0), pants=(0, -2, 0), hand=(2, 0, 0), boot=(2, 2, 0))
for k, (v, f, C, M) in P.items():
    h_ = mkobj('hi_' + k, v + off[k], f, C); vattr(h_, 'A', AO[k]); c = h_.data.color_attributes.new('M', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[M, np.ones(len(v))].astype('f').ravel()); his.append(h_); los.append(lowpoly(h_, tri[k], k))
active(los[0], *los[1:]); 
for l in los: g = l.vertex_groups.new(name=l.name); g.add(range(len(l.data.vertices)), 1., 'ADD')
bpy.ops.object.join(); lo = bpy.context.object; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale(); bpy.ops.uv.pack_islands(margin=.004); bpy.ops.object.mode_set(mode='OBJECT'); lo.name = 'squid'
R = bakeset(his, lo, 2048, S + '/work/squid.npz', .014, 16, ('M',)); print('bake', time.time() - t0)
for h_ in his: bpy.data.objects.remove(h_)
names = [g.name for g in lo.vertex_groups]
for v in lo.data.vertices: o = off[names[v.groups[0].group]]; v.co.x -= o[0]; v.co.z -= o[1]
lo.data.update(); lo.data.materials.clear(); lo.data.materials.append(bakedmat('squid', R, spec=.25)); bpy.ops.wm.save_as_mainfile(filepath=S + '/work/squid.blend'); print('done', time.time() - t0)
if '-s' in sys.argv:
    # 手と長ぐつを 仮に 体に付けて ながめる
    for sg in (1, -1): bpy.ops.mesh.primitive_uv_sphere_add(radius=ER, segments=32, ring_count=16, location=(sg * EYE[0], -EYE[2], EYE[1])); e = bpy.context.object; m = bpy.data.materials.new('e'); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'); b.inputs['Base Color'].default_value = (.01, .01, .012, 1); b.inputs['Roughness'].default_value = .03; e.data.materials.append(m)
    sheet([lo], [(1.5, 1.35, 2.5, 0, .85, 0, 55), (.45, 1.32, .85, 0, 1.24, 0, 50), (-1.2, 1.5, -2.2, 0, .9, 0, 55)], S + '/work/squid', 640, 760, 20)
