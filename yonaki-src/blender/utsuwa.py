# 器の 絵柄（買いそろえる 丼）。1024×512：書く時は 上が 高台・下が 内がわで 描き、出す時に 上下を かえす（形の 絵の わりあては 内がわが 上）。 python utsuwa.py yonakiの場所
import sys, numpy as np
from PIL import Image, ImageDraw, ImageFilter
D = sys.argv[1]; W, H = 2048, 1024; R = np.random.default_rng(5)
yy, xx = np.mgrid[0:H, 0:W]; V = yy / H; U = xx / W
def nz(cx, cy, s):
    g = np.random.default_rng(s).random((cy, cx)); g = np.concatenate([g, g[:, :1]], 1); im = Image.fromarray((g * 255).astype('u1')).resize((W + W // cx, H), 3); return np.asarray(im)[:, :W].astype(float) / 255
def sm(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def draw(f, ss=2):   # 黒地に 白で 描いた 形 → 0〜1
    im = Image.new('L', (W * ss, H * ss), 0); f(ImageDraw.Draw(im), ss); return np.asarray(im.resize((W, H), 1)).astype(float) / 255
def cells(n, s):     # ひび：近い点と 2番目の 差
    r = np.random.default_rng(s); p = r.random((n, 2)) * [W, H]; p = np.concatenate([p, p + [W, 0], p - [W, 0]]); h, w = H // 2, W // 2; a = np.full((h, w), 1e9); b = a.copy(); Y, X = np.mgrid[0:h, 0:w] * 2.
    for x, y in p:
        if -90 < x < W + 90: d = np.hypot(X - x, Y - y); m = d < a; b = np.where(m, a, np.minimum(b, d)); a = np.where(m, d, a)
    return np.asarray(Image.fromarray(((b - a)).astype('f4')).resize((W, H), 2))
C = lambda *c: np.array(c, float) / 255
lay = lambda a, b, m: a * (1 - m[..., None]) + b * m[..., None]
OUT = sm(.185, .195, V) * (1 - sm(.505, .512, V)); RIM = sm(.505, .515, V) * (1 - sm(.545, .56, V))
def out(n, a, r, bump=None, foot=C(150, 122, 92)):
    g = nz(16, 8, 3) * .6 + nz(64, 32, 4) * .4; a = a * (.93 + .12 * g[..., None]); a = lay(a, foot * (.85 + .3 * nz(128, 64, 9)[..., None]), 1 - sm(.022, .034, V)); r = np.where(V < .028, .8, r + .05 * g)
    a = np.clip(a, 0, 1)[::-1]; Image.fromarray((a * 255).astype('u1')).resize((1024, 512), 1).save(f'{D}/t/{n}_c.webp', quality=88, method=6)
    bump = np.zeros((H, W)) if bump is None else bump; dx = (np.roll(bump, -1, 1) - np.roll(bump, 1, 1)); dy = np.gradient(bump, axis=0) * 2; k = np.stack([.5 - dx * .5, .5 - dy * .5, np.clip(r, 0, 1)], -1); Image.fromarray((np.clip(k, 0, 1) * 255).astype('u1')[::-1]).resize((1024, 512), 1).save(f'{D}/t/{n}_n.webp', quality=90, method=6)
# はじめからの 4種：内がわの 底が 素焼きの 茶色に なっていたのを、うわぐすりの 色で うめる（1回だけ）
for i in range(4):
    for q in 'cn':
        f = f'{D}/t/bowl{i}_{q}.webp'; m = np.asarray(Image.open(f).convert('RGB')).astype(float); h = m.shape[0]; k = int(h * .16)
        if q == 'c' and abs(m[4].mean(0) - m[int(h * .2)].mean(0)).max() < 14: break
        m[:k] = m[k:2 * k][::-1]; Image.fromarray(m.astype('u1')).save(f, quality=90, method=6)
base = np.ones((H, W, 3))
# 4 青磁：貫入
c = cells(900, 1); k = 1 - sm(.6, 2.6, c); a = base * C(150, 178, 158); a = lay(a, C(178, 200, 180), sm(.3, .8, nz(8, 6, 2))); a = lay(a, C(104, 120, 98), k * .55); a = lay(a, C(126, 104, 74), RIM * .8); out('bowl4', a, .14, -k * .10)
# 5 天目：黒と さびの 流れ
f = nz(256, 10, 6) * .6 + nz(96, 6, 7) * .4; a = base * C(26, 18, 14); a = lay(a, C(116, 52, 20), np.clip(sm(.38, .52, V) * (1 - sm(.56, .74, V)) * (.35 + .9 * f), 0, 1)); s = sm(.80, .86, nz(300, 150, 8)); a = lay(a, C(150, 110, 70), s * .45); out('bowl5', a, .16)
# 6 十草：たての 線
def g6(d, s):
    n = 60
    for i in range(n):
        x = (i + .5) / n * W * s; w = (9 if i % 2 else 5) * s * (1 + .15 * np.sin(i * 7.)); d.line([(x, .195 * H * s), (x + 3 * s * np.sin(i * 3.), .5 * H * s)], fill=255, width=int(w))
m = draw(g6) * (.75 + .35 * nz(256, 30, 11)); i2 = (xx * 60 // W) % 2; a = base * C(236, 230, 214); a = np.where((i2 == 1)[..., None], lay(a, C(30, 48, 96), np.clip(m, 0, 1)), lay(a, C(140, 62, 34), np.clip(m, 0, 1))); a = lay(a, C(30, 48, 96), RIM * .9); a = lay(a, C(30, 48, 96), ((V > .60) & (V < .606)).astype(float)); a = lay(a, C(140, 62, 34), ((V > .615) & (V < .626)).astype(float)); out('bowl6', a, .2)
# 7 藍の 市松
q = ((np.floor(U * 56) + np.floor((V - .205) / .05)) % 2) * sm(.204, .206, V) * (1 - sm(.454, .456, V)) + ((np.floor(U * 72) + np.floor((V - .585) / .024)) % 2) * sm(.584, .586, V) * (1 - sm(.632, .634, V)); a = base * C(232, 234, 232); a = lay(a, C(26, 42, 92), np.clip(q * (.8 + .3 * nz(200, 100, 12)), 0, 1)); L = ((V > .465) & (V < .475)).astype(float); a = lay(a, C(26, 42, 92), np.clip(L + RIM, 0, 1)); out('bowl7', a, .18)
# 8 青海波：濃い藍に 白
def g8(d, s):
    r = W / 40 / 2 * s
    for j in range(16, -1, -1):
        y = (.115 * H * s) + j * r * .5 * 1.55 + r * .3
        if y - r > .5 * H * s: continue
        for i in range(-1, 42):
            x = i * 2 * r + (j % 2) * r
            for q, w in ((1, 4), (.72, 3), (.44, 3)):
                d.ellipse((x - r * q, y - r * q, x + r * q, y + r * q), fill=0, outline=255, width=int(w * s / 1.6))
m = draw(g8) * OUT; a = base * C(22, 38, 84); a = lay(a, C(44, 66, 120), nz(24, 10, 13) * .4); a = lay(a, C(226, 230, 234), m * .92); a = lay(a, C(226, 230, 234), RIM * .7); a = np.where((V > .56)[..., None], C(224, 228, 230) * (1 - .0), a); w_ = np.roll(m, int(.60 * H) - int(.215 * H), 0) * sm(.60, .601, V) * (1 - sm(.668, .669, V)); a = lay(a, C(30, 50, 108), w_ * .9); a = lay(a, C(30, 50, 108), (((V > .59) & (V < .597)) | ((V > .672) & (V < .677))).astype(float)); out('bowl8', a, .17)
# 9 赤絵：花と 葉
def flower(d, x, y, r, s, p, k): 
    for i in range(5):
        t = i * 1.2566 + p; d.ellipse((x + np.cos(t) * r * .62 - r * .5, y + np.sin(t) * r * .62 - r * .5, x + np.cos(t) * r * .62 + r * .5, y + np.sin(t) * r * .62 + r * .5), fill=k)
P = [((i + .5) / 9 * W, (.335 + .035 * (-1) ** i) * H, 46 + 9 * (i % 3), i * 1.7) for i in range(9)] + [((i + .5) / 5 * W, .685 * H, 40 + 6 * (i % 2), i * 2.1 + .6) for i in range(5)]
fl = draw(lambda d, s: [flower(d, x * s, y * s, r * s, s, p, 255) for x, y, r, p in P]); ce = draw(lambda d, s: [d.ellipse((x * s - r * .3 * s, y * s - r * .3 * s, x * s + r * .3 * s, y * s + r * .3 * s), fill=255) for x, y, r, p in P])
def leaf(d, s):
    for x, y, r, p in P:
        for t in (.5, 2.6, 4.1):
            a_ = t + p * .4; cx, cy = x + np.cos(a_) * r * 1.75, y + np.sin(a_) * r * 1.35; n_ = 14; pts = []
            for j in range(2 * n_): u = j / n_ * np.pi; ex, ey = np.cos(u) * r * .55, np.sin(u) * r * .22 * (1 - .4 * np.cos(u)); pts.append(((cx + ex * np.cos(a_) - ey * np.sin(a_)) * s, (cy + ex * np.sin(a_) + ey * np.cos(a_)) * s))
            d.polygon(pts, fill=255)
le = draw(leaf); a = base * C(238, 232, 216); a = lay(a, C(52, 104, 74), le * np.maximum(OUT, V > .56) * .92); a = lay(a, C(178, 40, 28), fl * .95); a = lay(a, C(206, 158, 62), ce); b_ = (((V > .20) & (V < .212)) | ((V > .60) & (V < .608)) | ((V > .465) & (V < .485))).astype(float); a = lay(a, C(178, 40, 28), np.clip(b_ + RIM, 0, 1)); out('bowl9', a, .18)
# 10 桜：うすい 灰の 地に 花びら
r = np.random.default_rng(21); Q = [(r.random() * W, (.21 + .28 * r.random() ** .8) * H, 14 + r.random() * 13, r.random() * 6.3) for _ in range(95)] + [(r.random() * W, (.60 + .3 * r.random()) * H, 14 + r.random() * 12, r.random() * 6.3) for _ in range(46)]
def petal(d, s):
    for x, y, q, t in Q:
        pts = []
        for j in range(28): u = j / 28 * 2 * np.pi; rr = q * (1 - .28 * np.exp(-(min(u, 2 * np.pi - u) / .32) ** 2)); ex, ey = np.cos(u) * rr, np.sin(u) * rr * .66 * (1 + .25 * np.cos(u)); pts.append(((x + ex * np.cos(t) - ey * np.sin(t)) * s, (y + ex * np.sin(t) + ey * np.cos(t)) * s))
        d.polygon(pts, fill=255)
m = draw(petal); a = base * C(196, 200, 196); a = lay(a, C(214, 212, 204), nz(12, 8, 14)); a = lay(a, C(226, 138, 146), m * (.75 + .3 * nz(64, 32, 15))); a = lay(a, C(120, 96, 80), RIM * .85); out('bowl10', a, .2)
# 11 金彩：黒に 金の 雲
g = nz(10, 6, 16) * .55 + nz(24, 14, 17) * .3 + nz(80, 44, 18) * .15; m = sm(.515, .525, g) * OUT; fk = sm(.88, .90, nz(420, 210, 19)) * np.maximum(OUT, sm(.56, .57, V) * (1 - sm(.62, .80, V)) * .9); go = C(204, 150, 58) * (.8 + .4 * nz(300, 150, 20)[..., None]); a = base * C(18, 15, 14); k = np.clip(m + fk * .8 + RIM, 0, 1); a = a * (1 - k[..., None]) + go * k[..., None]; out('bowl11', a, .12 + .12 * k, m * .12)
