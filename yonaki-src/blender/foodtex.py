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
for f in (chashu, egg, naruto, nori, tebo, money, tickets): f()
