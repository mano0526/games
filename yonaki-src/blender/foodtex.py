# 具材・道具の 自作の絵。 S=… python foodtex.py
from tex import *
TAU = 2 * np.pi
N = 1024; Y, X = (np.mgrid[0:N, 0:N] + .5) / N * 2 - 1; R = np.hypot(X, Y); A = np.arctan2(Y, X)
def C(*c): return np.array(c)
def lay(a, b, m): return a * (1 - m[..., None]) + b * m[..., None]
n1, n2, n3, n4 = noise(N, N, 1.5, seed=401), noise(N, N, 1.1, seed=402), noise(N, N, .7, seed=403), noise(N, N, 1.8, seed=404)
def chashu():   # ばら肉の 巻き：赤身と脂の うず、しょうゆ色の ふち、あぶった こげ
    rr = R + .05 * n1 + .02 * n2; t = (rr * 2.05 - A / TAU + .16 * n4) % 1; fat = sm(.60, .68, t) * sm(1.0, .90, t) * sm(.10, .22, rr); fat = np.clip(fat + sm(.75, 1.2, noise(N, N, 1.3, 1, 1, 406)) * .8 * sm(.9, .5, rr), 0, 1); fib = noise(N, N, .8, .25, 2.2, 405); meat = C(.52, .285, .20) * (1 + .13 * fib + .10 * n1)[..., None]; meat = lay(meat, C(.60, .36, .28), sm(.2, 1.5, n4) * .7); fa = C(.82, .665, .49) * (1 + .05 * n2)[..., None]; a = lay(meat, fa, fat); ed = sm(.80, .97, rr + .02 * n3); a = lay(a, C(.17, .065, .028), ed * .92); a = lay(a, C(.36, .17, .08), sm(.55, .9, rr) * .45); ch = sm(1.05, 1.7, noise(N, N, 1.5, 1, 1, 407) + .5 * rr); a = lay(a, C(.10, .042, .02), ch * .75); save('chashu_c', a); save('chashu_n', nrm(fat * 2.2 + fib * 1.2 + n2 * 1.2 - ch * 2, .07)); save('chashu_r', np.repeat((.50 - .12 * fat + .06 * n2 + .12 * ch)[..., None], 3, 2))
def egg():
    r = R + .008 * n1; yc = np.hypot(X - .03, Y + .05) + .012 * n4; a = np.ones((N, N, 3)) * C(.86, .80, .69) * (1 + .015 * n2)[..., None]; a = lay(a, C(.62, .40, .20), sm(.84, 1., r)); a = lay(a, C(.80, .47, .11), sm(.60, .575, yc)); a = lay(a, C(.79, .30, .035), sm(.56, .30, yc)); a = lay(a, C(.70, .19, .015), sm(.34, .06, yc) * .8); save('egg_c', a); g = sm(.60, .55, yc); save('egg_r', np.repeat((.30 - .20 * g + .02 * n2)[..., None], 3, 2)); save('egg_n', nrm(g * -9 + n1 * 3 * g + n2 * .8, .10))
def naruto():
    r = R + .01 * n1; t = (r * 2.1 - A / TAU - .1) % 1; s = sm(.30, .36, t) * sm(.62, .56, t) * sm(.70, .64, r) * sm(.04, .12, r); a = np.ones((N, N, 3)) * C(.86, .82, .76) * (1 + .02 * n2)[..., None]; a = lay(a, C(.80, .20, .26), s * .92); save('naruto_c', a)
def nori(): f = noise(N, N, .9, 1, 1, 410); a = C(.022, .034, .016) * (1 + .35 * f + .2 * n3)[..., None]; a = lay(a, C(.05, .075, .025), sm(1.0, 2., f)); save('nori_c', a); save('nori_n', nrm(f * 2.2 + n3 * 1.2, .22))
def tebo():   # ゆで ざるの 金あみ（透ける所は alpha）
    n = 512; y, x = np.mgrid[0:n, 0:n] / n; p = 16; u, v = (x * p) % 1, (y * p) % 1; w = .17; m = (np.minimum(u, 1 - u) < w) | (np.minimum(v, 1 - v) < w); h = np.maximum(sm(w, 0, np.minimum(u, 1 - u)), sm(w, 0, np.minimum(v, 1 - v))); a = np.dstack([np.repeat((.60 * (.6 + .4 * h))[..., None], 3, 2), m.astype(float)]); Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA').save(O + 'tebo_c.png')
def money():
    w, h = 1200, 560; n = noise(w, h, 1.4, seed=420); a = np.ones((h, w, 3)) * C(.70, .74, .70) * (1 + .03 * n)[..., None]; y, x = np.mgrid[0:h, 0:w]
    for k in range(7): a = lay(a, C(.28, .40, .46), sm(.90, 1., np.sin(x * .05 + 9 * np.sin(y * .012 + k) + k * 1.3) * .5 + .5) * .35)
    im, d = L(w, h); d.rectangle((30, 30, w - 30, h - 30), outline=255, width=6); d.ellipse((700, 110, 1050, 460), outline=255, width=8); d.text((300, 190), '千円', font=F(MIN, 170), fill=255, anchor='mm'); d.text((300, 380), '夕凪商店街 商品券', font=F(MIN, 48), fill=255, anchor='mm'); d.text((875, 285), '灯', font=F(BOKU, 230), fill=255, anchor='mm'); a = ink(a, im, (.14, .22, .30), .05, 421); save('note', a * (1 - .08 * sm(.4, 1.6, n))[..., None])
    a = np.ones((512, 1024, 3)) * C(.60, .59, .56); save('coin_c', a)
def tickets():
    for i, t in enumerate(('醤油', '味噌', '塩', '豚骨')):
        w, h = 520, 300; a = paper(w, h, [(.90, .86, .76), (.90, .76, .46), (.76, .84, .88), (.90, .72, .64)][i], 430 + i, .3); im, d = L(w, h); d.text((260, 105), t, font=F(MIN, 110), fill=255, anchor='mm'); d.text((260, 200), 'ラーメン', font=F(MIN, 58), fill=255, anchor='mm'); d.text((260, 264), '夜鳴き軒 食券', font=F(GO5, 28), fill=255, anchor='mm'); d.rectangle((14, 14, w - 14, h - 14), outline=255, width=3); save(f'ticket{i}', ink(a, im, (.10, .08, .10), .15, 440 + i))
def gyb():   # 餃子の 焼き面と 羽根（すき間は 透ける）。よこ .190m × たて .104m、上が 焼き面
    w, h = 1536, 840; y, x = np.mgrid[0:h, 0:w]; X_, Y_ = (x + .5) / w * .190 - .095, (y + .5) / h * .104 - .052; a1, a2, a3, a4 = noise(w, h, 1.5, seed=451), noise(w, h, 1.0, seed=452), noise(w, h, .5, seed=453), noise(w, h, 2., seed=454); d = np.full((h, w), 9.)
    for i in range(6): cx = (i - 2.5) * .0285; u = np.clip(Y_ / .040, -1, 1); hw = .0118 * np.sqrt(np.clip(1 - np.abs(u) ** 2.6, 0, 1)); ex = np.abs(X_ - cx - .004 * u * u) - hw; ey = np.abs(Y_) - .040; d = np.minimum(d, np.where(ey > 0, np.hypot(np.maximum(ex, 0), ey), ex))
    d = d + .0007 * a1 + .0003 * a2; body = sm(.0004, -.0008, d); rim = sm(-.0034, -.0005, d) * body; g_ = np.random.default_rng(455); P = np.c_[g_.uniform(-.095, .095, 5200), g_.uniform(-.052, .052, 5200)]; from scipy.spatial import cKDTree; dd, _ = cKDTree(P).query(np.c_[X_.ravel(), Y_.ravel()], k=2); e = (dd[:, 1] - dd[:, 0]).reshape(h, w); e0 = dd[:, 0].reshape(h, w)
    out = np.maximum(np.abs(X_) / .089, np.abs(Y_) / .0485); out = (np.abs(X_ / .090) ** 5 + np.abs(Y_ / .0490) ** 5) ** .2 + .022 * a1 + .012 * a2; lace = np.maximum(sm(.00115, .00035, e), sm(.35, 1.2, a4 + .5 * a1) * .9) * sm(1.0, .975, out); al = np.maximum(body, lace) > .42
    gold = np.ones((h, w, 3)) * C(.70, .385, .115); gold = lay(gold, C(.42, .165, .040), sm(-.2, 1.3, a1 + .4 * a2) * .85); gold = lay(gold, C(.85, .60, .28), sm(.5, 1.6, -a1 + .3 * a3) * .8); gold = lay(gold, C(.235, .085, .022), sm(.9, 1.9, a2 + .6 * a1) * .8); gold = lay(gold, C(.88, .70, .42), rim * .75); hn = np.ones((h, w, 3)) * C(.78, .50, .19); hn = lay(hn, C(.40, .17, .045), sm(.86, 1.0, out) * .8); hn = lay(hn, C(.90, .72, .42), sm(.2, 1.4, a2) * .5); a = lay(hn, gold, body) * (1 + .05 * a3)[..., None]
    Image.fromarray((np.clip(np.dstack([a, al.astype(float)]), 0, 1) * 255).astype('u1'), 'RGBA').save(O + 'gyb_c.png'); H = body * 3 + a2 * .35 + a3 * .22 - sm(.6, 1.6, a2) * .5 + lace * .9; save('gyb_n', nrm(H, .9)); save('gyb_r', np.repeat((.34 + .10 * a2 * .5 - .12 * sm(.2, 1.2, a4))[..., None], 3, 2))
def beer():   # 生ビール：すきとおる 琥珀色と のぼる泡。たて＝高さ（下が 0）
    w, h = 1024, 512; y, x = np.mgrid[0:h, 0:w]; v = 1 - (y + .5) / h; a = np.ones((h, w, 3)) * C(.88, .47, .055); a = lay(a, C(.96, .66, .16), sm(.35, 1., v) * .7); a = lay(a, C(.70, .30, .02), sm(.25, 0, v) * .7); a *= (1 + .04 * noise(w, h, 1.6, 3, .6, 461))[..., None]; im, d = L(w * 2, h * 2); g_ = np.random.default_rng(462)
    for i in range(26):
        X0, y0 = g_.uniform(0, w * 2), h * 2 * g_.uniform(.3, 1); yy = y0
        while yy > 0: r = 1.3 + 2.6 * (1 - yy / h / 2) * g_.uniform(.6, 1.2); xx = X0 + g_.normal(0, 2.5); d.ellipse((xx - r, yy - r, xx + r, yy + r), fill=int(g_.uniform(120, 255))); yy -= g_.uniform(12, 46)
    for i in range(420): r = g_.uniform(1.2, 3.4); xx, yy = g_.uniform(0, w * 2), g_.uniform(0, h * 2) ** 1.0; d.ellipse((xx - r, yy - r, xx + r, yy + r), fill=int(g_.uniform(60, 190)))
    m = np.asarray(im.resize((w, h), Image.LANCZOS), float) / 255; a = lay(a, C(1., .92, .66), m * .75); save('beer_c', a)
import sys
for f in (chashu, egg, naruto, nori, tebo, money, tickets, gyb, beer):
    if len(sys.argv) < 2 or f.__name__ in sys.argv[1:]: f()
