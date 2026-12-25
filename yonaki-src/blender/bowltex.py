# どんぶりの絵（上から見た横まき：よこ＝まわり、たて＝形の線 BOWL の 0〜1）。S=… python bowltex.py
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from tex import *
w, h = 2048, 1024
def raimon(d, y, s, n, col):   # 雷文（ぐるぐる模様）
    p = w / n; u = s / 7
    for i in range(n):
        x = i * p + p * .08; q = [(0, 7), (0, 0), (7, 0), (7, 6), (2, 6), (2, 2.4), (5, 2.4), (5, 4.2)]; q = [(x + a * u * .92, y + b * u) for a, b in q]; d.line(q, fill=col, width=int(u * .95), joint='curve'); d.line([(x + 7 * u * .92, y), (x + p * .92, y)], fill=col, width=int(u * .95))
def make(n, base, line, deco, inside):
    a = np.ones((h, w, 3)) * np.array(base); y = np.linspace(0, 1, h)
    im, d = L(w, h)   # 外がわ：v .08〜.50／ふち .50〜.55／内がわ .55〜1（形の線の 長さの割合）
    if deco == 'raimon': raimon(d, 398, 60, 44, 255); [d.rectangle((0, q, w, q + 7), fill=255) for q in (376, 472)]
    if deco == 'line': [d.rectangle((0, q, w, q + t), fill=255) for q, t in ((392, 22), (426, 7))]
    if deco == 'wave':
        for i in range(32):
            for r in (58, 42, 26, 10): d.arc((i * 64 - r + 32, 430 - r, i * 64 + r + 32, 430 + r), 180, 360, fill=255, width=6)
        d.rectangle((0, 432, w, 438), fill=255)
    im2, d2 = L(w, h)
    if inside: raimon(d2, 610, 44, 56, 255)
    lum = noise(w, h, 1.5, seed=301); a *= (1 + .035 * lum)[..., None]; f = lambda m: np.asarray(m.filter(ImageFilter.GaussianBlur(1.1)), float)[::-1] / 255 * (1 - .22 * sm(.5, 1.8, noise(w, h, 1.1, seed=302)))   # 手描き・使いこんだ かすれ
    for m in (im, im2): k = f(m)[..., None]; a = a * (1 - k) + np.array(line) * k
    sp = (rng.random((h, w)) > .99985).astype(float); sp = np.asarray(Image.fromarray((sp * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), float) / 40; a = a * (1 - np.clip(sp, 0, .7)[..., None]) + np.array([.20, .13, .08]) * np.clip(sp, 0, .7)[..., None]
    foot = 1 - sm(.10, .16, y)[:, None]; a = a * (1 - foot[..., None] * .75) + np.array([.42, .34, .25]) * foot[..., None] * .75   # 高台は 土の色
    r = .13 + .05 * sm(-.5, 1.5, noise(w, h, 1.4, seed=303)) + .4 * foot; scr = sm(.60, .75, y)[:, None] * sm(.8, 1.6, noise(w, h, .5, .3, 3, seed=304)) * .12; save(n + '_c', a); save(n + '_r', np.repeat((r + scr)[..., None], 3, 2))
ONLY = sys.argv[1:]
if not ONLY or 'donb' in ONLY: make('donb', (.055, .040, .030), (.36, .17, .06), 'line', False)
if not ONLY: make('bowl0', (.80, .755, .66), (.50, .055, .035), 'raimon', True); make('bowl1', (.36, .045, .030), (.70, .58, .36), 'line', False); make('bowl2', (.74, .745, .73), (.05, .10, .30), 'wave', False); make('bowl3', (.075, .068, .062), (.42, .30, .16), 'line', False)
