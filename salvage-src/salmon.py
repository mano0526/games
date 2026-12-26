# さびたシャケ：python salmon.py 種類 細かさ [-s 確認の絵]。lean=ハシリ・コツブ、ほかは 大物ごとの 専用の体（KS）。うろこ・さび・フジツボの作り方は 全員同じ
import sys; sys.path.insert(0, '.'); from sdf import *
KIND = sys.argv[1] if len(sys.argv) > 1 else 'lean'; t0 = time.time()
from kinds import KS, iron, pattern; Q = KS.get(KIND); HU = KIND == 'hump' or bool(Q and Q.get('hu')); RES = Q['res'] if Q else 2048
# 体：前が +z、長さ約1.3m（hump は同じ長さで太く・せなかが盛り上がる）
Z = np.linspace(-.62, .60, 60); q = (Z + .62) / 1.22
prof = lambda xs, ys: np.interp(q, xs, ys)
top = prof([0, .06, .18, .35, .55, .72, .84, .93, 1], [.045, .05, .085, .135, .165, .16, .128, .085, .05]) if not HU else prof([0, .06, .18, .35, .52, .66, .76, .84, .93, 1], [.05, .058, .11, .2, .30, .325, .26, .17, .10, .055])
bot = prof([0, .06, .18, .35, .55, .72, .84, .93, 1], [.045, .048, .08, .135, .17, .165, .13, .09, .04]) * (1.12 if HU else 1); wid = prof([0, .06, .2, .4, .6, .78, .88, .95, 1], [.018, .022, .05, .085, .105, .108, .095, .07, .035]) * (1.3 if HU else 1)
if Q: top, bot, wid = (prof(*Q[k]) for k in ('top', 'bot', 'wid'))
from scipy.ndimage import gaussian_filter1d as gf
top, bot, wid = (gf(a, 2., mode='nearest') for a in (top, bot, wid))
def body(p):
    z = np.clip(p[:, 2], -.62, .60); t = np.interp(z, Z, top); b = np.interp(z, Z, bot); w = np.interp(z, Z, wid); y = p[:, 1]; h = np.where(y > 0, t, b); k = np.sqrt((np.abs(p[:, 0]) / w) ** 2.2 + (np.abs(y) / h) ** 2.0 + 1e-9); d = (k - 1) * np.minimum(w, h) * np.clip(.55 + .5 * np.minimum(1, k), .5, 1); return np.hypot(np.maximum(d, 0), p[:, 2] - z) * np.where(d > 0, 1, 0) + np.where(d > 0, 0, np.maximum(d, np.abs(p[:, 2]) - .62))
S1 = lambda p: np.abs(p) * [1, 0, 0] + p * [0, 1, 1]  # 左右対称
def fin(p, root, tip, th=.006, sweep=0.):
    """root,tip: 折れ線。うすい膜。p は対称化ずみ"""
def sheet2(u, v, w, poly, th):  # (u,v) 平面の多角形、w=厚さ方向（遠い点は おおまかに）
    P = np.array(poly, 'f'); th = np.broadcast_to(np.asarray(th, 'f'), u.shape); lo, hi = P.min(0), P.max(0); far = np.maximum(np.maximum(np.maximum(lo[0] - u, u - hi[0]), np.maximum(lo[1] - v, v - hi[1])), np.abs(w) - th); m = far < .03; o = np.maximum(far, .03 * 0 + far)
    if m.any(): o = far.astype('f').copy(); o[m] = _sheet(u[m], v[m], w[m], P, th[m])
    return o
def _sheet(u, v, w, P, th):
    P = np.array(P, 'f'); n = len(P); pt = np.stack([u, v], 1); d = np.full(len(u), 1e9); s = np.ones(len(u))
    for i in range(n):
        a, b = P[i], P[(i + 1) % n]; e = b - a; q = pt - a; t = np.clip((q @ e) / (e @ e), 0, 1); d = np.minimum(d, ((q - t[:, None] * e) ** 2).sum(1)); c1 = pt[:, 1] >= a[1]; c2 = pt[:, 1] < b[1]; c3 = e[0] * q[:, 1] > e[1] * q[:, 0]; fl = (c1 & c2 & c3) | (~c1 & ~c2 & ~c3); s = np.where(fl, -s, s)
    d2 = s * np.sqrt(d); return np.maximum(d2, np.abs(w) - th)
rs = np.random.default_rng(3)
def ragged(P, n=5, a=.02):  # ひれのふちを ぼろぼろに
    o = []
    for i in range(len(P)):
        A, B = np.array(P[i]), np.array(P[(i + 1) % len(P)]); m = np.linalg.norm(B - A); k = max(1, int(m / .02)) if i in RG else 1
        for j in range(k): t = j / k; o.append(A + (B - A) * t + (rs.normal(size=2) * a * .5 + (0 if j % 2 else -a) * np.array([A[1] - B[1], B[0] - A[0]]) / max(m, 1e-6) * -.6 if j else 0))
    return o
RG = {2, 3}; tail = ragged([(-.56, .03), (-.60, .06), (-.88, .24), (-.79, .0), (-.88, -.23), (-.60, -.06), (-.56, -.03)], a=.022); RG = {1, 2}
yt = (.13 if not HU else .27); dors = ragged([(.13, yt - .03), (.06, yt + .14), (-.13, yt + .07), (-.17, yt - .06)], a=.016); adip = ragged([(-.36, .07), (-.42, .15), (-.46, .13), (-.43, .055)], a=.008); anal = ragged([(-.24, -.10), (-.33, -.235), (-.42, -.16), (-.41, -.05)], a=.014); pel = ragged([(0, 0), (.03, .15), (-.06, .17), (-.09, .02)], a=.012); pec = ragged([(0, 0), (.02, .20), (-.08, .24), (-.10, .03)], a=.014)
hz = .39  # えらの後ろ
JW = 1.35 if HU else 1.
HS = 1.; C0 = np.array([0, -.055, .45], 'f'); TL = 1.; PA = .95
if Q:
    HS, JW, TL, PA = Q.get('hs', 1.), Q.get('jw', 1.), Q.get('tl', 1.), Q.get('pa', .95); RG = {1, 2, 3}; dors = ragged(Q['dors'], a=.016); RG = {2, 3}; tail = ragged(Q['tail'], a=.022)
    if 'pec' in Q: RG = {1, 2}; pec = ragged(Q['pec'], a=.014)
PC = (.075 * (1.3 if HU else 1), -.09, .33); PL = (.05, -.135, -.06)
if Q: at = lambda a, z: float(np.interp(z, Z, a)); PC = (at(wid, .33) * .72, -at(bot, .33) * .55, .33); PL = (at(wid, -.06) * .42, -at(bot, -.06) * .86, -.06)
def parts(p):
    s = S1(p).astype('f'); x, y, z = s.T; D = {}
    b = body(p); s0 = s; s = (s - C0) / HS + C0; x, y, z = s.T
    # あご：上あごは かぎ鼻、下あごは 開いて しゃくれる
    up = chain(s, spline([(0, .02, .46), (.0, .022, .56), (0, .012, .66), (0, -.02, .725), (0, -.066, .742)], 9), np.array([.085, .078, .07, .06, .05, .042, .034, .026, .014]) * (1.12 if HU else 1)); up = smin(up, ell(s, (.036, .01, .55), (.045, .055, .12)), .03)
    dn = chain(s, spline([(.05, -.075, .44), (.045, -.125, .54), (.022, -.165, .63), (.0, -.165, .69), (0, -.115, .725)], 9), np.array([.042, .036, .034, .032, .031, .03, .028, .02, .008]) * JW); dn = smin(dn, ell(s, (0, -.135, .56), (.05, .025, .10)), .025)
    mouth = ell(s, (0, -.058, .64), (.062, .036, .15)); throat = ell(s, (0, -.06, .52), (.05, .038, .10))
    up = up * HS; dn = dn * HS; mouth = mouth * HS; throat = throat * HS
    f = smin(b, up, .05); f = smin(f, dn, .035); f = smax(f, -mouth, .012); f = smax(f, -throat, .015)
    # えらぶた・目のくぼみ・ほほ骨
    gx = np.interp(s0[:, 2], Z, wid); g = ell(s, (gx.mean() * 0 + .062 * (1.25 if HU else 1), -.012, .43), (.052, .125, .10)); f = smin(f, g, .012); f = smin(f, ell(s, (.052, .052, .535), (.036, .026, .055)), .02); f = smax(f, -ell(s, (.098, .034, .555), (.034, .026, .026)) * HS, .008); D['body'] = f
    # 歯
    tt = None
    for i in range(9):
        zt = .53 + i * .022; xt = .048 * math.sqrt(max(0, 1 - ((zt - .53) / .2) ** 2)) + .006; l = .022 + .016 * (i % 3 == 1) + .02 * (i > 6); l *= TL
        for (yy, sg) in ((-.028 - .02 * (i / 8) ** 2, -1), (-.105 - .035 * (i / 8), 1)):
            e = cap(s, (xt * (.98 if sg < 0 else .8), yy - sg * (.022 if Q else .008), zt), (xt * .9 * (1 if sg < 0 else .75), yy + sg * l, zt + .008), .0062, .0012); tt = e if tt is None else np.minimum(tt, e)
    D['teeth'] = tt * HS; D['tongue'] = ell(s, (0, -.10, .55), (.026, .012, .09)) * HS; s = s0; x, y, z = s.T
    fl = sheet2(z, p[:, 1], p[:, 0], tail, .0045 + .02 * np.clip((z + .72) / .2, 0, 1)); fl = np.minimum(fl, sheet2(z, p[:, 1], p[:, 0], dors, .005)); fl = np.minimum(fl, sheet2(z, p[:, 1], p[:, 0], adip, .006)); fl = np.minimum(fl, sheet2(z, p[:, 1], p[:, 0], anal, .005))
    for (c, a, P) in ((PC, PA, pec), (PL, 1.15, pel)): o = s - np.array(c, 'f'); u = o[:, 0] * math.cos(a) - o[:, 1] * math.sin(a); n = o[:, 0] * math.sin(a) + o[:, 1] * math.cos(a); fl = np.minimum(fl, sheet2(o[:, 2], u, n, P, .0048))
    D['fin'] = fl; D['iron'] = iron(KIND, s, p) if Q else np.full(len(p), 9., 'f'); return D
def f(p): D = parts(p); return np.minimum(np.minimum(smin(D['body'], D['fin'], .018), D['teeth']), np.minimum(D['tongue'], D['iron']))
h = float(sys.argv[2])
v, F = mesh(f, *(Q['box'] if Q else ((-.36, -.42, -.92), (.36, .50, .80))), h); print('mesh', len(v), time.time() - t0)
n = normals(v, F); D = parts(v.astype('f')); lab = np.argmin(np.stack([D['body'], D['fin'] - 0., D['teeth'], D['tongue'], D['iron']], 1), 1); x, y, z = v.T
isfin = np.clip((D['body'] - .004) / .012, 0, 1) * (lab == 1); fl = isfin[:, None]
# うろこ：体にそった座標で 六角にならべる
per = np.interp(z, Z, (top + bot) / 2 + wid) * 1.55; ang = np.arctan2(np.abs(x) * np.interp(z, Z, (top + bot) / 2) / np.interp(z, Z, wid), y); a1 = ang * .155; pit = .0135 if not HU else .017
u = z / pit; w = a1 / pit * 1.05; row = np.floor(u); best = np.full(len(v), -9.); sid = np.zeros(len(v))
for k in range(-1, 2):
    r_ = row + k; c = np.floor(w + .5 * (r_ % 2)) + .5 - .5 * (r_ % 2)
    for j in (-1, 0, 1): dd = np.hypot((u - (r_ + .5)) * .72, w - (c + j)); hh = np.where(dd < .72, (1 - (dd / .72) ** 4) * .35 + (u - r_) * -.42 + .45, -9); m = hh > best; best = np.where(m, hh, best); sid = np.where(m, np.sin(r_ * 12.9898 + (c + j) * 78.233) * 43758.5453 % 1, sid)
best = np.clip(best, 0, 1); head = np.clip((z - (hz - .055)) / .03 - 0, 0, 1); jawin = np.clip((-ell((np.c_[np.abs(x), y, z].astype('f') - C0) / HS + C0, (0, -.06, .60), (.066, .05, .19))) / .012, 0, 1) * (z > .42)
nn = noise3(v, 7, 1, 4); nf = noise3(v, 45, 2, 3); nb = noise3(v, 3.1, 8, 3); wound = np.clip((nb - .28) / .06, 0, 1) * (1 - head) * (1 - isfin) * (KIND != 'obi'); miss = (sid > .93) & (nn > -.1)
sc = (1 - head) * (1 - isfin) * np.clip((z + .60) / .06, 0, 1) * (lab == 0); disp = (lab == 4) * noise3(v, 30, 61, 3) * .0022 + sc * (best * .0026 * (1 - miss * .8)) * (1 - wound)
ray = np.where(z < -.6, np.sin(np.arctan2(y, z + .50) * 95), np.where(np.abs(x) > .09, np.sin(np.arctan2(np.abs(x), z - np.where(z > .1, .33, -.06)) * 60), np.sin((z * .8 + y * .5) * 330))); disp += isfin * (ray * .0011 + nf * .0006)
c1, c2, _ = cell(np.c_[z, ang * .16] * 34, 3); disp += head * (lab == 0) * (nf * .0008 + np.clip(c2 - c1, 0, .22) * .004) - wound * .0035 + wound * nf * .003 + nn * .0025
gl = np.clip(1 - np.abs(np.hypot((z - .43) / 1.0, (y + .012) * .8) - .103) / .006, 0, 1) * (z < .43) * (lab == 0); disp -= gl * .007; ll = np.clip(1 - np.abs(y - .012 - .01 * np.sin(z * 6)) / .0035, 0, 1) * sc; disp += ll * .0012
v2 = v + n * disp[:, None]; n = normals(v2, F)
# 色：産卵期の赤と くすんだ緑、銀色の名残、さびと フジツボの白
def mix(a, b, t): return a * (1 - t[:, None]) + b * t[:, None]
A = lambda *c: np.array([c], 'f'); back = np.clip((y / np.interp(z, Z, top) + .1) / .8, 0, 1); bel = np.clip((-y / np.interp(z, Z, bot) - .35) / .5, 0, 1)
red = A(.34, .045, .03) if not HU else A(.27, .05, .045); grn = A(.055, .085, .05); C = np.repeat(red, len(v), 0); st = np.clip((noise3(np.c_[z * 1.6, y * .35, x * .2], 6.5, 5, 3) + .05) * 3.2, 0, 1); C = mix(C, A(.17, .035, .05), st * .8); C = mix(C, grn, back ** .8 * .9); C = mix(C, A(.40, .27, .2), bel * .85); C *= (.72 + .5 * sid[:, None] * sc[:, None] + .28 * (1 - sc[:, None])); C = mix(C, A(.5, .47, .42), (sid > .8) * sc * .5 * (1 - back)); C *= (.62 + .5 * np.clip(best, 0, 1)[:, None]) * sc[:, None] + (1 - sc[:, None])
C = mix(C, mix(np.repeat(A(.07, .1, .055), len(v), 0), A(.16, .13, .075), np.clip(-y * 9, 0, 1)), head * .92 * (lab == 0)); sp = np.clip((noise3(v, 38, 11, 2) - .28) * 9, 0, 1) * np.clip(back + .25 * head, 0, 1); C = mix(C, A(.012, .013, .01), sp * .8); C = mix(C, A(.30, .10, .085), isfin * .75); C = mix(C, A(.05, .035, .03), isfin * np.clip(-ray, 0, 1) * .55); C = mix(C, A(.33, .035, .03) * (1 + nf[:, None] * .5), wound); C = mix(C, A(.23, .04, .045), jawin); C = mix(C, A(.012, .004, .004), np.clip((.50 - z) / .08, 0, 1) * jawin); C = mix(C, A(.62, .53, .34), (lab == 2) * 1.); C = mix(C, A(.35, .09, .09), (lab == 3) * 1.); C = mix(C, A(.02, .012, .01), gl * .8)
ru = np.clip((noise3(v, 5.2, 21, 5) - .12) * 4, 0, 1) * (1 - jawin) * (lab < 2); C = mix(C, A(.20, .075, .02) * (1 + nf[:, None]), ru * .5); wh = np.clip((noise3(v, 11, 31, 4) - .34) * 10, 0, 1) * (1 - jawin) * (lab < 2); C = mix(C, A(.42, .41, .35), wh * .7)
if Q: # 種類ごとの 模様：うろこの 1まい1まいに のせる（平らに 塗りつぶさない）
    pt, pc = pattern(KIND, x, y, z, nn, nb, back, noise3, v); pt = np.clip(pt, 0, 1) * (1 - jawin) * (1 - wound) * (lab < 2) * (1 - ru * .5) * (1 - wh * .8) * (1 - .55 * head); C = mix(C, pc * (.55 + .6 * sid[:, None] * sc[:, None] + .35 * (1 - sc[:, None])) * (.7 + .4 * np.clip(best, 0, 1)[:, None]), pt * .86)
IR = lab == 4; ir1 = np.clip((noise3(v, 9, 41, 5) + .10) * 3, 0, 1); C = np.where(IR[:, None], mix(A(.075, .072, .07) * (1 + nf[:, None] * .5), mix(np.repeat(A(.22, .075, .022), len(v), 0), A(.085, .03, .014), np.clip(nf * 2 + .4, 0, 1)), ir1), C); C = mix(C, A(.45, .44, .38), IR * np.clip((noise3(v, 13, 51, 4) - .40) * 9, 0, 1) * .8)
C *= (1 + nn[:, None] * .25); C = np.clip(C, .002, 1)
rough = np.clip(.30 - .1 * best * sc + .14 * ru + .35 * wh + .08 * nf - .12 * jawin - .1 * wound, .08, .95); met = np.clip(sc * (sid > .55) * .35 * (1 - ru) * (1 - back * .6), 0, 1); rough = np.where(IR, .42 + .4 * ir1, rough); met = np.where(IR, .85 * (1 - ir1), met)
ao = sdfao(f, v, normals(v, F)); print('ao', ao.mean(), time.time() - t0)
s = fresh(); hi = mkobj('hi', v2, F, C); vattr(hi, 'A', ao); c = hi.data.color_attributes.new('M', 'FLOAT_COLOR', 'POINT'); c.data.foreach_set('color', np.c_[rough, met, isfin, np.ones(len(v))].astype('f').ravel())
lo = lowpoly(hi, (Q['tris'] if Q else 9000 if not HU else 13000), KIND); print('low', len(lo.data.polygons), time.time() - t0)
R = bakeset([hi], lo, RES, S + f'/work/{KIND}.npz', .012, 16, ('M',)); print('bake', time.time() - t0); hi.hide_render = True
lo.data.materials.clear(); lo.data.materials.append(bakedmat(KIND, R)); bpy.data.objects.remove(hi); bpy.ops.wm.save_as_mainfile(filepath=S + f'/work/{KIND}.blend')
if '-s' in sys.argv: sheet([lo], [(1.9, .55, 1.5, 0, .06, 0, 50), (.75, .35, 1.45, 0, .06, .3, 60)] if Q else [(1.5, .35, 1.1, 0, 0, .05, 50), (.55, .12, 1.15, 0, -.03, .5, 60)], S + f'/work/{KIND}', 800, 620, 24); print('done', time.time() - t0)
