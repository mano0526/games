# 木の 枝先の 板：葉の はっきりした 小枝（shrub）を 枝に そって ならべて 1枚に する。 python3 sprig.py cards.webp 出力.webp
import sys
import numpy as np
from PIL import Image
A = Image.open(sys.argv[1]).convert('RGBA'); rg = np.random.default_rng(8); W, H = A.size
X0, Y0, w, h = 3, 3, 634, 590     # leaf の ます（CELL.leaf と 同じ）
box = [(840, 1155, 985, 1405), (990, 1160, 1170, 1405), (665, 1210, 790, 1400), (525, 1220, 640, 1402)]   # 小枝 4本
sp = []
for b in box:
    i = A.crop(b); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox()); sp.append(i)
C = Image.new('RGBA', (w * 2, h * 2)); cx, cy = w, h * 1.0
def paste(img, x, y, ang, s, lum, tint):
    # 根もと（下の まん中）を (x, y) に、ang の 向きへ のばす
    i = img.resize((int(img.width * s), int(img.height * s)), Image.LANCZOS); p = Image.new('RGBA', (max(i.width, i.height * 2) + 4,) * 2); p.paste(i, (p.width // 2 - i.width // 2, p.height // 2 - i.height)); p = p.rotate(-ang, Image.BICUBIC)
    a = np.asarray(p).astype(float); a[..., :3] = (a[..., :3] * lum * tint).clip(0, 255); C.alpha_composite(Image.fromarray(a.astype('uint8')), (int(np.clip(x - p.width / 2, 0, C.width - p.width)), int(np.clip(y - p.height / 2, 0, C.height - p.height))))
n = 74
for k in range(n):
    f = k / n; a = k * 137.5 + rg.uniform(-20, 20); r = rg.random() ** .62 * (1 - .4 * f) * w * .56; x = cx + np.sin(np.radians(a)) * r; y = cy - np.cos(np.radians(a)) * r * .93; out = a + rg.uniform(-55, 55)
    t = np.array([rg.uniform(.8, .98), 1, rg.uniform(.62, .84)]); paste(sp[rg.integers(4)], x, y, out, rg.uniform(1.25, 1.75), .6 + .5 * f + rg.uniform(-.08, .08), t)
C = C.resize((w, h), Image.LANCZOS); q = np.asarray(C).astype(float); al = q[..., 3:] / 255; print('うまっている 割合', round(float((al > .4).mean()), 2))
# すける所へ 葉の 色を ひろげる
rgb = q[..., :3] * al; acc = np.zeros_like(rgb); got = np.zeros(al.shape)
def blur(z, r):
    for ax in (0, 1):
        n = z.shape[ax]; c = np.concatenate([np.zeros_like(np.take(z, [0], ax)), np.cumsum(z, ax)], ax); hi = np.minimum(np.arange(n) + r + 1, n); lo = np.maximum(np.arange(n) - r, 0); z = (np.take(c, hi, ax) - np.take(c, lo, ax)) / (2 * r + 1)
    return z
for r in (1, 3, 8, 24, 80): b = blur(al, r); c = blur(rgb, r) / np.maximum(b, 1e-4); m = (got < .5) & (b > .004); acc = np.where(m, c, acc); got = np.where(m, 1, got)
res = np.where(al > .97, q[..., :3], acc); src = np.asarray(Image.open(sys.argv[1]).convert('RGBA')).copy(); old = src[Y0:Y0 + h, X0:X0 + w].astype(float); m0 = old[old[..., 3] > 200][:, :3].mean(0); m1 = res[al[..., 0] > .8].mean(0); print('色の 平均', m0.round(), m1.round())
res = res * (.55 * m0.mean() / m1.mean() + .45)
fx0, fy0, fw, fh = 1155, 523, 532, 554   # fir2：右の はしの まっすぐな 切れ目を、枝ごとに 長さを 変えて ぼかす
yy = np.arange(fh); ln = fw * (.80 + .17 * np.interp(yy, np.arange(0, fh + 30, 11), rg.random(len(np.arange(0, fh + 30, 11))))); xx = np.arange(fw)[None]; kp = np.clip((ln[:, None] - xx) / 26, 0, 1); src[fy0:fy0 + fh, fx0:fx0 + fw, 3] = (src[fy0:fy0 + fh, fx0:fx0 + fw, 3] * kp).astype('uint8')
src[Y0:Y0 + h, X0:X0 + w] = np.dstack([res, q[..., 3]]).clip(0, 255).astype('uint8'); Image.fromarray(src).save(sys.argv[2], quality=84, method=6, exact=True)
