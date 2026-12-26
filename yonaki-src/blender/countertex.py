# カウンターの 専用の絵（5.1m×0.55m と 付け台）：本物の木目を 板3枚に組み、輪じみ・すり傷・ひじで すれた跡・しょうゆの しみ
from tex import *
def build(n, w, h, seed, rows, mm):
    r = np.random.default_rng(seed); src = np.asarray(Image.open(f'{S}/tex/oak_veneer_01/c_2k.jpg').convert('RGB').rotate(90, expand=True), float) / 255; nr = np.asarray(Image.open(f'{S}/tex/wood_table_worn/c_2k.jpg').convert('L'), float) / 255; nr = nr / nr.mean(); a = np.zeros((h, w, 3)); ht = np.zeros((h, w)); ys = np.linspace(0, h, rows + 1).astype(int); sc = 1.15 / mm * 1000 / 2048 / 1.0
    lumf = src.mean(2); lumf = lumf / lumf.mean()
    for k in range(rows):   # 板ごとに ちがう場所の 木目（よこに つなぎ目が 出ないよう ずらして まぜる）
        y0, y1 = ys[k], ys[k + 1]; yy = (np.arange(y0, y1) / sc + r.integers(2048)).astype(int) % 2048; xx = np.arange(w) / sc; o1, o2 = r.integers(2048, size=2); t = .5 + .5 * np.sin(xx / 2048 * TAU_ * .5 + r.random() * 6); t = sm(.3, .7, t)[None, :, None]; A = src[yy][:, (xx + o1).astype(int) % 2048]; B = src[(yy + 700) % 2048][:, (xx + o2).astype(int) % 2048]; q = A * (1 - t) + B * t; q *= r.uniform(.86, 1.12) * np.array([1, r.uniform(.96, 1.03), r.uniform(.9, 1.05)]); a[y0:y1] = q
        d = np.abs(np.arange(y0, y1) - y0); j = np.exp(-(np.minimum(d, y1 - y0 - 1 - d) / 1.3) ** 2)[:, None]; a[y0:y1] *= 1 - .75 * j[..., None]; ht[y0:y1] -= j * 3
    g = a.mean(2); g = g / g.mean(); a = np.stack([.36 * g ** 1.9, .205 * g ** 2.15, .105 * g ** 2.3], -1) * 1.18   # 年月で 飴色に。木目を くっきり
    ht += (g - 1) * 2.2; big = noise(w, h, 1.6, .5, 2, seed=seed + 1); a *= (1 + .10 * big)[..., None]; ro = np.full((h, w), .30) + .06 * big - .10 * (g - 1); y = np.linspace(0, 1, h)[:, None]
    we = np.zeros((h, w)); el = sm(.36, .02, y) * sm(-.6, 1., noise(w, h, 1.3, 1, 3, seed=seed + 2)); we += el; a = a * (1 - .42 * el[..., None]) + np.array([.47, .335, .215]) * (g ** 1.5)[..., None] * .42 * el[..., None]; ro += .20 * el   # 客のひじで すれる
    x_, y_ = np.meshgrid(np.arange(w), np.arange(h))
    for i in range(int(w / 260)):   # 丼・コップの 輪じみ
        cx, cy, R = r.random() * w, r.uniform(.15, .95) * h, r.choice([33, 36, 58, 62]) / mm; x0, x1 = int(max(0, cx - R * 1.3)), int(min(w, cx + R * 1.3)); X, Y = x_[:, x0:x1], y_[:, x0:x1]; q = np.hypot(X - cx, Y - cy); an = np.arctan2(Y - cy, X - cx); m = np.exp(-((q - R) / (1.7 / mm)) ** 2) * sm(-.5, .7, np.sin(an + r.random() * 6) + .5 * np.sin(an * 3 + r.random() * 6)); s = r.uniform(.12, .5); lt = r.random() < .45; a[:, x0:x1] = a[:, x0:x1] * (1 - s * m[..., None]) + (np.array([.55, .45, .33]) if lt else np.array([.07, .035, .018])) * s * m[..., None]; ro[:, x0:x1] += .12 * m * s
    for i in range(int(w / 420)):   # 汁の しみ
        cx, cy, R = r.random() * w, r.random() * h, r.exponential(9) / mm + 3; x0, x1 = int(max(0, cx - R * 3)), int(min(w, cx + R * 3)); q = np.hypot(x_[:, x0:x1] - cx, (y_[:, x0:x1] - cy)) / R; m = sm(1.1, .75, q + .25 * np.sin(np.arctan2(y_[:, x0:x1] - cy, x_[:, x0:x1] - cx) * 5 + i)); a[:, x0:x1] *= (1 - .35 * m * r.random())[..., None]
    im = Image.new('L', (w, h), 0); d = ImageDraw.Draw(im)
    for i in range(int(w / 9)): p = r.random(2) * [w, h]; an = r.normal(0, .35) if r.random() < .7 else r.random() * 6.3; l = r.exponential(26) / mm + 4; d.line((*p, p[0] + l * np.cos(an), p[1] + l * np.sin(an)), fill=int(r.uniform(40, 200)), width=1)
    k = np.asarray(im, float) / 255; a = a * (1 - .30 * k[..., None]) + np.array([.55, .41, .27]) * .30 * k[..., None]; ro += .22 * k; ht -= k * 1.6; dk = sm(1.0, 2.1, noise(w, h, 1.4, .8, 1.6, seed=seed + 5)); a *= (1 - .30 * dk)[..., None]
    save(n + '_c', a); save(n + '_r', np.repeat(ro[..., None], 3, 2)); save(n + '_n', nrm(ht + noise(w, h, 1.0, .3, 3, seed=seed + 7) * .25, .34))
TAU_ = 2 * np.pi
from concurrent.futures import ProcessPoolExecutor
with ProcessPoolExecutor(2) as e: [f.result() for f in (e.submit(build, 'ctop', 8192, 900, 1, 3, .625), e.submit(build, 'cledge', 8192, 420, 9, 1, .625))]
