# 板を 1枚に まとめる： python3 atlas.py 板の置き場 出力.webp  （ますの表は 標準出力）
import sys, json
from PIL import Image
src, out = sys.argv[1:3]; W, H = 2048, 1536
P = [('leaf', 'leafb', 0, 0, 640, 640), ('ileaf', 'ileaf', 640, 0, 512, 512), ('fir', 'firb', 1152, 0, 640, 520), ('fir2', 'firb2', 1152, 520, 560, 560), ('nettle', 'nettle_plant_0', 1792, 0, 256, 420), ('fern', 'fern_02_2', 640, 512, 512, 256), ('grass', 'grass_medium_01_0', 0, 640, 512, 256), ('grass2', 'grass_medium_01_2', 0, 896, 512, 256), ('tuft', 'grass_medium_01_6', 512, 768, 400, 340), ('reed', 'grass_medium_01_3', 0, 1152, 512, 384), ('shrub', 'shrub_04_0', 512, 1152, 700, 256), ('flower', 'shrub_01_0', 1212, 1152, 836, 160), ('fern2', 'fern_02_1', 1212, 1312, 512, 224), ('nettle2', 'nettle_plant_3', 1792, 420, 256, 420)]
A = Image.new('RGBA', (W, H)); cell = {}
for k, f, x, y, w, h in P:
    i = Image.open(f'{src}/{f}.png').convert('RGBA'); i = i.crop(i.getbbox()); a = i.width / i.height; s = min((w - 6) / i.width, (h - 6) / i.height); i = i.resize((max(1, int(i.width * s)), max(1, int(i.height * s))), Image.LANCZOS); A.paste(i, (x + 3, y + 3)); cell[k] = [round((x + 3) / W, 5), round((y + 3) / H, 5), round(i.width / W, 5), round(i.height / H, 5), round(a, 3)]
# すける所に まわりの 葉の色を ひろげる（ふちの 白・黒を なくす）
al = A.getchannel('A'); base = Image.new('RGBA', (W, H)); 
import numpy as np
q = np.asarray(A).astype(float); a = q[..., 3:] / 255; rgb = q[..., :3] * a; acc = np.zeros_like(rgb); got = np.zeros((H, W, 1))
def blur(z, r):
    for ax in (0, 1): n = z.shape[ax]; c = np.concatenate([np.zeros_like(np.take(z, [0], ax)), np.cumsum(z, ax)], ax); hi = np.minimum(np.arange(n) + r + 1, n); lo = np.maximum(np.arange(n) - r, 0); z = (np.take(c, hi, ax) - np.take(c, lo, ax)) / (2 * r + 1)
    return z
for r in (1, 3, 8, 24):
    w = blur(a, r); c = blur(rgb, r) / np.maximum(w, 1e-4); m = (got < .5) & (w > .004); acc = np.where(m, c, acc); got = np.where(m, 1, got)
res = np.where(a > .97, q[..., :3], np.where(got > .5, acc, 60)); Image.fromarray(np.dstack([res, q[..., 3]]).clip(0, 255).astype('uint8')).save(out, quality=80, method=6, exact=True)
import os; print('CELL:', json.dumps(cell)); print(os.path.getsize(out) >> 10, 'KB')
